import Phaser from 'phaser';
import {
  deleteState,
  loadState,
  registerAutoSave,
  saveState,
} from '@pillowfort/web-kit/platform';
import { StewardAudio } from './audio';
import { ERAS, PILLARS, TUTORIAL_STEPS } from './data';
import { HorizonScene } from './scenes/HorizonScene';
import {
  applyBalancedPreset,
  applyCrisisChoice,
  createInitialState,
  getBudgetRemaining,
  queueConceptIfNew,
  recomputeDerived,
  resolveDecade,
  setPillarAllocation,
} from './sim';
import type { PillarId, SavePayload, SimState } from './types';
import { StewardUI } from './ui';

const SAVE_KEY = 'stewards_tomorrow_run_v1';
const HIGH_SCORE_KEY = 'stewards_tomorrow_high_score';

class StewardsGame {
  private sim: SimState = createInitialState(false);
  private savedRun: SimState | null = null;
  private highScore = 0;
  private audio = new StewardAudio();
  private horizonScene = new HorizonScene();
  private ui: StewardUI;
  private phaserGame: Phaser.Game;
  private paused = false;

  constructor() {
    this.ui = new StewardUI({
      onStartNew: () => this.startNewGame(),
      onContinue: () => this.continueSavedRun(),
      onAdjustPillar: (id, delta) => this.adjustPillar(id, delta),
      onBalancedPreset: () => this.applyBalanced(),
      onAdvanceDecade: () => this.advanceDecade(),
      onChooseCrisis: (choiceId) => this.chooseCrisis(choiceId),
      onDismissConcept: () => this.dismissConcept(),
      onTutorialNext: () => this.advanceTutorial(),
      onTutorialSkip: () => this.skipTutorial(),
      onToggleMute: () => this.audio.toggleMute(),
      onOpenTutorial: () => {
        this.audio.playSfx('click');
        this.sim.tutorialStep = 0;
        this.syncAll();
      },
      isMuted: () => this.audio.isMuted(),
      hasSavedRun: () => this.savedRun !== null,
    });

    this.horizonScene.setCallbacks({
      onLandmarkClick: (pillarId) => this.inspectLandmark(pillarId),
      onReady: () => {
        this.horizonScene.syncState(this.sim);
      },
    });

    this.phaserGame = new Phaser.Game({
      type: Phaser.AUTO,
      parent: 'game-root',
      backgroundColor: '#0d122b',
      scale: {
        mode: Phaser.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight,
      },
      render: {
        mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
        antialias: true,
      },
      scene: [this.horizonScene],
    });

    this.bindKeyboard();
    this.exposeWindowHandle();
    this.hydrateStorage();
    this.syncAll();
  }

  private async hydrateStorage(): Promise<void> {
    try {
      const hs = await loadState<number>(HIGH_SCORE_KEY, 0);
      if (Number.isFinite(hs)) this.highScore = hs;

      const raw = await loadState<SavePayload | null>(SAVE_KEY, null);
      if (raw && raw.schemaVersion === 1 && raw.sim && raw.sim.screen === 'playing') {
        const base = createInitialState(true);
        this.savedRun = {
          ...base,
          ...raw.sim,
          allocations: { ...base.allocations, ...(raw.sim.allocations || {}) },
          cumulativeInvest: { ...base.cumulativeInvest, ...(raw.sim.cumulativeInvest || {}) },
          threats: { ...base.threats, ...(raw.sim.threats || {}) },
          loans: Array.isArray(raw.sim.loans) ? raw.sim.loans : [],
          seenConcepts: Array.isArray(raw.sim.seenConcepts) ? raw.sim.seenConcepts : [],
          seenCrises: Array.isArray(raw.sim.seenCrises) ? raw.sim.seenCrises : [],
          pendingConcepts: Array.isArray(raw.sim.pendingConcepts) ? raw.sim.pendingConcepts : [],
        };
        recomputeDerived(this.savedRun);
        if (this.sim.screen === 'title') {
          this.ui.render(this.sim);
        }
      }
    } catch {
      // Fallback safely if host storage is unavailable
    }

    registerAutoSave(
      () => {
        if (this.sim.screen !== 'playing') return undefined;
        return {
          [HIGH_SCORE_KEY]: Math.max(this.highScore, this.sim.score),
          [SAVE_KEY]: {
            schemaVersion: 1,
            sim: this.sim,
            highScore: Math.max(this.highScore, this.sim.score),
            completedRuns: 0,
          },
        };
      },
      { intervalMs: 12000 }
    );
  }

  private persistCheckpoint(): void {
    if (this.sim.score > this.highScore) {
      this.highScore = this.sim.score;
      void saveState(HIGH_SCORE_KEY, this.highScore);
    }
    if (this.sim.screen === 'playing') {
      const payload: SavePayload = {
        schemaVersion: 1,
        sim: this.sim,
        highScore: this.highScore,
        completedRuns: 0,
      };
      void saveState(SAVE_KEY, payload);
    } else if (this.sim.screen === 'gameover' || this.sim.screen === 'victory') {
      this.savedRun = null;
      void deleteState(SAVE_KEY);
    }
  }

  private bindKeyboard(): void {
    window.addEventListener('keydown', (e) => {
      if (this.sim.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.startNewGame();
        return;
      }
      if (
        this.sim.screen === 'playing' &&
        !this.sim.activeCrisisId &&
        this.sim.pendingConcepts.length === 0 &&
        (e.key === 'Enter' || e.key === ' ')
      ) {
        const tag = (document.activeElement as HTMLElement | null)?.tagName;
        if (tag !== 'BUTTON') {
          e.preventDefault();
          this.advanceDecade();
        }
      }
    });
  }

  startNewGame(): void {
    void this.audio.initAndUnlock();
    this.audio.playSfx('click');
    this.sim = createInitialState(false);
    this.sim.screen = 'playing';
    this.savedRun = null;
    void deleteState(SAVE_KEY);
    this.syncAll();
  }

  continueSavedRun(): void {
    void this.audio.initAndUnlock();
    this.audio.playSfx('click');
    if (this.savedRun) {
      this.sim = this.savedRun;
      this.sim.screen = 'playing';
      this.syncAll();
    } else {
      this.startNewGame();
    }
  }

  adjustPillar(id: PillarId, delta: number): void {
    void this.audio.initAndUnlock();
    const ok = setPillarAllocation(this.sim, id, this.sim.allocations[id] + delta);
    if (ok) {
      this.audio.playSfx(delta > 0 ? 'alloc_up' : 'alloc_down');
      if (this.sim.tutorialStep === 1 && (id === 'poverty' || id === 'healthcare')) {
        this.sim.tutorialStep = 2;
      } else if (this.sim.tutorialStep === 2 && id !== 'poverty' && id !== 'healthcare') {
        this.sim.tutorialStep = 3;
      }
      this.syncAll();
    }
  }

  setPillarDirect(id: PillarId, value: number): void {
    if (setPillarAllocation(this.sim, id, value)) {
      this.syncAll();
    }
  }

  applyBalanced(): void {
    void this.audio.initAndUnlock();
    this.audio.playSfx('click');
    applyBalancedPreset(this.sim);
    this.syncAll();
  }

  advanceDecade(): void {
    void this.audio.initAndUnlock();
    if (this.sim.screen !== 'playing' || this.sim.activeCrisisId) return;
    if (this.sim.tutorialStep >= 0) {
      this.sim.tutorialStep = -1;
    }

    const { triggeredCrisis } = resolveDecade(this.sim);
    this.horizonScene.triggerDecadeSweep();

    const nextScreen = this.sim.screen as SimState['screen'];
    if (nextScreen === 'victory') {
      this.audio.playSfx('victory');
    } else if (nextScreen === 'gameover') {
      this.audio.playSfx('collapse');
    } else if (triggeredCrisis) {
      this.audio.playSfx('crisis');
    } else {
      this.audio.playSfx('decade');
    }

    this.persistCheckpoint();
    this.syncAll();
  }

  chooseCrisis(choiceId: string): void {
    void this.audio.initAndUnlock();
    const outcome = applyCrisisChoice(this.sim, choiceId);
    if (outcome) {
      this.audio.playSfx(this.sim.screen === 'gameover' ? 'collapse' : 'click');
      this.persistCheckpoint();
      this.syncAll();
    }
  }

  dismissConcept(): void {
    void this.audio.initAndUnlock();
    this.audio.playSfx('click');
    const id = this.sim.pendingConcepts.shift();
    if (id && !this.sim.seenConcepts.includes(id)) {
      this.sim.seenConcepts.push(id);
    }
    this.syncAll();
  }

  advanceTutorial(): void {
    void this.audio.initAndUnlock();
    this.audio.playSfx('click');
    if (this.sim.tutorialStep >= TUTORIAL_STEPS.length - 1) {
      this.sim.tutorialStep = -1;
    } else {
      this.sim.tutorialStep += 1;
    }
    this.syncAll();
  }

  skipTutorial(): void {
    void this.audio.initAndUnlock();
    this.audio.playSfx('click');
    this.sim.tutorialStep = -1;
    this.syncAll();
  }

  private inspectLandmark(pillarId: PillarId): void {
    if (this.sim.screen !== 'playing') return;
    void this.audio.initAndUnlock();
    this.audio.playSfx('click');
    const pillar = PILLARS.find((p) => p.id === pillarId);
    if (!pillar) return;
    if (pillar.conceptId) {
      queueConceptIfNew(this.sim, pillar.conceptId);
    }
    this.sim.lastDecadeSummary = `${pillar.name}: ${pillar.shortDesc} (Total invested: Lv.${this.sim.cumulativeInvest[pillarId]})`;
    this.syncAll();
  }

  private syncAll(): void {
    this.horizonScene.syncState(this.sim);
    this.ui.render(this.sim);
    this.updateWindowState();
  }

  private updateWindowState(): void {
    if (!window.game) return;
    const era = ERAS[this.sim.eraIndex] || ERAS[0];
    window.game.state = {
      screen: this.sim.screen,
      score: this.sim.score,
      lives: this.sim.publicTrust,
      year: this.sim.year,
      decade: this.sim.decade,
      publicTrust: this.sim.publicTrust,
      futureSafety: this.sim.futureSafety,
      budgetRemaining: getBudgetRemaining(this.sim),
      player: {
        era: era.name,
        workerStrain: this.sim.workerStrain,
        activeLoans: this.sim.loans.length,
      },
      threats: { ...this.sim.threats },
    };
  }

  private exposeWindowHandle(): void {
    window.game = {
      state: {
        screen: this.sim.screen,
        score: this.sim.score,
        lives: this.sim.publicTrust,
        year: this.sim.year,
        decade: this.sim.decade,
        publicTrust: this.sim.publicTrust,
        futureSafety: this.sim.futureSafety,
        budgetRemaining: getBudgetRemaining(this.sim),
        player: {
          era: ERAS[0].name,
          workerStrain: this.sim.workerStrain,
          activeLoans: 0,
        },
        threats: { ...this.sim.threats },
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        for (let i = 0; i < steps; i++) {
          this.horizonScene.update(performance.now(), 16.67);
        }
        this.updateWindowState();
      },
      pause: () => {
        this.paused = true;
        this.phaserGame.loop.sleep();
      },
      resume: () => {
        this.paused = false;
        this.phaserGame.loop.wake();
      },
      startNewGame: () => this.startNewGame(),
      advanceDecade: () => this.advanceDecade(),
      setAllocation: (id, amount) => this.setPillarDirect(id, amount),
      chooseCrisis: (choiceId) => this.chooseCrisis(choiceId),
      dismissModal: () => {
        if (this.sim.pendingConcepts.length > 0) this.dismissConcept();
        else if (this.sim.tutorialStep >= 0) this.skipTutorial();
      },
    };
  }
}

document.fonts.ready.finally(() => {
  new StewardsGame();
});
