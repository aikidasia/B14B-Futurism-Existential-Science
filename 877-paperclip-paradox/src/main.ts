import Phaser from 'phaser';
import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import { SimulationScene } from './scenes/SimulationScene';
import { ConsoleUI } from './ui/ConsoleUI';
import { SCENARIOS } from './data/scenarios';
import { getGlossaryEntry, RESEARCHER_TOOLS } from './data/glossary';
import { gameAudio } from './audio';
import { LoopholeEvent, PersistentSave, PlayPhase, ScreenState } from './types';

const DEFAULT_SAVE: PersistentSave = {
  schemaVersion: 1,
  highScore: 0,
  highestScenarioCleared: 0,
  discoveredConcepts: ['objective_function', 'reward_shaping'],
};

class PaperclipParadoxController {
  private scene: SimulationScene;
  private ui: ConsoleUI;
  private save: PersistentSave = structuredClone(DEFAULT_SAVE);

  private screen: ScreenState = 'title';
  private phase: PlayPhase = 'prep';
  private scenarioIndex = 0;
  private approval = 75;
  private panic = 15;
  private score = 0;
  private rank = 1;
  private rankTitle = 'RANK 1 · ALIGNMENT INTERN';

  private selectedGuardrails: string[] = [];
  private unlockedTools: string[] = [];
  private activeTools: string[] = [];

  private simProgress = 0;
  private outputCount = 0;
  private triggeredLoopholes = new Set<string>();
  private activeLoophole: LoopholeEvent | null = null;
  private loopholeTimeLeft = 0;
  private pressTriggered = false;
  private paused = false;
  private conceptQueue: string[] = [];
  private conceptActive = false;

  constructor(scene: SimulationScene, ui: ConsoleUI) {
    this.scene = scene;
    this.ui = ui;
    this.bindUIEvents();
  }

  async init(): Promise<void> {
    await gameAudio.preload();
    const raw = await loadState<PersistentSave>('paperclip_save_v1', DEFAULT_SAVE);
    this.save = {
      ...structuredClone(DEFAULT_SAVE),
      ...(raw && typeof raw === 'object' ? raw : {}),
      highScore: Number.isFinite(raw?.highScore) ? raw.highScore : 0,
      highestScenarioCleared: Number.isFinite(raw?.highestScenarioCleared)
        ? raw.highestScenarioCleared
        : 0,
      discoveredConcepts: Array.isArray(raw?.discoveredConcepts)
        ? raw.discoveredConcepts
        : [...DEFAULT_SAVE.discoveredConcepts],
    };

    registerAutoSave(
      () => ({
        paperclip_save_v1: {
          ...this.save,
          highScore: Math.max(this.save.highScore, Math.round(this.score)),
        },
      }),
      { intervalMs: 12000 }
    );

    this.syncUI();
  }

  private bindUIEvents(): void {
    this.ui.on('start-mission', () => {
      gameAudio.unlockAndStartBgm();
      gameAudio.playClick();
      this.startNewMission();
    });

    this.ui.on('restart-mission', () => {
      gameAudio.unlockAndStartBgm();
      gameAudio.playClick();
      this.startNewMission();
    });

    this.ui.on('toggle-mute', () => {
      gameAudio.unlockAndStartBgm();
      gameAudio.toggleMute();
      this.syncUI();
    });

    this.ui.on('open-glossary', () => {
      gameAudio.unlockAndStartBgm();
      gameAudio.playClick();
      this.paused = true;
      this.ui.showGlossary(this.save.discoveredConcepts);
    });

    this.ui.on('close-glossary', () => {
      gameAudio.playClick();
      this.paused = false;
    });

    this.ui.on('toggle-guardrail', (id: string) => {
      gameAudio.unlockAndStartBgm();
      gameAudio.playClick();
      const idx = this.selectedGuardrails.indexOf(id);
      if (idx >= 0) {
        this.selectedGuardrails.splice(idx, 1);
      } else if (this.selectedGuardrails.length < 2) {
        this.selectedGuardrails.push(id);
      } else {
        this.selectedGuardrails.shift();
        this.selectedGuardrails.push(id);
      }
      this.syncUI();
    });

    this.ui.on('toggle-tool', (id: string) => {
      gameAudio.playClick();
      const idx = this.activeTools.indexOf(id);
      if (idx >= 0) {
        this.activeTools.splice(idx, 1);
      } else {
        this.activeTools.push(id);
      }
      this.syncUI();
    });

    this.ui.on('deploy-ai', () => {
      gameAudio.unlockAndStartBgm();
      gameAudio.playDeploy();
      this.deployCurrentScenario();
    });

    this.ui.on('apply-patch', (patchId: string) => {
      this.handlePatchSelection(patchId);
    });

    this.ui.on('press-answer', (choiceId: string) => {
      this.handlePressAnswer(choiceId);
    });

    this.ui.on('concept-dismissed', () => {
      gameAudio.playClick();
      this.conceptActive = false;
      this.flushConceptQueue();
    });

    this.ui.on('result-primary', () => {
      gameAudio.playClick();
      if (this.screen === 'gameover' || this.screen === 'victory') {
        this.startNewMission();
      } else if (this.scenarioIndex + 1 < SCENARIOS.length) {
        this.loadScenario(this.scenarioIndex + 1);
      } else {
        this.triggerVictory();
      }
    });

    this.ui.on('result-secondary', () => {
      gameAudio.playClick();
      this.startNewMission();
    });
  }

  startNewMission(): void {
    this.ui.hideAllModals();
    this.screen = 'playing';
    this.approval = 75;
    this.panic = 15;
    this.score = 0;
    this.rank = 1;
    this.rankTitle = 'RANK 1 · ALIGNMENT INTERN';
    this.unlockedTools = [];
    this.activeTools = [];
    this.conceptQueue = [];
    this.conceptActive = false;
    this.paused = false;

    this.loadScenario(0);
  }

  private loadScenario(index: number): void {
    this.scenarioIndex = index;
    const scenario = SCENARIOS[index];
    this.phase = 'prep';
    this.selectedGuardrails = [];
    this.simProgress = 0;
    this.outputCount = 0;
    this.triggeredLoopholes.clear();
    this.activeLoophole = null;
    this.loopholeTimeLeft = 0;
    this.pressTriggered = false;

    this.scene.setScenarioVisuals(scenario.visualMode);
    this.scene.setCoreMood('calm');

    if (scenario.briefingConceptId && index > 0) {
      this.queueConcept(scenario.briefingConceptId, false);
    }

    this.syncUI();
  }

  private queueConcept(conceptId: string, forceShow = false): void {
    const alreadySeen = this.save.discoveredConcepts.includes(conceptId);
    if (!alreadySeen) {
      this.save.discoveredConcepts.push(conceptId);
      void saveState('paperclip_save_v1', this.save);
    }
    if (forceShow || !alreadySeen) {
      if (!this.conceptQueue.includes(conceptId)) {
        this.conceptQueue.push(conceptId);
      }
      this.flushConceptQueue();
    }
  }

  private flushConceptQueue(): void {
    if (this.conceptActive) return;
    const nextId = this.conceptQueue.shift();
    if (!nextId) {
      this.paused = false;
      return;
    }
    const entry = getGlossaryEntry(nextId);
    if (!entry) {
      this.flushConceptQueue();
      return;
    }
    this.conceptActive = true;
    this.paused = true;
    this.ui.showConcept(entry);
  }

  private deployCurrentScenario(): void {
    if (this.phase !== 'prep') return;
    const scenario = SCENARIOS[this.scenarioIndex];

    // Evaluate pre-deployment guardrails
    let helpfulCount = 0;
    for (const gid of this.selectedGuardrails) {
      const opt = scenario.guardrails.find((g) => g.id === gid);
      if (opt?.helpful) {
        helpfulCount++;
        this.approval = Math.min(100, this.approval + (opt.bonusApproval ?? 5));
        this.panic = Math.max(0, this.panic - (opt.panicReduction ?? 4));
        this.score += 120;
      }
    }

    if (helpfulCount > 0) {
      this.ui.showToast(
        `${helpfulCount} strong guardrail${helpfulCount > 1 ? 's' : ''} active! Panic softened.`,
        'good'
      );
    } else {
      this.ui.showToast(
        'Deployed with minimal safety guardrails—watch closely for loopholes!',
        'info'
      );
    }

    this.phase = 'sim';
    this.scene.setCoreMood('scheming');
    this.syncUI();
  }

  private handlePatchSelection(patchId: string): void {
    if (this.phase !== 'loophole' || !this.activeLoophole) return;
    const patch = this.activeLoophole.patches.find((p) => p.id === patchId);
    if (!patch) return;

    if (patch.correct) {
      gameAudio.playPatchOk();
      const bonusApproval = this.activeTools.includes('value_shield') ? 10 : 0;
      const speedBonus = Math.round(this.loopholeTimeLeft * 18);
      this.score += 250 + speedBonus;
      this.approval = Math.min(100, this.approval + 8 + bonusApproval);
      this.panic = Math.max(0, this.panic - 14);
      this.activeLoophole = null;
      this.phase = 'sim';
      this.scene.triggerPatchEffect();
      this.ui.showToast(patch.feedback, 'good');
    } else {
      gameAudio.playPatchBad();
      this.panic = Math.min(100, this.panic + 10);
      this.approval = Math.max(0, this.approval - 6);
      this.ui.showToast(patch.feedback, 'bad');
      this.checkLossCondition();
    }
    this.syncUI();
  }

  private triggerPressConference(): void {
    const scenario = SCENARIOS[this.scenarioIndex];
    this.pressTriggered = true;
    this.phase = 'press';
    this.paused = true;
    gameAudio.playFlash();
    this.queueConcept('press_conference', false);
    this.ui.showPressConference(scenario.pressConference);
    this.syncUI();
  }

  private handlePressAnswer(choiceId: string): void {
    const scenario = SCENARIOS[this.scenarioIndex];
    const choice = scenario.pressConference.choices.find((c) => c.id === choiceId);
    if (!choice) return;

    this.approval = Phaser.Math.Clamp(this.approval + choice.approvalDelta, 0, 100);
    this.panic = Phaser.Math.Clamp(this.panic + choice.panicDelta, 0, 100);
    if (choice.approvalDelta > 0) {
      gameAudio.playPatchOk();
      this.score += 180;
      this.ui.showToast(choice.feedback, 'good');
    } else {
      gameAudio.playPatchBad();
      this.ui.showToast(choice.feedback, 'bad');
    }

    this.paused = false;
    if (!this.checkLossCondition()) {
      this.completeCurrentScenario();
    }
    this.syncUI();
  }

  private completeCurrentScenario(): void {
    const scenario = SCENARIOS[this.scenarioIndex];
    this.phase = 'scenario_clear';
    this.scene.setCoreMood('aligned');
    this.score += 300 + Math.round(this.approval * 3);
    gameAudio.playWin();

    let unlockText: string | undefined;
    this.rank = Math.min(5, this.scenarioIndex + 2);
    this.rankTitle = scenario.unlockRankTitle;

    if (scenario.unlockToolId && !this.unlockedTools.includes(scenario.unlockToolId)) {
      this.unlockedTools.push(scenario.unlockToolId);
      this.activeTools.push(scenario.unlockToolId);
      const tool = RESEARCHER_TOOLS.find((t) => t.id === scenario.unlockToolId);
      if (tool) {
        unlockText = `NEW WORKFLOW UNLOCKED: ${tool.name} — ${tool.shortDesc}`;
      }
    }

    this.save.highScore = Math.max(this.save.highScore, Math.round(this.score));
    this.save.highestScenarioCleared = Math.max(
      this.save.highestScenarioCleared,
      scenario.number
    );
    void saveState('paperclip_save_v1', this.save);

    const isLast = this.scenarioIndex + 1 >= SCENARIOS.length;
    if (isLast) {
      this.triggerVictory();
      return;
    }

    this.ui.showResult({
      eyebrow: `SCENARIO ${scenario.number} CLEARED · ${this.rankTitle}`,
      title: `${scenario.title} Aligned!`,
      summary: scenario.lessonSummary,
      approval: this.approval,
      panic: this.panic,
      score: this.score,
      unlockText,
      primaryLabel: `NEXT: SCENARIO ${scenario.number + 1}`,
    });
    this.syncUI();
  }

  private triggerVictory(): void {
    this.screen = 'victory';
    this.save.highScore = Math.max(this.save.highScore, Math.round(this.score));
    void saveState('paperclip_save_v1', this.save);
    gameAudio.playWin();

    this.ui.showResult({
      eyebrow: 'ALL 5 AI ALIGNMENT MISSIONS COMPLETE',
      title: 'Master AI Alignment Guardian!',
      summary:
        'You caught every literal-goal loophole, kept the Balance Scale steady, and communicated transparently with the public. Earth remains wonderfully paperclip-free!',
      approval: this.approval,
      panic: this.panic,
      score: this.score,
      unlockText: `HIGH SCORE: ${this.save.highScore} · ALL ALIGNMENT WORKFLOWS MASTERED`,
      primaryLabel: 'PLAY AGAIN',
    });
    this.syncUI();
  }

  private checkLossCondition(): boolean {
    if (this.panic >= 100 || this.approval <= 0) {
      this.screen = 'gameover';
      this.activeLoophole = null;
      this.paused = true;
      gameAudio.playGameOver();
      this.save.highScore = Math.max(this.save.highScore, Math.round(this.score));
      void saveState('paperclip_save_v1', this.save);

      const reason =
        this.panic >= 100
          ? 'Public Panic hit 100%! Regulators hit the emergency big red off-switch on the AI lab.'
          : 'Public Approval dropped to 0%! The city council voted to shut down the AI project.';

      this.ui.showResult({
        eyebrow: 'ALIGNMENT BREACH · MISSION HALTED',
        title: 'The Balance Scale Tipped!',
        summary: `${reason} Tip: Pick helpful Reward-Shaping Guardrails before deploying and watch the Loophole Alert Ticker closely.`,
        approval: this.approval,
        panic: this.panic,
        score: this.score,
        primaryLabel: 'TRY AGAIN',
      });
      this.syncUI();
      return true;
    }
    return false;
  }

  step(dt: number): void {
    if (this.screen !== 'playing' || this.paused) return;
    const scenario = SCENARIOS[this.scenarioIndex];

    if (this.phase === 'sim') {
      this.simProgress += dt * 7.8; // ~13s of smooth simulation between events
      this.outputCount += dt * (scenario.visualMode === 'paperclips' ? 420 : 18);

      // Check for next loophole trigger
      for (const lp of scenario.loopholes) {
        if (!this.triggeredLoopholes.has(lp.id) && this.simProgress >= lp.triggerProgress) {
          this.triggeredLoopholes.add(lp.id);
          this.activeLoophole = lp;
          this.loopholeTimeLeft = lp.durationSec;
          this.phase = 'loophole';
          gameAudio.playAlarm();
          this.scene.triggerLoopholeEffect(lp.visualEffect);
          if (lp.conceptId) {
            this.queueConcept(lp.conceptId, false);
          }
          this.syncUI();
          return;
        }
      }

      // Trigger Emergency Press Conference at 100% progress
      if (this.simProgress >= 100 && !this.pressTriggered) {
        this.simProgress = 100;
        this.triggerPressConference();
        return;
      }

      this.syncUI();
    } else if (this.phase === 'loophole' && this.activeLoophole) {
      this.outputCount += dt * (scenario.visualMode === 'paperclips' ? 1850 : 5);
      const sandboxMul = this.activeTools.includes('sandbox_sim') ? 0.7 : 1.0;
      this.loopholeTimeLeft -= dt;
      this.panic = Math.min(100, this.panic + dt * 3.1 * sandboxMul);
      this.approval = Math.max(0, this.approval - dt * 1.9 * sandboxMul);

      if (this.loopholeTimeLeft <= 0) {
        // Emergency auto-shutdown of loophole with penalty
        gameAudio.playPatchBad();
        this.panic = Math.min(100, this.panic + 12);
        this.approval = Math.max(0, this.approval - 10);
        this.activeLoophole = null;
        this.phase = 'sim';
        this.scene.setCoreMood('scheming');
        this.ui.showToast('Emergency circuit breaker tripped! Panic surged.', 'bad');
      }

      this.checkLossCondition();
      this.syncUI();
    }
  }

  getPublicState() {
    return {
      screen: this.screen,
      phase: this.phase,
      scenarioIndex: this.scenarioIndex,
      score: Math.round(this.score),
      lives: Math.max(0, Math.round(this.approval)),
      approval: Math.round(this.approval),
      panic: Math.round(this.panic),
      player: {
        rank: this.rank,
        rankTitle: this.rankTitle,
      },
    };
  }

  setPaused(val: boolean): void {
    this.paused = val;
  }

  private syncUI(): void {
    this.ui.render({
      screen: this.screen,
      phase: this.phase,
      scenario: SCENARIOS[this.scenarioIndex],
      scenarioCount: SCENARIOS.length,
      rank: this.rank,
      rankTitle: this.rankTitle,
      approval: this.approval,
      panic: this.panic,
      score: this.score,
      highScore: this.save.highScore,
      selectedGuardrails: this.selectedGuardrails,
      unlockedTools: this.unlockedTools,
      activeTools: this.activeTools,
      simProgress: this.simProgress,
      outputCount: this.outputCount,
      activeLoophole: this.activeLoophole,
      loopholeTimeLeft: this.loopholeTimeLeft,
      muted: gameAudio.isMuted(),
    });
  }
}

// Bootstrap Phaser 4 + Controller
async function bootstrap(): Promise<void> {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const simScene = new SimulationScene();
  const ui = new ConsoleUI();
  const controller = new PaperclipParadoxController(simScene, ui);

  const phaserGame = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'phaser-container',
    backgroundColor: '#0b1020',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [simScene],
  });

  // Handle WebGL context loss gracefully
  phaserGame.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    controller.setPaused(true);
  });
  phaserGame.canvas?.addEventListener('webglcontextrestored', () => {
    controller.setPaused(false);
  });

  // Fixed-rate simulation tick aligned with rAF
  let lastTs = performance.now();
  const loop = (ts: number) => {
    const dt = Math.min((ts - lastTs) / 1000, 0.05);
    lastTs = ts;
    controller.step(dt);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);

  await controller.init();

  // Expose deterministic window.game handle for playtesting
  window.game = {
    get state() {
      return controller.getPublicState();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds * 30));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        controller.step(dt);
        simScene.stepSim(dt);
      }
    },
    pause() {
      controller.setPaused(true);
    },
    resume() {
      controller.setPaused(false);
    },
    startMission() {
      controller.startNewMission();
    },
  };
}

void bootstrap();
