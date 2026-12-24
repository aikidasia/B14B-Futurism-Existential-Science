import { BUILDABLES, CONCEPT_POPUPS, GLOSSARY_TERMS, TUTORIAL_STEPS } from '../config/climateData';
import type { LabAudio } from '../systems/audioManager';
import type { ClimateSimulation } from '../systems/simulation';
import type { BuildableId, ConceptPopup, SimStateSnapshot } from '../types';

interface CardRefs {
  root: HTMLDivElement;
  count: HTMLSpanElement;
  buildBtn: HTMLButtonElement;
  refundBtn: HTMLButtonElement;
  tag: HTMLDivElement;
}

export class HudController {
  private sim: ClimateSimulation;
  private audio: LabAudio;
  private cards = new Map<BuildableId, CardRefs>();

  // DOM Elements
  private titleOverlay = document.getElementById('title-overlay') as HTMLDivElement;
  private uiRoot = document.getElementById('ui-root') as HTMLDivElement;
  private bottomDeck = document.getElementById('bottom-deck') as HTMLDivElement;
  private statusBanner = document.getElementById('status-banner') as HTMLDivElement;

  private chipNetCo2 = document.getElementById('chip-netco2') as HTMLDivElement;
  private valNetCo2 = document.getElementById('val-netco2') as HTMLDivElement;
  private lblPhase = document.getElementById('lbl-phase') as HTMLSpanElement;

  private chipPower = document.getElementById('chip-power') as HTMLDivElement;
  private valPower = document.getElementById('val-power') as HTMLDivElement;
  private lblPowerStatus = document.getElementById('lbl-power-status') as HTMLSpanElement;
  private barPower = document.getElementById('bar-power') as HTMLDivElement;

  private valBudget = document.getElementById('val-budget') as HTMLDivElement;
  private barGrant = document.getElementById('bar-grant') as HTMLDivElement;

  private chipTrust = document.getElementById('chip-trust') as HTMLDivElement;
  private valTrust = document.getElementById('val-trust') as HTMLDivElement;
  private lblTrustStatus = document.getElementById('lbl-trust-status') as HTMLSpanElement;
  private barTrust = document.getElementById('bar-trust') as HTMLDivElement;

  private valYear = document.getElementById('val-year') as HTMLDivElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnVocab = document.getElementById('btn-vocab') as HTMLButtonElement;

  // Tutorial
  private tutCard = document.getElementById('tutorial-card') as HTMLDivElement;
  private tutStepBadge = document.getElementById('tut-step-badge') as HTMLSpanElement;
  private tutTitle = document.getElementById('tut-title') as HTMLHeadingElement;
  private tutBody = document.getElementById('tut-body') as HTMLParagraphElement;
  private tutHint = document.getElementById('tut-action-hint') as HTMLDivElement;
  private btnTutNext = document.getElementById('btn-tut-next') as HTMLButtonElement;
  private btnTutSkip = document.getElementById('btn-tut-skip') as HTMLButtonElement;

  // Concept Modal
  private conceptModal = document.getElementById('concept-modal') as HTMLDivElement;
  private conceptBox = document.getElementById('concept-box') as HTMLDivElement;
  private conceptKicker = document.getElementById('concept-kicker') as HTMLDivElement;
  private conceptTitle = document.getElementById('concept-title') as HTMLHeadingElement;
  private conceptBody = document.getElementById('concept-body') as HTMLParagraphElement;
  private conceptCallout = document.getElementById('concept-callout') as HTMLDivElement;
  private btnConceptOk = document.getElementById('btn-concept-ok') as HTMLButtonElement;

  // Glossary Modal
  private glossaryModal = document.getElementById('glossary-modal') as HTMLDivElement;
  private glossaryList = document.getElementById('glossary-list') as HTMLDivElement;
  private btnGlossaryClose = document.getElementById('btn-glossary-close') as HTMLButtonElement;

  // End Modal
  private endModal = document.getElementById('end-modal') as HTMLDivElement;
  private endBox = document.getElementById('end-box') as HTMLDivElement;
  private endKicker = document.getElementById('end-kicker') as HTMLDivElement;
  private endTitle = document.getElementById('end-title') as HTMLHeadingElement;
  private endSummary = document.getElementById('end-summary') as HTMLParagraphElement;
  private endStats = document.getElementById('end-stats') as HTMLDivElement;
  private endTakeaway = document.getElementById('end-takeaway') as HTMLDivElement;
  private btnPlayAgain = document.getElementById('btn-play-again') as HTMLButtonElement;

  constructor(sim: ClimateSimulation, audio: LabAudio) {
    this.sim = sim;
    this.audio = audio;

    this.buildDeckCards();
    this.populateGlossary();
    this.bindEvents();
    this.updateMuteLabel();
  }

  private buildDeckCards(): void {
    this.bottomDeck.innerHTML = '';
    for (const cfg of BUILDABLES) {
      const card = document.createElement('div');
      card.className = 'method-card';
      card.dataset.id = cfg.id;

      const costText = cfg.id === 'turbine' ? 'Supply: +10 MW' : `$${cfg.costPerTon}/ton CO2`;
      const energyText = cfg.id === 'turbine' ? '0 CO2 (Clean)' : `${cfg.energyMW} MW`;

      card.innerHTML = `
        <div class="method-head">
          <div class="method-name">${cfg.name}</div>
          <span class="method-count">0/${cfg.maxUnits}</span>
        </div>
        <div class="method-tag">${cfg.tagline}</div>
        <div class="thermo-bars">
          <div class="thermo-row">
            <div class="thermo-meta"><span>${cfg.id === 'turbine' ? 'Output' : 'Cost/ton'}</span><span>${costText}</span></div>
            <div class="thermo-track"><div class="thermo-fill" style="width:${cfg.costBarPct}%;background:${cfg.barColor};"></div></div>
          </div>
          <div class="thermo-row">
            <div class="thermo-meta"><span>${cfg.id === 'turbine' ? 'Emissions' : 'Energy'}</span><span>${energyText}</span></div>
            <div class="thermo-track"><div class="thermo-fill" style="width:${cfg.energyBarPct}%;background:${cfg.id === 'dac' ? '#f43f5e' : '#38bdf8'};"></div></div>
          </div>
        </div>
        <div class="method-controls">
          <button class="build-btn" type="button">Build $${cfg.buildCost}M</button>
          <button class="refund-btn" type="button" title="Decommission (50% refund)">-</button>
        </div>
      `;

      const countEl = card.querySelector('.method-count') as HTMLSpanElement;
      const tagEl = card.querySelector('.method-tag') as HTMLDivElement;
      const buildBtn = card.querySelector('.build-btn') as HTMLButtonElement;
      const refundBtn = card.querySelector('.refund-btn') as HTMLButtonElement;

      buildBtn.addEventListener('click', () => {
        this.audio.unlockAndStartBgm();
        this.sim.build(cfg.id);
      });

      refundBtn.addEventListener('click', () => {
        this.audio.unlockAndStartBgm();
        this.sim.refund(cfg.id);
      });

      this.bottomDeck.appendChild(card);
      this.cards.set(cfg.id, {
        root: card,
        count: countEl,
        buildBtn,
        refundBtn,
        tag: tagEl,
      });
    }
  }

  private populateGlossary(): void {
    this.glossaryList.innerHTML = '';
    for (const item of GLOSSARY_TERMS) {
      const div = document.createElement('div');
      div.className = 'glossary-item';
      div.innerHTML = `<div class="glossary-term">${item.term}</div><div class="glossary-def">${item.definition}</div>`;
      this.glossaryList.appendChild(div);
    }
  }

  private bindEvents(): void {
    const startBtn = document.getElementById('btn-start-game') as HTMLButtonElement;
    const quickStartBtn = document.getElementById('btn-quick-start') as HTMLButtonElement;

    startBtn.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playPopup();
      this.startRun(false);
    });

    quickStartBtn.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playBuild(false);
      this.startRun(true);
    });

    this.btnTutNext.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playPopup();
      this.sim.advanceTutorial();
    });

    this.btnTutSkip.addEventListener('click', () => {
      this.sim.skipTutorial();
    });

    this.btnConceptOk.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.sim.dismissPopup();
    });

    this.btnVocab.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playPopup();
      this.sim.setPaused(true);
      this.glossaryModal.classList.remove('hidden');
    });

    this.btnGlossaryClose.addEventListener('click', () => {
      this.glossaryModal.classList.add('hidden');
      this.sim.setPaused(false);
    });

    this.btnMute.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.toggleMute();
      this.updateMuteLabel();
    });

    this.btnPlayAgain.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playBuild(false);
      this.endModal.classList.add('hidden');
      this.startRun(true);
    });

    // Keyboard shortcuts: Enter/Space on title starts game; Esc closes glossary/popup
    window.addEventListener('keydown', (e) => {
      if (this.sim.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.audio.unlockAndStartBgm();
        this.startRun(false);
      } else if (e.key === 'Escape') {
        if (!this.glossaryModal.classList.contains('hidden')) {
          this.glossaryModal.classList.add('hidden');
          this.sim.setPaused(false);
        } else if (this.sim.getSnapshot().activePopupId) {
          this.sim.dismissPopup();
        }
      }
    });

    // Simulation Listeners
    this.sim.on('stateChanged', (snap) => this.render(snap));
    this.sim.on('built', (id) => this.audio.playBuild(id === 'dac' || id === 'turbine'));
    this.sim.on('refunded', () => this.audio.playRefund());
    this.sim.on('shortCircuit', () => this.audio.playShortCircuit());
    this.sim.on('permitFreeze', () => this.audio.playPermitFreeze());
    this.sim.on('netZeroReached', () => this.audio.playBalance());
    this.sim.on('popup', (popup) => {
      this.audio.playPopup();
      this.showConceptPopup(popup);
    });
    this.sim.on('ended', (won, snap) => {
      if (won) this.audio.playVictory();
      else this.audio.playPermitFreeze();
      this.showEndModal(won, snap);
    });
  }

  public startRun(skipTutorial: boolean): void {
    this.titleOverlay.classList.add('hidden');
    this.endModal.classList.add('hidden');
    this.glossaryModal.classList.add('hidden');
    this.conceptModal.classList.add('hidden');
    this.uiRoot.classList.remove('hidden');
    this.sim.startNewGame(skipTutorial);
  }

  private updateMuteLabel(): void {
    this.btnMute.textContent = this.audio.isMuted() ? 'Sound: Off' : 'Sound: On';
  }

  private showConceptPopup(popup: ConceptPopup): void {
    this.conceptBox.className = 'modal-box';
    if (popup.tone === 'warn') this.conceptBox.classList.add('modal-warn');
    if (popup.tone === 'danger') this.conceptBox.classList.add('modal-danger');
    if (popup.tone === 'good') this.conceptBox.classList.add('modal-good');

    this.conceptKicker.textContent = popup.kicker;
    this.conceptTitle.textContent = popup.title;
    this.conceptBody.textContent = popup.body;
    this.conceptCallout.textContent = popup.callout;
    this.conceptModal.classList.remove('hidden');
  }

  private showEndModal(won: boolean, snap: SimStateSnapshot): void {
    this.endBox.className = won ? 'modal-box modal-good' : 'modal-box modal-warn';
    this.endKicker.textContent = won ? 'Climate Goal Achieved!' : '2050 Climate Deadline Reached';
    this.endTitle.textContent = won ? 'Net Zero Balanced!' : 'Keep Refining Your Strategy';
    this.endSummary.textContent = won
      ? `Outstanding work, Engineer! You balanced the carbon fulcrum in Year ${snap.year} with clean renewable power and kept residual emissions under control.`
      : `Year 2050 arrived with ${snap.netCO2} Mt CO2/yr remaining. Try prioritizing low-cost Emissions Prevention and Smokestack Scrubbers before turning on energy-heavy Direct Air Capture.`;

    const costLabel = snap.avgCostPerTon > 0 ? `$${snap.avgCostPerTon}/t` : '--';
    this.endStats.innerHTML = `
      <div class="report-stat"><div class="report-stat-label">Final Score</div><div class="report-stat-val">${snap.score}</div></div>
      <div class="report-stat"><div class="report-stat-label">Avg Cost / Ton</div><div class="report-stat-val">${costLabel}</div></div>
      <div class="report-stat"><div class="report-stat-label">Community Trust</div><div class="report-stat-val">${snap.communityTrust}%</div></div>
      <div class="report-stat"><div class="report-stat-label">Grid Overloads</div><div class="report-stat-val">${snap.shortCircuitCount}</div></div>
    `;

    this.endTakeaway.textContent =
      'Key Takeaway: Pulling 420 ppm (0.04%) CO2 from thin air takes ~20x more energy than preventing emissions at the source—making Direct Air Capture a vital cleanup tool for the final 5-10% residual emissions, never an excuse to keep burning fossil fuels.';

    this.endModal.classList.remove('hidden');
  }

  private render(snap: SimStateSnapshot): void {
    // Title vs Gameplay visibility
    if (snap.screen === 'title') {
      this.titleOverlay.classList.remove('hidden');
      this.uiRoot.classList.add('hidden');
      return;
    }

    this.titleOverlay.classList.add('hidden');
    this.uiRoot.classList.remove('hidden');

    // Sync Concept Modal visibility
    if (snap.activePopupId && CONCEPT_POPUPS[snap.activePopupId]) {
      if (this.conceptModal.classList.contains('hidden')) {
        this.showConceptPopup(CONCEPT_POPUPS[snap.activePopupId]);
      }
    } else {
      this.conceptModal.classList.add('hidden');
    }

    // Net CO2 Chip
    const netPrefix = snap.netCO2 > 0 ? '+' : '';
    this.valNetCo2.textContent = `${netPrefix}${snap.netCO2} Mt`;
    this.chipNetCo2.className = 'stat-chip';
    if (snap.netCO2 <= 0 && snap.shortCircuitTimer <= 0) {
      this.chipNetCo2.classList.add('good');
      this.lblPhase.textContent = 'Net Zero!';
    } else if (snap.totalEmissions <= snap.residualFloor + 1 && snap.shortCircuitTimer <= 0) {
      this.chipNetCo2.classList.add('warn');
      this.lblPhase.textContent = 'Last 10%';
    } else {
      this.lblPhase.textContent = 'Bulk Cut';
    }

    // Clean Power Chip
    this.valPower.textContent = `${snap.powerDemandMW} / ${snap.cleanSupplyMW} MW`;
    const powerRatio = snap.cleanSupplyMW > 0 ? Math.min(100, (snap.powerDemandMW / snap.cleanSupplyMW) * 100) : 100;
    this.barPower.style.width = `${powerRatio}%`;
    this.chipPower.className = 'stat-chip';
    if (snap.shortCircuitTimer > 0) {
      this.chipPower.classList.add('danger');
      this.lblPowerStatus.textContent = `SHORT ${snap.shortCircuitTimer.toFixed(0)}s`;
      this.barPower.style.background = '#f43f5e';
    } else if (powerRatio > 85) {
      this.chipPower.classList.add('warn');
      this.lblPowerStatus.textContent = 'Tight';
      this.barPower.style.background = '#f59e0b';
    } else {
      this.lblPowerStatus.textContent = 'Clean';
      this.barPower.style.background = '#2dd4bf';
    }

    // Budget Chip
    this.valBudget.textContent = `$${snap.budget}M`;
    this.barGrant.style.width = `${Math.round(snap.grantProgress * 100)}%`;

    // Community Trust Chip
    this.valTrust.textContent = `${snap.communityTrust}%`;
    this.barTrust.style.width = `${snap.communityTrust}%`;
    this.chipTrust.className = 'stat-chip';
    if (snap.permitFreezeTimer > 0) {
      this.chipTrust.classList.add('warn');
      this.lblTrustStatus.textContent = `FREEZE ${snap.permitFreezeTimer.toFixed(0)}s`;
      this.barTrust.style.background = '#f59e0b';
    } else if (snap.communityTrust < 45) {
      this.chipTrust.classList.add('danger');
      this.lblTrustStatus.textContent = 'Low';
      this.barTrust.style.background = '#f43f5e';
    } else {
      this.lblTrustStatus.textContent = 'High';
      this.barTrust.style.background = '#22c55e';
    }

    // Year Chip
    this.valYear.textContent = `Year ${snap.year}`;

    // Status Banner
    if (snap.shortCircuitTimer > 0) {
      this.statusBanner.className = 'alert-danger';
      this.statusBanner.textContent = `GRID SHORT-CIRCUIT (${snap.shortCircuitTimer.toFixed(1)}s): Dirty Coal Backup +18 Mt CO2! Add Clean Power or pause DAC.`;
    } else if (snap.permitFreezeTimer > 0) {
      this.statusBanner.className = 'alert-warn';
      this.statusBanner.textContent = `PERMIT FREEZE (${snap.permitFreezeTimer.toFixed(1)}s): Low Trust pauses new Clean Energy Fans. Build Prevention or Rock Weathering!`;
    } else if (snap.greenwashWarning) {
      this.statusBanner.className = 'alert-warn';
      this.statusBanner.textContent = `TRUST DROPPING: DAC is running while bulk emissions remain high! Cut source emissions first.`;
    } else if (snap.netCO2 <= 0) {
      const rem = Math.max(0, 5 - snap.netZeroHoldSeconds).toFixed(1);
      this.statusBanner.className = 'alert-good';
      this.statusBanner.textContent = `NET ZERO BALANCED! Stabilizing atmospheric cleanup... (${rem}s)`;
    } else {
      this.statusBanner.className = 'hidden';
    }

    // Update Engineering Deck Cards
    const activeStep = snap.tutorialActive ? TUTORIAL_STEPS[snap.tutorialStep] : undefined;
    for (const cfg of BUILDABLES) {
      const refs = this.cards.get(cfg.id);
      if (!refs) continue;

      const count = snap.counts[cfg.id];
      refs.count.textContent = `${count}/${cfg.maxUnits}`;

      const check = this.sim.canBuild(cfg.id);
      refs.buildBtn.disabled = !check.ok;
      refs.refundBtn.disabled = count <= 0;

      if (cfg.id === 'weathering' && !snap.weatheringUnlocked) {
        refs.root.classList.add('locked');
        refs.buildBtn.textContent = 'Locked (2 Cuts)';
      } else {
        refs.root.classList.remove('locked');
        if (!check.ok && check.reason) {
          refs.buildBtn.textContent = check.reason;
        } else {
          refs.buildBtn.textContent = `Build $${cfg.buildCost}M`;
        }
      }

      if (activeStep?.highlightCard === cfg.id) {
        refs.root.classList.add('tutorial-highlight');
      } else {
        refs.root.classList.remove('tutorial-highlight');
      }
    }

    // Tutorial Wizard Card
    if (snap.tutorialActive && !snap.activePopupId && snap.screen === 'playing') {
      const step = TUTORIAL_STEPS[snap.tutorialStep];
      this.tutStepBadge.textContent = `Step ${snap.tutorialStep + 1} of ${TUTORIAL_STEPS.length}`;
      this.tutTitle.textContent = step.title;
      this.tutBody.textContent = step.body;

      if (step.actionHint) {
        this.tutHint.textContent = step.actionHint;
        this.tutHint.classList.remove('hidden');
      } else {
        this.tutHint.classList.add('hidden');
      }

      this.btnTutNext.textContent =
        snap.tutorialStep === TUTORIAL_STEPS.length - 1
          ? 'Start Engineering!'
          : step.waitForBuild
            ? 'Next Step'
            : 'Next';
      this.tutCard.classList.remove('hidden');
    } else {
      this.tutCard.classList.add('hidden');
    }
  }
}
