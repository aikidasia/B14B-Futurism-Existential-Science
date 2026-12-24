import Phaser from 'phaser';
import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { GridAudio } from './audio';
import {
  BLACKOUT_SCENARIOS,
  CHEMISTRIES,
  CHEMISTRY_BY_ID,
  MISSIONS,
} from './data/chemistries';
import { GridSorterScene } from './scenes/GridSorterScene';
import { HudController } from './ui/HudController';
import type {
  ActivePodInfo,
  BlackoutScenario,
  ChemistryId,
  GamePhase,
  GameScreen,
  GameStateSnapshot,
  MissionDef,
  SaveData,
} from './types';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highScore: 0,
  bestShift: 1,
  tutorialCompleted: false,
};

function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const nodes = (game.renderer as unknown as { renderNodes?: { getNode?: (k: string) => any } })
    ?.renderNodes;
  const submitter = nodes?.getNode?.('SubmitterTileSprite');
  const texturer = nodes?.getNode?.('TexturerTileSprite');
  if (!submitter || !texturer || texturer._hwRepeatPatched) return;
  texturer._hwRepeatPatched = true;
  const origRun = texturer.run;
  texturer.run = function (this: any, ctx: any, go: any, el: any) {
    origRun.call(this, ctx, go, el);
    const f = this.frame;
    const glTex = f?.source?.glTexture;
    const hwRepeat =
      !go.isCropped &&
      glTex?.wrapS === Phaser.Textures.WrapMode.REPEAT &&
      glTex?.wrapT === Phaser.Textures.WrapMode.REPEAT &&
      f.u0 === 0 &&
      f.v0 === 1 &&
      f.u1 === 1 &&
      f.v1 === 0;
    submitter._renderOptions.wrapFrame = !hwRepeat;
    if (hwRepeat) {
      const q = this.uvMatrix.quad;
      q[1] = 1 - q[1];
      q[3] = 1 - q[3];
      q[5] = 1 - q[5];
      q[7] = 1 - q[7];
    }
  };
}

class GridChemistryApp {
  private audio = new GridAudio();
  private scene = new GridSorterScene();
  private hud!: HudController;
  private game!: Phaser.Game;
  private saveData: SaveData = { ...DEFAULT_SAVE };

  private state: GameStateSnapshot = {
    screen: 'title',
    phase: 'title',
    score: 0,
    highScore: 0,
    blueprintPoints: 0,
    lives: 4,
    maxLives: 4,
    shiftLevel: 1,
    streak: 0,
    sortedCount: 0,
    blackoutsFixed: 0,
    activeGateIndex: 0,
    unlockedChemistries: ['lithium', 'sodium'],
    windCalmCountdown: 5,
    player: {
      activeGate: 0,
      unlockedCount: 2,
    },
  };

  private leadingPod: ActivePodInfo | null = null;
  private tutorialStep: number | null = null;
  private activeBlackout: BlackoutScenario | null = null;
  private completedBlackouts = new Set<string>();
  private sceneReady = false;
  private prevGamepadButtons: boolean[] = [];
  private prevGamepadAxis = 0;
  private gamepadRafId = 0;

  async boot(): Promise<void> {
    // Wait for OFL fonts before rendering canvas text
    if (document.fonts?.ready) {
      await document.fonts.ready.catch(() => undefined);
    }

    // Load persistent high score & tutorial flag
    const loaded = await loadState<SaveData>('grid_chem_save', DEFAULT_SAVE);
    this.saveData = {
      ...DEFAULT_SAVE,
      ...loaded,
      highScore: Number.isFinite(loaded?.highScore) ? loaded.highScore : 0,
      bestShift: Number.isFinite(loaded?.bestShift) ? loaded.bestShift : 1,
    };
    this.state.highScore = this.saveData.highScore;

    void this.audio.preload();

    const uiLayer = document.getElementById('ui-layer')!;
    this.hud = new HudController(uiLayer, {
      onStartGame: () => this.startNewShift(),
      onSkipTutorial: () => this.finishTutorial(),
      onTutorialNext: () => this.advanceTutorialFromButton(),
      onToggleMute: () => {
        const muted = this.audio.toggleMute();
        this.hud.setMuted(muted);
        this.hud.renderHud(this.state, this.leadingPod);
      },
      onOpenLab: () => this.openLab(),
      onOpenGlossary: () => this.openGlossary(),
      onCloseModal: () => this.closeOverlayModal(),
      onUnlockChemistry: (chemId) => this.unlockChemistry(chemId),
      onTryBlackoutSwap: (chemId) => this.handleBlackoutSwap(chemId),
      onFinishBlackout: () => this.finishBlackout(),
      onRestartGame: () => this.startNewShift(),
    });
    this.hud.setMuted(this.audio.isMuted());

    this.scene.setCallbacks({
      onGateSelected: (idx) => this.selectGate(idx),
      onLockedBinClicked: (chemId) => this.handleLockedBinClick(chemId),
      onLeadingPodChanged: (pod) => {
        this.leadingPod = pod;
        this.hud.renderHud(this.state, this.leadingPod);
      },
      onPodSorted: (mission, chosen, correct, overflowed) =>
        this.handlePodSorted(mission, chosen, correct, overflowed),
      onPodDivertStart: () => this.audio.playConveyorTick(),
      onSceneReady: () => {
        this.sceneReady = true;
        this.syncScene();
        this.hud.showTitleOverlay(this.state.highScore);
      },
    });

    const rootEl = document.getElementById('game-root')!;
    this.game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: rootEl,
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: '#0b1220',
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.NO_CENTER,
      },
      render: {
        antialias: true,
        mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      },
      callbacks: {
        postBoot: (game) => {
          enableTileSpriteHardwareRepeat(game);
          game.canvas?.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
          });
        },
      },
      scene: [this.scene],
    });

    this.bindKeyboardControls();
    this.startGamepadPolling();
    this.registerWindowGameHandle();

    registerAutoSave(
      () => ({
        grid_chem_save: {
          ...this.saveData,
          highScore: Math.max(this.saveData.highScore, this.state.highScore),
          bestShift: Math.max(this.saveData.bestShift, this.state.shiftLevel),
        },
      }),
      { intervalMs: 15000 },
    );
  }

  private registerWindowGameHandle(): void {
    window.game = {
      state: this.state,
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.scene.stepSim(dt);
        }
      },
      pause: () => this.scene.setPaused(true),
      resume: () => this.scene.setPaused(false),
      selectGate: (idx: number) => this.selectGate(idx),
      triggerBlackoutNow: () => this.triggerBlackout(),
    };
  }

  private bindKeyboardControls(): void {
    window.addEventListener('keydown', (ev) => {
      if (this.state.screen === 'title' && (ev.key === 'Enter' || ev.key === ' ')) {
        ev.preventDefault();
        this.startNewShift();
        return;
      }

      if (this.state.screen !== 'playing') return;

      if (ev.key === 'Escape') {
        if (this.state.phase === 'lab' || this.state.phase === 'glossary' || this.state.phase === 'explainer') {
          this.closeOverlayModal();
        }
        return;
      }

      if (this.state.phase !== 'conveyor' && this.state.phase !== 'tutorial') return;

      if (ev.key >= '1' && ev.key <= '5') {
        const idx = parseInt(ev.key, 10) - 1;
        this.selectGate(idx);
      } else if (ev.key === 'ArrowLeft' || ev.key === 'a' || ev.key === 'A') {
        this.stepGate(-1);
      } else if (ev.key === 'ArrowRight' || ev.key === 'd' || ev.key === 'D') {
        this.stepGate(1);
      } else if (ev.key === ' ' || ev.key === 'Enter') {
        ev.preventDefault();
        this.scene.boostLeadingPod();
      }
    });
  }

  private startGamepadPolling(): void {
    const poll = () => {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads?.[0];
      if (pad) {
        const pressed = (idx: number) => Boolean(pad.buttons[idx]?.pressed);
        const justPressed = (idx: number) => pressed(idx) && !this.prevGamepadButtons[idx];

        if (this.state.screen === 'title' && (justPressed(0) || justPressed(9))) {
          this.startNewShift();
        } else if (
          this.state.screen === 'playing' &&
          (this.state.phase === 'conveyor' || this.state.phase === 'tutorial')
        ) {
          const axisX = pad.axes[0] ?? 0;
          if (justPressed(14) || (axisX < -0.6 && this.prevGamepadAxis >= -0.6)) {
            this.stepGate(-1);
          } else if (justPressed(15) || (axisX > 0.6 && this.prevGamepadAxis <= 0.6)) {
            this.stepGate(1);
          }
          if (justPressed(0)) {
            this.scene.boostLeadingPod();
          }
          this.prevGamepadAxis = axisX;
        }
        this.prevGamepadButtons = pad.buttons.map((b) => b.pressed);
      }
      this.gamepadRafId = window.requestAnimationFrame(poll);
    };
    this.gamepadRafId = window.requestAnimationFrame(poll);
    window.addEventListener('beforeunload', () => {
      window.cancelAnimationFrame(this.gamepadRafId);
    });
  }

  private startNewShift(): void {
    this.audio.unlockAndStartBgm();
    this.audio.playClick();

    this.state.screen = 'playing';
    this.state.score = 0;
    this.state.blueprintPoints = 0;
    this.state.lives = this.state.maxLives;
    this.state.shiftLevel = 1;
    this.state.streak = 0;
    this.state.sortedCount = 0;
    this.state.blackoutsFixed = 0;
    this.state.unlockedChemistries = ['lithium', 'sodium'];
    this.state.activeGateIndex = 1; // Start on Sodium so tutorial Step 2 asks player to switch to Lithium (1)
    this.state.windCalmCountdown = 4;
    this.syncPlayerMirror();

    this.completedBlackouts.clear();
    this.activeBlackout = null;
    this.hud.clearModal();
    this.scene.clearAllPods();

    // Start interactive step-by-step tutorial on every fresh run (skippable with 1 click)
    this.state.phase = 'tutorial';
    this.tutorialStep = 1;
    this.syncScene();
    this.scene.spawnSpecificMission(MISSIONS[0], 0.08); // Long-Range EV Sedan
    this.scene.stepSim(0);
    this.hud.renderHud(this.state, this.leadingPod);
    this.hud.renderTutorial(this.tutorialStep);
  }

  private advanceTutorialFromButton(): void {
    this.audio.playClick();
    if (this.tutorialStep === 1) {
      this.tutorialStep = 2;
      this.syncScene();
      this.hud.renderTutorial(this.tutorialStep);
    } else if (this.tutorialStep === 2) {
      this.selectGate(0); // Select Lithium-Ion (1)
    }
  }

  private finishTutorial(): void {
    this.audio.playClick();
    this.tutorialStep = null;
    this.saveData.tutorialCompleted = true;
    this.state.phase = 'conveyor';
    this.hud.renderTutorial(null);
    this.syncScene();
    this.hud.renderHud(this.state, this.leadingPod);
  }

  private stepGate(delta: number): void {
    const unlockedIndices = this.state.unlockedChemistries.map(
      (id) => CHEMISTRY_BY_ID[id].slotIndex,
    );
    unlockedIndices.sort((a, b) => a - b);
    const pos = unlockedIndices.indexOf(this.state.activeGateIndex);
    const nextPos =
      (pos + delta + unlockedIndices.length) % Math.max(1, unlockedIndices.length);
    this.selectGate(unlockedIndices[nextPos] ?? 0);
  }

  private selectGate(index: number): void {
    if (index < 0 || index >= CHEMISTRIES.length) return;
    const chem = CHEMISTRIES[index];
    if (!this.state.unlockedChemistries.includes(chem.id)) {
      this.handleLockedBinClick(chem.id);
      return;
    }

    this.audio.unlockAndStartBgm();
    if (this.state.activeGateIndex !== index) {
      this.state.activeGateIndex = index;
      this.syncPlayerMirror();
      this.audio.playGateSwitch(index);
    }

    if (this.state.phase === 'tutorial' && this.tutorialStep === 2 && index === 0) {
      this.tutorialStep = 3;
      this.hud.renderTutorial(this.tutorialStep);
    }

    this.syncScene();
    this.hud.renderHud(this.state, this.leadingPod);
  }

  private handleLockedBinClick(chemId: ChemistryId): void {
    const chem = CHEMISTRY_BY_ID[chemId];
    if (this.state.blueprintPoints >= chem.unlockCostBp) {
      this.unlockChemistry(chemId);
    } else {
      this.audio.playClick();
      this.hud.showToast(
        `${chem.name} needs ${chem.unlockCostBp} Blueprint Points (you have ${this.state.blueprintPoints} BP).`,
        false,
      );
    }
  }

  private unlockChemistry(chemId: ChemistryId): void {
    const chem = CHEMISTRY_BY_ID[chemId];
    if (this.state.unlockedChemistries.includes(chemId)) return;
    if (this.state.blueprintPoints < chem.unlockCostBp) return;

    this.state.blueprintPoints -= chem.unlockCostBp;
    this.state.unlockedChemistries = [...this.state.unlockedChemistries, chemId];
    this.state.shiftLevel = Math.max(this.state.shiftLevel, this.state.unlockedChemistries.length - 1);
    this.state.activeGateIndex = chem.slotIndex;
    this.syncPlayerMirror();

    this.audio.playUnlock();

    // Automatically trigger the plain-language explanation pop-up!
    this.state.phase = 'explainer';
    this.syncScene();
    this.hud.renderHud(this.state, this.leadingPod);
    this.hud.showChemistryExplainer(chem, 'NEW STORAGE CHEMISTRY UNLOCKED');
  }

  private openLab(): void {
    if (this.state.screen !== 'playing' || this.state.phase === 'blackout') return;
    this.audio.playClick();
    this.state.phase = 'lab';
    this.syncScene();
    this.hud.showLabModal(this.state);
  }

  private openGlossary(): void {
    if (this.state.screen !== 'playing' || this.state.phase === 'blackout') return;
    this.audio.playClick();
    this.state.phase = 'glossary';
    this.syncScene();
    this.hud.showGlossaryModal();
  }

  private closeOverlayModal(): void {
    this.audio.playClick();
    this.hud.clearModal();
    this.state.phase = this.tutorialStep !== null ? 'tutorial' : 'conveyor';
    this.syncScene();
    this.hud.renderHud(this.state, this.leadingPod);
  }

  private handlePodSorted(
    mission: MissionDef,
    _chosenChem: ChemistryId,
    correct: boolean,
    overflowed: boolean,
  ): void {
    if (correct) {
      this.state.streak += 1;
      this.state.sortedCount += 1;
      const streakBonus = Math.min(this.state.streak - 1, 5) * 15;
      this.state.score += 100 + streakBonus;
      this.state.blueprintPoints += 25 + (this.state.streak >= 3 ? 5 : 0);
      this.audio.playCorrectSort(this.state.streak);
      this.hud.showToast(`✓ ${mission.whyMatch}`, true);

      if (this.state.score > this.state.highScore) {
        this.state.highScore = this.state.score;
        this.saveData.highScore = this.state.highScore;
        void saveState('grid_chem_save', this.saveData);
      }

      // Finish tutorial cleanly after the first sorted pod
      if (this.state.phase === 'tutorial') {
        this.tutorialStep = null;
        this.saveData.tutorialCompleted = true;
        this.state.phase = 'conveyor';
        this.hud.renderTutorial(null);
      } else {
        // Count down to next rolling wind lull blackout once grid-scale storage is unlocked
        if (this.state.unlockedChemistries.length >= 3) {
          this.state.windCalmCountdown -= 1;
          if (this.state.windCalmCountdown <= 0) {
            this.triggerBlackout();
          }
        }
      }
    } else {
      this.state.streak = 0;
      this.audio.playWrongSort();
      const hint = overflowed
        ? `Missed pod! ${mission.wrongHint}`
        : `✗ ${mission.wrongHint}`;
      this.hud.showToast(hint, false);

      // Gentle during tutorial: re-spawn tutorial pod instead of losing life
      if (this.state.phase === 'tutorial') {
        this.scene.spawnSpecificMission(MISSIONS[0], 0.08);
      } else {
        this.state.lives -= 1;
        if (this.state.lives <= 0) {
          this.triggerGameOver();
          return;
        }
      }
    }

    this.syncScene();
    this.hud.renderHud(this.state, this.leadingPod);
  }

  private triggerBlackout(): void {
    // Pick an appropriate blackout scenario based on unlocked grid chemistries
    const candidates = BLACKOUT_SCENARIOS.filter((s) =>
      this.state.unlockedChemistries.includes(s.minUnlockRequired),
    );
    if (candidates.length === 0) {
      this.state.windCalmCountdown = 4;
      return;
    }

    const unseen = candidates.filter((s) => !this.completedBlackouts.has(s.id));
    const pool = unseen.length > 0 ? unseen : candidates;
    const scenario = pool[pool.length - 1];

    this.activeBlackout = scenario;
    this.state.phase = 'blackout';
    this.state.windCalmCountdown = 5;
    this.audio.playBlackoutAlarm();
    this.syncScene();
    this.hud.renderHud(this.state, this.leadingPod);
    this.hud.startBlackoutModal(scenario, this.state.unlockedChemistries);
  }

  private handleBlackoutSwap(chemId: ChemistryId): void {
    const s = this.activeBlackout;
    if (!s) return;

    const isSuccess = s.validSolutions.includes(chemId);
    if (isSuccess) {
      this.audio.playPowerRestored();
      this.completedBlackouts.add(s.id);
      this.state.blackoutsFixed += 1;
      this.state.score += s.rewardScore;
      this.state.blueprintPoints += s.rewardBp;
      this.state.lives = Math.min(this.state.maxLives, this.state.lives + 1);

      if (this.state.score > this.state.highScore) {
        this.state.highScore = this.state.score;
        this.saveData.highScore = this.state.highScore;
        void saveState('grid_chem_save', this.saveData);
      }

      this.hud.updateBlackoutAttempt(
        chemId,
        true,
        s.successFeedback,
        this.state.unlockedChemistries,
      );
      this.hud.renderHud(this.state, this.leadingPod);
    } else {
      this.audio.playWrongSort();
      const msg =
        s.wrongFeedback[chemId] ??
        `${CHEMISTRY_BY_ID[chemId].name} could not sustain the grid for this event. Try a longer-duration chemistry!`;
      this.hud.updateBlackoutAttempt(chemId, false, msg, this.state.unlockedChemistries);
    }
  }

  private finishBlackout(): void {
    this.audio.playClick();
    this.activeBlackout = null;
    this.hud.clearModal();
    this.state.phase = 'conveyor';
    this.syncScene();
    this.hud.renderHud(this.state, this.leadingPod);
    this.hud.showToast('⚡ City grid restored! Steady green power is back online.', true);
  }

  private triggerGameOver(): void {
    this.state.screen = 'gameover' as GameScreen;
    this.state.phase = 'gameover' as GamePhase;
    if (this.state.score > this.state.highScore) {
      this.state.highScore = this.state.score;
      this.saveData.highScore = this.state.highScore;
    }
    void saveState('grid_chem_save', this.saveData);
    this.syncScene();
    this.hud.renderHud(this.state, this.leadingPod);
    this.hud.showGameOverModal(this.state);
  }

  private syncPlayerMirror(): void {
    this.state.player = {
      activeGate: this.state.activeGateIndex,
      unlockedCount: this.state.unlockedChemistries.length,
    };
  }

  private syncScene(): void {
    if (!this.sceneReady) return;
    this.scene.syncExternalState({
      phase: this.state.phase,
      activeGateIndex: this.state.activeGateIndex,
      unlocked: this.state.unlockedChemistries,
      blueprintPoints: this.state.blueprintPoints,
      shiftLevel: this.state.shiftLevel,
      tutorialFreezeBelt: this.state.phase === 'tutorial' && this.tutorialStep !== 3,
    });
  }
}

const app = new GridChemistryApp();
void app.boot();
