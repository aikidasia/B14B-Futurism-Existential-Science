import Phaser from 'phaser';
import { createAudio } from '@pillowfort/web-kit/audio';
import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import { CircuitScene } from './CircuitScene';
import { LEVELS } from './levels';
import { simulateCircuit } from './quantum';
import type { GameScreen, GateType, LevelConfig, PlacedGate, SaveProgress, SimulationResult } from './types';
import { UIController } from './ui';

const DEFAULT_SAVE: SaveProgress = {
  schemaVersion: 1,
  unlockedLevel: 1,
  completedLevels: [],
  bestScores: {},
  seenConcepts: [],
  totalScore: 0,
};

class CryoQubitLabApp {
  private phaserGame!: Phaser.Game;
  private circuitScene!: CircuitScene;
  private ui!: UIController;
  private audio = createAudio({ bgmVolume: 0.32, sfxVolume: 0.65 });

  private screen: GameScreen = 'title';
  private save: SaveProgress = structuredClone(DEFAULT_SAVE);
  private levelIndex = 0;
  private gates: PlacedGate[] = [];
  private undoStack: PlacedGate[][] = [];
  private selectedGate: GateType = 'H';
  private pendingCnot: { col: number; qubit: number } | null = null;
  private highlightSlot: { qubit: number; col: number } | null = null;
  private activeHintBanner: { title: string; body: string } | null = null;
  private tutorialStepIndex = 0;

  private temperatureMk = 15.0;
  private cryoCooldown = 0;
  private warnCooldown = 0;
  private winDelayTimer = -1;
  private levelSolved = false;
  private paused = false;
  private audioUnlocked = false;
  private simResult!: SimulationResult;
  private gateIdCounter = 1;

  public async boot(): Promise<void> {
    // Wait briefly for offline fonts so canvas text uses SpaceMono/ChakraPetch
    if (document.fonts?.ready) {
      await Promise.race([
        document.fonts.ready,
        new Promise((r) => setTimeout(r, 400)),
      ]);
    }

    // Hydrate saved progress defensively
    try {
      const raw = await loadState<Partial<SaveProgress>>('cryo_qubit_progress', DEFAULT_SAVE);
      this.save = {
        ...structuredClone(DEFAULT_SAVE),
        ...raw,
        unlockedLevel: Number.isFinite(raw?.unlockedLevel) ? (raw.unlockedLevel as number) : 1,
        completedLevels: Array.isArray(raw?.completedLevels) ? raw.completedLevels : [],
        bestScores: raw?.bestScores && typeof raw.bestScores === 'object' ? raw.bestScores : {},
        seenConcepts: Array.isArray(raw?.seenConcepts) ? raw.seenConcepts : [],
        totalScore: Number.isFinite(raw?.totalScore) ? (raw.totalScore as number) : 0,
      };
    } catch {
      this.save = structuredClone(DEFAULT_SAVE);
    }

    // Load audio tracks (decoded lazily after first user gesture)
    void this.audio.load({
      bgm: 'assets/audio/cryo_ambient.mp3',
      place: 'assets/audio/sfx_place.wav',
      remove: 'assets/audio/sfx_remove.wav',
      cryo: 'assets/audio/sfx_cryo.wav',
      win: 'assets/audio/sfx_win.wav',
      warn: 'assets/audio/sfx_warn.wav',
      click: 'assets/audio/sfx_click.wav',
      hint: 'assets/audio/sfx_hint.wav',
    });

    this.ui = new UIController({
      onStartGame: () => this.startGame(),
      onSelectGate: (g) => this.selectGate(g),
      onUndo: () => this.undo(),
      onReset: () => this.resetCircuit(),
      onHint: () => this.applyHint(),
      onCryoPulse: () => this.triggerCryoPulse(),
      onToggleMute: () => this.toggleMute(),
      onSelectLevel: (idx) => this.loadLevel(idx, true),
      onNextLevel: () => this.nextLevel(),
      onReplayLevel: () => this.loadLevel(this.levelIndex, false),
      onCancelCnot: () => this.cancelPendingCnot(),
      onConceptDismiss: () => this.syncAll(),
      onUiClick: () => this.playSfx('click'),
    });

    this.circuitScene = new CircuitScene();
    this.circuitScene.setHooks({
      onSlotClick: (q, c) => this.handleSlotClick(q, c),
      onSceneReady: () => {
        this.loadLevel(0, false);
        if (this.screen === 'title') {
          this.ui.showTitle();
        }
      },
    });

    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      parent: 'game-container',
      backgroundColor: '#070b14',
      scale: {
        mode: Phaser.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight,
        autoCenter: Phaser.Scale.NO_CENTER,
      },
      render: {
        antialias: true,
        mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      },
      scene: [this.circuitScene],
    };

    this.phaserGame = new Phaser.Game(config);

    // Handle WebGL context loss gracefully
    this.phaserGame.canvas?.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });

    // Register auto-save
    registerAutoSave(() => ({ cryo_qubit_progress: this.save }), { intervalMs: 12000 });

    // Bind keyboard shortcuts
    window.addEventListener('keydown', (e) => this.handleKeyDown(e));

    // Fixed-step thermal/cooldown simulation tick
    let lastTs = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - lastTs) / 1000, 0.05);
      lastTs = now;
      if (!this.paused) {
        this.stepSimulation(dt);
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);

    this.exposeWindowHandle();
  }

  private unlockAudio(): void {
    if (this.audioUnlocked) return;
    this.audioUnlocked = true;
    void this.audio.unlock();
    this.audio.playBgm('bgm', { loop: true, volume: 0.32, fadeMs: 700 });
    this.ui.setMutedIcon(this.audio.isMuted());
  }

  private playSfx(key: string): void {
    if (!this.audioUnlocked) return;
    this.audio.playSfx(key);
  }

  private toggleMute(): void {
    this.unlockAudio();
    this.audio.toggleMute();
    this.ui.setMutedIcon(this.audio.isMuted());
  }

  private startGame(): void {
    this.unlockAudio();
    this.playSfx('click');
    this.screen = 'playing';
    this.ui.showGameplay();
    this.loadLevel(this.levelIndex, true);
  }

  private get currentLevel(): LevelConfig {
    return LEVELS[this.levelIndex] ?? LEVELS[0];
  }

  public loadLevel(index: number, triggerIntroConcepts = true): void {
    this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
    const lvl = this.currentLevel;
    this.gates = [];
    this.undoStack = [];
    this.selectedGate = lvl.availableGates[0];
    this.pendingCnot = null;
    this.highlightSlot = null;
    this.activeHintBanner = null;
    this.tutorialStepIndex = 0;
    this.temperatureMk = 15.0;
    this.cryoCooldown = 0;
    this.warnCooldown = 0;
    this.winDelayTimer = -1;
    this.levelSolved = false;

    this.ui.renderLevelHeader(lvl);
    this.ui.renderLevelsModal(this.levelIndex, this.save);
    this.recomputeQuantum();
    this.updateTutorialState();
    this.syncAll();

    // Auto-trigger educational concept pop-ups for new concepts on first encounter
    if (triggerIntroConcepts && this.screen === 'playing') {
      const unseen = lvl.introConceptIds.filter((id) => !this.save.seenConcepts.includes(id));
      if (unseen.length > 0) {
        this.save.seenConcepts.push(...unseen);
        void saveState('cryo_qubit_progress', this.save);
        this.ui.queueConceptPopups(unseen);
      }
    }
  }

  private nextLevel(): void {
    if (this.levelIndex + 1 < LEVELS.length) {
      this.loadLevel(this.levelIndex + 1, true);
    } else {
      this.loadLevel(0, false);
    }
  }

  private selectGate(gate: GateType): void {
    this.unlockAudio();
    this.playSfx('click');
    this.selectedGate = gate;
    this.pendingCnot = null;
    if (this.levelIndex === 0 && this.tutorialStepIndex === 0 && gate === 'H') {
      this.tutorialStepIndex = 1;
    }
    this.updateTutorialState();
    this.syncAll();
  }

  private cancelPendingCnot(): void {
    this.pendingCnot = null;
    this.playSfx('click');
    this.syncAll();
  }

  private pushUndo(): void {
    this.undoStack.push(this.gates.map((g) => ({ ...g })));
    if (this.undoStack.length > 30) {
      this.undoStack.shift();
    }
  }

  private undo(): void {
    if (this.undoStack.length === 0 || this.levelSolved) return;
    this.playSfx('remove');
    this.gates = this.undoStack.pop()!;
    this.pendingCnot = null;
    this.activeHintBanner = null;
    this.recomputeQuantum();
    this.updateTutorialState();
    this.syncAll();
  }

  private resetCircuit(): void {
    if (this.gates.length === 0 && !this.pendingCnot) return;
    this.pushUndo();
    this.playSfx('remove');
    this.gates = [];
    this.pendingCnot = null;
    this.activeHintBanner = null;
    this.highlightSlot = null;
    this.levelSolved = false;
    this.winDelayTimer = -1;
    this.recomputeQuantum();
    this.updateTutorialState();
    this.syncAll();
  }

  private handleSlotClick(qubit: number, col: number): void {
    if (this.screen !== 'playing' || this.ui.isModalOpen() || this.levelSolved) return;
    this.unlockAudio();

    const lvl = this.currentLevel;

    // 1. If completing a pending CNOT in this column
    if (this.pendingCnot) {
      if (this.pendingCnot.col === col && this.pendingCnot.qubit !== qubit) {
        this.pushUndo();
        // Remove any existing gates occupying control or target in this column
        this.gates = this.gates.filter(
          (g) =>
            g.col !== col ||
            (g.qubit !== this.pendingCnot!.qubit &&
              g.targetQubit !== this.pendingCnot!.qubit &&
              g.qubit !== qubit &&
              g.targetQubit !== qubit),
        );
        this.gates.push({
          id: `g_${this.gateIdCounter++}`,
          type: 'CNOT',
          col,
          qubit: this.pendingCnot.qubit,
          targetQubit: qubit,
        });
        this.pendingCnot = null;
        this.addGateHeat();
        this.playSfx('place');
        this.circuitScene.triggerGateBurst(qubit, col, 0x00f0ff);
        this.onCircuitModified();
        return;
      } else {
        // Clicked same slot or different column -> cancel pending CNOT
        this.pendingCnot = null;
        this.syncAll();
        return;
      }
    }

    // 2. Check if clicking an already-occupied slot -> remove that gate!
    const existingIdx = this.gates.findIndex(
      (g) => g.col === col && (g.qubit === qubit || g.targetQubit === qubit),
    );
    if (existingIdx !== -1) {
      this.pushUndo();
      this.gates.splice(existingIdx, 1);
      this.playSfx('remove');
      this.onCircuitModified();
      return;
    }

    // 3. Placing a new gate
    if (this.selectedGate === 'CNOT') {
      if (lvl.numQubits === 2) {
        // Effortless 1-click CNOT on 2-qubit boards!
        const targetQubit = qubit === 0 ? 1 : 0;
        this.pushUndo();
        this.gates = this.gates.filter((g) => g.col !== col);
        this.gates.push({
          id: `g_${this.gateIdCounter++}`,
          type: 'CNOT',
          col,
          qubit,
          targetQubit,
        });
        this.addGateHeat();
        this.playSfx('place');
        this.circuitScene.triggerGateBurst(targetQubit, col, 0x00f0ff);
        this.onCircuitModified();
      } else {
        // Multi-qubit board: set control and highlight valid target rails in same column
        this.pendingCnot = { col, qubit };
        this.playSfx('click');
        this.syncAll();
      }
      return;
    }

    // Single-qubit gate (H, Z, S, X)
    this.pushUndo();
    this.gates.push({
      id: `g_${this.gateIdCounter++}`,
      type: this.selectedGate,
      col,
      qubit,
    });
    this.addGateHeat();
    this.playSfx('place');
    const burstColor =
      this.selectedGate === 'Z' || this.selectedGate === 'S'
        ? 0xc06cff
        : this.selectedGate === 'X'
          ? 0xff9f43
          : 0x00f0ff;
    this.circuitScene.triggerGateBurst(qubit, col, burstColor);
    this.onCircuitModified();
  }

  private addGateHeat(): void {
    const lvl = this.currentLevel;
    if (lvl.heatPerGate > 0) {
      this.temperatureMk = Math.min(98, this.temperatureMk + lvl.heatPerGate);
    }
  }

  private onCircuitModified(): void {
    this.activeHintBanner = null;
    this.highlightSlot = null;
    this.recomputeQuantum();
    this.updateTutorialState();
    this.syncAll();
    this.checkWinCondition();
  }

  public triggerCryoPulse(): void {
    const lvl = this.currentLevel;
    if (!lvl.cryoEnabled || this.cryoCooldown > 0.05) return;
    this.unlockAudio();
    this.temperatureMk = Math.max(15.0, this.temperatureMk - 38);
    this.cryoCooldown = 3.5;
    this.playSfx('cryo');
    this.circuitScene.triggerCryoShockwave();
    this.recomputeQuantum();
    this.syncAll();
    this.checkWinCondition();
  }

  public applyHint(): void {
    if (this.screen !== 'playing' || this.levelSolved) return;
    this.unlockAudio();
    const lvl = this.currentLevel;

    // Find first solution step not yet present in circuit
    for (const step of lvl.solutionHints) {
      const exists = this.gates.some(
        (g) =>
          g.type === step.type &&
          g.col === step.col &&
          g.qubit === step.qubit &&
          (step.type !== 'CNOT' || g.targetQubit === step.targetQubit),
      );
      if (!exists) {
        this.selectedGate = step.type;
        this.highlightSlot = { qubit: step.qubit, col: step.col };
        this.activeHintBanner = {
          title: `Hint: Place ${step.type} Gate`,
          body: step.text,
        };
        this.playSfx('hint');
        this.syncAll();
        return;
      }
    }

    // If all solution gates exist, maybe temperature is too high or extra gates exist
    if (this.temperatureMk > 32 && lvl.cryoEnabled) {
      this.activeHintBanner = {
        title: 'Hint: Cool the Dilution Fridge!',
        body: 'Your circuit logic is right, but thermal noise is scrambling the state! Tap CRYO PULSE to cool back near 15 mK.',
      };
    } else {
      this.activeHintBanner = {
        title: 'Hint: Check Extra Gates',
        body: 'You have an extra gate altering the interference. Tap an extra gate to remove it, or tap Reset to try cleanly.',
      };
    }
    this.playSfx('hint');
    this.syncAll();
  }

  private recomputeQuantum(): void {
    const lvl = this.currentLevel;
    this.simResult = simulateCircuit(
      lvl.numQubits,
      lvl.numCols,
      this.gates,
      lvl.targetProbs,
      this.temperatureMk,
    );
  }

  private updateTutorialState(): void {
    const lvl = this.currentLevel;
    if (!lvl.tutorialSteps || lvl.tutorialSteps.length === 0) {
      return;
    }

    const hasH = this.gates.some((g) => g.type === 'H' && g.qubit === 0 && g.col === 0);
    if (hasH) {
      this.tutorialStepIndex = lvl.tutorialSteps.length;
      this.highlightSlot = null;
      return;
    }

    const step = lvl.tutorialSteps[this.tutorialStepIndex];
    if (step?.highlightSlot) {
      this.highlightSlot = step.highlightSlot;
    }
  }

  private checkWinCondition(): void {
    if (this.levelSolved || !this.simResult) return;
    if (this.simResult.isAligned) {
      this.levelSolved = true;
      this.winDelayTimer = 0.85;
      this.playSfx('win');
      this.circuitScene.triggerVictoryShockwave();
      if (navigator.vibrate) {
        navigator.vibrate(25);
      }
    }
  }

  private finalizeVictory(): void {
    const lvl = this.currentLevel;
    const fidelityPct = Math.round(this.simResult.fidelity * 100);
    const cryoBonus = Math.max(0, Math.round((35 - this.temperatureMk) * 20));
    const levelScore = 800 + cryoBonus + Math.max(0, (8 - this.gates.length) * 30);

    if (!this.save.completedLevels.includes(lvl.id)) {
      this.save.completedLevels.push(lvl.id);
    }
    this.save.unlockedLevel = Math.max(this.save.unlockedLevel, Math.min(LEVELS.length, lvl.id + 1));
    const prevBest = this.save.bestScores[lvl.id] ?? 0;
    if (levelScore > prevBest) {
      this.save.bestScores[lvl.id] = levelScore;
    }
    this.save.totalScore = Object.values(this.save.bestScores).reduce((a, b) => a + b, 0);
    void saveState('cryo_qubit_progress', this.save);

    this.ui.renderLevelsModal(this.levelIndex, this.save);
    this.ui.showVictoryModal(
      lvl,
      fidelityPct,
      this.temperatureMk,
      levelScore,
      this.levelIndex + 1 < LEVELS.length,
    );
  }

  private stepSimulation(dt: number): void {
    if (this.screen !== 'playing' || this.ui.isModalOpen()) return;

    const lvl = this.currentLevel;

    // Victory celebration delay before modal appears
    if (this.levelSolved && this.winDelayTimer > 0) {
      this.winDelayTimer -= dt;
      if (this.winDelayTimer <= 0) {
        this.winDelayTimer = -1;
        this.finalizeVictory();
      }
      return;
    }

    if (this.cryoCooldown > 0) {
      this.cryoCooldown = Math.max(0, this.cryoCooldown - dt);
    }
    if (this.warnCooldown > 0) {
      this.warnCooldown = Math.max(0, this.warnCooldown - dt);
    }

    // Thermal drift
    if (lvl.thermalDriftPerSec > 0 && !this.levelSolved) {
      this.temperatureMk = Math.min(96, this.temperatureMk + lvl.thermalDriftPerSec * dt);
      if (this.temperatureMk >= 62 && this.warnCooldown <= 0) {
        this.warnCooldown = 4.0;
        this.playSfx('warn');
      }
      this.recomputeQuantum();
      this.circuitScene.updateTemperature(this.temperatureMk);
      this.ui.renderSimulation(this.simResult);
    }

    this.ui.renderTemperature(this.temperatureMk, this.cryoCooldown, lvl.cryoEnabled);
  }

  private syncAll(): void {
    const lvl = this.currentLevel;
    const tutStep =
      lvl.tutorialSteps && this.tutorialStepIndex < lvl.tutorialSteps.length
        ? lvl.tutorialSteps[this.tutorialStepIndex]
        : null;

    this.ui.renderGatePalette(lvl.availableGates, this.selectedGate, tutStep?.highlightGate);
    this.ui.renderActionStates(this.undoStack.length > 0, this.gates.length > 0);
    this.ui.renderCnotBanner(this.pendingCnot ? this.pendingCnot.qubit : null);
    this.ui.renderGuideBanner(this.activeHintBanner ?? tutStep);
    this.ui.renderTemperature(this.temperatureMk, this.cryoCooldown, lvl.cryoEnabled);
    this.ui.renderSimulation(this.simResult);

    this.circuitScene.setCircuitState(
      lvl,
      this.gates,
      this.simResult,
      this.temperatureMk,
      this.selectedGate,
      this.pendingCnot,
      this.highlightSlot,
    );
  }

  private handleKeyDown(e: KeyboardEvent): void {
    if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      this.startGame();
      return;
    }
    if (this.screen !== 'playing') return;

    if (this.ui.isModalOpen()) {
      if (e.key === 'Escape' || e.key === 'Enter') {
        this.ui.advanceConceptModal();
      }
      return;
    }

    const lvl = this.currentLevel;
    const num = parseInt(e.key, 10);
    if (num >= 1 && num <= lvl.availableGates.length) {
      this.selectGate(lvl.availableGates[num - 1]);
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      this.undo();
    } else if (e.key.toLowerCase() === 'u') {
      this.undo();
    } else if (e.key.toLowerCase() === 'r') {
      this.resetCircuit();
    } else if (e.key.toLowerCase() === ' ') {
      e.preventDefault();
      this.triggerCryoPulse();
    } else if (e.key === 'Escape' && this.pendingCnot) {
      this.cancelPendingCnot();
    }
  }

  private exposeWindowHandle(): void {
    const app = this;
    window.game = {
      get state() {
        return {
          screen: app.screen,
          score: app.save.totalScore,
          lives: 3,
          levelIndex: app.levelIndex,
          levelTitle: app.currentLevel.title,
          temperatureMk: Math.round(app.temperatureMk * 10) / 10,
          fidelity: Math.round((app.simResult?.fidelity ?? 0) * 100),
          gatesPlaced: app.gates.length,
          selectedGate: app.selectedGate,
          modalOpen: app.ui.isModalOpen(),
          player: { x: 0, y: 0 },
        };
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.ceil(seconds / 0.05));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          app.stepSimulation(dt);
          app.circuitScene.stepVisuals(dt);
        }
      },
      pause() {
        app.paused = true;
      },
      resume() {
        app.paused = false;
      },
      loadLevel(index: number) {
        app.loadLevel(index, false);
      },
      triggerCryoPulse() {
        app.triggerCryoPulse();
      },
      applyHint() {
        app.applyHint();
      },
      dismissModal() {
        app.ui.closeAllModals();
      },
    };
  }
}

const app = new CryoQubitLabApp();
void app.boot();
