import { CONCEPTS, MILESTONES, TOOLS, TUTORIAL_STEPS } from '../data/education';
import { RegionalSim } from '../sim/RegionalSim';
import { ConceptId, MilestoneId, ToolId } from '../types';

export interface HudCallbacks {
  onStart: () => void;
  onSelectTool: (tool: ToolId) => void;
  onToggleMute: () => void;
  onRestart: () => void;
  onTutorialNext: () => void;
  onTutorialSkip: () => void;
  onModalClosed: () => void;
  onContinueSandbox: () => void;
}

export class HudController {
  private titleOverlay: HTMLElement;
  private topHud: HTMLElement;
  private bottomHud: HTMLElement;
  private toolDock: HTMLElement;
  private milestoneStrip: HTMLElement;
  private tutorialBanner: HTMLElement;
  private tutStepTag: HTMLElement;
  private tutText: HTMLElement;
  private btnTutNext: HTMLButtonElement;
  private btnTutSkip: HTMLButtonElement;
  private toastBanner: HTMLElement;
  private inspectPill: HTMLElement;
  private modalBackdrop: HTMLElement;
  private modalCard: HTMLElement;
  private btnMute: HTMLButtonElement;

  private valRisk: HTMLElement;
  private barRisk: HTMLElement;
  private valFood: HTMLElement;
  private barFood: HTMLElement;
  private valWildlife: HTMLElement;
  private barWildlife: HTMLElement;
  private valBudget: HTMLElement;
  private valIncome: HTMLElement;

  private toolButtons = new Map<ToolId, HTMLButtonElement>();
  private toastTimeout: number | null = null;
  private inspectTimeout: number | null = null;
  public isModalOpen = false;

  constructor(private callbacks: HudCallbacks) {
    this.titleOverlay = document.getElementById('title-overlay')!;
    this.topHud = document.getElementById('top-hud')!;
    this.bottomHud = document.getElementById('bottom-hud')!;
    this.toolDock = document.getElementById('tool-dock')!;
    this.milestoneStrip = document.getElementById('milestone-strip')!;
    this.tutorialBanner = document.getElementById('tutorial-banner')!;
    this.tutStepTag = document.getElementById('tut-step-tag')!;
    this.tutText = document.getElementById('tut-text')!;
    this.btnTutNext = document.getElementById('btn-tut-next') as HTMLButtonElement;
    this.btnTutSkip = document.getElementById('btn-tut-skip') as HTMLButtonElement;
    this.toastBanner = document.getElementById('toast-banner')!;
    this.inspectPill = document.getElementById('inspect-pill')!;
    this.modalBackdrop = document.getElementById('modal-backdrop')!;
    this.modalCard = document.getElementById('modal-card')!;
    this.btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

    this.valRisk = document.getElementById('val-risk')!;
    this.barRisk = document.getElementById('bar-risk')!;
    this.valFood = document.getElementById('val-food')!;
    this.barFood = document.getElementById('bar-food')!;
    this.valWildlife = document.getElementById('val-wildlife')!;
    this.barWildlife = document.getElementById('bar-wildlife')!;
    this.valBudget = document.getElementById('val-budget')!;
    this.valIncome = document.getElementById('val-income')!;

    this.setupControls();
    this.buildToolDock();
    this.updateControlHint();
  }

  private setupControls(): void {
    const btnStart = document.getElementById('btn-start')!;
    btnStart.addEventListener('click', () => this.callbacks.onStart());

    document.getElementById('btn-guide')!.addEventListener('click', () => {
      this.openFieldGuide();
    });

    this.btnMute.addEventListener('click', () => {
      this.callbacks.onToggleMute();
    });

    document.getElementById('btn-restart')!.addEventListener('click', () => {
      this.callbacks.onRestart();
    });

    this.btnTutNext.addEventListener('click', () => {
      this.callbacks.onTutorialNext();
    });

    this.btnTutSkip.addEventListener('click', () => {
      this.callbacks.onTutorialSkip();
    });

    this.modalBackdrop.addEventListener('click', (e) => {
      if (e.target === this.modalBackdrop) {
        this.closeModal();
      }
    });
  }

  private updateControlHint(): void {
    const hint = document.getElementById('title-hint');
    if (!hint) return;
    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches;
    hint.textContent = isCoarse
      ? 'Tap a tool below, then tap any valley tile to build or upgrade'
      : 'Click tiles to build or upgrade • Keys 1–6 select tools • M mutes audio';
  }

  private buildToolDock(): void {
    this.toolDock.innerHTML = '';
    this.toolButtons.clear();

    for (const tool of TOOLS) {
      const btn = document.createElement('button');
      btn.className = 'tool-btn';
      btn.dataset.tool = tool.id;
      btn.title = `${tool.name} (${tool.hotkey}): ${tool.description}`;

      const iconHtml = tool.iconPath
        ? `<img class="tool-icon" src="${tool.iconPath}" alt="" />`
        : `<div class="tool-icon-badge">${tool.badgeText ?? '•'}</div>`;

      const costHtml =
        tool.cost > 0
          ? `<span class="tool-cost">$${tool.cost}</span>`
          : `<span class="tool-cost free">Free</span>`;

      btn.innerHTML = `
        ${iconHtml}
        <div class="tool-meta">
          <span class="tool-name">${tool.shortName}</span>
          ${costHtml}
        </div>
      `;

      btn.addEventListener('click', () => {
        this.callbacks.onSelectTool(tool.id);
      });

      this.toolDock.appendChild(btn);
      this.toolButtons.set(tool.id, btn);
    }
  }

  public showTitle(): void {
    this.titleOverlay.classList.remove('hidden');
    this.topHud.classList.add('hidden');
    this.bottomHud.classList.add('hidden');
    this.tutorialBanner.classList.add('hidden');
    this.closeModal(false);
  }

  public showGameplay(): void {
    this.titleOverlay.classList.add('hidden');
    this.topHud.classList.remove('hidden');
    this.bottomHud.classList.remove('hidden');
  }

  public setMutedLabel(muted: boolean): void {
    this.btnMute.textContent = muted ? 'Muted' : 'SFX On';
  }

  public sync(sim: RegionalSim, tutorialStep: number): void {
    const m = sim.metrics;

    // Spillover Risk
    this.valRisk.textContent = `${m.spilloverRisk}%`;
    this.barRisk.style.width = `${m.spilloverRisk}%`;
    if (m.spilloverRisk <= 10) {
      this.barRisk.style.background = '#3ddc84';
      this.valRisk.style.color = '#5ef09e';
    } else if (m.spilloverRisk <= 45) {
      this.barRisk.style.background = '#ffd54f';
      this.valRisk.style.color = '#ffd54f';
    } else {
      this.barRisk.style.background = '#ff5252';
      this.valRisk.style.color = '#ff8a80';
    }

    // Food Supply
    this.valFood.textContent = `${m.foodSupply}%`;
    this.barFood.style.width = `${m.foodSupply}%`;
    this.barFood.style.background = m.foodSupply >= 75 ? '#ffd54f' : '#ff9800';

    // Wildlife Health
    this.valWildlife.textContent = `${m.wildlifeHealth}%`;
    this.barWildlife.style.width = `${m.wildlifeHealth}%`;
    this.barWildlife.style.background = m.wildlifeHealth >= 75 ? '#3ddc84' : '#26c6da';

    // Budget
    this.valBudget.textContent = `$${m.budget}`;
    this.valIncome.textContent = `+$${m.incomePerTick}`;

    // Tool active & affordability
    for (const tool of TOOLS) {
      const btn = this.toolButtons.get(tool.id);
      if (!btn) continue;
      btn.classList.toggle('active', sim.selectedTool === tool.id);
      btn.classList.toggle('cant-afford', tool.cost > 0 && m.budget < tool.cost);
    }

    // Milestones strip
    this.milestoneStrip.innerHTML = MILESTONES.map((ms) => {
      const done = sim.achievedMilestones.has(ms.id);
      return `<div class="milestone-chip ${done ? 'done' : ''}">${done ? '✓' : '○'} ${ms.shortLabel}</div>`;
    }).join('');

    // Tutorial banner
    if (tutorialStep >= 0 && tutorialStep < TUTORIAL_STEPS.length) {
      const step = TUTORIAL_STEPS[tutorialStep];
      this.tutorialBanner.classList.remove('hidden');
      this.tutStepTag.textContent = step.tag;
      this.tutText.textContent = step.text;
      if (step.requiresClickNext) {
        this.btnTutNext.classList.remove('hidden');
        this.btnTutNext.textContent = tutorialStep === TUTORIAL_STEPS.length - 1 ? 'Start Free Play' : 'Next';
      } else {
        this.btnTutNext.classList.add('hidden');
      }
    } else {
      this.tutorialBanner.classList.add('hidden');
    }
  }

  public showToast(message: string, durationMs = 2800): void {
    this.toastBanner.textContent = message;
    this.toastBanner.classList.remove('hidden');
    if (this.toastTimeout !== null) {
      window.clearTimeout(this.toastTimeout);
    }
    this.toastTimeout = window.setTimeout(() => {
      this.toastBanner.classList.add('hidden');
      this.toastTimeout = null;
    }, durationMs);
  }

  public showInspect(title: string, summary: string): void {
    this.inspectPill.innerHTML = `<strong>${title}:</strong> ${summary}`;
    this.inspectPill.classList.remove('hidden');
    if (this.inspectTimeout !== null) {
      window.clearTimeout(this.inspectTimeout);
    }
    this.inspectTimeout = window.setTimeout(() => {
      this.inspectPill.classList.add('hidden');
      this.inspectTimeout = null;
    }, 5200);
  }

  public openConceptModal(conceptId: ConceptId): void {
    const card = CONCEPTS[conceptId];
    if (!card) return;
    this.isModalOpen = true;
    this.modalCard.innerHTML = `
      <div class="modal-tag">${card.tag}</div>
      <h2 class="modal-title">${card.title}</h2>
      <p class="modal-body">${card.plainExplanation}</p>
      <div class="modal-realworld">
        <strong>Real-World Connection</strong>
        ${card.realWorldLink}
      </div>
      <div class="modal-footer">
        <button class="btn-primary" id="btn-modal-ok" style="min-width:140px; min-height:46px; font-size:16px; padding:10px 22px;">Got It!</button>
      </div>
    `;
    this.modalBackdrop.classList.remove('hidden');
    document.getElementById('btn-modal-ok')?.addEventListener('click', () => {
      this.closeModal();
    });
  }

  public openFieldGuide(): void {
    this.isModalOpen = true;
    const items = Object.values(CONCEPTS)
      .map(
        (c) => `
        <div class="guide-item">
          <h4>${c.title}</h4>
          <p>${c.plainExplanation}</p>
        </div>
      `
      )
      .join('');

    this.modalCard.innerHTML = `
      <div class="modal-tag">K–12 One-Health Glossary</div>
      <h2 class="modal-title">Regional Planner Field Guide</h2>
      <div class="guide-list">${items}</div>
      <div class="modal-footer">
        <button class="btn-primary" id="btn-modal-ok" style="min-width:140px; min-height:46px; font-size:16px; padding:10px 22px;">Back to Map</button>
      </div>
    `;
    this.modalBackdrop.classList.remove('hidden');
    document.getElementById('btn-modal-ok')?.addEventListener('click', () => {
      this.closeModal();
    });
  }

  public openVictoryModal(sim: RegionalSim): void {
    const m = sim.metrics;
    this.isModalOpen = true;
    this.modalCard.innerHTML = `
      <div class="modal-tag">Regional Health Milestone Complete</div>
      <h2 class="modal-title">Spillover Shield Achieved!</h2>
      <p class="modal-body">
        Amazing One-Health planning! You cut regional Spillover Risk from 90% down to <strong>${m.spilloverRisk}%</strong> while keeping Food Supply and Wildlife Health thriving.
      </p>
      <div class="victory-stats">
        <div class="v-stat">
          <div class="v-stat-num">${m.spilloverRisk}%</div>
          <div class="v-stat-lbl">Spillover Risk</div>
        </div>
        <div class="v-stat">
          <div class="v-stat-num">${m.wildlifeHealth}%</div>
          <div class="v-stat-lbl">Wildlife Health</div>
        </div>
        <div class="v-stat">
          <div class="v-stat-num">${m.score}</div>
          <div class="v-stat-lbl">One-Health Score</div>
        </div>
      </div>
      <div class="modal-realworld">
        <strong>Real-World Impact</strong>
        Protecting wildlife corridors, retiring routine farm antibiotics in favor of sanitation and vaccines, and funding community clinics work together to prevent future pandemics!
      </div>
      <div class="modal-footer">
        <button class="btn-secondary" id="btn-victory-sandbox">Keep Exploring</button>
        <button class="btn-primary" id="btn-victory-replay" style="min-width:160px; min-height:46px; font-size:16px; padding:10px 22px;">Play Again</button>
      </div>
    `;
    this.modalBackdrop.classList.remove('hidden');
    document.getElementById('btn-victory-sandbox')?.addEventListener('click', () => {
      this.closeModal(false);
      this.callbacks.onContinueSandbox();
    });
    document.getElementById('btn-victory-replay')?.addEventListener('click', () => {
      this.closeModal(false);
      this.callbacks.onRestart();
    });
  }

  public closeModal(notify = true): void {
    this.isModalOpen = false;
    this.modalBackdrop.classList.add('hidden');
    if (notify) {
      this.callbacks.onModalClosed();
    }
  }

  public notifyMilestone(id: MilestoneId): void {
    const def = MILESTONES.find((m) => m.id === id);
    if (!def) return;
    this.showToast(`★ ${def.title}! (+$${def.reward} Grant)`, 3400);
  }
}
