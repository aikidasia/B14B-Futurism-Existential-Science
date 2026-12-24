import {
  CONVERGENCE_TARGETS,
  GLOSSARY,
  LEVERS,
  REAL_WORLD_BENCHMARKS,
  REGION_ORDER,
  TUTORIAL_STEPS,
} from './data';
import {
  canUseHurdleChoice,
  computeGlobalMetrics,
  getCostEffectiveness,
} from './simulation';
import {
  ExplanationPopup,
  HurdleChoice,
  LeverId,
  RegionId,
  SimulationState,
  ViewMode,
} from './types';

export interface UICallbacks {
  onStart: () => void;
  onWarmupAnswer: (guess: 'doubled' | 'same' | 'halved') => void;
  onWarmupContinue: () => void;
  onSelectRegion: (id: RegionId) => void;
  onAllocate: (regionId: RegionId, lever: LeverId, delta: number) => void;
  onAdvanceTurn: () => void;
  onSetViewMode: (mode: ViewMode) => void;
  onToggleForecaster: () => void;
  onToggleCostEff: () => void;
  onToggleMute: () => void;
  onResolveHurdle: (choice: HurdleChoice) => void;
  onDismissExplanation: () => void;
  onSkipTutorial: () => void;
  onRestart: () => void;
}

export class GameUI {
  private cb: UICallbacks;
  private titleOverlay = document.getElementById('title-overlay')!;
  private modalOverlay = document.getElementById('modal-overlay')!;
  private modalCard = document.getElementById('modal-card')!;

  private hudYear = document.getElementById('hud-year')!;
  private hudTurn = document.getElementById('hud-turn')!;
  private valPoverty = document.getElementById('val-poverty')!;
  private valLife = document.getElementById('val-life')!;
  private valSchool = document.getElementById('val-school')!;
  private kpiPoverty = document.getElementById('kpi-poverty')!;
  private kpiLife = document.getElementById('kpi-life')!;
  private kpiSchool = document.getElementById('kpi-school')!;

  private btnGlossary = document.getElementById('btn-glossary')!;
  private btnMute = document.getElementById('btn-mute')!;
  private tabChart = document.getElementById('tab-chart')!;
  private tabMap = document.getElementById('tab-map')!;
  private toolsBar = document.getElementById('tools-bar')!;

  private tutBanner = document.getElementById('tutorial-banner')!;
  private tutBadge = document.getElementById('tut-step-badge')!;
  private tutText = document.getElementById('tut-text')!;
  private btnTutSkip = document.getElementById('btn-tut-skip')!;

  private regionTabs = document.getElementById('region-tabs')!;
  private selTitle = document.getElementById('sel-region-title')!;
  private selPop = document.getElementById('sel-region-pop')!;
  private selSynergies = document.getElementById('sel-synergies')!;
  private selMetrics = document.getElementById('sel-metrics')!;
  private budgetVal = document.getElementById('budget-val')!;
  private reserveVal = document.getElementById('reserve-val')!;
  private reservePill = document.getElementById('reserve-pill')!;
  private leversList = document.getElementById('levers-list')!;
  private btnAdvance = document.getElementById('btn-advance') as HTMLButtonElement;
  private btnStart = document.getElementById('btn-start')!;
  private bestScoreLine = document.getElementById('best-score-line')!;

  private activeModalKind:
    | null
    | 'warmup'
    | 'explanation'
    | 'hurdle'
    | 'glossary'
    | 'gameover' = null;

  constructor(callbacks: UICallbacks) {
    this.cb = callbacks;
    this.bindStaticEvents();
  }

  private bindStaticEvents(): void {
    this.btnStart.addEventListener('click', () => this.cb.onStart());
    this.tabChart.addEventListener('click', () => this.cb.onSetViewMode('chart'));
    this.tabMap.addEventListener('click', () => this.cb.onSetViewMode('map'));
    this.btnMute.addEventListener('click', () => this.cb.onToggleMute());
    this.btnAdvance.addEventListener('click', () => this.cb.onAdvanceTurn());
    this.btnTutSkip.addEventListener('click', () => this.cb.onSkipTutorial());
    this.btnGlossary.addEventListener('click', () => this.openGlossary());

    // Clickable KPI chips & reserve pill open plain-language glossary definition
    [this.kpiPoverty, this.kpiLife, this.kpiSchool, this.reservePill].forEach((el) => {
      el.addEventListener('click', () => {
        const termId = el.getAttribute('data-term');
        if (termId) this.openGlossary(termId);
      });
    });
  }

  updateMuteLabel(muted: boolean): void {
    this.btnMute.textContent = muted ? '🔇 Muted' : '🔊 Sound';
  }

  sync(state: SimulationState, suppressPostTurnModals = false): void {
    // Title screen visibility & full-bleed chart mode
    document.body.classList.toggle('screen-title', state.screen === 'title');
    this.titleOverlay.classList.toggle('visible', state.screen === 'title');
    if (state.highScore > 0) {
      this.bestScoreLine.textContent = `🏆 Best Convergence Score: ${state.highScore}`;
    } else {
      this.bestScoreLine.textContent = '';
    }

    // Top HUD
    this.hudYear.textContent = String(state.year);
    const displayTurn = Math.min(state.turn, state.maxTurns);
    this.hudTurn.textContent = `Turn ${displayTurn} / ${state.maxTurns}`;

    const global = computeGlobalMetrics(state.regions);
    this.valPoverty.textContent = `${global.extremePoverty.toFixed(1)}%`;
    this.valLife.textContent = `${global.lifeExpectancy.toFixed(1)}y`;
    this.valSchool.textContent = `${global.girlsSchooling.toFixed(0)}%`;

    this.kpiPoverty.classList.toggle(
      'met',
      global.extremePoverty <= CONVERGENCE_TARGETS.extremePovertyMax,
    );
    this.kpiLife.classList.toggle(
      'met',
      global.lifeExpectancy >= CONVERGENCE_TARGETS.lifeExpectancyMin,
    );
    this.kpiSchool.classList.toggle(
      'met',
      global.girlsSchooling >= CONVERGENCE_TARGETS.girlsSchoolingMin,
    );

    // View tabs
    this.tabChart.classList.toggle('active', state.viewMode === 'chart');
    this.tabMap.classList.toggle('active', state.viewMode === 'map');

    // Unlockable Strategist Tools Bar
    this.renderToolsBar(state);

    // Interactive Tutorial Banner (begins with non-blocking Factfulness 1-question warm-up)
    const showTut =
      state.screen === 'playing' &&
      state.tutorialStep >= 1 &&
      state.tutorialStep <= 3 &&
      !this.activeModalKind;
    this.tutBanner.classList.toggle('visible', showTut);
    if (showTut) {
      if (state.tutorialStep === 1 && !state.warmupGuess) {
        this.tutBadge.textContent = 'FACTFULNESS WARM-UP • 1 QUESTION';
        this.tutText.innerHTML = `
          <div>Between <strong>1990 and today</strong>, what happened to global <strong>extreme poverty</strong>?</div>
          <div class="tut-choices">
            <button type="button" class="tut-choice-btn" data-guess="doubled">Doubled 📈</button>
            <button type="button" class="tut-choice-btn" data-guess="same">Stayed Same ➡️</button>
            <button type="button" class="tut-choice-btn" data-guess="halved">Cut in Half! 📉</button>
          </div>
        `;
        this.tutText.querySelectorAll('[data-guess]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const g = btn.getAttribute('data-guess') as 'doubled' | 'same' | 'halved';
            this.cb.onWarmupAnswer(g);
          });
        });
      } else {
        const stepData = TUTORIAL_STEPS[state.tutorialStep - 1];
        this.tutBadge.textContent =
          state.tutorialStep === 1 && state.warmupGuess
            ? state.warmupGuess === 'halved'
              ? '🎯 RIGHT! POVERTY PLUNGED BY HALF • STEP 1/3'
              : '😮 ACTUALLY IT PLUNGED BY HALF! • STEP 1/3'
            : stepData.badge;
        this.tutText.textContent = stepData.text;
      }
    }

    // Region Tabs
    this.renderRegionTabs(state);

    // Selected Region Details
    this.renderSelectedRegion(state);

    // Budget & Reserve
    this.budgetVal.textContent = `${state.budgetRemaining} Credit${state.budgetRemaining === 1 ? '' : 's'}`;
    const reserveRisk =
      state.tools.reserveGauge
        ? state.emergencyReserve >= 3
          ? ' (Safe)'
          : ' (Low!)'
        : '';
    this.reserveVal.textContent = `${state.emergencyReserve}${reserveRisk}`;

    // Levers
    this.renderLevers(state);

    // Advance Button
    this.btnAdvance.disabled =
      state.screen !== 'playing' || state.activeHurdle !== null;
    this.btnAdvance.textContent =
      state.year >= 2025 ? 'Finish 2030 Report →' : `Advance to ${state.year + 5} →`;

    if (suppressPostTurnModals) return;

    // Modal state management (priority: gameover > warmup > explanation > hurdle)
    if (state.screen === 'gameover') {
      if (this.activeModalKind !== 'gameover') {
        this.openGameOverModal(state);
      }
    } else if (state.screen === 'warmup') {
      if (this.activeModalKind !== 'warmup') {
        this.openWarmupModal(state);
      }
    } else if (state.screen === 'playing') {
      if (state.pendingExplanations.length > 0) {
        if (this.activeModalKind !== 'explanation') {
          this.openExplanationModal(state.pendingExplanations[0]);
        }
      } else if (state.activeHurdle) {
        if (this.activeModalKind !== 'hurdle') {
          this.openHurdleModal(state);
        }
      } else if (this.activeModalKind && this.activeModalKind !== 'glossary') {
        this.closeModal();
      }
    }
  }

  private renderToolsBar(state: SimulationState): void {
    this.toolsBar.innerHTML = '';
    if (state.tools.trendForecaster) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `tool-chip ${state.tools.trendForecasterOn ? 'active' : ''}`;
      btn.textContent = `📈 Forecaster: ${state.tools.trendForecasterOn ? 'ON' : 'OFF'}`;
      btn.addEventListener('click', () => this.cb.onToggleForecaster());
      this.toolsBar.appendChild(btn);
    }
    if (state.tools.costEffectiveness) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `tool-chip ${state.tools.costEffectivenessOn ? 'active' : ''}`;
      btn.textContent = `★ ROI View: ${state.tools.costEffectivenessOn ? 'ON' : 'OFF'}`;
      btn.addEventListener('click', () => this.cb.onToggleCostEff());
      this.toolsBar.appendChild(btn);
    }
  }

  private renderRegionTabs(state: SimulationState): void {
    this.regionTabs.innerHTML = '';
    for (const id of REGION_ORDER) {
      const r = state.regions[id];
      const allocSum =
        state.allocations[id].schooling +
        state.allocations[id].health +
        state.allocations[id].solar;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `region-tab ${id === state.selectedRegionId ? 'selected' : ''}`;
      btn.style.setProperty('--tab-color', r.color);
      btn.innerHTML = `
        <span class="region-dot" style="background:${r.color};box-shadow:0 0 8px ${r.glowColor}"></span>
        <span class="region-code">${r.shortCode}</span>
        <span class="region-alloc-badge">${allocSum > 0 ? `+${allocSum}` : ''}</span>
      `;
      btn.addEventListener('click', () => this.cb.onSelectRegion(id));
      this.regionTabs.appendChild(btn);
    }
  }

  private renderSelectedRegion(state: SimulationState): void {
    const r = state.regions[state.selectedRegionId];
    this.selTitle.innerHTML = `<span class="region-dot" style="background:${r.color};width:12px;height:12px"></span>${r.name}`;
    this.selPop.textContent = `Pop: ${r.populationM >= 1000 ? (r.populationM / 1000).toFixed(2) + 'B' : r.populationM + 'M'}`;

    // Active synergies
    this.selSynergies.innerHTML = '';
    if (r.leapfrogged) {
      this.selSynergies.innerHTML += `<span class="synergy-pill">⚡ Micro-Solar Leapfrog Active</span>`;
    }
    if (r.compoundingActive) {
      this.selSynergies.innerHTML += `<span class="synergy-pill" style="color:#d8b4fe;border-color:rgba(167,139,250,0.45);background:rgba(167,139,250,0.16)">🎓 Compounding Active</span>`;
    }

    const metrics = [
      {
        label: 'Extreme Poverty',
        val: `${r.extremePoverty.toFixed(1)}%`,
        pct: Math.max(0, 100 - r.extremePoverty),
        color: r.extremePoverty <= 15 ? '#2ee89a' : '#ff6b6b',
        term: 'extreme_poverty',
      },
      {
        label: 'Life Expectancy',
        val: `${r.lifeExpectancy.toFixed(1)} yrs`,
        pct: ((r.lifeExpectancy - 45) / 40) * 100,
        color: '#2ee89a',
        term: 'life_expectancy',
      },
      {
        label: 'Income / Person',
        val: `$${r.gdpPerCapita.toLocaleString()}`,
        pct: Math.min(100, (Math.log(r.gdpPerCapita) / Math.log(40000)) * 100),
        color: '#38bdf8',
        term: 'gdp_per_capita',
      },
      {
        label: "Girls' Schooling",
        val: `${r.girlsSchooling.toFixed(0)}%`,
        pct: r.girlsSchooling,
        color: '#a78bfa',
        term: 'girls_schooling',
      },
      {
        label: 'Immunization',
        val: `${r.immunization.toFixed(0)}%`,
        pct: r.immunization,
        color: '#34d399',
        term: 'immunization',
      },
      {
        label: 'Solar & Banking',
        val: `${r.microSolar.toFixed(0)}% / ${r.mobileBanking.toFixed(0)}%`,
        pct: r.microSolar,
        color: '#fbbf24',
        term: 'micro_solar',
      },
    ];

    this.selMetrics.innerHTML = '';
    for (const m of metrics) {
      const box = document.createElement('div');
      box.className = 'metric-box';
      box.innerHTML = `
        <div class="metric-top"><span>${m.label}</span><span>?</span></div>
        <div class="metric-val">${m.val}</div>
        <div class="metric-bar"><div class="metric-fill" style="width:${Math.max(4, Math.min(100, m.pct))}%;background:${m.color}"></div></div>
      `;
      box.addEventListener('click', () => this.openGlossary(m.term));
      this.selMetrics.appendChild(box);
    }
  }

  private renderLevers(state: SimulationState): void {
    const rid = state.selectedRegionId;
    const region = state.regions[rid];
    const alloc = state.allocations[rid];
    this.leversList.innerHTML = '';

    for (const lever of LEVERS) {
      const count = alloc[lever.id];
      const roi = getCostEffectiveness(region, lever.id);
      const showRoi = state.tools.costEffectiveness && state.tools.costEffectivenessOn;

      const row = document.createElement('div');
      row.className = 'lever-row';
      row.innerHTML = `
        <div class="lever-info">
          <div class="lever-name">
            <span>${lever.icon} ${lever.name}</span>
            ${showRoi ? `<span class="roi-badge">${roi.label}</span>` : ''}
          </div>
          <div class="lever-desc">${lever.shortDesc}</div>
        </div>
        <div class="stepper">
          <button type="button" class="step-btn" data-delta="-1" ${count <= 0 ? 'disabled' : ''}>−</button>
          <span class="step-count">${count}</span>
          <button type="button" class="step-btn" data-delta="1" ${state.budgetRemaining <= 0 || count >= 5 ? 'disabled' : ''}>+</button>
        </div>
      `;

      row.querySelector('[data-delta="-1"]')?.addEventListener('click', () => {
        this.cb.onAllocate(rid, lever.id, -1);
      });
      row.querySelector('[data-delta="1"]')?.addEventListener('click', () => {
        this.cb.onAllocate(rid, lever.id, 1);
      });
      this.leversList.appendChild(row);
    }
  }

  private showModalOverlay(): void {
    document.body.classList.add('modal-open');
    this.modalOverlay.classList.add('visible');
  }

  openWarmupModal(state: SimulationState): void {
    this.activeModalKind = 'warmup';
    this.showModalOverlay();

    if (!state.warmupGuess) {
      this.modalCard.innerHTML = `
        <div class="modal-kicker">Quick Factfulness Warm-Up • 1 Question</div>
        <h2 class="modal-heading">Test Your Worldview!</h2>
        <p class="modal-body">
          Between <strong>1990 and today</strong>, what happened to the share of the world’s population living in <strong>extreme poverty</strong>?
        </p>
        <div style="display:flex;flex-direction:column;gap:8px;">
          <button type="button" class="choice-btn" data-guess="doubled">
            <span class="choice-title">A. It nearly doubled 📈</span>
            <span class="choice-sub">More people are in extreme poverty than in 1990</span>
          </button>
          <button type="button" class="choice-btn" data-guess="same">
            <span class="choice-title">B. It stayed about the same ➡️</span>
            <span class="choice-sub">Roughly the same share of the world</span>
          </button>
          <button type="button" class="choice-btn" data-guess="halved">
            <span class="choice-title">C. It was cut by more than half 📉</span>
            <span class="choice-sub">Over a billion people rose out of extreme poverty</span>
          </button>
        </div>
      `;
      this.modalCard.querySelectorAll('[data-guess]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const g = btn.getAttribute('data-guess') as 'doubled' | 'same' | 'halved';
          this.cb.onWarmupAnswer(g);
          this.openWarmupModal(state);
        });
      });
    } else {
      const right = state.warmupGuess === 'halved';
      this.modalCard.innerHTML = `
        <div class="modal-kicker">Factfulness Reveal</div>
        <h2 class="modal-heading">${right ? '🎯 Spot On! You Beat the Myth!' : '😮 Surprising Fact!'}</h2>
        <div class="fact-box">
          <strong>Global extreme poverty was cut by MORE than half!</strong><br/>
          In 1990, about <strong>38%</strong> of people lived in extreme poverty. Today it is under <strong>10%</strong>—driven by girls' schooling, vaccines, clean water, mobile banking, and off-grid solar!
        </div>
        <p class="modal-body">
          Now it’s your turn as a <strong>Development-Data Strategist</strong>. Starting in <strong>1990</strong>, invest aid across five global regions to reach our <strong>2030 Convergence Target</strong>!
        </p>
        <button id="btn-warmup-go" type="button" class="primary-cta">Begin 1990 Simulation →</button>
      `;
      this.modalCard.querySelector('#btn-warmup-go')?.addEventListener('click', () => {
        this.closeModal();
        this.cb.onWarmupContinue();
      });
    }
  }

  private openExplanationModal(exp: ExplanationPopup): void {
    this.activeModalKind = 'explanation';
    this.showModalOverlay();
    this.modalCard.innerHTML = `
      <div class="modal-kicker">${exp.kicker}</div>
      <h2 class="modal-heading">${exp.title}</h2>
      <p class="modal-body">${exp.body}</p>
      <div class="fact-box">${exp.fact}</div>
      <button id="btn-exp-ok" type="button" class="primary-cta">Got It! Continue</button>
    `;
    this.modalCard.querySelector('#btn-exp-ok')?.addEventListener('click', () => {
      this.closeModal();
      this.cb.onDismissExplanation();
    });
  }

  private openHurdleModal(state: SimulationState): void {
    const hurdle = state.activeHurdle;
    if (!hurdle) return;
    this.activeModalKind = 'hurdle';
    this.showModalOverlay();

    const region = state.regions[hurdle.targetRegionId];
    this.modalCard.innerHTML = `
      <div class="modal-kicker" style="color:var(--accent-coral)">⚠️ ${hurdle.kicker} • ${state.year}</div>
      <h2 class="modal-heading">${hurdle.title}</h2>
      <p class="modal-body">${hurdle.description}</p>
      <div style="font-size:13px;color:var(--accent-cyan);">
        Affected Region: <strong>${region.name}</strong> • Your Emergency Reserve: <strong>🛡️ ${state.emergencyReserve}</strong>
      </div>
      <div id="hurdle-choices" style="display:flex;flex-direction:column;gap:8px;"></div>
    `;

    const container = this.modalCard.querySelector('#hurdle-choices')!;
    for (const choice of hurdle.choices) {
      const available = canUseHurdleChoice(state, hurdle.targetRegionId, choice);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-btn';
      btn.disabled = !available;
      btn.innerHTML = `
        <span class="choice-title">${choice.title}</span>
        <span class="choice-sub">${choice.subtitle}${!available ? ' (Not yet unlocked / insufficient reserve)' : ''}</span>
      `;
      btn.addEventListener('click', () => {
        this.closeModal();
        this.cb.onResolveHurdle(choice);
      });
      container.appendChild(btn);
    }
  }

  openGlossary(highlightId?: string): void {
    this.activeModalKind = 'glossary';
    this.showModalOverlay();
    const items = highlightId
      ? GLOSSARY.filter((g) => g.id === highlightId).concat(
          GLOSSARY.filter((g) => g.id !== highlightId),
        )
      : GLOSSARY;

    this.modalCard.innerHTML = `
      <div class="modal-header-row">
        <div>
          <div class="modal-kicker">Plain-Language Data Guide</div>
          <h2 class="modal-heading">📖 Strategist Glossary</h2>
        </div>
        <button id="btn-gloss-close" type="button" class="modal-close-btn">✕ Close</button>
      </div>
      <div class="glossary-scroll">
        ${items
          .map(
            (g, i) => `
          <div class="glossary-item" style="${highlightId && i === 0 ? 'border-color:var(--accent-green);background:rgba(16,56,48,0.45);' : ''}">
            <div class="glossary-term">${g.term}</div>
            <div class="glossary-def">${g.shortDef}</div>
            <div class="glossary-ex">🌍 ${g.realWorldExample}</div>
          </div>
        `,
          )
          .join('')}
      </div>
    `;
    this.modalCard.querySelector('#btn-gloss-close')?.addEventListener('click', () => {
      this.closeModal();
    });
  }

  private openGameOverModal(state: SimulationState): void {
    this.activeModalKind = 'gameover';
    this.showModalOverlay();
    const global = computeGlobalMetrics(state.regions);

    const rank =
      state.score >= 900
        ? '🌟 Global Convergence Architect'
        : state.score >= 700
          ? '🚀 Progress Catalyst'
          : '📊 Development Data Explorer';

    const guessText =
      state.warmupGuess === 'halved'
        ? 'You guessed correctly at the start that extreme poverty was cut in half!'
        : 'At the start, like most people, you underestimated how fast the world can improve—and now you just proved how it happens!';

    this.modalCard.innerHTML = `
      <div class="modal-kicker">2030 Factfulness Report</div>
      <h2 class="modal-heading">${state.won ? '🎉 Convergence Target Reached!' : '🌍 2030 Progress Summary'}</h2>
      <div style="font-size:15px;color:var(--accent-amber);font-family:var(--font-display);">${rank} • Score: ${state.score}</div>

      <div class="report-grid">
        <div class="report-stat">
          <div class="big">${global.extremePoverty.toFixed(1)}%</div>
          <div class="lbl">Your 2030 Poverty<br/>(Goal &lt;15% • Real ~${REAL_WORLD_BENCHMARKS.povertyToday}%)</div>
        </div>
        <div class="report-stat">
          <div class="big">${global.lifeExpectancy.toFixed(1)}y</div>
          <div class="lbl">Your Life Expectancy<br/>(Goal 72y • Real ${REAL_WORLD_BENCHMARKS.lifeExpToday}y)</div>
        </div>
        <div class="report-stat">
          <div class="big">${global.girlsSchooling.toFixed(0)}%</div>
          <div class="lbl">Girls' Schooling<br/>(Goal 85% • Real ${REAL_WORLD_BENCHMARKS.girlsSchoolToday}%)</div>
        </div>
      </div>

      <div class="fact-box">
        <strong>Factfulness Takeaway:</strong> ${guessText}<br/>
        You weathered <strong>${state.crisesWeathered}</strong> regional hurdles while lifting global average income to <strong>$${global.gdpPerCapita.toLocaleString()}</strong>.
      </div>

      <button id="btn-play-again" type="button" class="primary-cta">Play Again (1990 → 2030)</button>
    `;

    this.modalCard.querySelector('#btn-play-again')?.addEventListener('click', () => {
      this.closeModal();
      this.cb.onRestart();
    });
  }

  closeModal(): void {
    this.activeModalKind = null;
    document.body.classList.remove('modal-open');
    this.modalOverlay.classList.remove('visible');
  }
}
