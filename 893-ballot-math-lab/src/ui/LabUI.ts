import {
  ALGORITHM_META,
  CONCEPTS,
  SCENARIOS,
  TUTORIAL_STEPS,
} from '../simulation/scenarios';
import {
  AlgorithmId,
  AlgorithmResult,
  ConceptEntry,
  ElectorateParams,
  ScenarioSpec,
} from '../types';

export interface UIHandlers {
  onStartLab: () => void;
  onSelectScenario: (scenarioId: string) => void;
  onSelectAlgorithm: (algo: AlgorithmId) => void;
  onRunAlgorithm: () => void;
  onUpdateElectorate: (params: ElectorateParams) => void;
  onNewElectorate: () => void;
  onToggleCompare: (open: boolean) => void;
  onToggleGlossary: (open: boolean) => void;
  onToggleMute: () => void;
  onDismissConcept: () => void;
  onSkipTutorial: () => void;
}

const ALGO_ORDER: AlgorithmId[] = ['fptp', 'rcv', 'approval', 'assembly'];

export class LabUI {
  private handlers: UIHandlers;

  // Cached DOM references
  private titleOverlay: HTMLElement;
  private startBtn: HTMLButtonElement;
  private scenarioSelect: HTMLSelectElement;
  private scoreValue: HTMLElement;
  private compareBtn: HTMLButtonElement;
  private glossaryBtn: HTMLButtonElement;
  private muteBtn: HTMLButtonElement;

  private statusBanner: HTMLElement;
  private tutorialBanner: HTMLElement;
  private tutorialTitle: HTMLElement;
  private tutorialBody: HTMLElement;
  private tutorialSkipBtn: HTMLButtonElement;

  private algoTabsContainer: HTMLElement;
  private runBtn: HTMLButtonElement;
  private resultCard: HTMLElement;

  private spoilerSlider: HTMLInputElement;
  private spoilerVal: HTMLElement;
  private polarSlider: HTMLInputElement;
  private polarVal: HTMLElement;
  private newTownBtn: HTMLButtonElement;

  private conceptModal: HTMLElement;
  private conceptBadge: HTMLElement;
  private conceptTitle: HTMLElement;
  private conceptDef: HTMLElement;
  private conceptExample: HTMLElement;
  private conceptTip: HTMLElement;
  private conceptCloseBtn: HTMLButtonElement;

  private compareModal: HTMLElement;
  private compareGrid: HTMLElement;
  private compareSubtitle: HTMLElement;
  private compareCloseBtn: HTMLButtonElement;

  private glossaryModal: HTMLElement;
  private glossaryList: HTMLElement;
  private glossaryCloseBtn: HTMLButtonElement;

  constructor(handlers: UIHandlers) {
    this.handlers = handlers;

    this.titleOverlay = this.req('title-overlay');
    this.startBtn = this.req('btn-start-lab') as HTMLButtonElement;
    this.scenarioSelect = this.req('scenario-select') as HTMLSelectElement;
    this.scoreValue = this.req('score-value');
    this.compareBtn = this.req('btn-compare') as HTMLButtonElement;
    this.glossaryBtn = this.req('btn-glossary') as HTMLButtonElement;
    this.muteBtn = this.req('btn-mute') as HTMLButtonElement;

    this.statusBanner = this.req('stage-status-banner');
    this.tutorialBanner = this.req('tutorial-banner');
    this.tutorialTitle = this.req('tutorial-title');
    this.tutorialBody = this.req('tutorial-body');
    this.tutorialSkipBtn = this.req('btn-skip-tutorial') as HTMLButtonElement;

    this.algoTabsContainer = this.req('algo-tabs');
    this.runBtn = this.req('btn-run-algo') as HTMLButtonElement;
    this.resultCard = this.req('result-card');

    this.spoilerSlider = this.req('slider-spoiler') as HTMLInputElement;
    this.spoilerVal = this.req('val-spoiler');
    this.polarSlider = this.req('slider-polar') as HTMLInputElement;
    this.polarVal = this.req('val-polar');
    this.newTownBtn = this.req('btn-new-town') as HTMLButtonElement;

    this.conceptModal = this.req('concept-modal');
    this.conceptBadge = this.req('concept-badge');
    this.conceptTitle = this.req('concept-title');
    this.conceptDef = this.req('concept-def');
    this.conceptExample = this.req('concept-example');
    this.conceptTip = this.req('concept-tip');
    this.conceptCloseBtn = this.req('btn-concept-ok') as HTMLButtonElement;

    this.compareModal = this.req('compare-modal');
    this.compareGrid = this.req('compare-grid');
    this.compareSubtitle = this.req('compare-subtitle');
    this.compareCloseBtn = this.req('btn-compare-close') as HTMLButtonElement;

    this.glossaryModal = this.req('glossary-modal');
    this.glossaryList = this.req('glossary-list');
    this.glossaryCloseBtn = this.req('btn-glossary-close') as HTMLButtonElement;

    this.populateScenarios();
    this.populateGlossary();
    this.bindEvents();
  }

  private req(id: string): HTMLElement {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Missing required DOM element #${id}`);
    return el;
  }

  private populateScenarios(): void {
    this.scenarioSelect.innerHTML = '';
    for (const s of SCENARIOS) {
      const opt = document.createElement('option');
      opt.value = s.id;
      opt.textContent = `${s.title} (${s.townName})`;
      this.scenarioSelect.appendChild(opt);
    }
  }

  private populateGlossary(): void {
    this.glossaryList.innerHTML = '';
    for (const entry of Object.values(CONCEPTS)) {
      const item = document.createElement('div');
      item.className = 'glossary-item';
      item.innerHTML = `
        <div class="glossary-badge">${entry.badge}</div>
        <h4>${entry.title}</h4>
        <p>${entry.plainDefinition}</p>
        <div class="glossary-example"><strong>Real life:</strong> ${entry.realWorldExample}</div>
      `;
      this.glossaryList.appendChild(item);
    }
  }

  private bindEvents(): void {
    this.startBtn.addEventListener('click', () => this.handlers.onStartLab());
    // Allow tapping anywhere on title overlay to start cleanly
    this.titleOverlay.addEventListener('click', (e) => {
      if (e.target === this.titleOverlay) {
        this.handlers.onStartLab();
      }
    });

    this.scenarioSelect.addEventListener('change', () => {
      this.handlers.onSelectScenario(this.scenarioSelect.value);
    });

    this.runBtn.addEventListener('click', () => this.handlers.onRunAlgorithm());
    this.compareBtn.addEventListener('click', () => this.handlers.onToggleCompare(true));
    this.compareCloseBtn.addEventListener('click', () => this.handlers.onToggleCompare(false));
    this.compareModal.addEventListener('click', (e) => {
      if (e.target === this.compareModal) this.handlers.onToggleCompare(false);
    });

    this.glossaryBtn.addEventListener('click', () => this.handlers.onToggleGlossary(true));
    this.glossaryCloseBtn.addEventListener('click', () => this.handlers.onToggleGlossary(false));
    this.glossaryModal.addEventListener('click', (e) => {
      if (e.target === this.glossaryModal) this.handlers.onToggleGlossary(false);
    });

    this.muteBtn.addEventListener('click', () => this.handlers.onToggleMute());
    this.conceptCloseBtn.addEventListener('click', () => this.handlers.onDismissConcept());
    this.conceptModal.addEventListener('click', (e) => {
      if (e.target === this.conceptModal) this.handlers.onDismissConcept();
    });
    this.tutorialSkipBtn.addEventListener('click', () => this.handlers.onSkipTutorial());

    const pushSliders = () => {
      const spoilerSplit = Number(this.spoilerSlider.value);
      const polarization = Number(this.polarSlider.value);
      this.spoilerVal.textContent = `${spoilerSplit}%`;
      this.polarVal.textContent = `${polarization}%`;
      this.handlers.onUpdateElectorate({
        spoilerSplit,
        polarization,
        seed: 0, // main preserves current seed
      });
    };
    this.spoilerSlider.addEventListener('input', pushSliders);
    this.polarSlider.addEventListener('input', pushSliders);
    this.newTownBtn.addEventListener('click', () => this.handlers.onNewElectorate());
  }

  public setTitleVisible(visible: boolean): void {
    this.titleOverlay.classList.toggle('hidden', !visible);
    document.body.classList.toggle('on-title-screen', visible);
  }

  public setScore(score: number): void {
    this.scoreValue.textContent = String(score);
  }

  public setMuted(muted: boolean): void {
    this.muteBtn.textContent = muted ? '🔇 Muted' : '🔊 Sound';
    this.muteBtn.setAttribute('aria-pressed', String(muted));
  }

  public setStatusBanner(text: string): void {
    this.statusBanner.textContent = text;
  }

  public setScenarioAndSliders(scenario: ScenarioSpec, params: ElectorateParams): void {
    this.scenarioSelect.value = scenario.id;
    this.spoilerSlider.value = String(params.spoilerSplit);
    this.spoilerVal.textContent = `${params.spoilerSplit}%`;
    this.polarSlider.value = String(params.polarization);
    this.polarVal.textContent = `${params.polarization}%`;
  }

  public renderAlgorithmTabs(
    active: AlgorithmId,
    completed: Partial<Record<AlgorithmId, AlgorithmResult>>,
    highlightAlgo: AlgorithmId | null
  ): void {
    this.algoTabsContainer.innerHTML = '';
    ALGO_ORDER.forEach((algoId, idx) => {
      const meta = ALGORITHM_META[algoId];
      const done = Boolean(completed[algoId]);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'algo-tab';
      if (algoId === active) btn.classList.add('active');
      if (done) btn.classList.add('done');
      if (algoId === highlightAlgo) btn.classList.add('tutorial-pulse');
      btn.dataset.algo = algoId;
      btn.innerHTML = `
        <span class="algo-num">${idx + 1}</span>
        <span class="algo-label">${meta.shortName}</span>
        <span class="algo-check">${done ? '✓' : ''}</span>
      `;
      btn.addEventListener('click', () => this.handlers.onSelectAlgorithm(algoId));
      this.algoTabsContainer.appendChild(btn);
    });

    const activeMeta = ALGORITHM_META[active];
    const hasRun = Boolean(completed[active]);
    this.runBtn.textContent = hasRun
      ? `↻ Replay ${activeMeta.shortName}`
      : `▶ Run ${activeMeta.shortName}`;

    // Highlight compare button when 2+ algorithms are ready
    const countDone = Object.keys(completed).length;
    this.compareBtn.textContent = `📊 Compare (${countDone}/4)`;
  }

  public setRunButtonHighlight(pulse: boolean): void {
    this.runBtn.classList.toggle('tutorial-pulse', pulse);
  }

  public setCompareButtonHighlight(pulse: boolean): void {
    this.compareBtn.classList.toggle('tutorial-pulse', pulse);
  }

  public renderResultCard(
    scenario: ScenarioSpec,
    algo: AlgorithmId,
    result: AlgorithmResult | null
  ): void {
    const meta = ALGORITHM_META[algo];
    if (!result) {
      this.resultCard.innerHTML = `
        <div class="result-head">
          <span class="result-algo-title">${meta.name}</span>
          <span class="result-pill neutral">Ready</span>
        </div>
        <p class="result-desc">${meta.subtitle}</p>
        <p class="result-hint">Click <strong>Run ${meta.shortName}</strong> to watch how this rule counts the 100 voters.</p>
      `;
      return;
    }

    const winner = scenario.candidates.find((c) => c.id === result.winnerId)!;
    const isConsensus = result.consensusScore >= 65;

    this.resultCard.innerHTML = `
      <div class="result-head">
        <span class="result-algo-title">${meta.name}</span>
        <span class="result-pill ${isConsensus ? 'good' : 'warn'}">
          ${isConsensus ? 'Broad Consensus' : 'Polarized Win'}
        </span>
      </div>
      <div class="winner-row" style="border-left-color: ${winner.color}; background: ${winner.softColor}">
        <span class="winner-icon">${winner.icon}</span>
        <div>
          <div class="winner-name">${winner.name}</div>
          <div class="winner-sub">Won with <strong>${result.winningMetricPct}%</strong> • Broad Support: <strong>${result.broadSupportPct}%</strong></div>
        </div>
      </div>
      <div class="metric-bars">
        <div class="metric-row">
          <span>Voter Regret (lower = fairer)</span>
          <strong>${result.voterRegret}%</strong>
        </div>
        <div class="bar-track">
          <div class="bar-fill regret" style="width: ${result.voterRegret}%"></div>
        </div>
        <div class="metric-row">
          <span>Consensus Score (higher = calmer)</span>
          <strong>${result.consensusScore}%</strong>
        </div>
        <div class="bar-track">
          <div class="bar-fill consensus" style="width: ${result.consensusScore}%"></div>
        </div>
      </div>
      <p class="result-takeaway">${result.takeaway}</p>
    `;
  }

  public updateTutorial(stepIndex: number | null): void {
    if (stepIndex === null || stepIndex >= TUTORIAL_STEPS.length) {
      this.tutorialBanner.classList.add('hidden');
      return;
    }
    const step = TUTORIAL_STEPS[stepIndex];
    this.tutorialBanner.classList.remove('hidden');
    this.tutorialTitle.textContent = step.title;
    this.tutorialBody.textContent = step.instruction;
  }

  public showConceptPopup(entry: ConceptEntry): void {
    this.conceptBadge.textContent = entry.badge;
    this.conceptTitle.textContent = entry.title;
    this.conceptDef.textContent = entry.plainDefinition;
    this.conceptExample.textContent = entry.realWorldExample;
    this.conceptTip.textContent = entry.takeawayTip;
    this.conceptModal.classList.remove('hidden');
  }

  public hideConceptPopup(): void {
    this.conceptModal.classList.add('hidden');
  }

  public showCompareModal(
    scenario: ScenarioSpec,
    results: Partial<Record<AlgorithmId, AlgorithmResult>>
  ): void {
    this.compareSubtitle.textContent = `${scenario.title} (${scenario.townName}) — Same 100 voters, four different ballot rules`;
    this.compareGrid.innerHTML = '';

    for (const algoId of ALGO_ORDER) {
      const meta = ALGORITHM_META[algoId];
      const res = results[algoId];
      const card = document.createElement('div');
      card.className = 'compare-card';

      if (!res) {
        card.classList.add('unrun');
        card.innerHTML = `
          <div class="compare-card-head">
            <h4>${meta.name}</h4>
            <span class="result-pill neutral">Not Run Yet</span>
          </div>
          <p class="compare-empty">Run <strong>${meta.shortName}</strong> on the main lab stage to add its data here!</p>
        `;
      } else {
        const w = scenario.candidates.find((c) => c.id === res.winnerId)!;
        const good = res.consensusScore >= 65;
        const metricLabel =
          algoId === 'fptp'
            ? `Won with ${res.winningMetricPct}% plurality`
            : algoId === 'rcv'
              ? `Won with ${res.winningMetricPct}% majority (${res.rcvRounds?.length ?? 1} rds)`
              : algoId === 'approval'
                ? `Approved by ${res.winningMetricPct}% of town`
                : `${res.finalCounts[res.winnerId]}/15 citizens (${res.winningMetricPct}%)`;
        card.innerHTML = `
          <div class="compare-card-head">
            <h4>${meta.name}</h4>
            <span class="result-pill ${good ? 'good' : 'warn'}">${good ? 'Consensus' : 'Divisive'}</span>
          </div>
          <div class="compare-winner" style="background:${w.softColor}; border-left: 4px solid ${w.color}">
            <span>${w.icon}</span>
            <div>
              <strong>${w.name}</strong>
              <div class="compare-sub">${metricLabel} • Support: ${res.broadSupportPct}%</div>
            </div>
          </div>
          <div class="compare-metrics">
            <div class="metric-row"><span>Voter Regret</span><strong>${res.voterRegret}%</strong></div>
            <div class="bar-track"><div class="bar-fill regret animate-grow" style="width:${res.voterRegret}%"></div></div>
            <div class="metric-row"><span>Consensus</span><strong>${res.consensusScore}%</strong></div>
            <div class="bar-track"><div class="bar-fill consensus animate-grow" style="width:${res.consensusScore}%"></div></div>
            <div class="metric-row"><span>Polarization</span><strong>${res.polarizationScore}%</strong></div>
            <div class="bar-track"><div class="bar-fill polar animate-grow" style="width:${res.polarizationScore}%"></div></div>
          </div>
        `;
      }

      this.compareGrid.appendChild(card);
    }

    this.compareModal.classList.remove('hidden');
  }

  public hideCompareModal(): void {
    this.compareModal.classList.add('hidden');
  }

  public setGlossaryVisible(visible: boolean): void {
    this.glossaryModal.classList.toggle('hidden', !visible);
  }
}
