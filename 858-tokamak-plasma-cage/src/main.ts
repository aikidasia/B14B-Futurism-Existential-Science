import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { TokamakAudio } from './audio';
import { TUTORIAL_STEPS } from './education';
import { TokamakHud } from './hud';
import { TokamakRenderer } from './renderer';
import { TokamakSimulation } from './simulation';
import { ControlsState, SavedProgress } from './types';

const STORAGE_KEY = 'tokamak_records_v1';

const DEFAULT_SAVE: SavedProgress = {
  schemaVersion: 1,
  bestScore: 0,
  bestQ: 0,
  bestIgnitionSeconds: 0,
  unlockedConcepts: [],
};

async function hydrateSave(): Promise<SavedProgress> {
  const raw = await loadState<Partial<SavedProgress> | null>(STORAGE_KEY, null);
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_SAVE, unlockedConcepts: [] };
  }
  return {
    schemaVersion: 1,
    bestScore: Number.isFinite(raw.bestScore) ? Math.max(0, raw.bestScore!) : 0,
    bestQ: Number.isFinite(raw.bestQ) ? Math.max(0, raw.bestQ!) : 0,
    bestIgnitionSeconds: Number.isFinite(raw.bestIgnitionSeconds)
      ? Math.max(0, raw.bestIgnitionSeconds!)
      : 0,
    unlockedConcepts: Array.isArray(raw.unlockedConcepts) ? raw.unlockedConcepts : [],
  };
}

class TokamakApp {
  private sim: TokamakSimulation;
  private renderer: TokamakRenderer;
  private audio: TokamakAudio;
  private hud: TokamakHud;
  private saved: SavedProgress = { ...DEFAULT_SAVE, unlockedConcepts: [] };
  private keys = new Set<string>();
  private notesOpen = false;
  private rafId = 0;
  private lastTime = 0;
  private gamepadBtnLatch = new Set<number>();

  constructor() {
    const canvas = document.getElementById('game-canvas') as HTMLCanvasElement | null;
    if (!canvas) throw new Error('Missing #game-canvas');

    this.audio = new TokamakAudio();
    this.renderer = new TokamakRenderer(canvas);

    this.sim = new TokamakSimulation({
      onConceptTrigger: () => {
        this.audio.playMilestone();
        this.persistRecords();
      },
      onFusionBurst: (intensity) => {
        this.audio.playFusionChime(intensity);
      },
      onWallStrike: () => {
        this.audio.playWallStrike();
      },
      onBoronize: () => {
        this.audio.playBoronization();
      },
      onQuench: () => {
        this.audio.playQuench();
      },
      onDivertor: () => {
        this.audio.playDivertor();
      },
      onGameOver: () => {
        this.persistRecords();
      },
    });

    this.hud = new TokamakHud({
      onStart: (skipTutorial) => this.startGame(skipTutorial),
      onRestart: () => this.startGame(true),
      onControlChange: (key, value) => {
        this.audio.unlockAndStartBgm();
        this.sim.setControl(key, value);
      },
      onBoronize: () => {
        this.audio.unlockAndStartBgm();
        this.sim.triggerBoronization();
      },
      onQuench: () => {
        this.audio.unlockAndStartBgm();
        this.sim.triggerQuench();
      },
      onDivertor: () => {
        this.audio.unlockAndStartBgm();
        this.sim.triggerDivertor();
      },
      onTutorialNext: () => {
        this.audio.unlockAndStartBgm();
        this.audio.playUiClick();
        if (this.sim.state.tutorialStep >= TUTORIAL_STEPS.length - 1) {
          this.sim.state.tutorialActive = false;
        } else {
          this.sim.state.tutorialStep += 1;
        }
      },
      onTutorialSkip: () => {
        this.audio.unlockAndStartBgm();
        this.audio.playUiClick();
        this.sim.state.tutorialActive = false;
      },
      onConceptClose: () => {
        this.audio.playUiClick();
        this.sim.dismissConcept();
      },
      onToggleMute: () => {
        const muted = this.audio.toggleMute();
        return muted;
      },
      onNotesOpenChange: (open) => {
        this.audio.playUiClick();
        this.notesOpen = open;
        if (open) {
          this.hud.rebuildLabNotes(this.sim.state);
          this.sim.state.paused = true;
        } else if (!this.sim.state.pendingConcept) {
          this.sim.state.paused = false;
        }
      },
    });

    this.hud.setMuteLabel(this.audio.isMuted());
    this.hud.rebuildLabNotes(this.sim.state);

    this.bindGlobalInputs();
    this.exposeWindowHandle();
    void this.initPersistence();

    // Wait for fonts without blocking initial render
    void document.fonts?.ready?.then(() => {
      this.renderer.render(this.sim.state, this.sim.particles, this.sim.bursts);
    });

    this.lastTime = performance.now();
    this.rafId = requestAnimationFrame(this.loop);
  }

  private async initPersistence(): Promise<void> {
    this.saved = await hydrateSave();
    this.hud.setBestRecord(this.saved);
    registerAutoSave(
      () => {
        this.updateSavedFromState();
        return { [STORAGE_KEY]: this.saved };
      },
      { intervalMs: 12000 }
    );
  }

  private updateSavedFromState(): void {
    const s = this.sim.state;
    this.saved.bestScore = Math.max(this.saved.bestScore, Math.round(s.score));
    this.saved.bestQ = Math.max(this.saved.bestQ, Number(s.peakQ.toFixed(2)));
    this.saved.bestIgnitionSeconds = Math.max(
      this.saved.bestIgnitionSeconds,
      Number(s.ignitionSeconds.toFixed(1))
    );
    const merged = new Set([...this.saved.unlockedConcepts, ...s.seenConcepts]);
    this.saved.unlockedConcepts = Array.from(merged);
  }

  private persistRecords(): void {
    this.updateSavedFromState();
    this.hud.setBestRecord(this.saved);
    void saveState(STORAGE_KEY, this.saved);
  }

  public startGame(skipTutorial = false): void {
    this.audio.unlockAndStartBgm();
    this.audio.playUiClick();
    this.notesOpen = false;
    this.sim.startNewRun(skipTutorial);
    this.hud.rebuildLabNotes(this.sim.state);
    this.hud.sync(this.sim.state);
  }

  private bindGlobalInputs(): void {
    window.addEventListener('resize', () => this.renderer.resize());

    window.addEventListener('keydown', (e) => {
      const code = e.code;
      this.keys.add(code);

      if (this.sim.state.screen === 'title' && (code === 'Enter' || code === 'Space')) {
        e.preventDefault();
        this.startGame(false);
        return;
      }

      if (this.sim.state.pendingConcept && (code === 'Enter' || code === 'Space' || code === 'Escape')) {
        e.preventDefault();
        this.audio.playUiClick();
        this.sim.dismissConcept();
        return;
      }

      if (this.sim.state.screen === 'gameover' && (code === 'Enter' || code === 'Space')) {
        e.preventDefault();
        this.startGame(true);
        return;
      }

      if (this.sim.state.screen === 'playing' && !this.sim.state.paused) {
        if (code === 'KeyB') {
          this.audio.unlockAndStartBgm();
          this.sim.triggerBoronization();
        } else if (code === 'KeyX') {
          this.audio.unlockAndStartBgm();
          this.sim.triggerQuench();
        } else if (code === 'KeyR') {
          this.audio.unlockAndStartBgm();
          this.sim.triggerDivertor();
        }
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });

    // First-gesture audio unlock on any pointer interaction
    window.addEventListener(
      'pointerdown',
      () => {
        this.audio.unlockAndStartBgm();
      },
      { passive: true }
    );
  }

  private applyContinuousInputs(dt: number): void {
    if (this.sim.state.screen !== 'playing' || this.sim.state.paused) return;

    const rate = 38 * dt;
    const c = this.sim.state.controls;

    // Keyboard steering of coils & heater
    if (this.keys.has('ArrowLeft') || this.keys.has('KeyA')) {
      this.sim.setControl('toroidalField', c.toroidalField - rate);
    }
    if (this.keys.has('ArrowRight') || this.keys.has('KeyD')) {
      this.sim.setControl('toroidalField', c.toroidalField + rate);
    }
    if (this.keys.has('ArrowDown') || this.keys.has('KeyS')) {
      this.sim.setControl('poloidalField', c.poloidalField - rate);
    }
    if (this.keys.has('ArrowUp') || this.keys.has('KeyW')) {
      this.sim.setControl('poloidalField', c.poloidalField + rate);
    }
    if (this.keys.has('KeyQ')) {
      this.sim.setControl('neutralBeam', c.neutralBeam - rate);
    }
    if (this.keys.has('KeyE')) {
      this.sim.setControl('neutralBeam', c.neutralBeam + rate);
    }

    // Hardware gamepad support
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads && pads[0];
    if (pad) {
      const deadzone = 0.2;
      const ax0 = Math.abs(pad.axes[0] ?? 0) > deadzone ? pad.axes[0] : 0;
      const ax1 = Math.abs(pad.axes[1] ?? 0) > deadzone ? pad.axes[1] : 0;
      const ax3 = Math.abs(pad.axes[3] ?? 0) > deadzone ? pad.axes[3] : 0;
      if (ax0 !== 0) this.sim.setControl('toroidalField', c.toroidalField + ax0 * rate);
      if (ax1 !== 0) this.sim.setControl('poloidalField', c.poloidalField - ax1 * rate);
      if (ax3 !== 0) this.sim.setControl('neutralBeam', c.neutralBeam - ax3 * rate);

      const handleBtn = (idx: number, fn: () => void): void => {
        const pressed = Boolean(pad.buttons[idx]?.pressed);
        if (pressed && !this.gamepadBtnLatch.has(idx)) {
          this.gamepadBtnLatch.add(idx);
          fn();
        } else if (!pressed) {
          this.gamepadBtnLatch.delete(idx);
        }
      };
      handleBtn(0, () => this.sim.triggerBoronization()); // A
      handleBtn(1, () => this.sim.triggerQuench()); // B
      handleBtn(3, () => this.sim.triggerDivertor()); // Y
    }
  }

  private loop = (now: number): void => {
    const dt = Math.min(0.05, Math.max(0, (now - this.lastTime) / 1000));
    this.lastTime = now;

    this.applyContinuousInputs(dt);
    this.sim.step(dt);

    const s = this.sim.state;
    this.audio.updateMagnetHum(
      s.screen === 'playing' && !s.paused && s.quenchTimer <= 0,
      s.controls.toroidalField,
      s.instabilityWave,
      s.wallTouching
    );

    this.renderer.render(s, this.sim.particles, this.sim.bursts);
    this.hud.sync(s);

    this.rafId = requestAnimationFrame(this.loop);
  };

  private exposeWindowHandle(): void {
    const self = this;
    window.game = {
      get state() {
        const s = self.sim.state;
        return {
          screen: s.screen,
          score: Math.round(s.score),
          lives: s.lives,
          player: {
            temperatureMC: Number(s.temperatureMC.toFixed(1)),
            stability: Math.round(s.stability),
            qFactor: Number(s.qFactor.toFixed(2)),
            wallIntegrity: Math.round(s.wallIntegrity),
            energyReserves: Math.round(s.energyReserves),
          },
          tutorialActive: s.tutorialActive,
          paused: s.paused,
        };
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const stepDt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.sim.step(stepDt);
        }
        self.renderer.render(self.sim.state, self.sim.particles, self.sim.bursts);
        self.hud.sync(self.sim.state);
      },
      pause() {
        self.sim.state.paused = true;
      },
      resume() {
        if (!self.notesOpen && !self.sim.state.pendingConcept) {
          self.sim.state.paused = false;
        }
      },
      start(skipTutorial = false) {
        self.startGame(skipTutorial);
      },
      setControl(key: keyof ControlsState, value: number) {
        self.sim.setControl(key, value);
        self.hud.sync(self.sim.state);
      },
      triggerBoronization() {
        return self.sim.triggerBoronization();
      },
      triggerQuench() {
        return self.sim.triggerQuench();
      },
      triggerDivertor() {
        return self.sim.triggerDivertor();
      },
      dismissModal() {
        self.sim.dismissConcept();
        self.sim.state.tutorialActive = false;
        self.hud.sync(self.sim.state);
      },
    };
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new TokamakApp();
});
