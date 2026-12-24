import EventEmitter from 'eventemitter3';
import { CONCEPT_CARDS, DISTRICT_GOALS, TOOL_CONFIG, TUTORIAL_STEPS } from './education';
import type { CityMetrics, ConceptId, GridlockEvent, MilestoneDef, OverlayMode, ToolId } from './types';

export interface HudEvents {
  start: () => void;
  restart: () => void;
  toolSelect: (tool: ToolId) => void;
  overlayCycle: () => void;
  muteToggle: () => void;
  tutorialNext: () => void;
  tutorialSkip: () => void;
  focusGridlock: () => void;
  modalState: (open: boolean) => void;
}

export class HudController extends EventEmitter<HudEvents> {
  private topHud: HTMLElement;
  private bottomBar: HTMLElement;
  private titleScreen: HTMLElement;
  private btnStart: HTMLButtonElement;
  private titleControlsHint: HTMLElement;

  private pillCarbon: HTMLElement;
  private valCarbon: HTMLElement;
  private valLivability: HTMLElement;
  private valWalkshed: HTMLElement;
  private valPop: HTMLElement;
  private valBudget: HTMLElement;
  private valIncome: HTMLElement;

  private btnOverlay: HTMLButtonElement;
  private btnGuide: HTMLButtonElement;
  private btnMute: HTMLButtonElement;

  private tutorialBanner: HTMLElement;
  private tutBadge: HTMLElement;
  private tutText: HTMLElement;
  private btnTutNext: HTMLButtonElement;
  private btnTutSkip: HTMLButtonElement;

  private gridlockBanner: HTMLElement;
  private gridlockText: HTMLElement;
  private btnFocusJam: HTMLButtonElement;

  private tileHint: HTMLElement;
  private toolButtons: HTMLButtonElement[];

  private conceptModal: HTMLElement;
  private conceptTag: HTMLElement;
  private conceptTitle: HTMLElement;
  private conceptBody: HTMLElement;
  private conceptRealWorld: HTMLElement;
  private btnConceptOk: HTMLButtonElement;

  private guideModal: HTMLElement;
  private guideList: HTMLElement;
  private btnGuideClose: HTMLButtonElement;

  private victoryModal: HTMLElement;
  private victorySummary: HTMLElement;
  private btnKeepPlaying: HTMLButtonElement;
  private btnRestartCity: HTMLButtonElement;

  private ecoShimmer: HTMLElement;
  private milestoneToast: HTMLElement;
  private toastTitle: HTMLElement;
  private toastBody: HTMLElement;

  private shimmerTimer: number | null = null;
  private toastTimer: number | null = null;
  private conceptQueue: ConceptId[] = [];
  private activeConcept: ConceptId | null = null;

  constructor() {
    super();

    this.topHud = document.getElementById('top-hud')!;
    this.bottomBar = document.getElementById('bottom-bar')!;
    this.titleScreen = document.getElementById('title-screen')!;
    this.btnStart = document.getElementById('btn-start') as HTMLButtonElement;
    this.titleControlsHint = document.getElementById('title-controls-hint')!;

    this.pillCarbon = document.getElementById('pill-carbon')!;
    this.valCarbon = document.getElementById('val-carbon')!;
    this.valLivability = document.getElementById('val-livability')!;
    this.valWalkshed = document.getElementById('val-walkshed')!;
    this.valPop = document.getElementById('val-pop')!;
    this.valBudget = document.getElementById('val-budget')!;
    this.valIncome = document.getElementById('val-income')!;

    this.btnOverlay = document.getElementById('btn-overlay') as HTMLButtonElement;
    this.btnGuide = document.getElementById('btn-guide') as HTMLButtonElement;
    this.btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

    this.tutorialBanner = document.getElementById('tutorial-banner')!;
    this.tutBadge = document.getElementById('tut-step-badge')!;
    this.tutText = document.getElementById('tut-text')!;
    this.btnTutNext = document.getElementById('btn-tut-next') as HTMLButtonElement;
    this.btnTutSkip = document.getElementById('btn-tut-skip') as HTMLButtonElement;

    this.gridlockBanner = document.getElementById('gridlock-banner')!;
    this.gridlockText = document.getElementById('gridlock-text')!;
    this.btnFocusJam = document.getElementById('btn-focus-jam') as HTMLButtonElement;

    this.tileHint = document.getElementById('tile-hint')!;
    this.toolButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('.tool-btn'));

    this.conceptModal = document.getElementById('concept-modal')!;
    this.conceptTag = document.getElementById('concept-tag')!;
    this.conceptTitle = document.getElementById('concept-title')!;
    this.conceptBody = document.getElementById('concept-body')!;
    this.conceptRealWorld = document.getElementById('concept-realworld')!;
    this.btnConceptOk = document.getElementById('btn-concept-ok') as HTMLButtonElement;

    this.guideModal = document.getElementById('guide-modal')!;
    this.guideList = document.getElementById('guide-list')!;
    this.btnGuideClose = document.getElementById('btn-guide-close') as HTMLButtonElement;

    this.victoryModal = document.getElementById('victory-modal')!;
    this.victorySummary = document.getElementById('victory-summary')!;
    this.btnKeepPlaying = document.getElementById('btn-keep-playing') as HTMLButtonElement;
    this.btnRestartCity = document.getElementById('btn-restart-city') as HTMLButtonElement;

    this.ecoShimmer = document.getElementById('eco-shimmer')!;
    this.milestoneToast = document.getElementById('milestone-toast')!;
    this.toastTitle = document.getElementById('toast-title')!;
    this.toastBody = document.getElementById('toast-body')!;

    this.populateFieldGuide();
    this.updateDeviceHints();
    this.bindEvents();
  }

  private updateDeviceHints(): void {
    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches;
    if (isCoarse) {
      this.titleControlsHint.textContent = 'Tap tiles to build · Drag to pan · Tap Overlay to see walksheds';
    } else {
      this.titleControlsHint.textContent = 'Click tiles to build · Drag or WASD to pan · Scroll to zoom · Keys 1-6 for tools';
    }
  }

  private populateFieldGuide(): void {
    this.guideList.innerHTML = '';
    const order: ConceptId[] = ['walkshed', 'density', 'shade', 'bikelane', 'gridlock'];
    for (const id of order) {
      const c = CONCEPT_CARDS[id];
      const div = document.createElement('div');
      div.className = 'guide-item';
      div.innerHTML = `<h4>${c.title}</h4><p>${c.body}</p>`;
      this.guideList.appendChild(div);
    }
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => {
      if (this.btnStart.disabled) return;
      this.emit('start');
    });

    for (const btn of this.toolButtons) {
      btn.addEventListener('click', () => {
        const tool = btn.dataset.tool as ToolId;
        if (tool) this.emit('toolSelect', tool);
      });
    }

    this.btnOverlay.addEventListener('click', () => this.emit('overlayCycle'));
    this.btnMute.addEventListener('click', () => this.emit('muteToggle'));

    this.btnGuide.addEventListener('click', () => {
      this.guideModal.classList.remove('hidden');
      this.emit('modalState', true);
    });

    this.btnGuideClose.addEventListener('click', () => {
      this.guideModal.classList.add('hidden');
      this.emit('modalState', this.isAnyModalOpen());
    });

    this.btnTutNext.addEventListener('click', () => this.emit('tutorialNext'));
    this.btnTutSkip.addEventListener('click', () => this.emit('tutorialSkip'));
    this.btnFocusJam.addEventListener('click', () => this.emit('focusGridlock'));

    this.btnConceptOk.addEventListener('click', () => {
      this.conceptModal.classList.add('hidden');
      this.activeConcept = null;
      if (this.conceptQueue.length > 0) {
        const next = this.conceptQueue.shift()!;
        this.openConceptNow(next);
      } else {
        this.emit('modalState', this.isAnyModalOpen());
      }
    });

    this.btnKeepPlaying.addEventListener('click', () => {
      this.victoryModal.classList.add('hidden');
      this.emit('modalState', this.isAnyModalOpen());
    });

    this.btnRestartCity.addEventListener('click', () => {
      this.victoryModal.classList.add('hidden');
      this.emit('modalState', false);
      this.emit('restart');
    });
  }

  public isAnyModalOpen(): boolean {
    return (
      !this.conceptModal.classList.contains('hidden') ||
      !this.guideModal.classList.contains('hidden') ||
      !this.victoryModal.classList.contains('hidden')
    );
  }

  public setReady(): void {
    this.btnStart.disabled = false;
    this.btnStart.textContent = 'Start Redesigning';
  }

  public showGameplay(): void {
    this.titleScreen.classList.add('hidden');
    this.topHud.classList.remove('hidden');
    this.bottomBar.classList.remove('hidden');
  }

  public showTitle(): void {
    this.titleScreen.classList.remove('hidden');
    this.topHud.classList.add('hidden');
    this.bottomBar.classList.add('hidden');
    this.tutorialBanner.classList.add('hidden');
    this.gridlockBanner.classList.add('hidden');
    this.conceptModal.classList.add('hidden');
    this.victoryModal.classList.add('hidden');
  }

  public updateMetrics(metrics: CityMetrics): void {
    this.valCarbon.textContent = `${metrics.carbonPerCapita.toFixed(1)}t`;
    this.valLivability.textContent = `${metrics.livability}`;
    this.valWalkshed.textContent = `${metrics.walkshedPct}%`;
    this.valPop.textContent = `Pop ${metrics.population}`;
    this.valBudget.textContent = `${metrics.civicPoints}`;
    this.valIncome.textContent = `+${metrics.incomePerCycle}/5s`;

    this.pillCarbon.classList.remove('carbon-good', 'carbon-bad');
    if (metrics.carbonPerCapita <= DISTRICT_GOALS.maxCarbon) {
      this.pillCarbon.classList.add('carbon-good');
    } else if (metrics.carbonPerCapita >= 8.0) {
      this.pillCarbon.classList.add('carbon-bad');
    }

    for (const btn of this.toolButtons) {
      const tool = btn.dataset.tool as ToolId;
      const cost = TOOL_CONFIG[tool].cost;
      btn.classList.toggle('disabled', metrics.civicPoints < cost);
    }
  }

  public setSelectedTool(tool: ToolId): void {
    for (const btn of this.toolButtons) {
      btn.classList.toggle('selected', btn.dataset.tool === tool);
    }
    this.tileHint.textContent = TOOL_CONFIG[tool].hint;
  }

  public setTemporaryHint(message: string): void {
    this.tileHint.textContent = message;
  }

  public setOverlayMode(mode: OverlayMode): void {
    if (mode === 'off') {
      this.btnOverlay.textContent = 'Overlay: Off';
      this.btnOverlay.classList.remove('active');
    } else if (mode === 'walkshed') {
      this.btnOverlay.textContent = 'Walkshed: On';
      this.btnOverlay.classList.add('active');
    } else {
      this.btnOverlay.textContent = 'Carbon Map';
      this.btnOverlay.classList.add('active');
    }
  }

  public setMuted(muted: boolean): void {
    this.btnMute.textContent = muted ? 'Sound: Off' : 'Sound: On';
  }

  public updateTutorial(stepIndex: number): void {
    if (stepIndex < 0 || stepIndex >= TUTORIAL_STEPS.length) {
      this.tutorialBanner.classList.add('hidden');
      return;
    }
    const step = TUTORIAL_STEPS[stepIndex];
    this.tutorialBanner.classList.remove('hidden');
    this.tutBadge.textContent = step.badge;
    this.tutText.innerHTML = step.text;
    this.btnTutNext.classList.toggle('hidden', !step.autoAdvanceOnNext);
  }

  public updateGridlock(gridlock: GridlockEvent): void {
    if (!gridlock.active) {
      this.gridlockBanner.classList.add('hidden');
      return;
    }
    this.gridlockBanner.classList.remove('hidden');
    const left = Math.max(1, gridlock.requiredClears - gridlock.clearedCount);
    this.gridlockText.innerHTML = `<strong>Morning Gridlock!</strong> Upgrade <strong>${left}</strong> jammed road${left > 1 ? 's' : ''} to Bike Lanes or Tram Lines!`;
  }

  public showConcept(id: ConceptId): void {
    if (this.activeConcept === id) return;
    if (this.activeConcept !== null) {
      if (!this.conceptQueue.includes(id)) this.conceptQueue.push(id);
      return;
    }
    this.openConceptNow(id);
  }

  private openConceptNow(id: ConceptId): void {
    const card = CONCEPT_CARDS[id];
    this.activeConcept = id;
    this.conceptTag.textContent = card.tag;
    this.conceptTitle.textContent = card.title;
    this.conceptBody.textContent = card.body;
    this.conceptRealWorld.textContent = card.realWorld;
    this.conceptModal.classList.remove('hidden');
    this.emit('modalState', true);
  }

  public showVictory(metrics: CityMetrics): void {
    this.victorySummary.innerHTML = `You transformed a car-choked suburb into a thriving 15-Minute Metro! Per-capita emissions dropped to <strong>${metrics.carbonPerCapita.toFixed(1)}t CO₂/person</strong>, Livability soared to <strong>${metrics.livability}/100</strong>, and <strong>${metrics.walkshedPct}%</strong> of residents (${metrics.population} people) live inside a 15-minute walkshed!`;
    this.victoryModal.classList.remove('hidden');
    this.emit('modalState', true);
  }

  public triggerEcoShimmer(): void {
    this.ecoShimmer.classList.add('active');
    if (this.shimmerTimer !== null) window.clearTimeout(this.shimmerTimer);
    this.shimmerTimer = window.setTimeout(() => {
      this.ecoShimmer.classList.remove('active');
      this.shimmerTimer = null;
    }, 520);
  }

  public showMilestoneToast(m: MilestoneDef): void {
    this.toastTitle.textContent = `🏆 ${m.title}`;
    this.toastBody.textContent = `${m.description} (+${m.reward} CP)`;
    this.milestoneToast.classList.add('show');
    if (this.toastTimer !== null) window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.milestoneToast.classList.remove('show');
      this.toastTimer = null;
    }, 3600);
  }
}
