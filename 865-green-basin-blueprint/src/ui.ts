import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { BlueprintAudio } from './audio';
import { GLOSSARY, SCENARIOS, TUTORIAL_STEPS } from './data';
import { BlueprintSimulation } from './simulation';
import {
  ActiveCrisis,
  AuditReport,
  ConceptId,
  SaveRecord,
  ScenarioId,
} from './types';

const DEFAULT_SAVE: SaveRecord = {
  bestScore: 0,
  bestByScenario: {},
  tutorialCompleted: false,
  autoExplain: true,
};

export class BlueprintUI {
  private sim: BlueprintSimulation;
  private audio: BlueprintAudio;
  private selectedScenario: ScenarioId = 'qattara';
  private saveData: SaveRecord = { ...DEFAULT_SAVE };

  private tutorialIndex = 0;
  private activeCrisisModalUid: number | null = null;
  private pausedByModal = false;

  // DOM refs
  private uiRoot = document.getElementById('ui-root')!;
  private titleOverlay = document.getElementById('title-overlay')!;
  private scenarioGrid = document.getElementById('scenario-grid')!;
  private titleBestBadge = document.getElementById('title-best-badge')!;
  private chkTutorial = document.getElementById('chk-tutorial') as HTMLInputElement;

  private hudScenarioName = document.getElementById('hud-scenario-name')!;
  private hudYearText = document.getElementById('hud-year-text')!;
  private hudBasinFill = document.getElementById('hud-basin-fill')!;
  private hudYearBar = document.getElementById('hud-year-bar')!;

  private valEnergy = document.getElementById('val-energy')!;
  private tgtEnergy = document.getElementById('tgt-energy')!;
  private barEnergy = document.getElementById('bar-energy')!;

  private valEco = document.getElementById('val-eco')!;
  private tgtEco = document.getElementById('tgt-eco')!;
  private barEco = document.getElementById('bar-eco')!;

  private valSalt = document.getElementById('val-salt')!;
  private tgtSalt = document.getElementById('tgt-salt')!;
  private barSalt = document.getElementById('bar-salt')!;

  private valCost = document.getElementById('val-cost')!;
  private tgtCost = document.getElementById('tgt-cost')!;
  private barCost = document.getElementById('bar-cost')!;

  private sliderIntake = document.getElementById('slider-intake') as HTMLInputElement;
  private sliderSolar = document.getElementById('slider-solar') as HTMLInputElement;
  private sliderDredgers = document.getElementById('slider-dredgers') as HTMLInputElement;
  private sliderEco = document.getElementById('slider-eco') as HTMLInputElement;

  private lblIntake = document.getElementById('lbl-intake')!;
  private lblSolar = document.getElementById('lbl-solar')!;
  private lblDredgers = document.getElementById('lbl-dredgers')!;
  private lblEco = document.getElementById('lbl-eco')!;

  private btnPause = document.getElementById('btn-pause')!;
  private btnSpeed1 = document.getElementById('btn-speed-1')!;
  private btnSpeed2 = document.getElementById('btn-speed-2')!;
  private btnMute = document.getElementById('btn-mute')!;
  private deckToggleBtn = document.getElementById('deck-toggle-btn')!;
  private controlDeck = document.getElementById('control-deck')!;

  private statusHeadline = document.getElementById('status-headline')!;
  private statusTip = document.getElementById('status-tip')!;

  // Modals
  private tutorialModal = document.getElementById('tutorial-modal')!;
  private conceptModal = document.getElementById('concept-modal')!;
  private crisisModal = document.getElementById('crisis-modal')!;
  private glossaryModal = document.getElementById('glossary-modal')!;
  private reportModal = document.getElementById('report-modal')!;
  private chkAutoTips = document.getElementById('chk-auto-tips') as HTMLInputElement;

  private isTouchDevice = window.matchMedia?.('(pointer: coarse)').matches ?? false;

  constructor(sim: BlueprintSimulation, audio: BlueprintAudio) {
    this.sim = sim;
    this.audio = audio;

    this.renderScenarioCards();
    this.renderGlossaryItems();
    this.bindEvents();
    this.updateDeviceCopy();
    this.hydrateSave();
  }

  private async hydrateSave(): Promise<void> {
    const loaded = await loadState<SaveRecord>('green_basin_save_v1', DEFAULT_SAVE);
    this.saveData = {
      ...DEFAULT_SAVE,
      ...loaded,
      bestScore: Number.isFinite(loaded?.bestScore) ? loaded.bestScore : 0,
      bestByScenario: loaded?.bestByScenario && typeof loaded.bestByScenario === 'object' ? loaded.bestByScenario : {},
    };
    this.chkTutorial.checked = !this.saveData.tutorialCompleted;
    this.chkAutoTips.checked = this.saveData.autoExplain;
    this.updateBestBadge();

    registerAutoSave(() => ({ green_basin_save_v1: this.saveData }), {
      intervalMs: 15000,
      key: 'green_basin_save_v1',
    });
  }

  private updateBestBadge(): void {
    if (this.saveData.bestScore > 0) {
      this.titleBestBadge.textContent = `BEST AUDIT: ${this.saveData.bestScore}/100`;
    } else {
      this.titleBestBadge.textContent = 'NEW FEASIBILITY AUDIT';
    }
  }

  private updateDeviceCopy(): void {
    if (this.isTouchDevice) {
      this.statusTip.textContent =
        'Tap salt crusts to dispatch a Dredger. Tap flashing red beacons to resolve crises.';
    }
  }

  private renderScenarioCards(): void {
    this.scenarioGrid.innerHTML = '';
    for (const id of Object.keys(SCENARIOS) as ScenarioId[]) {
      const sc = SCENARIOS[id];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `scenario-card ${id === this.selectedScenario ? 'selected' : ''}`;
      btn.dataset.scenario = id;
      btn.innerHTML = `
        <div class="scenario-title">
          <span>${sc.name}</span>
          <span class="scenario-tag">${sc.shortTag}</span>
        </div>
        <div class="scenario-desc">${sc.description}</div>
      `;
      btn.addEventListener('click', () => {
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.selectedScenario = id;
        this.renderScenarioCards();
      });
      this.scenarioGrid.appendChild(btn);
    }
  }

  private renderGlossaryItems(): void {
    const list = document.getElementById('glossary-list')!;
    list.innerHTML = '';
    for (const c of Object.values(GLOSSARY)) {
      const item = document.createElement('div');
      item.className = 'glossary-item';
      item.innerHTML = `
        <div class="glossary-term">${c.title}</div>
        <div class="glossary-def">${c.plainDefinition}</div>
        <div style="margin-top:5px; font-size:12.5px; color:#99f6e4;"><strong>Everyday Example:</strong> ${c.everydayAnalogy}</div>
      `;
      list.appendChild(item);
    }
  }

  private bindEvents(): void {
    // Title screen CTA
    document.getElementById('btn-start-audit')!.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.startAudit(this.selectedScenario, !this.chkTutorial.checked);
    });

    document.getElementById('btn-title-glossary')!.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.openGlossary();
    });

    // Metric boxes open their plain-language concept guide
    document.querySelectorAll<HTMLElement>('.metric-box[data-concept]').forEach((el) => {
      el.addEventListener('click', () => {
        this.audio.playClick();
        const cid = el.dataset.concept as ConceptId;
        if (cid && GLOSSARY[cid]) this.openConceptModal(cid, true);
      });
    });

    // Engineering parameter sliders
    this.sliderIntake.addEventListener('input', () => {
      const val = Number(this.sliderIntake.value);
      this.sim.setParam('intakeFlow', val);
      this.lblIntake.textContent = `${val}%`;
    });
    this.sliderSolar.addEventListener('input', () => {
      const val = Number(this.sliderSolar.value);
      this.sim.setParam('solarGrid', val);
      this.lblSolar.textContent = `${val}%`;
    });
    this.sliderDredgers.addEventListener('input', () => {
      const val = Number(this.sliderDredgers.value);
      this.sim.setParam('dredgerCount', val);
      this.lblDredgers.textContent = `${val} ${val === 1 ? 'Unit' : 'Units'}`;
      this.audio.playClick();
    });
    this.sliderEco.addEventListener('input', () => {
      const val = Number(this.sliderEco.value);
      this.sim.setParam('ecoBuffer', val);
      this.lblEco.textContent = `${val}%`;
    });

    // Speed & Pause buttons
    this.btnPause.addEventListener('click', () => {
      this.audio.playClick();
      this.sim.paused = !this.sim.paused;
      this.syncSpeedButtons();
    });
    this.btnSpeed1.addEventListener('click', () => {
      this.audio.playClick();
      this.sim.paused = false;
      this.sim.speed = 1;
      this.syncSpeedButtons();
    });
    this.btnSpeed2.addEventListener('click', () => {
      this.audio.playClick();
      this.sim.paused = false;
      this.sim.speed = 2;
      this.syncSpeedButtons();
    });

    // Glossary & Mute
    document.getElementById('btn-glossary')!.addEventListener('click', () => {
      this.audio.playClick();
      this.openGlossary();
    });
    document.getElementById('btn-glossary-close')!.addEventListener('click', () => {
      this.audio.playClick();
      this.closeGlossary();
    });
    document.getElementById('btn-glossary-done')!.addEventListener('click', () => {
      this.audio.playClick();
      this.closeGlossary();
    });

    this.btnMute.addEventListener('click', () => {
      const muted = this.audio.toggleMute();
      this.btnMute.textContent = muted ? 'MUTE' : 'SFX';
    });

    // Mobile landscape collapsible control deck
    this.deckToggleBtn.addEventListener('click', () => {
      this.audio.playClick();
      this.controlDeck.classList.toggle('mobile-collapsed');
    });

    // Tutorial wizard controls
    document.getElementById('btn-tut-skip')!.addEventListener('click', () => {
      this.audio.playClick();
      this.closeTutorial();
    });
    document.getElementById('btn-tut-prev')!.addEventListener('click', () => {
      this.audio.playClick();
      if (this.tutorialIndex > 0) {
        this.tutorialIndex--;
        this.renderTutorialStep();
      }
    });
    document.getElementById('btn-tut-next')!.addEventListener('click', () => {
      this.audio.playClick();
      if (this.tutorialIndex < TUTORIAL_STEPS.length - 1) {
        this.tutorialIndex++;
        this.renderTutorialStep();
      } else {
        this.closeTutorial();
      }
    });

    // Concept modal
    document.getElementById('btn-concept-ok')!.addEventListener('click', () => {
      this.audio.playClick();
      this.saveData.autoExplain = this.chkAutoTips.checked;
      void saveState('green_basin_save_v1', this.saveData);
      this.conceptModal.classList.add('hidden');
      this.resumeFromModal();
    });

    // Audit report actions
    document.getElementById('btn-report-replay')!.addEventListener('click', () => {
      this.audio.playClick();
      this.reportModal.classList.add('hidden');
      this.startAudit(this.selectedScenario, true);
    });
    document.getElementById('btn-report-menu')!.addEventListener('click', () => {
      this.audio.playClick();
      this.reportModal.classList.add('hidden');
      this.uiRoot.classList.add('hidden');
      this.titleOverlay.classList.remove('hidden');
      this.sim.screen = 'title';
      this.updateBestBadge();
    });
  }

  public startAudit(scenarioId: ScenarioId, skipTutorial: boolean): void {
    this.selectedScenario = scenarioId;
    this.sim.startScenario(scenarioId);
    this.titleOverlay.classList.add('hidden');
    this.reportModal.classList.add('hidden');
    this.crisisModal.classList.add('hidden');
    this.conceptModal.classList.add('hidden');
    this.uiRoot.classList.remove('hidden');

    // Sync target labels & sliders
    const sc = this.sim.scenario;
    this.hudScenarioName.textContent = sc.name.toUpperCase();
    this.tgtEnergy.textContent = `≥${sc.targets.minEnergyMW}`;
    this.tgtEco.textContent = `≥${sc.targets.minEcoHealth}%`;
    this.tgtSalt.textContent = `≥${sc.targets.minSaltControl}%`;
    this.tgtCost.textContent = `≤$${sc.targets.maxCostPerMWh}`;
    this.syncSlidersFromSim();
    this.syncSpeedButtons();
    this.refreshHud();

    if (!skipTutorial) {
      this.openTutorial();
    }
  }

  public syncSlidersFromSim(): void {
    const p = this.sim.params;
    this.sliderIntake.value = String(p.intakeFlow);
    this.lblIntake.textContent = `${p.intakeFlow}%`;
    this.sliderSolar.value = String(p.solarGrid);
    this.lblSolar.textContent = `${p.solarGrid}%`;
    this.sliderDredgers.value = String(p.dredgerCount);
    this.lblDredgers.textContent = `${p.dredgerCount} ${p.dredgerCount === 1 ? 'Unit' : 'Units'}`;
    this.sliderEco.value = String(p.ecoBuffer);
    this.lblEco.textContent = `${p.ecoBuffer}%`;
  }

  private syncSpeedButtons(): void {
    this.btnPause.classList.toggle('active-speed', this.sim.paused);
    this.btnPause.textContent = this.sim.paused ? '▶' : 'II';
    this.btnSpeed1.classList.toggle('active-speed', !this.sim.paused && this.sim.speed === 1);
    this.btnSpeed2.classList.toggle('active-speed', !this.sim.paused && this.sim.speed === 2);
  }

  private pauseForModal(): void {
    if (this.sim.screen === 'playing' && !this.sim.paused) {
      this.sim.paused = true;
      this.pausedByModal = true;
      this.syncSpeedButtons();
    }
  }

  private resumeFromModal(): void {
    if (this.pausedByModal && this.sim.screen === 'playing') {
      this.sim.paused = false;
      this.pausedByModal = false;
      this.syncSpeedButtons();
    }
  }

  public openTutorial(): void {
    this.tutorialIndex = 0;
    this.pauseForModal();
    this.renderTutorialStep();
    this.tutorialModal.classList.remove('hidden');
  }

  public closeTutorial(): void {
    this.tutorialModal.classList.add('hidden');
    this.saveData.tutorialCompleted = true;
    void saveState('green_basin_save_v1', this.saveData);
    this.resumeFromModal();
  }

  private renderTutorialStep(): void {
    const step = TUTORIAL_STEPS[this.tutorialIndex];
    document.getElementById('tut-step-label')!.textContent =
      `ENGINEERING BRIEFING // STEP ${this.tutorialIndex + 1} OF ${TUTORIAL_STEPS.length}`;
    document.getElementById('tut-title')!.textContent = step.title;
    document.getElementById('tut-body')!.textContent = step.body;
    document.getElementById('tut-tip')!.textContent = step.tip;

    const prevBtn = document.getElementById('btn-tut-prev')!;
    const nextBtn = document.getElementById('btn-tut-next')!;
    prevBtn.style.visibility = this.tutorialIndex === 0 ? 'hidden' : 'visible';
    nextBtn.textContent = this.tutorialIndex === TUTORIAL_STEPS.length - 1 ? 'BEGIN AUDIT' : 'NEXT';

    const dots = document.getElementById('tut-dots')!;
    dots.innerHTML = '';
    for (let i = 0; i < TUTORIAL_STEPS.length; i++) {
      const dot = document.createElement('div');
      dot.className = `step-dot ${i === this.tutorialIndex ? 'active' : ''}`;
      dots.appendChild(dot);
    }
  }

  public openConceptModal(id: ConceptId, manual = false): void {
    if (!manual && !this.saveData.autoExplain) return;
    if (!this.tutorialModal.classList.contains('hidden')) return;
    if (!this.crisisModal.classList.contains('hidden')) return;

    const c = GLOSSARY[id];
    if (!c) return;
    this.pauseForModal();
    document.getElementById('concept-tag')!.textContent = c.tag;
    document.getElementById('concept-title')!.textContent = c.title;
    document.getElementById('concept-body')!.textContent = c.plainDefinition;
    document.getElementById('concept-analogy')!.innerHTML =
      `<strong>Everyday Analogy:</strong> ${c.everydayAnalogy}`;
    this.chkAutoTips.checked = this.saveData.autoExplain;
    this.conceptModal.classList.remove('hidden');
  }

  public openCrisisModal(crisis: ActiveCrisis): void {
    this.activeCrisisModalUid = crisis.uid;
    this.pauseForModal();
    document.getElementById('crisis-zone-label')!.textContent = crisis.template.zoneLabel;
    document.getElementById('crisis-title')!.textContent = crisis.template.title;
    document.getElementById('crisis-desc')!.textContent = crisis.template.description;
    document.getElementById('crisis-context')!.innerHTML =
      `<strong>Real-World Engineering:</strong> ${crisis.template.realWorldContext}`;

    const choicesEl = document.getElementById('crisis-choices')!;
    choicesEl.innerHTML = '';
    crisis.template.choices.forEach((ch, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'crisis-choice-btn';
      btn.innerHTML = `
        <span class="choice-title">${ch.label}</span>
        <span class="choice-impact">${ch.impactText}</span>
      `;
      btn.addEventListener('click', () => {
        this.audio.playClick();
        this.chooseCrisisOption(idx);
      });
      choicesEl.appendChild(btn);
    });

    this.crisisModal.classList.remove('hidden');
  }

  public chooseCrisisOption(choiceIndex: number): void {
    if (this.activeCrisisModalUid === null) return;
    this.sim.resolveCrisis(this.activeCrisisModalUid, choiceIndex);
    this.activeCrisisModalUid = null;
    this.crisisModal.classList.add('hidden');
    this.syncSlidersFromSim();
    this.resumeFromModal();
  }

  private openGlossary(): void {
    this.pauseForModal();
    this.glossaryModal.classList.remove('hidden');
  }

  private closeGlossary(): void {
    this.glossaryModal.classList.add('hidden');
    this.resumeFromModal();
  }

  public setStatusToast(headline: string, detail: string): void {
    this.statusHeadline.textContent = headline;
    this.statusTip.textContent = detail;
  }

  public showAuditReport(report: AuditReport): void {
    this.audio.playComplete();
    this.crisisModal.classList.add('hidden');
    this.conceptModal.classList.add('hidden');

    // Persist best score
    if (report.score > this.saveData.bestScore) {
      this.saveData.bestScore = report.score;
    }
    const prevSc = this.saveData.bestByScenario[report.scenarioId] ?? 0;
    if (report.score > prevSc) {
      this.saveData.bestByScenario[report.scenarioId] = report.score;
    }
    void saveState('green_basin_save_v1', this.saveData);

    document.getElementById('report-scenario-tag')!.textContent = report.scenarioName.toUpperCase();
    const banner = document.getElementById('report-verdict-banner')!;
    banner.className = `verdict-banner ${report.verdictClass}`;
    document.getElementById('report-verdict-label')!.textContent = report.verdict;
    document.getElementById('report-score')!.textContent = `${report.score}/100`;
    document.getElementById('report-summary')!.textContent = report.summary;
    document.getElementById('report-takeaway')!.innerHTML =
      `<strong>Real-World Context:</strong> ${report.takeaway}`;

    const t = SCENARIOS[report.scenarioId].targets;
    const grid = document.getElementById('report-grid')!;
    grid.innerHTML = `
      <div class="report-metric">
        <div class="report-metric-top"><span>ENERGY OUTPUT</span><span class="${report.passedEnergy ? 'badge-pass' : 'badge-fail'}">${report.passedEnergy ? 'PASS' : 'BELOW'}</span></div>
        <div class="report-metric-val">${report.avgEnergyMW.toLocaleString()} MW <span style="font-size:11px;color:#7dd3fc;">(Target ≥${t.minEnergyMW})</span></div>
      </div>
      <div class="report-metric">
        <div class="report-metric-top"><span>ECO HEALTH</span><span class="${report.passedEco ? 'badge-pass' : 'badge-fail'}">${report.passedEco ? 'PASS' : 'BELOW'}</span></div>
        <div class="report-metric-val">${report.avgEcoHealth}% <span style="font-size:11px;color:#7dd3fc;">(Target ≥${t.minEcoHealth}%)</span></div>
      </div>
      <div class="report-metric">
        <div class="report-metric-top"><span>SALT CONTROL</span><span class="${report.passedSalt ? 'badge-pass' : 'badge-fail'}">${report.passedSalt ? 'PASS' : 'BELOW'}</span></div>
        <div class="report-metric-val">${report.avgSaltControl}% <span style="font-size:11px;color:#7dd3fc;">(Target ≥${t.minSaltControl}%)</span></div>
      </div>
      <div class="report-metric">
        <div class="report-metric-top"><span>COST / MWh</span><span class="${report.passedCost ? 'badge-pass' : 'badge-fail'}">${report.passedCost ? 'PASS' : 'OVER'}</span></div>
        <div class="report-metric-val">$${report.avgCostPerMWh}/MWh <span style="font-size:11px;color:#7dd3fc;">(Target ≤$${t.maxCostPerMWh})</span></div>
      </div>
    `;

    this.reportModal.classList.remove('hidden');
  }

  public refreshHud(): void {
    if (this.sim.screen !== 'playing') return;

    const m = this.sim.metrics;
    const t = this.sim.scenario.targets;

    this.hudYearText.textContent = `YR ${this.sim.auditYear.toFixed(1)} / 10`;
    this.hudBasinFill.textContent = `${Math.round(m.basinFill * 100)}% FULL`;
    this.hudYearBar.style.width = `${Math.min(100, (this.sim.auditYear / 10) * 100)}%`;

    // Energy
    const eMW = Math.round(m.energyMW);
    this.valEnergy.textContent = `${eMW.toLocaleString()} MW`;
    const ePct = Math.min(100, (eMW / (t.minEnergyMW * 1.25)) * 100);
    this.barEnergy.style.width = `${ePct}%`;
    this.barEnergy.style.backgroundColor = eMW >= t.minEnergyMW ? '#34d399' : eMW >= t.minEnergyMW * 0.8 ? '#fbbf24' : '#f87171';

    // Eco Health
    const eco = Math.round(m.ecoHealth);
    this.valEco.textContent = `${eco}%`;
    this.barEco.style.width = `${eco}%`;
    this.barEco.style.backgroundColor = eco >= t.minEcoHealth ? '#34d399' : eco >= 48 ? '#fbbf24' : '#f87171';

    // Salt Control
    const salt = Math.round(m.saltControl);
    this.valSalt.textContent = `${salt}%`;
    this.barSalt.style.width = `${salt}%`;
    this.barSalt.style.backgroundColor = salt >= t.minSaltControl ? '#38bdf8' : salt >= 48 ? '#fbbf24' : '#f87171';

    // Cost / MWh (lower is better)
    const cost = Math.round(m.costPerMWh);
    this.valCost.textContent = `$${cost}`;
    const costGoodPct = Math.max(8, Math.min(100, (1 - (cost - 25) / 100) * 100));
    this.barCost.style.width = `${costGoodPct}%`;
    this.barCost.style.backgroundColor = cost <= t.maxCostPerMWh ? '#34d399' : cost <= t.maxCostPerMWh + 15 ? '#fbbf24' : '#f87171';
  }
}
