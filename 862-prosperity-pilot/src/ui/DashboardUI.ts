import {
  PolicyConfig,
  ReferendumOption,
  SimulationState
} from '../types';
import { calculateBudget } from '../simulation';
import { GLOSSARY_TERMS, TUTORIAL_STEPS } from '../glossary';

export interface DashboardCallbacks {
  onStartGame: (withTutorial: boolean) => void;
  onPolicyChange: (patch: Partial<PolicyConfig>) => void;
  onAdvanceYear: () => void;
  onResolveReferendum: (option: ReferendumOption) => void;
  onDismissConcept: () => void;
  onTutorialNext: () => void;
  onTutorialPrev: () => void;
  onTutorialSkip: () => void;
  onRestart: () => void;
  onToggleMute: () => boolean;
  onUiClick: () => void;
  onSliderTick: () => void;
}

export class DashboardUI {
  private root: HTMLElement;
  private cb: DashboardCallbacks;
  private activeGlossaryKey: string | null = null;
  private showFullGlossary = false;
  private mobileTab: 'policy' | 'gauges' = 'policy';
  private isMuted = false;
  private wantTutorial = true;

  constructor(root: HTMLElement, callbacks: DashboardCallbacks) {
    this.root = root;
    this.cb = callbacks;
  }

  public setMutedState(muted: boolean): void {
    this.isMuted = muted;
  }

  public render(state: SimulationState): void {
    if (state.screen === 'title') {
      this.renderTitleScreen();
      return;
    }

    const budget = calculateBudget(state.policy, state.metrics);
    const m = state.metrics;
    const prev = state.previousMetrics;

    const treasuryClass = m.treasury >= 0 ? 'positive' : 'negative';
    const balanceSign = budget.projectedBalance >= 0 ? '+' : '';
    const balanceClass = budget.projectedBalance >= 0 ? 'surplus' : 'deficit';
    const maxUbi = state.ubiCap ?? 1500;

    const tutorialStepData = state.tutorialActive ? TUTORIAL_STEPS[state.tutorialStep] : null;
    const isTour = (key: string) =>
      tutorialStepData?.highlightSelector === `[data-tour="${key}"]` ? 'tutorial-highlight' : '';

    const html = `
      <div>
        <header class="top-bar">
          <div class="top-group">
            <div class="brand-pill">
              <span class="brand-title">Prosperity Pilot</span>
              <span class="year-badge">Year ${state.year} / ${state.maxYears}</span>
            </div>
            <div class="stat-pill ${treasuryClass}">
              <span class="pill-label">Treasury</span>
              <span class="pill-val">$${m.treasury.toFixed(1)}M</span>
            </div>
            <div class="stat-pill positive">
              <span class="pill-label">Green Parks</span>
              <span class="pill-val">${m.greenSpaces} / 5</span>
            </div>
          </div>
          <div class="top-group">
            <button class="icon-btn" id="btn-glossary" type="button" aria-label="Open Policy Glossary">? Glossary</button>
            <button class="icon-btn" id="btn-mute" type="button" aria-label="Toggle Sound">${this.isMuted ? 'Sound: Off' : 'Sound: On'}</button>
          </div>
        </header>
        ${state.tutorialActive ? '' : `<div class="city-ticker-wrap"><div class="city-ticker">${this.escapeHtml(state.headline)}</div></div>`}
      </div>

      <section>
        <div class="mobile-tabs">
          <button class="mobile-tab-btn ${this.mobileTab === 'policy' ? 'active' : ''}" data-mobile-tab="policy" type="button">Policy Levers</button>
          <button class="mobile-tab-btn ${this.mobileTab === 'gauges' ? 'active' : ''}" data-mobile-tab="gauges" type="button">City Gauges</button>
        </div>

        <div class="dashboard-dock">
          <!-- LEFT: POLICY CONTROL DESK -->
          <div class="panel-card ${this.mobileTab !== 'policy' ? 'mobile-hidden' : ''}">
            <div class="panel-header">
              <span class="panel-title">Municipal Policy Desk</span>
              <span class="panel-sub">Rev $${budget.totalRevenue.toFixed(1)}M • Cost $${budget.totalExpenses.toFixed(1)}M</span>
            </div>

            <div class="sliders-grid">
              <div class="slider-row ubi-row ${isTour('ubi')}" data-tour="ubi">
                <div class="slider-label-line">
                  <span class="slider-name">
                    UBI Cash Floor
                    <button class="help-dot" data-term="ubi" type="button" aria-label="What is UBI?">?</button>
                  </span>
                  <span class="slider-value" id="val-ubi">$${state.policy.ubiMonthly}/mo</span>
                </div>
                <input id="slider-ubi" type="range" min="0" max="${maxUbi}" step="100" value="${state.policy.ubiMonthly}" />
                <span class="slider-hint">${state.ubiCap ? `Voter cap: $${state.ubiCap}/mo` : 'Slashes poverty & sparks local shops'}</span>
              </div>

              <div class="slider-row ${isTour('taxes')}" data-tour="taxes">
                <div class="slider-label-line">
                  <span class="slider-name">
                    Carbon Dividend
                    <button class="help-dot" data-term="carbon" type="button" aria-label="What is Carbon Dividend?">?</button>
                  </span>
                  <span class="slider-value" id="val-carbon">${state.policy.carbonRate}%</span>
                </div>
                <input id="slider-carbon" type="range" min="0" max="100" step="5" value="${state.policy.carbonRate}" />
                <span class="slider-hint">+$${budget.carbonRevenue.toFixed(1)}M • Cleaner air & health</span>
              </div>

              <div class="slider-row ${isTour('taxes')}">
                <div class="slider-label-line">
                  <span class="slider-name">
                    Land-Value Tax
                    <button class="help-dot" data-term="lvt" type="button" aria-label="What is Land-Value Tax?">?</button>
                  </span>
                  <span class="slider-value" id="val-lvt">${state.policy.lvtRate}%</span>
                </div>
                <input id="slider-lvt" type="range" min="0" max="100" step="5" value="${state.policy.lvtRate}" />
                <span class="slider-hint">+$${budget.lvtRevenue.toFixed(1)}M • Curbs housing rents</span>
              </div>

              <div class="slider-row ${isTour('taxes')}">
                <div class="slider-label-line">
                  <span class="slider-name">
                    VAT (Sales Tax)
                    <button class="help-dot" data-term="vat" type="button" aria-label="What is VAT?">?</button>
                  </span>
                  <span class="slider-value" id="val-vat">${state.policy.vatRate}%</span>
                </div>
                <input id="slider-vat" type="range" min="0" max="25" step="1" value="${state.policy.vatRate}" />
                <span class="slider-hint">+$${budget.vatRevenue.toFixed(1)}M • High rates lift inflation</span>
              </div>
            </div>

            <div class="policy-footer">
              <div class="ledger-preview">
                <span>Projected Annual Balance <button class="help-dot" data-term="surplus" type="button" aria-label="What is Fiscal Surplus?">?</button></span>
                <strong class="${balanceClass}">${balanceSign}$${budget.projectedBalance.toFixed(1)}M / yr ${budget.projectedBalance >= 4 ? '(+Park Surplus!)' : ''}</strong>
              </div>
              <button class="btn-advance ${isTour('advance')}" id="btn-advance" data-tour="advance" type="button">
                ${state.year < state.maxYears - 1 ? `Enact Year ${state.year + 1} →` : 'Finish Year 10 →'}
              </button>
            </div>
          </div>

          <!-- RIGHT: ECONOMIC & WELLBEING GAUGES -->
          <div class="panel-card ${isTour('gauges')} ${this.mobileTab !== 'gauges' ? 'mobile-hidden' : ''}" data-tour="gauges">
            <div class="panel-header">
              <span class="panel-title">Economic & Wellbeing Gauges</span>
              <span class="panel-sub">${this.nextReferendumLabel(state.year)}</span>
            </div>

            <div class="gauges-grid">
              ${this.renderGaugeCard('Poverty Rate', 'poverty', `${m.povertyRate.toFixed(1)}%`, m.povertyRate - prev.povertyRate, true, Math.min(100, m.povertyRate * 3.5), m.povertyRate <= 8 ? 'good' : m.povertyRate <= 14 ? 'warn' : 'bad')}
              ${this.renderGaugeCard('Inflation', 'inflation', `${m.inflation.toFixed(1)}%`, m.inflation - prev.inflation, true, Math.min(100, m.inflation * 10), m.inflation <= 3.5 ? 'good' : m.inflation <= 5.0 ? 'warn' : 'bad')}
              ${this.renderGaugeCard('Housing Rents', 'rents', `$${Math.round(m.housingRent)}`, m.housingRent - prev.housingRent, true, Math.min(100, ((m.housingRent - 900) / 1300) * 100), m.housingRent <= 1420 ? 'good' : m.housingRent <= 1600 ? 'warn' : 'bad')}
              ${this.renderGaugeCard('Startups', 'startups', `${Math.round(m.startups)}`, m.startups - prev.startups, false, Math.min(100, (m.startups / 130) * 100), 'info')}
              ${this.renderGaugeCard('Public Health', 'health', `${Math.round(m.publicHealth)}/100`, m.publicHealth - prev.publicHealth, false, m.publicHealth, m.publicHealth >= 72 ? 'good' : m.publicHealth >= 55 ? 'warn' : 'bad')}
              ${this.renderGaugeCard('Voter Approval', 'approval', `${Math.round(m.voterApproval)}%`, m.voterApproval - prev.voterApproval, false, m.voterApproval, m.voterApproval >= 60 ? 'good' : m.voterApproval >= 48 ? 'warn' : 'bad')}
            </div>
          </div>
        </div>
      </section>

      ${tutorialStepData ? this.renderTutorialCard(state.tutorialStep) : ''}
      ${state.activeReferendum ? this.renderReferendumModal(state) : ''}
      ${!state.activeReferendum && state.pendingConcept ? this.renderConceptModal(state) : ''}
      ${state.screen === 'gameover' && state.report ? this.renderReportModal(state) : ''}
      ${this.showFullGlossary ? this.renderGlossaryModal() : ''}
      ${this.activeGlossaryKey ? this.renderSingleTermModal(this.activeGlossaryKey) : ''}
    `;

    this.root.innerHTML = html;
    this.bindEvents(state);
  }

  private renderTitleScreen(): void {
    this.root.innerHTML = `
      <div class="title-overlay">
        <div class="title-card">
          <span class="title-kicker">10-Year Municipal Economics Lab</span>
          <h1 class="title-heading">Prosperity Pilot</h1>
          <p class="title-subtitle">
            Step into City Hall as Chief Policy Economist. Design a Universal Basic Income (UBI) funded by Carbon Dividends, Land-Value Taxes, and VAT—and see if your city can end poverty without triggering runaway inflation.
          </p>
          <div class="title-pillars">
            <div class="pillar-chip">
              <strong>Balance the Ledger</strong>
              <span>Fund monthly cash floors while earning surpluses for Green Space parks.</span>
            </div>
            <div class="pillar-chip">
              <strong>Watch the City React</strong>
              <span>See main-street startups, parks, and strolling neighbors respond live.</span>
            </div>
            <div class="pillar-chip">
              <strong>Win Referendums</strong>
              <span>Keep Voter Approval above 60% at Years 3, 6 &amp; 9—or negotiate compromises.</span>
            </div>
          </div>
          <div class="title-actions">
            <button class="btn-primary" id="btn-start-game" type="button">Start 10-Year Pilot</button>
            <label class="tutorial-opt">
              <input type="checkbox" id="chk-tutorial" ${this.wantTutorial ? 'checked' : ''} />
              <span>Include interactive walkthrough tutorial</span>
            </label>
          </div>
        </div>
      </div>
    `;

    const startBtn = this.root.querySelector<HTMLButtonElement>('#btn-start-game');
    const chk = this.root.querySelector<HTMLInputElement>('#chk-tutorial');
    chk?.addEventListener('change', () => {
      this.wantTutorial = chk.checked;
    });
    startBtn?.addEventListener('click', () => {
      this.cb.onStartGame(this.wantTutorial);
    });
  }

  private renderGaugeCard(
    label: string,
    termKey: string,
    valueText: string,
    delta: number,
    lowerIsBetter: boolean,
    fillPct: number,
    tone: 'good' | 'warn' | 'bad' | 'info'
  ): string {
    const absDelta = Math.abs(delta);
    let deltaText = '—';
    let deltaClass = 'flat';
    if (absDelta >= 0.1) {
      const sign = delta > 0 ? '▲' : '▼';
      const formatted = termKey === 'rents' || termKey === 'startups'
        ? `${Math.round(absDelta)}`
        : `${absDelta.toFixed(1)}`;
      deltaText = `${sign}${formatted}`;
      const isGood = lowerIsBetter ? delta < 0 : delta > 0;
      deltaClass = isGood ? 'good' : 'bad';
    }

    return `
      <div class="gauge-card">
        <div class="gauge-top">
          <span class="gauge-label">
            ${label}
            <button class="help-dot" data-term="${termKey}" type="button" aria-label="Explain ${label}">?</button>
          </span>
        </div>
        <div class="gauge-value-row">
          <span class="gauge-val">${valueText}</span>
          <span class="gauge-delta ${deltaClass}">${deltaText}</span>
        </div>
        <div class="meter-track">
          <div class="meter-fill ${tone}" style="width: ${Math.max(4, Math.min(100, fillPct)).toFixed(0)}%"></div>
        </div>
      </div>
    `;
  }

  private nextReferendumLabel(year: number): string {
    if (year < 3) return 'Next Referendum: Year 3';
    if (year < 6) return 'Next Referendum: Year 6';
    if (year < 9) return 'Next Referendum: Year 9';
    return 'Final Stretch: Year 10 Report';
  }

  private renderTutorialCard(stepIdx: number): string {
    const step = TUTORIAL_STEPS[stepIdx];
    const isLast = stepIdx === TUTORIAL_STEPS.length - 1;
    return `
      <div class="tutorial-card" role="dialog" aria-label="Interactive Tutorial">
        <span class="tutorial-step-tag">Guided Walkthrough • Step ${stepIdx + 1} of ${TUTORIAL_STEPS.length}</span>
        <h3>${this.escapeHtml(step.title)}</h3>
        <p>${this.escapeHtml(step.body)}</p>
        <div class="tutorial-actions">
          <button class="btn-secondary" id="btn-tut-skip" type="button">Skip Tour</button>
          <div class="tutorial-nav">
            ${stepIdx > 0 ? '<button class="btn-secondary" id="btn-tut-prev" type="button">Back</button>' : ''}
            <button class="btn-advance" id="btn-tut-next" type="button">${isLast ? 'Start Managing!' : 'Next →'}</button>
          </div>
        </div>
      </div>
    `;
  }

  private renderReferendumModal(state: SimulationState): string {
    const ref = state.activeReferendum!;
    const statusClass = ref.passedMandate ? 'mandate' : 'compromise';
    const statusText = ref.passedMandate
      ? `Mandate Passed! (${ref.approvalAtVote}% Approval ≥ 60%)`
      : `Compromise Needed (${ref.approvalAtVote}% Approval < 60%)`;

    const optionsHtml = ref.options
      .map(
        (opt) => `
          <button class="ballot-option-btn" data-ref-option="${opt.id}" type="button">
            <strong>${this.escapeHtml(opt.title)}</strong>
            <span>${this.escapeHtml(opt.description)}</span>
            <span class="ballot-impact">${this.escapeHtml(opt.impactLabel)}</span>
          </button>
        `
      )
      .join('');

    return `
      <div class="modal-backdrop" role="dialog" aria-modal="true">
        <div class="modal-card">
          <span class="modal-badge ballot">Official Municipal Ballot • Year ${ref.year}</span>
          <h2 class="modal-title">${this.escapeHtml(ref.title)}</h2>
          <div class="ballot-status ${statusClass}">
            <span>${statusText}</span>
          </div>
          <p class="modal-body">${this.escapeHtml(ref.summary)}</p>
          <div class="ballot-options">${optionsHtml}</div>
        </div>
      </div>
    `;
  }

  private renderConceptModal(state: SimulationState): string {
    const c = state.pendingConcept!;
    return `
      <div class="modal-backdrop" role="dialog" aria-modal="true">
        <div class="modal-card">
          <span class="modal-badge ${c.badgeStyle}">${this.escapeHtml(c.badge)}</span>
          <h2 class="modal-title">${this.escapeHtml(c.title)}</h2>
          <p class="modal-body">${this.escapeHtml(c.body)}</p>
          <div class="modal-tip">${this.escapeHtml(c.tip)}</div>
          <div class="modal-footer">
            <button class="btn-primary" id="btn-concept-ok" type="button">Got It!</button>
          </div>
        </div>
      </div>
    `;
  }

  private renderReportModal(state: SimulationState): string {
    const r = state.report!;
    const history = state.history;
    const svgW = 540;
    const svgH = 110;
    const makePath = (vals: number[], minV: number, maxV: number) => {
      return vals
        .map((v, i) => {
          const x = (i / Math.max(1, vals.length - 1)) * (svgW - 20) + 10;
          const norm = (v - minV) / Math.max(1, maxV - minV);
          const y = svgH - 12 - Math.max(0, Math.min(1, norm)) * (svgH - 24);
          return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
        })
        .join(' ');
    };

    const povertyPath = makePath(history.map((h) => h.metrics.povertyRate), 0, 25);
    const healthPath = makePath(history.map((h) => h.metrics.publicHealth), 25, 100);
    const inflationPath = makePath(history.map((h) => h.metrics.inflation), 0, 10);

    return `
      <div class="modal-backdrop" role="dialog" aria-modal="true">
        <div class="modal-card wide">
          <div class="report-header">
            <div>
              <span class="modal-badge surplus">10-Year Policy Impact Report</span>
              <h2 class="modal-title">${this.escapeHtml(r.archetype)}</h2>
              <p class="modal-body" style="margin-bottom:0">${this.escapeHtml(r.summary)}</p>
            </div>
            <div class="grade-circle">
              <span class="grade-letter">${r.grade}</span>
              <span class="grade-score">${r.score}/100</span>
            </div>
          </div>

          <div class="report-grid">
            <div class="report-stat">
              <div class="rs-label">Poverty Rate</div>
              <div class="rs-val">${state.metrics.povertyRate.toFixed(1)}%</div>
              <div class="rs-note">${r.povertyDrop >= 0 ? `▼ ${r.povertyDrop.toFixed(1)}% reduced` : `▲ ${Math.abs(r.povertyDrop).toFixed(1)}% rose`}</div>
            </div>
            <div class="report-stat">
              <div class="rs-label">Avg Annual Inflation</div>
              <div class="rs-val">${r.avgInflation.toFixed(1)}%</div>
              <div class="rs-note">${r.avgInflation <= 3.8 ? 'Healthy price stability' : 'Elevated price pressure'}</div>
            </div>
            <div class="report-stat">
              <div class="rs-label">Small-Business Startups</div>
              <div class="rs-val">${Math.round(state.metrics.startups)}</div>
              <div class="rs-note">${r.startupGrowth >= 0 ? `+${r.startupGrowth} new shops` : `${r.startupGrowth} net change`}</div>
            </div>
            <div class="report-stat">
              <div class="rs-label">Public Health &amp; Parks</div>
              <div class="rs-val">${r.finalHealth}/100</div>
              <div class="rs-note">${r.greenSpaces} / 5 Green Spaces built</div>
            </div>
            <div class="report-stat">
              <div class="rs-label">Final City Treasury</div>
              <div class="rs-val">$${r.finalTreasury.toFixed(1)}M</div>
              <div class="rs-note">${r.finalTreasury >= 0 ? 'Fiscally solvent' : 'Ended in municipal debt'}</div>
            </div>
            <div class="report-stat">
              <div class="rs-label">Voter Referendums</div>
              <div class="rs-val">${r.referendumsPassed} / 3</div>
              <div class="rs-note">Clean mandates won</div>
            </div>
          </div>

          <div class="sparkline-box">
            <div class="sparkline-legend">
              <span><i class="legend-dot" style="background:#5c996f"></i>Public Health</span>
              <span><i class="legend-dot" style="background:#558cb8"></i>Poverty Rate</span>
              <span><i class="legend-dot" style="background:#d96b52"></i>Inflation</span>
            </div>
            <svg viewBox="0 0 ${svgW} ${svgH}" width="100%" height="96" aria-label="10-year economic trend chart">
              <line x1="10" y1="${svgH - 12}" x2="${svgW - 10}" y2="${svgH - 12}" stroke="#dfd4c2" stroke-width="1.5" />
              <path d="${healthPath}" fill="none" stroke="#5c996f" stroke-width="3" stroke-linecap="round" />
              <path d="${povertyPath}" fill="none" stroke="#558cb8" stroke-width="3" stroke-linecap="round" />
              <path d="${inflationPath}" fill="none" stroke="#d96b52" stroke-width="2.5" stroke-dasharray="5 4" stroke-linecap="round" />
            </svg>
          </div>

          <div class="modal-footer">
            <button class="btn-primary" id="btn-play-again" type="button">Run New 10-Year Experiment</button>
          </div>
        </div>
      </div>
    `;
  }

  private renderGlossaryModal(): string {
    const items = Object.values(GLOSSARY_TERMS)
      .map(
        (t) => `
          <div class="glossary-item">
            <strong>${this.escapeHtml(t.term)}</strong>
            <p>${this.escapeHtml(t.shortDef)}</p>
            <p class="real-world">${this.escapeHtml(t.realWorld)}</p>
          </div>
        `
      )
      .join('');

    return `
      <div class="modal-backdrop" role="dialog" aria-modal="true">
        <div class="modal-card wide">
          <span class="modal-badge brief">Plain-Language Economics Guide</span>
          <h2 class="modal-title">City Policy Glossary</h2>
          <p class="modal-body">Clear definitions for students, families, and aspiring municipal economists.</p>
          <div class="glossary-list">${items}</div>
          <div class="modal-footer">
            <button class="btn-primary" id="btn-close-glossary" type="button">Back to City Hall</button>
          </div>
        </div>
      </div>
    `;
  }

  private renderSingleTermModal(termKey: string): string {
    const t = GLOSSARY_TERMS[termKey];
    if (!t) return '';
    return `
      <div class="modal-backdrop" role="dialog" aria-modal="true">
        <div class="modal-card">
          <span class="modal-badge brief">Plain-Language Definition</span>
          <h2 class="modal-title">${this.escapeHtml(t.term)}</h2>
          <p class="modal-body">${this.escapeHtml(t.shortDef)}</p>
          <div class="modal-tip">${this.escapeHtml(t.realWorld)}</div>
          <div class="modal-footer">
            <button class="btn-primary" id="btn-close-term" type="button">Close</button>
          </div>
        </div>
      </div>
    `;
  }

  private bindEvents(state: SimulationState): void {
    // Sliders
    const bindSlider = (id: string, field: keyof PolicyConfig) => {
      const el = this.root.querySelector<HTMLInputElement>(`#${id}`);
      el?.addEventListener('input', () => {
        const val = Number(el.value);
        this.cb.onSliderTick();
        this.cb.onPolicyChange({ [field]: val });
      });
    };
    bindSlider('slider-ubi', 'ubiMonthly');
    bindSlider('slider-carbon', 'carbonRate');
    bindSlider('slider-lvt', 'lvtRate');
    bindSlider('slider-vat', 'vatRate');

    // Advance year
    this.root.querySelector('#btn-advance')?.addEventListener('click', () => {
      this.cb.onAdvanceYear();
    });

    // Top bar buttons
    this.root.querySelector('#btn-glossary')?.addEventListener('click', () => {
      this.cb.onUiClick();
      this.showFullGlossary = true;
      this.activeGlossaryKey = null;
      this.render(state);
    });

    this.root.querySelector('#btn-mute')?.addEventListener('click', () => {
      this.isMuted = this.cb.onToggleMute();
      this.render(state);
    });

    // Inline "?" help dots
    this.root.querySelectorAll<HTMLButtonElement>('.help-dot[data-term]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.cb.onUiClick();
        this.activeGlossaryKey = btn.dataset.term || null;
        this.showFullGlossary = false;
        this.render(state);
      });
    });

    // Mobile tab buttons
    this.root.querySelectorAll<HTMLButtonElement>('[data-mobile-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.cb.onUiClick();
        this.mobileTab = btn.dataset.mobileTab === 'gauges' ? 'gauges' : 'policy';
        this.render(state);
      });
    });

    // Tutorial navigation
    this.root.querySelector('#btn-tut-next')?.addEventListener('click', () => {
      this.cb.onUiClick();
      this.cb.onTutorialNext();
    });
    this.root.querySelector('#btn-tut-prev')?.addEventListener('click', () => {
      this.cb.onUiClick();
      this.cb.onTutorialPrev();
    });
    this.root.querySelector('#btn-tut-skip')?.addEventListener('click', () => {
      this.cb.onUiClick();
      this.cb.onTutorialSkip();
    });

    // Referendum options
    if (state.activeReferendum) {
      const ref = state.activeReferendum;
      this.root.querySelectorAll<HTMLButtonElement>('[data-ref-option]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const opt = ref.options.find((o) => o.id === btn.dataset.refOption);
          if (opt) this.cb.onResolveReferendum(opt);
        });
      });
    }

    // Concept popup dismiss
    this.root.querySelector('#btn-concept-ok')?.addEventListener('click', () => {
      this.cb.onUiClick();
      this.cb.onDismissConcept();
    });

    // Glossary / term close
    this.root.querySelector('#btn-close-glossary')?.addEventListener('click', () => {
      this.cb.onUiClick();
      this.showFullGlossary = false;
      this.render(state);
    });
    this.root.querySelector('#btn-close-term')?.addEventListener('click', () => {
      this.cb.onUiClick();
      this.activeGlossaryKey = null;
      this.render(state);
    });

    // Play again
    this.root.querySelector('#btn-play-again')?.addEventListener('click', () => {
      this.cb.onUiClick();
      this.cb.onRestart();
    });
  }

  private escapeHtml(str: string): string {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
}
