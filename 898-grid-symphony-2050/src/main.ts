import { createAudio } from '@pillowfort/web-kit/audio';
import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { STAGE1_TUTORIAL_STEPS } from './data/education';
import { LEVELS } from './data/levels';
import { GridRenderer } from './render/GridRenderer';
import { GridSim } from './sim/GridSim';
import { GameScreen, SaveData, ToolId } from './types';
import { HudController } from './ui/HudController';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  unlockedStage: 0,
  bestScore: 0,
  stageStars: {},
  seenConcepts: [],
};

const TOOL_HOTKEYS: Record<string, ToolId> = {
  '1': 'ac',
  '2': 'hvdc',
  '3': 'solar',
  '4': 'wind',
  '5': 'nuclear',
  '6': 'battery',
  '7': 'demolish',
};

class GridSymphonyApp {
  private canvas: HTMLCanvasElement;
  private renderer: GridRenderer;
  private hud: HudController;
  private sim: GridSim;
  private audio = createAudio({
    bgmVolume: 0.32,
    sfxVolume: 0.65,
    muteStorageKey: 'grid_symphony_muted',
  });

  private screen: GameScreen = 'title';
  private stageIndex = 0;
  private activeTool: ToolId = 'ac';
  private tutorialStep = -1;
  private totalScore = 0;
  private saveData: SaveData = structuredClone(DEFAULT_SAVE);
  private audioLoaded = false;
  private audioUnlocked = false;
  private paused = false;

  // Pointer drag wiring state
  private isDragging = false;
  private dragTool: ToolId = 'ac';
  private lastDragKey = '';

  // Frame loop
  private lastTime = 0;
  private rafId = 0;
  private gamepadCooldown = 0;
  private cursorCell = { col: 5, row: 5 };

  constructor() {
    this.canvas = document.getElementById('gameCanvas') as HTMLCanvasElement;
    const uiRoot = document.getElementById('uiRoot') as HTMLElement;

    this.renderer = new GridRenderer(this.canvas);
    this.sim = this.createSimForStage(LEVELS.length - 1);

    this.hud = new HudController(uiRoot, {
      onStartGame: (idx) => this.startGame(idx ?? this.stageIndex),
      onSelectTool: (tool) => this.selectTool(tool),
      onToggleSim: () => this.toggleSim(),
      onToggleSpeed: () => this.toggleSpeed(),
      onResetStage: () => this.resetCurrentStage(),
      onNextStage: () => this.startGame(Math.min(LEVELS.length - 1, this.stageIndex + 1)),
      onToggleMute: () => {
        this.unlockAudio();
        this.audio.toggleMute();
      },
      onCycleReserve: () => {
        this.playSfx('click');
        const next =
          this.sim.storageReservePct === 0 ? 20 : this.sim.storageReservePct === 20 ? 40 : 0;
        this.sim.storageReservePct = next;
        this.hud.showToast(`Battery Reserve set to ${next}%`);
      },
      onToggleHvdcBalance: () => {
        this.playSfx('click');
        this.sim.hvdcPriorityBalance = !this.sim.hvdcPriorityBalance;
        this.hud.showToast(
          this.sim.hvdcPriorityBalance
            ? 'HVDC Cross-Border Sharing ON (+8% grid efficiency)'
            : 'HVDC Cross-Border Sharing OFF'
        );
      },
      onSkipTutorial: () => {
        this.playSfx('click');
        this.tutorialStep = -1;
        this.renderer.highlightCells = [];
      },
      onDismissModal: () => {
        this.playSfx('click');
      },
      onSelectStage: (idx) => this.startGame(idx),
    });

    this.bindEvents();
    this.registerWindowHandle();
    this.bootstrapAsync();

    this.lastTime = performance.now();
    this.rafId = requestAnimationFrame((t) => this.loop(t));
  }

  private async bootstrapAsync(): Promise<void> {
    // Wait for offline fonts if available
    try {
      await document.fonts?.ready;
    } catch {
      // ignore
    }

    // Load saved progress safely
    try {
      const raw = await loadState<Partial<SaveData>>('grid_symphony_save', DEFAULT_SAVE);
      if (raw && typeof raw === 'object') {
        this.saveData = {
          ...structuredClone(DEFAULT_SAVE),
          ...raw,
          unlockedStage: Number.isFinite(raw.unlockedStage)
            ? Math.max(0, Math.min(LEVELS.length - 1, raw.unlockedStage!))
            : 0,
          bestScore: Number.isFinite(raw.bestScore) ? raw.bestScore! : 0,
          stageStars:
            raw.stageStars && typeof raw.stageStars === 'object' ? { ...raw.stageStars } : {},
          seenConcepts: Array.isArray(raw.seenConcepts) ? [...raw.seenConcepts] : [],
        };
      }
    } catch {
      this.saveData = structuredClone(DEFAULT_SAVE);
    }

    registerAutoSave(() => ({ grid_symphony_save: this.saveData }), { intervalMs: 12000 });
    this.hud.setScreen(this.screen, this.saveData.unlockedStage, this.saveData.stageStars);

    // Preload audio assets in background
    try {
      await this.audio.load({
        bgm: 'assets/audio/bgm_symphony.mp3',
        wire: 'assets/audio/sfx_wire.wav',
        build: 'assets/audio/sfx_build.wav',
        remove: 'assets/audio/sfx_remove.wav',
        season: 'assets/audio/sfx_season.wav',
        alert: 'assets/audio/sfx_alert.wav',
        victory: 'assets/audio/sfx_victory.wav',
        click: 'assets/audio/sfx_click.wav',
      });
      this.audioLoaded = true;
      if (this.audioUnlocked) {
        this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
      }
    } catch {
      // Audio failure must never block gameplay
    }
  }

  private unlockAudio(): void {
    if (this.audioUnlocked) return;
    this.audioUnlocked = true;
    this.audio.unlock();
    if (this.audioLoaded) {
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  private playSfx(key: string): void {
    if (!this.audioLoaded || !this.audioUnlocked) return;
    this.audio.playSfx(key, { jitter: 0.04 });
  }

  private createSimForStage(idx: number): GridSim {
    const level = LEVELS[idx] ?? LEVELS[0];
    return new GridSim(level, {
      onSeasonChange: (_season, slot) => {
        this.playSfx('season');
        this.hud.showToast(`${slot.label}! Watch renewable output & storage.`, 3.2);
      },
      onAlert: (reason) => {
        this.playSfx('alert');
        this.hud.showToast(reason, 3.0);
      },
      onStageComplete: (passed, score, stars) => {
        if (passed) {
          this.playSfx('victory');
          this.totalScore += score;
          this.saveData.bestScore = Math.max(this.saveData.bestScore, this.totalScore);
          const prevStars = this.saveData.stageStars[level.id] ?? 0;
          this.saveData.stageStars[level.id] = Math.max(prevStars, stars);
          if (idx + 1 < LEVELS.length) {
            this.saveData.unlockedStage = Math.max(this.saveData.unlockedStage, idx + 1);
          }
          saveState('grid_symphony_save', this.saveData).catch(() => {});
          this.screen = idx + 1 < LEVELS.length ? 'stage_clear' : 'victory';
        } else {
          this.playSfx('alert');
          this.screen = 'gameover';
        }
        this.hud.showResult(this.sim, passed, score, stars, idx + 1 < LEVELS.length);
        this.syncWindowState();
      },
    });
  }

  public startGame(stageIdx: number): void {
    this.unlockAudio();
    this.playSfx('click');
    this.stageIndex = Math.max(0, Math.min(LEVELS.length - 1, stageIdx));
    this.sim = this.createSimForStage(this.stageIndex);
    this.screen = 'playing';
    this.activeTool = 'ac';
    this.renderer.activeTool = 'ac';
    this.hud.hideModals();
    this.hud.setScreen('playing', this.saveData.unlockedStage, this.saveData.stageStars);

    // Stage 1 interactive onboarding
    if (this.sim.level.tutorialEnabled) {
      this.tutorialStep = 0;
      this.updateTutorialHighlights();
    } else {
      this.tutorialStep = -1;
      this.renderer.highlightCells = [];
    }

    // Trigger unseen educational concept pop-ups for this stage
    const unseen = this.sim.level.introConceptIds.filter(
      (id) => !this.saveData.seenConcepts.includes(id)
    );
    if (unseen.length > 0) {
      this.saveData.seenConcepts.push(...unseen);
      saveState('grid_symphony_save', this.saveData).catch(() => {});
      // Show only the first concept immediately so Stage 1 gets right into action!
      this.hud.queueConcepts(this.stageIndex === 0 ? [unseen[0]] : unseen);
    }

    this.syncWindowState();
  }

  private resetCurrentStage(): void {
    this.playSfx('click');
    this.sim.resetStage();
    this.screen = 'playing';
    this.hud.hideModals();
    if (this.sim.level.tutorialEnabled) {
      this.tutorialStep = 0;
      this.updateTutorialHighlights();
    }
    this.syncWindowState();
  }

  private selectTool(tool: ToolId): void {
    if (!this.sim.level.unlockedTools.includes(tool)) return;
    this.unlockAudio();
    this.playSfx('click');
    this.activeTool = tool;
    this.renderer.activeTool = tool;

    // Show educational pop-up when player first selects Battery or Nuclear if unseen
    if (tool === 'battery' && !this.saveData.seenConcepts.includes('battery_storage')) {
      this.saveData.seenConcepts.push('battery_storage');
      this.hud.queueConcepts(['battery_storage']);
    }
    this.syncWindowState();
  }

  public toggleSim(forceRunning?: boolean): void {
    this.unlockAudio();
    if (this.sim.stageFinished) return;
    this.sim.simRunning = forceRunning !== undefined ? forceRunning : !this.sim.simRunning;
    this.playSfx(this.sim.simRunning ? 'season' : 'click');
    if (this.sim.simRunning && this.tutorialStep === 2) {
      this.tutorialStep = -1;
      this.renderer.highlightCells = [];
    }
    this.syncWindowState();
  }

  private toggleSpeed(): void {
    this.playSfx('click');
    this.sim.simSpeed = this.sim.simSpeed === 1 ? 2 : 1;
  }

  private updateTutorialHighlights(): void {
    if (this.tutorialStep < 0 || this.tutorialStep >= STAGE1_TUTORIAL_STEPS.length) {
      this.renderer.highlightCells = [];
      return;
    }
    const step = STAGE1_TUTORIAL_STEPS[this.tutorialStep];
    this.renderer.highlightCells = step.highlightCells ?? [];
  }

  private checkTutorialProgress(): void {
    if (this.tutorialStep < 0) return;

    if (this.tutorialStep === 0) {
      // Check if Solara City at (7, 6) is now powered!
      const solara = this.sim.grid[6]?.[7];
      if (solara && solara.powered) {
        this.tutorialStep = 1;
        this.updateTutorialHighlights();
        this.playSfx('season');
        this.hud.showToast('Solara City is lit! Now add a Battery for cloudy hours.');
      }
    } else if (this.tutorialStep === 1) {
      // Check if any battery exists on the grid connected to Solara City
      const solara = this.sim.grid[6]?.[7];
      let hasConnectedBat = false;
      for (const row of this.sim.grid) {
        for (const cell of row) {
          if (cell.node === 'battery' && solara && cell.componentId === solara.componentId) {
            hasConnectedBat = true;
          }
        }
      }
      if (hasConnectedBat) {
        this.tutorialStep = 2;
        this.updateTutorialHighlights();
        this.playSfx('season');
        this.hud.showToast('Battery connected! Press Run Season to test your grid.');
      }
    }
  }

  private applyToolAt(col: number, row: number, tool: ToolId, silentFail = false): void {
    const res = this.sim.applyTool(col, row, tool);
    if (res.ok && res.changed) {
      if (tool === 'demolish') this.playSfx('remove');
      else if (tool === 'ac' || tool === 'hvdc') this.playSfx('wire');
      else this.playSfx('build');
      this.cursorCell = { col, row };
      navigator.vibrate?.(12);
      this.checkTutorialProgress();
      this.syncWindowState();
    } else if (!silentFail && res.reason) {
      this.hud.showToast(res.reason, 1.8);
    }
  }

  private bindEvents(): void {
    window.addEventListener('resize', () => this.renderer.resize());

    // Prevent context menu on canvas so right-click can demolish cleanly
    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());

    this.canvas.addEventListener('pointerdown', (e) => {
      this.unlockAudio();
      if (this.screen !== 'playing' || this.hud.modalOpen) return;
      const cell = this.renderer.screenToCell(e.clientX, e.clientY, this.sim.level.cols, this.sim.level.rows);
      if (!cell) return;

      this.isDragging = true;
      this.dragTool = e.button === 2 ? 'demolish' : this.activeTool;
      this.lastDragKey = `${cell.col},${cell.row}`;
      this.applyToolAt(cell.col, cell.row, this.dragTool, false);
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (this.screen !== 'playing') return;
      const cell = this.renderer.screenToCell(e.clientX, e.clientY, this.sim.level.cols, this.sim.level.rows);
      this.renderer.hoveredCell = cell;

      if (this.isDragging && cell && !this.hud.modalOpen) {
        const key = `${cell.col},${cell.row}`;
        if (key !== this.lastDragKey) {
          this.lastDragKey = key;
          // Continuous drag applies wires or demolish smoothly
          if (this.dragTool === 'ac' || this.dragTool === 'hvdc' || this.dragTool === 'demolish') {
            this.applyToolAt(cell.col, cell.row, this.dragTool, true);
          }
        }
      }
    });

    const endDrag = () => {
      this.isDragging = false;
      this.lastDragKey = '';
    };
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);

    window.addEventListener('keydown', (e) => {
      if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.startGame(this.stageIndex);
        return;
      }
      if (this.screen !== 'playing') return;
      if (this.hud.modalOpen) {
        if (e.key === 'Escape' || e.key === 'Enter') {
          this.hud.hideModals();
        }
        return;
      }

      if (TOOL_HOTKEYS[e.key]) {
        this.selectTool(TOOL_HOTKEYS[e.key]);
      } else if (e.key === ' ') {
        e.preventDefault();
        this.toggleSim();
      } else if (e.key === 'r' || e.key === 'R') {
        this.resetCurrentStage();
      }
    });
  }

  private pollHardwareGamepad(dt: number): void {
    if (this.screen !== 'playing' || this.hud.modalOpen) return;
    const pads = navigator.getGamepads?.();
    const gp = pads?.[0];
    if (!gp) return;

    this.gamepadCooldown = Math.max(0, this.gamepadCooldown - dt);
    if (this.gamepadCooldown > 0) return;

    const axX = gp.axes[0] ?? 0;
    const axY = gp.axes[1] ?? 0;
    let dc = 0;
    let dr = 0;
    if (axX < -0.45 || gp.buttons[14]?.pressed) dc = -1;
    else if (axX > 0.45 || gp.buttons[15]?.pressed) dc = 1;
    if (axY < -0.45 || gp.buttons[12]?.pressed) dr = -1;
    else if (axY > 0.45 || gp.buttons[13]?.pressed) dr = 1;

    if (dc !== 0 || dr !== 0) {
      this.cursorCell.col = Math.max(0, Math.min(this.sim.level.cols - 1, this.cursorCell.col + dc));
      this.cursorCell.row = Math.max(0, Math.min(this.sim.level.rows - 1, this.cursorCell.row + dr));
      this.renderer.hoveredCell = { ...this.cursorCell };
      this.gamepadCooldown = 0.16;
    } else if (gp.buttons[0]?.pressed) {
      this.applyToolAt(this.cursorCell.col, this.cursorCell.row, this.activeTool, false);
      this.gamepadCooldown = 0.22;
    } else if (gp.buttons[1]?.pressed) {
      this.applyToolAt(this.cursorCell.col, this.cursorCell.row, 'demolish', false);
      this.gamepadCooldown = 0.22;
    } else if (gp.buttons[9]?.pressed) {
      this.toggleSim();
      this.gamepadCooldown = 0.3;
    }
  }

  private loop(now: number): void {
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;

    if (!this.paused) {
      this.pollHardwareGamepad(dt);
      if (this.screen === 'playing' && !this.hud.modalOpen) {
        this.sim.step(dt);
      }
      this.renderer.render(this.sim, dt);
      this.hud.update(
        this.sim,
        this.activeTool,
        this.tutorialStep,
        this.audio.isMuted(),
        dt
      );
      this.syncWindowState();
    }

    this.rafId = requestAnimationFrame((t) => this.loop(t));
  }

  private registerWindowHandle(): void {
    window.game = {
      state: {
        screen: this.screen,
        score: this.totalScore,
        lives: 3,
        stage: this.stageIndex + 1,
        season: this.sim.currentSeason,
        weather: this.sim.currentWeather,
        simRunning: this.sim.simRunning,
        budgetM: this.sim.budgetM,
        lightsOnPct: this.sim.metrics.lightsOnPct,
        carbonIntensity: this.sim.metrics.carbonIntensity,
        householdBill: this.sim.metrics.householdBill,
        tutorialStep: this.tutorialStep,
        player: { x: this.cursorCell.col, y: this.cursorCell.row, tool: this.activeTool },
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.ceil(seconds / 0.05));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.sim.step(dt);
        }
        this.renderer.render(this.sim, dt);
        this.hud.update(this.sim, this.activeTool, this.tutorialStep, this.audio.isMuted(), dt);
        this.syncWindowState();
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
        this.lastTime = performance.now();
      },
      startStage: (idx: number) => this.startGame(idx),
      toggleSim: (running?: boolean) => this.toggleSim(running),
    };
  }

  private syncWindowState(): void {
    if (!window.game) return;
    const s = window.game.state;
    s.screen = this.screen;
    s.score = this.totalScore;
    s.stage = this.stageIndex + 1;
    s.season = this.sim.currentSeason;
    s.weather = this.sim.currentWeather;
    s.simRunning = this.sim.simRunning;
    s.budgetM = this.sim.budgetM;
    s.lightsOnPct = Math.round(this.sim.metrics.lightsOnPct * 10) / 10;
    s.carbonIntensity = Math.round(this.sim.metrics.carbonIntensity);
    s.householdBill = Math.round(this.sim.metrics.householdBill);
    s.tutorialStep = this.tutorialStep;
    s.player = { x: this.cursorCell.col, y: this.cursorCell.row, tool: this.activeTool };
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new GridSymphonyApp();
});
