import Phaser from 'phaser';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { LabAudio } from './audio';
import { CutawayScene } from './scenes/CutawayScene';
import { createInitialSimState, stepSimulation } from './simulation';
import type { ConceptId, SavedRecords, ScreenMode, SimState } from './types';
import { LabUI } from './ui';

const DEFAULT_RECORDS: SavedRecords = {
  bestScore: 0,
  safeLandings: 0,
  runsCompleted: 0,
  tutorialSeen: false,
};

const STORAGE_KEY = 'sky_shield_balance_records_v1';
const YEARS_PER_SECOND_BASE = 1.25;

class SkyShieldApp {
  private readonly audio = new LabAudio();
  private readonly cutawayScene = new CutawayScene();
  private readonly ui: LabUI;
  private game!: Phaser.Game;

  private sim: SimState = createInitialSimState();
  private screen: ScreenMode = 'title';
  private paused = true;
  private speedMult = 1;
  private tutorialStep = 0;
  private activeConcept: ConceptId | null = null;
  private pausedBeforeModal = false;
  private records: SavedRecords = { ...DEFAULT_RECORDS };
  private lastTickTime = 0;
  private gamepadCooldown = 0;

  constructor() {
    this.ui = new LabUI({
      onStartLab: () => this.handleStartLab(),
      onTutorialNext: () => this.handleTutorialNext(),
      onTutorialSkip: () => this.finishTutorial(),
      onTogglePause: () => this.togglePause(),
      onToggleSpeed: () => this.toggleSpeed(),
      onStepFiveYears: () => this.stepFiveYears(),
      onReset: () => this.resetRun(),
      onToggleMute: () => this.handleToggleMute(),
      onEmissionsChange: (v) => this.setEmissions(v),
      onAerosolChange: (v) => this.setAerosol(v),
      onDismissConcept: () => this.dismissConcept(),
    });
  }

  async boot(): Promise<void> {
    this.ui.setReady(false);

    // Wait for offline OFL fonts before rendering Canvas/UI text
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }

    // Hydrate saved records safely
    const loaded = await loadState<Partial<SavedRecords>>(STORAGE_KEY, DEFAULT_RECORDS);
    this.records = {
      bestScore: Number.isFinite(loaded?.bestScore) ? Number(loaded.bestScore) : 0,
      safeLandings: Number.isFinite(loaded?.safeLandings) ? Number(loaded.safeLandings) : 0,
      runsCompleted: Number.isFinite(loaded?.runsCompleted) ? Number(loaded.runsCompleted) : 0,
      tutorialSeen: Boolean(loaded?.tutorialSeen),
    };
    this.ui.setRecords(this.records);
    this.ui.updateMuteIcon(this.audio.isMuted());

    // Preload audio buffers in background
    void this.audio.init();

    // Initialize Phaser 4 cutaway canvas
    this.cutawayScene.setReadyCallback(() => {
      this.cutawayScene.syncSimState(this.sim, true);
      this.ui.setReady(true);
    });

    this.game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: 'game-container',
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: '#061124',
      render: {
        antialias: true,
        mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      },
      scale: {
        mode: Phaser.Scale.RESIZE,
        width: '100%',
        height: '100%',
      },
      scene: [this.cutawayScene],
    });

    // Handle WebGL context loss gracefully
    const canvas = this.game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        this.paused = true;
      });
    }

    this.bindKeyboard();
    this.registerWindowHandle();

    this.ui.setScreen('title');
    this.ui.renderSim(this.sim, this.paused, this.speedMult);

    this.lastTickTime = performance.now();
    requestAnimationFrame((t) => this.loop(t));
  }

  private handleStartLab(): void {
    this.audio.unlockAndStartBgm();
    this.audio.playClick();
    this.sim = createInitialSimState();
    this.activeConcept = null;
    this.ui.hideConceptPopup();
    this.cutawayScene.syncSimState(this.sim, false);

    // Always begin with interactive onboarding tutorial on first visit (and offer Skip)
    this.screen = 'tutorial';
    this.tutorialStep = 0;
    this.paused = true;
    this.ui.setScreen('tutorial');
    this.ui.showTutorialStep(0);
    this.ui.renderSim(this.sim, this.paused, this.speedMult);
    this.audio.playChime();
  }

  private handleTutorialNext(): void {
    this.audio.playClick();
    this.tutorialStep += 1;
    if (this.tutorialStep >= 4) {
      this.finishTutorial();
    } else {
      this.ui.showTutorialStep(this.tutorialStep);
    }
  }

  private finishTutorial(): void {
    this.audio.playClick();
    this.ui.clearTutorialHighlights();
    this.screen = 'playing';
    this.paused = false;
    this.ui.setScreen('playing');
    this.ui.renderSim(this.sim, this.paused, this.speedMult);
    if (!this.records.tutorialSeen) {
      this.records.tutorialSeen = true;
      void saveState(STORAGE_KEY, this.records);
    }
  }

  private resetRun(): void {
    this.audio.unlockAndStartBgm();
    this.audio.playClick();
    this.sim = createInitialSimState();
    this.activeConcept = null;
    this.ui.hideConceptPopup();
    this.ui.clearTutorialHighlights();
    this.screen = 'playing';
    this.paused = false;
    this.cutawayScene.syncSimState(this.sim, false);
    this.ui.setScreen('playing');
    this.ui.renderSim(this.sim, this.paused, this.speedMult);
  }

  private togglePause(): void {
    if (this.screen !== 'playing' || this.activeConcept) return;
    this.audio.unlockAndStartBgm();
    this.audio.playClick();
    this.paused = !this.paused;
    this.ui.renderSim(this.sim, this.paused, this.speedMult);
  }

  private toggleSpeed(): void {
    this.audio.unlockAndStartBgm();
    this.audio.playClick();
    this.speedMult = this.speedMult === 1 ? 2 : 1;
    this.ui.renderSim(this.sim, this.paused, this.speedMult);
  }

  private stepFiveYears(): void {
    if (this.screen !== 'playing' || this.activeConcept) return;
    this.audio.unlockAndStartBgm();
    this.audio.playClick();
    // Advance 5 years in fine 0.1-yr increments so triggers & physics stay accurate
    for (let i = 0; i < 50; i++) {
      const stop = this.advanceSimSlice(0.1);
      if (stop) break;
    }
    this.ui.renderSim(this.sim, this.paused, this.speedMult);
  }

  private handleToggleMute(): void {
    const muted = this.audio.toggleMute();
    this.ui.updateMuteIcon(muted);
  }

  private setEmissions(value: number): void {
    if (this.screen === 'title' || this.screen === 'gameover') return;
    this.audio.unlockAndStartBgm();
    const clamped = Math.max(0, Math.min(100, Math.round(value)));
    if (clamped !== Math.round(this.sim.emissionsCuts)) {
      this.sim.emissionsCuts = clamped;
      this.audio.playTick();
      this.ui.renderSim(this.sim, this.paused, this.speedMult);
    }
  }

  private setAerosol(value: number): void {
    if (this.screen === 'title' || this.screen === 'gameover' || this.sim.fundingHalted) return;
    this.audio.unlockAndStartBgm();
    const prev = this.sim.aerosolLevel;
    const clamped = Math.max(0, Math.min(100, Math.round(value)));
    if (clamped !== Math.round(prev)) {
      this.sim.aerosolLevel = clamped;
      if (clamped > prev + 4) {
        this.audio.playSpray();
      } else {
        this.audio.playTick();
      }
      this.ui.renderSim(this.sim, this.paused, this.speedMult);
    }
  }

  private dismissConcept(): void {
    this.audio.playClick();
    this.activeConcept = null;
    this.ui.hideConceptPopup();
    if (!this.pausedBeforeModal && this.screen === 'playing') {
      this.paused = false;
    }
    this.ui.renderSim(this.sim, this.paused, this.speedMult);
  }

  private advanceSimSlice(dtYears: number): boolean {
    const events = stepSimulation(this.sim, dtYears);

    if (events.shockTriggeredNow || events.fundingJustHalted) {
      this.audio.playShock();
    }

    if (events.outcomeReached) {
      this.screen = 'gameover';
      this.paused = true;
      this.ui.setScreen('gameover');
      this.ui.showOutcome(this.sim);

      if (this.sim.outcome === 'safe_landing') {
        this.audio.playVictory();
        this.records.safeLandings += 1;
      } else {
        this.audio.playWarning();
      }
      this.records.runsCompleted += 1;
      this.records.bestScore = Math.max(this.records.bestScore, this.sim.score);
      this.ui.setRecords(this.records);
      void saveState(STORAGE_KEY, this.records);
      return true;
    }

    if (events.newConcept && !this.activeConcept) {
      this.activeConcept = events.newConcept;
      this.pausedBeforeModal = this.paused;
      this.paused = true;
      this.ui.showConceptPopup(events.newConcept);
      if (events.newConcept === 'termination_shock') {
        this.audio.playShock();
      } else if (events.newConcept === 'ocean_acidification' || events.newConcept === 'monsoon_shifts') {
        this.audio.playWarning();
      } else {
        this.audio.playChime();
      }
      return true;
    }

    return false;
  }

  private loop(now: number): void {
    const dtSec = Math.min((now - this.lastTickTime) / 1000, 0.1);
    this.lastTickTime = now;

    this.pollGamepad(dtSec);

    if (
      this.screen === 'playing' &&
      !this.paused &&
      !this.activeConcept &&
      !this.ui.isGlossaryOpen()
    ) {
      const dtYears = dtSec * YEARS_PER_SECOND_BASE * this.speedMult;
      this.advanceSimSlice(dtYears);
      this.ui.renderSim(this.sim, this.paused, this.speedMult);
    }

    requestAnimationFrame((t) => this.loop(t));
  }

  private bindKeyboard(): void {
    window.addEventListener('keydown', (e) => {
      if (this.screen === 'title') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.handleStartLab();
        }
        return;
      }

      if (this.activeConcept) {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
          e.preventDefault();
          this.dismissConcept();
        }
        return;
      }

      if (this.screen === 'tutorial') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.handleTutorialNext();
        } else if (e.key === 'Escape') {
          this.finishTutorial();
        }
        return;
      }

      if (this.screen === 'playing') {
        if (e.key === ' ') {
          e.preventDefault();
          this.togglePause();
        } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
          this.setEmissions(this.sim.emissionsCuts + 5);
        } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
          this.setEmissions(this.sim.emissionsCuts - 5);
        } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
          this.setAerosol(this.sim.aerosolLevel + 5);
        } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
          this.setAerosol(this.sim.aerosolLevel - 5);
        } else if (e.key === 'r' || e.key === 'R') {
          this.resetRun();
        }
      }
    });
  }

  private pollGamepad(dtSec: number): void {
    this.gamepadCooldown = Math.max(0, this.gamepadCooldown - dtSec);
    if (this.gamepadCooldown > 0 || !navigator.getGamepads) return;
    const pads = navigator.getGamepads();
    for (const pad of pads) {
      if (!pad) continue;
      if (this.screen === 'playing' && !this.activeConcept) {
        const lx = pad.axes[0] ?? 0;
        const ry = pad.axes[3] ?? pad.axes[1] ?? 0;
        if (Math.abs(lx) > 0.35) {
          this.setEmissions(this.sim.emissionsCuts + Math.sign(lx) * 5);
          this.gamepadCooldown = 0.12;
        }
        if (Math.abs(ry) > 0.35) {
          this.setAerosol(this.sim.aerosolLevel - Math.sign(ry) * 5);
          this.gamepadCooldown = 0.12;
        }
        if (pad.buttons[0]?.pressed) {
          this.togglePause();
          this.gamepadCooldown = 0.28;
        }
      }
      break;
    }
  }

  private registerWindowHandle(): void {
    const app = this;
    window.game = {
      get state() {
        return {
          screen: app.screen,
          score: app.sim.score,
          lives: app.sim.outcome === 'none' || app.sim.outcome === 'safe_landing' ? 1 : 0,
          year: Number(app.sim.year.toFixed(1)),
          tempAnomaly: Number(app.sim.tempAnomaly.toFixed(2)),
          oceanPh: Number(app.sim.oceanPh.toFixed(3)),
          monsoonStability: Math.round(app.sim.monsoonStability),
          funding: Math.round(app.sim.funding),
          emissionsCuts: Math.round(app.sim.emissionsCuts),
          aerosolLevel: Math.round(app.sim.aerosolLevel),
          outcome: app.sim.outcome,
          paused: app.paused,
          player: {
            emissionsCuts: Math.round(app.sim.emissionsCuts),
            aerosolLevel: Math.round(app.sim.aerosolLevel),
          },
        };
      },
      sim(seconds: number) {
        const totalYears = Math.max(0, seconds) * YEARS_PER_SECOND_BASE * app.speedMult;
        const slices = Math.max(1, Math.ceil(totalYears / 0.1));
        const sliceDt = totalYears / slices;
        for (let i = 0; i < slices; i++) {
          if (app.screen === 'playing' && !app.activeConcept) {
            const stop = app.advanceSimSlice(sliceDt);
            if (stop) break;
          }
        }
        app.ui.renderSim(app.sim, app.paused, app.speedMult);
      },
      pause() {
        app.paused = true;
        app.ui.renderSim(app.sim, app.paused, app.speedMult);
      },
      resume() {
        if (app.screen === 'playing' && !app.activeConcept) {
          app.paused = false;
          app.ui.renderSim(app.sim, app.paused, app.speedMult);
        }
      },
      setControls(emissionsCuts: number, aerosolLevel: number) {
        app.setEmissions(emissionsCuts);
        app.setAerosol(aerosolLevel);
      },
      startGame(skipTutorial = false) {
        app.handleStartLab();
        if (skipTutorial) {
          app.finishTutorial();
        }
      },
      reset() {
        app.resetRun();
      },
    };
  }
}

const app = new SkyShieldApp();
void app.boot();
