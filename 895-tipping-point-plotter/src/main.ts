import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { SoundEngine } from './audio';
import {
  CONCEPT_CARDS,
  DEFAULT_SAVE,
  ECOSYSTEM_MILESTONES,
  SCENARIOS,
} from './data';
import { PlotterRenderer } from './renderer';
import type {
  ConceptId,
  GameRuntimeState,
  LayoutMetrics,
  MilestoneId,
  SaveData,
  ScaleMode,
  ScenarioConfig,
  ScenarioId,
} from './types';

const SAVE_KEY = 'tipping_point_plotter_save_v1';

class TippingPointGame {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private renderer = new PlotterRenderer();
  private sound = new SoundEngine();

  private save: SaveData = structuredClone(DEFAULT_SAVE);
  private state: GameRuntimeState;
  private layout: LayoutMetrics;

  private elapsedSec = 0;
  private pulseAlpha = 0;
  private crossedTippingPoint = false;
  private paused = false;
  private isDraggingPlot = false;
  private lastFrameMs = 0;
  private rafId = 0;
  private toastTimer = 0;
  private pendingConceptAfterDebrief: ConceptId | null = null;
  private lastGamepadStepMs = 0;

  // DOM Elements
  private hudLayer!: HTMLElement;
  private titleOverlay!: HTMLElement;
  private scenarioTabsEl!: HTMLElement;
  private promptBannerEl!: HTMLElement;
  private promptTitleEl!: HTMLElement;
  private promptTextEl!: HTMLElement;
  private bottomBarEl!: HTMLElement;
  private timerPillEl!: HTMLElement;
  private timerValEl!: HTMLElement;
  private scoreValEl!: HTMLElement;
  private guessValEl!: HTMLElement;
  private scaleLinearBtn!: HTMLButtonElement;
  private scaleLogBtn!: HTMLButtonElement;
  private simulateBtn!: HTMLButtonElement;
  private muteBtn!: HTMLButtonElement;
  private conceptModalEl!: HTMLElement;
  private conceptEyebrowEl!: HTMLElement;
  private conceptTitleEl!: HTMLElement;
  private conceptBodyEl!: HTMLElement;
  private conceptAnalogyEl!: HTMLElement;
  private debriefModalEl!: HTMLElement;
  private debriefEyebrowEl!: HTMLElement;
  private debriefTitleEl!: HTMLElement;
  private debriefGuessEl!: HTMLElement;
  private debriefActualEl!: HTMLElement;
  private debriefAccuracyEl!: HTMLElement;
  private debriefExplanationEl!: HTMLElement;
  private debriefTakeawayEl!: HTMLElement;
  private debriefNextBtn!: HTMLButtonElement;
  private toastEl!: HTMLElement;
  private toastIconEl!: HTMLElement;
  private toastDescEl!: HTMLElement;

  constructor() {
    this.canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
    const context = this.canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not initialize 2D canvas context');
    }
    this.ctx = context;

    const initialScenario = SCENARIOS[0];
    this.state = {
      screen: 'title',
      score: 0,
      lives: 3,
      player: {
        predictionX: initialScenario.defaultGuessX,
        scaleMode: 'linear',
        scenarioId: initialScenario.id,
      },
      scenarioIndex: 0,
      simulating: false,
      simFinished: false,
      simCurrentX: 0,
      scaleMorph: 0,
      timeRemaining: 0,
      unlockedMilestones: [],
      unlockedScenarios: ['lily-pond'],
      lastAccuracy: 0,
      tutorialStep: 0,
    };

    this.layout = this.renderer.computeLayout(window.innerWidth, window.innerHeight, 90, 74);

    this.bindDom();
    this.bindInput();
    this.exposeWindowHandle();
  }

  public async init(): Promise<void> {
    // Wait for OFL fonts & preload ambient audio in parallel
    const [, loadedSave] = await Promise.all([
      document.fonts.ready.catch(() => undefined),
      this.hydrateSave(),
      this.sound.preload(),
    ]);

    this.save = loadedSave;
    this.syncStateFromSave();

    // Update touch-friendly hint on coarse pointer devices
    const titleHint = document.getElementById('title-hint');
    if (titleHint && window.matchMedia('(pointer: coarse)').matches) {
      titleHint.textContent = 'Tap or drag on the radar grid • Toggle Linear / Log Scale';
    }

    registerAutoSave(() => ({ [SAVE_KEY]: this.save }), {
      intervalMs: 12000,
      key: SAVE_KEY,
    });

    this.resize();
    this.renderScenarioTabs();
    this.updateHud();

    this.lastFrameMs = performance.now();
    this.rafId = requestAnimationFrame((now) => this.loop(now));
  }

  private async hydrateSave(): Promise<SaveData> {
    try {
      const raw = await loadState<Partial<SaveData>>(SAVE_KEY, DEFAULT_SAVE);
      if (!raw || typeof raw !== 'object') return structuredClone(DEFAULT_SAVE);

      const validIds = new Set<ScenarioId>(SCENARIOS.map((s) => s.id));
      const unlockedScenarios: ScenarioId[] = Array.isArray(raw.unlockedScenarios)
        ? raw.unlockedScenarios.filter((id): id is ScenarioId => validIds.has(id))
        : ['lily-pond'];
      if (!unlockedScenarios.includes('lily-pond')) unlockedScenarios.unshift('lily-pond');

      const validMilestones = new Set<MilestoneId>(ECOSYSTEM_MILESTONES.map((m) => m.id));
      const unlockedMilestones = Array.isArray(raw.unlockedMilestones)
        ? raw.unlockedMilestones.filter((id): id is MilestoneId => validMilestones.has(id))
        : [];

      return {
        schemaVersion: 1,
        ecosystemScore: Number.isFinite(raw.ecosystemScore) ? Math.max(0, raw.ecosystemScore!) : 0,
        unlockedScenarios,
        completedScenarios: Array.isArray(raw.completedScenarios)
          ? raw.completedScenarios.filter((id): id is ScenarioId => validIds.has(id))
          : [],
        bestAccuracy: raw.bestAccuracy && typeof raw.bestAccuracy === 'object' ? raw.bestAccuracy : {},
        seenConcepts: Array.isArray(raw.seenConcepts) ? raw.seenConcepts : [],
        unlockedMilestones,
      };
    } catch {
      return structuredClone(DEFAULT_SAVE);
    }
  }

  private syncStateFromSave(): void {
    this.state.score = this.save.ecosystemScore;
    this.state.unlockedScenarios = [...this.save.unlockedScenarios];
    this.state.unlockedMilestones = [...this.save.unlockedMilestones];
    this.checkMilestones(false);
  }

  private persistSave(): void {
    void saveState(SAVE_KEY, this.save);
  }

  private get currentScenario(): ScenarioConfig {
    return SCENARIOS[this.state.scenarioIndex] ?? SCENARIOS[0];
  }

  private bindDom(): void {
    this.hudLayer = document.getElementById('hud-layer')!;
    this.titleOverlay = document.getElementById('title-overlay')!;
    this.scenarioTabsEl = document.getElementById('scenario-tabs')!;
    this.promptBannerEl = document.getElementById('prompt-banner')!;
    this.promptTitleEl = document.getElementById('prompt-title')!;
    this.promptTextEl = document.getElementById('prompt-text')!;
    this.bottomBarEl = document.getElementById('bottom-bar')!;
    this.timerPillEl = document.getElementById('timer-pill')!;
    this.timerValEl = document.getElementById('timer-val')!;
    this.scoreValEl = document.getElementById('score-val')!;
    this.guessValEl = document.getElementById('guess-val')!;
    this.scaleLinearBtn = document.getElementById('scale-linear-btn') as HTMLButtonElement;
    this.scaleLogBtn = document.getElementById('scale-log-btn') as HTMLButtonElement;
    this.simulateBtn = document.getElementById('simulate-btn') as HTMLButtonElement;
    this.muteBtn = document.getElementById('mute-btn') as HTMLButtonElement;

    this.conceptModalEl = document.getElementById('concept-modal')!;
    this.conceptEyebrowEl = document.getElementById('concept-eyebrow')!;
    this.conceptTitleEl = document.getElementById('concept-title')!;
    this.conceptBodyEl = document.getElementById('concept-body')!;
    this.conceptAnalogyEl = document.getElementById('concept-analogy')!;

    this.debriefModalEl = document.getElementById('debrief-modal')!;
    this.debriefEyebrowEl = document.getElementById('debrief-eyebrow')!;
    this.debriefTitleEl = document.getElementById('debrief-title')!;
    this.debriefGuessEl = document.getElementById('debrief-guess')!;
    this.debriefActualEl = document.getElementById('debrief-actual')!;
    this.debriefAccuracyEl = document.getElementById('debrief-accuracy')!;
    this.debriefExplanationEl = document.getElementById('debrief-explanation')!;
    this.debriefTakeawayEl = document.getElementById('debrief-takeaway')!;
    this.debriefNextBtn = document.getElementById('debrief-next-btn') as HTMLButtonElement;

    this.toastEl = document.getElementById('milestone-toast')!;
    this.toastIconEl = document.getElementById('toast-icon')!;
    this.toastDescEl = document.getElementById('toast-desc')!;

    // Start CTA
    const startBtn = document.getElementById('start-btn')!;
    startBtn.addEventListener('click', () => this.startGame());
    this.titleOverlay.addEventListener('click', (e) => {
      if (e.target === this.titleOverlay) this.startGame();
    });

    // Bottom bar controls
    document.getElementById('nudge-minus')!.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.setPrediction(this.state.player.predictionX - 1);
    });
    document.getElementById('nudge-plus')!.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.setPrediction(this.state.player.predictionX + 1);
    });

    this.scaleLinearBtn.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.toggleScale('linear');
    });
    this.scaleLogBtn.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.toggleScale('log');
    });

    this.simulateBtn.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.startSimulation();
    });

    this.muteBtn.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      const muted = this.sound.toggleMute();
      this.muteBtn.textContent = muted ? '🔇' : '🔊';
    });

    document.getElementById('glossary-btn')!.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      const s = this.currentScenario;
      const conceptId: ConceptId =
        s.introConcept ?? s.postSimConcept ?? 'doubling-time';
      this.showConceptModal(conceptId, true);
    });

    // Concept Modal dismiss
    document.getElementById('concept-ok-btn')!.addEventListener('click', () => {
      this.sound.playWaterPop(0.75);
      this.conceptModalEl.classList.add('hud-hidden');
    });

    // Debrief Modal actions
    document.getElementById('debrief-retry-btn')!.addEventListener('click', () => {
      this.sound.playWaterPop(0.5);
      this.debriefModalEl.classList.add('hud-hidden');
      this.resetCurrentScenario();
    });

    this.debriefNextBtn.addEventListener('click', () => {
      this.sound.playWaterPop(0.8);
      this.debriefModalEl.classList.add('hud-hidden');

      const pending = this.pendingConceptAfterDebrief;
      this.pendingConceptAfterDebrief = null;

      const nextIndex = this.state.scenarioIndex + 1;
      if (nextIndex < SCENARIOS.length) {
        this.selectScenario(SCENARIOS[nextIndex].id);
        if (pending && !this.save.seenConcepts.includes(pending)) {
          this.showConceptModal(pending, false);
        }
      } else {
        this.resetCurrentScenario();
      }
    });
  }

  private bindInput(): void {
    window.addEventListener('resize', () => this.resize());

    // Direct canvas pointer/touch dragging on the coordinate plotter
    const handlePointer = (e: PointerEvent, isDown: boolean): void => {
      if (this.state.screen !== 'playing' || this.state.simulating) return;
      if (!this.conceptModalEl.classList.contains('hud-hidden')) return;
      if (!this.debriefModalEl.classList.contains('hud-hidden')) return;

      const rect = this.canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      const { plotPanel, plotInner } = this.layout;

      const insidePlot =
        px >= plotPanel.x &&
        px <= plotPanel.x + plotPanel.w &&
        py >= plotPanel.y &&
        py <= plotPanel.y + plotPanel.h;

      if (isDown && insidePlot) {
        this.sound.unlockAndStartBgm();
        this.isDraggingPlot = true;
        this.canvas.setPointerCapture?.(e.pointerId);
        const newX = this.renderer.canvasToX(this.currentScenario, plotInner, px);
        this.setPrediction(newX);
      } else if (!isDown && this.isDraggingPlot) {
        const newX = this.renderer.canvasToX(this.currentScenario, plotInner, px);
        this.setPrediction(newX);
      }
    };

    this.canvas.addEventListener('pointerdown', (e) => handlePointer(e, true));
    this.canvas.addEventListener('pointermove', (e) => {
      if (this.isDraggingPlot) handlePointer(e, false);
    });
    const endDrag = (): void => {
      this.isDraggingPlot = false;
    };
    this.canvas.addEventListener('pointerup', endDrag);
    this.canvas.addEventListener('pointercancel', endDrag);

    // Keyboard support
    window.addEventListener('keydown', (e) => {
      if (this.state.screen === 'title') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.startGame();
        }
        return;
      }

      if (!this.conceptModalEl.classList.contains('hud-hidden')) {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
          e.preventDefault();
          this.conceptModalEl.classList.add('hud-hidden');
        }
        return;
      }

      if (!this.debriefModalEl.classList.contains('hud-hidden')) {
        if (e.key === 'Enter') {
          e.preventDefault();
          this.debriefNextBtn.click();
        }
        return;
      }

      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        this.setPrediction(this.state.player.predictionX - 1);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        this.setPrediction(this.state.player.predictionX + 1);
      } else if (e.key === 'l' || e.key === 'L') {
        e.preventDefault();
        this.toggleScale();
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this.startSimulation();
      } else if (e.key === 'm' || e.key === 'M') {
        const muted = this.sound.toggleMute();
        this.muteBtn.textContent = muted ? '🔇' : '🔊';
      }
    });
  }

  private pollGamepad(nowMs: number): void {
    if (this.state.screen !== 'playing' || !navigator.getGamepads) return;
    const pads = navigator.getGamepads();
    const gp = pads?.[0];
    if (!gp) return;

    if (nowMs - this.lastGamepadStepMs > 140) {
      const axisX = gp.axes[0] ?? 0;
      if (axisX < -0.5 || gp.buttons[14]?.pressed) {
        this.setPrediction(this.state.player.predictionX - 1);
        this.lastGamepadStepMs = nowMs;
      } else if (axisX > 0.5 || gp.buttons[15]?.pressed) {
        this.setPrediction(this.state.player.predictionX + 1);
        this.lastGamepadStepMs = nowMs;
      } else if (gp.buttons[0]?.pressed && !this.state.simulating) {
        this.startSimulation();
        this.lastGamepadStepMs = nowMs + 250;
      } else if (gp.buttons[3]?.pressed) {
        this.toggleScale();
        this.lastGamepadStepMs = nowMs + 250;
      }
    }
  }

  public startGame(): void {
    this.sound.unlockAndStartBgm();
    this.sound.playRadarPing(false);
    this.state.screen = 'playing';
    this.titleOverlay.classList.add('hud-hidden');
    this.hudLayer.classList.remove('hud-hidden');
    this.muteBtn.textContent = this.sound.isMuted() ? '🔇' : '🔊';
    this.selectScenario(SCENARIOS[0].id);
    this.resize();
  }

  public selectScenario(id: ScenarioId): void {
    const idx = SCENARIOS.findIndex((s) => s.id === id);
    if (idx < 0) return;
    if (!this.save.unlockedScenarios.includes(id)) return;

    this.state.scenarioIndex = idx;
    const scenario = SCENARIOS[idx];
    this.state.player.scenarioId = scenario.id;
    this.state.player.predictionX = scenario.defaultGuessX;
    this.state.simulating = false;
    this.state.simFinished = false;
    this.state.simCurrentX = scenario.xMin;
    this.state.timeRemaining = scenario.timeLimitSec;
    this.crossedTippingPoint = false;
    this.pulseAlpha = 0;

    this.debriefModalEl.classList.add('hud-hidden');
    this.renderScenarioTabs();
    this.updateHud();
    this.resize();

    if (scenario.introConcept && !this.save.seenConcepts.includes(scenario.introConcept)) {
      this.showConceptModal(scenario.introConcept, false);
    }
  }

  private resetCurrentScenario(): void {
    const s = this.currentScenario;
    this.state.simulating = false;
    this.state.simFinished = false;
    this.state.simCurrentX = s.xMin;
    this.state.timeRemaining = s.timeLimitSec;
    this.crossedTippingPoint = false;
    this.pulseAlpha = 0;
    this.updateHud();
  }

  public setPrediction(x: number): void {
    if (this.state.simulating) return;
    const s = this.currentScenario;
    const clamped = Math.max(s.xMin + 1, Math.min(s.xMax, Math.round(x)));
    if (clamped !== this.state.player.predictionX) {
      this.state.player.predictionX = clamped;
      const norm = (clamped - s.xMin) / (s.xMax - s.xMin);
      this.sound.playWaterPop(norm);
      if (this.state.simFinished) {
        this.state.simFinished = false;
        this.state.simCurrentX = s.xMin;
      }
      this.updateHud();
    }
  }

  public toggleScale(mode?: ScaleMode): void {
    const next: ScaleMode =
      mode ?? (this.state.player.scaleMode === 'linear' ? 'log' : 'linear');
    if (next === this.state.player.scaleMode) return;
    this.state.player.scaleMode = next;
    this.sound.playScaleToggle(next === 'log');
    this.updateHud();

    if (next === 'log' && !this.save.seenConcepts.includes('log-scale')) {
      this.showConceptModal('log-scale', false);
    }
  }

  public startSimulation(): void {
    if (this.state.screen !== 'playing' || this.state.simulating) return;
    const s = this.currentScenario;
    this.state.simulating = true;
    this.state.simFinished = false;
    this.state.simCurrentX = s.xMin;
    this.crossedTippingPoint = false;
    this.pulseAlpha = 0;
    this.sound.playRadarPing(false);
    this.updateHud();
  }

  private finishSimulation(): void {
    this.state.simulating = false;
    this.state.simFinished = true;
    const s = this.currentScenario;
    const diff = Math.abs(this.state.player.predictionX - s.trueTippingX);

    let accuracy = 25;
    let ratingTitle = 'Great Discovery!';
    let scoreGain = 50;

    if (diff === 0) {
      accuracy = 100;
      ratingTitle = 'Exact Tipping Point!';
      scoreGain = 300;
    } else if (diff === 1) {
      accuracy = 88;
      ratingTitle = 'Sharp Calibration!';
      scoreGain = 220;
    } else if (diff === 2) {
      accuracy = 74;
      ratingTitle = 'Very Close!';
      scoreGain = 160;
    } else if (diff <= 4) {
      accuracy = 55;
      ratingTitle = 'Getting Calibrated!';
      scoreGain = 100;
    } else {
      accuracy = Math.max(15, Math.round(50 - diff * 2.5));
      ratingTitle = s.isTutorial ? 'The Lily-Pond Surprise!' : 'Exponential Surprise!';
      scoreGain = 75;
    }

    // Time bonus for timed scenarios
    if (s.timeLimitSec > 0 && this.state.timeRemaining > 0 && accuracy >= 70) {
      scoreGain += Math.round(this.state.timeRemaining * 1.5);
    }

    this.state.lastAccuracy = accuracy;
    this.save.ecosystemScore += scoreGain;
    this.state.score = this.save.ecosystemScore;

    const prevBest = this.save.bestAccuracy[s.id] ?? 0;
    if (accuracy > prevBest) {
      this.save.bestAccuracy[s.id] = accuracy;
    }
    if (!this.save.completedScenarios.includes(s.id)) {
      this.save.completedScenarios.push(s.id);
    }

    // Unlock next scenario
    const nextScenario = SCENARIOS[this.state.scenarioIndex + 1];
    if (nextScenario && !this.save.unlockedScenarios.includes(nextScenario.id)) {
      this.save.unlockedScenarios.push(nextScenario.id);
      this.state.unlockedScenarios = [...this.save.unlockedScenarios];
    }

    this.sound.playAccuracyChime(accuracy);
    this.checkMilestones(true);
    this.persistSave();
    this.renderScenarioTabs();
    this.updateHud();

    // Queue post-sim concept if unseen
    if (s.postSimConcept && !this.save.seenConcepts.includes(s.postSimConcept)) {
      this.pendingConceptAfterDebrief = s.postSimConcept;
    }

    // Populate and show Debrief Modal
    this.debriefEyebrowEl.textContent = `${s.title} • +${scoreGain} Eco Score`;
    this.debriefTitleEl.textContent = ratingTitle;
    this.debriefGuessEl.textContent = `${s.unitSingular} ${this.state.player.predictionX}`;
    this.debriefActualEl.textContent = `${s.unitSingular} ${s.trueTippingX}`;
    this.debriefAccuracyEl.textContent = `${accuracy}%`;
    this.debriefExplanationEl.textContent = s.debriefExplanation;
    this.debriefTakeawayEl.textContent = s.debriefTakeaway;
    this.debriefNextBtn.textContent = nextScenario ? `Next: ${nextScenario.title}` : 'Replay Scenario';
    this.debriefModalEl.classList.remove('hud-hidden');
  }

  private checkMilestones(announce: boolean): void {
    let newlyUnlocked: (typeof ECOSYSTEM_MILESTONES)[number] | null = null;
    for (const m of ECOSYSTEM_MILESTONES) {
      if (
        this.save.ecosystemScore >= m.requiredScore &&
        !this.save.unlockedMilestones.includes(m.id)
      ) {
        this.save.unlockedMilestones.push(m.id);
        newlyUnlocked = m;
      }
    }
    this.state.unlockedMilestones = [...this.save.unlockedMilestones];

    if (announce && newlyUnlocked) {
      this.sound.playMilestoneFanfare();
      this.toastIconEl.textContent = newlyUnlocked.icon;
      this.toastDescEl.textContent = `${newlyUnlocked.name} Joined Your Pond!`;
      this.toastEl.classList.remove('hidden');
      this.toastTimer = 4.2;
    }
  }

  private showConceptModal(id: ConceptId, manual: boolean): void {
    const card = CONCEPT_CARDS[id];
    if (!card) return;
    if (!manual && !this.save.seenConcepts.includes(id)) {
      this.save.seenConcepts.push(id);
      this.persistSave();
    }
    this.conceptEyebrowEl.textContent = card.eyebrow;
    this.conceptTitleEl.textContent = card.title;
    this.conceptBodyEl.textContent = card.body;
    this.conceptAnalogyEl.textContent = card.analogy;
    this.conceptModalEl.classList.remove('hud-hidden');
  }

  private renderScenarioTabs(): void {
    this.scenarioTabsEl.innerHTML = '';
    for (const s of SCENARIOS) {
      const btn = document.createElement('button');
      btn.className = 'scenario-tab';
      const unlocked = this.save.unlockedScenarios.includes(s.id);
      const completed = this.save.completedScenarios.includes(s.id);
      if (s.index === this.state.scenarioIndex) {
        btn.classList.add('active');
      }
      btn.disabled = !unlocked;
      const prefix = !unlocked ? '🔒 ' : completed ? '✓ ' : '';
      btn.textContent = `${prefix}${s.shortTitle}`;
      btn.addEventListener('click', () => {
        this.sound.unlockAndStartBgm();
        this.sound.playWaterPop(0.6);
        this.selectScenario(s.id);
      });
      this.scenarioTabsEl.appendChild(btn);
    }
  }

  private updateHud(): void {
    const s = this.currentScenario;
    this.promptTitleEl.textContent = `${s.badge} • ${s.title}`;
    this.promptTextEl.textContent = s.prompt;
    this.scoreValEl.textContent = `${this.state.score}`;
    this.guessValEl.textContent = `${s.unitSingular} ${this.state.player.predictionX}`;

    this.scaleLinearBtn.classList.toggle('active', this.state.player.scaleMode === 'linear');
    this.scaleLogBtn.classList.toggle('active', this.state.player.scaleMode === 'log');

    this.simulateBtn.disabled = this.state.simulating;
    this.simulateBtn.textContent = this.state.simulating
      ? 'Simulating...'
      : this.state.simFinished
      ? 'Simulate Again'
      : 'Simulate';

    if (s.timeLimitSec > 0) {
      this.timerPillEl.classList.remove('hud-hidden');
      this.timerValEl.textContent = `${Math.ceil(this.state.timeRemaining)}s`;
      this.timerPillEl.classList.toggle('low', this.state.timeRemaining <= 10);
    } else {
      this.timerPillEl.classList.add('hud-hidden');
    }
  }

  private resize(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let topClearance = 18;
    let bottomClearance = 18;
    if (this.state.screen === 'playing') {
      const bannerRect = this.promptBannerEl.getBoundingClientRect();
      const bottomRect = this.bottomBarEl.getBoundingClientRect();
      if (bannerRect.height > 0) {
        topClearance = Math.ceil(bannerRect.bottom) + 10;
      }
      if (bottomRect.height > 0) {
        bottomClearance = Math.ceil(h - bottomRect.top) + 10;
      }
    }

    this.layout = this.renderer.computeLayout(w, h, topClearance, bottomClearance);
  }

  private step(dt: number): void {
    this.elapsedSec += dt;

    // Smooth Linear <-> Log Y-axis morph
    const targetMorph = this.state.player.scaleMode === 'log' ? 1 : 0;
    const morphSpeed = 4.5;
    if (Math.abs(this.state.scaleMorph - targetMorph) > 0.001) {
      this.state.scaleMorph +=
        Math.sign(targetMorph - this.state.scaleMorph) *
        Math.min(Math.abs(targetMorph - this.state.scaleMorph), dt * morphSpeed);
    } else {
      this.state.scaleMorph = targetMorph;
    }

    // Pulse fade
    if (this.pulseAlpha > 0) {
      this.pulseAlpha = Math.max(0, this.pulseAlpha - dt * 0.9);
    }

    // Milestone toast fade
    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) {
        this.toastEl.classList.add('hidden');
      }
    }

    // Active gameplay updates
    if (this.state.screen === 'playing') {
      const s = this.currentScenario;
      const modalOpen =
        !this.conceptModalEl.classList.contains('hud-hidden') ||
        !this.debriefModalEl.classList.contains('hud-hidden');

      // Calm countdown timer in timed scenarios (auto-simulates if time runs out)
      if (
        s.timeLimitSec > 0 &&
        !this.state.simulating &&
        !this.state.simFinished &&
        !modalOpen
      ) {
        const prevSec = Math.ceil(this.state.timeRemaining);
        this.state.timeRemaining = Math.max(0, this.state.timeRemaining - dt);
        const curSec = Math.ceil(this.state.timeRemaining);
        if (curSec !== prevSec) {
          this.timerValEl.textContent = `${curSec}s`;
          this.timerPillEl.classList.toggle('low', curSec <= 10);
        }
        if (this.state.timeRemaining <= 0) {
          this.startSimulation();
        }
      }

      // Real-time curve + lily pond simulation sweep (~3.6 seconds full sweep)
      if (this.state.simulating) {
        const speed = (s.xMax - s.xMin) / 3.6;
        this.state.simCurrentX = Math.min(s.xMax, this.state.simCurrentX + dt * speed);

        if (!this.crossedTippingPoint && this.state.simCurrentX >= s.trueTippingX) {
          this.crossedTippingPoint = true;
          this.pulseAlpha = 1;
          this.sound.playRadarPing(true);
        }

        if (this.state.simCurrentX >= s.xMax) {
          this.finishSimulation();
        }
      }
    }
  }

  private loop(nowMs: number): void {
    const dt = Math.min(0.05, Math.max(0, (nowMs - this.lastFrameMs) / 1000));
    this.lastFrameMs = nowMs;

    if (!this.paused) {
      this.pollGamepad(nowMs);
      this.step(dt);
    }

    this.renderer.render(
      this.ctx,
      this.layout,
      this.currentScenario,
      this.state,
      this.elapsedSec,
      this.pulseAlpha
    );

    this.rafId = requestAnimationFrame((t) => this.loop(t));
  }

  private exposeWindowHandle(): void {
    window.game = {
      state: this.state,
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        const stepDt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.step(stepDt);
        }
        this.renderer.render(
          this.ctx,
          this.layout,
          this.currentScenario,
          this.state,
          this.elapsedSec,
          this.pulseAlpha
        );
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
        this.lastFrameMs = performance.now();
      },
      setPrediction: (x: number) => this.setPrediction(x),
      toggleScale: (mode?: ScaleMode) => this.toggleScale(mode),
      startSimulation: () => this.startSimulation(),
      selectScenario: (id: ScenarioId) => this.selectScenario(id),
    };
  }
}

const game = new TippingPointGame();
void game.init();
