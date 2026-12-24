import Phaser from 'phaser';
import { MISSIONS } from './data/missions';
import { LabAudio } from './audio';
import { bindLabAutoSave, DEFAULT_SAVE, loadLabSave, persistLabSave } from './storage';
import { LabScene } from './scenes/LabScene';
import { LabUI } from './ui/LabUI';
import type { BioId, GameScreen, LabPhase, SaveData } from './types';

class BiomimicryLabApp {
  private save: SaveData = structuredClone(DEFAULT_SAVE);
  private audio = new LabAudio(false);
  private scene = new LabScene();
  private ui: LabUI;
  private game?: Phaser.Game;

  private screen: GameScreen = 'title';
  private phase: LabPhase = 'title';
  private missionIndex = 0;
  private param1 = MISSIONS[0].param1.initial;
  private param2 = MISSIONS[0].param2.initial;
  private paused = false;
  private matchTransitionTimer: number | null = null;
  private unsubAutoSave?: () => void;

  constructor() {
    this.ui = new LabUI({
      onEnterLab: () => this.enterLab(),
      onSelectBio: (bioId) => this.handleBioSelection(bioId),
      onParamsChange: (p1, p2) => this.handleParamsChange(p1, p2),
      onRunPatentTest: () => this.runPatentTest(),
      onNextMission: () => this.goToNextMission(),
      onReplayMission: (idx) => this.startMission(idx),
      onToggleMute: () => this.toggleMute(),
      onDismissConcept: (id) => this.markConceptSeen(id),
      onUiClick: () => this.audio.playClick(),
    });
    this.ui.setReady(false);
  }

  async boot(): Promise<void> {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed if fonts API is unavailable
    }

    this.save = await loadLabSave();
    this.audio.setMuted(this.save.muted);
    this.ui.updateMuteIcon(this.save.muted);
    this.unsubAutoSave = bindLabAutoSave(() => this.save);

    const container = document.getElementById('game-container') as HTMLElement;
    this.scene.setOnReady(() => {
      this.ui.setReady(true);
      this.syncAll();
    });

    this.game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: container,
      width: window.innerWidth || 1280,
      height: window.innerHeight || 720,
      backgroundColor: '#0b2447',
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.NO_CENTER,
      },
      render: {
        antialias: true,
        mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      },
      scene: [this.scene],
    });

    // Guard against WebGL context loss
    const canvas = this.game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
      });
    }

    this.bindKeyboard();
    this.exposeWindowHandle();
  }

  private bindKeyboard(): void {
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this.ui.closeModals();
        return;
      }
      if ((e.key === 'Enter' || e.key === ' ') && this.phase === 'title') {
        e.preventDefault();
        this.enterLab();
        return;
      }
      if (e.key.toLowerCase() === 'm') {
        this.toggleMute();
        return;
      }

      // Keyboard accessibility for Match Studio (1-4 or Arrow keys / Space)
      if (this.phase === 'match') {
        const order: BioId[] = ['kingfisher', 'shark', 'termite', 'lotus'];
        if (e.key === '1') this.handleBioSelection(order[0]);
        else if (e.key === '2') this.handleBioSelection(order[1]);
        else if (e.key === '3') this.handleBioSelection(order[2]);
        else if (e.key === '4') this.handleBioSelection(order[3]);
        else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
          this.handleBioSelection(MISSIONS[this.missionIndex].correctBio);
        }
      } else if (this.phase === 'tunnel' || this.phase === 'victory') {
        const m = MISSIONS[this.missionIndex];
        if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
          this.handleParamsChange(this.param1 + m.param1.step, this.param2);
        } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
          this.handleParamsChange(this.param1 - m.param1.step, this.param2);
        } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
          this.handleParamsChange(this.param1, this.param2 + m.param2.step);
        } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
          this.handleParamsChange(this.param1, this.param2 - m.param2.step);
        } else if (e.key === 'Enter' || e.key === ' ') {
          this.runPatentTest();
        }
      }
    });
  }

  private enterLab(): void {
    void this.audio.unlockAndStart();
    this.audio.playClick();

    // Start at the first un-earned mission, or mission 0 if all complete
    const nextIdx = MISSIONS.findIndex((m) => !this.save.earnedBadges.includes(m.id));
    this.startMission(nextIdx >= 0 ? nextIdx : 0);
  }

  startMission(index: number): void {
    if (this.matchTransitionTimer !== null) {
      window.clearTimeout(this.matchTransitionTimer);
      this.matchTransitionTimer = null;
    }

    const clamped = Math.max(0, Math.min(MISSIONS.length - 1, index));
    this.missionIndex = clamped;
    const mission = MISSIONS[clamped];

    if (!this.save.unlockedMissions.includes(clamped)) {
      this.save.unlockedMissions.push(clamped);
      this.save.unlockedMissions.sort((a, b) => a - b);
    }

    this.screen = 'playing';
    this.phase = 'match';
    this.param1 = mission.param1.initial;
    this.param2 = mission.param2.initial;
    this.ui.closeModals();
    this.syncAll();
  }

  handleBioSelection(bioId: BioId): void {
    if (this.phase !== 'match') return;
    void this.audio.unlockAndStart();
    const mission = MISSIONS[this.missionIndex];

    if (bioId === mission.correctBio) {
      this.audio.playMatchOk();
      this.ui.showMatchResult(bioId, true, mission.matchSuccessMsg);
      if (this.matchTransitionTimer !== null) {
        window.clearTimeout(this.matchTransitionTimer);
      }
      this.matchTransitionTimer = window.setTimeout(() => {
        this.matchTransitionTimer = null;
        this.enterTunnelPhase();
      }, 950);
    } else {
      this.audio.playMatchErr();
      const hint = mission.wrongHints[bioId] || 'Try another biological inspiration!';
      this.ui.showMatchResult(bioId, false, hint);
    }
  }

  private enterTunnelPhase(): void {
    const mission = MISSIONS[this.missionIndex];
    this.phase = 'tunnel';
    this.param1 = mission.param1.initial;
    this.param2 = mission.param2.initial;
    this.audio.playWhoosh();
    this.syncAll();

    if (!this.save.seenConcepts.includes(mission.tunnelConceptId)) {
      this.audio.playPopup();
      this.ui.showConceptCard(mission.tunnelConceptId);
    }
  }

  handleParamsChange(p1: number, p2: number): void {
    if (this.phase !== 'tunnel' && this.phase !== 'victory') return;
    const mission = MISSIONS[this.missionIndex];
    this.param1 = Math.max(mission.param1.min, Math.min(mission.param1.max, p1));
    this.param2 = Math.max(mission.param2.min, Math.min(mission.param2.max, p2));
    this.audio.playTick();
    this.syncTunnelOnly();
  }

  runPatentTest(): boolean {
    if (this.phase !== 'tunnel' && this.phase !== 'victory') return false;
    void this.audio.unlockAndStart();
    const mission = MISSIONS[this.missionIndex];
    const res = mission.evaluate(this.param1, this.param2);

    if (!res.allInTarget) {
      this.audio.playMatchErr();
      this.syncTunnelOnly();
      return false;
    }

    // Patent earned!
    this.phase = 'victory';
    if (!this.save.earnedBadges.includes(mission.id)) {
      this.save.earnedBadges.push(mission.id);
    }
    if (mission.index + 1 < MISSIONS.length && !this.save.unlockedMissions.includes(mission.index + 1)) {
      this.save.unlockedMissions.push(mission.index + 1);
    }
    if (mission.index === 0) {
      this.save.tutorialDone = true;
    }

    void persistLabSave(this.save);
    this.audio.playFanfare();
    this.scene.triggerCelebrationBurst();
    this.syncAll();

    const allComplete = this.save.earnedBadges.length >= MISSIONS.length;
    this.ui.showPatentAwarded(mission, allComplete);
    return true;
  }

  private goToNextMission(): void {
    this.audio.playClick();
    if (this.missionIndex + 1 < MISSIONS.length) {
      this.startMission(this.missionIndex + 1);
    } else {
      this.ui.openPatentCabinet();
    }
  }

  private markConceptSeen(conceptId: string): void {
    this.audio.playClick();
    if (!this.save.seenConcepts.includes(conceptId)) {
      this.save.seenConcepts.push(conceptId);
      void persistLabSave(this.save);
      this.ui.renderGlossary(this.save);
    }
  }

  private toggleMute(): void {
    const muted = this.audio.toggleMute();
    this.save.muted = muted;
    this.ui.updateMuteIcon(muted);
    void persistLabSave(this.save);
  }

  private syncAll(): void {
    const mission = MISSIONS[this.missionIndex];
    const res = mission.evaluate(this.param1, this.param2);

    this.ui.setPhase(this.phase, mission, this.save);
    if (this.phase === 'tunnel' || this.phase === 'victory') {
      this.ui.syncTunnelTelemetry(this.param1, this.param2, res, this.save);
    }

    this.scene.setSimulationState({
      phase: this.phase,
      missionIndex: this.missionIndex,
      missionId: mission.id,
      param1: this.param1,
      param2: this.param2,
      result: res,
    });
    this.updateWindowState(res.allInTarget);
  }

  private syncTunnelOnly(): void {
    const mission = MISSIONS[this.missionIndex];
    const res = mission.evaluate(this.param1, this.param2);

    this.ui.syncTunnelTelemetry(this.param1, this.param2, res, this.save);
    this.scene.setSimulationState({
      phase: this.phase,
      missionIndex: this.missionIndex,
      missionId: mission.id,
      param1: this.param1,
      param2: this.param2,
      result: res,
    });
    this.updateWindowState(res.allInTarget);
  }

  private updateWindowState(inTargetZone: boolean): void {
    if (!window.game) return;
    const mission = MISSIONS[this.missionIndex];
    window.game.state = {
      screen: this.screen,
      phase: this.phase,
      missionIndex: this.missionIndex,
      missionId: mission.id,
      score: this.save.earnedBadges.length * 250,
      lives: 3,
      earnedBadges: [...this.save.earnedBadges],
      inTargetZone,
      param1: this.param1,
      param2: this.param2,
      player: { x: Math.round(this.param1 * 10), y: Math.round(this.param2 * 10) },
    };
  }

  private exposeWindowHandle(): void {
    const mission = MISSIONS[this.missionIndex];
    window.game = {
      state: {
        screen: this.screen,
        phase: this.phase,
        missionIndex: this.missionIndex,
        missionId: mission.id,
        score: this.save.earnedBadges.length * 250,
        lives: 3,
        earnedBadges: [...this.save.earnedBadges],
        inTargetZone: false,
        param1: this.param1,
        param2: this.param2,
        player: { x: 0, y: 0 },
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds / 0.016));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.scene.stepSimulation(dt);
        }
      },
      pause: () => {
        this.paused = true;
        this.game?.scene.pause('LabScene');
      },
      resume: () => {
        this.paused = false;
        this.game?.scene.resume('LabScene');
      },
      startMission: (index: number) => this.startMission(index),
      selectBio: (bioId: BioId) => this.handleBioSelection(bioId),
      setParams: (p1: number, p2: number) => this.handleParamsChange(p1, p2),
      runPatentTest: () => this.runPatentTest(),
    };
  }
}

const app = new BiomimicryLabApp();
void app.boot();
