import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { SoundEngine } from './audio';
import { SCENARIOS, TILES } from './data';
import { DesertTwilightRenderer } from './renderer';
import { DeepTimeSimulation, SimCallbacks } from './sim';
import {
  ConceptId,
  GameStateSnapshot,
  SaveData,
  ScreenMode,
  ToolSelection,
} from './types';
import { GameUI } from './ui';

const SAVE_KEY = 'deeptime_warning_save_v1';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highScore: 0,
  unlockedSites: [0],
  seenConcepts: [],
  tutorialDone: false,
};

class DeepTimeGame {
  private canvas: HTMLCanvasElement;
  private renderer: DesertTwilightRenderer;
  private sim: DeepTimeSimulation;
  private sound: SoundEngine;
  private ui: GameUI;

  private screen: ScreenMode = 'title';
  private selectedTool: ToolSelection = 'thorns';
  private paused = false;
  private timeSec = 0;
  private lastRafMs = 0;
  private rafId = 0;

  private save: SaveData = structuredClone(DEFAULT_SAVE);
  private tutorialStep: number | null = 0;
  private conceptQueue: ConceptId[] = [];
  private activeConcept: ConceptId | null = null;
  private isPointerDown = false;
  private lastPaintedCell = '';
  private gamepadCursor = { col: 3, row: 2, cooldown: 0 };

  constructor() {
    this.canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
    this.sim = new DeepTimeSimulation();
    this.renderer = new DesertTwilightRenderer(this.canvas);
    this.sound = new SoundEngine();

    this.ui = new GameUI({
      onStartMission: () => this.startMission(),
      onSelectSite: (id) => this.selectSite(id),
      onSelectTool: (tool) => {
        this.selectedTool = tool;
        this.sound.unlockAndStartBgm();
        this.sound.playClick();
      },
      onSelectCategory: () => {
        this.sound.unlockAndStartBgm();
        this.sound.playClick();
      },
      onSimulate: () => this.runSimulation(),
      onToggleSpeed: () => this.toggleSpeed(),
      onResetGrid: () => this.resetGrid(),
      onToggleMute: () => {
        const muted = this.sound.toggleMute();
        this.ui.setMuteLabel(muted);
      },
      onSkipTutorial: () => this.completeTutorial(),
      onConceptDismiss: () => {
        this.sound.playClick();
        this.activeConcept = null;
        this.pumpConceptQueue();
      },
      onReportRevise: () => {
        this.sound.playClick();
        this.sim.resetSimulationState();
        this.screen = 'playing';
        this.ui.showEraBanner(null);
        this.syncHud();
      },
      onReportNextSite: () => {
        this.sound.playClick();
        const nextId = Math.min(SCENARIOS.length - 1, this.sim.scenario.id + 1);
        this.selectSite(nextId);
      },
    });

    this.bindInputEvents();
    this.registerWindowHandle();
    void this.bootstrap();
  }

  private async bootstrap(): Promise<void> {
    await document.fonts.ready;
    await this.sound.init();
    this.ui.setMuteLabel(this.sound.isMuted());

    const loaded = await loadState<Partial<SaveData>>(SAVE_KEY, DEFAULT_SAVE);
    if (loaded && typeof loaded === 'object') {
      this.save = {
        ...structuredClone(DEFAULT_SAVE),
        ...loaded,
        highScore: Number.isFinite(loaded.highScore) ? Number(loaded.highScore) : 0,
        unlockedSites: Array.isArray(loaded.unlockedSites) && loaded.unlockedSites.length > 0
          ? loaded.unlockedSites
          : [0],
        seenConcepts: Array.isArray(loaded.seenConcepts) ? loaded.seenConcepts : [],
        tutorialDone: Boolean(loaded.tutorialDone),
      };
    }

    this.ui.populateSites(this.save.unlockedSites, this.sim.scenario.id);
    this.tutorialStep = this.save.tutorialDone ? null : 0;

    registerAutoSave(() => this.save, { intervalMs: 12000, key: SAVE_KEY });

    // Seed a subtle ambient desert preview layout on the title screen (cleared when mission begins)
    this.handleResize();
    this.syncHud();
    this.lastRafMs = performance.now();
    this.rafId = requestAnimationFrame((t) => this.loop(t));
  }

  private bindInputEvents(): void {
    window.addEventListener('resize', () => this.handleResize());

    this.canvas.addEventListener('pointerdown', (e) => {
      if (this.screen !== 'playing' || this.ui.isModalOpen()) return;
      this.sound.unlockAndStartBgm();
      this.isPointerDown = true;
      this.lastPaintedCell = '';
      this.handleCanvasPointer(e.clientX, e.clientY, true);
    });

    this.canvas.addEventListener('pointermove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;
      this.renderer.hoveredCell = this.renderer.screenToGrid(sx, sy, this.sim.gridSize);

      if (this.isPointerDown && this.screen === 'playing' && !this.ui.isModalOpen()) {
        this.handleCanvasPointer(e.clientX, e.clientY, false);
      }
    });

    window.addEventListener('pointerup', () => {
      this.isPointerDown = false;
      this.lastPaintedCell = '';
    });

    this.canvas.addEventListener('pointerleave', () => {
      this.renderer.hoveredCell = null;
    });

    window.addEventListener('keydown', (e) => {
      if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.startMission();
        return;
      }
      if (this.ui.isModalOpen()) {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
          e.preventDefault();
          this.ui.dismissConceptModal();
        }
        return;
      }
      if (this.screen !== 'playing') return;

      if (e.key === '1') this.ui.setCategory('architecture');
      else if (e.key === '2') this.ui.setCategory('pictogram');
      else if (e.key === '3') this.ui.setCategory('oral');
      else if (e.key === '4' || e.key === 'Backspace' || e.key === 'Delete') this.ui.setCategory('erase');
      else if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') {
        this.gamepadCursor.col = Math.min(this.sim.gridSize - 1, this.gamepadCursor.col + 1);
        this.renderer.hoveredCell = { col: this.gamepadCursor.col, row: this.gamepadCursor.row };
      } else if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') {
        this.gamepadCursor.col = Math.max(0, this.gamepadCursor.col - 1);
        this.renderer.hoveredCell = { col: this.gamepadCursor.col, row: this.gamepadCursor.row };
      } else if (e.key === 'ArrowDown' || e.key.toLowerCase() === 's') {
        this.gamepadCursor.row = Math.min(this.sim.gridSize - 1, this.gamepadCursor.row + 1);
        this.renderer.hoveredCell = { col: this.gamepadCursor.col, row: this.gamepadCursor.row };
      } else if (e.key === 'ArrowUp' || e.key.toLowerCase() === 'w') {
        this.gamepadCursor.row = Math.max(0, this.gamepadCursor.row - 1);
        this.renderer.hoveredCell = { col: this.gamepadCursor.col, row: this.gamepadCursor.row };
      } else if (e.key === 'Enter') {
        this.placeTileAt(this.gamepadCursor.col, this.gamepadCursor.row, this.selectedTool);
      } else if (e.key === ' ') {
        e.preventDefault();
        if (this.sim.tiles.size === 0) {
          this.placeTileAt(this.gamepadCursor.col, this.gamepadCursor.row, this.selectedTool);
        } else {
          this.runSimulation();
        }
      } else if (e.key.toLowerCase() === 'r') {
        this.resetGrid();
      } else if (e.key.toLowerCase() === 'm') {
        const muted = this.sound.toggleMute();
        this.ui.setMuteLabel(muted);
      }
    });
  }

  private handleResize(): void {
    this.renderer.resize(window.innerWidth, window.innerHeight, this.sim.gridSize);
  }

  private handleCanvasPointer(clientX: number, clientY: number, isClick: boolean): void {
    const rect = this.canvas.getBoundingClientRect();
    const cell = this.renderer.screenToGrid(
      clientX - rect.left,
      clientY - rect.top,
      this.sim.gridSize
    );
    if (!cell) return;
    const cellKey = `${cell.col},${cell.row}`;
    if (!isClick && cellKey === this.lastPaintedCell) return;
    this.lastPaintedCell = cellKey;
    this.placeTileAt(cell.col, cell.row, this.selectedTool);
  }

  public startMission(): void {
    this.sound.unlockAndStartBgm();
    this.sound.playClick();
    this.ui.hideTitle();
    this.screen = 'playing';
    this.handleResize();
    this.syncHud();

    if (!this.save.tutorialDone && this.sim.scenario.id === 0) {
      this.tutorialStep = 0;
      this.ui.updateTutorial(0);
    } else {
      this.tutorialStep = null;
      this.ui.updateTutorial(null);
    }
  }

  public selectSite(siteId: number): void {
    this.sim.loadScenario(siteId);
    this.screen = 'playing';
    this.ui.showEraBanner(null);
    this.ui.populateSites(this.save.unlockedSites, this.sim.scenario.id);
    this.handleResize();
    this.syncHud();

    if (siteId === 2) {
      this.triggerConceptOnce('pharaoh_trap');
    }
  }

  public placeTileAt(col: number, row: number, tool: ToolSelection = this.selectedTool): boolean {
    if (this.screen !== 'playing' || this.sim.isSimulating) return false;
    if (tool === 'erase') {
      const removed = this.sim.removeTile(col, row);
      if (removed) {
        this.sound.playErase();
        this.renderer.spawnPlacementBurst(col, row, '#e84855');
        this.syncHud();
      }
      return removed;
    }

    const placed = this.sim.placeTile(col, row, tool, performance.now());
    if (!placed) return false;

    const def = TILES[tool];
    if (def.category === 'architecture') {
      this.sound.playPlaceArchitecture();
      this.renderer.spawnPlacementBurst(col, row, '#f28c38');
    } else if (def.category === 'pictogram') {
      this.sound.playCarvePictogram();
      this.renderer.spawnPlacementBurst(col, row, '#a78bfa');
    } else {
      this.sound.playPlaceOral();
      this.renderer.spawnPlacementBurst(col, row, '#4cc9b0');
    }

    // Light haptic feedback on mobile devices
    navigator.vibrate?.(12);

    // Trigger educational concept pop-ups when encountering new mechanics
    if (def.conceptTrigger) {
      this.triggerConceptOnce(def.conceptTrigger);
    }

    const metrics = this.sim.evaluateMetrics();
    if (metrics.allure >= 32 || metrics.pharaohPenalty) {
      this.triggerConceptOnce('pharaoh_trap');
    }

    // Advance interactive onboarding tutorial steps
    this.advanceTutorialOnPlacement(tool);
    this.syncHud();
    return true;
  }

  private advanceTutorialOnPlacement(tool: ToolSelection): void {
    if (this.tutorialStep === null) return;
    if (this.tutorialStep === 0 && tool === 'thorns') {
      this.tutorialStep = 1;
      this.ui.setCategory('pictogram');
      this.ui.selectTool('suffering');
      this.selectedTool = 'suffering';
      this.ui.updateTutorial(1);
    } else if (this.tutorialStep === 1 && tool === 'suffering') {
      this.tutorialStep = 2;
      this.ui.setCategory('oral');
      this.ui.selectTool('story_stone');
      this.selectedTool = 'story_stone';
      this.ui.updateTutorial(2);
    } else if (this.tutorialStep === 2 && tool === 'story_stone') {
      this.tutorialStep = 3;
      this.ui.updateTutorial(3);
    }
  }

  private completeTutorial(): void {
    this.tutorialStep = null;
    this.save.tutorialDone = true;
    this.ui.updateTutorial(null);
    void saveState(SAVE_KEY, this.save);
  }

  private triggerConceptOnce(id: ConceptId): void {
    if (this.save.seenConcepts.includes(id)) return;
    this.save.seenConcepts.push(id);
    void saveState(SAVE_KEY, this.save);
    this.conceptQueue.push(id);
    this.pumpConceptQueue();
  }

  private pumpConceptQueue(): void {
    if (this.activeConcept !== null || this.conceptQueue.length === 0) return;
    if (this.screen === 'title') return;
    const next = this.conceptQueue.shift()!;
    this.activeConcept = next;
    this.ui.showConceptPopup(next);
  }

  private toggleSpeed(): void {
    this.sound.playClick();
    this.sim.simSpeed = this.sim.simSpeed === 1 ? 2 : 1;
    this.ui.setSpeedLabel(this.sim.simSpeed);
  }

  public resetGrid(): void {
    if (this.sim.isSimulating) return;
    this.sound.playErase();
    this.sim.clearGrid();
    this.ui.showEraBanner(null);
    this.syncHud();
  }

  public runSimulation(): void {
    if (this.sim.isSimulating || this.screen === 'title') return;
    this.sound.unlockAndStartBgm();
    this.sound.playClick();
    if (this.tutorialStep === 3) {
      this.completeTutorial();
    }
    this.screen = 'simulating';
    this.sim.startSimulation(this.getSimCallbacks());
    this.syncHud();
  }

  private getSimCallbacks(): SimCallbacks {
    return {
      onEraStart: (era) => {
        this.sound.playEraTick(era.index);
        this.ui.showEraBanner(era);
        if (era.index === 1) {
          this.triggerConceptOnce('cultural_drift');
        }
        this.syncHud();
      },
      onVisitorFlee: (v) => {
        this.sound.playVisitorFlee();
        this.renderer.spawnPlacementBurst(Math.round(v.x), Math.round(v.y), '#4cc9b0');
      },
      onVaultBreach: () => {
        this.sound.playDiggerAlert();
        this.renderer.triggerBreachFlash();
        this.renderer.spawnPlacementBurst(this.sim.vaultCol, this.sim.vaultRow, '#e84855');
        navigator.vibrate?.(45);
        this.syncHud();
      },
      onSimulationComplete: (passed, score, tip) => {
        this.screen = 'gameover';
        if (passed) {
          this.sound.playVictory();
          const nextSite = this.sim.scenario.id + 1;
          if (nextSite < SCENARIOS.length && !this.save.unlockedSites.includes(nextSite)) {
            this.save.unlockedSites.push(nextSite);
            this.ui.populateSites(this.save.unlockedSites, this.sim.scenario.id);
          }
        } else {
          this.sound.playFail();
        }
        this.save.highScore = Math.max(this.save.highScore, score);
        void saveState(SAVE_KEY, this.save);

        const metrics = this.sim.evaluateMetrics(1.0);
        this.syncHud();
        this.ui.showReport(
          passed,
          this.sim.vaultIntegrity,
          metrics,
          score,
          this.sim.eraLogs,
          tip,
          this.sim.scenario.id + 1 < SCENARIOS.length
        );
      },
    };
  }

  private syncHud(): void {
    const metrics = this.sim.evaluateMetrics();
    this.ui.updateHud(
      this.sim.budgetRemaining,
      metrics,
      this.sim.vaultIntegrity,
      this.sim.isSimulating
    );
  }

  private pollGamepad(dt: number): void {
    if (this.screen !== 'playing' || this.ui.isModalOpen()) return;
    const pads = navigator.getGamepads?.();
    if (!pads || !pads[0]) return;
    const pad = pads[0];
    this.gamepadCursor.cooldown = Math.max(0, this.gamepadCursor.cooldown - dt);
    if (this.gamepadCursor.cooldown > 0) return;

    const axX = pad.axes[0] ?? 0;
    const axY = pad.axes[1] ?? 0;
    let moved = false;
    if (axX > 0.5 || pad.buttons[15]?.pressed) {
      this.gamepadCursor.col = Math.min(this.sim.gridSize - 1, this.gamepadCursor.col + 1);
      moved = true;
    } else if (axX < -0.5 || pad.buttons[14]?.pressed) {
      this.gamepadCursor.col = Math.max(0, this.gamepadCursor.col - 1);
      moved = true;
    }
    if (axY > 0.5 || pad.buttons[13]?.pressed) {
      this.gamepadCursor.row = Math.min(this.sim.gridSize - 1, this.gamepadCursor.row + 1);
      moved = true;
    } else if (axY < -0.5 || pad.buttons[12]?.pressed) {
      this.gamepadCursor.row = Math.max(0, this.gamepadCursor.row - 1);
      moved = true;
    }
    if (moved) {
      this.renderer.hoveredCell = { col: this.gamepadCursor.col, row: this.gamepadCursor.row };
      this.gamepadCursor.cooldown = 0.16;
    }
    if (pad.buttons[0]?.pressed) {
      this.placeTileAt(this.gamepadCursor.col, this.gamepadCursor.row, this.selectedTool);
      this.gamepadCursor.cooldown = 0.22;
    }
  }

  public step(dtSeconds: number): void {
    if (this.paused) return;
    const clampedDt = Math.min(0.1, Math.max(0, dtSeconds));
    this.timeSec += clampedDt;

    this.pollGamepad(clampedDt);

    const windBoost = this.sim.isSimulating ? 0.8 + this.sim.currentEraIndex * 0.4 : 0;
    this.renderer.update(clampedDt, windBoost);

    if (this.sim.isSimulating && !this.ui.isModalOpen()) {
      this.sim.update(clampedDt, this.getSimCallbacks());
      this.syncHud();
    }

    this.renderer.render(this.sim, this.timeSec, this.selectedTool);
  }

  private loop(nowMs: number): void {
    const dt = (nowMs - this.lastRafMs) / 1000;
    this.lastRafMs = nowMs;
    this.step(dt);
    this.rafId = requestAnimationFrame((t) => this.loop(t));
  }

  private getStateSnapshot(): GameStateSnapshot {
    const metrics = this.sim.evaluateMetrics();
    return {
      screen: this.screen === 'simulating' ? 'playing' : this.screen,
      score: this.sim.lastScore,
      lives: Math.ceil(this.sim.vaultIntegrity / 25),
      siteId: this.sim.scenario.id,
      budgetRemaining: this.sim.budgetRemaining,
      dread: metrics.dread,
      allure: metrics.allure,
      oral: metrics.oral,
      vaultIntegrity: this.sim.vaultIntegrity,
      currentEraIndex: this.sim.currentEraIndex,
      currentYear: this.sim.currentYear,
      tileCount: this.sim.tiles.size,
      tutorialStep: this.tutorialStep ?? -1,
      player: {
        selectedTool: this.selectedTool,
        placedCount: this.sim.tiles.size,
      },
    };
  }

  private registerWindowHandle(): void {
    const self = this;
    window.game = {
      get state(): GameStateSnapshot {
        return self.getStateSnapshot();
      },
      sim(seconds: number): void {
        const steps = Math.max(1, Math.ceil(seconds / 0.05));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.step(dt);
        }
      },
      pause(): void {
        self.paused = true;
      },
      resume(): void {
        self.paused = false;
      },
      startMission(): void {
        self.startMission();
      },
      placeTileAt(col: number, row: number, tool?: ToolSelection): boolean {
        return self.placeTileAt(col, row, tool);
      },
      runSimulation(): void {
        self.runSimulation();
      },
      resetGrid(): void {
        self.resetGrid();
      },
    };
  }
}

new DeepTimeGame();
