import { createAudio } from '@pillowfort/web-kit/audio';
import {
  loadState,
  registerAutoSave,
  saveState,
} from '@pillowfort/web-kit/platform';
import { LabCanvas } from './render/LabCanvas';
import { runAlgorithm } from './simulation/algorithms';
import { generateElectorate } from './simulation/electorate';
import { ALGORITHM_META, CONCEPTS, SCENARIOS } from './simulation/scenarios';
import {
  AlgorithmId,
  AlgorithmResult,
  ElectorateParams,
  SavedLabState,
  ScenarioSpec,
  ScreenState,
  Voter,
} from './types';
import { LabUI } from './ui/LabUI';

const DEFAULT_SAVE: SavedLabState = {
  schemaVersion: 1,
  score: 0,
  completedScenarios: [],
  seenConcepts: [],
  tutorialCompleted: false,
  scenarioId: 'community-park',
};

const AUDIO_TRACKS: Record<string, string> = {
  bgm: 'assets/audio/bgm_lab.mp3',
  click: 'assets/audio/sfx_click.wav',
  tab: 'assets/audio/sfx_tab.wav',
  whoosh: 'assets/audio/sfx_whoosh.wav',
  eliminate: 'assets/audio/sfx_eliminate.wav',
  assembly: 'assets/audio/sfx_assembly.wav',
  winner: 'assets/audio/sfx_winner.wav',
  consensus: 'assets/audio/sfx_consensus.wav',
  popup: 'assets/audio/sfx_popup.wav',
};

class BallotMathLabApp {
  private audio = createAudio({
    bgmVolume: 0.24,
    sfxVolume: 0.55,
    muteStorageKey: 'ballot_math_lab_muted',
    defaultSfxMinGapMs: 45,
  });
  private audioUnlocked = false;
  private audioLoaded = false;

  private screen: ScreenState = 'title';
  private paused = false;
  private saveData: SavedLabState = structuredClone(DEFAULT_SAVE);

  private scenario: ScenarioSpec = SCENARIOS[0];
  private electorateParams: ElectorateParams = {
    spoilerSplit: SCENARIOS[0].defaultSpoilerSplit,
    polarization: SCENARIOS[0].defaultPolarization,
    seed: 1042,
  };
  private voters: Voter[] = [];

  private activeAlgorithm: AlgorithmId = 'fptp';
  private resultsByAlgo: Partial<Record<AlgorithmId, AlgorithmResult>> = {};
  private scoredAlgorithmsForCurrentElectorate: Set<AlgorithmId> = new Set();

  private tutorialStep: number | null = 0;
  private activeConceptId: string | null = null;
  private compareOpen = false;
  private glossaryOpen = false;

  private canvas!: LabCanvas;
  private ui!: LabUI;
  private rafId = 0;
  private lastTime = 0;
  private prevGamepadButtons: boolean[] = [];

  public async init(): Promise<void> {
    // Wait for local OFL fonts so Canvas text draws crisply
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready.catch(() => {});
    }

    // Hydrate saved progress defensively
    try {
      const raw = await loadState<Partial<SavedLabState>>(
        'ballot_math_lab_v1',
        DEFAULT_SAVE
      );
      if (raw && typeof raw === 'object') {
        this.saveData = {
          ...structuredClone(DEFAULT_SAVE),
          ...raw,
          score: Number.isFinite(raw.score) ? Number(raw.score) : 0,
          completedScenarios: Array.isArray(raw.completedScenarios)
            ? raw.completedScenarios
            : [],
          seenConcepts: Array.isArray(raw.seenConcepts) ? raw.seenConcepts : [],
          tutorialCompleted: Boolean(raw.tutorialCompleted),
          scenarioId: SCENARIOS.some((s) => s.id === raw.scenarioId)
            ? String(raw.scenarioId)
            : 'community-park',
        };
      }
    } catch {
      this.saveData = structuredClone(DEFAULT_SAVE);
    }

    // Always start cleanly on Community Park Fund if tutorial not completed
    this.scenario = this.saveData.tutorialCompleted
      ? SCENARIOS.find((s) => s.id === this.saveData.scenarioId) || SCENARIOS[0]
      : SCENARIOS[0];

    this.electorateParams = {
      spoilerSplit: this.scenario.defaultSpoilerSplit,
      polarization: this.scenario.defaultPolarization,
      seed: 1042,
    };
    this.voters = generateElectorate(this.electorateParams);
    this.tutorialStep = this.saveData.tutorialCompleted ? null : 0;

    // Initialize UI
    this.ui = new LabUI({
      onStartLab: () => this.startLab(),
      onSelectScenario: (id) => this.selectScenario(id),
      onSelectAlgorithm: (algo) => this.selectAlgorithm(algo),
      onRunAlgorithm: () => this.runCurrentAlgorithm(),
      onUpdateElectorate: (p) => this.updateElectorateSliders(p),
      onNewElectorate: () => this.randomizeElectorate(),
      onToggleCompare: (open) => this.setCompareOpen(open),
      onToggleGlossary: (open) => this.setGlossaryOpen(open),
      onToggleMute: () => this.toggleMute(),
      onDismissConcept: () => this.dismissConcept(),
      onSkipTutorial: () => this.completeTutorial(),
    });

    // Initialize Canvas stage
    const canvasEl = document.getElementById('lab-canvas') as HTMLCanvasElement;
    this.canvas = new LabCanvas(canvasEl, this.scenario, this.voters, {
      onSound: (sfx) => this.playSfx(sfx),
      onAnimationComplete: (res) => this.onAlgorithmComplete(res),
      onStatusBanner: (txt) => this.ui.setStatusBanner(txt),
    });

    // Initial UI sync
    this.ui.setScore(this.saveData.score);
    this.ui.setMuted(this.audio.isMuted());
    this.ui.setScenarioAndSliders(this.scenario, this.electorateParams);
    this.ui.setTitleVisible(true);
    this.syncUI();

    // Auto-save hook
    registerAutoSave(() => ({ ballot_math_lab_v1: this.saveData }), {
      intervalMs: 12000,
    });

    // Preload audio buffers quietly in background
    void this.audio.load(AUDIO_TRACKS).then(() => {
      this.audioLoaded = true;
      if (this.audioUnlocked && !this.audio.isMuted() && this.screen === 'playing') {
        this.audio.playBgm('bgm', { loop: true, fadeMs: 600 });
      }
    });

    // Responsive resize
    window.addEventListener('resize', () => this.canvas.resize());
    window.addEventListener('keydown', (e) => this.onKeyDown(e));

    // Expose deterministic window.game handle
    this.registerWindowHandle();

    // Start animation loop
    this.lastTime = performance.now();
    this.rafId = requestAnimationFrame((t) => this.loop(t));
  }

  private unlockAudio(): void {
    if (this.audioUnlocked) return;
    this.audioUnlocked = true;
    try {
      this.audio.unlock();
      if (this.audioLoaded && !this.audio.isMuted()) {
        this.audio.playBgm('bgm', { loop: true, fadeMs: 600 });
      }
    } catch {
      // Ignore audio unlock errors in headless browsers
    }
  }

  private playSfx(key: string): void {
    if (!this.audioUnlocked || this.audio.isMuted()) return;
    try {
      this.audio.playSfx(key, { jitter: 0.04 });
    } catch {
      // Safe fallback
    }
  }

  private toggleMute(): void {
    this.unlockAudio();
    this.audio.toggleMute();
    this.ui.setMuted(this.audio.isMuted());
    if (!this.audio.isMuted() && this.audioLoaded) {
      this.audio.playBgm('bgm', { loop: true, fadeMs: 400 });
    }
  }

  public startLab(): void {
    this.unlockAudio();
    this.playSfx('click');
    this.screen = 'playing';
    this.ui.setTitleVisible(false);
    this.canvas.resize();
    this.syncUI();
    this.updateWindowState();
  }

  public selectScenario(scenarioId: string): void {
    const found = SCENARIOS.find((s) => s.id === scenarioId);
    if (!found) return;
    this.unlockAudio();
    this.playSfx('tab');

    this.scenario = found;
    this.saveData.scenarioId = found.id;
    this.electorateParams = {
      spoilerSplit: found.defaultSpoilerSplit,
      polarization: found.defaultPolarization,
      seed: this.electorateParams.seed,
    };
    this.rebuildElectorate();
    this.persist();
  }

  private updateElectorateSliders(params: ElectorateParams): void {
    this.electorateParams = {
      spoilerSplit: params.spoilerSplit,
      polarization: params.polarization,
      seed: this.electorateParams.seed,
    };
    this.rebuildElectorate();
  }

  private randomizeElectorate(): void {
    this.unlockAudio();
    this.playSfx('click');
    this.electorateParams = {
      ...this.electorateParams,
      seed: this.electorateParams.seed + 37,
    };
    this.rebuildElectorate();
  }

  private rebuildElectorate(): void {
    this.voters = generateElectorate(this.electorateParams);
    this.resultsByAlgo = {};
    this.scoredAlgorithmsForCurrentElectorate.clear();
    this.ui.setScenarioAndSliders(this.scenario, this.electorateParams);
    this.canvas.setElectorate(this.scenario, this.voters);
    this.syncUI();
    this.updateWindowState();
  }

  public selectAlgorithm(algo: AlgorithmId): void {
    this.unlockAudio();
    this.playSfx('tab');
    this.activeAlgorithm = algo;
    this.canvas.previewAlgorithm(algo);

    // If tutorial step 1 asked for RCV, advance immediately by running RCV!
    if (this.tutorialStep === 1 && algo === 'rcv') {
      this.syncUI();
      this.runCurrentAlgorithm();
      return;
    }

    // If already run on this electorate, show its result cleanly
    const existing = this.resultsByAlgo[algo];
    if (existing) {
      this.canvas.startAlgorithmAnimation(existing);
    }

    this.syncUI();
    this.updateWindowState();
  }

  public runCurrentAlgorithm(): void {
    this.unlockAudio();
    this.playSfx('click');
    const result = runAlgorithm(
      this.activeAlgorithm,
      this.voters,
      this.electorateParams.seed
    );
    this.resultsByAlgo[this.activeAlgorithm] = result;
    this.canvas.startAlgorithmAnimation(result);
    this.syncUI();
    this.updateWindowState();
  }

  private onAlgorithmComplete(res: AlgorithmResult): void {
    // Award Lab Insight Points once per algorithm per electorate
    if (!this.scoredAlgorithmsForCurrentElectorate.has(res.algorithm)) {
      this.scoredAlgorithmsForCurrentElectorate.add(res.algorithm);
      this.saveData.score += 25;

      // Bonus for completing all 4 algorithms on a scenario!
      if (Object.keys(this.resultsByAlgo).length === 4) {
        if (!this.saveData.completedScenarios.includes(this.scenario.id)) {
          this.saveData.completedScenarios.push(this.scenario.id);
          this.saveData.score += 100;
        }
      }
      this.ui.setScore(this.saveData.score);
      this.persist();
    }

    // Advance guided tutorial naturally
    if (this.tutorialStep === 0 && res.algorithm === 'fptp') {
      this.tutorialStep = 1;
    } else if (this.tutorialStep === 1 && res.algorithm === 'rcv') {
      this.tutorialStep = 2;
    }

    // Trigger automatic plain-language concept pop-up on first encounter
    const conceptId = ALGORITHM_META[res.algorithm].conceptId;
    if (!this.saveData.seenConcepts.includes(conceptId)) {
      this.openConceptPopup(conceptId);
    }

    this.syncUI();
    this.updateWindowState();
  }

  private openConceptPopup(conceptId: string): void {
    const entry = CONCEPTS[conceptId];
    if (!entry) return;
    this.saveData.seenConcepts.push(conceptId);
    this.activeConceptId = conceptId;
    this.playSfx('popup');
    this.ui.showConceptPopup(entry);
    this.persist();
    this.updateWindowState();
  }

  private dismissConcept(): void {
    this.playSfx('click');
    this.activeConceptId = null;
    this.ui.hideConceptPopup();
    this.updateWindowState();
  }

  public setCompareOpen(open: boolean): void {
    this.unlockAudio();
    this.playSfx('click');
    this.compareOpen = open;
    if (open) {
      this.ui.showCompareModal(this.scenario, this.resultsByAlgo);
      if (this.tutorialStep === 2) {
        this.tutorialStep = 3;
        this.saveData.tutorialCompleted = true;
        this.persist();
      }
      if (
        Object.keys(this.resultsByAlgo).length >= 2 &&
        !this.saveData.seenConcepts.includes('voter-regret')
      ) {
        // Show voter-regret explanation right after closing or immediately if not seen
        this.saveData.seenConcepts.push('voter-regret');
        this.persist();
      }
    } else {
      this.ui.hideCompareModal();
    }
    this.syncUI();
    this.updateWindowState();
  }

  private setGlossaryOpen(open: boolean): void {
    this.unlockAudio();
    this.playSfx('click');
    this.glossaryOpen = open;
    this.ui.setGlossaryVisible(open);
  }

  private completeTutorial(): void {
    this.playSfx('click');
    this.tutorialStep = null;
    this.saveData.tutorialCompleted = true;
    this.persist();
    this.syncUI();
    this.updateWindowState();
  }

  private syncUI(): void {
    const highlightAlgo: AlgorithmId | null =
      this.tutorialStep === 1 ? 'rcv' : null;
    this.ui.renderAlgorithmTabs(
      this.activeAlgorithm,
      this.resultsByAlgo,
      highlightAlgo
    );
    this.ui.renderResultCard(
      this.scenario,
      this.activeAlgorithm,
      this.resultsByAlgo[this.activeAlgorithm] || null
    );
    this.ui.updateTutorial(this.screen === 'playing' ? this.tutorialStep : null);
    this.ui.setRunButtonHighlight(
      this.screen === 'playing' &&
        this.tutorialStep === 0 &&
        !this.resultsByAlgo.fptp
    );
    this.ui.setCompareButtonHighlight(
      this.screen === 'playing' && this.tutorialStep === 2
    );
  }

  private persist(): void {
    void saveState('ballot_math_lab_v1', this.saveData).catch(() => {});
  }

  private onKeyDown(e: KeyboardEvent): void {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) {
      return;
    }
    if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      this.startLab();
      return;
    }
    if (e.key === 'Escape') {
      if (this.activeConceptId) this.dismissConcept();
      else if (this.compareOpen) this.setCompareOpen(false);
      else if (this.glossaryOpen) this.setGlossaryOpen(false);
      return;
    }
    if (this.screen !== 'playing') return;

    if (e.key === '1') this.selectAlgorithm('fptp');
    else if (e.key === '2') this.selectAlgorithm('rcv');
    else if (e.key === '3') this.selectAlgorithm('approval');
    else if (e.key === '4') this.selectAlgorithm('assembly');
    else if (e.key === ' ' || e.key === 'Enter') {
      if (this.activeConceptId) {
        e.preventDefault();
        this.dismissConcept();
      } else if (!this.compareOpen && !this.glossaryOpen) {
        e.preventDefault();
        this.runCurrentAlgorithm();
      }
    } else if (e.key.toLowerCase() === 'c') {
      this.setCompareOpen(!this.compareOpen);
    } else if (e.key.toLowerCase() === 'm') {
      this.toggleMute();
    }
  }

  private pollGamepad(): void {
    if (!navigator.getGamepads) return;
    const pads = navigator.getGamepads();
    const gp = pads[0];
    if (!gp) return;

    const pressed = (idx: number) =>
      Boolean(gp.buttons[idx]?.pressed) && !this.prevGamepadButtons[idx];

    if (this.screen === 'title' && pressed(0)) {
      this.startLab();
    } else if (this.screen === 'playing') {
      const order: AlgorithmId[] = ['fptp', 'rcv', 'approval', 'assembly'];
      const curIdx = order.indexOf(this.activeAlgorithm);
      if (pressed(14)) {
        // D-pad left
        this.selectAlgorithm(order[(curIdx + 3) % 4]);
      } else if (pressed(15)) {
        // D-pad right
        this.selectAlgorithm(order[(curIdx + 1) % 4]);
      } else if (pressed(0)) {
        // A button
        if (this.activeConceptId) this.dismissConcept();
        else this.runCurrentAlgorithm();
      } else if (pressed(3)) {
        // Y button
        this.setCompareOpen(!this.compareOpen);
      }
    }

    this.prevGamepadButtons = gp.buttons.map((b) => Boolean(b.pressed));
  }

  private loop(now: number): void {
    const dt = Math.min(0.05, Math.max(0, (now - this.lastTime) / 1000));
    this.lastTime = now;

    this.pollGamepad();
    if (!this.paused) {
      this.canvas.update(dt);
    }
    this.canvas.render();
    this.rafId = requestAnimationFrame((t) => this.loop(t));
  }

  private registerWindowHandle(): void {
    window.game = {
      state: this.buildStateSnapshot(),
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = 1 / 60;
        for (let i = 0; i < steps; i++) {
          this.canvas.update(dt);
        }
        this.canvas.render();
        this.updateWindowState();
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      startLab: () => this.startLab(),
      selectAlgorithm: (algo: AlgorithmId) => this.selectAlgorithm(algo),
      runCurrentAlgorithm: () => this.runCurrentAlgorithm(),
      openCompare: () => this.setCompareOpen(true),
      closeModals: () => {
        if (this.activeConceptId) this.dismissConcept();
        if (this.compareOpen) this.setCompareOpen(false);
        if (this.glossaryOpen) this.setGlossaryOpen(false);
      },
    };
  }

  private buildStateSnapshot() {
    const activeRes = this.resultsByAlgo[this.activeAlgorithm] || null;
    return {
      screen: this.screen,
      score: this.saveData.score,
      lives: 3,
      player: {
        scenarioId: this.scenario.id,
        algorithm: this.activeAlgorithm,
        algorithmsRun: Object.keys(this.resultsByAlgo) as AlgorithmId[],
        tutorialStep: this.tutorialStep ?? -1,
      },
      activePopup: this.activeConceptId,
      compareOpen: this.compareOpen,
      lastWinner: activeRes ? activeRes.winnerId : null,
      voterRegret: activeRes ? activeRes.voterRegret : 0,
      consensusScore: activeRes ? activeRes.consensusScore : 50,
    };
  }

  private updateWindowState(): void {
    if (window.game) {
      window.game.state = this.buildStateSnapshot();
    }
  }
}

const app = new BallotMathLabApp();
void app.init();
