import EventEmitter from 'eventemitter3';
import { BARRIER_SPECS, CONCEPTS, ISOTOPE_STAGES, SCENARIOS } from './data';
import type { BarrierGrade, BarrierId, CameraPreset, ConceptInfo, ScenarioConfig, SimulationResult } from './types';

export interface UIEvents {
  start: () => void;
  selectSite: (index: number) => void;
  selectBarrier: (id: BarrierId) => void;
  setGrade: (id: BarrierId, grade: BarrierGrade) => void;
  resetVault: () => void;
  runSim: () => void;
  toggleSimPause: () => void;
  stopSim: () => void;
  cycleCamera: () => void;
  toggleMute: () => void;
  nextSite: () => void;
  uiClick: () => void;
}

export class GameUI extends EventEmitter<UIEvents> {
  private readonly titleOverlay = document.getElementById('title-overlay')!;
  private readonly btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private readonly uiRoot = document.getElementById('ui-root')!;

  private readonly hudSiteDepth = document.getElementById('hud-site-depth')!;
  private readonly hudSiteName = document.getElementById('hud-site-name')!;
  private readonly siteTabsEl = document.getElementById('site-tabs')!;

  private readonly valYears = document.getElementById('val-years')!;
  private readonly barYears = document.getElementById('bar-years')!;
  private readonly valRad = document.getElementById('val-rad')!;
  private readonly barRad = document.getElementById('bar-rad')!;
  private readonly valIntegrity = document.getElementById('val-integrity')!;
  private readonly barIntegrity = document.getElementById('bar-integrity')!;
  private readonly valStress = document.getElementById('val-stress')!;
  private readonly barStress = document.getElementById('bar-stress')!;

  private readonly btnCamera = document.getElementById('btn-camera') as HTMLButtonElement;
  private readonly btnIsotopes = document.getElementById('btn-isotopes') as HTMLButtonElement;
  private readonly btnGlossary = document.getElementById('btn-glossary') as HTMLButtonElement;
  private readonly btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private readonly mentorBar = document.getElementById('mentor-bar')!;
  private readonly mentorText = document.getElementById('mentor-text')!;
  private readonly btnMentorHide = document.getElementById('btn-mentor-hide') as HTMLButtonElement;

  private readonly engineeringDock = document.getElementById('engineering-dock')!;
  private readonly barrierGrid = document.getElementById('barrier-grid')!;
  private readonly valBudget = document.getElementById('val-budget')!;
  private readonly btnClearVault = document.getElementById('btn-clear-vault') as HTMLButtonElement;
  private readonly btnRunSim = document.getElementById('btn-run-sim') as HTMLButtonElement;

  private readonly simControls = document.getElementById('sim-controls')!;
  private readonly simPhaseLabel = document.getElementById('sim-phase-label')!;
  private readonly simPhaseDesc = document.getElementById('sim-phase-desc')!;
  private readonly btnSimPause = document.getElementById('btn-sim-pause') as HTMLButtonElement;
  private readonly btnSimStop = document.getElementById('btn-sim-stop') as HTMLButtonElement;

  private readonly conceptModal = document.getElementById('concept-modal')!;
  private readonly conceptEyebrow = document.getElementById('concept-eyebrow')!;
  private readonly conceptTitle = document.getElementById('concept-title')!;
  private readonly conceptBody = document.getElementById('concept-body')!;
  private readonly conceptFact = document.getElementById('concept-fact')!;
  private readonly btnConceptOk = document.getElementById('btn-concept-ok') as HTMLButtonElement;

  private readonly isotopeModal = document.getElementById('isotope-modal')!;
  private readonly isoSteps = document.getElementById('iso-steps')!;
  private readonly isoShortVal = document.getElementById('iso-short-val')!;
  private readonly isoShortBar = document.getElementById('iso-short-bar')!;
  private readonly isoLongVal = document.getElementById('iso-long-val')!;
  private readonly isoLongBar = document.getElementById('iso-long-bar')!;
  private readonly isoTotalVal = document.getElementById('iso-total-val')!;
  private readonly isoTotalBar = document.getElementById('iso-total-bar')!;
  private readonly isoDetail = document.getElementById('iso-detail')!;
  private readonly btnIsoClose = document.getElementById('btn-iso-close') as HTMLButtonElement;

  private readonly glossaryModal = document.getElementById('glossary-modal')!;
  private readonly glossaryList = document.getElementById('glossary-list')!;
  private readonly btnGlossaryClose = document.getElementById('btn-glossary-close') as HTMLButtonElement;

  private readonly resultModal = document.getElementById('result-modal')!;
  private readonly resultEyebrow = document.getElementById('result-eyebrow')!;
  private readonly resultTitle = document.getElementById('result-title')!;
  private readonly resultBody = document.getElementById('result-body')!;
  private readonly resultDiagnostic = document.getElementById('result-diagnostic')!;
  private readonly btnResultIsotopes = document.getElementById('btn-result-isotopes') as HTMLButtonElement;
  private readonly btnResultRevise = document.getElementById('btn-result-revise') as HTMLButtonElement;
  private readonly btnResultNext = document.getElementById('btn-result-next') as HTMLButtonElement;

  private mentorDismissed = false;
  private activeIsoIdx = 0;

  constructor() {
    super();
    this.buildStaticModals();
    this.bindEvents();
  }

  private buildStaticModals(): void {
    // Build Isotope Timeline buttons
    this.isoSteps.innerHTML = '';
    ISOTOPE_STAGES.forEach((stage, idx) => {
      const btn = document.createElement('button');
      btn.className = 'timeline-step-btn';
      btn.textContent = stage.label;
      btn.addEventListener('click', () => {
        this.emit('uiClick');
        this.selectIsotopeStage(idx);
      });
      this.isoSteps.appendChild(btn);
    });
    this.selectIsotopeStage(0);

    // Build Glossary list
    this.glossaryList.innerHTML = '';
    for (const concept of Object.values(CONCEPTS)) {
      const div = document.createElement('div');
      div.className = 'glossary-item';
      div.innerHTML = `<h4>${concept.title}</h4><p>${concept.body}</p>`;
      this.glossaryList.appendChild(div);
    }
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => {
      if (this.btnStart.disabled) return;
      this.emit('start');
    });

    this.btnCamera.addEventListener('click', () => {
      this.emit('uiClick');
      this.emit('cycleCamera');
    });

    this.btnIsotopes.addEventListener('click', () => {
      this.emit('uiClick');
      this.openIsotopeModal();
    });

    this.btnGlossary.addEventListener('click', () => {
      this.emit('uiClick');
      this.glossaryModal.classList.remove('hidden');
    });

    this.btnMute.addEventListener('click', () => {
      this.emit('toggleMute');
    });

    this.btnMentorHide.addEventListener('click', () => {
      this.emit('uiClick');
      this.mentorDismissed = true;
      this.mentorBar.classList.add('hidden');
    });

    this.btnClearVault.addEventListener('click', () => {
      this.emit('uiClick');
      this.emit('resetVault');
    });

    this.btnRunSim.addEventListener('click', () => {
      this.emit('uiClick');
      this.emit('runSim');
    });

    this.btnSimPause.addEventListener('click', () => {
      this.emit('uiClick');
      this.emit('toggleSimPause');
    });

    this.btnSimStop.addEventListener('click', () => {
      this.emit('uiClick');
      this.emit('stopSim');
    });

    this.btnConceptOk.addEventListener('click', () => {
      this.emit('uiClick');
      this.conceptModal.classList.add('hidden');
    });

    this.btnIsoClose.addEventListener('click', () => {
      this.emit('uiClick');
      this.isotopeModal.classList.add('hidden');
    });

    this.btnGlossaryClose.addEventListener('click', () => {
      this.emit('uiClick');
      this.glossaryModal.classList.add('hidden');
    });

    this.btnResultIsotopes.addEventListener('click', () => {
      this.emit('uiClick');
      this.resultModal.classList.add('hidden');
      this.openIsotopeModal(4);
    });

    this.btnResultRevise.addEventListener('click', () => {
      this.emit('uiClick');
      this.resultModal.classList.add('hidden');
      this.emit('stopSim');
    });

    this.btnResultNext.addEventListener('click', () => {
      this.emit('uiClick');
      this.resultModal.classList.add('hidden');
      this.emit('nextSite');
    });
  }

  setReady(): void {
    this.btnStart.disabled = false;
    this.btnStart.dataset.gate = 'ready';
    this.btnStart.textContent = 'Enter Repository';
  }

  showGameplay(): void {
    this.titleOverlay.classList.add('hidden');
    this.uiRoot.classList.remove('hidden');
  }

  setMuteLabel(muted: boolean): void {
    this.btnMute.textContent = muted ? 'Audio: Off' : 'Audio: On';
    this.btnMute.classList.toggle('active', !muted);
  }

  setCameraLabel(preset: CameraPreset): void {
    const labels: Record<CameraPreset, string> = {
      cutaway: 'View: Cutaway',
      tunnel: 'View: Tunnel FP',
      closeup: 'View: Close-Up',
    };
    this.btnCamera.textContent = labels[preset];
  }

  setMentorMessage(text: string, forceShow = false): void {
    if (forceShow) this.mentorDismissed = false;
    this.mentorText.textContent = text;
    if (!this.mentorDismissed) {
      this.mentorBar.classList.remove('hidden');
    }
  }

  renderScenarioHeader(scenario: ScenarioConfig, certifiedSites: string[]): void {
    this.hudSiteDepth.textContent = scenario.depthLabel;
    this.hudSiteName.textContent = `${scenario.code}: ${scenario.name}`;

    this.siteTabsEl.innerHTML = '';
    SCENARIOS.forEach((sc, idx) => {
      const btn = document.createElement('button');
      btn.className = 'site-tab';
      if (idx === scenario.index) btn.classList.add('active');
      if (certifiedSites.includes(sc.id)) btn.classList.add('certified');
      btn.textContent = sc.code;
      btn.addEventListener('click', () => {
        this.emit('uiClick');
        this.emit('selectSite', idx);
      });
      this.siteTabsEl.appendChild(btn);
    });
  }

  renderBarrierDock(
    scenario: ScenarioConfig,
    installed: Map<BarrierId, BarrierGrade>,
    selectedBarrier: BarrierId | null,
    usedBudget: number
  ): void {
    this.valBudget.textContent = `${usedBudget} / ${scenario.budget} pts`;
    this.valBudget.style.color = usedBudget > scenario.budget ? '#f87171' : '#fbbf24';

    this.barrierGrid.innerHTML = '';
    for (const spec of BARRIER_SPECS) {
      const grade = installed.get(spec.id);
      const isInstalled = Boolean(grade);
      const card = document.createElement('div');
      card.className = 'barrier-card';
      if (isInstalled) card.classList.add('installed');
      if (selectedBarrier === spec.id) card.classList.add('selected');

      const statusText = isInstalled
        ? grade === 'reinforced'
          ? `✓ ${spec.reinforcedLabel}`
          : `✓ ${spec.standardLabel}`
        : `Tap to install (${spec.standardCost}pt)`;

      card.innerHTML = `
        <div class="barrier-top">
          <span class="barrier-swatch" style="background:${spec.swatch}"></span>
          <span class="barrier-title">${spec.shortName}</span>
        </div>
        <div class="barrier-status">${statusText}</div>
      `;

      card.addEventListener('click', () => {
        this.emit('selectBarrier', spec.id);
      });

      if (scenario.allowReinforced && isInstalled) {
        const gradeRow = document.createElement('div');
        gradeRow.className = 'grade-row';

        const stdBtn = document.createElement('button');
        stdBtn.className = `grade-pill ${grade === 'standard' ? 'active' : ''}`;
        stdBtn.textContent = `Std (${spec.standardCost})`;
        stdBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.emit('uiClick');
          this.emit('setGrade', spec.id, 'standard');
        });

        const reinfBtn = document.createElement('button');
        reinfBtn.className = `grade-pill ${grade === 'reinforced' ? 'active' : ''}`;
        reinfBtn.textContent = `Pro (${spec.reinforcedCost})`;
        reinfBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.emit('uiClick');
          this.emit('setGrade', spec.id, 'reinforced');
        });

        gradeRow.appendChild(stdBtn);
        gradeRow.appendChild(reinfBtn);
        card.appendChild(gradeRow);
      }

      this.barrierGrid.appendChild(card);
    }

    this.btnRunSim.disabled = installed.size === 0 || usedBudget > scenario.budget;
  }

  setSimulationMode(active: boolean, paused = false): void {
    this.engineeringDock.classList.toggle('hidden', active);
    this.simControls.classList.toggle('hidden', !active);
    this.btnSimPause.textContent = paused ? 'Resume' : 'Pause';
    if (active) {
      this.mentorBar.classList.add('hidden');
    } else if (!this.mentorDismissed) {
      this.mentorBar.classList.remove('hidden');
    }
  }

  updateTelemetry(params: {
    elapsedYears: number;
    progress: number;
    radiationPct: number;
    barrierIntegrity: number;
    tectonicStressMPa: number;
    stressLimitMPa: number;
    phaseLabel?: string;
    phaseDesc?: string;
  }): void {
    this.valYears.textContent = `${params.elapsedYears.toLocaleString()} yrs`;
    this.barYears.style.width = `${Math.round(params.progress * 100)}%`;

    this.valRad.textContent = `${params.radiationPct.toFixed(params.radiationPct < 10 ? 1 : 0)}%`;
    this.barRad.style.width = `${Math.min(100, Math.max(2, params.radiationPct))}%`;
    this.barRad.style.background =
      params.radiationPct > 40 ? '#fbbf24' : params.radiationPct > 10 ? '#38bdf8' : '#34d399';

    this.valIntegrity.textContent = `${Math.round(params.barrierIntegrity)}%`;
    this.barIntegrity.style.width = `${Math.max(0, Math.min(100, params.barrierIntegrity))}%`;
    this.barIntegrity.style.background =
      params.barrierIntegrity >= 70 ? '#34d399' : params.barrierIntegrity >= 45 ? '#fbbf24' : '#f87171';

    this.valStress.textContent = `${params.tectonicStressMPa} MPa`;
    const stressPct = Math.min(100, (params.tectonicStressMPa / Math.max(1, params.stressLimitMPa)) * 100);
    this.barStress.style.width = `${stressPct}%`;
    this.barStress.style.background =
      params.tectonicStressMPa > params.stressLimitMPa
        ? '#f87171'
        : params.tectonicStressMPa > params.stressLimitMPa * 0.72
          ? '#fbbf24'
          : '#38bdf8';

    if (params.phaseLabel) this.simPhaseLabel.textContent = params.phaseLabel;
    if (params.phaseDesc) this.simPhaseDesc.textContent = params.phaseDesc;
  }

  showConceptCard(concept: ConceptInfo): void {
    this.conceptEyebrow.textContent = concept.eyebrow;
    this.conceptTitle.textContent = concept.title;
    this.conceptBody.textContent = concept.body;
    this.conceptFact.textContent = concept.fact;
    this.conceptModal.classList.remove('hidden');
  }

  openIsotopeModal(stageIdx?: number): void {
    if (typeof stageIdx === 'number') {
      this.selectIsotopeStage(stageIdx);
    }
    this.isotopeModal.classList.remove('hidden');
  }

  private selectIsotopeStage(idx: number): void {
    this.activeIsoIdx = Math.max(0, Math.min(ISOTOPE_STAGES.length - 1, idx));
    const stage = ISOTOPE_STAGES[this.activeIsoIdx];
    const buttons = this.isoSteps.querySelectorAll('.timeline-step-btn');
    buttons.forEach((b, i) => b.classList.toggle('active', i === this.activeIsoIdx));

    this.isoShortVal.textContent = `${stage.shortLivedPct}%`;
    this.isoShortBar.style.width = `${Math.max(stage.shortLivedPct, stage.shortLivedPct > 0 ? 1 : 0)}%`;
    this.isoLongVal.textContent = `${stage.longLivedPct}%`;
    this.isoLongBar.style.width = `${stage.longLivedPct}%`;
    this.isoTotalVal.textContent = stage.hazardRatioText;
    this.isoTotalBar.style.width = `${stage.hazardBarPct}%`;
    this.isoDetail.textContent = stage.detail;
  }

  showResultModal(result: SimulationResult, scenario: ScenarioConfig, hasNextSite: boolean): void {
    if (result.certified) {
      this.resultEyebrow.textContent = `${scenario.code} · CERTIFIED`;
      this.resultEyebrow.style.color = '#34d399';
      this.resultTitle.textContent = '100,000-Year Vault Certified!';
      this.resultBody.textContent = `Outstanding engineering! Your multi-barrier vault in ${scenario.name} withstood 100,000 years of groundwater pressure and seismic waves with ${result.finalIntegrity}% barrier integrity. Radiation decayed to natural uranium ore levels (${result.finalRadiationPct}%).`;
      this.resultDiagnostic.textContent = `Peak Stress on Copper Cask: ${result.peakStressMPa} MPa (Limit: ${scenario.tectonicLimitMPa} MPa) · ${scenario.engineeringTip}`;
      this.btnResultNext.classList.toggle('hidden', !hasNextSite);
      this.btnResultNext.textContent = hasNextSite ? 'Next Geological Site' : 'All Sites Certified!';
    } else {
      this.resultEyebrow.textContent = `BREACH AT YEAR ${(result.failedAtYear ?? 0).toLocaleString()}`;
      this.resultEyebrow.style.color = '#f87171';
      this.resultTitle.textContent = 'Containment Test Failed';
      this.resultBody.textContent = result.failureReason ?? 'A barrier failed during the 100,000-year geological stress test.';
      this.resultDiagnostic.textContent = `Engineering Hint: ${scenario.engineeringTip}`;
      this.btnResultNext.classList.add('hidden');
    }
    this.resultModal.classList.remove('hidden');
  }
}
