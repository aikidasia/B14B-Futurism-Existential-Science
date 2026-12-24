import { AudioManager } from '@pillowfort/web-kit/audio';
import { drawRenewalCurve } from './curve';
import { SYSTEM_POPUPS, TUTORIAL_STEPS } from './education';
import {
  calculateRegrowth,
  getEffectiveCapacity,
  getMSY,
  getQuotaLimitForChoice,
  getWaterStatusLabel,
  MAX_SANCTUARIES,
  MONITORING_COST_PER_FLEET,
  resolveTreatyVotes,
  SANCTUARY_COST,
} from './simulation';
import { EduPopup, QuotaChoice, SimulationState } from './types';

const QUOTA_ORDER: QuotaChoice[] = ['open', 'moderate', 'strict'];

export class UIController {
  private state: SimulationState;
  private audio: AudioManager;
  private onStartGame: () => void;
  private onLaunchSeason: () => void;
  private onEndSeasonEarly: () => void;
  private onContinueFromSummary: () => void;
  private onRestartGame: () => void;
  private onCastTouchNet: () => void;
  private onPauseToggle: (paused: boolean) => void;

  private popupQueue: EduPopup[] = [];
  private currentPopup: EduPopup | null = null;
  private keydownHandler: (e: KeyboardEvent) => void;

  // Cached DOM references
  private elTitle = document.getElementById('title-screen')!;
  private elTopHud = document.getElementById('top-hud')!;
  private elBottomHud = document.getElementById('fishing-bottom-hud')!;
  private elTreatyModal = document.getElementById('treaty-modal')!;
  private elSummaryModal = document.getElementById('summary-modal')!;
  private elEduModal = document.getElementById('edu-modal')!;

  private elHudCurve = document.getElementById('hud-curve-canvas') as HTMLCanvasElement;
  private elTreatyCurve = document.getElementById('treaty-curve-canvas') as HTMLCanvasElement;

  constructor(opts: {
    state: SimulationState;
    audio: AudioManager;
    onStartGame: () => void;
    onLaunchSeason: () => void;
    onEndSeasonEarly: () => void;
    onContinueFromSummary: () => void;
    onRestartGame: () => void;
    onCastTouchNet: () => void;
    onPauseToggle: (paused: boolean) => void;
  }) {
    this.state = opts.state;
    this.audio = opts.audio;
    this.onStartGame = opts.onStartGame;
    this.onLaunchSeason = opts.onLaunchSeason;
    this.onEndSeasonEarly = opts.onEndSeasonEarly;
    this.onContinueFromSummary = opts.onContinueFromSummary;
    this.onRestartGame = opts.onRestartGame;
    this.onCastTouchNet = opts.onCastTouchNet;
    this.onPauseToggle = opts.onPauseToggle;

    this.bindEvents();

    this.keydownHandler = (e: KeyboardEvent) => this.handleKeydown(e);
    window.addEventListener('keydown', this.keydownHandler);
  }

  private bindEvents(): void {
    // Title screen
    document.getElementById('btn-start-game')!.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.playSfx('click');
      this.onStartGame();
    });

    const toggleMute = () => {
      this.audio.unlock();
      this.audio.toggleMute();
      this.updateMuteButtons();
    };
    document.getElementById('btn-title-mute')!.addEventListener('click', toggleMute);
    document.getElementById('btn-mute')!.addEventListener('click', toggleMute);

    document.getElementById('btn-glossary')!.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.enqueuePopup(SYSTEM_POPUPS.glossary, true);
    });

    // Mobile / Touch fishing helpers
    document.getElementById('btn-switch-fleet')!.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.state.activeTouchFleet = this.state.activeTouchFleet === 1 ? 2 : 1;
      this.updateFishingHud();
    });
    document.getElementById('btn-cast-net')!.addEventListener('click', () => {
      this.onCastTouchNet();
    });
    document.getElementById('btn-end-season')!.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.onEndSeasonEarly();
    });

    // Treaty table quota cards (clicking sets both or P1; easy solo & co-op!)
    const cards = document.querySelectorAll<HTMLElement>('.quota-card');
    cards.forEach((card) => {
      card.addEventListener('click', () => {
        const choice = card.dataset.quota as QuotaChoice;
        this.audio.playSfx('click');
        // Clicking a card directly aligns both players to that choice for effortless mouse/touch play
        this.state.players[0].vote = choice;
        this.state.players[1].vote = choice;
        resolveTreatyVotes(this.state);
        this.renderTreatyTable();
      });
    });

    document.getElementById('btn-p1-cycle')!.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.cycleVote(0, 1);
    });
    document.getElementById('btn-p2-cycle')!.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.cycleVote(1, 1);
    });

    document.getElementById('btn-toggle-monitoring')!.addEventListener('click', () => {
      if (this.state.season < 2) return;
      this.audio.playSfx('click');
      this.state.treaty.monitoringEnabled = !this.state.treaty.monitoringEnabled;
      this.renderTreatyTable();
    });

    document.getElementById('btn-fund-sanctuary')!.addEventListener('click', () => {
      if (this.state.season < 3) return;
      if (this.state.treaty.sanctuaries >= MAX_SANCTUARIES) return;
      const totalCoins = this.state.players[0].coins + this.state.players[1].coins;
      if (totalCoins < SANCTUARY_COST) return;

      // Split cost fairly between both fleets
      let remaining = SANCTUARY_COST;
      const p1Pay = Math.min(this.state.players[0].coins, Math.ceil(remaining / 2));
      this.state.players[0].coins -= p1Pay;
      remaining -= p1Pay;
      const p2Pay = Math.min(this.state.players[1].coins, remaining);
      this.state.players[1].coins -= p2Pay;
      remaining -= p2Pay;
      if (remaining > 0) {
        this.state.players[0].coins = Math.max(0, this.state.players[0].coins - remaining);
      }

      this.state.treaty.sanctuaries += 1;
      resolveTreatyVotes(this.state);
      this.audio.playSfx('treaty');
      this.renderTreatyTable();
      this.updateTopHud();
    });

    document.getElementById('btn-p1-ready')!.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.state.players[0].ready = !this.state.players[0].ready;
      this.checkBothReadyOrRender();
    });
    document.getElementById('btn-p2-ready')!.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.state.players[1].ready = !this.state.players[1].ready;
      this.checkBothReadyOrRender();
    });

    document.getElementById('btn-launch-season')!.addEventListener('click', () => {
      this.audio.playSfx('treaty');
      this.onLaunchSeason();
    });

    // Summary modal buttons
    document.getElementById('btn-summary-continue')!.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.onContinueFromSummary();
    });
    document.getElementById('btn-summary-restart')!.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.onRestartGame();
    });

    // Educational popup buttons
    document.getElementById('btn-edu-next')!.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.advancePopup();
    });
    document.getElementById('btn-edu-skip')!.addEventListener('click', () => {
      this.audio.playSfx('click');
      // Skip remaining tutorial steps
      this.popupQueue = this.popupQueue.filter((p) => !p.isTutorial);
      this.currentPopup = null;
      this.showNextPopup();
    });

    this.updateMuteButtons();
  }

  private handleKeydown(e: KeyboardEvent): void {
    // Allow Space/Enter to advance educational popup
    if (this.currentPopup) {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        this.audio.playSfx('click');
        this.advancePopup();
      }
      return;
    }

    if (this.state.screen === 'treaty') {
      if (e.code === 'KeyA') {
        this.audio.playSfx('click');
        this.cycleVote(0, -1);
      } else if (e.code === 'KeyD') {
        this.audio.playSfx('click');
        this.cycleVote(0, 1);
      } else if (e.code === 'Space') {
        e.preventDefault();
        this.audio.playSfx('click');
        this.state.players[0].ready = !this.state.players[0].ready;
        this.checkBothReadyOrRender();
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        this.audio.playSfx('click');
        this.cycleVote(1, -1);
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        this.audio.playSfx('click');
        this.cycleVote(1, 1);
      } else if (e.code === 'Enter') {
        e.preventDefault();
        this.audio.playSfx('click');
        this.state.players[1].ready = !this.state.players[1].ready;
        this.checkBothReadyOrRender();
      }
    }
  }

  private cycleVote(playerIndex: 0 | 1, dir: 1 | -1): void {
    const cur = this.state.players[playerIndex].vote;
    const idx = QUOTA_ORDER.indexOf(cur);
    const nextIdx = (idx + dir + QUOTA_ORDER.length) % QUOTA_ORDER.length;
    this.state.players[playerIndex].vote = QUOTA_ORDER[nextIdx];
    resolveTreatyVotes(this.state);
    this.renderTreatyTable();
  }

  private checkBothReadyOrRender(): void {
    this.renderTreatyTable();
    if (this.state.players[0].ready && this.state.players[1].ready) {
      this.audio.playSfx('treaty');
      this.onLaunchSeason();
    }
  }

  public updateMuteButtons(): void {
    const muted = this.audio.isMuted();
    document.getElementById('btn-title-mute')!.textContent = muted ? 'Sound: OFF' : 'Sound: ON';
    document.getElementById('btn-mute')!.textContent = muted ? 'OFF' : 'SFX';
  }

  public enqueueTutorial(): void {
    for (const step of TUTORIAL_STEPS) {
      this.popupQueue.push(step);
    }
    this.showNextPopup();
  }

  public enqueuePopup(popup: EduPopup, force = false): void {
    if (!force && this.state.seenPopups[popup.id]) return;
    this.state.seenPopups[popup.id] = true;
    this.popupQueue.push(popup);
    if (!this.currentPopup) {
      this.showNextPopup();
    }
  }

  private advancePopup(): void {
    this.currentPopup = null;
    this.showNextPopup();
  }

  private showNextPopup(): void {
    const next = this.popupQueue.shift() || null;
    this.currentPopup = next;

    if (!next) {
      this.elEduModal.classList.add('hidden');
      this.onPauseToggle(false);
      this.syncScreenVisibility();
      return;
    }

    this.onPauseToggle(true);
    document.getElementById('edu-tag')!.textContent = next.tag;
    document.getElementById('edu-title')!.textContent = next.title;
    document.getElementById('edu-body')!.textContent = next.body;
    document.getElementById('edu-vocab')!.textContent = next.vocab;

    const skipBtn = document.getElementById('btn-edu-skip')!;
    const nextBtn = document.getElementById('btn-edu-next')!;
    if (next.isTutorial) {
      skipBtn.classList.remove('hidden');
      const isLast = (next.stepIndex ?? 0) >= (next.totalSteps ?? 1) - 1;
      nextBtn.textContent = isLast ? 'Start Planning!' : 'Next Tip →';
    } else {
      skipBtn.classList.add('hidden');
      nextBtn.textContent = 'Got It!';
    }

    this.syncScreenVisibility();
  }

  public syncScreenVisibility(): void {
    const s = this.state.screen;
    const popupActive = this.currentPopup !== null;

    this.elEduModal.classList.toggle('hidden', !popupActive);
    this.elTitle.classList.toggle('hidden', popupActive || s !== 'title');
    this.elTopHud.classList.toggle('hidden', popupActive || s !== 'playing');
    this.elBottomHud.classList.toggle('hidden', popupActive || s !== 'playing');
    this.elTreatyModal.classList.toggle('hidden', popupActive || s !== 'treaty');
    this.elSummaryModal.classList.toggle(
      'hidden',
      popupActive || (s !== 'summary' && s !== 'gameover')
    );

    if (!popupActive && s === 'treaty') {
      this.renderTreatyTable();
    }
    if (!popupActive && s === 'playing') {
      this.updateTopHud();
      this.updateFishingHud();
    }
  }

  public updateTopHud(): void {
    const [p1, p2] = this.state.players;
    const limit = this.state.treaty.quotaLimitPerFleet;
    const limitStr = Number.isFinite(limit) ? String(limit) : '∞';

    document.getElementById('hud-p1-catch')!.textContent = `${p1.seasonCatch} / ${limitStr}`;
    document.getElementById('hud-p2-catch')!.textContent = `${p2.seasonCatch} / ${limitStr}`;
    document.getElementById('hud-p1-coins')!.textContent = String(p1.coins);
    document.getElementById('hud-p2-coins')!.textContent = String(p2.coins);

    const p1Bar = document.getElementById('hud-p1-bar')!;
    const p2Bar = document.getElementById('hud-p2-bar')!;
    const denom = Number.isFinite(limit) ? limit : 120;
    p1Bar.style.width = `${Math.min(100, (p1.seasonCatch / denom) * 100)}%`;
    p2Bar.style.width = `${Math.min(100, (p2.seasonCatch / denom) * 100)}%`;
    p1Bar.classList.toggle('over', Number.isFinite(limit) && p1.seasonCatch > limit);
    p2Bar.classList.toggle('over', Number.isFinite(limit) && p2.seasonCatch > limit);

    document.getElementById('hud-season')!.textContent = this.state.jubileeActive
      ? `Jubilee #${this.state.season}`
      : `${this.state.season} / ${this.state.maxSeasons}`;

    const stockEl = document.getElementById('hud-stock')!;
    stockEl.textContent = String(Math.round(this.state.stock));
    stockEl.className =
      'hud-value ' +
      (this.state.stock < 240 ? 'danger' : this.state.stock < 420 ? 'warn' : 'emerald');

    const trustEl = document.getElementById('hud-trust')!;
    trustEl.textContent = `${this.state.trust}%`;
    trustEl.className =
      'hud-value ' +
      (this.state.trust < 45 ? 'danger' : this.state.trust < 75 ? 'warn' : '');

    const timerWrap = document.getElementById('hud-timer-wrap')!;
    timerWrap.classList.toggle('hidden', this.state.screen !== 'playing');
    document.getElementById('hud-timer')!.textContent = `${Math.ceil(
      this.state.seasonTimeLeft
    )}s`;

    document
      .getElementById('hud-jubilee-badge')!
      .classList.toggle('hidden', !this.state.jubileeActive);
  }

  public updateFishingHud(): void {
    document.getElementById('hud-water-status')!.textContent = getWaterStatusLabel(
      this.state
    );
    drawRenewalCurve(this.elHudCurve, this.state, true);

    const switchBtn = document.getElementById('btn-switch-fleet')!;
    if (this.state.activeTouchFleet === 1) {
      switchBtn.textContent = 'Steer: P1 Teal';
      switchBtn.className = 'btn btn-sm';
    } else {
      switchBtn.textContent = 'Steer: P2 Coral';
      switchBtn.className = 'btn btn-sm btn-coral';
    }
  }

  public renderTreatyTable(): void {
    const [p1, p2] = this.state.players;
    const K = getEffectiveCapacity(this.state.treaty.sanctuaries);
    const { maxYield } = getMSY(this.state.treaty.sanctuaries);
    const regrowth = calculateRegrowth(this.state.stock, this.state.treaty.sanctuaries);

    document.getElementById('treaty-season-tag')!.textContent = this.state.jubileeActive
      ? `Endless Jubilee — Season ${this.state.season}`
      : `Season ${this.state.season} of ${this.state.maxSeasons}`;

    document.getElementById('treaty-msy-badge')!.textContent = `MSY: +${maxYield}/season`;
    document.getElementById('treaty-stock-readout')!.textContent = `${Math.round(
      this.state.stock
    )} / ${K}`;
    document.getElementById('treaty-growth-readout')!.textContent = `+${regrowth} fish`;

    const modLimit = getQuotaLimitForChoice('moderate', this.state.treaty.sanctuaries);
    const strictLimit = getQuotaLimitForChoice('strict', this.state.treaty.sanctuaries);
    document.getElementById('quota-mod-desc')!.textContent = `Max ${modLimit} fish per fleet.`;
    document.getElementById('quota-strict-desc')!.textContent = `Max ${strictLimit} fish per fleet.`;

    const agreeBadge = document.getElementById('treaty-agreement-badge')!;
    if (this.state.treaty.agreed) {
      agreeBadge.textContent = `Agreed: ${this.labelForQuota(this.state.treaty.activeQuota)}`;
      agreeBadge.style.background = '#e4f8f0';
      agreeBadge.style.color = '#126b46';
    } else {
      agreeBadge.textContent = 'No Deal → Open Access!';
      agreeBadge.style.background = '#fdeaea';
      agreeBadge.style.color = '#9e2323';
    }

    // Highlight quota cards & render vote chips
    const cards = document.querySelectorAll<HTMLElement>('.quota-card');
    cards.forEach((card) => {
      const q = card.dataset.quota as QuotaChoice;
      const p1Here = p1.vote === q;
      const p2Here = p2.vote === q;
      card.classList.toggle('selected-p1', p1Here && !p2Here);
      card.classList.toggle('selected-p2', p2Here && !p1Here);
      card.classList.toggle('selected-both', p1Here && p2Here);

      const chipWrap = document.getElementById(`chips-${q}`)!;
      chipWrap.innerHTML = '';
      if (p1Here) {
        const c = document.createElement('span');
        c.className = 'chip p1';
        c.textContent = 'P1';
        chipWrap.appendChild(c);
      }
      if (p2Here) {
        const c = document.createElement('span');
        c.className = 'chip p2';
        c.textContent = 'P2';
        chipWrap.appendChild(c);
      }
    });

    document.getElementById('btn-p1-cycle')!.textContent = `P1 Vote: ${this.labelForQuota(
      p1.vote
    )}`;
    document.getElementById('btn-p2-cycle')!.textContent = `P2 Vote: ${this.labelForQuota(
      p2.vote
    )}`;

    // Monitoring button
    const monBtn = document.getElementById('btn-toggle-monitoring') as HTMLButtonElement;
    const monTag = document.getElementById('monitoring-lock-tag')!;
    if (this.state.season < 2) {
      monBtn.disabled = true;
      monBtn.textContent = 'Locked';
      monBtn.className = 'btn btn-sm btn-cream';
      monTag.textContent = 'Unlocks Season 2';
    } else {
      const canAfford =
        p1.coins >= MONITORING_COST_PER_FLEET && p2.coins >= MONITORING_COST_PER_FLEET;
      monBtn.disabled = !this.state.treaty.monitoringEnabled && !canAfford;
      monBtn.textContent = this.state.treaty.monitoringEnabled ? 'ON (Active)' : 'OFF';
      monBtn.className = this.state.treaty.monitoringEnabled
        ? 'btn btn-sm btn-emerald'
        : 'btn btn-sm btn-cream';
      monTag.textContent = 'Active Tool';
    }

    // Sanctuary button
    const sancBtn = document.getElementById('btn-fund-sanctuary') as HTMLButtonElement;
    const sancTag = document.getElementById('sanctuary-count-tag')!;
    sancTag.textContent = `${this.state.treaty.sanctuaries} / ${MAX_SANCTUARIES}`;
    if (this.state.season < 3) {
      sancBtn.disabled = true;
      sancBtn.textContent = 'Season 3+';
    } else if (this.state.treaty.sanctuaries >= MAX_SANCTUARIES) {
      sancBtn.disabled = true;
      sancBtn.textContent = 'Maxed!';
    } else {
      const combinedCoins = p1.coins + p2.coins;
      sancBtn.disabled = combinedCoins < SANCTUARY_COST;
      sancBtn.textContent = `Fund (${SANCTUARY_COST}c)`;
    }

    // Ready buttons
    const r1 = document.getElementById('btn-p1-ready')!;
    const r2 = document.getElementById('btn-p2-ready')!;
    r1.textContent = p1.ready ? 'P1 Ready ✓' : 'P1 Ready (Space)';
    r2.textContent = p2.ready ? 'P2 Ready ✓' : 'P2 Ready (Enter)';

    drawRenewalCurve(this.elTreatyCurve, this.state, false);
  }

  public showSeasonSummary(opts: {
    startStock: number;
    endStockBeforeGrowth: number;
    regrowth: number;
    endStockAfterGrowth: number;
    sanctionMessages: string[];
    insight: string;
    insightTone: 'good' | 'warn' | 'danger';
    collapsed: boolean;
    triggeredJubilee: boolean;
  }): void {
    const [p1, p2] = this.state.players;
    const titleEl = document.getElementById('summary-title')!;
    const tagEl = document.getElementById('summary-tag')!;

    if (opts.collapsed) {
      titleEl.textContent = 'Fishery Collapsed — Game Over';
      tagEl.textContent = 'Tragedy of the Commons';
    } else if (opts.triggeredJubilee) {
      titleEl.textContent = 'Season 10 Victory — Endless Jubilee!';
      tagEl.textContent = 'Grand Coastal Festival!';
    } else {
      titleEl.textContent = `Season ${this.state.season} Complete!`;
      tagEl.textContent = `Water: ${getWaterStatusLabel(this.state)}`;
    }

    const statsEl = document.getElementById('summary-stats')!;
    statsEl.innerHTML = `
      <div class="summary-box">
        <div class="label">P1 Teal Catch</div>
        <div class="val" style="color:var(--teal-dark);">${p1.seasonCatch} fish</div>
      </div>
      <div class="summary-box">
        <div class="label">P2 Coral Catch</div>
        <div class="val" style="color:var(--coral-dark);">${p2.seasonCatch} fish</div>
      </div>
      <div class="summary-box">
        <div class="label">Natural Regrowth</div>
        <div class="val" style="color:var(--emerald);">+${opts.regrowth} fish</div>
      </div>
      <div class="summary-box">
        <div class="label">New Fish Stock</div>
        <div class="val">${opts.endStockAfterGrowth}</div>
      </div>
    `;

    const insightEl = document.getElementById('summary-insight')!;
    insightEl.textContent = opts.insight;
    insightEl.className =
      'insight-banner' +
      (opts.insightTone === 'warn'
        ? ' warn'
        : opts.insightTone === 'danger'
        ? ' danger'
        : '');

    const sancEl = document.getElementById('summary-sanctions')!;
    if (opts.sanctionMessages.length > 0) {
      sancEl.textContent = opts.sanctionMessages.join(' ');
      sancEl.classList.remove('hidden');
    } else {
      sancEl.classList.add('hidden');
    }

    const contBtn = document.getElementById('btn-summary-continue')!;
    const restartBtn = document.getElementById('btn-summary-restart')!;
    if (opts.collapsed) {
      contBtn.classList.add('hidden');
      restartBtn.classList.remove('hidden');
    } else {
      contBtn.classList.remove('hidden');
      contBtn.textContent = opts.triggeredJubilee
        ? 'Start Endless Jubilee Festival!'
        : `Plan Season ${this.state.season + 1} →`;
      restartBtn.classList.toggle('hidden', !this.state.jubileeActive);
    }

    this.syncScreenVisibility();
  }

  private labelForQuota(q: QuotaChoice): string {
    if (q === 'open') return 'Open Access';
    if (q === 'moderate') return 'Sustainable';
    return 'Conservation';
  }
}
