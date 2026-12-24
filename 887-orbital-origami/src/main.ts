import * as THREE from 'three';
import { MISSIONS, ONBOARDING_SEQUENCE } from './concepts';
import { evaluateFairingFit, solveMiuraOri } from './origamiMath';
import { SceneManager } from './sceneManager';
import { GameAudio } from './audioManager';
import { UIManager } from './uiManager';
import type {
  FairingCheckResult,
  GamePhase,
  MissionId,
  OrigamiParams,
  OrigamiSolution,
} from './types';

class OrbitalOrigamiGame {
  private sceneMgr: SceneManager;
  private audio = new GameAudio();
  private ui: UIManager;

  private phase: GamePhase = 'title';
  private missionId: MissionId = 'telescope';
  private params: OrigamiParams;
  private solution: OrigamiSolution;
  private lastFairingResult: FairingCheckResult | null = null;

  private fairingTimer = 0;
  private launchTimer = 0;
  private orbitDeployProgress = 0;
  private packedCompressionPercent = 54;
  private holdingActuator = false;
  private score = 0;
  private lives = 3;
  private paused = false;
  private titleBreathTime = 0;
  private lastFoldSoundTime = 0;
  private lastActuatorSoundTime = 0;
  private timer = new THREE.Timer();

  constructor() {
    const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
    this.sceneMgr = new SceneManager(canvas);

    const m = MISSIONS[this.missionId];
    this.params = {
      cols: m.defaultCols,
      rows: m.defaultRows,
      alphaDeg: m.defaultAlphaDeg,
      kawasakiOffsetDeg: m.defaultKawasakiOffsetDeg,
      foldProgress: m.defaultFoldProgress,
      flippedCreases: new Set<string>(),
    };
    this.solution = solveMiuraOri(this.params, m);

    this.ui = new UIManager({
      onStart: () => this.startStudio(),
      onMissionChange: (id) => this.selectMission(id),
      onParamsChange: (p) => this.updateParams(p),
      onToggleCreaseFlip: (id) => this.toggleCreaseFlip(id),
      onResetCreases: () => this.resetCreases(),
      onToggleXray: () => this.toggleXray(),
      onToggleMute: () => this.toggleMute(),
      onStartFairingTest: () => this.startFairingTest(),
      onBackToStudio: () => this.returnToStudio(),
      onActuatorHoldChange: (holding) => {
        this.holdingActuator = holding;
      },
      onNextMission: () => this.nextMission(),
      onUiClick: () => {
        this.audio.unlockAndStartBgm();
        this.audio.play('ui_click', { volume: 0.45 });
      },
    });

    this.setupKeyboardAndResize();
    this.registerWindowHandle();
    void this.boot();
  }

  private async boot(): Promise<void> {
    await Promise.all([this.sceneMgr.initAssets(), this.audio.preload()]);
    this.ui.setMuteIcon(this.audio.isMuted());
    this.sceneMgr.updateOrigami(this.solution);
    this.sceneMgr.setPhaseVisuals('title');
    this.ui.setReady();
    requestAnimationFrame((t) => this.loop(t));
  }

  private setupKeyboardAndResize(): void {
    window.addEventListener('resize', () => this.sceneMgr.resize());

    window.addEventListener('keydown', (e) => {
      if (this.phase === 'orbit' && e.code === 'Space') {
        e.preventDefault();
        this.audio.unlockAndStartBgm();
        this.holdingActuator = true;
      } else if (this.phase === 'studio') {
        if (e.code === 'KeyX') {
          this.toggleXray();
        } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
          e.preventDefault();
          this.audio.unlockAndStartBgm();
          this.updateParams({ foldProgress: Math.min(1, this.params.foldProgress + 0.06) });
        } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
          e.preventDefault();
          this.audio.unlockAndStartBgm();
          this.updateParams({ foldProgress: Math.max(0, this.params.foldProgress - 0.06) });
        } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
          e.preventDefault();
          this.audio.unlockAndStartBgm();
          this.updateParams({
            kawasakiOffsetDeg: Math.min(12, this.params.kawasakiOffsetDeg + 1),
          });
        } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
          e.preventDefault();
          this.audio.unlockAndStartBgm();
          this.updateParams({
            kawasakiOffsetDeg: Math.max(-12, this.params.kawasakiOffsetDeg - 1),
          });
        }
      }
    });

    window.addEventListener('keyup', (e) => {
      if (e.code === 'Space') {
        this.holdingActuator = false;
      }
    });
  }

  private startStudio(): void {
    this.audio.unlockAndStartBgm();
    this.phase = 'studio';
    this.sceneMgr.setPhaseVisuals('studio');
    this.ui.setPhase('studio', this.missionId);
    this.recomputeOrigami(false);
    this.ui.openTutorialSequence(ONBOARDING_SEQUENCE, false);
    this.syncWindowState();
  }

  private selectMission(id: MissionId): void {
    this.missionId = id;
    const m = MISSIONS[id];
    this.params = {
      cols: m.defaultCols,
      rows: m.defaultRows,
      alphaDeg: m.defaultAlphaDeg,
      kawasakiOffsetDeg: m.defaultKawasakiOffsetDeg,
      foldProgress: m.defaultFoldProgress,
      flippedCreases: new Set<string>(),
    };
    this.phase = 'studio';
    this.sceneMgr.setPhaseVisuals('studio');
    this.ui.setPhase('studio', this.missionId);
    this.recomputeOrigami(false);

    if (id === 'sail') {
      this.ui.showConceptOnce('solar_sail');
    }
    this.syncWindowState();
  }

  private updateParams(partial: Partial<Omit<OrigamiParams, 'flippedCreases'>>): void {
    const prevFold = this.params.foldProgress;
    const prevCols = this.params.cols;
    const prevRows = this.params.rows;

    if (partial.cols !== undefined) this.params.cols = partial.cols;
    if (partial.rows !== undefined) this.params.rows = partial.rows;
    if (partial.alphaDeg !== undefined) this.params.alphaDeg = partial.alphaDeg;
    if (partial.kawasakiOffsetDeg !== undefined) {
      this.params.kawasakiOffsetDeg = partial.kawasakiOffsetDeg;
    }
    if (partial.foldProgress !== undefined) this.params.foldProgress = partial.foldProgress;

    if (this.params.cols !== prevCols || this.params.rows !== prevRows) {
      this.params.flippedCreases.clear();
    }

    const foldDelta = Math.abs(this.params.foldProgress - prevFold);
    this.recomputeOrigami(foldDelta > 0.02);
  }

  private toggleCreaseFlip(creaseId: string): void {
    if (this.params.flippedCreases.has(creaseId)) {
      this.params.flippedCreases.delete(creaseId);
    } else {
      this.params.flippedCreases.add(creaseId);
    }
    this.recomputeOrigami(true);
    if (!this.solution.maekawaValid) {
      this.audio.play('stress_hum', { volume: 0.55 });
    }
  }

  private resetCreases(): void {
    this.params.flippedCreases.clear();
    this.params.kawasakiOffsetDeg = 0;
    this.recomputeOrigami(true);
  }

  private toggleXray(): void {
    const next = !this.sceneMgr.origami.getXrayMode();
    this.sceneMgr.origami.setXrayMode(next);
    this.ui.setXrayButton(next);
    if (next) {
      this.ui.showConceptOnce('xray_stress');
    }
    this.syncWindowState();
  }

  private toggleMute(): void {
    const muted = this.audio.toggleMute();
    this.ui.setMuteIcon(muted);
  }

  private recomputeOrigami(playSfx: boolean): void {
    const m = MISSIONS[this.missionId];
    this.solution = solveMiuraOri(this.params, m);
    this.sceneMgr.updateOrigami(this.solution);
    this.ui.syncControls(this.params, this.solution, this.missionId);

    if (playSfx) {
      const now = performance.now();
      if (now - this.lastFoldSoundTime > 120) {
        this.lastFoldSoundTime = now;
        if (this.solution.maxStress > 0.55) {
          this.audio.play('stress_hum', { volume: 0.45 });
        } else {
          this.audio.play('fold_click', {
            volume: 0.45,
            rate: 0.9 + this.params.foldProgress * 0.35,
          });
        }
      }
    }
    this.syncWindowState();
  }

  public startFairingTest(): void {
    if (this.phase !== 'studio' && this.phase !== 'fairing_test') return;
    this.ui.closeModal();
    this.phase = 'fairing_test';
    this.fairingTimer = 0;

    // Ensure X-Ray is off during fairing visual check unless stressed
    this.sceneMgr.setPhaseVisuals('fairing_test');
    this.ui.setPhase('fairing_test', this.missionId);

    const m = MISSIONS[this.missionId];
    this.lastFairingResult = evaluateFairingFit(this.solution, m);
    this.ui.updateFairingStatus('lowering', this.lastFairingResult, this.missionId);
    this.syncWindowState();
  }

  private returnToStudio(): void {
    this.phase = 'studio';
    this.holdingActuator = false;
    this.sceneMgr.setPhaseVisuals('studio');
    this.ui.setPhase('studio', this.missionId);
    this.recomputeOrigami(false);
    this.syncWindowState();
  }

  private nextMission(): void {
    const nextId: MissionId = this.missionId === 'telescope' ? 'sail' : 'telescope';
    this.selectMission(nextId);
  }

  private enterOrbit(): void {
    this.phase = 'orbit';
    this.orbitDeployProgress = 0;
    this.holdingActuator = false;
    this.sceneMgr.origami.setXrayMode(false);
    this.ui.setXrayButton(false);

    // Start packed in orbit, then unfurl to 0 foldProgress via single actuator pull!
    const m = MISSIONS[this.missionId];
    const packedParams: OrigamiParams = {
      ...this.params,
      foldProgress: 0.96,
      kawasakiOffsetDeg: 0,
      flippedCreases: new Set(),
    };
    this.solution = solveMiuraOri(packedParams, m);
    this.sceneMgr.updateOrigami(this.solution);
    this.sceneMgr.setPhaseVisuals('orbit');
    this.ui.setPhase('orbit', this.missionId);
    this.ui.updateOrbitProgress(0);
    this.ui.showConceptOnce('single_dof');
    this.syncWindowState();
  }

  private stepSimulation(dt: number): void {
    if (this.paused) return;

    // Poll hardware gamepad if connected
    this.pollGamepad();

    if (this.phase === 'title') {
      this.titleBreathTime += dt;
      const m = MISSIONS[this.missionId];
      const breatheFold = 0.38 + 0.34 * Math.sin(this.titleBreathTime * 0.9);
      const previewSol = solveMiuraOri(
        {
          cols: 4,
          rows: 4,
          alphaDeg: 68,
          kawasakiOffsetDeg: 0,
          foldProgress: breatheFold,
          flippedCreases: new Set(),
        },
        m
      );
      this.sceneMgr.updateOrigami(previewSol);
    } else if (this.phase === 'fairing_test' && this.lastFairingResult) {
      const prevT = this.fairingTimer;
      this.fairingTimer += dt;
      const dropDuration = 1.45;
      const dropT = Math.min(1, this.fairingTimer / dropDuration);
      this.sceneMgr.setFairingDropProgress(dropT);

      if (prevT < dropDuration && this.fairingTimer >= dropDuration) {
        if (this.lastFairingResult.passed) {
          this.sceneMgr.setFairingFeedback('pass');
          this.ui.updateFairingStatus('pass', this.lastFairingResult, this.missionId);
          this.audio.play('fairing_lock', { volume: 0.75 });
        } else {
          this.sceneMgr.setFairingFeedback('crunch');
          this.sceneMgr.triggerCrunchShake();
          this.ui.updateFairingStatus('crunch', this.lastFairingResult, this.missionId);
          this.audio.play('fairing_crunch', { volume: 0.85 });
          this.ui.showConceptOnce('fairing_envelope');
        }
      }

      // If passed, transition to rocket launch after 1.1s lock confirmation
      if (this.lastFairingResult.passed && this.fairingTimer >= dropDuration + 1.1) {
        this.phase = 'launching';
        this.launchTimer = 0;
        this.sceneMgr.setPhaseVisuals('launching');
        this.sceneMgr.setFairingFeedback('pass');
        this.ui.updateFairingStatus('launching', this.lastFairingResult, this.missionId);
        this.audio.play('rocket_launch', { volume: 0.8 });
        this.syncWindowState();
      }
    } else if (this.phase === 'launching') {
      this.launchTimer += dt;
      const launchDuration = 2.0;
      const t = Math.min(1, this.launchTimer / launchDuration);
      this.sceneMgr.setLaunchProgress(t);
      if (this.launchTimer >= launchDuration) {
        this.enterOrbit();
      }
    } else if (this.phase === 'orbit') {
      if (this.holdingActuator && this.orbitDeployProgress < 1) {
        this.advanceActuator(dt * 0.34);
      }
    }
  }

  public advanceActuator(delta: number): void {
    if (this.phase !== 'orbit') return;
    this.orbitDeployProgress = Math.max(0, Math.min(1, this.orbitDeployProgress + delta));
    const m = MISSIONS[this.missionId];
    const currentFold = (1 - this.orbitDeployProgress) * 0.96;
    const sol = solveMiuraOri(
      {
        ...this.params,
        foldProgress: currentFold,
        kawasakiOffsetDeg: 0,
        flippedCreases: new Set(),
      },
      m
    );
    this.solution = sol;
    this.sceneMgr.updateOrigami(sol);
    this.ui.updateOrbitProgress(this.orbitDeployProgress);

    const now = performance.now();
    if (now - this.lastActuatorSoundTime > 380 && this.orbitDeployProgress < 1) {
      this.lastActuatorSoundTime = now;
      this.audio.play('actuator_whir', {
        volume: 0.45,
        rate: 0.88 + this.orbitDeployProgress * 0.35,
      });
    }

    if (this.orbitDeployProgress >= 1) {
      this.phase = 'mission_complete';
      this.holdingActuator = false;
      const bonus = this.missionId === 'sail' ? 1500 : 1000;
      const efficiencyBonus = Math.round(this.packedCompressionPercent * 5);
      this.score += bonus + efficiencyBonus;
      this.audio.play('deploy_success', { volume: 0.85 });
      this.ui.showOrbitComplete(this.missionId, this.score, this.packedCompressionPercent);
    }
    this.syncWindowState();
  }

  private pollGamepad(): void {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const pad of pads) {
      if (!pad) continue;
      if (this.phase === 'orbit') {
        const aPressed = pad.buttons[0]?.pressed || pad.buttons[7]?.pressed;
        if (aPressed) this.holdingActuator = true;
      }
    }
  }

  private loop(time: number): void {
    this.timer.update(time);
    const dt = Math.min(0.05, this.timer.getDelta());
    this.stepSimulation(dt);
    this.sceneMgr.tick(dt, this.phase);
    requestAnimationFrame((t) => this.loop(t));
  }

  private registerWindowHandle(): void {
    window.game = {
      state: {
        screen: 'title',
        phase: this.phase,
        mission: this.missionId,
        score: this.score,
        lives: this.lives,
        player: {
          foldProgress: this.params.foldProgress,
          alphaDeg: this.params.alphaDeg,
          kawasakiOffsetDeg: this.params.kawasakiOffsetDeg,
          cols: this.params.cols,
          rows: this.params.rows,
          xrayMode: false,
          kawasakiValid: this.solution.kawasakiValid,
          packedDiameterM: this.solution.packedDiameterM,
          orbitDeployProgress: this.orbitDeployProgress,
        },
      },
      sim: (seconds: number) => {
        const step = 1 / 60;
        let rem = Math.max(0, seconds);
        while (rem > 1e-6) {
          const dt = Math.min(step, rem);
          this.stepSimulation(dt);
          rem -= dt;
        }
        this.syncWindowState();
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      setParams: (partial) => this.updateParams(partial),
      startFairingTest: () => this.startFairingTest(),
      setMission: (id) => this.selectMission(id),
      pullActuator: (delta) => this.advanceActuator(delta),
    };
  }

  private syncWindowState(): void {
    if (!window.game) return;
    window.game.state.screen = this.phase === 'title' ? 'title' : 'playing';
    window.game.state.phase = this.phase;
    window.game.state.mission = this.missionId;
    window.game.state.score = this.score;
    window.game.state.lives = this.lives;
    window.game.state.player = {
      foldProgress: this.params.foldProgress,
      alphaDeg: this.params.alphaDeg,
      kawasakiOffsetDeg: this.params.kawasakiOffsetDeg,
      cols: this.params.cols,
      rows: this.params.rows,
      xrayMode: this.sceneMgr.origami?.getXrayMode() ?? false,
      kawasakiValid: this.solution.kawasakiValid,
      packedDiameterM: Number(this.solution.packedDiameterM.toFixed(2)),
      orbitDeployProgress: Number(this.orbitDeployProgress.toFixed(2)),
    };
  }
}

new OrbitalOrigamiGame();
