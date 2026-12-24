import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { GameAudio } from './audio';
import { ChartRenderer } from './chartRenderer';
import { REGION_ORDER } from './data';
import {
  adjustAllocation,
  advanceSimulationTurn,
  computeGlobalMetrics,
  createInitialState,
} from './simulation';
import { HurdleChoice, LeverId, RegionId, SimulationState, ViewMode } from './types';
import { GameUI } from './ui';

const HIGH_SCORE_KEY = 'great_convergence_high_score';

class GreatConvergenceApp {
  private state: SimulationState;
  private renderer: ChartRenderer;
  private audio: GameAudio;
  private ui: GameUI;
  private canvas: HTMLCanvasElement;
  private rafId = 0;
  private lastTs = 0;
  private paused = false;
  private modalDelayTimer = 0;

  constructor() {
    this.canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
    this.state = createInitialState(0);
    this.renderer = new ChartRenderer(this.canvas);
    this.audio = new GameAudio();

    this.ui = new GameUI({
      onStart: () => this.startFromTitle(),
      onWarmupAnswer: (guess) => this.handleWarmupAnswer(guess),
      onWarmupContinue: () => this.enterPlaying(),
      onSelectRegion: (id) => this.selectRegion(id),
      onAllocate: (rid, lever, delta) => this.allocate(rid, lever, delta),
      onAdvanceTurn: () => this.advanceTurn(),
      onSetViewMode: (mode) => this.setViewMode(mode),
      onToggleForecaster: () => this.toggleForecaster(),
      onToggleCostEff: () => this.toggleCostEff(),
      onToggleMute: () => this.toggleMute(),
      onResolveHurdle: (choice) => this.resolveHurdle(choice),
      onDismissExplanation: () => this.dismissExplanation(),
      onSkipTutorial: () => this.skipTutorial(),
      onRestart: () => this.restartGame(),
    });

    this.bindCanvasEvents();
    this.bindKeyboard();
    this.registerWindowHandle();
  }

  async boot(): Promise<void> {
    this.renderer.resize();
    window.addEventListener('resize', () => this.renderer.resize());
    const stageEl = document.getElementById('stage');
    if (stageEl && typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => this.renderer.resize());
      ro.observe(stageEl);
    }

    // Load fonts cleanly before first text draw if supported
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => this.renderer.render(this.state));
    }

    // Load saved high score from platform storage
    try {
      const savedBest = await loadState<number>(HIGH_SCORE_KEY, 0);
      if (Number.isFinite(savedBest) && savedBest > 0) {
        this.state.highScore = savedBest;
      }
    } catch {
      // Fallback safely to 0
    }

    this.audio.init();
    this.ui.updateMuteLabel(this.audio.isMuted());
    this.ui.sync(this.state);
    this.syncWindowState();

    this.lastTs = performance.now();
    this.loop(this.lastTs);
  }

  private bindCanvasEvents(): void {
    this.canvas.addEventListener('pointerdown', (e) => {
      this.audio.unlockAndStartBgm();
      const hit = this.renderer.hitTest(e.clientX, e.clientY);
      if (hit) {
        this.selectRegion(hit);
      }
    });

    this.canvas.addEventListener('pointermove', (e) => {
      const hit = this.renderer.hitTest(e.clientX, e.clientY);
      this.renderer.setHoveredRegion(hit);
      this.canvas.style.cursor = hit ? 'pointer' : 'default';
    });

    this.canvas.addEventListener('pointerleave', () => {
      this.renderer.setHoveredRegion(null);
    });
  }

  private bindKeyboard(): void {
    window.addEventListener('keydown', (e) => {
      if (this.state.screen !== 'playing' || this.state.activeHurdle) return;
      if (e.key >= '1' && e.key <= '5') {
        const idx = Number(e.key) - 1;
        this.selectRegion(REGION_ORDER[idx]);
      } else if (e.key.toLowerCase() === 'm') {
        this.setViewMode(this.state.viewMode === 'chart' ? 'map' : 'chart');
      } else if (e.key.toLowerCase() === 'g') {
        this.ui.openGlossary();
      }
    });
  }

  private startFromTitle(): void {
    this.audio.unlockAndStartBgm();
    this.audio.play('rise');
    this.state.screen = 'playing';
    this.state.tutorialStep = 1;
    this.ui.sync(this.state);
    this.renderer.resize();
    this.syncWindowState();
  }

  private handleWarmupAnswer(guess: 'doubled' | 'same' | 'halved'): void {
    this.audio.unlockAndStartBgm();
    this.state.warmupGuess = guess;
    this.audio.play(guess === 'halved' ? 'milestone' : 'click');
    this.ui.sync(this.state);
    this.syncWindowState();
  }

  private enterPlaying(): void {
    this.audio.play('rise');
    this.state.screen = 'playing';
    this.state.tutorialStep = 1;
    this.ui.sync(this.state);
    this.syncWindowState();
  }

  selectRegion(id: RegionId): void {
    this.state.selectedRegionId = id;
    this.audio.play('click', 1.05);
    if (this.state.tutorialStep === 1) {
      this.state.tutorialStep = 2;
    }
    this.ui.sync(this.state);
    this.syncWindowState();
  }

  allocate(regionId: RegionId, lever: LeverId, delta: number): boolean {
    const ok = adjustAllocation(this.state, regionId, lever, delta);
    if (!ok) return false;
    this.audio.play(delta > 0 ? 'alloc' : 'refund');
    if (delta > 0 && this.state.tutorialStep === 2) {
      this.state.tutorialStep = 3;
    }
    this.ui.sync(this.state);
    this.syncWindowState();
    return true;
  }

  advanceTurn(): void {
    if (this.state.screen !== 'playing' || this.state.activeHurdle) return;

    // Capture previous positions for glowing green trajectory animation
    const prevSnapshots = {} as Record<RegionId, { gdp: number; life: number }>;
    for (const id of REGION_ORDER) {
      prevSnapshots[id] = {
        gdp: this.state.regions[id].gdpPerCapita,
        life: this.state.regions[id].lifeExpectancy,
      };
    }

    if (this.state.tutorialStep > 0) {
      this.state.tutorialStep = 0; // Completed interactive tutorial!
    }

    advanceSimulationTurn(this.state);
    this.renderer.triggerTurnTransition(prevSnapshots, this.state);
    this.modalDelayTimer = 1.15;

    if ((this.state.screen as string) === 'gameover') {
      this.audio.play('victory');
      saveState(HIGH_SCORE_KEY, this.state.highScore).catch(() => {});
    } else if (this.state.activeHurdle) {
      this.audio.play('alert');
    } else {
      const anySpecial =
        this.state.lastTurnDeltas &&
        REGION_ORDER.some(
          (id) =>
            this.state.lastTurnDeltas![id].leapfrogTriggered ||
            this.state.lastTurnDeltas![id].compoundingTriggered,
        );
      this.audio.play(anySpecial ? 'milestone' : 'rise');
    }

    this.ui.sync(this.state, true);
    this.syncWindowState();
  }

  private setViewMode(mode: ViewMode): void {
    if (this.state.viewMode === mode) return;
    this.state.viewMode = mode;
    this.audio.play('click');
    this.ui.sync(this.state);
    this.syncWindowState();
  }

  private toggleForecaster(): void {
    this.state.tools.trendForecasterOn = !this.state.tools.trendForecasterOn;
    this.audio.play('click');
    this.ui.sync(this.state);
  }

  private toggleCostEff(): void {
    this.state.tools.costEffectivenessOn = !this.state.tools.costEffectivenessOn;
    this.audio.play('click');
    this.ui.sync(this.state);
  }

  private toggleMute(): void {
    const muted = this.audio.toggleMute();
    this.ui.updateMuteLabel(muted);
  }

  private resolveHurdle(choice: HurdleChoice): void {
    if (!this.state.activeHurdle) return;
    const rid = this.state.activeHurdle.targetRegionId;
    choice.apply(this.state, rid);
    this.state.activeHurdle = null;
    this.audio.play(choice.id === 'absorb' ? 'refund' : 'milestone');
    this.ui.sync(this.state);
    this.syncWindowState();
  }

  private dismissExplanation(): void {
    this.state.pendingExplanations.shift();
    this.audio.play('click');
    this.ui.sync(this.state);
  }

  private skipTutorial(): void {
    this.state.tutorialStep = 0;
    this.audio.play('click');
    this.ui.sync(this.state);
  }

  private restartGame(): void {
    const best = this.state.highScore;
    this.state = createInitialState(best);
    this.state.screen = 'playing';
    this.state.tutorialStep = 0;
    this.modalDelayTimer = 0;
    this.audio.play('rise');
    this.ui.sync(this.state);
    this.syncWindowState();
  }

  private stepSimulation(dt: number): void {
    if (!this.paused) {
      this.renderer.update(dt);
      if (this.modalDelayTimer > 0) {
        this.modalDelayTimer = Math.max(0, this.modalDelayTimer - dt);
        if (this.modalDelayTimer === 0) {
          this.ui.sync(this.state, false);
        }
      }
    }
    this.renderer.render(this.state);
  }

  private loop = (ts: number): void => {
    const dt = Math.min(0.1, Math.max(0, (ts - this.lastTs) / 1000));
    this.lastTs = ts;
    this.stepSimulation(dt);
    this.rafId = requestAnimationFrame(this.loop);
  };

  private syncWindowState(): void {
    if (!window.game) return;
    const global = computeGlobalMetrics(this.state.regions);
    window.game.state = {
      screen: this.state.screen,
      score: this.state.score,
      lives: this.state.emergencyReserve,
      year: this.state.year,
      turn: this.state.turn,
      budgetRemaining: this.state.budgetRemaining,
      emergencyReserve: this.state.emergencyReserve,
      globalPoverty: global.extremePoverty,
      globalLifeExpectancy: global.lifeExpectancy,
      player: {
        selectedRegion: this.state.selectedRegionId,
        viewMode: this.state.viewMode,
      },
    };
  }

  private registerWindowHandle(): void {
    const global = computeGlobalMetrics(this.state.regions);
    window.game = {
      state: {
        screen: this.state.screen,
        score: this.state.score,
        lives: this.state.emergencyReserve,
        year: this.state.year,
        turn: this.state.turn,
        budgetRemaining: this.state.budgetRemaining,
        emergencyReserve: this.state.emergencyReserve,
        globalPoverty: global.extremePoverty,
        globalLifeExpectancy: global.lifeExpectancy,
        player: {
          selectedRegion: this.state.selectedRegionId,
          viewMode: this.state.viewMode,
        },
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.stepSimulation(dt);
        }
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      selectRegion: (id: RegionId) => this.selectRegion(id),
      allocate: (rid: RegionId, lever: LeverId, delta: number) =>
        this.allocate(rid, lever, delta),
      advanceTurn: () => this.advanceTurn(),
    };
  }
}

const app = new GreatConvergenceApp();
app.boot();
