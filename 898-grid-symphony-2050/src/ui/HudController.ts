import { CONCEPTS, STAGE1_TUTORIAL_STEPS, TOOL_SPECS } from '../data/education';
import { LEVELS } from '../data/levels';
import { GridSim } from '../sim/GridSim';
import { ConceptEntry, GameScreen, SeasonId, ToolId } from '../types';

export interface HudCallbacks {
  onStartGame: (stageIndex?: number) => void;
  onSelectTool: (tool: ToolId) => void;
  onToggleSim: () => void;
  onToggleSpeed: () => void;
  onResetStage: () => void;
  onNextStage: () => void;
  onToggleMute: () => void;
  onCycleReserve: () => void;
  onToggleHvdcBalance: () => void;
  onSkipTutorial: () => void;
  onDismissModal: () => void;
  onSelectStage: (stageIndex: number) => void;
}

const SEASON_META: Record<SeasonId, { label: string; icon: string; color: string }> = {
  spring: { label: 'SPRING', icon: '🌱', color: '#34d399' },
  summer: { label: 'SUMMER', icon: '☀️', color: '#fbbf24' },
  autumn: { label: 'AUTUMN', icon: '🍂', color: '#fb923c' },
  winter: { label: 'WINTER', icon: '❄️', color: '#7dd3fc' },
};

const TOOL_ORDER: ToolId[] = [
  'ac',
  'hvdc',
  'solar',
  'wind',
  'nuclear',
  'battery',
  'demolish',
];

export class HudController {
  private root: HTMLElement;
  private cb: HudCallbacks;
  private isCoarsePointer = false;

  // Cached DOM references
  private titleOverlay!: HTMLElement;
  private titleStagesEl!: HTMLElement;
  private hudLayer!: HTMLElement;
  private stageLabelEl!: HTMLElement;
  private seasonBadgeEl!: HTMLElement;
  private progressFillEl!: HTMLElement;
  private lightsValEl!: HTMLElement;
  private carbonValEl!: HTMLElement;
  private billValEl!: HTMLElement;
  private budgetValEl!: HTMLElement;
  private muteBtnEl!: HTMLButtonElement;
  private opsBarEl!: HTMLElement;
  private forecastListEl!: HTMLElement;
  private reserveBtnEl!: HTMLButtonElement;
  private hvdcBtnEl!: HTMLButtonElement;
  private tutorialBannerEl!: HTMLElement;
  private tutorialTitleEl!: HTMLElement;
  private tutorialTextEl!: HTMLElement;
  private toastEl!: HTMLElement;
  private toolButtons = new Map<ToolId, HTMLButtonElement>();
  private runBtnEl!: HTMLButtonElement;
  private speedBtnEl!: HTMLButtonElement;
  private conceptModalEl!: HTMLElement;
  private conceptBodyEl!: HTMLElement;
  private guideModalEl!: HTMLElement;
  private guideListEl!: HTMLElement;
  private resultModalEl!: HTMLElement;
  private resultBodyEl!: HTMLElement;

  private toastTimer = 0;
  private conceptQueue: ConceptEntry[] = [];
  public modalOpen = false;

  constructor(root: HTMLElement, cb: HudCallbacks) {
    this.root = root;
    this.cb = cb;
    this.isCoarsePointer = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    this.buildDom();
  }

  private buildDom(): void {
    this.root.innerHTML = `
      <div class="title-overlay" id="titleOverlay">
        <div class="title-card">
          <div class="title-eyebrow">CLIMATE &amp; CLEAN GRID SIMULATOR</div>
          <h1 class="title-heading">GRID SYMPHONY <span>2050</span></h1>
          <p class="title-sub">
            Wire solar, wind, batteries, firm nuclear baseload, and cross-border HVDC lines across four seasons to keep every city lit with near-zero carbon and low family bills.
          </p>
          <div class="title-pillars">
            <span class="pillar" style="--c:#22d3ee">100% Lights On</span>
            <span class="pillar" style="--c:#34d399">Zero-Carbon Grid</span>
            <span class="pillar" style="--c:#fbbf24">Low Family Bills</span>
          </div>
          <button class="btn-primary btn-start" id="startBtn" type="button">PLAY MISSION</button>
          <div class="title-stages" id="titleStages"></div>
        </div>
      </div>

      <div class="hud-layer hidden" id="hudLayer">
        <div class="hud-header-stack">
          <header class="hud-top">
            <div class="hud-left">
              <div class="stage-pill" id="stageLabel">STAGE 1</div>
              <div class="season-pill" id="seasonBadge">🌱 SPRING</div>
              <div class="progress-track" title="Season Progress">
                <div class="progress-fill" id="progressFill"></div>
              </div>
            </div>

            <div class="hud-metrics">
              <div class="metric-chip" title="Percentage of city electricity demand kept on">
                <span class="m-label">LIGHTS ON</span>
                <span class="m-val" id="lightsVal">100%</span>
              </div>
              <div class="metric-chip" title="Grams of CO2 emitted per kilowatt-hour (lower is cleaner)">
                <span class="m-label">CARBON</span>
                <span class="m-val" id="carbonVal">8g</span>
              </div>
              <div class="metric-chip" title="Average monthly household electricity bill">
                <span class="m-label">BILL</span>
                <span class="m-val" id="billVal">$74/mo</span>
              </div>
              <div class="metric-chip budget-chip" title="Available grid construction budget">
                <span class="m-label">BUDGET</span>
                <span class="m-val" id="budgetVal">$70M</span>
              </div>
            </div>

            <div class="hud-actions">
              <button class="icon-btn" id="guideBtn" type="button" title="Grid Guide &amp; Glossary">?</button>
              <button class="icon-btn" id="muteBtn" type="button" title="Toggle Sound">🔊</button>
              <button class="icon-btn" id="resetBtn" type="button" title="Reset Stage">↺</button>
            </div>
          </header>

          <div class="ops-bar hidden" id="opsBar">
            <div class="forecast-list" id="forecastList"></div>
            <div class="ops-toggles">
              <button class="ops-btn hidden" id="reserveBtn" type="button">Reserve: 20%</button>
              <button class="ops-btn hidden" id="hvdcBtn" type="button">HVDC Share: ON</button>
            </div>
          </div>
        </div>

        <div class="toast hidden" id="toast"></div>

        <div class="hud-footer-stack">
          <div class="tutorial-banner hidden" id="tutorialBanner">
            <div class="tut-content">
              <div class="tut-title" id="tutorialTitle">Step 1</div>
              <div class="tut-text" id="tutorialText"></div>
            </div>
            <button class="btn-ghost btn-sm" id="skipTutBtn" type="button">Skip</button>
          </div>

          <footer class="hud-dock">
            <div class="tool-bar" id="toolBar"></div>
            <div class="sim-controls">
              <button class="btn-speed" id="speedBtn" type="button" title="Simulation Speed">1x</button>
              <button class="btn-run" id="runBtn" type="button">▶ Run Season</button>
            </div>
          </footer>
        </div>
      </div>

      <div class="modal-backdrop hidden" id="conceptModal">
        <div class="modal-card" id="conceptBody"></div>
      </div>

      <div class="modal-backdrop hidden" id="guideModal">
        <div class="modal-card modal-wide">
          <div class="modal-header">
            <h2>Grid Symphony Guide</h2>
            <button class="icon-btn" id="closeGuideBtn" type="button">✕</button>
          </div>
          <p class="guide-intro">Plain-English guide to every clean-energy system in your continental grid:</p>
          <div class="guide-list" id="guideList"></div>
          <div class="modal-footer">
            <button class="btn-primary" id="closeGuideFooterBtn" type="button">Back to Grid</button>
          </div>
        </div>
      </div>

      <div class="modal-backdrop hidden" id="resultModal">
        <div class="modal-card" id="resultBody"></div>
      </div>
    `;

    this.titleOverlay = this.root.querySelector('#titleOverlay')!;
    this.titleStagesEl = this.root.querySelector('#titleStages')!;
    this.hudLayer = this.root.querySelector('#hudLayer')!;
    this.stageLabelEl = this.root.querySelector('#stageLabel')!;
    this.seasonBadgeEl = this.root.querySelector('#seasonBadge')!;
    this.progressFillEl = this.root.querySelector('#progressFill')!;
    this.lightsValEl = this.root.querySelector('#lightsVal')!;
    this.carbonValEl = this.root.querySelector('#carbonVal')!;
    this.billValEl = this.root.querySelector('#billVal')!;
    this.budgetValEl = this.root.querySelector('#budgetVal')!;
    this.muteBtnEl = this.root.querySelector('#muteBtn')!;
    this.opsBarEl = this.root.querySelector('#opsBar')!;
    this.forecastListEl = this.root.querySelector('#forecastList')!;
    this.reserveBtnEl = this.root.querySelector('#reserveBtn')!;
    this.hvdcBtnEl = this.root.querySelector('#hvdcBtn')!;
    this.tutorialBannerEl = this.root.querySelector('#tutorialBanner')!;
    this.tutorialTitleEl = this.root.querySelector('#tutorialTitle')!;
    this.tutorialTextEl = this.root.querySelector('#tutorialText')!;
    this.toastEl = this.root.querySelector('#toast')!;
    this.runBtnEl = this.root.querySelector('#runBtn')!;
    this.speedBtnEl = this.root.querySelector('#speedBtn')!;
    this.conceptModalEl = this.root.querySelector('#conceptModal')!;
    this.conceptBodyEl = this.root.querySelector('#conceptBody')!;
    this.guideModalEl = this.root.querySelector('#guideModal')!;
    this.guideListEl = this.root.querySelector('#guideList')!;
    this.resultModalEl = this.root.querySelector('#resultModal')!;
    this.resultBodyEl = this.root.querySelector('#resultBody')!;

    // Build tool buttons
    const toolBar = this.root.querySelector('#toolBar')!;
    for (const id of TOOL_ORDER) {
      const spec = TOOL_SPECS[id];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tool-btn';
      btn.style.setProperty('--tc', spec.color);
      btn.title = `${spec.name}: ${spec.summary}`;
      btn.innerHTML = `
        <span class="tool-key">${spec.hotkey}</span>
        <span class="tool-name">${spec.shortName}</span>
        <span class="tool-cost">${spec.costM > 0 ? `$${spec.costM}M` : '80%'}</span>
      `;
      btn.addEventListener('click', () => this.cb.onSelectTool(id));
      toolBar.appendChild(btn);
      this.toolButtons.set(id, btn);
    }

    // Wire button listeners
    this.root.querySelector('#startBtn')!.addEventListener('click', () => {
      this.cb.onStartGame();
    });
    this.runBtnEl.addEventListener('click', () => this.cb.onToggleSim());
    this.speedBtnEl.addEventListener('click', () => this.cb.onToggleSpeed());
    this.root.querySelector('#resetBtn')!.addEventListener('click', () => this.cb.onResetStage());
    this.muteBtnEl.addEventListener('click', () => this.cb.onToggleMute());
    this.reserveBtnEl.addEventListener('click', () => this.cb.onCycleReserve());
    this.hvdcBtnEl.addEventListener('click', () => this.cb.onToggleHvdcBalance());
    this.root.querySelector('#skipTutBtn')!.addEventListener('click', () => this.cb.onSkipTutorial());

    const openGuide = () => {
      this.renderGuideList();
      this.guideModalEl.classList.remove('hidden');
      this.modalOpen = true;
    };
    const closeGuide = () => {
      this.guideModalEl.classList.add('hidden');
      this.modalOpen = !this.conceptModalEl.classList.contains('hidden') || !this.resultModalEl.classList.contains('hidden');
      this.cb.onDismissModal();
    };
    this.root.querySelector('#guideBtn')!.addEventListener('click', openGuide);
    this.root.querySelector('#closeGuideBtn')!.addEventListener('click', closeGuide);
    this.root.querySelector('#closeGuideFooterBtn')!.addEventListener('click', closeGuide);
  }

  public setScreen(screen: GameScreen, unlockedStage: number, stageStars: Record<number, number>): void {
    if (screen === 'title') {
      this.titleOverlay.classList.remove('hidden');
      this.hudLayer.classList.add('hidden');
      this.resultModalEl.classList.add('hidden');
      this.conceptModalEl.classList.add('hidden');
      this.guideModalEl.classList.add('hidden');
      this.modalOpen = false;
      this.renderTitleStages(unlockedStage, stageStars);
    } else {
      this.titleOverlay.classList.add('hidden');
      this.hudLayer.classList.remove('hidden');
    }
  }

  private renderTitleStages(unlockedStage: number, stageStars: Record<number, number>): void {
    this.titleStagesEl.innerHTML = '';
    LEVELS.forEach((lvl, idx) => {
      const unlocked = idx <= unlockedStage;
      const stars = stageStars[lvl.id] ?? 0;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `stage-chip ${unlocked ? '' : 'locked'}`;
      btn.disabled = !unlocked;
      const starStr = stars > 0 ? ' ' + '★'.repeat(stars) : '';
      btn.textContent = unlocked ? `Stage ${lvl.id}${starStr}` : `🔒 Stage ${lvl.id}`;
      btn.addEventListener('click', () => this.cb.onStartGame(idx));
      this.titleStagesEl.appendChild(btn);
    });
  }

  public queueConcepts(conceptIds: string[]): void {
    for (const id of conceptIds) {
      const entry = CONCEPTS[id];
      if (entry && !this.conceptQueue.some((c) => c.id === id)) {
        this.conceptQueue.push(entry);
      }
    }
    if (this.conceptModalEl.classList.contains('hidden') && this.conceptQueue.length > 0) {
      this.showNextConcept();
    }
  }

  private showNextConcept(): void {
    const next = this.conceptQueue.shift();
    if (!next) {
      this.conceptModalEl.classList.add('hidden');
      this.modalOpen = !this.guideModalEl.classList.contains('hidden') || !this.resultModalEl.classList.contains('hidden');
      this.cb.onDismissModal();
      return;
    }

    this.modalOpen = true;
    this.conceptBodyEl.innerHTML = `
      <div class="concept-badge" style="--c:${next.color}">${next.badge}</div>
      <h2 class="concept-title">${next.title}</h2>
      <p class="concept-def">${next.simpleDef}</p>
      <div class="concept-box">
        <strong>Everyday Picture:</strong> ${next.analogy}
      </div>
      <div class="concept-why">
        <strong>Why It Matters:</strong> ${next.whyItMatters}
      </div>
      <div class="modal-footer">
        <button class="btn-primary" id="conceptNextBtn" type="button">
          ${this.conceptQueue.length > 0 ? 'Next Tip →' : 'Got It!'}
        </button>
      </div>
    `;
    this.conceptModalEl.classList.remove('hidden');
    this.conceptBodyEl.querySelector('#conceptNextBtn')!.addEventListener('click', () => {
      this.showNextConcept();
    });
  }

  private renderGuideList(): void {
    this.guideListEl.innerHTML = Object.values(CONCEPTS)
      .map(
        (c) => `
        <div class="guide-item" style="--c:${c.color}">
          <div class="guide-item-head">
            <span class="concept-badge sm" style="--c:${c.color}">${c.badge}</span>
            <strong>${c.title}</strong>
          </div>
          <p>${c.simpleDef}</p>
          <p class="guide-analogy"><em>${c.analogy}</em></p>
        </div>
      `
      )
      .join('');
  }

  public showToast(msg: string, duration = 2.6): void {
    this.toastEl.textContent = msg;
    this.toastEl.classList.remove('hidden');
    this.toastTimer = duration;
  }

  public showResult(
    sim: GridSim,
    passed: boolean,
    score: number,
    stars: number,
    hasNextStage: boolean
  ): void {
    this.modalOpen = true;
    const t = sim.level.targets;
    const m = sim.metrics;
    const lightsOk = m.lightsOnPct >= t.minLightsOnPct;
    const carbonOk = m.carbonIntensity <= t.maxCarbonG;
    const billOk = m.householdBill <= t.maxBillUsd;

    const starHtml = passed
      ? `<div class="result-stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>`
      : '';

    this.resultBodyEl.innerHTML = `
      <div class="concept-badge" style="--c:${passed ? '#34d399' : '#fb7185'}">
        ${passed ? (hasNextStage ? 'STAGE CLEARED' : '2050 SYMPHONY COMPLETE!') : 'GRID NEEDS TUNING'}
      </div>
      <h2 class="concept-title">${sim.level.title}</h2>
      ${starHtml}
      <div class="result-grid">
        <div class="res-row ${lightsOk ? 'ok' : 'bad'}">
          <span>Lights On</span>
          <strong>${m.lightsOnPct.toFixed(1)}%</strong>
          <small>Goal ≥ ${t.minLightsOnPct}%</small>
        </div>
        <div class="res-row ${carbonOk ? 'ok' : 'bad'}">
          <span>Carbon Intensity</span>
          <strong>${Math.round(m.carbonIntensity)} gCO₂/kWh</strong>
          <small>Goal ≤ ${t.maxCarbonG} g</small>
        </div>
        <div class="res-row ${billOk ? 'ok' : 'bad'}">
          <span>Household Bill</span>
          <strong>$${Math.round(m.householdBill)}/mo</strong>
          <small>Goal ≤ $${t.maxBillUsd}/mo</small>
        </div>
      </div>
      <p class="result-tip">
        ${
          passed
            ? `Score: ${score} pts. Your clean-energy mix kept families powered cleanly and affordably!`
            : !lightsOk
            ? 'Tip: Connect every city and add Battery Storage or Firm Baseload so power stays on during cloudy or winter hours.'
            : !carbonOk
            ? 'Tip: Fossil backup kicked in during renewable dips. Add more Battery Storage, Wind, or Nuclear Baseload!'
            : 'Tip: Monthly bills ran high. Blend cheaper Solar & Wind with HVDC sharing instead of overbuilding expensive plants.'
        }
      </p>
      <div class="modal-footer">
        <button class="btn-ghost" id="retryBtn" type="button">Retry Stage</button>
        ${
          passed && hasNextStage
            ? `<button class="btn-primary" id="nextStageBtn" type="button">Next Stage →</button>`
            : passed
            ? `<button class="btn-primary" id="replayAllBtn" type="button">Play Again</button>`
            : ''
        }
      </div>
    `;

    this.resultModalEl.classList.remove('hidden');
    this.resultBodyEl.querySelector('#retryBtn')!.addEventListener('click', () => {
      this.resultModalEl.classList.add('hidden');
      this.modalOpen = false;
      this.cb.onResetStage();
    });
    this.resultBodyEl.querySelector('#nextStageBtn')?.addEventListener('click', () => {
      this.resultModalEl.classList.add('hidden');
      this.modalOpen = false;
      this.cb.onNextStage();
    });
    this.resultBodyEl.querySelector('#replayAllBtn')?.addEventListener('click', () => {
      this.resultModalEl.classList.add('hidden');
      this.modalOpen = false;
      this.cb.onSelectStage(0);
    });
  }

  public hideModals(): void {
    this.resultModalEl.classList.add('hidden');
    this.conceptModalEl.classList.add('hidden');
    this.guideModalEl.classList.add('hidden');
    this.conceptQueue = [];
    this.modalOpen = false;
  }

  public update(
    sim: GridSim,
    activeTool: ToolId,
    tutorialStepIdx: number,
    muted: boolean,
    dt: number
  ): void {
    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) {
        this.toastEl.classList.add('hidden');
      }
    }

    const m = sim.metrics;
    const t = sim.level.targets;
    const sm = SEASON_META[sim.currentSeason];

    this.stageLabelEl.textContent = `STAGE ${sim.level.id}`;
    this.seasonBadgeEl.textContent = `${sm.icon} ${sm.label}`;
    this.seasonBadgeEl.style.borderColor = sm.color;
    this.seasonBadgeEl.style.color = sm.color;
    this.progressFillEl.style.width = `${Math.round(sim.getProgress() * 100)}%`;

    this.lightsValEl.textContent = `${m.lightsOnPct.toFixed(0)}%`;
    this.lightsValEl.className = `m-val ${m.lightsOnPct >= t.minLightsOnPct ? 'good' : m.lightsOnPct >= 85 ? 'warn' : 'bad'}`;

    this.carbonValEl.textContent = `${Math.round(m.carbonIntensity)}g`;
    this.carbonValEl.className = `m-val ${m.carbonIntensity <= t.maxCarbonG ? 'good' : m.carbonIntensity <= 120 ? 'warn' : 'bad'}`;

    this.billValEl.textContent = `$${Math.round(m.householdBill)}/mo`;
    this.billValEl.className = `m-val ${m.householdBill <= t.maxBillUsd ? 'good' : 'warn'}`;

    this.budgetValEl.textContent = `$${sim.budgetM}M`;
    this.muteBtnEl.textContent = muted ? '🔇' : '🔊';

    // Real-world ops bar
    const ops = sim.level.unlockedOpsTools;
    const anyOps = ops.forecast || ops.reserve || ops.hvdcBalance;
    this.opsBarEl.classList.toggle('hidden', !anyOps);
    if (anyOps) {
      if (ops.forecast) {
        const forecastHtml = sim.level.schedule
          .map((slot, idx) => {
            const sMeta = SEASON_META[slot.season];
            const active = idx === sim.currentSlotIndex ? 'active' : idx < sim.currentSlotIndex ? 'done' : '';
            return `<span class="fc-pill ${active}">${sMeta.icon} ${slot.label}</span>`;
          })
          .join('');
        if (this.forecastListEl.innerHTML !== forecastHtml) {
          this.forecastListEl.innerHTML = forecastHtml;
        }
      } else {
        this.forecastListEl.innerHTML = '';
      }

      this.reserveBtnEl.classList.toggle('hidden', !ops.reserve);
      if (ops.reserve) {
        this.reserveBtnEl.textContent = `Reserve: ${sim.storageReservePct}%`;
      }

      this.hvdcBtnEl.classList.toggle('hidden', !ops.hvdcBalance);
      if (ops.hvdcBalance) {
        this.hvdcBtnEl.textContent = `HVDC Share: ${sim.hvdcPriorityBalance ? 'ON' : 'OFF'}`;
        this.hvdcBtnEl.classList.toggle('active', sim.hvdcPriorityBalance);
      }
    }

    // Tool dock state
    const tutStep =
      tutorialStepIdx >= 0 && tutorialStepIdx < STAGE1_TUTORIAL_STEPS.length
        ? STAGE1_TUTORIAL_STEPS[tutorialStepIdx]
        : null;

    for (const [id, btn] of this.toolButtons) {
      const unlocked = sim.level.unlockedTools.includes(id);
      btn.classList.toggle('hidden', !unlocked);
      btn.classList.toggle('active', id === activeTool);
      btn.classList.toggle('pulse-hint', Boolean(tutStep && tutStep.highlightTool === id));
    }

    this.runBtnEl.textContent = sim.simRunning ? '⏸ Pause' : sim.elapsedHours > 0 ? '▶ Resume' : '▶ Run Season';
    this.runBtnEl.classList.toggle('running', sim.simRunning);
    this.runBtnEl.classList.toggle('pulse-hint', Boolean(tutStep && tutStep.highlightRunButton));
    this.speedBtnEl.textContent = `${sim.simSpeed}x`;

    // Tutorial banner
    if (tutStep) {
      this.tutorialBannerEl.classList.remove('hidden');
      this.tutorialTitleEl.textContent = tutStep.title;
      this.tutorialTextEl.textContent = this.isCoarsePointer
        ? tutStep.touchInstruction
        : tutStep.instruction;
    } else {
      this.tutorialBannerEl.classList.add('hidden');
    }
  }
}
