import { buildOutcomeSummary, CONCEPT_CARDS, GLOSSARY_ITEMS, TUTORIAL_STEPS } from './content';
import { END_YEAR, START_YEAR } from './simulation';
import type { ConceptId, SavedRecords, ScreenMode, SimState } from './types';

export interface UIActions {
  onStartLab: () => void;
  onTutorialNext: () => void;
  onTutorialSkip: () => void;
  onTogglePause: () => void;
  onToggleSpeed: () => void;
  onStepFiveYears: () => void;
  onReset: () => void;
  onToggleMute: () => void;
  onEmissionsChange: (value: number) => void;
  onAerosolChange: (value: number) => void;
  onDismissConcept: () => void;
}

export class LabUI {
  private readonly actions: UIActions;

  // Overlays & Containers
  private readonly titleOverlay: HTMLElement;
  private readonly titleBestBadge: HTMLElement;
  private readonly startBtn: HTMLButtonElement;
  private readonly hudTop: HTMLElement;
  private readonly dockBottom: HTMLElement;
  private readonly shockBanner: HTMLElement;

  // Top HUD elements
  private readonly yearText: HTMLElement;
  private readonly yearBarFill: HTMLElement;
  private readonly playPauseBtn: HTMLButtonElement;
  private readonly speedBtn: HTMLButtonElement;
  private readonly stepBtn: HTMLButtonElement;
  private readonly muteBtn: HTMLButtonElement;
  private readonly glossaryBtn: HTMLButtonElement;
  private readonly resetBtn: HTMLButtonElement;

  // 4 Telemetry Gauges
  private readonly tempCard: HTMLElement;
  private readonly tempVal: HTMLElement;
  private readonly phCard: HTMLElement;
  private readonly phVal: HTMLElement;
  private readonly monsoonCard: HTMLElement;
  private readonly monsoonVal: HTMLElement;
  private readonly fundingCard: HTMLElement;
  private readonly fundingVal: HTMLElement;

  // Bottom Balance Scale Controls
  private readonly emissionsSlider: HTMLInputElement;
  private readonly emissionsVal: HTMLElement;
  private readonly emissionsMinus: HTMLButtonElement;
  private readonly emissionsPlus: HTMLButtonElement;
  private readonly aerosolSlider: HTMLInputElement;
  private readonly aerosolVal: HTMLElement;
  private readonly aerosolMinus: HTMLButtonElement;
  private readonly aerosolPlus: HTMLButtonElement;
  private readonly scaleBeamGroup: SVGGElement;
  private readonly scaleStatusText: HTMLElement;
  private readonly aerosolLockNote: HTMLElement;

  // Tutorial Card
  private readonly tutorialOverlay: HTMLElement;
  private readonly tutorialBadge: HTMLElement;
  private readonly tutorialTitle: HTMLElement;
  private readonly tutorialBody: HTMLElement;
  private readonly tutorialNextBtn: HTMLButtonElement;
  private readonly tutorialSkipBtn: HTMLButtonElement;

  // Concept Pop-up Modal
  private readonly conceptOverlay: HTMLElement;
  private readonly conceptCardEl: HTMLElement;
  private readonly conceptBadge: HTMLElement;
  private readonly conceptTitle: HTMLElement;
  private readonly conceptSummary: HTMLElement;
  private readonly conceptFact: HTMLElement;
  private readonly conceptTip: HTMLElement;
  private readonly conceptGotItBtn: HTMLButtonElement;

  // Glossary Modal
  private readonly glossaryOverlay: HTMLElement;
  private readonly glossaryList: HTMLElement;
  private readonly glossaryCloseBtn: HTMLButtonElement;

  // Outcome Summary Modal
  private readonly outcomeOverlay: HTMLElement;
  private readonly outcomeCardEl: HTMLElement;
  private readonly outcomeBadge: HTMLElement;
  private readonly outcomeTitle: HTMLElement;
  private readonly outcomeHeadline: HTMLElement;
  private readonly outcomeScore: HTMLElement;
  private readonly outcomeStats: HTMLElement;
  private readonly outcomeTakeaways: HTMLElement;
  private readonly outcomeRetryBtn: HTMLButtonElement;

  private glossaryOpen = false;

  constructor(actions: UIActions) {
    this.actions = actions;

    this.titleOverlay = this.el('title-overlay');
    this.titleBestBadge = this.el('title-best-badge');
    this.startBtn = this.el('start-lab-btn') as HTMLButtonElement;
    this.hudTop = this.el('hud-top');
    this.dockBottom = this.el('dock-bottom');
    this.shockBanner = this.el('shock-banner');

    this.yearText = this.el('year-text');
    this.yearBarFill = this.el('year-bar-fill');
    this.playPauseBtn = this.el('btn-play-pause') as HTMLButtonElement;
    this.speedBtn = this.el('btn-speed') as HTMLButtonElement;
    this.stepBtn = this.el('btn-step') as HTMLButtonElement;
    this.muteBtn = this.el('btn-mute') as HTMLButtonElement;
    this.glossaryBtn = this.el('btn-glossary') as HTMLButtonElement;
    this.resetBtn = this.el('btn-reset') as HTMLButtonElement;

    this.tempCard = this.el('gauge-temp');
    this.tempVal = this.el('val-temp');
    this.phCard = this.el('gauge-ph');
    this.phVal = this.el('val-ph');
    this.monsoonCard = this.el('gauge-monsoon');
    this.monsoonVal = this.el('val-monsoon');
    this.fundingCard = this.el('gauge-funding');
    this.fundingVal = this.el('val-funding');

    this.emissionsSlider = this.el('slider-emissions') as HTMLInputElement;
    this.emissionsVal = this.el('val-emissions');
    this.emissionsMinus = this.el('btn-emissions-minus') as HTMLButtonElement;
    this.emissionsPlus = this.el('btn-emissions-plus') as HTMLButtonElement;

    this.aerosolSlider = this.el('slider-aerosol') as HTMLInputElement;
    this.aerosolVal = this.el('val-aerosol');
    this.aerosolMinus = this.el('btn-aerosol-minus') as HTMLButtonElement;
    this.aerosolPlus = this.el('btn-aerosol-plus') as HTMLButtonElement;

    this.scaleBeamGroup = document.getElementById('scale-beam-group') as unknown as SVGGElement;
    this.scaleStatusText = this.el('scale-status-text');
    this.aerosolLockNote = this.el('aerosol-lock-note');

    this.tutorialOverlay = this.el('tutorial-overlay');
    this.tutorialBadge = this.el('tutorial-badge');
    this.tutorialTitle = this.el('tutorial-title');
    this.tutorialBody = this.el('tutorial-body');
    this.tutorialNextBtn = this.el('tutorial-next-btn') as HTMLButtonElement;
    this.tutorialSkipBtn = this.el('tutorial-skip-btn') as HTMLButtonElement;

    this.conceptOverlay = this.el('concept-overlay');
    this.conceptCardEl = this.el('concept-card');
    this.conceptBadge = this.el('concept-badge');
    this.conceptTitle = this.el('concept-title');
    this.conceptSummary = this.el('concept-summary');
    this.conceptFact = this.el('concept-fact');
    this.conceptTip = this.el('concept-tip');
    this.conceptGotItBtn = this.el('concept-got-it-btn') as HTMLButtonElement;

    this.glossaryOverlay = this.el('glossary-overlay');
    this.glossaryList = this.el('glossary-list');
    this.glossaryCloseBtn = this.el('glossary-close-btn') as HTMLButtonElement;

    this.outcomeOverlay = this.el('outcome-overlay');
    this.outcomeCardEl = this.el('outcome-card');
    this.outcomeBadge = this.el('outcome-badge');
    this.outcomeTitle = this.el('outcome-title');
    this.outcomeHeadline = this.el('outcome-headline');
    this.outcomeScore = this.el('outcome-score');
    this.outcomeStats = this.el('outcome-stats');
    this.outcomeTakeaways = this.el('outcome-takeaways');
    this.outcomeRetryBtn = this.el('outcome-retry-btn') as HTMLButtonElement;

    this.populateGlossary();
    this.bindEvents();
  }

  private el(id: string): HTMLElement {
    const node = document.getElementById(id);
    if (!node) throw new Error(`Missing DOM element #${id}`);
    return node;
  }

  private populateGlossary(): void {
    this.glossaryList.innerHTML = GLOSSARY_ITEMS.map(
      (item) => `
        <div class="glossary-item">
          <div class="glossary-term">${item.term}</div>
          <div class="glossary-def">${item.definition}</div>
        </div>
      `,
    ).join('');
  }

  private bindEvents(): void {
    this.startBtn.addEventListener('click', () => this.actions.onStartLab());
    this.tutorialNextBtn.addEventListener('click', () => this.actions.onTutorialNext());
    this.tutorialSkipBtn.addEventListener('click', () => this.actions.onTutorialSkip());

    this.playPauseBtn.addEventListener('click', () => this.actions.onTogglePause());
    this.speedBtn.addEventListener('click', () => this.actions.onToggleSpeed());
    this.stepBtn.addEventListener('click', () => this.actions.onStepFiveYears());
    this.muteBtn.addEventListener('click', () => this.actions.onToggleMute());
    this.resetBtn.addEventListener('click', () => this.actions.onReset());

    this.glossaryBtn.addEventListener('click', () => this.setGlossaryOpen(true));
    this.glossaryCloseBtn.addEventListener('click', () => this.setGlossaryOpen(false));

    this.emissionsSlider.addEventListener('input', () => {
      this.actions.onEmissionsChange(Number(this.emissionsSlider.value));
    });
    this.emissionsMinus.addEventListener('click', () => {
      const next = Math.max(0, Number(this.emissionsSlider.value) - 10);
      this.actions.onEmissionsChange(next);
    });
    this.emissionsPlus.addEventListener('click', () => {
      const next = Math.min(100, Number(this.emissionsSlider.value) + 10);
      this.actions.onEmissionsChange(next);
    });

    this.aerosolSlider.addEventListener('input', () => {
      this.actions.onAerosolChange(Number(this.aerosolSlider.value));
    });
    this.aerosolMinus.addEventListener('click', () => {
      const next = Math.max(0, Number(this.aerosolSlider.value) - 10);
      this.actions.onAerosolChange(next);
    });
    this.aerosolPlus.addEventListener('click', () => {
      const next = Math.min(100, Number(this.aerosolSlider.value) + 10);
      this.actions.onAerosolChange(next);
    });

    this.conceptGotItBtn.addEventListener('click', () => this.actions.onDismissConcept());
    this.outcomeRetryBtn.addEventListener('click', () => this.actions.onReset());
  }

  public setReady(ready: boolean): void {
    this.startBtn.disabled = !ready;
    this.startBtn.textContent = ready ? 'Start Lab' : 'Loading Lab...';
  }

  public setRecords(records: SavedRecords): void {
    if (records.runsCompleted > 0) {
      this.titleBestBadge.hidden = false;
      this.titleBestBadge.textContent = `Best Lab Rating: ${records.bestScore}/100 · Safe Landings: ${records.safeLandings}`;
    } else {
      this.titleBestBadge.hidden = true;
    }
  }

  public setScreen(screen: ScreenMode): void {
    this.titleOverlay.hidden = screen !== 'title';
    const inLab = screen !== 'title';
    this.hudTop.hidden = !inLab;
    this.dockBottom.hidden = !inLab;
    this.tutorialOverlay.hidden = screen !== 'tutorial';
    if (screen !== 'gameover') {
      this.outcomeOverlay.hidden = true;
    }
    if (screen === 'title') {
      this.conceptOverlay.hidden = true;
      this.shockBanner.hidden = true;
      this.setGlossaryOpen(false);
    }
  }

  public showTutorialStep(stepIndex: number): void {
    const step = TUTORIAL_STEPS[Math.max(0, Math.min(TUTORIAL_STEPS.length - 1, stepIndex))];
    this.tutorialOverlay.hidden = false;
    this.tutorialBadge.textContent = `LAB BRIEFING · STEP ${step.step} OF ${step.total}`;
    this.tutorialTitle.textContent = step.title;
    this.tutorialBody.textContent = step.body;
    this.tutorialNextBtn.textContent = step.cta;

    // Subtle visual highlight ring on relevant HUD area
    this.hudTop.classList.toggle('tutorial-highlight', step.highlight === 'gauges');
    this.dockBottom.classList.toggle('tutorial-highlight', step.highlight === 'balance');
  }

  public clearTutorialHighlights(): void {
    this.hudTop.classList.remove('tutorial-highlight');
    this.dockBottom.classList.remove('tutorial-highlight');
    this.tutorialOverlay.hidden = true;
  }

  public showConceptPopup(id: ConceptId): void {
    const card = CONCEPT_CARDS[id];
    this.conceptCardEl.dataset.accent = card.accent;
    this.conceptBadge.textContent = card.badge;
    this.conceptTitle.textContent = card.title;
    this.conceptSummary.textContent = card.summary;
    this.conceptFact.textContent = card.keyFact;
    this.conceptTip.textContent = card.tip;
    this.conceptOverlay.hidden = false;
  }

  public hideConceptPopup(): void {
    this.conceptOverlay.hidden = true;
  }

  public showOutcome(sim: SimState): void {
    const summary = buildOutcomeSummary(sim);
    this.outcomeCardEl.dataset.accent = summary.accent;
    this.outcomeBadge.textContent = summary.badge;
    this.outcomeTitle.textContent = summary.title;
    this.outcomeHeadline.textContent = summary.headline;
    this.outcomeScore.textContent = `${summary.score}`;

    this.outcomeStats.innerHTML = `
      <div class="outcome-stat"><span>Year</span><strong>${Math.floor(sim.year)}</strong></div>
      <div class="outcome-stat"><span>Temp</span><strong>+${sim.tempAnomaly.toFixed(2)}°C</strong></div>
      <div class="outcome-stat"><span>Ocean pH</span><strong>${sim.oceanPh.toFixed(2)}</strong></div>
      <div class="outcome-stat"><span>Monsoon</span><strong>${Math.round(sim.monsoonStability)}%</strong></div>
    `;

    this.outcomeTakeaways.innerHTML = summary.takeaways.map((t) => `<li>${t}</li>`).join('');
    this.outcomeOverlay.hidden = false;
  }

  public setGlossaryOpen(open: boolean): void {
    this.glossaryOpen = open;
    this.glossaryOverlay.hidden = !open;
  }

  public isGlossaryOpen(): boolean {
    return this.glossaryOpen;
  }

  public updateMuteIcon(muted: boolean): void {
    this.muteBtn.textContent = muted ? 'MUTE' : 'SFX';
    this.muteBtn.setAttribute('aria-label', muted ? 'Unmute audio' : 'Mute audio');
  }

  public renderSim(sim: SimState, paused: boolean, speedMult: number): void {
    // Timeline
    const yearInt = Math.floor(sim.year);
    this.yearText.textContent = `${yearInt}`;
    const progressPct = ((sim.year - START_YEAR) / (END_YEAR - START_YEAR)) * 100;
    this.yearBarFill.style.width = `${Math.max(0, Math.min(100, progressPct))}%`;

    this.playPauseBtn.textContent = paused ? '▶ Play' : '⏸ Pause';
    this.speedBtn.textContent = `${speedMult}×`;

    // 4 Live Gauges + Semantic Status Coloring
    this.tempVal.textContent = `+${sim.tempAnomaly.toFixed(2)}°C`;
    this.tempCard.dataset.status =
      sim.tempAnomaly >= 2.45 ? 'danger' : sim.tempAnomaly >= 1.85 ? 'warn' : 'ok';

    this.phVal.textContent = sim.oceanPh.toFixed(2);
    this.phCard.dataset.status =
      sim.oceanPh <= 7.88 ? 'danger' : sim.oceanPh <= 7.96 ? 'warn' : 'ok';

    this.monsoonVal.textContent = `${Math.round(sim.monsoonStability)}%`;
    this.monsoonCard.dataset.status =
      sim.monsoonStability <= 52 ? 'danger' : sim.monsoonStability <= 74 ? 'warn' : 'ok';

    this.fundingVal.textContent = `${Math.round(sim.funding)}%`;
    this.fundingCard.dataset.status =
      sim.funding <= 22 || sim.fundingHalted ? 'danger' : sim.funding <= 45 ? 'warn' : 'ok';

    // Sliders & values
    const emRounded = Math.round(sim.emissionsCuts);
    const aeRounded = Math.round(sim.aerosolLevel);
    if (Number(this.emissionsSlider.value) !== emRounded) {
      this.emissionsSlider.value = String(emRounded);
    }
    this.emissionsVal.textContent = `${emRounded}%`;

    if (Number(this.aerosolSlider.value) !== aeRounded) {
      this.aerosolSlider.value = String(aeRounded);
    }
    this.aerosolVal.textContent = `${aeRounded}%`;
    this.aerosolSlider.disabled = sim.fundingHalted;
    this.aerosolPlus.disabled = sim.fundingHalted;
    this.aerosolMinus.disabled = sim.fundingHalted;
    this.aerosolLockNote.hidden = !sim.fundingHalted;

    // Animated Balance Scale Fulcrum Beam Tilt
    // Positive angle tilts right (Aerosol heavy); Negative angle tilts left (Emissions Cuts lead)
    const tiltDeg = Math.max(-18, Math.min(18, (sim.aerosolLevel - sim.emissionsCuts) * 0.22));
    this.scaleBeamGroup.setAttribute('transform', `rotate(${tiltDeg.toFixed(1)} 70 28)`);

    if (sim.fundingHalted) {
      this.scaleStatusText.textContent = 'FUNDING HALT!';
      this.scaleStatusText.dataset.tone = 'danger';
    } else if (sim.emissionsCuts >= 75 && sim.aerosolLevel <= 15) {
      this.scaleStatusText.textContent = 'CLEAN LANDING';
      this.scaleStatusText.dataset.tone = 'ok';
    } else if (sim.aerosolLevel > sim.emissionsCuts + 15) {
      this.scaleStatusText.textContent = 'SHIELD HEAVY';
      this.scaleStatusText.dataset.tone = 'warn';
    } else if (sim.aerosolLevel >= 12 && sim.emissionsCuts >= 45) {
      this.scaleStatusText.textContent = 'TEMP BRIDGE';
      this.scaleStatusText.dataset.tone = 'cyan';
    } else {
      this.scaleStatusText.textContent = 'BALANCING';
      this.scaleStatusText.dataset.tone = 'neutral';
    }

    // Live Termination Shock alert banner
    const showShock = sim.terminationShockIntensity >= 0.25 && sim.outcome === 'none';
    this.shockBanner.hidden = !showShock;
  }
}
