import Phaser from 'phaser';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import {
  ActiveTestResult,
  GameHandle,
  LabState,
  MaterialId,
  PropertyKey
} from './types';
import {
  CONCEPTS,
  getMaterialById,
  MISSIONS,
  TUTORIAL_STEPS
} from './data/labData';
import { LabScene } from './scenes/LabScene';
import { LabAudio } from './systems/audio';
import { LabUI } from './ui/LabUI';

interface SavedProgress {
  bestScore: number;
  seenConcepts: string[];
}

class LabController {
  public state: LabState;
  private scene: LabScene;
  private ui: LabUI;
  private audio: LabAudio;
  private paused = false;
  private sceneReady = false;
  private bestScore = 0;
  private flareTriggeredThisRun = false;
  private shatterCheckedThisRun = false;
  private lastGamepadVent = false;

  constructor(scene: LabScene) {
    this.scene = scene;
    this.audio = new LabAudio();

    const firstMission = MISSIONS[0];
    this.state = {
      screen: 'title',
      missionIndex: 0,
      credits: firstMission.budget,
      score: 0,
      lives: 3,
      ownedMaterials: [],
      selectedMaterial: null,
      sliders: { tensile: 50, toughness: 50, density: 50, thermal: 50 },
      testPhase: 'idle',
      testProgress: 0,
      chamberTempC: 22,
      flareActive: false,
      flareVented: false,
      flareTimer: 0,
      balanceAngleDeg: 0,
      completedMissions: 0,
      seenConcepts: [],
      tutorialDone: false,
      player: {
        selectedMaterial: null,
        credits: firstMission.budget,
        mission: 1
      }
    };

    this.ui = new LabUI({
      onStartLab: () => this.startLab(),
      onSelectOrBuyMaterial: (id) => this.selectOrBuyMaterial(id),
      onSliderChange: (prop, val) => this.setSlider(prop, val),
      onRunStressTest: () => this.runStressTest(),
      onCryoVent: () => this.triggerCryoVent(),
      onToggleMute: () => {
        const muted = this.audio.toggleMute();
        this.ui.setMutedLabel(muted);
      },
      onResetMissionCredits: () => this.resetCurrentMissionCredits(),
      onNextMission: () => this.advanceMission(),
      onRestartCampaign: () => this.restartCampaign()
    });

    this.ui.setMutedLabel(this.audio.isMuted());
    this.bindKeyboard();
    this.hydrateSave();

    this.scene.setOnReady(() => {
      this.sceneReady = true;
      this.scene.syncState(this.state);
    });
  }

  private async hydrateSave(): Promise<void> {
    const saved = await loadState<SavedProgress>('super_material_lab_v1', {
      bestScore: 0,
      seenConcepts: []
    });
    this.bestScore = saved.bestScore || 0;
  }

  private persistSave(): void {
    if (this.state.score > this.bestScore) {
      this.bestScore = this.state.score;
    }
    void saveState<SavedProgress>('super_material_lab_v1', {
      bestScore: this.bestScore,
      seenConcepts: this.state.seenConcepts
    });
  }

  private bindKeyboard(): void {
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        if (this.state.screen === 'title') {
          e.preventDefault();
          this.startLab();
          return;
        }
        if (this.ui.isModalOpen()) {
          e.preventDefault();
          this.ui.triggerPrimaryModalAction();
          return;
        }
        if (this.state.flareActive) {
          e.preventDefault();
          this.triggerCryoVent();
          return;
        }
      }
      if (e.code === 'KeyM' && !e.repeat) {
        const muted = this.audio.toggleMute();
        this.ui.setMutedLabel(muted);
      }
    });
  }

  public startLab(): void {
    void this.audio.unlockAndStartBgm();
    this.audio.playClick();
    if (this.state.screen !== 'title') return;

    this.state.screen = 'playing';
    this.syncAll();

    if (!this.state.tutorialDone) {
      this.showTutorialStep(0);
    }
  }

  private tutorialStepIdx = 0;

  public skipTutorial(): void {
    this.state.tutorialDone = true;
    this.ui.setTutorialBanner(null, '', () => {}, () => {});
  }

  private showTutorialStep(stepIdx: number): void {
    this.tutorialStepIdx = stepIdx;
    const step = TUTORIAL_STEPS[stepIdx];
    if (!step) {
      this.skipTutorial();
      return;
    }
    const isLast = stepIdx === TUTORIAL_STEPS.length - 1;
    const compactMessages = [
      `<strong>Step 1/3:</strong> Spend Research Credits in the <strong>Material Vault</strong> below—click <strong>Aerogel (45 CR)</strong> to mount it on the 2D balance scale!`,
      `<strong>Step 2/3:</strong> Adjust the <strong>4 Property Sliders</strong> to match the green <strong>Mission Spec Sheet</strong> targets and balance the fulcrum!`,
      `<strong>Step 3/3:</strong> Click <strong>RUN STRESS TEST</strong>! When a sudden <strong>Thermal Flare Surge</strong> erupts, tap <strong>CRYO-VENT (SPACE)</strong> before the flower overheats!`
    ];
    this.ui.setTutorialBanner(
      compactMessages[stepIdx] || step.body,
      isLast ? 'Got It!' : 'Next →',
      () => {
        this.audio.playClick();
        if (isLast) {
          this.skipTutorial();
        } else {
          this.showTutorialStep(stepIdx + 1);
        }
      },
      () => {
        this.audio.playClick();
        this.skipTutorial();
      }
    );
  }

  private maybeShowConcept(conceptId: string | undefined): void {
    if (!conceptId) return;
    if (this.state.seenConcepts.includes(conceptId)) return;
    const def = CONCEPTS[conceptId];
    if (!def) return;
    this.state.seenConcepts.push(conceptId);
    this.ui.showConceptPopup(def, () => {
      this.audio.playClick();
    });
  }

  public selectOrBuyMaterial(id: MaterialId): boolean {
    if (this.state.testPhase === 'testing' || this.state.testPhase === 'flare') {
      return false;
    }
    const mat = getMaterialById(id);
    if (!mat) return false;

    const alreadyOwned = this.state.ownedMaterials.includes(id);
    if (!alreadyOwned) {
      if (this.state.credits < mat.cost) {
        this.audio.playClick();
        return false;
      }
      this.state.credits -= mat.cost;
      this.state.ownedMaterials.push(id);
      this.audio.playBuy();
    } else {
      this.audio.playClink();
    }

    this.state.selectedMaterial = id;
    this.state.sliders = { ...mat.base };
    this.state.testPhase = 'idle';
    this.state.chamberTempC = 22;
    this.recomputeBalanceAngle();
    this.syncAll();

    // Auto-advance interactive tutorial from Step 1 -> Step 2 when first material is mounted!
    if (!this.state.tutorialDone && this.tutorialStepIdx === 0) {
      this.showTutorialStep(1);
    } else if (this.state.tutorialDone && mat.conceptId) {
      this.maybeShowConcept(mat.conceptId);
    }
    return true;
  }

  public setSlider(prop: PropertyKey, value: number): void {
    if (!this.state.selectedMaterial) return;
    if (this.state.testPhase === 'testing' || this.state.testPhase === 'flare') return;
    const mat = getMaterialById(this.state.selectedMaterial);
    if (!mat) return;

    const clamped = Math.max(mat.min[prop], Math.min(mat.max[prop], value));
    this.state.sliders[prop] = clamped;
    this.state.testPhase = 'idle';
    this.audio.playSlider();
    this.recomputeBalanceAngle();
    this.syncAll();
  }

  private recomputeBalanceAngle(): void {
    if (!this.state.selectedMaterial) {
      this.state.balanceAngleDeg = 0;
      return;
    }
    const mission = MISSIONS[this.state.missionIndex] || MISSIONS[0];
    // Balance scale angle reflects how close the specimen's tuned properties are to mission equilibrium
    let deficit = 0;
    for (const rule of mission.specs) {
      const val = this.state.sliders[rule.prop];
      if (rule.op === 'gte' && val < rule.target) {
        deficit += (rule.target - val) * 0.42;
      } else if (rule.op === 'lte' && val > rule.target) {
        deficit -= (val - rule.target) * 0.55;
      }
    }
    // Slight density bias so ultra-light aerogel lifts gently unless tuned
    if (deficit === 0) {
      this.state.balanceAngleDeg = 0;
    } else {
      this.state.balanceAngleDeg = Phaser.Math.Clamp(deficit, -17, 17);
    }
  }

  public runStressTest(): void {
    if (!this.state.selectedMaterial) return;
    if (this.state.testPhase === 'testing' || this.state.testPhase === 'flare') return;

    this.audio.playClink();
    this.state.testPhase = 'testing';
    this.state.testProgress = 0;
    this.state.chamberTempC = 28;
    this.state.flareActive = false;
    this.state.flareVented = false;
    this.state.flareTimer = 0;
    this.flareTriggeredThisRun = false;
    this.shatterCheckedThisRun = false;
    this.syncAll();
  }

  public triggerCryoVent(): void {
    if (!this.state.flareActive) return;
    this.state.flareActive = false;
    this.state.flareVented = true;
    this.state.testPhase = 'testing';
    this.state.chamberTempC = Math.max(32, this.state.chamberTempC - 68);
    this.audio.playVent();
    if (this.sceneReady) {
      this.scene.triggerCryoVentFX();
    }
    this.syncAll();
  }

  private resetCurrentMissionCredits(): void {
    const mission = MISSIONS[this.state.missionIndex] || MISSIONS[0];
    this.state.credits = mission.budget;
    this.state.ownedMaterials = [];
    this.state.selectedMaterial = null;
    this.state.testPhase = 'idle';
    this.state.chamberTempC = 22;
    this.state.balanceAngleDeg = 0;
    this.audio.playClick();
    this.syncAll();
  }

  private advanceMission(): void {
    if (this.state.missionIndex + 1 < MISSIONS.length) {
      this.state.missionIndex += 1;
      const nextM = MISSIONS[this.state.missionIndex];
      this.state.credits = nextM.budget;
      this.state.ownedMaterials = [];
      this.state.selectedMaterial = null;
      this.state.testPhase = 'idle';
      this.state.chamberTempC = 22;
      this.state.balanceAngleDeg = 0;
      this.audio.playClick();
      this.syncAll();

      if (nextM.introConceptId) {
        this.maybeShowConcept(nextM.introConceptId);
      }
    }
  }

  private restartCampaign(): void {
    const first = MISSIONS[0];
    this.state.screen = 'playing';
    this.state.missionIndex = 0;
    this.state.credits = first.budget;
    this.state.score = 0;
    this.state.lives = 3;
    this.state.ownedMaterials = [];
    this.state.selectedMaterial = null;
    this.state.testPhase = 'idle';
    this.state.testProgress = 0;
    this.state.chamberTempC = 22;
    this.state.flareActive = false;
    this.state.flareVented = false;
    this.state.balanceAngleDeg = 0;
    this.state.completedMissions = 0;
    this.audio.playClick();
    this.syncAll();
  }

  public step(dt: number): void {
    if (this.paused) return;

    this.pollGamepad();

    // Pause active stress-test timer while a modal explanation is open so K-12 learners can read calmly!
    if (this.ui.isModalOpen()) {
      return;
    }

    if (this.state.testPhase === 'testing' || this.state.testPhase === 'flare') {
      const mission = MISSIONS[this.state.missionIndex] || MISSIONS[0];
      const mat = getMaterialById(this.state.selectedMaterial);
      const testDuration = 4.6;

      this.state.testProgress = Math.min(1, this.state.testProgress + dt / testDuration);

      // 1. Check Brittle Impact Shatter early in test (~30% progress)
      if (!this.shatterCheckedThisRun && this.state.testProgress >= 0.3) {
        this.shatterCheckedThisRun = true;
        if (mat?.brittle && mission.impactHazard >= 50) {
          this.finishTest({
            passed: false,
            failureType: 'shatter',
            reasonTitle: 'Brittle Fracture — Specimen Shattered!',
            reasonBody: `${mat.name} cracked apart under the mission's sudden impact load!`,
            scienceNote:
              'Key Lesson: Diamond is ultra-hard and stiff, but has very low Toughness. For high-impact missions, choose a tough material like Spider Silk, Carbon Fiber, or Graphene that absorbs energy without shattering!',
            pointsEarned: 0
          });
          return;
        }
      }

      // 2. Trigger Sudden Blowtorch Thermal Flare Surge at ~42% progress!
      if (!this.flareTriggeredThisRun && this.state.testProgress >= 0.42) {
        this.flareTriggeredThisRun = true;
        this.state.flareActive = true;
        this.state.testPhase = 'flare';
        this.state.flareTimer = 0;
        this.audio.playFlare();
        this.syncAll();
        // First-time concept popup explains thermal flare surges (timer pauses while reading!)
        this.maybeShowConcept('thermal_flare');
        return;
      }

      // 3. Temperature physics
      const insulationFactor = Math.max(0.12, 1.08 - this.state.sliders.thermal / 100);
      if (this.state.flareActive) {
        this.state.flareTimer += dt;
        const heatRate = (42 + mission.heatIntensity * 0.65) * insulationFactor;
        this.state.chamberTempC += heatRate * dt;

        // If player doesn't vent in time and payload overheats past 195°C -> fail!
        if (this.state.chamberTempC >= 195) {
          this.finishTest({
            passed: false,
            failureType: 'overheat',
            reasonTitle: `${mission.payloadName} Overheated!`,
            reasonBody:
              'The blowtorch Thermal Flare Surge pushed chamber heat past 195°C before Cryo-Venting!',
            scienceNote:
              'Tip: Higher Thermal Insulation slows down heat transfer, giving you more time—and tapping CRYO-VENT (or SPACE) as soon as the flare erupts cools the chamber immediately!',
            pointsEarned: 0
          });
          return;
        }
      } else {
        const steadyRate = (14 + mission.heatIntensity * 0.25) * insulationFactor;
        const targetTemp = 26 + steadyRate * 1.6;
        this.state.chamberTempC += (targetTemp - this.state.chamberTempC) * Math.min(1, dt * 2.2);
      }

      // 4. Complete test at 100% progress
      if (this.state.testProgress >= 1) {
        const failedSpecs = mission.specs.filter((rule) => {
          const v = Math.round(this.state.sliders[rule.prop]);
          return rule.op === 'gte' ? v < rule.target : v > rule.target;
        });

        if (failedSpecs.length > 0) {
          const missedText = failedSpecs.map((s) => s.label).join(', ');
          this.finishTest({
            passed: false,
            failureType: 'spec_fail',
            reasonTitle: 'Mission Spec Threshold Not Met',
            reasonBody: `Your sample survived the test rig, but missed: ${missedText}.`,
            scienceNote: `Hint: ${mission.recommendedHint}`,
            pointsEarned: 0
          });
          return;
        }

        // PASSED!
        const flareBonus = this.state.flareVented ? 75 : 25;
        const creditBonus = this.state.credits;
        const earned = 200 + flareBonus + creditBonus;
        this.finishTest({
          passed: true,
          reasonTitle: `${mission.title} Certified!`,
          reasonBody: `${mat?.name ?? 'Your material'} achieved balance equilibrium and passed all engineering stress specs!`,
          scienceNote: mission.successFact,
          pointsEarned: earned
        });
        return;
      }

      this.syncAll();
    }
  }

  private finishTest(result: ActiveTestResult): void {
    this.state.flareActive = false;
    this.state.testPhase = result.passed ? 'passed' : 'failed';

    if (result.passed) {
      this.state.score += result.pointsEarned;
      this.state.completedMissions = Math.max(
        this.state.completedMissions,
        this.state.missionIndex + 1
      );
      this.audio.playSuccess();
      if (this.sceneReady) {
        this.scene.triggerSuccessGlowFX();
      }
      this.persistSave();
    } else {
      this.audio.playShatter();
      if (result.failureType === 'shatter' && this.sceneReady) {
        this.scene.triggerShatterFX();
      }
    }

    const isFinalMission = this.state.missionIndex >= MISSIONS.length - 1;
    const lowCredits = this.state.credits < 45 && this.state.ownedMaterials.length < 3;

    this.syncAll();
    this.ui.showTestResultModal(result, isFinalMission, lowCredits, () => {
      this.state.testPhase = 'idle';
      this.state.chamberTempC = 22;
      this.syncAll();
    });
  }

  private pollGamepad(): void {
    if (typeof navigator === 'undefined' || !navigator.getGamepads) return;
    const pads = navigator.getGamepads();
    const pad = pads && pads[0];
    if (!pad) return;
    const aPressed = Boolean(pad.buttons[0]?.pressed);
    if (aPressed && !this.lastGamepadVent) {
      if (this.state.screen === 'title') {
        this.startLab();
      } else if (this.ui.isModalOpen()) {
        this.ui.triggerPrimaryModalAction();
      } else if (this.state.flareActive) {
        this.triggerCryoVent();
      }
    }
    this.lastGamepadVent = aPressed;
  }

  public syncAll(): void {
    this.state.player = {
      selectedMaterial: this.state.selectedMaterial,
      credits: this.state.credits,
      mission: this.state.missionIndex + 1
    };
    this.ui.render(this.state);
    if (this.sceneReady) {
      this.scene.syncState(this.state);
    }
  }

  public pause(): void {
    this.paused = true;
  }

  public resume(): void {
    this.paused = false;
  }

  public sim(seconds: number): void {
    const dt = 1 / 60;
    const steps = Math.max(1, Math.round(seconds / dt));
    for (let i = 0; i < steps; i++) {
      this.step(dt);
      if (this.sceneReady) {
        this.scene.stepVisuals(dt);
      }
    }
  }
}

async function boot(): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const labScene = new LabScene();
  const controller = new LabController(labScene);

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#07121e',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR'
    },
    scene: [labScene]
  });

  // Handle WebGL context loss gracefully
  game.events.once('ready', () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        controller.pause();
      });
      canvas.addEventListener('webglcontextrestored', () => {
        controller.resume();
      });
    }
  });

  // Drive simulation loop synced to Phaser's step
  game.events.on('step', (_time: number, delta: number) => {
    controller.step(Math.min(delta / 1000, 0.05));
  });

  const handle: GameHandle = {
    state: controller.state,
    sim: (seconds: number) => controller.sim(seconds),
    pause: () => controller.pause(),
    resume: () => controller.resume(),
    startLab: () => controller.startLab(),
    selectOrBuyMaterial: (id: MaterialId) => controller.selectOrBuyMaterial(id),
    setSlider: (prop: PropertyKey, value: number) => controller.setSlider(prop, value),
    runStressTest: () => controller.runStressTest(),
    triggerCryoVent: () => controller.triggerCryoVent(),
    skipTutorial: () => controller.skipTutorial()
  };

  window.game = handle;
}

void boot();
