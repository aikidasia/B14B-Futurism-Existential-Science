import { EmergenceAudio } from './audio';
import { SCENARIOS, TUTORIAL_STEPS } from './education';
import { CellsSim } from './simulations/cells';
import { MurmurationSim } from './simulations/murmuration';
import { TrafficSim } from './simulations/traffic';
import type { GameStateSnapshot, ScenarioId, ScreenState, Simulation } from './types';
import { SandboxUI } from './ui';

class TinyRulesApp {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly audio: EmergenceAudio;
  private readonly ui: SandboxUI;

  private readonly sims: Record<ScenarioId, Simulation>;
  private activeScenario: ScenarioId = 'murmuration';
  private rulesByScenario: Record<ScenarioId, Record<string, number>>;

  private screen: ScreenState = 'title';
  private showLinks = false;
  private paused = false;
  private tutorialStep = -1;
  private guideOpen = false;
  private seenGuides = new Set<string>(['murmuration']);

  private width = 1280;
  private height = 720;
  private dpr = 1;
  private rafId = 0;
  private lastTimestamp = 0;
  private telemetryTimer = 0;

  private pointer = {
    x: 0,
    y: 0,
    down: false,
    justClicked: false,
  };

  constructor() {
    const canvas = document.getElementById('sim-canvas') as HTMLCanvasElement | null;
    if (!canvas) throw new Error('Missing #sim-canvas element');
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D Canvas context unavailable');

    this.canvas = canvas;
    this.ctx = ctx;
    this.audio = new EmergenceAudio();

    this.sims = {
      murmuration: new MurmurationSim(),
      traffic: new TrafficSim(),
      cells: new CellsSim(),
    };

    this.rulesByScenario = {
      murmuration: this.buildDefaultRules('murmuration'),
      traffic: this.buildDefaultRules('traffic'),
      cells: this.buildDefaultRules('cells'),
    };

    this.ui = new SandboxUI({
      onStart: () => this.startGame(),
      onSelectScenario: (id) => this.setScenario(id, true),
      onRuleChange: (key, value) => this.setRule(key, value, true),
      onToggleLinks: () => this.toggleLinks(true),
      onReset: () => this.resetScenario(),
      onScenarioAction: (action) => this.handleScenarioAction(action),
      onToggleMute: () => this.toggleMute(),
      onOpenGuide: (id) => this.openGuide(id ?? this.activeScenario),
      onCloseGuide: () => this.closeGuide(),
      onTutorialNext: () => this.advanceTutorial(),
      onTutorialSkip: () => this.finishTutorial(),
      onTutorialQuickTry: () => this.applyTutorialQuickTry(),
    });

    this.handleResize();
    this.sims.murmuration.init(this.width, this.height);
    this.sims.traffic.init(this.width, this.height);
    this.sims.cells.init(this.width, this.height);

    this.ui.renderScenarioControls(this.activeScenario, this.rulesByScenario[this.activeScenario]);
    this.ui.updateLinksState(this.showLinks);
    this.ui.updateMuteState(this.audio.isMuted());

    this.bindInputEvents();
    this.registerWindowHandle();
    this.startLoop();
  }

  private buildDefaultRules(id: ScenarioId): Record<string, number> {
    const out: Record<string, number> = {};
    for (const r of SCENARIOS[id].rules) {
      out[r.key] = r.defaultValue;
    }
    return out;
  }

  private bindInputEvents(): void {
    window.addEventListener('resize', () => this.handleResize());

    this.canvas.addEventListener('pointerdown', (ev) => {
      this.audio.unlock();
      const rect = this.canvas.getBoundingClientRect();
      this.pointer.x = ev.clientX - rect.left;
      this.pointer.y = ev.clientY - rect.top;
      this.pointer.down = true;
      this.pointer.justClicked = true;
      if (this.screen === 'playing') {
        this.audio.playRipple();
      }
    });

    window.addEventListener('pointermove', (ev) => {
      const rect = this.canvas.getBoundingClientRect();
      this.pointer.x = ev.clientX - rect.left;
      this.pointer.y = ev.clientY - rect.top;
    });

    window.addEventListener('pointerup', () => {
      this.pointer.down = false;
    });

    window.addEventListener('pointercancel', () => {
      this.pointer.down = false;
    });
  }

  private handleResize(): void {
    this.width = Math.max(320, window.innerWidth);
    this.height = Math.max(240, window.innerHeight);
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;

    this.sims.murmuration.resize(this.width, this.height);
    this.sims.traffic.resize(this.width, this.height);
    this.sims.cells.resize(this.width, this.height);
  }

  public startGame(): void {
    if (this.screen === 'playing') return;
    this.screen = 'playing';
    this.audio.unlock();
    this.audio.playChime();
    this.ui.showPlayingChrome();

    // Launch interactive introductory tutorial right over live flock
    this.tutorialStep = 0;
    this.ui.renderTutorialStep(this.tutorialStep);
  }

  private advanceTutorial(): void {
    this.audio.playClick(1.1);
    this.tutorialStep++;
    if (this.tutorialStep >= TUTORIAL_STEPS.length) {
      this.finishTutorial();
      return;
    }
    if (this.tutorialStep === 2 && !this.showLinks) {
      // Automatically reveal the glowing neighbor links during Step 3!
      this.showLinks = true;
      this.seenGuides.add('links');
      this.ui.updateLinksState(true);
    }
    this.ui.renderTutorialStep(this.tutorialStep);
  }

  private finishTutorial(): void {
    this.audio.playChime();
    this.tutorialStep = -1;
    this.ui.renderTutorialStep(-1);
  }

  private applyTutorialQuickTry(): void {
    this.setRule('alignment', 95, true);
    this.audio.playChime();
  }

  public setScenario(id: ScenarioId, triggerAutoGuide = false): void {
    if (this.activeScenario === id) return;
    this.audio.playClick(1.15);
    this.activeScenario = id;

    // Close tutorial if user jumps straight into exploring scenarios
    if (this.tutorialStep >= 0) {
      this.tutorialStep = -1;
      this.ui.renderTutorialStep(-1);
    }

    this.ui.renderScenarioControls(id, this.rulesByScenario[id]);
    const sim = this.sims[id];
    this.ui.updateTelemetry(sim.getHarmony(), sim.getStatusDetail());

    // Automatically trigger approachable pop-up explanation wizard on first visit to a new system
    if (triggerAutoGuide && !this.seenGuides.has(id)) {
      this.seenGuides.add(id);
      this.openGuide(id);
    }
  }

  public setRule(key: string, value: number, fromUser = false): void {
    const spec = SCENARIOS[this.activeScenario].rules.find((r) => r.key === key);
    if (!spec) return;
    const clamped = Math.max(spec.min, Math.min(spec.max, value));
    this.rulesByScenario[this.activeScenario][key] = clamped;
    this.ui.syncRuleValue(this.activeScenario, key, clamped);

    if (fromUser) {
      const norm = (clamped - spec.min) / Math.max(1, spec.max - spec.min);
      this.audio.playSliderTick(norm);
    }
  }

  public toggleLinks(fromUser = false): void {
    this.showLinks = !this.showLinks;
    this.ui.updateLinksState(this.showLinks);
    if (fromUser) {
      this.audio.playClick(this.showLinks ? 1.25 : 0.9);
      if (this.showLinks && !this.seenGuides.has('links') && this.tutorialStep < 0) {
        this.seenGuides.add('links');
        this.openGuide('links');
      }
    }
  }

  public resetScenario(preset?: string): void {
    this.audio.playClick(0.95);
    this.rulesByScenario[this.activeScenario] = this.buildDefaultRules(this.activeScenario);
    this.ui.renderScenarioControls(this.activeScenario, this.rulesByScenario[this.activeScenario]);
    this.sims[this.activeScenario].reset(preset);
  }

  private handleScenarioAction(action: string): void {
    this.audio.playClick(1.1);
    this.sims[this.activeScenario].triggerAction?.(action);
  }

  private toggleMute(): void {
    const muted = this.audio.toggleMute();
    this.ui.updateMuteState(muted);
  }

  public openGuide(guideId: string): void {
    this.audio.playClick(1.05);
    this.guideOpen = true;
    this.ui.openGuideModal(guideId);
  }

  public closeGuide(): void {
    this.audio.playClick(0.92);
    this.guideOpen = false;
    this.ui.closeGuideModal();
  }

  private stepSimulation(dt: number): void {
    const sim = this.sims[this.activeScenario];
    sim.step({
      width: this.width,
      height: this.height,
      dt,
      showLinks: this.showLinks,
      rules: this.rulesByScenario[this.activeScenario],
      pointer: this.pointer,
    });
    this.pointer.justClicked = false;

    const harmony = sim.getHarmony();
    this.audio.update(dt, harmony);

    this.telemetryTimer += dt;
    if (this.telemetryTimer >= 0.14) {
      this.telemetryTimer = 0;
      this.ui.updateTelemetry(harmony, sim.getStatusDetail());
    }
  }

  private renderFrame(): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    // Midnight slate vignette background
    const grad = ctx.createRadialGradient(
      this.width * 0.42,
      this.height * 0.48,
      20,
      this.width * 0.5,
      this.height * 0.5,
      Math.max(this.width, this.height) * 0.78,
    );
    grad.addColorStop(0, '#131f38');
    grad.addColorStop(0.65, '#0b1222');
    grad.addColorStop(1, '#060a14');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);

    this.sims[this.activeScenario].render(ctx, this.width, this.height, this.showLinks);
    ctx.restore();
  }

  private startLoop(): void {
    const tick = (now: number) => {
      this.rafId = requestAnimationFrame(tick);
      if (this.lastTimestamp === 0) {
        this.lastTimestamp = now;
      }
      const rawDt = (now - this.lastTimestamp) / 1000;
      this.lastTimestamp = now;
      const dt = Math.max(0.001, Math.min(0.05, rawDt));

      if (!this.paused) {
        this.stepSimulation(dt);
      }
      this.renderFrame();
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private getStateSnapshot(): GameStateSnapshot {
    const sim = this.sims[this.activeScenario];
    return {
      screen: this.screen,
      score: Math.round(sim.getHarmony() * 100),
      lives: 1,
      player: { x: Math.round(this.pointer.x), y: Math.round(this.pointer.y) },
      scenario: this.activeScenario,
      harmony: Number(sim.getHarmony().toFixed(3)),
      agentCount: sim.getAgentCount(),
      showLinks: this.showLinks,
      paused: this.paused,
      muted: this.audio.isMuted(),
      tutorialStep: this.tutorialStep,
      guideOpen: this.guideOpen,
      rules: { ...this.rulesByScenario[this.activeScenario] },
    };
  }

  private registerWindowHandle(): void {
    const self = this;
    window.game = {
      get state() {
        return self.getStateSnapshot();
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
        const stepDt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.stepSimulation(stepDt);
        }
        self.renderFrame();
      },
      pause() {
        self.paused = true;
      },
      resume() {
        self.paused = false;
      },
      start() {
        self.startGame();
      },
      setScenario(id: ScenarioId, showGuide = false) {
        self.setScenario(id, showGuide);
      },
      setRule(key: string, value: number) {
        self.setRule(key, value, false);
      },
      toggleLinks() {
        self.toggleLinks(false);
      },
      resetScenario(preset?: string) {
        self.resetScenario(preset);
      },
      openGuide(id?: string) {
        self.openGuide(id ?? self.activeScenario);
      },
      closeGuide() {
        self.closeGuide();
      },
    };
  }

  public dispose(): void {
    cancelAnimationFrame(this.rafId);
    this.audio.dispose();
  }
}

async function boot(): Promise<void> {
  if (document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed with fallback fonts if font loading fails
    }
  }
  new TinyRulesApp();
}

boot();
