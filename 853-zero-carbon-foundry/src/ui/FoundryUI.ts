import { BAY_ORDER, BAYS, LOAN_OFFERS, SECURITY_TIERS } from '../data/bays';
import { GLOSSARY_ENTRIES, TUTORIAL_STEPS } from '../data/education';
import type { FoundryAudio } from '../audio/FoundryAudio';
import type { FoundrySim } from '../state/FoundrySim';
import type { BayId, FoundrySnapshot, QualityMode } from '../types';

type ActiveModal = 'none' | 'market' | 'glossary';

export class FoundryUI {
  private sim: FoundrySim;
  private audio: FoundryAudio;
  private activeModal: ActiveModal = 'none';
  private toastTimer: number | null = null;

  private titleOverlay: HTMLElement;
  private hudTop: HTMLElement;
  private hudBottom: HTMLElement;
  private modalHost: HTMLElement;
  private tutorialHost: HTMLElement;
  private popupHost: HTMLElement;
  private endOverlay: HTMLElement;
  private toastEl: HTMLElement;

  constructor(sim: FoundrySim, audio: FoundryAudio) {
    this.sim = sim;
    this.audio = audio;

    this.titleOverlay = this.mustEl('title-overlay');
    this.hudTop = this.mustEl('hud-top');
    this.hudBottom = this.mustEl('hud-bottom');
    this.modalHost = this.mustEl('modal-host');
    this.tutorialHost = this.mustEl('tutorial-host');
    this.popupHost = this.mustEl('popup-host');
    this.endOverlay = this.mustEl('end-overlay');
    this.toastEl = this.mustEl('toast-banner');

    this.bindStaticEvents();
    this.bindSimEvents();
    this.render(this.sim.getSnapshot());
  }

  private mustEl(id: string): HTMLElement {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Missing DOM element #${id}`);
    return el;
  }

  private bindStaticEvents(): void {
    const startBtn = document.getElementById('btn-start-game');
    startBtn?.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('upgrade_chime', 0.65);
      this.sim.startGame(true);
    });

    const quickStartBtn = document.getElementById('btn-start-skip-tut');
    quickStartBtn?.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('ui_click', 0.6);
      this.sim.startGame(false);
    });

    // Global delegated clicks inside HUD, modals, tutorial, popups, and end screen
    document.body.addEventListener('click', (e) => {
      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-action]');
      if (!target) return;
      this.audio.unlockAndStartBgm();
      const action = target.dataset.action;
      const val = target.dataset.value ?? '';
      this.handleAction(action ?? '', val);
    });
  }

  private bindSimEvents(): void {
    this.sim.on('stateChange', (snap) => this.render(snap));
    this.sim.on('batchStart', (bayId) => {
      if (bayId === 'steel') this.audio.playSfx('steel_arc', 0.65);
      else this.audio.playSfx('kiln_hum', 0.6);
    });
    this.sim.on('batchComplete', (evt) => {
      if (evt.subpar) this.audio.playSfx('alert_buzzer', 0.55);
      else this.audio.playSfx('cash_chime', 0.65);
    });
    this.sim.on('bayUpgraded', () => this.audio.playSfx('upgrade_chime', 0.75));
    this.sim.on('h2Purchased', () => this.audio.playSfx('h2_valve', 0.65));
    this.sim.on('securityUpgraded', () => this.audio.playSfx('upgrade_chime', 0.7));
    this.sim.on('sabotageStart', () => this.audio.playSfx('alert_buzzer', 0.75));
    this.sim.on('sabotageCleared', () => this.audio.playSfx('h2_valve', 0.7));
    this.sim.on('sabotageBlocked', () => this.audio.playSfx('upgrade_chime', 0.55));
    this.sim.on('victory', () => this.audio.playSfx('victory_fanfare', 0.8));
    this.sim.on('toast', (msg, tone) => this.showToast(msg, tone));
  }

  private handleAction(action: string, val: string): void {
    switch (action) {
      case 'select-bay':
        this.audio.playSfx('ui_click', 0.45);
        this.sim.selectBay(val as BayId);
        break;
      case 'run-batch':
        this.sim.runBatch(val ? (val as BayId) : undefined);
        break;
      case 'run-all':
        this.audio.playSfx('ui_click', 0.5);
        this.sim.runAllReadyBatches();
        break;
      case 'upgrade-bay':
        this.sim.upgradeBay(val ? (val as BayId) : undefined);
        break;
      case 'quality-mode':
        this.audio.playSfx('ui_click', 0.45);
        this.sim.setQualityMode(this.sim.getSnapshot().selectedBay, val as QualityMode);
        break;
      case 'open-market':
        this.audio.playSfx('ui_click', 0.5);
        this.activeModal = this.activeModal === 'market' ? 'none' : 'market';
        this.render(this.sim.getSnapshot());
        break;
      case 'open-glossary':
        this.audio.playSfx('ui_click', 0.5);
        this.activeModal = this.activeModal === 'glossary' ? 'none' : 'glossary';
        this.render(this.sim.getSnapshot());
        break;
      case 'close-modal':
        this.audio.playSfx('ui_click', 0.45);
        this.activeModal = 'none';
        this.render(this.sim.getSnapshot());
        break;
      case 'buy-h2':
        this.sim.buyH2(Number(val));
        break;
      case 'upgrade-tank':
        this.sim.upgradeH2Tank();
        break;
      case 'take-loan':
        this.sim.takeLoan(Number(val));
        break;
      case 'repay-loan':
        this.sim.repayLoan(Number(val));
        break;
      case 'upgrade-security':
        this.sim.upgradeSecurity();
        break;
      case 'purge-valve':
        this.sim.clearSabotage();
        break;
      case 'toggle-mute':
        this.audio.toggleMute();
        this.render(this.sim.getSnapshot());
        break;
      case 'tut-next':
        this.audio.playSfx('ui_click', 0.5);
        this.sim.nextTutorialStep();
        break;
      case 'tut-skip':
        this.audio.playSfx('ui_click', 0.5);
        this.sim.skipTutorial();
        break;
      case 'dismiss-popup':
        this.audio.playSfx('ui_click', 0.5);
        this.sim.dismissPopup();
        break;
      case 'play-again':
        this.audio.playSfx('upgrade_chime', 0.65);
        this.activeModal = 'none';
        this.sim.startGame(false);
        break;
      case 'keep-sandbox':
        this.audio.playSfx('ui_click', 0.5);
        this.sim.continueSandbox();
        break;
    }
  }

  private showToast(message: string, tone: 'info' | 'good' | 'warn' | 'alert'): void {
    this.toastEl.textContent = message;
    this.toastEl.className = `toast-banner visible tone-${tone}`;
    if (this.toastTimer !== null) window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.toastEl.classList.remove('visible');
    }, 3400);
  }

  public render(snap: FoundrySnapshot): void {
    const isPlaying = snap.screen === 'playing';
    const hasOverlay =
      isPlaying &&
      (snap.tutorialActive || snap.activePopup !== null || this.activeModal !== 'none');

    this.titleOverlay.classList.toggle('hidden', snap.screen !== 'title');
    this.hudTop.classList.toggle('hidden', !isPlaying || hasOverlay);
    this.hudBottom.classList.toggle('hidden', !isPlaying || hasOverlay);

    if (isPlaying) {
      if (!hasOverlay) {
        this.renderTopHud(snap);
        this.renderBottomDock(snap);
      }
      this.renderModal(snap);
      this.renderTutorial(snap);
      this.renderPopup(snap);
    } else {
      this.modalHost.innerHTML = '';
      this.tutorialHost.innerHTML = '';
      this.popupHost.innerHTML = '';
    }

    this.renderEndScreen(snap);
  }

  private renderTopHud(snap: FoundrySnapshot): void {
    const unitPrice = this.sim.getEffectiveH2UnitPrice();
    const phaseLabel =
      snap.marketPhase === 'surplus'
        ? 'SURPLUS'
        : snap.marketPhase === 'spike'
          ? 'SPIKE!'
          : 'NORMAL';
    const phaseClass =
      snap.marketPhase === 'surplus'
        ? 'pill-good'
        : snap.marketPhase === 'spike'
          ? 'pill-alert'
          : 'pill-neutral';

    const loanBadge =
      snap.loanBalance > 0
        ? `<span class="stat-sub warn">Debt: $${snap.loanBalance}</span>`
        : `<span class="stat-sub good">Debt-Free</span>`;

    const valveAlert = snap.valveSabotaged
      ? `<button class="btn-alert pulse" data-action="purge-valve">PURGE VALVE!</button>`
      : '';

    this.hudTop.innerHTML = `
      <div class="hud-stats">
        <div class="stat-card">
          <span class="stat-label">CAPITAL</span>
          <span class="stat-value money">$${snap.capital}</span>
          ${loanBadge}
        </div>
        <div class="stat-card">
          <span class="stat-label">GREEN H2 TANK</span>
          <span class="stat-value h2">${snap.h2Stock}/${snap.h2Capacity} kg</span>
          <span class="stat-sub ${phaseClass}">$${unitPrice}/kg · ${phaseLabel}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">CHEMICAL CO2</span>
          <span class="stat-value ${snap.totalCo2PerCycle === 0 ? 'h2' : 'co2'}">${snap.totalCo2PerCycle}t / cycle</span>
          <div class="co2-bar"><div class="co2-fill" style="width:${snap.co2ReductionPct}%"></div></div>
        </div>
        <div class="stat-card hide-narrow">
          <span class="stat-label">AVG QUALITY</span>
          <span class="stat-value">${snap.avgQuality}%</span>
          <span class="stat-sub">Score: ${snap.score}</span>
        </div>
      </div>
      <div class="hud-actions">
        ${valveAlert}
        <button class="btn-hud ${this.activeModal === 'market' ? 'active' : ''}" data-action="open-market">H2 &amp; BANK</button>
        <button class="btn-hud ${this.activeModal === 'glossary' ? 'active' : ''}" data-action="open-glossary">GLOSSARY</button>
        <button class="btn-hud icon-btn" data-action="toggle-mute" aria-label="Toggle Sound">${this.audio.isMuted() ? '🔇' : '🔊'}</button>
      </div>
    `;
  }

  private renderBottomDock(snap: FoundrySnapshot): void {
    const bayId = snap.selectedBay;
    const def = BAYS[bayId];
    const st = snap.bays[bayId];
    const spec = def.tiers[st.tier];
    const nextSpec = st.tier < 2 ? def.tiers[(st.tier + 1) as 1 | 2] : null;
    const canAffordUpgrade = nextSpec ? snap.capital >= nextSpec.upgradeCost : false;

    const tabs = BAY_ORDER.map((id) => {
      const b = BAYS[id];
      const bst = snap.bays[id];
      const active = id === bayId ? 'active' : '';
      const clean = bst.tier === 2 ? 'clean' : '';
      return `<button class="bay-tab ${active} ${clean}" data-action="select-bay" data-value="${id}">
        <span>${b.shortLabel}</span>
        <span class="bay-tier-pip">T${bst.tier}</span>
      </button>`;
    }).join('');

    const runLabel = st.running
      ? `RUNNING ${Math.round(st.progress * 100)}%`
      : `RUN BATCH (+$${spec.basePayout})`;

    const upgradeHtml = nextSpec
      ? `<button class="btn-upgrade ${canAffordUpgrade ? 'ready' : ''}" data-action="upgrade-bay" data-value="${bayId}" ${canAffordUpgrade ? '' : 'disabled'}>
           UPGRADE: ${nextSpec.shortName} ($${nextSpec.upgradeCost})
         </button>`
      : `<div class="max-badge">ZERO-CO2 CERTIFIED ✓</div>`;

    this.hudBottom.innerHTML = `
      <div class="bay-tabs-row">
        <div class="bay-tabs">${tabs}</div>
        <button class="btn-run-all" data-action="run-all">RUN ALL READY</button>
      </div>
      <div class="bay-inspector">
        <div class="inspector-info">
          <div class="inspector-head">
            <span class="bay-title">${def.title}</span>
            <span class="tier-chip tier-${st.tier}">Tier ${st.tier}: ${spec.name}</span>
          </div>
          <div class="chem-line"><strong>Reaction:</strong> <code>${spec.chemistryEquation}</code></div>
          <div class="spec-row">
            <span>CO2: <strong class="${spec.co2PerBatch === 0 ? 'txt-h2' : 'txt-co2'}">${spec.co2PerBatch}t</strong></span>
            <span>H2 Need: <strong class="txt-h2">${spec.h2Required} kg</strong></span>
            <span>Min Spec: <strong>${spec.minQualitySpec}%</strong></span>
          </div>
        </div>
        <div class="inspector-controls">
          <div class="mode-group" title="Structural Strength Calibration">
            <button class="mode-btn ${st.qualityMode === 'rush' ? 'active' : ''}" data-action="quality-mode" data-value="rush" ${st.running ? 'disabled' : ''}>Rush</button>
            <button class="mode-btn ${st.qualityMode === 'standard' ? 'active' : ''}" data-action="quality-mode" data-value="standard" ${st.running ? 'disabled' : ''}>Standard</button>
            <button class="mode-btn ${st.qualityMode === 'precision' ? 'active' : ''}" data-action="quality-mode" data-value="precision" ${st.running ? 'disabled' : ''}>Precision ($30)</button>
          </div>
          <div class="action-buttons">
            <button class="btn-primary" data-action="run-batch" data-value="${bayId}" ${st.running ? 'disabled' : ''}>${runLabel}</button>
            ${upgradeHtml}
          </div>
        </div>
      </div>
    `;
  }

  private renderModal(snap: FoundrySnapshot): void {
    if (this.activeModal === 'none') {
      this.modalHost.innerHTML = '';
      return;
    }

    if (this.activeModal === 'market') {
      const unitPrice = this.sim.getEffectiveH2UnitPrice();
      const tankCost = snap.h2TankLevel === 0 ? 220 : 360;
      const nextSec = snap.securityLevel < 2 ? SECURITY_TIERS[snap.securityLevel + 1] : null;
      const curSec = SECURITY_TIERS[snap.securityLevel];

      const sparkBars = snap.marketHistory
        .map((p) => {
          const h = Math.round((p / 16) * 100);
          const col = p <= 6 ? '#22ff88' : p >= 12 ? '#ff5f6d' : '#ffaa22';
          return `<div class="spark-bar" style="height:${h}%;background:${col}" title="$${p}/kg"></div>`;
        })
        .join('');

      const loanBtns = LOAN_OFFERS.map((l) => {
        const owed = Math.round(l.principal * (1 + l.interestRate));
        return `<button class="btn-secondary" data-action="take-loan" data-value="${l.principal}">
          Borrow $${l.principal} <small>(Repay $${owed} @ ${Math.round(l.interestRate * 100)}%)</small>
        </button>`;
      }).join('');

      this.modalHost.innerHTML = `
        <div class="modal-backdrop">
          <div class="modal-card wide">
            <div class="modal-header">
              <h2>Regional H2 Pipeline, Bank Loans &amp; Valve Security</h2>
              <button class="btn-close" data-action="close-modal">✕</button>
            </div>
            <div class="modal-grid">
              <section class="panel-box">
                <h3>Green Hydrogen (H2) Market</h3>
                <p class="panel-note">Buy low during solar/wind surpluses! Tank: <strong>${snap.h2Stock}/${snap.h2Capacity} kg</strong></p>
                <div class="price-row">
                  <span class="big-price">$${unitPrice}/kg</span>
                  <div class="sparkline">${sparkBars}</div>
                </div>
                <div class="btn-row">
                  <button class="btn-primary" data-action="buy-h2" data-value="25">+25 kg ($${unitPrice * 25})</button>
                  <button class="btn-primary" data-action="buy-h2" data-value="60">+60 kg ($${unitPrice * 60})</button>
                  <button class="btn-secondary" data-action="buy-h2" data-value="120">Fill Tank</button>
                </div>
                ${
                  snap.h2TankLevel < 2
                    ? `<button class="btn-upgrade-sm" data-action="upgrade-tank">Expand H2 Tank (+120 kg) — $${tankCost}</button>`
                    : `<div class="status-ok">Max H2 Tank Capacity Reached ✓</div>`
                }
              </section>

              <section class="panel-box">
                <h3>Short-Term Transition Loans</h3>
                <p class="panel-note">Borrow during H2 price spikes. Unpaid debt withholds <strong>30–35%</strong> of future batch funding.</p>
                <div class="debt-line">Current Loan Balance: <strong class="${snap.loanBalance > 0 ? 'txt-co2' : 'txt-h2'}">$${snap.loanBalance}</strong></div>
                <div class="btn-col">${loanBtns}</div>
                ${
                  snap.loanBalance > 0
                    ? `<div class="btn-row" style="margin-top:8px">
                         <button class="btn-primary" data-action="repay-loan" data-value="200">Repay $200</button>
                         <button class="btn-secondary" data-action="repay-loan" data-value="${snap.loanBalance}">Pay Off All ($${snap.loanBalance})</button>
                       </div>`
                    : ''
                }
              </section>

              <section class="panel-box full-span">
                <h3>Pipeline Intake Valve Security</h3>
                <p class="panel-note">Current: <strong>${curSec.name}</strong> — ${curSec.description}</p>
                <div class="btn-row">
                  ${
                    snap.valveSabotaged
                      ? `<button class="btn-alert" data-action="purge-valve">PURGE RIVAL TAMPERING NOW</button>`
                      : `<span class="status-ok">Intake Valve Pressure Nominal ✓</span>`
                  }
                  ${
                    nextSec
                      ? `<button class="btn-upgrade ready" data-action="upgrade-security">Install ${nextSec.name} ($${nextSec.cost})</button>`
                      : `<span class="status-ok">Max Cyber-Shield Installed ✓</span>`
                  }
                </div>
              </section>
            </div>
          </div>
        </div>
      `;
      return;
    }

    if (this.activeModal === 'glossary') {
      const items = GLOSSARY_ENTRIES.map(
        (g) => `
        <div class="glossary-item">
          <div class="glossary-term">${g.term}</div>
          <div class="glossary-def">${g.simpleMeaning}</div>
          <div class="glossary-why"><strong>Why it matters:</strong> ${g.whyItMatters}</div>
        </div>`,
      ).join('');

      this.modalHost.innerHTML = `
        <div class="modal-backdrop">
          <div class="modal-card wide">
            <div class="modal-header">
              <h2>Engineer’s Plain-Language Glossary</h2>
              <button class="btn-close" data-action="close-modal">✕</button>
            </div>
            <div class="glossary-list">${items}</div>
          </div>
        </div>
      `;
    }
  }

  private renderTutorial(snap: FoundrySnapshot): void {
    if (!snap.tutorialActive) {
      this.tutorialHost.innerHTML = '';
      return;
    }
    const step = TUTORIAL_STEPS[snap.tutorialStep];
    const isLast = snap.tutorialStep === TUTORIAL_STEPS.length - 1;
    this.tutorialHost.innerHTML = `
      <div class="modal-backdrop light">
        <div class="modal-card tutorial-card">
          <div class="tut-badge">ONBOARDING · STEP ${step.step} OF ${TUTORIAL_STEPS.length}</div>
          <h2>${step.title}</h2>
          <p class="tut-body">${step.body}</p>
          <div class="tut-actions">
            <button class="btn-ghost" data-action="tut-skip">Skip Tutorial</button>
            <button class="btn-primary" data-action="tut-next">${isLast ? 'Start Engineering!' : 'Next Step →'}</button>
          </div>
        </div>
      </div>
    `;
  }

  private renderPopup(snap: FoundrySnapshot): void {
    if (!snap.activePopup || snap.tutorialActive) {
      this.popupHost.innerHTML = '';
      return;
    }
    const p = snap.activePopup;
    this.popupHost.innerHTML = `
      <div class="modal-backdrop light">
        <div class="modal-card concept-card">
          <div class="tut-badge concept">${p.badge}</div>
          <h2>${p.title}</h2>
          <p class="tut-body">${p.summary}</p>
          <div class="realworld-box"><strong>Real-World Science:</strong> ${p.realWorldLink}</div>
          <div class="tip-box"><strong>Engineer Tip:</strong> ${p.tip}</div>
          <div class="tut-actions">
            <button class="btn-primary" data-action="dismiss-popup">Got It!</button>
          </div>
        </div>
      </div>
    `;
  }

  private renderEndScreen(snap: FoundrySnapshot): void {
    if (snap.screen !== 'victory' && snap.screen !== 'gameover') {
      this.endOverlay.classList.add('hidden');
      return;
    }
    this.endOverlay.classList.remove('hidden');
    const isWin = snap.screen === 'victory';
    this.endOverlay.innerHTML = `
      <div class="end-card">
        <div class="tut-badge ${isWin ? '' : 'concept'}">${isWin ? 'ZERO-CARBON CERTIFIED!' : 'BUDGET INSOLVENT'}</div>
        <h1>${isWin ? 'Foundry Decarbonized!' : 'Foundry Needs Refinancing'}</h1>
        <p class="tut-body">
          ${
            isWin
              ? 'Incredible work, Engineer! You eliminated 100% of direct chemical CO2 across Cement, Steel, Ammonia, and Aviation Fuel using Green Hydrogen and clean chemistry.'
              : 'Your capital ran dry under debt pressure. Try buying Green H2 during renewable surpluses and keeping batch strength above spec!'
          }
        </p>
        <div class="end-stats">
          <div><span>Final Score</span><strong>${snap.score}</strong></div>
          <div><span>Chemical CO2</span><strong class="txt-h2">${snap.totalCo2PerCycle}t / cycle</strong></div>
          <div><span>Avg Strength Spec</span><strong>${snap.avgQuality}%</strong></div>
          <div><span>Batches Run</span><strong>${snap.batchesCompleted}</strong></div>
        </div>
        <div class="tut-actions">
          ${isWin ? `<button class="btn-secondary" data-action="keep-sandbox">Continue Sandbox</button>` : ''}
          <button class="btn-primary" data-action="play-again">Play Again</button>
        </div>
      </div>
    `;
  }
}
