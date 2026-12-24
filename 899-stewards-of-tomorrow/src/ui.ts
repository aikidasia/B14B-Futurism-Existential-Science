import { CONCEPTS, CRISES, ERAS, PILLARS, THREATS, TUTORIAL_STEPS } from './data';
import {
  getAvailableBudget,
  getBudgetRemaining,
  getLoanPaymentTotal,
  MAX_PILLAR_ALLOC,
} from './sim';
import type { PillarId, SimState } from './types';

export interface UICallbacks {
  onStartNew: () => void;
  onContinue: () => void;
  onAdjustPillar: (id: PillarId, delta: number) => void;
  onBalancedPreset: () => void;
  onAdvanceDecade: () => void;
  onChooseCrisis: (choiceId: string) => void;
  onDismissConcept: () => void;
  onTutorialNext: () => void;
  onTutorialSkip: () => void;
  onToggleMute: () => boolean;
  onOpenTutorial: () => void;
  isMuted: () => boolean;
  hasSavedRun: () => boolean;
}

export class StewardUI {
  private uiRoot: HTMLElement;
  private titleOverlay: HTMLElement;
  private cb: UICallbacks;
  private mobileTab: 'today' | 'future' | 'threats' = 'today';
  private showGlossary = false;
  private lastState: SimState | null = null;

  constructor(cb: UICallbacks) {
    const ui = document.getElementById('ui-root');
    const title = document.getElementById('title-overlay');
    if (!ui || !title) {
      throw new Error('Missing #ui-root or #title-overlay');
    }
    this.uiRoot = ui;
    this.titleOverlay = title;
    this.cb = cb;
  }

  render(state: SimState): void {
    this.lastState = state;
    this.renderTitle(state);
    if (state.screen === 'title') {
      this.uiRoot.innerHTML = '';
      return;
    }
    this.renderGameplayHUD(state);
    this.applyTutorialHighlight(state);
  }

  openGlossary(): void {
    this.showGlossary = true;
    if (this.lastState) this.render(this.lastState);
  }

  closeGlossary(): void {
    this.showGlossary = false;
    if (this.lastState) this.render(this.lastState);
  }

  private renderTitle(state: SimState): void {
    if (state.screen !== 'title') {
      this.titleOverlay.classList.add('hidden');
      this.titleOverlay.innerHTML = '';
      return;
    }

    this.titleOverlay.classList.remove('hidden');
    const canContinue = this.cb.hasSavedRun();
    this.titleOverlay.innerHTML = `
      <div class="title-card">
        <div class="title-badge">500-Year Civilization Stewardship Sim</div>
        <h1 class="title-heading">Stewards of Tomorrow</h1>
        <p class="title-sub">
          Guide humanity across five centuries—balancing today’s urgent family needs with slow-moving global threats that compound over generations.
        </p>
        <div class="title-pillars">
          <div class="title-pillar">
            <strong>Care Today</strong>
            Poverty relief &amp; clinics build Public Trust
          </div>
          <div class="title-pillar">
            <strong>Build Tomorrow</strong>
            Clean energy, bio-domes &amp; global shields
          </div>
          <div class="title-pillar">
            <strong>Weather Crises</strong>
            Navigate droughts, strain &amp; emergency loans
          </div>
        </div>
        <div class="title-actions">
          <button id="btn-start-new" class="btn-primary" type="button">Begin Stewardship</button>
          ${
            canContinue
              ? '<button id="btn-continue-run" class="btn-secondary" type="button">Continue Saved Run</button>'
              : ''
          }
        </div>
      </div>
    `;

    this.titleOverlay.querySelector('#btn-start-new')?.addEventListener('click', () => {
      this.cb.onStartNew();
    });
    this.titleOverlay.querySelector('#btn-continue-run')?.addEventListener('click', () => {
      this.cb.onContinue();
    });
  }

  private renderGameplayHUD(state: SimState): void {
    const era = ERAS[state.eraIndex] || ERAS[0];
    const availBudget = getAvailableBudget(state);
    const remBudget = getBudgetRemaining(state);
    const loanDrag = getLoanPaymentTotal(state);
    const yearPct = Math.min(100, (state.year / 500) * 100);
    const muted = this.cb.isMuted();

    const todayPillars = PILLARS.filter((p) => p.category === 'today');
    const futurePillars = PILLARS.filter((p) => p.category === 'future');

    const trustClass =
      state.publicTrust <= 25 ? 'val-danger' : state.publicTrust <= 50 ? 'val-coral' : 'val-gold';
    const safetyClass =
      state.futureSafety <= 30 ? 'val-danger' : state.futureSafety <= 55 ? 'val-coral' : 'val-teal';

    this.uiRoot.innerHTML = `
      <!-- TOP HUD -->
      <header id="top-hud" class="interactive">
        <div class="glass-panel hud-row">
          <div class="era-block">
            <div class="year-pill">Year ${state.year} / 500</div>
            <div>
              <div class="era-name">${era.name}</div>
              <div class="era-sub">${era.theme}</div>
            </div>
          </div>

          <div class="metrics-group">
            <div class="metric-chip" title="Available budget points this decade">
              <div>
                <span class="metric-label">Budget</span>
                <span class="metric-value val-gold">${remBudget} / ${availBudget}</span>
              </div>
            </div>
            <div class="metric-chip" title="Wellbeing & confidence of today's families">
              <div>
                <span class="metric-label">Public Trust</span>
                <span class="metric-value ${trustClass}">${state.publicTrust}%</span>
              </div>
            </div>
            <div class="metric-chip" title="Resilience of future centuries">
              <div>
                <span class="metric-label">Future Safety</span>
                <span class="metric-value ${safetyClass}">${state.futureSafety}%</span>
              </div>
            </div>
          </div>

          <div class="hud-tools">
            <button id="btn-glossary" class="icon-btn" type="button" title="Field Guide & Real-World Terms">
              Guide (${state.seenConcepts.length})
            </button>
            <button id="btn-help" class="icon-btn" type="button" title="Replay Tutorial">
              ?
            </button>
            <button id="btn-mute" class="icon-btn" type="button" title="Toggle Audio">
              ${muted ? 'Muted' : 'Sound'}
            </button>
          </div>
        </div>

        <div class="timeline-bar" aria-label="500-Year Progress Timeline">
          <div class="timeline-fill" style="width: ${yearPct}%"></div>
          <div class="timeline-ticks">
            <span>Yr 0</span>
            <span>Yr 100</span>
            <span>Yr 200</span>
            <span>Yr 300</span>
            <span>Yr 400</span>
            <span>Yr 500</span>
          </div>
        </div>
      </header>

      <!-- MOBILE TABS -->
      <div id="mobile-tabs" class="interactive">
        <button class="tab-btn ${this.mobileTab === 'today' ? 'active' : ''}" data-tab="today" type="button">Today</button>
        <button class="tab-btn ${this.mobileTab === 'future' ? 'active' : ''}" data-tab="future" type="button">Future</button>
        <button class="tab-btn ${this.mobileTab === 'threats' ? 'active' : ''}" data-tab="threats" type="button">Threats</button>
      </div>

      <!-- MULTI-PANEL SIM GRID -->
      <main id="main-panels">
        <!-- LEFT COLUMN: TODAY'S NEEDS + THREAT WATCH -->
        <section class="side-col ${this.mobileTab === 'today' || this.mobileTab === 'threats' ? 'mobile-active' : ''}">
          <div id="panel-today" class="glass-panel panel-box interactive ${this.mobileTab === 'threats' ? 'mobile-only-hidden' : ''}">
            <div class="panel-header">
              <h2 class="panel-title">Today’s Urgent Needs</h2>
              <span class="panel-tag tag-today">Now</span>
            </div>
            ${todayPillars.map((p) => this.renderPillarRow(state, p.id, remBudget)).join('')}
          </div>

          <div id="panel-threats" class="glass-panel panel-box interactive ${this.mobileTab === 'today' ? 'mobile-only-hidden' : ''}">
            <div class="panel-header">
              <h2 class="panel-title">Slow-Moving Threats</h2>
              <span class="panel-tag tag-threat">Horizon Watch</span>
            </div>
            ${THREATS.map((t) => {
              const val = state.threats[t.id];
              const warn = val >= 65 ? 'val-danger' : val >= 40 ? 'val-coral' : 'val-sky';
              const barColor = val >= 70 ? '#fb7185' : val >= 45 ? '#f59e0b' : t.color;
              return `
                <div class="threat-item">
                  <div class="threat-head">
                    <span class="threat-name">${t.name}</span>
                    <span class="threat-pct ${warn}">${val}%</span>
                  </div>
                  <div class="bar-track">
                    <div class="bar-fill" style="width:${val}%; background:${barColor};"></div>
                  </div>
                </div>
              `;
            }).join('')}

            <div class="status-strip">
              <span class="mini-badge ${state.workerStrain >= 35 ? 'warn' : ''}">
                Worker Strain: <strong>${state.workerStrain}%</strong>
              </span>
              <span class="mini-badge ${loanDrag > 0 ? 'warn' : ''}">
                Debt Payment: <strong>${loanDrag > 0 ? `-${loanDrag}/dec` : 'None'}</strong>
              </span>
            </div>
          </div>
        </section>

        <!-- CENTER VISTA: KEEPS LIVE SUNRISE HORIZON VISIBLE -->
        <section class="center-vista">
          <div class="decade-banner">${state.lastDecadeSummary}</div>
          <div class="vista-hint">Tap any horizon landmark to inspect its pillar</div>
        </section>

        <!-- RIGHT COLUMN: LONG-HORIZON INVESTMENTS -->
        <section class="side-col ${this.mobileTab === 'future' ? 'mobile-active' : ''}">
          <div id="panel-future" class="glass-panel panel-box interactive">
            <div class="panel-header">
              <h2 class="panel-title">Long-Horizon Investments</h2>
              <span class="panel-tag tag-future">500-Yr Safety</span>
            </div>
            ${futurePillars.map((p) => this.renderPillarRow(state, p.id, remBudget)).join('')}
          </div>
        </section>
      </main>

      <!-- BOTTOM ACTION BAR -->
      <footer id="bottom-bar" class="glass-panel interactive">
        <div class="budget-summary">
          <span class="budget-big">Unspent Budget: ${remBudget} pts</span>
          <span class="budget-note">
            ${
              loanDrag > 0
                ? `Active emergency loans reduce budget by ${loanDrag} pts/decade.`
                : 'Tip: Spread points across Today and Future to stop threats from compounding.'
            }
          </span>
        </div>
        <div class="action-buttons">
          <button id="btn-balanced" class="btn-secondary" type="button">Balanced Split</button>
          <button id="btn-advance" class="btn-primary" type="button" ${
            state.activeCrisisId || state.screen !== 'playing' ? 'disabled' : ''
          }>
            Advance Decade (+10 Yrs)
          </button>
        </div>
      </footer>

      ${this.renderTutorialPopover(state)}
      ${this.renderActiveModal(state)}
    `;

    // Bind events
    this.uiRoot.querySelectorAll<HTMLButtonElement>('[data-pillar][data-delta]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.pillar as PillarId;
        const delta = Number(btn.dataset.delta);
        this.cb.onAdjustPillar(id, delta);
      });
    });

    this.uiRoot.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.mobileTab = btn.dataset.tab as 'today' | 'future' | 'threats';
        this.render(state);
      });
    });

    this.uiRoot.querySelector('#btn-balanced')?.addEventListener('click', () => {
      this.cb.onBalancedPreset();
    });
    this.uiRoot.querySelector('#btn-advance')?.addEventListener('click', () => {
      this.cb.onAdvanceDecade();
    });
    this.uiRoot.querySelector('#btn-mute')?.addEventListener('click', () => {
      this.cb.onToggleMute();
      this.render(state);
    });
    this.uiRoot.querySelector('#btn-glossary')?.addEventListener('click', () => {
      this.openGlossary();
    });
    this.uiRoot.querySelector('#btn-help')?.addEventListener('click', () => {
      this.cb.onOpenTutorial();
    });

    // Tutorial buttons
    this.uiRoot.querySelector('#btn-tut-next')?.addEventListener('click', () => {
      this.cb.onTutorialNext();
    });
    this.uiRoot.querySelector('#btn-tut-skip')?.addEventListener('click', () => {
      this.cb.onTutorialSkip();
    });

    // Modal buttons
    this.uiRoot.querySelectorAll<HTMLButtonElement>('[data-crisis-choice]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cid = btn.dataset.crisisChoice!;
        this.cb.onChooseCrisis(cid);
      });
    });
    this.uiRoot.querySelector('#btn-concept-ok')?.addEventListener('click', () => {
      this.cb.onDismissConcept();
    });
    this.uiRoot.querySelector('#btn-glossary-close')?.addEventListener('click', () => {
      this.closeGlossary();
    });
    this.uiRoot.querySelector('#btn-play-again')?.addEventListener('click', () => {
      this.cb.onStartNew();
    });
  }

  private renderPillarRow(state: SimState, id: PillarId, remBudget: number): string {
    const cfg = PILLARS.find((p) => p.id === id)!;
    const val = state.allocations[id];
    const cum = state.cumulativeInvest[id];
    const fillClass = cfg.category === 'today' ? 'filled-today' : 'filled-future';
    let pips = '';
    for (let i = 0; i < MAX_PILLAR_ALLOC; i++) {
      pips += `<span class="pip ${i < val ? fillClass : ''}"></span>`;
    }

    return `
      <div class="pillar-row ${val > 0 ? 'active-invest' : ''}">
        <div class="pillar-top">
          <div class="pillar-name">
            ${cfg.name}
            ${cum > 0 ? `<span style="font-size:11px;color:var(--sky);font-weight:400;">Lv.${cum}</span>` : ''}
          </div>
          <div class="stepper">
            <button class="step-btn" type="button" data-pillar="${id}" data-delta="-1" ${val <= 0 ? 'disabled' : ''} aria-label="Decrease ${cfg.name}">−</button>
            <span class="step-val">${val}</span>
            <button class="step-btn" type="button" data-pillar="${id}" data-delta="1" ${val >= MAX_PILLAR_ALLOC || remBudget <= 0 ? 'disabled' : ''} aria-label="Increase ${cfg.name}">+</button>
          </div>
        </div>
        <div class="pillar-desc">${cfg.shortDesc}</div>
        <div class="pips">${pips}</div>
      </div>
    `;
  }

  private renderTutorialPopover(state: SimState): string {
    if (
      state.screen !== 'playing' ||
      state.tutorialStep < 0 ||
      state.tutorialStep >= TUTORIAL_STEPS.length ||
      state.activeCrisisId ||
      state.pendingConcepts.length > 0 ||
      this.showGlossary
    ) {
      return '';
    }
    const step = TUTORIAL_STEPS[state.tutorialStep];
    const isLast = state.tutorialStep === TUTORIAL_STEPS.length - 1;
    return `
      <aside id="tutorial-card" role="dialog" aria-label="Interactive Tutorial">
        <div class="modal-kicker">Interactive Tutorial (${state.tutorialStep + 1} / ${TUTORIAL_STEPS.length})</div>
        <h3 class="modal-title" style="font-size:18px;">${step.title}</h3>
        <p class="modal-body" style="font-size:14px;">${step.body}</p>
        <div class="modal-footer">
          <button id="btn-tut-skip" class="btn-secondary" type="button" style="min-height:38px;padding:6px 14px;">Skip</button>
          <button id="btn-tut-next" class="btn-primary" type="button" style="min-height:38px;padding:6px 16px;font-size:14px;">
            ${isLast ? 'Start Stewarding!' : 'Next Tip'}
          </button>
        </div>
      </aside>
    `;
  }

  private applyTutorialHighlight(state: SimState): void {
    this.uiRoot.querySelectorAll('.tut-highlight').forEach((el) => el.classList.remove('tut-highlight'));
    if (
      state.screen === 'playing' &&
      state.tutorialStep >= 0 &&
      state.tutorialStep < TUTORIAL_STEPS.length &&
      !state.activeCrisisId &&
      state.pendingConcepts.length === 0 &&
      !this.showGlossary
    ) {
      const sel = TUTORIAL_STEPS[state.tutorialStep].targetSelector;
      if (sel) {
        this.uiRoot.querySelector(sel)?.classList.add('tut-highlight');
      }
    }
  }

  private renderActiveModal(state: SimState): string {
    // 1. Victory Modal
    if (state.screen === 'victory') {
      return `
        <div class="modal-backdrop">
          <div class="modal-card">
            <div class="modal-kicker">Year 500 Reached — Civilization Flourishes!</div>
            <h2 class="modal-title">${state.legacyTitle || 'Steward of Tomorrow'}</h2>
            <p class="modal-body">
              Across five centuries, you balanced today’s families with deep-future safety. Generations yet unborn look up at a bright, resilient horizon!
            </p>
            <div class="summary-grid">
              <div class="summary-stat"><div class="s-label">Final Score</div><div class="s-val">${state.score}</div></div>
              <div class="summary-stat"><div class="s-label">Public Trust</div><div class="s-val">${state.publicTrust}%</div></div>
              <div class="summary-stat"><div class="s-label">Future Safety</div><div class="s-val">${state.futureSafety}%</div></div>
              <div class="summary-stat"><div class="s-label">Concepts Learned</div><div class="s-val">${state.seenConcepts.length} / ${Object.keys(CONCEPTS).length}</div></div>
            </div>
            <div class="real-world-box">
              <strong>Real-World Stewardship Lesson</strong>
              Lasting progress happens when communities solve urgent human needs today while steadily investing in clean energy, living soil, and global preparedness for tomorrow.
            </div>
            <div class="modal-footer">
              <button id="btn-play-again" class="btn-primary" type="button">Play Another 500 Years</button>
            </div>
          </div>
        </div>
      `;
    }

    // 2. Game Over / Collapse Modal
    if (state.screen === 'gameover') {
      return `
        <div class="modal-backdrop">
          <div class="modal-card">
            <div class="modal-kicker" style="color:var(--danger);">Civilization Tipping Point — Year ${state.year}</div>
            <h2 class="modal-title">Stewardship Interrupted</h2>
            <p class="modal-body">${state.collapseReason || 'A critical balance was lost.'}</p>
            <div class="summary-grid">
              <div class="summary-stat"><div class="s-label">Years Guided</div><div class="s-val">${state.year}</div></div>
              <div class="summary-stat"><div class="s-label">Final Score</div><div class="s-val">${state.score}</div></div>
            </div>
            <div class="real-world-box">
              <strong>Try a New Strategy</strong>
              Slow-moving threats compound quietly before accelerating. Keep Poverty &amp; Healthcare steady while funding Bio-Domes, Clean Energy, and Pandemic Readiness early!
            </div>
            <div class="modal-footer">
              <button id="btn-play-again" class="btn-primary" type="button">Try Again from Year 0</button>
            </div>
          </div>
        </div>
      `;
    }

    // 3. Auto-Triggered Educational Concept Explanation
    if (state.pendingConcepts.length > 0) {
      const concept = CONCEPTS[state.pendingConcepts[0]];
      if (concept) {
        return `
          <div class="modal-backdrop">
            <div class="modal-card">
              <div class="modal-kicker">${concept.kicker}</div>
              <h2 class="modal-title">${concept.title}</h2>
              <p class="modal-body">${concept.plainExplanation}</p>
              <p class="modal-body" style="color:var(--gold-soft);font-size:14px;">
                <strong>In-Game Tip:</strong> ${concept.inGameTip}
              </p>
              <div class="real-world-box">
                <strong>Real-World Connection</strong>
                ${concept.realWorldConnection}
              </div>
              <div class="modal-footer">
                <button id="btn-concept-ok" class="btn-primary" type="button">Got It!</button>
              </div>
            </div>
          </div>
        `;
      }
    }

    // 4. Sudden Crisis Decision Modal
    if (state.activeCrisisId && CRISES[state.activeCrisisId]) {
      const crisis = CRISES[state.activeCrisisId];
      return `
        <div class="modal-backdrop">
          <div class="modal-card">
            <div class="modal-kicker" style="color:var(--coral);">${crisis.kicker} — Year ${state.year}</div>
            <h2 class="modal-title">${crisis.title}</h2>
            <p class="modal-body">${crisis.description}</p>
            <div class="choice-list">
              ${crisis.choices
                .map((c) => {
                  const locked =
                    c.requiresPillar &&
                    state.cumulativeInvest[c.requiresPillar.id] < c.requiresPillar.minLevel;
                  return `
                    <button class="choice-btn" type="button" data-crisis-choice="${c.id}" ${
                      locked ? 'disabled' : ''
                    }>
                      <span class="choice-title">${c.title} ${locked ? '(Locked)' : ''}</span>
                      <span class="choice-desc">${c.description}</span>
                      <span class="choice-effects">${c.effectsSummary}</span>
                    </button>
                  `;
                })
                .join('')}
            </div>
          </div>
        </div>
      `;
    }

    // 5. Steward's Field Guide (Glossary)
    if (this.showGlossary) {
      const entries = Object.values(CONCEPTS);
      return `
        <div class="modal-backdrop">
          <div class="modal-card">
            <div class="modal-kicker">K–12 Steward’s Field Guide</div>
            <h2 class="modal-title">Real-World Stewardship Concepts</h2>
            <div class="glossary-grid">
              ${entries
                .map(
                  (e) => `
                  <div class="glossary-item">
                    <h4>${e.title}</h4>
                    <p>${e.plainExplanation}</p>
                    <p class="rw-line"><strong>Real Life:</strong> ${e.realWorldConnection}</p>
                  </div>
                `
                )
                .join('')}
            </div>
            <div class="modal-footer">
              <button id="btn-glossary-close" class="btn-primary" type="button">Back to Horizon</button>
            </div>
          </div>
        </div>
      `;
    }

    return '';
  }
}
