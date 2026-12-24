import { CONCEPTS, TANK_CONFIGS, TUTORIAL_STEPS } from './education';
import type { LabAudio } from './audio';
import {
  ALGAE_COST,
  AUTO_FEED_COST,
  CELLULOSE_COST,
  HEPA_COST,
  PARITY_TARGET,
  SOY_COST,
  SPARGER_COST,
  STERILIZE_COST,
  type LabSimulation,
} from './sim';
import type { ConceptDefinition } from './types';

function byId<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing DOM element #${id}`);
  return el as T;
}

export class LabUI {
  private readonly sim: LabSimulation;
  private readonly audio: LabAudio;
  private readonly onNewRun: () => void;
  private readonly onContinueSaved: () => void;

  private readonly titleOverlay = byId<HTMLDivElement>('title-overlay');
  private readonly btnStart = byId<HTMLButtonElement>('btn-start');
  private readonly btnContinue = byId<HTMLButtonElement>('btn-continue');
  private readonly uiRoot = byId<HTMLDivElement>('ui-root');

  // Top HUD
  private readonly hudFunds = byId<HTMLDivElement>('hud-funds');
  private readonly hudCost = byId<HTMLSpanElement>('hud-cost');
  private readonly hudParityFill = byId<HTMLDivElement>('hud-parity-fill');
  private readonly hudYield = byId<HTMLDivElement>('hud-yield');
  private readonly hudSterility = byId<HTMLDivElement>('hud-sterility');
  private readonly btnHepaGlobal = byId<HTMLButtonElement>('btn-hepa-global');
  private readonly btnGuide = byId<HTMLButtonElement>('btn-guide');
  private readonly btnMute = byId<HTMLButtonElement>('btn-mute');

  // Left stack
  private readonly alertBanner = byId<HTMLDivElement>('alert-banner');
  private readonly btnAlertHepa = byId<HTMLButtonElement>('btn-alert-hepa');
  private readonly tutorialBanner = byId<HTMLDivElement>('tutorial-banner');
  private readonly tutStepLabel = byId<HTMLSpanElement>('tut-step-label');
  private readonly tutTitle = byId<HTMLHeadingElement>('tut-title');
  private readonly tutBody = byId<HTMLParagraphElement>('tut-body');
  private readonly btnTutSkip = byId<HTMLButtonElement>('btn-tut-skip');
  private readonly tankTabs = byId<HTMLDivElement>('tank-tabs');

  // Right Inspector
  private readonly inspName = byId<HTMLHeadingElement>('insp-name');
  private readonly inspStatus = byId<HTMLDivElement>('insp-status');
  private readonly inspYieldEst = byId<HTMLSpanElement>('insp-yield-est');
  private readonly inspActiveBody = byId<HTMLDivElement>('insp-active-body');
  private readonly inspLockedBody = byId<HTMLDivElement>('insp-locked-body');
  private readonly inspLockedDesc = byId<HTMLParagraphElement>('insp-locked-desc');
  private readonly btnUnlockTank = byId<HTMLButtonElement>('btn-unlock-tank');
  private readonly costUnlockTank = byId<HTMLSpanElement>('cost-unlock-tank');

  private readonly valBiomass = byId<HTMLSpanElement>('val-biomass');
  private readonly barBiomass = byId<HTMLDivElement>('bar-biomass');
  private readonly valBroth = byId<HTMLSpanElement>('val-broth');
  private readonly barBroth = byId<HTMLDivElement>('bar-broth');
  private readonly valOxygen = byId<HTMLSpanElement>('val-oxygen');
  private readonly barOxygen = byId<HTMLDivElement>('bar-oxygen');
  private readonly valSterility = byId<HTMLSpanElement>('val-sterility');
  private readonly barSterility = byId<HTMLDivElement>('bar-sterility');

  private readonly btnHarvest = byId<HTMLButtonElement>('btn-harvest');
  private readonly harvestSub = byId<HTMLSpanElement>('harvest-sub');
  private readonly btnRefillBroth = byId<HTMLButtonElement>('btn-refill-broth');
  private readonly costBroth = byId<HTMLSpanElement>('cost-broth');
  private readonly btnAutoFeed = byId<HTMLButtonElement>('btn-auto-feed');
  private readonly costAutofeed = byId<HTMLSpanElement>('cost-autofeed');
  private readonly gfRateLabel = byId<HTMLSpanElement>('gf-rate-label');
  private readonly gfEco = byId<HTMLButtonElement>('gf-eco');
  private readonly gfBalanced = byId<HTMLButtonElement>('gf-balanced');
  private readonly gfTurbo = byId<HTMLButtonElement>('gf-turbo');

  private readonly o2ModeLabel = byId<HTMLSpanElement>('o2-mode-label');
  private readonly btnSparger = byId<HTMLButtonElement>('btn-sparger');
  private readonly btnAlgae = byId<HTMLButtonElement>('btn-algae');
  private readonly costAlgae = byId<HTMLSpanElement>('cost-algae');

  private readonly scafLabel = byId<HTMLSpanElement>('scaf-label');
  private readonly btnScafSoy = byId<HTMLButtonElement>('btn-scaf-soy');
  private readonly btnScafCellulose = byId<HTMLButtonElement>('btn-scaf-cellulose');
  private readonly btnSterilize = byId<HTMLButtonElement>('btn-sterilize');

  // Modals
  private readonly conceptModal = byId<HTMLDivElement>('concept-modal');
  private readonly conceptTag = byId<HTMLDivElement>('concept-tag');
  private readonly conceptTitle = byId<HTMLHeadingElement>('concept-title');
  private readonly conceptPlain = byId<HTMLParagraphElement>('concept-plain');
  private readonly conceptReal = byId<HTMLParagraphElement>('concept-real');
  private readonly btnConceptOk = byId<HTMLButtonElement>('btn-concept-ok');

  private readonly guideModal = byId<HTMLDivElement>('guide-modal');
  private readonly guideList = byId<HTMLDivElement>('guide-list');
  private readonly btnGuideClose = byId<HTMLButtonElement>('btn-guide-close');

  private readonly endModal = byId<HTMLDivElement>('end-modal');
  private readonly endDesc = byId<HTMLParagraphElement>('end-desc');
  private readonly endCost = byId<HTMLSpanElement>('end-cost');
  private readonly endYield = byId<HTMLSpanElement>('end-yield');
  private readonly endBatches = byId<HTMLSpanElement>('end-batches');
  private readonly endMicrobes = byId<HTMLSpanElement>('end-microbes');
  private readonly btnEndContinue = byId<HTMLButtonElement>('btn-end-continue');
  private readonly btnEndRestart = byId<HTMLButtonElement>('btn-end-restart');

  private conceptQueue: ConceptDefinition[] = [];
  private activeConcept: ConceptDefinition | null = null;

  constructor(
    sim: LabSimulation,
    audio: LabAudio,
    callbacks: { onNewRun: () => void; onContinueSaved: () => void },
  ) {
    this.sim = sim;
    this.audio = audio;
    this.onNewRun = callbacks.onNewRun;
    this.onContinueSaved = callbacks.onContinueSaved;

    this.bindEvents();
    this.renderGuideGlossary();
  }

  setReady(hasSavedRun: boolean): void {
    this.btnStart.disabled = false;
    this.btnStart.textContent = hasSavedRun ? 'New Lab Run' : 'Start Lab';
    this.btnContinue.classList.toggle('hidden', !hasSavedRun);
  }

  showGameplay(): void {
    this.titleOverlay.classList.add('hidden');
    this.endModal.classList.add('hidden');
    this.uiRoot.classList.remove('hidden');
    this.render();
  }

  enqueueConcept(def: ConceptDefinition): void {
    if (this.activeConcept?.id === def.id) return;
    if (this.activeConcept) {
      this.conceptQueue.push(def);
      return;
    }
    this.showConcept(def);
  }

  private showConcept(def: ConceptDefinition): void {
    this.activeConcept = def;
    this.sim.paused = true;
    this.conceptTag.textContent = def.tag;
    this.conceptTitle.textContent = def.title;
    this.conceptPlain.textContent = def.plainExplanation;
    this.conceptReal.textContent = def.realWorldConnection;
    this.conceptModal.classList.remove('hidden');
  }

  showVictoryModal(): void {
    this.endDesc.textContent =
      'Amazing engineering! By scaling stainless-steel bioreactors, connecting photosynthetic algae oxygen, and mastering plant-based scaffolding, you brought cultured meat down to everyday supermarket price parity!';
    this.endCost.textContent = `$${this.sim.costPerKg.toFixed(2)}`;
    this.endYield.textContent = `${this.sim.totalYieldKg.toFixed(1)} kg`;
    this.endBatches.textContent = String(this.sim.batchesHarvested);
    this.endMicrobes.textContent = String(this.sim.microbesBlocked);
    this.endModal.classList.remove('hidden');
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.play('click');
      this.onNewRun();
    });

    this.btnContinue.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.play('click');
      this.onContinueSaved();
    });

    this.btnHepaGlobal.addEventListener('click', () => {
      if (this.sim.screen !== 'playing' || this.sim.paused) return;
      this.sim.triggerHepaCurtain();
    });

    this.btnAlertHepa.addEventListener('click', () => {
      if (this.sim.screen !== 'playing' || this.sim.paused) return;
      this.sim.triggerHepaCurtain();
    });

    this.btnMute.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      const muted = this.audio.toggleMute();
      this.btnMute.textContent = muted ? 'Sound: OFF' : 'Sound: ON';
    });

    this.btnGuide.addEventListener('click', () => {
      this.audio.play('click');
      this.sim.paused = true;
      this.guideModal.classList.remove('hidden');
    });

    this.btnGuideClose.addEventListener('click', () => {
      this.audio.play('click');
      this.guideModal.classList.add('hidden');
      if (!this.activeConcept && this.sim.screen === 'playing') {
        this.sim.paused = false;
      }
    });

    this.btnConceptOk.addEventListener('click', () => {
      this.audio.play('click');
      this.conceptModal.classList.add('hidden');
      this.activeConcept = null;
      const next = this.conceptQueue.shift();
      if (next) {
        this.showConcept(next);
      } else if (this.sim.screen === 'playing') {
        this.sim.paused = false;
      }
    });

    this.btnTutSkip.addEventListener('click', () => {
      this.sim.skipTutorial();
    });

    // Tank Controls
    this.btnHarvest.addEventListener('click', () => {
      this.sim.harvestTank(this.sim.selectedTankId);
    });

    this.btnRefillBroth.addEventListener('click', () => {
      this.sim.refillBroth(this.sim.selectedTankId);
    });

    this.btnAutoFeed.addEventListener('click', () => {
      this.sim.installAutoFeed(this.sim.selectedTankId);
    });

    this.gfEco.addEventListener('click', () => this.sim.setGrowthFactor(this.sim.selectedTankId, 'eco'));
    this.gfBalanced.addEventListener('click', () => this.sim.setGrowthFactor(this.sim.selectedTankId, 'balanced'));
    this.gfTurbo.addEventListener('click', () => this.sim.setGrowthFactor(this.sim.selectedTankId, 'turbo'));

    this.btnSparger.addEventListener('click', () => {
      this.sim.fireMicroSparger(this.sim.selectedTankId);
    });

    this.btnAlgae.addEventListener('click', () => {
      this.sim.installAlgae(this.sim.selectedTankId);
    });

    this.btnScafSoy.addEventListener('click', () => {
      this.sim.applyScaffold(this.sim.selectedTankId, 'soy');
    });

    this.btnScafCellulose.addEventListener('click', () => {
      this.sim.applyScaffold(this.sim.selectedTankId, 'cellulose');
    });

    this.btnSterilize.addEventListener('click', () => {
      this.sim.sterilizeTank(this.sim.selectedTankId);
    });

    this.btnUnlockTank.addEventListener('click', () => {
      this.sim.unlockTank(this.sim.selectedTankId);
    });

    this.btnEndContinue.addEventListener('click', () => {
      this.audio.play('click');
      this.endModal.classList.add('hidden');
      this.sim.endlessMode = true;
      this.sim.screen = 'playing';
      this.sim.paused = false;
      this.render();
    });

    this.btnEndRestart.addEventListener('click', () => {
      this.audio.play('click');
      this.endModal.classList.add('hidden');
      this.onNewRun();
    });

    // Keyboard shortcuts: Space = HEPA Air Curtain, 1-4 = Select Tank
    window.addEventListener('keydown', (e) => {
      if (this.sim.screen !== 'playing' || this.sim.paused) return;
      if (e.code === 'Space') {
        e.preventDefault();
        this.sim.triggerHepaCurtain();
      } else if (e.key >= '1' && e.key <= '4') {
        this.sim.selectTank(Number(e.key) - 1);
      }
    });
  }

  private renderGuideGlossary(): void {
    this.guideList.innerHTML = '';
    for (const def of Object.values(CONCEPTS)) {
      const item = document.createElement('div');
      item.className = 'guide-item';
      item.innerHTML = `<h3>${def.title}</h3><p>${def.plainExplanation}</p>`;
      this.guideList.appendChild(item);
    }
  }

  render(): void {
    // Top Telemetry
    this.hudFunds.textContent = `$${Math.floor(this.sim.funds).toLocaleString()}`;
    this.hudCost.textContent = `$${this.sim.costPerKg.toFixed(2)}`;
    const pct = Math.max(0, Math.min(100, ((120 - this.sim.costPerKg) / (120 - PARITY_TARGET)) * 100));
    this.hudParityFill.style.width = `${pct.toFixed(1)}%`;
    this.hudYield.textContent = `${this.sim.totalYieldKg.toFixed(1)} kg`;

    const avgSter = this.sim.getAvgSterility();
    this.hudSterility.textContent = `${avgSter}%`;
    this.hudSterility.className = `hud-value ${avgSter < 75 ? 'coral' : avgSter < 92 ? 'amber' : 'cyan'}`;

    this.btnMute.textContent = this.audio.isMuted() ? 'Sound: OFF' : 'Sound: ON';

    // Contamination Alert Banner
    const hasMicrobes = this.sim.microbes.length > 0;
    this.alertBanner.classList.toggle('hidden', !hasMicrobes);
    this.btnHepaGlobal.classList.toggle('danger', hasMicrobes);
    this.btnHepaGlobal.textContent = hasMicrobes ? `HEPA! ($${HEPA_COST})` : `HEPA ($${HEPA_COST})`;

    // Tutorial Banner
    if (!this.sim.tutorialDone && this.sim.tutorialIndex < TUTORIAL_STEPS.length) {
      const step = TUTORIAL_STEPS[this.sim.tutorialIndex];
      this.tutStepLabel.textContent = `Tutorial · Step ${this.sim.tutorialIndex + 1} of ${TUTORIAL_STEPS.length}`;
      this.tutTitle.textContent = step.title;
      this.tutBody.textContent = step.body;
      this.tutorialBanner.classList.remove('hidden');
    } else {
      this.tutorialBanner.classList.add('hidden');
    }

    // Tank Selector Tabs
    this.tankTabs.innerHTML = '';
    for (const cfg of TANK_CONFIGS) {
      const tank = this.sim.tanks[cfg.id];
      const btn = document.createElement('button');
      btn.className = `tank-tab ${this.sim.selectedTankId === cfg.id ? 'selected' : ''} ${tank.unlocked ? '' : 'locked'}`;
      const dotClass = !tank.unlocked
        ? 'locked'
        : tank.biomass >= 99.5
          ? 'ready'
          : tank.contaminated || tank.broth < 25 || tank.oxygen < 25
            ? 'warn'
            : '';
      btn.innerHTML = `<span class="tab-dot ${dotClass}"></span>Bay ${cfg.id + 1} (${cfg.volumeLiters}L)`;
      btn.addEventListener('click', () => this.sim.selectTank(cfg.id));
      this.tankTabs.appendChild(btn);
    }

    // Right Inspector Panel
    const cfg = TANK_CONFIGS[this.sim.selectedTankId];
    const tank = this.sim.tanks[this.sim.selectedTankId];
    this.inspName.textContent = cfg.name;

    if (!tank.unlocked) {
      this.inspStatus.textContent = 'Locked Bioreactor Bay';
      this.inspYieldEst.textContent = `${cfg.baseYieldKg} kg/batch`;
      this.inspActiveBody.classList.add('hidden');
      this.inspLockedBody.classList.remove('hidden');
      this.inspLockedDesc.textContent = cfg.description;
      this.costUnlockTank.textContent = `$${cfg.unlockCost.toLocaleString()}`;
      this.btnUnlockTank.disabled = this.sim.funds < cfg.unlockCost;
      return;
    }

    this.inspActiveBody.classList.remove('hidden');
    this.inspLockedBody.classList.add('hidden');

    const est = this.sim.getEstimatedHarvest(tank.id);
    this.inspYieldEst.textContent = `+${est.yieldKg} kg`;
    const ready = tank.biomass >= 99.5;
    this.inspStatus.textContent = ready
      ? 'Ready to Harvest!'
      : tank.contaminated
        ? 'Contamination Alert!'
        : 'Culturing Muscle Cells';
    this.inspStatus.style.color = ready ? '#ffe45e' : tank.contaminated ? '#ff5c77' : '#38e0f0';

    // Gauges
    this.valBiomass.textContent = `${Math.floor(tank.biomass)}%`;
    this.barBiomass.style.width = `${tank.biomass.toFixed(1)}%`;

    this.valBroth.textContent = `${Math.floor(tank.broth)}%`;
    this.barBroth.style.width = `${tank.broth.toFixed(1)}%`;
    this.barBroth.className = `gauge-fill ${tank.broth < 25 ? 'fill-warn' : 'fill-broth'}`;

    this.valOxygen.textContent = `${Math.floor(tank.oxygen)}%`;
    this.barOxygen.style.width = `${tank.oxygen.toFixed(1)}%`;
    this.barOxygen.className = `gauge-fill ${tank.oxygen < 25 ? 'fill-warn' : 'fill-oxygen'}`;

    this.valSterility.textContent = `${Math.floor(tank.sterility)}%`;
    this.barSterility.style.width = `${tank.sterility.toFixed(1)}%`;
    this.barSterility.className = `gauge-fill ${tank.sterility < 75 ? 'fill-warn' : 'fill-sterility'}`;

    // Harvest Button
    this.btnHarvest.classList.toggle('hidden', !ready);
    this.harvestSub.textContent = `+$${est.payout.toLocaleString()} · ${est.yieldKg} kg`;

    // Broth & Growth Factors
    this.costBroth.textContent = `$${cfg.brothRefillCost}`;
    this.btnRefillBroth.disabled = tank.broth >= 99 || this.sim.funds < cfg.brothRefillCost;

    this.btnAutoFeed.classList.toggle('active', tank.autoFeed);
    this.btnAutoFeed.disabled = tank.autoFeed || this.sim.funds < AUTO_FEED_COST;
    this.costAutofeed.textContent = tank.autoFeed ? 'ACTIVE' : `$${AUTO_FEED_COST}`;

    this.gfRateLabel.textContent =
      tank.growthFactor === 'turbo' ? '1.5× Fast' : tank.growthFactor === 'eco' ? '0.6× Eco' : '1.0× Balanced';
    this.gfEco.classList.toggle('active', tank.growthFactor === 'eco');
    this.gfBalanced.classList.toggle('active', tank.growthFactor === 'balanced');
    this.gfTurbo.classList.toggle('active', tank.growthFactor === 'turbo');

    // Oxygen Perfusion
    this.o2ModeLabel.textContent = tank.algaeConnected ? 'Algae Co-Culture' : 'Manual Sparger';
    this.btnSparger.disabled = tank.oxygen >= 99 || this.sim.funds < SPARGER_COST;
    this.btnAlgae.classList.toggle('active', tank.algaeConnected);
    this.btnAlgae.disabled = tank.algaeConnected || this.sim.funds < ALGAE_COST;
    this.costAlgae.textContent = tank.algaeConnected ? 'LINKED' : `$${ALGAE_COST}`;

    // Scaffolding
    this.scafLabel.textContent =
      tank.scaffold === 'cellulose'
        ? 'Cellulose Mesh'
        : tank.scaffold === 'soy'
          ? 'Soy Matrix'
          : 'None (Soup)';
    this.btnScafSoy.classList.toggle('active', tank.scaffold === 'soy');
    this.btnScafSoy.disabled = tank.scaffold === 'soy' || this.sim.funds < SOY_COST;
    this.btnScafCellulose.classList.toggle('active', tank.scaffold === 'cellulose');
    this.btnScafCellulose.disabled = tank.scaffold === 'cellulose' || this.sim.funds < CELLULOSE_COST;

    // Sterilization button if sterility dipped
    this.btnSterilize.classList.toggle('hidden', tank.sterility >= 95);
    this.btnSterilize.disabled = tank.sterility >= 99;
    this.btnSterilize.querySelector('.btn-cost')!.textContent =
      this.sim.funds >= STERILIZE_COST ? `$${STERILIZE_COST} (Restore 100%)` : 'Emergency Free';
  }
}
