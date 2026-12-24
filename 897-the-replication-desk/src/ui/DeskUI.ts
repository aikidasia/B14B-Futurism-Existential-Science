import { CONCEPTS, CONCEPT_ORDER } from '../data/concepts';
import { buildDayConfig, type DayConfig } from '../data/papers';
import { sound } from '../systems/audio';
import { deskEvents } from '../systems/events';
import { loadProgress, persistProgress } from '../systems/storage';
import type {
  ConceptId,
  GameStateSnapshot,
  PaperSubmission,
  SavedProgress,
  VerdictId,
} from '../types';

const VERDICT_LABELS: Record<VerdictId, string> = {
  gold_seal: 'Award Replicated Gold Seal',
  reject_phacking: 'Flag: P-Hacking / Cherry-Picking',
  reject_filedrawer: 'Flag: File Drawer Bias',
  reject_underpowered: 'Flag: Underpowered Tiny Trial',
  request_replication: 'Request Independent Replication',
  request_prereg: 'Request Pre-Registration',
};

export class DeskUI {
  private root: HTMLElement;
  private state: GameStateSnapshot;
  private progress: SavedProgress = {
    schemaVersion: 1,
    highScore: 0,
    bestStreak: 0,
    highestDay: 1,
    seenConcepts: [],
  };

  private currentDayConfig: DayConfig = buildDayConfig(1);
  private currentPaper: PaperSubmission | null = null;
  private openSubMenu: 'none' | 'reject' | 'revise' = 'none';
  private consultantRevealed = false;
  private modalBlocking = false;
  private awaitingNextPaper = false;
  private keydownHandler: (e: KeyboardEvent) => void;

  // Cached DOM references
  private titleScreen!: HTMLElement;
  private hudBar!: HTMLElement;
  private pressureBanner!: HTMLElement;
  private pressureText!: HTMLElement;
  private timerFill!: HTMLElement;
  private timerDigits!: HTMLElement;
  private tutorialBanner!: HTMLElement;
  private manuscriptCard!: HTMLElement;
  private actionDock!: HTMLElement;
  private subActions!: HTMLElement;
  private modalBackdrop!: HTMLElement;
  private modalCard!: HTMLElement;

  constructor(root: HTMLElement) {
    this.root = root;
    this.state = {
      screen: 'title',
      day: 1,
      score: 0,
      credibility: 0,
      integrity: 100,
      maxIntegrity: 100,
      streak: 0,
      bestStreak: 0,
      paperIndex: 0,
      papersInDay: 4,
      currentPaperId: null,
      currentPower: 50,
      pressureEvent: 'none',
      timerRemaining: 0,
      timerMax: 0,
      upgrades: {
        scannerLevel: 0,
        consultantMax: 1,
        consultantCharges: 1,
      },
      tutorialActive: true,
      muted: sound.isMuted(),
      paused: false,
      player: {
        auditedCount: 0,
        correctCount: 0,
      },
    };

    this.buildDOM();
    this.keydownHandler = (e: KeyboardEvent) => this.handleKeydown(e);
    window.addEventListener('keydown', this.keydownHandler);

    loadProgress().then((saved) => {
      this.progress = saved;
      this.state.bestStreak = Math.max(this.state.bestStreak, saved.bestStreak);
      this.updateTitleHighScore();
    });
  }

  public getState(): GameStateSnapshot {
    return this.state;
  }

  public setPaused(paused: boolean): void {
    this.state.paused = paused;
  }

  public tick(dtSeconds: number): void {
    if (
      this.state.screen !== 'playing' ||
      this.state.paused ||
      this.modalBlocking ||
      this.awaitingNextPaper
    ) {
      return;
    }
    if (this.state.timerMax > 0 && this.state.timerRemaining > 0) {
      this.state.timerRemaining = Math.max(0, this.state.timerRemaining - dtSeconds);
      this.updateTimerUI();
      if (this.state.timerRemaining <= 0) {
        this.handleTimeout();
      }
    }
  }

  public startNewGame(skipTutorial = false): void {
    sound.unlockAndStartBgm();
    sound.play('paper');

    this.state.screen = 'playing';
    this.state.day = 1;
    this.state.score = 0;
    this.state.credibility = 0;
    this.state.integrity = 100;
    this.state.streak = 0;
    this.state.tutorialActive = !skipTutorial;
    this.state.upgrades = {
      scannerLevel: 0,
      consultantMax: 1,
      consultantCharges: 1,
    };
    this.state.player = { auditedCount: 0, correctCount: 0 };

    this.titleScreen.classList.add('hidden');
    this.hudBar.classList.add('visible');
    this.actionDock.classList.add('visible');
    this.loadDay(1);
  }

  public submitVerdict(verdict: VerdictId): void {
    if (
      this.state.screen !== 'playing' ||
      !this.currentPaper ||
      this.awaitingNextPaper ||
      this.modalBlocking
    ) {
      return;
    }

    sound.unlockAndStartBgm();
    this.openSubMenu = 'none';
    this.renderSubActions();

    const paper = this.currentPaper;
    const correct = verdict === paper.correctVerdict;
    this.state.player.auditedCount += 1;
    this.awaitingNextPaper = true;

    deskEvents.emit('verdict:stamped', { verdict, correct });

    if (correct) {
      this.state.player.correctCount += 1;
      this.state.streak += 1;
      this.state.bestStreak = Math.max(this.state.bestStreak, this.state.streak);
      const streakBonus = Math.min(4, this.state.streak - 1) * 15;
      const speedBonus =
        this.state.timerMax > 0
          ? Math.round((this.state.timerRemaining / this.state.timerMax) * 35)
          : 0;
      const earned = 100 + streakBonus + speedBonus;
      this.state.score += earned;
      this.state.credibility += 45 + Math.min(30, (this.state.streak - 1) * 10);

      if (verdict === 'gold_seal') {
        sound.play('stamp_gold');
      } else if (verdict.startsWith('reject')) {
        sound.play('stamp_reject');
      } else {
        sound.play('stamp_revise');
      }
      navigator.vibrate?.(15);

      this.showFeedbackModal(true, earned, paper, verdict);
    } else {
      this.state.streak = 0;
      this.state.integrity = Math.max(0, this.state.integrity - 25);
      sound.play('error');
      navigator.vibrate?.([20, 30, 20]);

      this.showFeedbackModal(false, 0, paper, verdict);
    }

    this.saveLifetimeStats();
    this.renderHUD();
  }

  private handleTimeout(): void {
    if (!this.currentPaper || this.awaitingNextPaper) return;
    this.awaitingNextPaper = true;
    this.state.player.auditedCount += 1;
    this.state.streak = 0;
    this.state.integrity = Math.max(0, this.state.integrity - 20);
    sound.play('error');
    this.renderHUD();

    this.showModal(
      `
      <div><span class="feedback-badge wrong">Deadline Missed!</span></div>
      <h3 style="margin:0;font-size:21px;color:#121a26;">Press Deadline Expired</h3>
      <p style="margin:0;font-size:15px;line-height:1.45;">
        The paper went to press without your audit, costing <strong>-20 Journal Integrity</strong>.
      </p>
      <p style="margin:0;font-size:14.5px;line-height:1.4;background:#f4ebd4;padding:10px;border-radius:8px;">
        <strong>Correct Editorial Call:</strong> ${VERDICT_LABELS[this.currentPaper.correctVerdict]}<br/>
        ${this.currentPaper.explanation}
      </p>
      <div style="display:flex;justify-content:flex-end;">
        <button class="primary-cta" id="btn-next-paper">Next Paper</button>
      </div>
      `,
      () => {
        const btn = this.modalCard.querySelector('#btn-next-paper');
        btn?.addEventListener('click', () => {
          sound.play('click');
          this.closeModal();
          this.advanceAfterPaper();
        });
      },
    );
  }

  private loadDay(day: number): void {
    this.state.day = day;
    this.currentDayConfig = buildDayConfig(day);
    this.state.paperIndex = 0;
    this.state.papersInDay = this.currentDayConfig.papers.length;
    this.state.pressureEvent = this.currentDayConfig.pressure;
    this.state.upgrades.consultantCharges = this.state.upgrades.consultantMax;
    this.awaitingNextPaper = false;

    deskEvents.emit('pressure:changed', this.state.pressureEvent);

    if (this.state.pressureEvent !== 'none') {
      sound.play('alert');
    }

    this.renderPressureBanner();
    this.loadPaper(0);
  }

  private loadPaper(index: number): void {
    const paper = this.currentDayConfig.papers[index];
    if (!paper) {
      this.finishDay();
      return;
    }

    this.currentPaper = paper;
    this.state.paperIndex = index;
    this.state.currentPaperId = paper.id;
    this.state.currentPower = paper.statisticalPower;
    this.state.timerMax = this.currentDayConfig.secondsPerPaper;
    this.state.timerRemaining = this.currentDayConfig.secondsPerPaper;
    this.consultantRevealed = false;
    this.openSubMenu = 'none';
    this.awaitingNextPaper = false;

    sound.play('paper');
    if (this.state.upgrades.scannerLevel > 0) {
      sound.play('scanner', 1.05);
    }

    deskEvents.emit('paper:loaded', paper, this.state.upgrades.scannerLevel);
    deskEvents.emit('power:update', paper.statisticalPower);

    this.renderHUD();
    this.renderManuscript(paper);
    this.renderSubActions();
    this.updateTimerUI();

    // Auto-trigger plain-language K-12 concept popup on first encounter
    if (paper.introConcept && !this.hasSeenConcept(paper.introConcept)) {
      this.markConceptSeen(paper.introConcept);
      this.showConceptModal(paper.introConcept);
    }
  }

  private advanceAfterPaper(): void {
    this.awaitingNextPaper = false;
    if (this.state.integrity <= 0) {
      this.triggerGameOver();
      return;
    }
    const nextIdx = this.state.paperIndex + 1;
    if (nextIdx >= this.currentDayConfig.papers.length) {
      this.finishDay();
    } else {
      this.loadPaper(nextIdx);
    }
  }

  private finishDay(): void {
    this.state.screen = 'day_complete';
    this.currentPaper = null;
    this.state.currentPaperId = null;
    this.manuscriptCard.classList.remove('visible');
    this.tutorialBanner.classList.remove('visible');
    this.actionDock.classList.remove('visible');
    this.pressureBanner.classList.remove('active');
    deskEvents.emit('pressure:changed', 'none');
    deskEvents.emit('day:cleared', this.state.day);
    sound.play('fanfare');

    this.progress.highestDay = Math.max(this.progress.highestDay, this.state.day + 1);
    this.saveLifetimeStats();

    this.showUpgradeDeskModal();
  }

  private triggerGameOver(): void {
    this.state.screen = 'gameover';
    this.currentPaper = null;
    this.state.currentPaperId = null;
    this.manuscriptCard.classList.remove('visible');
    this.tutorialBanner.classList.remove('visible');
    this.actionDock.classList.remove('visible');
    this.pressureBanner.classList.remove('active');
    deskEvents.emit('pressure:changed', 'none');

    const acc =
      this.state.player.auditedCount > 0
        ? Math.round((this.state.player.correctCount / this.state.player.auditedCount) * 100)
        : 0;

    this.showModal(
      `
      <div><span class="feedback-badge wrong">Journal Suspended</span></div>
      <h2 style="margin:0;font-size:26px;color:#121a26;">Editorial Integrity Depleted</h2>
      <p style="margin:0;font-size:15px;line-height:1.45;">
        Too many flawed papers slipped through—or solid studies were wrongly blocked—on Day ${this.state.day}.
        Good science takes careful evidence checks!
      </p>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;text-align:center;">
        <div class="ev-box"><span class="ev-label">Score</span><span class="ev-val mono">${this.state.score}</span></div>
        <div class="ev-box"><span class="ev-label">Accuracy</span><span class="ev-val mono">${acc}%</span></div>
        <div class="ev-box"><span class="ev-label">Best Streak</span><span class="ev-val mono">${this.state.bestStreak}</span></div>
      </div>
      <div class="cta-row">
        <button class="primary-cta" id="btn-restart-game">Play Again</button>
      </div>
      `,
      () => {
        this.modalCard.querySelector('#btn-restart-game')?.addEventListener('click', () => {
          sound.play('click');
          this.closeModal();
          this.startNewGame(true);
        });
      },
    );
  }

  private showUpgradeDeskModal(): void {
    const nextDay = this.state.day + 1;
    const scanCost = this.state.upgrades.scannerLevel === 0 ? 120 : 200;
    const canBuyScan =
      this.state.upgrades.scannerLevel < 2 && this.state.credibility >= scanCost;
    const consultCost = 110;
    const canBuyConsult =
      this.state.upgrades.consultantMax < 3 && this.state.credibility >= consultCost;
    const healCost = 80;
    const canHeal = this.state.integrity < this.state.maxIntegrity && this.state.credibility >= healCost;

    const victoryNote =
      this.state.day === 5
        ? `<div style="background:#d5f5ec;border:1.5px solid #1fa88a;border-radius:8px;padding:10px;font-size:14.5px;color:#0e5c4a;">
             <strong>Chief Editor Promotion Earned!</strong> You completed all 5 Campaign Days. Continue into Endless Shifts to chase a new high score!
           </div>`
        : '';

    this.showModal(
      `
      <div><span class="feedback-badge correct">Day ${this.state.day} Complete</span></div>
      <h2 style="margin:0;font-size:24px;color:#121a26;">Editorial Upgrade Desk</h2>
      ${victoryNote}
      <p style="margin:0;font-size:14.5px;color:#39465a;">
        Spend <strong>Research Credibility</strong> (<span class="mono" style="color:#a36a0c;">${this.state.credibility} pts</span>) to equip real-world meta-science tools before Day ${nextDay}.
      </p>

      <div class="upgrade-item">
        <div class="upgrade-info">
          <h4>Automated Statistical Scanner (Lv.${this.state.upgrades.scannerLevel}/2)</h4>
          <p>${
            this.state.upgrades.scannerLevel === 0
              ? 'Auto-flags tiny sample sizes (n < 40) and high variable counts.'
              : this.state.upgrades.scannerLevel === 1
                ? 'Upgrade Lv.2: Also flags File Drawer anomalies and missing Pre-Registration.'
                : 'Fully upgraded! Sweeps every incoming manuscript automatically.'
          }</p>
        </div>
        <button class="sub-btn" id="btn-buy-scan" ${!canBuyScan ? 'disabled style="opacity:0.45;cursor:not-allowed;"' : ''}>
          ${this.state.upgrades.scannerLevel >= 2 ? 'Maxed' : `${scanCost} pts`}
        </button>
      </div>

      <div class="upgrade-item">
        <div class="upgrade-info">
          <h4>Expert Consultant Badge (${this.state.upgrades.consultantMax}/3 per day)</h4>
          <p>Adds +1 daily peer-reviewer callout to inspect tricky submissions.</p>
        </div>
        <button class="sub-btn" id="btn-buy-consult" ${!canBuyConsult ? 'disabled style="opacity:0.45;cursor:not-allowed;"' : ''}>
          ${this.state.upgrades.consultantMax >= 3 ? 'Maxed' : `${consultCost} pts`}
        </button>
      </div>

      <div class="upgrade-item">
        <div class="upgrade-info">
          <h4>Peer Audit Repair (+25 Integrity)</h4>
          <p>Current Journal Integrity: <strong>${this.state.integrity}/${this.state.maxIntegrity}</strong></p>
        </div>
        <button class="sub-btn" id="btn-buy-heal" ${!canHeal ? 'disabled style="opacity:0.45;cursor:not-allowed;"' : ''}>
          ${this.state.integrity >= this.state.maxIntegrity ? 'Full' : `${healCost} pts`}
        </button>
      </div>

      <div style="display:flex;justify-content:flex-end;margin-top:4px;">
        <button class="primary-cta" id="btn-start-next-day">Start Day ${nextDay}</button>
      </div>
      `,
      () => {
        this.modalCard.querySelector('#btn-buy-scan')?.addEventListener('click', () => {
          if (!canBuyScan) return;
          this.state.credibility -= scanCost;
          this.state.upgrades.scannerLevel += 1;
          sound.play('scanner');
          deskEvents.emit('scanner:pulse');
          this.renderHUD();
          if (!this.hasSeenConcept('scanner_upgrade')) {
            this.markConceptSeen('scanner_upgrade');
            this.showConceptModal('scanner_upgrade', () => this.showUpgradeDeskModal());
          } else {
            this.showUpgradeDeskModal();
          }
        });

        this.modalCard.querySelector('#btn-buy-consult')?.addEventListener('click', () => {
          if (!canBuyConsult) return;
          this.state.credibility -= consultCost;
          this.state.upgrades.consultantMax += 1;
          sound.play('stamp_revise');
          deskEvents.emit('consultant:used');
          this.renderHUD();
          if (!this.hasSeenConcept('consultant_upgrade')) {
            this.markConceptSeen('consultant_upgrade');
            this.showConceptModal('consultant_upgrade', () => this.showUpgradeDeskModal());
          } else {
            this.showUpgradeDeskModal();
          }
        });

        this.modalCard.querySelector('#btn-buy-heal')?.addEventListener('click', () => {
          if (!canHeal) return;
          this.state.credibility -= healCost;
          this.state.integrity = Math.min(this.state.maxIntegrity, this.state.integrity + 25);
          sound.play('stamp_gold');
          this.renderHUD();
          this.showUpgradeDeskModal();
        });

        this.modalCard.querySelector('#btn-start-next-day')?.addEventListener('click', () => {
          sound.play('click');
          this.closeModal();
          this.state.screen = 'playing';
          this.actionDock.classList.add('visible');
          this.loadDay(nextDay);
        });
      },
    );
  }

  private showFeedbackModal(
    correct: boolean,
    earned: number,
    paper: PaperSubmission,
    chosen: VerdictId,
  ): void {
    const badge = correct
      ? `<span class="feedback-badge correct">Spot-On Audit! +${earned} Score</span>`
      : `<span class="feedback-badge wrong">Audit Flaw Missed (-25 Integrity)</span>`;

    const chosenNote = correct
      ? ''
      : `<p style="margin:0;font-size:14px;color:#7a211e;">You chose: <strong>${VERDICT_LABELS[chosen]}</strong><br/>Expected: <strong>${VERDICT_LABELS[paper.correctVerdict]}</strong></p>`;

    this.showModal(
      `
      <div>${badge}</div>
      <h3 style="margin:0;font-size:20px;color:#121a26;">${paper.headline}</h3>
      ${chosenNote}
      <p style="margin:0;font-size:15px;line-height:1.45;background:#f3ead5;padding:11px 12px;border-radius:8px;border-left:4px solid ${correct ? '#1fa88a' : '#c83e3b'};">
        ${paper.explanation}
      </p>
      <div style="display:flex;justify-content:flex-end;">
        <button class="primary-cta" id="btn-continue-audit">Continue</button>
      </div>
      `,
      () => {
        this.modalCard.querySelector('#btn-continue-audit')?.addEventListener('click', () => {
          sound.play('click');
          this.closeModal();
          this.advanceAfterPaper();
        });
      },
    );
  }

  private showConceptModal(id: ConceptId, onDone?: () => void): void {
    const c = CONCEPTS[id];
    this.showModal(
      `
      <div><span class="paper-tag">${c.badge}</span></div>
      <h2 style="margin:0;font-size:23px;color:#121a26;">${c.title}</h2>
      <p style="margin:0;font-size:15.5px;line-height:1.45;">${c.plainSummary}</p>
      <p style="margin:0;font-size:14.5px;line-height:1.42;color:#2b3b4e;background:#eef5f2;padding:10px 12px;border-radius:8px;border-left:4px solid #1fa88a;">
        <strong>Real-World Science:</strong> ${c.realWorldLink}
      </p>
      <p style="margin:0;font-size:14px;line-height:1.38;color:#6e4406;background:#fdf3d7;padding:9px 12px;border-radius:8px;">
        <strong>Desk Tip:</strong> ${c.tip}
      </p>
      <div style="display:flex;justify-content:flex-end;">
        <button class="primary-cta" id="btn-got-it">Got It!</button>
      </div>
      `,
      () => {
        this.modalCard.querySelector('#btn-got-it')?.addEventListener('click', () => {
          sound.play('click');
          this.closeModal();
          onDone?.();
        });
      },
    );
  }

  private showFieldGuideModal(): void {
    const items = CONCEPT_ORDER.map((id) => {
      const c = CONCEPTS[id];
      return `
        <div class="ev-box" style="gap:5px;">
          <div class="ev-label"><span>${c.title}</span><span class="paper-tag">${c.badge}</span></div>
          <div style="font-size:13.5px;line-height:1.38;color:#233042;">${c.plainSummary}</div>
          <div style="font-size:12.5px;color:#6c450a;"><strong>Tip:</strong> ${c.tip}</div>
        </div>
      `;
    }).join('');

    this.showModal(
      `
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <h2 style="margin:0;font-size:22px;color:#121a26;">Meta-Science Field Guide</h2>
        <button class="sub-btn" id="btn-close-guide">Close</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:8px;">${items}</div>
      `,
      () => {
        this.modalCard.querySelector('#btn-close-guide')?.addEventListener('click', () => {
          sound.play('click');
          this.closeModal();
        });
      },
    );
  }

  private buildDOM(): void {
    const isTouch = window.matchMedia?.('(pointer: coarse)').matches;
    const hintCopy = isTouch
      ? 'Tap a paper’s evidence tiles and press a stamp below.'
      : 'Click stamps below or press keys [1] Gold Seal, [2] Reject, [3] Request.';

    this.root.innerHTML = `
      <!-- Top HUD -->
      <div class="hud-bar pointer-auto" id="hud-bar" style="opacity:0;">
        <div class="hud-group">
          <div class="hud-pill">
            <span class="hud-label">Day</span>
            <span class="hud-value" id="hud-day">1</span>
          </div>
          <div class="hud-pill">
            <span class="hud-label">Queue</span>
            <span class="hud-value" id="hud-queue">1/4</span>
          </div>
          <div class="hud-pill">
            <span class="hud-label">Integrity</span>
            <div class="integrity-bar"><div class="integrity-fill" id="hud-integrity-fill" style="width:100%;"></div></div>
            <span class="hud-value" id="hud-integrity-val">100</span>
          </div>
          <div class="hud-pill">
            <span class="hud-label">Streak</span>
            <span class="hud-value" id="hud-streak">0</span>
          </div>
          <div class="hud-pill">
            <span class="hud-label">Score</span>
            <span class="hud-value" id="hud-score">0</span>
          </div>
        </div>
        <div class="hud-group">
          <button class="hud-btn" id="btn-field-guide" title="Plain-Language Science Guide">Guide</button>
          <button class="hud-btn" id="btn-mute" title="Toggle Sound">${this.state.muted ? 'Muted' : 'Audio'}</button>
        </div>
      </div>

      <!-- Dynamic Pressure Event Banner -->
      <div class="pressure-banner pointer-auto" id="pressure-banner">
        <span id="pressure-text" style="font-weight:700;font-size:14px;"></span>
        <div style="display:flex;align-items:center;gap:8px;">
          <div class="timer-track"><div class="timer-fill" id="timer-fill" style="width:100%;"></div></div>
          <span class="mono" id="timer-digits" style="font-size:13px;min-width:34px;">30s</span>
        </div>
      </div>

      <!-- Center Desk Workspace -->
      <div class="workspace-wrap">
        <div class="manuscript-card pointer-auto" id="manuscript-card"></div>
      </div>

      <!-- Bottom Editorial Stamp Dock -->
      <div class="action-dock pointer-auto" id="action-dock">
        <div class="tutorial-banner" id="tutorial-banner"></div>
        <div class="sub-actions" id="sub-actions"></div>
        <div class="main-actions">
          <button class="verdict-btn gold" id="btn-verdict-gold">★ Gold Seal</button>
          <button class="verdict-btn reject" id="btn-verdict-reject">✕ Flag / Reject</button>
          <button class="verdict-btn revise" id="btn-verdict-revise">↻ Request Action</button>
        </div>
      </div>

      <!-- Title Overlay (Over Live Desk Canvas) -->
      <div class="title-screen" id="title-screen">
        <div class="title-plaque">
          <div class="title-kicker">Meta-Science Editorial Audit</div>
          <h1 class="title-main">The Replication Desk</h1>
          <p class="title-sub">
            Audit incoming research headlines! Catch p-hacked cherry-picking, hidden file drawers,
            and tiny trials before awarding the <strong>Replicated Gold Seal</strong>.
          </p>
          <div style="font-size:13.5px;color:#b8c7d9;">${hintCopy}</div>
          <div id="title-highscore" class="mono" style="font-size:13px;color:#f4c85b;display:none;"></div>
          <div class="cta-row">
            <button class="primary-cta" id="btn-start-play">Start Editing</button>
            <button class="secondary-cta" id="btn-skip-tutorial">Skip Tutorial</button>
          </div>
        </div>
      </div>

      <!-- Shared Modal Backdrop -->
      <div class="overlay-backdrop" id="modal-backdrop">
        <div class="modal-card" id="modal-card"></div>
      </div>
    `;

    this.titleScreen = this.root.querySelector('#title-screen')!;
    this.hudBar = this.root.querySelector('#hud-bar')!;
    this.pressureBanner = this.root.querySelector('#pressure-banner')!;
    this.pressureText = this.root.querySelector('#pressure-text')!;
    this.timerFill = this.root.querySelector('#timer-fill')!;
    this.timerDigits = this.root.querySelector('#timer-digits')!;
    this.tutorialBanner = this.root.querySelector('#tutorial-banner')!;
    this.manuscriptCard = this.root.querySelector('#manuscript-card')!;
    this.actionDock = this.root.querySelector('#action-dock')!;
    this.subActions = this.root.querySelector('#sub-actions')!;
    this.modalBackdrop = this.root.querySelector('#modal-backdrop')!;
    this.modalCard = this.root.querySelector('#modal-card')!;

    // Bind static controls
    this.root.querySelector('#btn-start-play')?.addEventListener('click', () => {
      this.startNewGame(false);
    });
    this.root.querySelector('#btn-skip-tutorial')?.addEventListener('click', () => {
      this.startNewGame(true);
    });
    this.root.querySelector('#btn-field-guide')?.addEventListener('click', () => {
      sound.unlockAndStartBgm();
      sound.play('click');
      this.showFieldGuideModal();
    });
    this.root.querySelector('#btn-mute')?.addEventListener('click', () => {
      sound.unlockAndStartBgm();
      this.state.muted = sound.toggleMute();
      const btn = this.root.querySelector('#btn-mute');
      if (btn) btn.textContent = this.state.muted ? 'Muted' : 'Audio';
    });

    this.root.querySelector('#btn-verdict-gold')?.addEventListener('click', () => {
      this.submitVerdict('gold_seal');
    });
    this.root.querySelector('#btn-verdict-reject')?.addEventListener('click', () => {
      sound.unlockAndStartBgm();
      sound.play('click');
      this.openSubMenu = this.openSubMenu === 'reject' ? 'none' : 'reject';
      this.renderSubActions();
    });
    this.root.querySelector('#btn-verdict-revise')?.addEventListener('click', () => {
      sound.unlockAndStartBgm();
      sound.play('click');
      this.openSubMenu = this.openSubMenu === 'revise' ? 'none' : 'revise';
      this.renderSubActions();
    });
  }

  private renderHUD(): void {
    const dayEl = this.root.querySelector('#hud-day');
    const queueEl = this.root.querySelector('#hud-queue');
    const intFill = this.root.querySelector('#hud-integrity-fill') as HTMLElement | null;
    const intVal = this.root.querySelector('#hud-integrity-val');
    const streakEl = this.root.querySelector('#hud-streak');
    const scoreEl = this.root.querySelector('#hud-score');

    if (dayEl) dayEl.textContent = String(this.state.day);
    if (queueEl) queueEl.textContent = `${this.state.paperIndex + 1}/${this.state.papersInDay}`;
    if (intVal) intVal.textContent = String(this.state.integrity);
    if (intFill) {
      intFill.style.width = `${this.state.integrity}%`;
      intFill.style.background =
        this.state.integrity >= 60
          ? 'linear-gradient(90deg, #1fa88a, #38e2be)'
          : this.state.integrity >= 30
            ? 'linear-gradient(90deg, #df8b28, #f4c85b)'
            : 'linear-gradient(90deg, #b42b28, #e8554f)';
    }
    if (streakEl) streakEl.textContent = `${this.state.streak}x`;
    if (scoreEl) scoreEl.textContent = String(this.state.score);

    const consultBtn = this.root.querySelector('#btn-ask-consultant') as HTMLButtonElement | null;
    if (consultBtn) {
      consultBtn.textContent = `Hint (${this.state.upgrades.consultantCharges})`;
      consultBtn.disabled =
        this.state.upgrades.consultantCharges <= 0 || this.consultantRevealed || !this.currentPaper;
      consultBtn.style.opacity = consultBtn.disabled ? '0.48' : '1';
    }
  }

  private renderPressureBanner(): void {
    if (this.state.pressureEvent === 'none') {
      this.pressureBanner.classList.remove('active');
      return;
    }
    this.pressureBanner.classList.add('active');
    this.pressureText.textContent =
      this.state.pressureEvent === 'funding_panic'
        ? '⚡ FUNDING DEADLINE PANIC — Fast Audit Timer Active!'
        : '🔥 VIRAL MEDIA HYPE — Clickbait Surge Under Deadline!';
  }

  private updateTimerUI(): void {
    if (this.state.timerMax <= 0) return;
    const pct = Math.max(0, Math.min(100, (this.state.timerRemaining / this.state.timerMax) * 100));
    this.timerFill.style.width = `${pct}%`;
    this.timerDigits.textContent = `${Math.ceil(this.state.timerRemaining)}s`;
  }

  private renderManuscript(paper: PaperSubmission): void {
    this.manuscriptCard.classList.add('visible');

    const scanLv = this.state.upgrades.scannerLevel;
    const flagSample = scanLv >= 1 && paper.sampleSize < 40;
    const flagVars = scanLv >= 1 && paper.variablesTested >= 10 && !paper.preRegistered;
    const flagDrawer = scanLv >= 2 && paper.hiddenNegativeTrials > 0;
    const flagPrereg = scanLv >= 2 && !paper.preRegistered && paper.variablesTested < 10;

    const powerColor =
      paper.statisticalPower >= 80
        ? '#1fa88a'
        : paper.statisticalPower >= 50
          ? '#df8b28'
          : '#c83e3b';

    const sampleClass =
      paper.sampleSize >= 200 ? 'good' : paper.sampleSize >= 50 ? 'warn' : 'bad';
    const varsClass =
      paper.variablesTested <= 3 ? 'good' : paper.variablesTested <= 6 ? 'warn' : 'bad';
    const drawerClass = paper.hiddenNegativeTrials === 0 ? 'good' : 'bad';
    const repClass = paper.replicatedLabs >= 1 ? 'good' : 'warn';

    const focus = this.state.tutorialActive ? paper.tutorialGuide?.focusBox : undefined;

    const varCellsHtml =
      paper.variablesTested > 1
        ? `<div class="var-matrix">${paper.variableCells
            .map(
              (c) =>
                `<span class="var-dot ${
                  c.significant ? (paper.variablesTested >= 10 ? 'hit' : 'clean-hit') : ''
                }">${c.label}: p=${c.pValue.toFixed(paper.pValue < 0.01 && c.significant ? 3 : 2)}</span>`,
            )
            .join('')}</div>`
        : '';

    this.manuscriptCard.innerHTML = `
      <div class="paper-meta">
        <span class="paper-tag">${paper.section}</span>
        <span>${paper.authors}</span>
        <span class="mono">Reported p = ${paper.pValue}</span>
      </div>
      <h2 class="paper-headline">${paper.headline}</h2>
      <p class="paper-summary">${paper.summary}</p>

      <div class="evidence-grid">
        <div class="ev-box ${focus === 'sample' ? 'tutorial-focus' : ''} ${flagSample ? 'scanner-flagged' : ''}">
          <div class="ev-label">
            <span>Sample Size & Power</span>
            ${flagSample ? '<span class="scanner-chip">SCANNER FLAG</span>' : ''}
          </div>
          <div class="ev-val ${sampleClass}">
            <span class="mono">n = ${paper.sampleSize.toLocaleString()}</span>
            <span class="mono">${paper.statisticalPower}% Power</span>
          </div>
          <div class="power-inline">
            <div class="power-track">
              <div class="power-fill" style="width:${paper.statisticalPower}%;background:${powerColor};"></div>
            </div>
          </div>
        </div>

        <div class="ev-box ${flagPrereg ? 'scanner-flagged' : ''}">
          <div class="ev-label">
            <span>Pre-Registration</span>
            ${flagPrereg ? '<span class="scanner-chip">SCANNER FLAG</span>' : ''}
          </div>
          <div class="ev-val ${paper.preRegistered ? 'good' : 'warn'}">
            ${paper.preRegistered ? '✓ Locked Before Data' : '⚠ Not Pre-Registered'}
          </div>
        </div>

        <div class="ev-box ${focus === 'drawer' ? 'tutorial-focus' : ''} ${flagDrawer ? 'scanner-flagged' : ''}">
          <div class="ev-label">
            <span>File Drawer Audit</span>
            ${flagDrawer ? '<span class="scanner-chip">SCANNER FLAG</span>' : ''}
          </div>
          <div class="ev-val ${drawerClass}">
            ${
              paper.hiddenNegativeTrials === 0
                ? '✓ All Trials Reported'
                : `⚠ ${paper.hiddenNegativeTrials} Hidden Negative Trials!`
            }
          </div>
        </div>

        <div class="ev-box ${focus === 'replication' ? 'tutorial-focus' : ''}">
          <div class="ev-label"><span>Independent Replication</span></div>
          <div class="ev-val ${repClass}">
            ${
              paper.replicatedLabs > 0
                ? `✓ Confirmed (${paper.replicatedLabs} ${paper.replicatedLabs === 1 ? 'Lab' : 'Labs'})`
                : '○ Single Lab Only (0 Reps)'
            }
          </div>
        </div>

        <div class="ev-box wide ${focus === 'variables' ? 'tutorial-focus' : ''} ${flagVars ? 'scanner-flagged' : ''}">
          <div class="ev-label">
            <span>Variables Tested (${paper.variablesTested})</span>
            ${flagVars ? '<span class="scanner-chip">SCANNER FLAG</span>' : ''}
          </div>
          <div class="ev-val ${varsClass}">
            ${
              paper.variablesTested >= 10
                ? `⚠ ${paper.variablesTested} Variables Tested → 1 Lucky p < 0.05`
                : `${paper.variablesTested} Focused ${paper.variablesTested === 1 ? 'Variable' : 'Variables'} Tested`
            }
          </div>
          ${varCellsHtml}
        </div>
      </div>

      <div class="consultant-note ${this.consultantRevealed ? 'visible' : ''}" id="consultant-note">
        <strong>Peer Reviewer Tip:</strong> ${paper.consultantHint}
      </div>
    `;

    if (this.state.tutorialActive && paper.tutorialGuide) {
      this.tutorialBanner.classList.add('visible');
      this.tutorialBanner.innerHTML = `<span>${paper.tutorialGuide.prompt}</span>`;
    } else {
      this.tutorialBanner.classList.remove('visible');
    }
  }

  private renderSubActions(): void {
    if (this.openSubMenu === 'none') {
      this.subActions.classList.remove('visible');
      this.subActions.innerHTML = '';
      return;
    }

    this.subActions.classList.add('visible');
    if (this.openSubMenu === 'reject') {
      this.subActions.innerHTML = `
        <button class="sub-btn danger" data-verdict="reject_phacking">P-Hacking / Cherry-Picking</button>
        <button class="sub-btn danger" data-verdict="reject_filedrawer">File Drawer Bias</button>
        <button class="sub-btn danger" data-verdict="reject_underpowered">Underpowered Tiny Trial</button>
      `;
    } else {
      this.subActions.innerHTML = `
        <button class="sub-btn" data-verdict="request_replication">Request Independent Replication</button>
        <button class="sub-btn" data-verdict="request_prereg">Request Pre-Registration</button>
      `;
    }

    this.subActions.querySelectorAll<HTMLButtonElement>('[data-verdict]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const verdict = btn.dataset.verdict as VerdictId;
        this.submitVerdict(verdict);
      });
    });
  }

  private showModal(html: string, onBind?: () => void): void {
    this.modalBlocking = true;
    this.modalCard.innerHTML = html;
    this.modalBackdrop.classList.add('visible');
    onBind?.();
  }

  private closeModal(): void {
    this.modalBlocking = false;
    this.modalBackdrop.classList.remove('visible');
    this.modalCard.innerHTML = '';
  }

  private hasSeenConcept(id: ConceptId): boolean {
    return this.progress.seenConcepts.includes(id);
  }

  private markConceptSeen(id: ConceptId): void {
    if (!this.progress.seenConcepts.includes(id)) {
      this.progress.seenConcepts.push(id);
      this.saveLifetimeStats();
    }
  }

  private saveLifetimeStats(): void {
    this.progress.highScore = Math.max(this.progress.highScore, this.state.score);
    this.progress.bestStreak = Math.max(this.progress.bestStreak, this.state.bestStreak);
    persistProgress(this.progress).catch(() => {});
  }

  private updateTitleHighScore(): void {
    const el = this.root.querySelector('#title-highscore') as HTMLElement | null;
    if (el && this.progress.highScore > 0) {
      el.style.display = 'block';
      el.textContent = `Best Score: ${this.progress.highScore}  •  Best Streak: ${this.progress.bestStreak}x`;
    }
  }

  private handleKeydown(e: KeyboardEvent): void {
    if (this.state.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      this.startNewGame(false);
      return;
    }
    if (this.modalBlocking && (e.key === 'Enter' || e.key === ' ')) {
      const primary = this.modalCard.querySelector<HTMLButtonElement>('.primary-cta');
      if (primary) {
        e.preventDefault();
        primary.click();
      }
      return;
    }
    if (this.state.screen !== 'playing' || this.modalBlocking || this.awaitingNextPaper) return;

    if (e.key === '1') {
      this.submitVerdict('gold_seal');
    } else if (e.key === '2') {
      this.openSubMenu = this.openSubMenu === 'reject' ? 'none' : 'reject';
      this.renderSubActions();
    } else if (e.key === '3') {
      this.openSubMenu = this.openSubMenu === 'revise' ? 'none' : 'revise';
      this.renderSubActions();
    }
  }
}
