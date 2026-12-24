import * as THREE from 'three';
import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { GameAudio, type SfxKey } from './audio';
import { BARRIER_SPECS, CONCEPTS, SCENARIOS, TUTORIAL_STEPS } from './data';
import { warmupShaders } from './shaderWarmup';
import { VaultSimulation } from './simulation';
import type { BarrierGrade, BarrierId, CameraPreset, GameScreen, SaveData } from './types';
import { GameUI } from './ui';
import { VaultScene } from './vaultScene';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  certifiedSites: [],
  seenConcepts: [],
  currentSiteIndex: 0,
  score: 0,
};

const BARRIER_SFX: Record<BarrierId, SfxKey> = {
  glass: 'place_glass',
  copper: 'place_copper',
  bentonite: 'place_bentonite',
  granite: 'place_granite',
};

const CAMERA_CYCLE: CameraPreset[] = ['cutaway', 'tunnel', 'closeup'];

class DeepBedrockArchitectApp {
  private readonly scene: VaultScene;
  private readonly ui: GameUI;
  private readonly audio: GameAudio;
  private readonly sim = new VaultSimulation();
  private readonly timer = new THREE.Timer();

  private screen: GameScreen = 'title';
  private save: SaveData = { ...DEFAULT_SAVE };
  private siteIndex = 0;
  private installed = new Map<BarrierId, BarrierGrade>();
  private selectedBarrier: BarrierId | null = 'glass';
  private paused = false;
  private contextLost = false;

  private lastElapsedYears = 0;
  private lastRadiationPct = 100;
  private lastIntegrity = 100;
  private lastStressMPa = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.scene = new VaultScene(canvas);
    this.ui = new GameUI();
    this.audio = new GameAudio();

    this.bindUIEvents();
    this.bindKeyboardShortcuts();
    this.registerWindowHandle();

    window.addEventListener('resize', () => this.scene.resize());
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      this.contextLost = true;
    });
    canvas.addEventListener('webglcontextrestored', () => {
      this.contextLost = false;
      this.scene.resize();
    });
  }

  async boot(): Promise<void> {
    await document.fonts.ready;
    const [rawSave] = await Promise.all([
      loadState<SaveData>('dba_progress_v1', DEFAULT_SAVE),
      this.scene.loadAssets(),
      this.audio.preload(),
    ]);

    this.save = {
      ...DEFAULT_SAVE,
      ...rawSave,
      certifiedSites: Array.isArray(rawSave?.certifiedSites) ? rawSave.certifiedSites : [],
      seenConcepts: Array.isArray(rawSave?.seenConcepts) ? rawSave.seenConcepts : [],
      currentSiteIndex: Number.isFinite(rawSave?.currentSiteIndex)
        ? Math.max(0, Math.min(SCENARIOS.length - 1, rawSave.currentSiteIndex))
        : 0,
      score: Number.isFinite(rawSave?.score) ? rawSave.score : 0,
    };

    // Show a preview multi-barrier stack behind the live title screen!
    this.scene.installBarrier('glass', 'standard', false);
    this.scene.installBarrier('copper', 'standard', false);
    this.scene.installBarrier('bentonite', 'standard', false);

    // Warm up WebGL2 shaders behind the Start button gate
    await warmupShaders({
      renderer: this.scene.renderer,
      scene: this.scene.scene,
      camera: this.scene.camera,
    });

    this.ui.setMuteLabel(this.audio.isMuted());
    this.ui.setReady();

    registerAutoSave(() => ({ dba_progress_v1: this.save }), { intervalMs: 12000 });

    requestAnimationFrame(this.loop);
  }

  private bindUIEvents(): void {
    this.ui.on('start', () => {
      this.audio.unlockAndStartBgm();
      this.audio.play('ui_click');
      this.screen = 'playing';
      this.ui.showGameplay();
      this.scene.setTitleMode(false);
      this.loadSite(this.save.currentSiteIndex);
    });

    this.ui.on('uiClick', () => this.audio.play('ui_click'));

    this.ui.on('toggleMute', () => {
      const muted = this.audio.toggleMute();
      this.ui.setMuteLabel(muted);
    });

    this.ui.on('cycleCamera', () => {
      const cur = this.scene.getCameraPreset();
      const next = CAMERA_CYCLE[(CAMERA_CYCLE.indexOf(cur) + 1) % CAMERA_CYCLE.length];
      this.scene.setCameraPreset(next);
      this.ui.setCameraLabel(next);
    });

    this.ui.on('selectSite', (idx) => {
      this.loadSite(idx);
    });

    this.ui.on('selectBarrier', (id) => {
      this.selectedBarrier = id;
      this.installOrToggleBarrier(id);
    });

    this.ui.on('setGrade', (id, grade) => {
      if (!this.installed.has(id)) return;
      this.installed.set(id, grade);
      this.scene.installBarrier(id, grade, false);
      this.audio.play(BARRIER_SFX[id]);
      this.refreshDock();
    });

    this.ui.on('resetVault', () => {
      this.resetCurrentVault();
    });

    this.ui.on('runSim', () => {
      this.startSimulation();
    });

    this.ui.on('toggleSimPause', () => {
      if (!this.sim.isRunning()) return;
      const next = !this.sim.isPaused();
      this.sim.setPaused(next);
      this.ui.setSimulationMode(true, next);
    });

    this.ui.on('stopSim', () => {
      this.sim.stop();
      this.scene.resetSimulationVisuals();
      this.ui.setSimulationMode(false);
      this.resetTelemetryReadout();
      this.updateMentorPrompt();
    });

    this.ui.on('nextSite', () => {
      const nextIdx = Math.min(SCENARIOS.length - 1, this.siteIndex + 1);
      this.loadSite(nextIdx);
    });

    // Clicking directly on the 3D shaft installs the next missing barrier in sequence
    this.scene.setOnShaftClick(() => {
      if (this.screen !== 'playing' || this.sim.isRunning()) return;
      const nextMissing = BARRIER_SPECS.find((b) => !this.installed.has(b.id));
      if (nextMissing) {
        this.installOrToggleBarrier(nextMissing.id);
      }
    });
  }

  private bindKeyboardShortcuts(): void {
    window.addEventListener('keydown', (e) => {
      if (this.screen !== 'playing' || this.sim.isRunning()) return;
      if (e.key === '1') this.installOrToggleBarrier('glass');
      else if (e.key === '2') this.installOrToggleBarrier('copper');
      else if (e.key === '3') this.installOrToggleBarrier('bentonite');
      else if (e.key === '4') this.installOrToggleBarrier('granite');
      else if (e.key === 'c' || e.key === 'C') {
        this.ui.emit('cycleCamera');
      } else if (e.key === 'Enter' && this.installed.size > 0) {
        this.startSimulation();
      }
    });
  }

  private getCurrentScenario() {
    return SCENARIOS[this.siteIndex];
  }

  private getUsedBudget(): number {
    let total = 0;
    for (const [id, grade] of this.installed.entries()) {
      const spec = BARRIER_SPECS.find((b) => b.id === id);
      if (spec) {
        total += grade === 'reinforced' ? spec.reinforcedCost : spec.standardCost;
      }
    }
    return total;
  }

  loadSite(index: number): void {
    this.siteIndex = Math.max(0, Math.min(SCENARIOS.length - 1, index));
    this.save.currentSiteIndex = this.siteIndex;
    this.sim.stop();
    this.ui.setSimulationMode(false);
    this.resetCurrentVault();
    this.ui.renderScenarioHeader(this.getCurrentScenario(), this.save.certifiedSites);
    this.updateMentorPrompt(true);
  }

  private resetCurrentVault(): void {
    this.installed.clear();
    this.selectedBarrier = 'glass';
    this.scene.clearAllBarriers();
    this.resetTelemetryReadout();
    this.refreshDock();
    this.updateMentorPrompt();
  }

  private resetTelemetryReadout(): void {
    this.lastElapsedYears = 0;
    this.lastRadiationPct = 100;
    this.lastIntegrity = 100;
    this.lastStressMPa = 0;
    this.ui.updateTelemetry({
      elapsedYears: 0,
      progress: 0,
      radiationPct: 100,
      barrierIntegrity: 100,
      tectonicStressMPa: 0,
      stressLimitMPa: this.getCurrentScenario().tectonicLimitMPa,
    });
  }

  installOrToggleBarrier(id: BarrierId, forcedGrade?: BarrierGrade): void {
    if (this.sim.isRunning()) return;
    const spec = BARRIER_SPECS.find((b) => b.id === id);
    if (!spec) return;

    if (this.installed.has(id) && !forcedGrade) {
      // Allow toggling off a barrier so students can experiment (e.g., skip bentonite to see seismic failure!)
      this.installed.delete(id);
      this.scene.removeBarrier(id);
      this.audio.play('ui_click');
    } else {
      const grade: BarrierGrade = forcedGrade ?? 'standard';
      this.installed.set(id, grade);
      this.scene.installBarrier(id, grade, true);
      this.audio.play(BARRIER_SFX[id]);
      this.maybeTriggerConcept(spec.conceptId);
    }

    this.refreshDock();
    this.updateMentorPrompt();
  }

  private maybeTriggerConcept(conceptId: string): void {
    if (this.save.seenConcepts.includes(conceptId)) return;
    const concept = CONCEPTS[conceptId];
    if (!concept) return;
    this.save.seenConcepts.push(conceptId);
    this.ui.showConceptCard(concept);
    void saveState('dba_progress_v1', this.save);
  }

  private refreshDock(): void {
    this.ui.renderBarrierDock(
      this.getCurrentScenario(),
      this.installed,
      this.selectedBarrier,
      this.getUsedBudget()
    );
  }

  private updateMentorPrompt(forceShow = false): void {
    const scenario = this.getCurrentScenario();
    if (this.siteIndex === 0) {
      for (const step of TUTORIAL_STEPS) {
        if (step.barrier && !this.installed.has(step.barrier as BarrierId)) {
          this.ui.setMentorMessage(step.text, forceShow);
          return;
        }
      }
      this.ui.setMentorMessage(TUTORIAL_STEPS[TUTORIAL_STEPS.length - 1].text, forceShow);
    } else {
      this.ui.setMentorMessage(`${scenario.briefing}`, forceShow);
    }
  }

  startSimulation(): void {
    if (this.installed.size === 0) return;
    const scenario = this.getCurrentScenario();
    if (this.getUsedBudget() > scenario.budget) return;

    this.scene.resetSimulationVisuals();
    this.sim.start(scenario, this.installed);
    this.ui.setSimulationMode(true, false);
    this.maybeTriggerConcept('half_life');
  }

  private stepSimulation(dt: number): void {
    if (!this.sim.isRunning()) return;
    const scenario = this.getCurrentScenario();
    const out = this.sim.step(dt);

    this.lastElapsedYears = out.elapsedYears;
    this.lastRadiationPct = out.radiationPct;
    this.lastIntegrity = out.barrierIntegrity;
    this.lastStressMPa = out.tectonicStressMPa;

    if (out.justTriggeredWater) this.audio.play('water_flow', { volume: 0.65 });
    if (out.justTriggeredSeismic) this.audio.play('seismic_rumble', { volume: 0.78 });

    this.scene.applySimulationVisuals({
      radiationPct: out.radiationPct,
      groundwaterActive: out.groundwaterActive,
      seismicPulse: out.seismicPulse,
      hasBentonite: this.installed.has('bentonite'),
      breached: Boolean(out.result && !out.result.certified),
    });

    this.ui.updateTelemetry({
      elapsedYears: out.elapsedYears,
      progress: out.progress,
      radiationPct: out.radiationPct,
      barrierIntegrity: out.barrierIntegrity,
      tectonicStressMPa: out.tectonicStressMPa,
      stressLimitMPa: scenario.tectonicLimitMPa,
      phaseLabel: out.phaseLabel,
      phaseDesc: out.phaseDesc,
    });

    if (out.finished && out.result) {
      this.ui.setSimulationMode(false);
      if (out.result.certified) {
        this.audio.play('certify_chime');
        if (!this.save.certifiedSites.includes(scenario.id)) {
          this.save.certifiedSites.push(scenario.id);
          this.save.score += 1000 + out.result.finalIntegrity * 5;
          void saveState('dba_progress_v1', this.save);
        }
        this.ui.renderScenarioHeader(scenario, this.save.certifiedSites);
      } else {
        this.audio.play('fail_crack');
      }
      const hasNext = this.siteIndex < SCENARIOS.length - 1;
      this.ui.showResultModal(out.result, scenario, hasNext);
    }
  }

  private loop = (time: number): void => {
    requestAnimationFrame(this.loop);
    if (this.contextLost) return;

    this.timer.update(time);
    const dt = Math.min(0.05, this.timer.getDelta());

    if (!this.paused) {
      this.stepSimulation(dt);
      this.scene.update(dt);
    }

    this.syncWindowState();
    this.scene.render();
  };

  private syncWindowState(): void {
    if (!window.game) return;
    window.game.state.screen = this.screen;
    window.game.state.score = this.save.score;
    window.game.state.siteIndex = this.siteIndex;
    window.game.state.siteName = this.getCurrentScenario().name;
    window.game.state.simRunning = this.sim.isRunning();
    window.game.state.elapsedYears = this.lastElapsedYears;
    window.game.state.barrierIntegrity = this.lastIntegrity;
    window.game.state.radiationPct = Number(this.lastRadiationPct.toFixed(1));
    window.game.state.tectonicStressMPa = this.lastStressMPa;
    window.game.state.installedBarriers = Array.from(this.installed.keys());
    window.game.state.certifiedSites = [...this.save.certifiedSites];
    window.game.state.player = {
      x: Number(this.scene.camera.position.x.toFixed(2)),
      y: Number(this.scene.camera.position.y.toFixed(2)),
      z: Number(this.scene.camera.position.z.toFixed(2)),
    };
  }

  private registerWindowHandle(): void {
    window.game = {
      state: {
        screen: this.screen,
        score: 0,
        lives: 3,
        siteIndex: 0,
        siteName: SCENARIOS[0].name,
        simRunning: false,
        elapsedYears: 0,
        barrierIntegrity: 100,
        radiationPct: 100,
        tectonicStressMPa: 0,
        installedBarriers: [],
        certifiedSites: [],
        player: { x: 0, y: 5, z: 11 },
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        const stepDt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.stepSimulation(stepDt);
          this.scene.update(stepDt);
        }
        this.syncWindowState();
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      installBarrier: (id, grade) => {
        this.installOrToggleBarrier(id, grade ?? 'standard');
        this.syncWindowState();
      },
      startSimulation: () => {
        this.startSimulation();
        this.syncWindowState();
      },
      selectSite: (index) => {
        this.loadSite(index);
        this.syncWindowState();
      },
      setCameraPreset: (preset) => {
        this.scene.setCameraPreset(preset);
        this.ui.setCameraLabel(preset);
      },
    };
  }
}

const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
const app = new DeepBedrockArchitectApp(canvas);
void app.boot();
