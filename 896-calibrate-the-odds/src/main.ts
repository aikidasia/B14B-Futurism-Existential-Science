import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { SoundController } from './audio';
import { BackgroundCanvas } from './bgCanvas';
import {
  CITY_BUDGET_DIALOG_Y1,
  CITY_BUDGET_DIALOG_Y2,
  CIVIC_PROGRAMS,
  GLOSSARY,
  RANKING_ROUNDS,
  computeLivesSaved,
  computeMarginalLives,
  computeOptimalLives,
} from './data';
import type {
  CivicProgram,
  ExplanationDialog,
  GameScreen,
  GameStateSnapshot,
  PersistedRecords,
  RiskItem,
  YearReportData,
} from './types';

const TOTAL_BUDGET_M = 100;
const STEP_M = 10;
const DEFAULT_RECORDS: PersistedRecords = {
  bestScore: 0,
  bestLivesSaved: 0,
  yearsCompleted: 0,
};

class CalibrateOddsGame {
  private bg: BackgroundCanvas;
  private sound: SoundController;
  private stageEl: HTMLElement;
  private hudBarEl: HTMLElement;
  private hudPhaseEl: HTMLElement;
  private hudScoreEl: HTMLElement;
  private hudLivesEl: HTMLElement;
  private muteBtnEl: HTMLButtonElement;
  private glossaryBtnEl: HTMLButtonElement;
  private modalBackdropEl: HTMLElement;
  private modalCardEl: HTMLElement;

  // Game state
  private screen: GameScreen = 'title';
  private year: 1 | 2 = 1;
  private roundIndex = 0;
  private currentOrder: RiskItem[] = [];
  private tutorialStep = 0; // 0 = intro, 1 = reordered at least once, 2 = revealed
  private calibrationScore = 0;
  private totalPossiblePairs = 0;
  private correctPairsTotal = 0;
  private lastRoundPoints = 0;
  private lastRoundExact = 0;

  // City budget state
  private allocations: Record<string, number> = {};
  private selectedProgramId: string = CIVIC_PROGRAMS[0].id;
  private totalLivesSaved = 0;
  private lastYearReport: YearReportData | null = null;

  // Dialog & drag state
  private activeDialog: ExplanationDialog | null = null;
  private glossaryOpen = false;
  private seenDialogs = new Set<string>();
  private dragIndex: number | null = null;
  private records: PersistedRecords = { ...DEFAULT_RECORDS };
  private isCoarsePointer = false;

  constructor() {
    const canvas = document.getElementById('bg-canvas') as HTMLCanvasElement;
    this.bg = new BackgroundCanvas(canvas);
    this.sound = new SoundController();

    this.stageEl = document.getElementById('stage')!;
    this.hudBarEl = document.getElementById('hud-bar')!;
    this.hudPhaseEl = document.getElementById('hud-phase')!;
    this.hudScoreEl = document.getElementById('hud-score')!;
    this.hudLivesEl = document.getElementById('hud-lives')!;
    this.muteBtnEl = document.getElementById('btn-mute') as HTMLButtonElement;
    this.glossaryBtnEl = document.getElementById('btn-glossary') as HTMLButtonElement;
    this.modalBackdropEl = document.getElementById('modal-backdrop')!;
    this.modalCardEl = document.getElementById('modal-card')!;

    this.isCoarsePointer = window.matchMedia?.('(pointer: coarse)').matches ?? false;

    this.bindGlobalControls();
    this.exposeWindowHandle();
    this.bg.start();
    this.hydrateRecords();
    this.render();
  }

  private async hydrateRecords(): Promise<void> {
    try {
      const saved = await loadState<PersistedRecords>('calibrate_odds_records', DEFAULT_RECORDS);
      if (saved && typeof saved === 'object') {
        this.records = {
          bestScore: Number.isFinite(saved.bestScore) ? saved.bestScore : 0,
          bestLivesSaved: Number.isFinite(saved.bestLivesSaved) ? saved.bestLivesSaved : 0,
          yearsCompleted: Number.isFinite(saved.yearsCompleted) ? saved.yearsCompleted : 0,
        };
        if (this.screen === 'title') {
          this.render();
        }
      }
    } catch {
      // Non-fatal fallback
    }
  }

  private async persistRecords(): Promise<void> {
    const score = this.computeTotalScore();
    this.records = {
      bestScore: Math.max(this.records.bestScore, score),
      bestLivesSaved: Math.max(this.records.bestLivesSaved, this.totalLivesSaved),
      yearsCompleted: Math.max(this.records.yearsCompleted, this.year),
    };
    try {
      await saveState('calibrate_odds_records', this.records);
    } catch {
      // Non-fatal fallback
    }
  }

  private bindGlobalControls(): void {
    const unlockOnce = () => {
      this.sound.unlockAndStart();
      this.updateMuteLabel();
    };
    window.addEventListener('pointerdown', unlockOnce, { once: true });
    window.addEventListener('keydown', unlockOnce, { once: true });

    this.muteBtnEl.addEventListener('click', () => {
      this.sound.unlockAndStart();
      this.sound.toggleMute();
      this.updateMuteLabel();
    });

    this.glossaryBtnEl.addEventListener('click', () => {
      this.sound.play('pickup', 1.1);
      this.glossaryOpen = true;
      this.renderModal();
    });

    this.modalBackdropEl.addEventListener('click', (e) => {
      if (e.target === this.modalBackdropEl && this.glossaryOpen) {
        this.glossaryOpen = false;
        this.renderModal();
      }
    });

    window.addEventListener('keydown', (e) => {
      if (this.glossaryOpen || this.activeDialog) {
        if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.dismissDialog();
        }
        return;
      }

      if ((e.key === 'Enter' || e.key === ' ') && this.screen === 'title') {
        e.preventDefault();
        this.startNewGame();
      } else if (this.screen === 'ranking') {
        if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
          e.preventDefault();
          this.moveCard(this.currentOrder.length - 1, 0);
        } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
          e.preventDefault();
          this.moveCard(0, this.currentOrder.length - 1);
        } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
          e.preventDefault();
          this.moveCard(0, Math.min(1, this.currentOrder.length - 1));
        } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
          e.preventDefault();
          this.moveCard(Math.min(1, this.currentOrder.length - 1), 0);
        } else if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.revealCurrentRound();
        }
      } else if (this.screen === 'reveal') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.advanceFromReveal();
        }
      } else if (this.screen === 'citymap') {
        if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
          e.preventDefault();
          this.allocateBudget(this.selectedProgramId, STEP_M);
        } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
          e.preventDefault();
          this.allocateBudget(this.selectedProgramId, -STEP_M);
        }
      }
    });
  }

  private updateMuteLabel(): void {
    const muted = this.sound.isMuted();
    this.muteBtnEl.textContent = muted ? 'Muted' : 'Sound On';
  }

  private getAvailablePrograms(): CivicProgram[] {
    return CIVIC_PROGRAMS.filter((p) => p.availableFromYear <= this.year);
  }

  private getBudgetSpentM(): number {
    return Object.values(this.allocations).reduce((sum, v) => sum + v, 0);
  }

  private getBudgetRemainingM(): number {
    return Math.max(0, TOTAL_BUDGET_M - this.getBudgetSpentM());
  }

  private getCurrentYearLivesSaved(): number {
    return this.getAvailablePrograms().reduce(
      (sum, p) => sum + computeLivesSaved(p, this.allocations[p.id] || 0),
      0,
    );
  }

  private getAccuracyPct(): number {
    if (this.totalPossiblePairs <= 0) return 100;
    return Math.round((this.correctPairsTotal / this.totalPossiblePairs) * 100);
  }

  private computeTotalScore(): number {
    return this.calibrationScore + Math.round(this.totalLivesSaved * 0.25);
  }

  private getRankTitle(): string {
    const score = this.computeTotalScore();
    if (score >= 1800) return 'Chief Risk Strategist';
    if (score >= 1100) return 'Senior Data Forecaster';
    if (score >= 500) return 'Risk Literacy Analyst';
    return 'Junior Compass Trainee';
  }

  public getStateSnapshot(): GameStateSnapshot {
    return {
      screen: this.screen,
      score: this.computeTotalScore(),
      lives: this.totalLivesSaved + (this.screen === 'citymap' ? this.getCurrentYearLivesSaved() : 0),
      year: this.year,
      roundIndex: this.roundIndex,
      totalRounds: RANKING_ROUNDS.length,
      calibrationScore: this.calibrationScore,
      budgetRemainingM: this.getBudgetRemainingM(),
      totalBudgetM: TOTAL_BUDGET_M,
      livesSavedThisYear: this.getCurrentYearLivesSaved(),
      totalLivesSaved: this.totalLivesSaved,
      tutorialStep: this.tutorialStep,
      dialogOpen: Boolean(this.activeDialog || this.glossaryOpen),
      muted: this.sound.isMuted(),
      player: {
        rankTitle: this.getRankTitle(),
        accuracyPct: this.getAccuracyPct(),
      },
    };
  }

  private exposeWindowHandle(): void {
    window.game = {
      state: this.getStateSnapshot(),
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        for (let i = 0; i < steps; i++) {
          this.bg.step(1 / 60);
        }
        this.bg.draw();
        this.syncHandleState();
      },
      pause: () => this.bg.setPaused(true),
      resume: () => this.bg.setPaused(false),
      startGame: () => this.startNewGame(),
      dismissDialog: () => this.dismissDialog(),
      revealCurrentRound: () => this.revealCurrentRound(),
      advanceFromReveal: () => this.advanceFromReveal(),
      allocateBudget: (programId: string, deltaM: number) => this.allocateBudget(programId, deltaM),
      publishYearReport: () => this.publishYearReport(),
    };
  }

  private syncHandleState(): void {
    if (window.game) {
      window.game.state = this.getStateSnapshot();
    }
  }

  public startNewGame(): void {
    this.sound.unlockAndStart();
    this.sound.play('pickup', 1.0);
    this.year = 1;
    this.roundIndex = 0;
    this.calibrationScore = 0;
    this.totalPossiblePairs = 0;
    this.correctPairsTotal = 0;
    this.totalLivesSaved = 0;
    this.tutorialStep = 0;
    this.seenDialogs.clear();
    this.allocations = {};
    this.lastYearReport = null;
    this.bg.setMode('play');
    this.enterRankingRound(0);
  }

  private enterRankingRound(idx: number): void {
    this.roundIndex = idx;
    const round = RANKING_ROUNDS[idx];
    this.year = round.year;
    // Start in intentionally "media fear" order (most dramatic on top!) so players actively calibrate
    this.currentOrder = [...round.items].sort((a, b) => b.mediaFear - a.mediaFear);
    this.screen = 'ranking';

    if (round.conceptDialog && !this.seenDialogs.has(round.conceptDialog.id)) {
      this.seenDialogs.add(round.conceptDialog.id);
      this.activeDialog = round.conceptDialog;
    }

    this.render();
  }

  private moveCard(fromIndex: number, toIndex: number): void {
    if (this.screen !== 'ranking') return;
    if (fromIndex === toIndex || toIndex < 0 || toIndex >= this.currentOrder.length) return;
    const [moved] = this.currentOrder.splice(fromIndex, 1);
    this.currentOrder.splice(toIndex, 0, moved);
    if (this.roundIndex === 0 && this.tutorialStep === 0) {
      this.tutorialStep = 1;
    }
    this.sound.play('drop', 1.0 + toIndex * 0.05);
    this.render();
  }

  public revealCurrentRound(): void {
    if (this.screen !== 'ranking') return;
    const trueSorted = [...this.currentOrder].sort((a, b) => b.annualDeaths - a.annualDeaths);

    // Count pairwise ranking accuracy (Kendall tau style) + exact position matches
    let pairsTotal = 0;
    let pairsCorrect = 0;
    for (let i = 0; i < this.currentOrder.length; i++) {
      for (let j = i + 1; j < this.currentOrder.length; j++) {
        pairsTotal++;
        if (this.currentOrder[i].annualDeaths >= this.currentOrder[j].annualDeaths) {
          pairsCorrect++;
        }
      }
    }
    let exactMatches = 0;
    for (let i = 0; i < this.currentOrder.length; i++) {
      if (this.currentOrder[i].id === trueSorted[i].id) {
        exactMatches++;
      }
    }

    this.totalPossiblePairs += pairsTotal;
    this.correctPairsTotal += pairsCorrect;

    const roundRatio = pairsTotal > 0 ? pairsCorrect / pairsTotal : 1;
    const points = Math.round(roundRatio * 200) + exactMatches * 40;
    this.lastRoundPoints = points;
    this.lastRoundExact = exactMatches;
    this.calibrationScore += points;
    if (this.roundIndex === 0) {
      this.tutorialStep = 2;
    }

    this.screen = 'reveal';
    this.sound.play(roundRatio >= 0.8 ? 'correct' : 'surprise');
    this.sound.play('reveal', 1.0);
    this.bg.burst(window.innerWidth * 0.5, window.innerHeight * 0.32, roundRatio >= 0.8 ? 28 : 14);
    this.render();
  }

  public advanceFromReveal(): void {
    if (this.screen !== 'reveal') return;
    this.sound.play('pickup', 1.08);
    // After Round 2 (index 1), unlock Year 1 City Map!
    // After Round 4 (index 3), unlock Year 2 City Map!
    if (this.roundIndex === 1) {
      this.enterCityMap(1);
    } else if (this.roundIndex === 3) {
      this.enterCityMap(2);
    } else {
      this.enterRankingRound(this.roundIndex + 1);
    }
  }

  private enterCityMap(year: 1 | 2): void {
    this.year = year;
    this.screen = 'citymap';
    this.allocations = {};
    const available = this.getAvailablePrograms();
    for (const p of available) {
      this.allocations[p.id] = 0;
    }
    this.selectedProgramId = available[0].id;

    const dialog = year === 1 ? CITY_BUDGET_DIALOG_Y1 : CITY_BUDGET_DIALOG_Y2;
    if (!this.seenDialogs.has(dialog.id)) {
      this.seenDialogs.add(dialog.id);
      this.activeDialog = dialog;
    }
    this.render();
  }

  public allocateBudget(programId: string, deltaM: number): void {
    if (this.screen !== 'citymap') return;
    const program = this.getAvailablePrograms().find((p) => p.id === programId);
    if (!program) return;

    const current = this.allocations[programId] || 0;
    const rem = this.getBudgetRemainingM();
    let next = current + deltaM;
    if (deltaM > 0) {
      next = Math.min(current + rem, next);
    }
    next = Math.max(0, Math.min(TOTAL_BUDGET_M, next));
    if (next === current) return;

    const beforeLives = computeLivesSaved(program, current);
    const afterLives = computeLivesSaved(program, next);
    const gainedLives = afterLives - beforeLives;

    this.allocations[programId] = next;
    this.selectedProgramId = programId;
    this.sound.play(deltaM > 0 ? 'budgetUp' : 'budgetDown', 0.95 + (next / TOTAL_BUDGET_M) * 0.25);

    this.render();

    if (gainedLives > 0) {
      this.spawnMapPopup(program, `+${gainedLives.toLocaleString()} lives`);
    }
  }

  private spawnMapPopup(program: CivicProgram, text: string): void {
    const mapStage = document.querySelector('.map-stage');
    if (!mapStage) return;
    const pop = document.createElement('div');
    pop.className = 'map-float-pop';
    pop.textContent = text;
    pop.style.left = `${program.mapX}%`;
    pop.style.top = `${program.mapY}%`;
    mapStage.appendChild(pop);
    window.setTimeout(() => pop.remove(), 1100);
  }

  public publishYearReport(): void {
    if (this.screen !== 'citymap') return;
    const available = this.getAvailablePrograms();
    const livesSaved = this.getCurrentYearLivesSaved();
    const maxPossibleLives = computeOptimalLives(available, TOTAL_BUDGET_M, STEP_M);
    const efficiencyPct = maxPossibleLives > 0 ? Math.min(100, Math.round((livesSaved / maxPossibleLives) * 100)) : 0;
    const calibrationPct = this.getAccuracyPct();

    // Find top program
    let topProgram = available[0];
    let topLives = 0;
    for (const p of available) {
      const l = computeLivesSaved(p, this.allocations[p.id] || 0);
      if (l > topLives) {
        topLives = l;
        topProgram = p;
      }
    }

    const sharkSpend = this.allocations['shark-buoys'] || 0;
    const unspent = this.getBudgetRemainingM();

    let grade = 'B';
    if (efficiencyPct >= 92 && calibrationPct >= 80) grade = 'A+';
    else if (efficiencyPct >= 82) grade = 'A';
    else if (efficiencyPct >= 68) grade = 'B+';
    else if (efficiencyPct >= 52) grade = 'B';
    else grade = 'C';

    let headline = `Harborview Saves ${livesSaved.toLocaleString()} Lives With Data-Driven Plan`;
    let subheadline = `Civic analysts focused funding on quiet, high-probability health risks.`;
    if (efficiencyPct >= 90) {
      headline = `Record Impact: ${livesSaved.toLocaleString()} Lives Saved in Year ${this.year}!`;
      subheadline = `By resisting headline panic, Harborview achieved ${efficiencyPct}% budget efficiency.`;
    } else if (sharkSpend >= 30) {
      headline = `Beach Buoys Make TV News, But Quiet Risks Stay Unfunded`;
      subheadline = `Spending $${sharkSpend}M on shark sonar left fewer dollars for high-impact health programs.`;
    } else if (unspent >= 30) {
      headline = `City Leaves $${unspent}M Unspent While Saving ${livesSaved.toLocaleString()} Lives`;
      subheadline = `Allocating the full $100M budget next year could protect hundreds more residents.`;
    }

    const highlights: string[] = [
      `Top initiative: ${topProgram.name} saved ${topLives.toLocaleString()} estimated lives.`,
      `Calibration Accuracy across ranking rounds: ${calibrationPct}%.`,
    ];
    if (sharkSpend === 0) {
      highlights.push('Zero headline trap: You avoided overspending on ultra-rare shark buoys!');
    } else {
      highlights.push(
        `Shark Buoys received $${sharkSpend}M (${computeLivesSaved(
          CIVIC_PROGRAMS.find((p) => p.id === 'shark-buoys')!,
          sharkSpend,
        )} lives saved—showing how low-probability risks have low cost-effectiveness).`,
      );
    }

    this.totalLivesSaved += livesSaved;
    this.lastYearReport = {
      year: this.year,
      headline,
      subheadline,
      livesSaved,
      maxPossibleLives,
      budgetEfficiencyPct: efficiencyPct,
      calibrationAccuracyPct: calibrationPct,
      grade,
      highlights,
      topProgramName: topProgram.name,
      topProgramLives: topLives,
    };

    this.screen = 'report';
    this.sound.play('milestone');
    this.bg.burst(window.innerWidth * 0.35, window.innerHeight * 0.28, 26);
    this.bg.burst(window.innerWidth * 0.65, window.innerHeight * 0.28, 26);
    this.persistRecords();
    this.render();
  }

  public dismissDialog(): void {
    this.activeDialog = null;
    this.glossaryOpen = false;
    this.sound.play('pickup', 1.12);
    this.renderModal();
    this.syncHandleState();
  }

  private render(): void {
    this.renderHud();
    if (this.screen === 'title') {
      this.renderTitle();
    } else if (this.screen === 'ranking' || this.screen === 'reveal') {
      this.renderRankingOrReveal();
    } else if (this.screen === 'citymap') {
      this.renderCityMap();
    } else if (this.screen === 'report') {
      this.renderReport();
    }
    this.renderModal();
    this.syncHandleState();
  }

  private renderHud(): void {
    if (this.screen === 'title') {
      this.hudBarEl.classList.add('hidden');
      return;
    }
    this.hudBarEl.classList.remove('hidden');

    let phaseText = `Year ${this.year} • Round ${this.roundIndex + 1}/${RANKING_ROUNDS.length}`;
    if (this.screen === 'citymap') phaseText = `Year ${this.year} • City Map Budget`;
    if (this.screen === 'report') phaseText = `Year ${this.year} • Milestone Report`;

    this.hudPhaseEl.textContent = phaseText;
    this.hudScoreEl.textContent = this.computeTotalScore().toLocaleString();
    const liveTotal =
      this.totalLivesSaved + (this.screen === 'citymap' ? this.getCurrentYearLivesSaved() : 0);
    this.hudLivesEl.textContent = liveTotal.toLocaleString();
    this.updateMuteLabel();
  }

  private renderTitle(): void {
    const recordHtml =
      this.records.bestScore > 0
        ? `<div class="record-line">Personal Best: ${this.records.bestScore.toLocaleString()} pts • ${this.records.bestLivesSaved.toLocaleString()} lives saved</div>`
        : `<div class="record-line">Interactive K–12 Risk Literacy & Civic Budget Simulation</div>`;

    this.stageEl.innerHTML = `
      <section class="title-wrap">
        <div class="eyebrow-badge">Risk-Literacy Compass</div>
        <h1 class="title-heading">Calibrate the Odds</h1>
        <p class="title-sub">
          Dramatic headlines make rare dangers feel terrifying while quiet, everyday risks fade into the background.
          Rank real-world hazards, reveal verified data bars, and invest your city's safety budget to save the most lives.
        </p>
        <div class="title-showcase">
          <div class="showcase-chip">
            <img src="assets/sprites/icon_shark.png" alt="Shark Attacks" />
            <div>
              <span class="chip-name">Shark Attacks</span>
              <span class="chip-tag">High Headline Fear</span>
            </div>
          </div>
          <div class="showcase-chip">
            <img src="assets/sprites/icon_mosquito.png" alt="Mosquito Illness" />
            <div>
              <span class="chip-name">Mosquito Illness</span>
              <span class="chip-tag quiet">High Annual Impact</span>
            </div>
          </div>
          <div class="showcase-chip">
            <img src="assets/sprites/icon_heart.png" alt="Heart Health" />
            <div>
              <span class="chip-name">Heart Health</span>
              <span class="chip-tag quiet">Top Global Priority</span>
            </div>
          </div>
        </div>
        <button id="btn-start" class="primary-btn" type="button">Start Practice Round →</button>
        ${recordHtml}
      </section>
    `;

    document.getElementById('btn-start')?.addEventListener('click', () => this.startNewGame());
  }

  private renderRankingOrReveal(): void {
    const round = RANKING_ROUNDS[this.roundIndex];
    const isReveal = this.screen === 'reveal';
    const trueSorted = [...round.items].sort((a, b) => b.annualDeaths - a.annualDeaths);
    const maxDeaths = Math.max(...round.items.map((r) => r.annualDeaths), 1);

    // Log-blended visual bar width so both 10/yr and 700,000/yr remain visually startling and readable
    const computeBarPct = (deaths: number): number => {
      if (deaths <= 0) return 2;
      const ratio = deaths / maxDeaths;
      // Blend linear + subtle root so huge disparities look genuinely shocking!
      return Math.max(3, Math.min(100, Math.round(Math.pow(ratio, 0.35) * 100)));
    };

    const actionHint = this.isCoarsePointer
      ? 'Tap ▲ or ▼ on a card to reorder'
      : 'Drag cards (or click ▲ / ▼) to rank from HIGHEST (#1) to LOWEST';

    let tutorialHtml = '';
    if (round.isTutorial && !isReveal) {
      const stepLabel = this.tutorialStep === 0 ? 'PRACTICE • STEP 1' : 'PRACTICE • STEP 2';
      const stepMsg =
        this.tutorialStep === 0
          ? `<strong>Probability</strong> = how likely an event is per year. Put the BIGGEST annual risk at #1 (${actionHint}).`
          : `Great reorder! Now click <strong>Reveal Data</strong> to compare Media Fear vs. Real Annual Impact.`;
      tutorialHtml = `
        <div class="tutorial-banner">
          <span class="tutorial-step-pill">${stepLabel}</span>
          <span>${stepMsg}</span>
        </div>
      `;
    }

    const cardsHtml = this.currentOrder
      .map((item, idx) => {
        const trueRank = trueSorted.findIndex((t) => t.id === item.id) + 1;
        const matched = trueRank === idx + 1;
        const rankLabel = idx === 0 ? 'Highest' : idx === this.currentOrder.length - 1 ? 'Lowest' : 'Middle';
        const rankClass = idx === 0 ? 'high' : idx === this.currentOrder.length - 1 ? 'low' : '';

        const cardStateClass = isReveal
          ? matched
            ? 'revealed-match'
            : 'revealed-miss'
          : 'draggable';

        const controlsHtml = isReveal
          ? `<span class="match-badge ${matched ? 'good' : 'info'}">${
              matched ? `✓ Exact #${trueRank}` : `Actual #${trueRank}`
            }</span>`
          : `
            <div class="reorder-controls">
              <button class="move-btn" data-move-up="${idx}" type="button" aria-label="Move ${item.name} up" ${
                idx === 0 ? 'disabled' : ''
              }>▲</button>
              <button class="move-btn" data-move-down="${idx}" type="button" aria-label="Move ${item.name} down" ${
                idx === this.currentOrder.length - 1 ? 'disabled' : ''
              }>▼</button>
              <span class="drag-grip" aria-hidden="true">⋮⋮</span>
            </div>
          `;

        const revealBarsHtml = isReveal
          ? `
            <div class="bars-panel">
              <div class="bar-row">
                <span class="bar-label">Media Fear</span>
                <div class="bar-track"><div class="bar-fill fear" style="width:${item.mediaFear}%"></div></div>
                <span class="bar-val">${item.mediaFear}/100</span>
              </div>
              <div class="bar-row">
                <span class="bar-label">Actual Impact</span>
                <div class="bar-track"><div class="bar-fill actual" style="width:${computeBarPct(item.annualDeaths)}%"></div></div>
                <span class="bar-val">${item.annualLabel}</span>
              </div>
              <div class="reveal-fact"><strong>Why?</strong> ${item.factNote}</div>
            </div>
          `
          : '';

        return `
          <article class="risk-card ${cardStateClass}" data-index="${idx}" draggable="${!isReveal}">
            <div class="risk-card-top">
              <div class="rank-badge ${rankClass}">
                <span class="rank-num">#${idx + 1}</span>
                <span class="rank-tag">${rankLabel}</span>
              </div>
              <img class="risk-icon" src="${item.icon}" alt="${item.name}" />
              <div class="risk-info">
                <h3 class="risk-name">${item.name}</h3>
                <p class="risk-clue">${
                  isReveal ? item.oddsSummary : `Headline Fear Index: ${item.mediaFear}/100 — Rank by real annual risk!`
                }</p>
              </div>
              ${controlsHtml}
            </div>
            ${revealBarsHtml}
          </article>
        `;
      })
      .join('');

    const nextLabel =
      this.roundIndex === 1
        ? 'Unlock Harborview City Map →'
        : this.roundIndex === 3
          ? 'Open Year 2 City Budget →'
          : 'Next Round →';

    const footerSummary = isReveal
      ? `<strong>Calibration Result:</strong> +${this.lastRoundPoints} pts (${this.lastRoundExact}/${round.items.length} exact rank matches). Notice how dramatic headlines flip our instincts!`
      : `Top card (#1) = <strong>Most people affected per year</strong>. Bottom card = <strong>Rarest</strong>.`;

    this.stageEl.innerHTML = `
      <section class="round-container">
        <div class="round-header">
          <div>
            <h2 class="round-title">${round.title}</h2>
            <p class="round-sub">${round.subtitle}</p>
          </div>
          <span class="hud-pill">Year ${round.year} • Round ${round.roundNumber}/${RANKING_ROUNDS.length}</span>
        </div>
        ${tutorialHtml}
        <div class="cards-list" id="cards-list">
          ${cardsHtml}
        </div>
        <div class="round-footer">
          <div class="round-summary-text">${footerSummary}</div>
          ${
            isReveal
              ? `<button id="btn-next-round" class="primary-btn sage" type="button">${nextLabel}</button>`
              : `<button id="btn-reveal" class="primary-btn coral" type="button">Reveal Data</button>`
          }
        </div>
      </section>
    `;

    // Bind button & drag handlers
    if (!isReveal) {
      document.getElementById('btn-reveal')?.addEventListener('click', () => this.revealCurrentRound());
      this.stageEl.querySelectorAll<HTMLButtonElement>('[data-move-up]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const i = Number(btn.dataset.moveUp);
          this.moveCard(i, i - 1);
        });
      });
      this.stageEl.querySelectorAll<HTMLButtonElement>('[data-move-down]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const i = Number(btn.dataset.moveDown);
          this.moveCard(i, i + 1);
        });
      });

      this.stageEl.querySelectorAll<HTMLElement>('.risk-card.draggable').forEach((card) => {
        const idx = Number(card.dataset.index);
        card.addEventListener('dragstart', () => {
          this.dragIndex = idx;
          card.classList.add('dragging');
          this.sound.play('pickup', 1.0);
        });
        card.addEventListener('dragend', () => {
          card.classList.remove('dragging');
          this.dragIndex = null;
        });
        card.addEventListener('dragover', (e) => {
          e.preventDefault();
          card.classList.add('drag-over');
        });
        card.addEventListener('dragleave', () => {
          card.classList.remove('drag-over');
        });
        card.addEventListener('drop', (e) => {
          e.preventDefault();
          card.classList.remove('drag-over');
          if (this.dragIndex !== null && this.dragIndex !== idx) {
            this.moveCard(this.dragIndex, idx);
          }
        });
      });
    } else {
      document.getElementById('btn-next-round')?.addEventListener('click', () => this.advanceFromReveal());
    }
  }

  private renderCityMap(): void {
    const programs = this.getAvailablePrograms();
    const remM = this.getBudgetRemainingM();
    const spentM = this.getBudgetSpentM();
    const livesNow = this.getCurrentYearLivesSaved();
    const maxOptLives = computeOptimalLives(programs, TOTAL_BUDGET_M, STEP_M);
    const effPct = maxOptLives > 0 ? Math.min(100, Math.round((livesNow / maxOptLives) * 100)) : 0;

    const pinsHtml = programs
      .map((p) => {
        const funded = this.allocations[p.id] || 0;
        const saved = computeLivesSaved(p, funded);
        const stateCls = funded >= 30 ? 'funded-high' : funded >= 10 ? 'funded-mid' : '';
        const selectedCls = p.id === this.selectedProgramId ? 'selected' : '';
        return `
          <button
            class="map-pin ${stateCls} ${selectedCls}"
            data-pin-id="${p.id}"
            type="button"
            style="left:${p.mapX}%; top:${p.mapY}%;"
            aria-label="${p.name}, $${funded}M invested, ${saved} lives saved"
          >
            <span class="pin-ring">
              <img src="${p.icon}" alt="" />
            </span>
            <span class="pin-tag ${funded >= 20 ? 'safe' : ''}">$${funded}M${saved > 0 ? ` • +${saved}` : ''}</span>
          </button>
        `;
      })
      .join('');

    const maxProgramLives = Math.max(
      ...programs.map((p) => computeLivesSaved(p, 40)),
      1,
    );

    const programsHtml = programs
      .map((p) => {
        const funded = this.allocations[p.id] || 0;
        const saved = computeLivesSaved(p, funded);
        const nextGain = computeMarginalLives(p, funded, STEP_M);
        const barPct = Math.min(100, Math.round((saved / maxProgramLives) * 100));
        const isSelected = p.id === this.selectedProgramId;
        const buzzLabel = p.mediaBuzz === 'High' ? 'Headline Favorite' : p.mediaBuzz === 'Medium' ? 'Moderate News' : 'Quiet Risk';

        return `
          <div class="program-card ${isSelected ? 'selected' : ''}" data-prog-card="${p.id}">
            <div class="program-head">
              <img src="${p.icon}" alt="${p.name}" />
              <div class="program-title-wrap">
                <h4 class="program-name">${p.name}</h4>
                <p class="program-district">${p.district}</p>
              </div>
              <span class="buzz-tag ${p.mediaBuzz === 'High' ? 'high' : ''}">${buzzLabel}</span>
            </div>
            <p class="program-desc">${p.description}</p>
            <div class="mini-bar-track"><div class="mini-bar-fill" style="width:${barPct}%"></div></div>
            <div class="program-controls">
              <div class="alloc-stepper">
                <button class="step-btn minus" data-alloc-id="${p.id}" data-delta="-10" type="button" ${
                  funded < STEP_M ? 'disabled' : ''
                }>−$10M</button>
                <span class="alloc-amount">$${funded}M</span>
                <button class="step-btn plus" data-alloc-id="${p.id}" data-delta="10" type="button" ${
                  remM < STEP_M ? 'disabled' : ''
                }>+$10M</button>
              </div>
              <div class="program-impact">
                <strong>${saved.toLocaleString()} lives</strong>
                <span class="program-marginal">Next $10M: +${nextGain.toLocaleString()}</span>
              </div>
            </div>
          </div>
        `;
      })
      .join('');

    this.stageEl.innerHTML = `
      <section class="city-layout">
        <div class="map-card">
          <div class="map-header">
            <h2 class="map-title">Harborview City — Year ${this.year} Safety Map</h2>
            <span class="hud-pill">Tap any district pin to inspect</span>
          </div>
          <div class="map-stage">
            <img class="city-bg" src="assets/backgrounds/city_map.png" alt="Harborview coastal city map" />
            ${pinsHtml}
          </div>
          <div class="map-legend">
            <div class="legend-dots">
              <span class="legend-item"><span class="dot" style="background:var(--coral)"></span> Unfunded</span>
              <span class="legend-item"><span class="dot" style="background:var(--amber)"></span> Starter ($10–20M)</span>
              <span class="legend-item"><span class="dot" style="background:var(--sage)"></span> Protected ($30M+)</span>
            </div>
            <span>Goal: Save the most real lives per dollar</span>
          </div>
          <button id="btn-publish-report" class="primary-btn sage" type="button" style="width:100%" ${
            spentM === 0 ? 'disabled' : ''
          }>
            ${remM === 0 ? `Publish Year ${this.year} Report →` : `Publish Year ${this.year} Report ($${remM}M unspent)`}
          </button>
        </div>

        <aside class="budget-panel">
          <div class="budget-meter-box">
            <div class="budget-top-row">
              <span class="budget-big">Budget Left: $${remM}M</span>
              <span class="budget-lives">+${livesNow.toLocaleString()} Lives</span>
            </div>
            <div class="bar-row" style="grid-template-columns: 108px 1fr 54px;">
              <span class="bar-label">Impact Score</span>
              <div class="bar-track"><div class="bar-fill actual" style="width:${effPct}%"></div></div>
              <span class="bar-val">${effPct}%</span>
            </div>
          </div>

          <div class="program-list">
            ${programsHtml}
          </div>
        </aside>
      </section>
    `;

    this.stageEl.querySelectorAll<HTMLButtonElement>('[data-pin-id]').forEach((pin) => {
      pin.addEventListener('click', () => {
        const id = pin.dataset.pinId!;
        this.selectedProgramId = id;
        this.sound.play('pickup', 1.1);
        this.render();
      });
    });

    this.stageEl.querySelectorAll<HTMLButtonElement>('[data-alloc-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.allocId!;
        const delta = Number(btn.dataset.delta);
        this.allocateBudget(id, delta);
      });
    });

    document.getElementById('btn-publish-report')?.addEventListener('click', () => this.publishYearReport());
  }

  private renderReport(): void {
    const r = this.lastYearReport;
    if (!r) return;

    // Compare player's lives saved against a "Headline-Driven" budget (spending $60M on Sharks + $40M on Streets)
    const sharkProg = CIVIC_PROGRAMS.find((p) => p.id === 'shark-buoys')!;
    const streetProg = CIVIC_PROGRAMS.find((p) => p.id === 'safe-streets')!;
    const headlineLives = computeLivesSaved(sharkProg, 60) + computeLivesSaved(streetProg, 40);
    const maxScale = Math.max(r.maxPossibleLives, r.livesSaved, headlineLives, 1);

    const playerPct = Math.round((r.livesSaved / maxScale) * 100);
    const headlinePct = Math.round((headlineLives / maxScale) * 100);

    const ctaHtml =
      r.year === 1
        ? `<button id="btn-next-year" class="primary-btn" type="button">Continue to Year 2 →</button>`
        : `<button id="btn-replay" class="primary-btn" type="button">Play Again (New Simulation)</button>`;

    this.stageEl.innerHTML = `
      <article class="newspaper-card">
        <div class="paper-masthead">
          <h2 class="paper-name">The Harborview Chronicle</h2>
          <div class="paper-meta">YEAR ${r.year} CIVIC SAFETY MILESTONE • ANALYST: ${this.getRankTitle().toUpperCase()}</div>
        </div>

        <h3 class="paper-headline">${r.headline}</h3>
        <p class="paper-sub">${r.subheadline}</p>

        <div class="stats-grid">
          <div class="stat-tile">
            <span class="stat-val">${r.livesSaved.toLocaleString()}</span>
            <span class="stat-lbl">Lives Saved (Yr ${r.year})</span>
          </div>
          <div class="stat-tile">
            <span class="stat-val">${r.budgetEfficiencyPct}%</span>
            <span class="stat-lbl">Budget Efficiency</span>
          </div>
          <div class="stat-tile">
            <span class="stat-val">${r.calibrationAccuracyPct}%</span>
            <span class="stat-lbl">Calibration Accuracy</span>
          </div>
          <div class="stat-tile grade">
            <span class="stat-val">${r.grade}</span>
            <span class="stat-lbl">Analyst Grade</span>
          </div>
        </div>

        <div class="compare-box">
          <p class="compare-title">Your Data-Driven Plan vs. Headline-Driven Spending</p>
          <div class="bar-row">
            <span class="bar-label">Your Plan</span>
            <div class="bar-track"><div class="bar-fill actual" style="width:${playerPct}%"></div></div>
            <span class="bar-val">${r.livesSaved.toLocaleString()} lives</span>
          </div>
          <div class="bar-row">
            <span class="bar-label">Headline Plan</span>
            <div class="bar-track"><div class="bar-fill fear" style="width:${headlinePct}%"></div></div>
            <span class="bar-val">${headlineLives.toLocaleString()} lives</span>
          </div>
        </div>

        <ul class="highlights-list">
          ${r.highlights.map((h) => `<li>${h}</li>`).join('')}
        </ul>

        <div class="report-actions">
          ${ctaHtml}
        </div>
      </article>
    `;

    document.getElementById('btn-next-year')?.addEventListener('click', () => {
      this.sound.play('pickup', 1.1);
      this.enterRankingRound(2);
    });
    document.getElementById('btn-replay')?.addEventListener('click', () => this.startNewGame());
  }

  private renderModal(): void {
    const isOpen = this.glossaryOpen || Boolean(this.activeDialog);
    this.stageEl.style.display = isOpen ? 'none' : '';
    if (isOpen) {
      this.hudBarEl.classList.add('hidden');
    } else if (this.screen !== 'title') {
      this.hudBarEl.classList.remove('hidden');
    }

    if (this.glossaryOpen) {
      this.modalBackdropEl.classList.remove('hidden');
      const itemsHtml = Object.values(GLOSSARY)
        .map(
          (g) => `
          <div class="term-box">
            <span class="term-word">${g.word}</span>
            <p class="term-def">${g.definition}</p>
          </div>
        `,
        )
        .join('');

      this.modalCardEl.innerHTML = `
        <div class="eyebrow-badge">Plain-Language Glossary</div>
        <h3 class="modal-title">Risk Literacy Key Terms</h3>
        ${itemsHtml}
        <div class="modal-footer">
          <button id="btn-close-modal" class="primary-btn" type="button">Back to Game</button>
        </div>
      `;
      document.getElementById('btn-close-modal')?.addEventListener('click', () => {
        this.glossaryOpen = false;
        this.renderModal();
        this.syncHandleState();
      });
      return;
    }

    if (this.activeDialog) {
      const d = this.activeDialog;
      this.modalBackdropEl.classList.remove('hidden');
      this.modalCardEl.innerHTML = `
        <div class="eyebrow-badge">${d.badge}</div>
        <h3 class="modal-title">${d.title}</h3>
        <p class="modal-body">${d.body}</p>
        ${
          d.term
            ? `
          <div class="term-box">
            <span class="term-word">Key Term: ${d.term.word}</span>
            <p class="term-def">${d.term.definition}</p>
          </div>
        `
            : ''
        }
        ${d.tip ? `<div class="tip-box"><strong>How to Play:</strong> ${d.tip}</div>` : ''}
        <div class="modal-footer">
          <button id="btn-close-modal" class="primary-btn" type="button">${d.buttonLabel || 'Got It!'}</button>
        </div>
      `;
      document.getElementById('btn-close-modal')?.addEventListener('click', () => this.dismissDialog());
      return;
    }

    this.modalBackdropEl.classList.add('hidden');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  void document.fonts?.ready.finally(() => {
    new CalibrateOddsGame();
  });
});
