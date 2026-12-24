import { CONCEPTS, SCENARIOS, TILES, TILE_LIST, TUTORIAL_STEPS } from './data';
import {
  ConceptId,
  EraDef,
  EraLogEntry,
  SiteMetrics,
  TileCategory,
  ToolSelection,
} from './types';

export interface UIHandlers {
  onStartMission: () => void;
  onSelectSite: (siteId: number) => void;
  onSelectTool: (tool: ToolSelection) => void;
  onSelectCategory: (cat: TileCategory | 'erase') => void;
  onSimulate: () => void;
  onToggleSpeed: () => void;
  onResetGrid: () => void;
  onToggleMute: () => void;
  onSkipTutorial: () => void;
  onConceptDismiss: () => void;
  onReportRevise: () => void;
  onReportNextSite: () => void;
}

export class GameUI {
  private uiRoot = document.getElementById('ui-root')!;
  private titleOverlay = document.getElementById('title-overlay')!;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private siteSelect = document.getElementById('site-select') as HTMLSelectElement;
  private budgetVal = document.getElementById('budget-val')!;

  private valDread = document.getElementById('val-dread')!;
  private barDread = document.getElementById('bar-dread')!;
  private valAllure = document.getElementById('val-allure')!;
  private barAllure = document.getElementById('bar-allure')!;
  private valOral = document.getElementById('val-oral')!;
  private barOral = document.getElementById('bar-oral')!;
  private valVault = document.getElementById('val-vault')!;
  private barVault = document.getElementById('bar-vault')!;

  private btnGuide = document.getElementById('btn-guide') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnSpeed = document.getElementById('btn-speed') as HTMLButtonElement;
  private btnReset = document.getElementById('btn-reset') as HTMLButtonElement;
  private btnSimulate = document.getElementById('btn-simulate') as HTMLButtonElement;

  private tutBanner = document.getElementById('tutorial-banner')!;
  private tutStepTag = document.getElementById('tut-step-tag')!;
  private tutText = document.getElementById('tut-text')!;
  private btnTutSkip = document.getElementById('btn-tut-skip') as HTMLButtonElement;

  private eraBanner = document.getElementById('era-banner')!;
  private eraYear = document.getElementById('era-year')!;
  private eraDesc = document.getElementById('era-desc')!;

  private catTabsEl = document.getElementById('cat-tabs')!;
  private toolStrip = document.getElementById('tool-strip')!;
  private tipTitle = document.getElementById('tip-title')!;
  private tipDesc = document.getElementById('tip-desc')!;
  private tipStats = document.getElementById('tip-stats')!;

  private conceptModal = document.getElementById('concept-modal')!;
  private conceptTag = document.getElementById('concept-tag')!;
  private conceptTitle = document.getElementById('concept-title')!;
  private conceptBody = document.getElementById('concept-body')!;
  private conceptReal = document.getElementById('concept-real')!;
  private btnConceptOk = document.getElementById('btn-concept-ok') as HTMLButtonElement;

  private guideModal = document.getElementById('guide-modal')!;
  private guideList = document.getElementById('guide-list')!;
  private btnGuideClose = document.getElementById('btn-guide-close') as HTMLButtonElement;

  private reportModal = document.getElementById('report-modal')!;
  private reportVerdict = document.getElementById('report-verdict')!;
  private reportSummary = document.getElementById('report-summary')!;
  private rVault = document.getElementById('r-vault')!;
  private rDread = document.getElementById('r-dread')!;
  private rAllure = document.getElementById('r-allure')!;
  private rScore = document.getElementById('r-score')!;
  private reportLogs = document.getElementById('report-logs')!;
  private reportTip = document.getElementById('report-tip')!;
  private btnReportRevise = document.getElementById('btn-report-revise') as HTMLButtonElement;
  private btnReportNext = document.getElementById('btn-report-next') as HTMLButtonElement;

  private handlers: UIHandlers;
  private activeCategory: TileCategory | 'erase' = 'architecture';
  private activeTool: ToolSelection = 'thorns';
  private tutorialHighlightTool: ToolSelection | undefined;

  constructor(handlers: UIHandlers) {
    this.handlers = handlers;
    this.populateSites([0]);
    this.populateFieldGuide();
    this.bindEvents();
    this.renderToolStrip();
    this.updateTooltip('thorns');
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => this.handlers.onStartMission());
    this.siteSelect.addEventListener('change', () => {
      this.handlers.onSelectSite(Number(this.siteSelect.value));
    });
    this.btnSimulate.addEventListener('click', () => this.handlers.onSimulate());
    this.btnSpeed.addEventListener('click', () => this.handlers.onToggleSpeed());
    this.btnReset.addEventListener('click', () => this.handlers.onResetGrid());
    this.btnMute.addEventListener('click', () => this.handlers.onToggleMute());
    this.btnTutSkip.addEventListener('click', () => this.handlers.onSkipTutorial());

    this.btnConceptOk.addEventListener('click', () => {
      this.dismissConceptModal();
    });

    this.btnGuide.addEventListener('click', () => {
      this.guideModal.classList.remove('hidden');
      this.syncUiRootVisibility();
    });
    this.btnGuideClose.addEventListener('click', () => {
      this.guideModal.classList.add('hidden');
      this.syncUiRootVisibility();
    });

    this.btnReportRevise.addEventListener('click', () => {
      this.reportModal.classList.add('hidden');
      this.syncUiRootVisibility();
      this.handlers.onReportRevise();
    });
    this.btnReportNext.addEventListener('click', () => {
      this.reportModal.classList.add('hidden');
      this.syncUiRootVisibility();
      this.handlers.onReportNextSite();
    });

    this.catTabsEl.addEventListener('click', (e) => {
      const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('.cat-tab');
      if (!btn) return;
      const cat = btn.dataset.cat as TileCategory | 'erase';
      this.setCategory(cat);
      this.handlers.onSelectCategory(cat);
    });
  }

  public populateSites(unlockedIds: number[], activeId = 0): void {
    this.siteSelect.innerHTML = '';
    for (const s of SCENARIOS) {
      const opt = document.createElement('option');
      opt.value = String(s.id);
      const locked = !unlockedIds.includes(s.id);
      opt.textContent = locked ? `${s.name} (Locked)` : s.name;
      opt.disabled = locked;
      if (s.id === activeId) opt.selected = true;
      this.siteSelect.appendChild(opt);
    }
  }

  private populateFieldGuide(): void {
    this.guideList.innerHTML = '';
    for (const concept of Object.values(CONCEPTS)) {
      const div = document.createElement('div');
      div.className = 'guide-entry';
      div.innerHTML = `
        <h4>${concept.title}</h4>
        <p>${concept.body}</p>
        <p style="margin-top:5px;color:#5eead4;"><strong>Real World:</strong> ${concept.realWorld}</p>
      `;
      this.guideList.appendChild(div);
    }
  }

  public hideTitle(): void {
    this.titleOverlay.classList.add('hidden');
    this.uiRoot.classList.remove('hidden');
  }

  public showTitle(): void {
    this.titleOverlay.classList.remove('hidden');
    this.uiRoot.classList.add('hidden');
  }

  public setCategory(cat: TileCategory | 'erase'): void {
    this.activeCategory = cat;
    const tabs = this.catTabsEl.querySelectorAll<HTMLButtonElement>('.cat-tab');
    tabs.forEach((t) => {
      t.classList.toggle('active', t.dataset.cat === cat);
    });
    if (cat === 'erase') {
      this.activeTool = 'erase';
      this.handlers.onSelectTool('erase');
      this.updateTooltip('erase');
    } else {
      const first = TILE_LIST.find((t) => t.category === cat);
      if (first) {
        this.activeTool = first.id;
        this.handlers.onSelectTool(first.id);
        this.updateTooltip(first.id);
      }
    }
    this.renderToolStrip();
  }

  public selectTool(tool: ToolSelection): void {
    this.activeTool = tool;
    if (tool === 'erase') {
      this.activeCategory = 'erase';
    } else {
      this.activeCategory = TILES[tool].category;
    }
    const tabs = this.catTabsEl.querySelectorAll<HTMLButtonElement>('.cat-tab');
    tabs.forEach((t) => {
      t.classList.toggle('active', t.dataset.cat === this.activeCategory);
    });
    this.renderToolStrip();
    this.updateTooltip(tool);
  }

  private renderToolStrip(): void {
    this.toolStrip.innerHTML = '';
    if (this.activeCategory === 'erase') {
      const btn = document.createElement('button');
      btn.className = 'tool-btn selected';
      btn.innerHTML = `<span class="tool-name">Demolish / Refund</span><span class="tool-cost">100% Refund</span>`;
      btn.addEventListener('click', () => {
        this.activeTool = 'erase';
        this.handlers.onSelectTool('erase');
        this.updateTooltip('erase');
      });
      this.toolStrip.appendChild(btn);
      return;
    }

    const tools = TILE_LIST.filter((t) => t.category === this.activeCategory);
    for (const def of tools) {
      const btn = document.createElement('button');
      const isSel = this.activeTool === def.id;
      const isPulse = this.tutorialHighlightTool === def.id;
      btn.className = `tool-btn${isSel ? ' selected' : ''}${isPulse ? ' tutorial-pulse' : ''}`;
      btn.innerHTML = `<span class="tool-name">${def.shortName}</span><span class="tool-cost">Cost ${def.cost}</span>`;
      btn.addEventListener('click', () => {
        this.activeTool = def.id;
        this.handlers.onSelectTool(def.id);
        this.renderToolStrip();
        this.updateTooltip(def.id);
      });
      this.toolStrip.appendChild(btn);
    }
  }

  public updateTooltip(tool: ToolSelection): void {
    if (tool === 'erase') {
      this.tipTitle.textContent = 'Clear Tile';
      this.tipDesc.textContent = 'Tap or click any placed structure to remove it and refund its full budget cost.';
      this.tipStats.innerHTML = '';
      return;
    }
    const d = TILES[tool];
    this.tipTitle.textContent = d.name;
    this.tipDesc.textContent = d.description;
    const allureLabel = d.allure < 0 ? `Allure ${d.allure}` : `Allure +${d.allure}`;
    this.tipStats.innerHTML = `
      <span class="stat-dread">Dread +${d.dread}</span>
      <span class="stat-allure">${allureLabel}</span>
      ${d.oral > 0 ? `<span class="stat-oral">Oral +${d.oral}</span>` : ''}
      <span class="stat-dur">Durability ${d.durability}%</span>
    `;
  }

  public updateHud(budgetRemaining: number, metrics: SiteMetrics, vaultIntegrity: number, isSimulating: boolean): void {
    this.budgetVal.textContent = String(budgetRemaining);

    this.valDread.textContent = String(metrics.dread);
    this.barDread.style.width = `${metrics.dread}%`;

    this.valAllure.textContent = String(metrics.allure);
    this.barAllure.style.width = `${metrics.allure}%`;

    this.valOral.textContent = String(metrics.oral);
    this.barOral.style.width = `${metrics.oral}%`;

    this.valVault.textContent = `${vaultIntegrity}%`;
    this.barVault.style.width = `${vaultIntegrity}%`;
    this.barVault.classList.toggle('danger', vaultIntegrity < 60);

    this.btnSimulate.disabled = isSimulating;
    this.btnReset.disabled = isSimulating;
    this.siteSelect.disabled = isSimulating;
  }

  public setSpeedLabel(speed: number): void {
    this.btnSpeed.textContent = `${speed}x`;
  }

  public setMuteLabel(muted: boolean): void {
    this.btnMute.textContent = muted ? 'SFX: OFF' : 'SFX: ON';
  }

  public updateTutorial(stepIndex: number | null): void {
    if (stepIndex === null || stepIndex < 0 || stepIndex >= TUTORIAL_STEPS.length) {
      this.tutBanner.classList.add('hidden');
      this.tutorialHighlightTool = undefined;
      this.btnSimulate.classList.remove('tutorial-pulse');
      this.renderToolStrip();
      return;
    }
    const step = TUTORIAL_STEPS[stepIndex];
    this.tutBanner.classList.remove('hidden');
    this.tutStepTag.textContent = step.title;
    this.tutText.textContent = step.instruction;
    this.tutorialHighlightTool = step.highlightTool;
    this.btnSimulate.classList.toggle('tutorial-pulse', Boolean(step.highlightSimulate));
    this.renderToolStrip();
  }

  public showEraBanner(era: EraDef | null): void {
    if (!era) {
      this.eraBanner.classList.add('hidden');
      return;
    }
    this.eraBanner.classList.remove('hidden');
    this.eraYear.textContent = `YEAR ${era.year.toLocaleString()}`;
    this.eraDesc.textContent = `${era.visitorName} arrive — ${era.summary}`;
  }

  public syncUiRootVisibility(): void {
    const titleVisible = !this.titleOverlay.classList.contains('hidden');
    const modalOpen = this.isModalOpen();
    this.uiRoot.classList.toggle('hidden', titleVisible || modalOpen);
  }

  public dismissConceptModal(): void {
    if (this.conceptModal.classList.contains('hidden')) return;
    this.conceptModal.classList.add('hidden');
    this.syncUiRootVisibility();
    this.handlers.onConceptDismiss();
  }

  public showConceptPopup(id: ConceptId): void {
    const c = CONCEPTS[id];
    this.conceptTag.textContent = c.tag;
    this.conceptTitle.textContent = c.title;
    this.conceptBody.textContent = c.body;
    this.conceptReal.textContent = c.realWorld;
    this.conceptModal.classList.remove('hidden');
    this.syncUiRootVisibility();
  }

  public isModalOpen(): boolean {
    return (
      !this.conceptModal.classList.contains('hidden') ||
      !this.guideModal.classList.contains('hidden') ||
      !this.reportModal.classList.contains('hidden')
    );
  }

  public showReport(
    passed: boolean,
    vaultIntegrity: number,
    metrics: SiteMetrics,
    score: number,
    logs: EraLogEntry[],
    tip: string,
    hasNextSite: boolean
  ): void {
    this.reportVerdict.textContent = passed
      ? 'VAULT SEALED FOR 10,000 YEARS'
      : 'CONTAINMENT BREACHED';
    this.reportVerdict.className = `report-verdict ${passed ? 'verdict-pass' : 'verdict-fail'}`;
    this.reportSummary.textContent = passed
      ? 'Your deep-time warning outlasted language loss and cultural drift. Future inhabitants respected the taboo and left the nuclear vault sealed.'
      : 'Future explorers misunderstood or ignored the warnings and dug into the buried vault. Study the era log below and revise your design!';

    this.rVault.textContent = `${vaultIntegrity}%`;
    this.rDread.textContent = String(metrics.dread);
    this.rAllure.textContent = String(metrics.allure);
    this.rScore.textContent = String(score);

    this.reportLogs.innerHTML = '';
    for (const log of logs) {
      const div = document.createElement('div');
      div.className = `era-log-item${log.breached ? ' breach' : ''}`;
      div.innerHTML = `<strong>Year ${log.eraYear.toLocaleString()} (${log.visitorName}):</strong> ${log.text}`;
      this.reportLogs.appendChild(div);
    }

    this.reportTip.textContent = tip;
    this.btnReportNext.style.display = passed && hasNextSite ? 'inline-block' : 'none';
    this.reportModal.classList.remove('hidden');
    this.syncUiRootVisibility();
  }
}
