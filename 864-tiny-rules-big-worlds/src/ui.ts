import { CONCEPT_GUIDES, SCENARIOS, TUTORIAL_STEPS } from './education';
import type { ScenarioId } from './types';

export interface UICallbacks {
  onStart(): void;
  onSelectScenario(id: ScenarioId): void;
  onRuleChange(key: string, value: number): void;
  onToggleLinks(): void;
  onReset(): void;
  onScenarioAction(action: string): void;
  onToggleMute(): void;
  onOpenGuide(id?: string): void;
  onCloseGuide(): void;
  onTutorialNext(): void;
  onTutorialSkip(): void;
  onTutorialQuickTry(): void;
}

export class SandboxUI {
  private readonly cb: UICallbacks;

  private readonly titleOverlay = document.getElementById('title-overlay')!;
  private readonly topBar = document.getElementById('top-bar')!;
  private readonly controlPanel = document.getElementById('control-panel')!;
  private readonly rulesContainer = document.getElementById('rules-container')!;
  private readonly scenarioActions = document.getElementById('scenario-actions')!;
  private readonly panelTitle = document.getElementById('panel-title')!;
  private readonly interactionHint = document.getElementById('interaction-hint')!;
  private readonly linksRow = document.getElementById('links-row')!;
  private readonly btnLinks = document.getElementById('btn-links')!;

  private readonly hudScenario = document.getElementById('hud-scenario-name')!;
  private readonly hudMetricLabel = document.getElementById('hud-metric-label')!;
  private readonly hudHarmonyFill = document.getElementById('hud-harmony-fill')!;
  private readonly hudHarmonyPct = document.getElementById('hud-harmony-pct')!;
  private readonly hudStatusDetail = document.getElementById('hud-status-detail')!;

  private readonly muteIcon = document.getElementById('mute-icon')!;
  private readonly muteLabel = document.getElementById('mute-label')!;
  private readonly panelToggleLabel = document.getElementById('panel-toggle-label')!;

  private readonly tutorialCard = document.getElementById('tutorial-card')!;
  private readonly tutBadge = document.getElementById('tut-badge')!;
  private readonly tutTitle = document.getElementById('tut-title')!;
  private readonly tutBody = document.getElementById('tut-body')!;
  private readonly tutHint = document.getElementById('tut-hint')!;
  private readonly tutNext = document.getElementById('tut-next')!;
  private readonly tutTryBtn = document.getElementById('tut-try-btn')!;

  private readonly guideBackdrop = document.getElementById('guide-backdrop')!;
  private readonly guideBadge = document.getElementById('guide-badge')!;
  private readonly guideTitle = document.getElementById('guide-title')!;
  private readonly guideSummary = document.getElementById('guide-summary')!;
  private readonly guideGlossary = document.getElementById('guide-glossary')!;
  private readonly guideTryList = document.getElementById('guide-try-list')!;
  private readonly guideRealWorld = document.getElementById('guide-real-world')!;

  private panelCollapsed = false;
  private isCoarsePointer = false;
  private sliderElements = new Map<string, { input: HTMLInputElement; valEl: HTMLElement; blockEl: HTMLElement }>();

  constructor(callbacks: UICallbacks) {
    this.cb = callbacks;
    this.isCoarsePointer = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    this.bindEvents();
  }

  private bindEvents(): void {
    document.getElementById('btn-start')?.addEventListener('click', () => this.cb.onStart());
    document.getElementById('btn-mute')?.addEventListener('click', () => this.cb.onToggleMute());
    document.getElementById('btn-guide')?.addEventListener('click', () => this.cb.onOpenGuide());
    document.getElementById('btn-panel-guide')?.addEventListener('click', () => this.cb.onOpenGuide());
    document.getElementById('btn-reset')?.addEventListener('click', () => this.cb.onReset());
    this.btnLinks.addEventListener('click', () => this.cb.onToggleLinks());

    document.getElementById('btn-toggle-panel')?.addEventListener('click', () => {
      this.setPanelCollapsed(!this.panelCollapsed);
    });
    document.getElementById('btn-collapse-panel')?.addEventListener('click', () => {
      this.setPanelCollapsed(true);
    });

    document.querySelectorAll<HTMLButtonElement>('.scenario-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.scenario as ScenarioId | undefined;
        if (id) this.cb.onSelectScenario(id);
      });
    });

    this.tutNext.addEventListener('click', () => this.cb.onTutorialNext());
    document.getElementById('tut-skip')?.addEventListener('click', () => this.cb.onTutorialSkip());
    this.tutTryBtn.addEventListener('click', () => this.cb.onTutorialQuickTry());

    document.getElementById('guide-close-x')?.addEventListener('click', () => this.cb.onCloseGuide());
    document.getElementById('guide-close-btn')?.addEventListener('click', () => this.cb.onCloseGuide());
    this.guideBackdrop.addEventListener('click', (ev) => {
      if (ev.target === this.guideBackdrop) this.cb.onCloseGuide();
    });

    window.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape' && !this.guideBackdrop.classList.contains('hidden')) {
        this.cb.onCloseGuide();
      } else if (
        (ev.key === 'Enter' || ev.key === ' ') &&
        !this.titleOverlay.classList.contains('hidden')
      ) {
        ev.preventDefault();
        this.cb.onStart();
      }
    });
  }

  public showPlayingChrome(): void {
    this.titleOverlay.classList.add('hidden');
    this.topBar.classList.remove('hidden');
    // Start collapsed on narrow portrait or short landscape phone screens so canvas breathes
    const autoCollapse = window.innerWidth < 680 || window.innerHeight < 500;
    this.setPanelCollapsed(autoCollapse);
  }

  public setPanelCollapsed(collapsed: boolean): void {
    this.panelCollapsed = collapsed;
    if (collapsed) {
      this.controlPanel.classList.add('hidden');
      this.panelToggleLabel.textContent = 'Controls';
    } else {
      this.controlPanel.classList.remove('hidden');
      this.panelToggleLabel.textContent = 'Hide';
    }
  }

  public renderScenarioControls(scenarioId: ScenarioId, rules: Record<string, number>): void {
    const meta = SCENARIOS[scenarioId];
    this.panelTitle.textContent = meta.name;
    this.hudScenario.textContent = meta.name;
    this.hudMetricLabel.textContent = meta.metricLabel;
    this.interactionHint.textContent = this.isCoarsePointer
      ? meta.interactionHintTouch
      : meta.interactionHintDesktop;

    // Update active tab styling
    document.querySelectorAll<HTMLButtonElement>('.scenario-tab').forEach((btn) => {
      const active = btn.dataset.scenario === scenarioId;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    // Rebuild 3 rule sliders
    this.rulesContainer.innerHTML = '';
    this.sliderElements.clear();

    for (const spec of meta.rules) {
      const value = rules[spec.key] ?? spec.defaultValue;
      const block = document.createElement('div');
      block.className = 'rule-block';

      const top = document.createElement('div');
      top.className = 'rule-top';

      const nameEl = document.createElement('label');
      nameEl.className = 'rule-name';
      nameEl.textContent = spec.label;
      nameEl.htmlFor = `slider-${spec.key}`;

      const valEl = document.createElement('span');
      valEl.className = 'rule-val';
      valEl.textContent = `${value}${spec.unit ?? ''}`;

      top.append(nameEl, valEl);

      const input = document.createElement('input');
      input.id = `slider-${spec.key}`;
      input.className = 'rule-slider';
      input.type = 'range';
      input.min = String(spec.min);
      input.max = String(spec.max);
      input.step = String(spec.step);
      input.value = String(value);

      input.addEventListener('input', () => {
        const num = Number(input.value);
        valEl.textContent = `${num}${spec.unit ?? ''}`;
        this.cb.onRuleChange(spec.key, num);
      });

      const hint = document.createElement('p');
      hint.className = 'rule-hint';
      hint.textContent = spec.shortHint;

      block.append(top, input, hint);
      this.rulesContainer.append(block);
      this.sliderElements.set(spec.key, { input, valEl, blockEl: block });
    }

    // Scenario-specific quick action buttons
    this.scenarioActions.innerHTML = '';
    if (scenarioId === 'traffic') {
      this.scenarioActions.classList.remove('hidden');
      const brakeBtn = document.createElement('button');
      brakeBtn.type = 'button';
      brakeBtn.className = 'chip-action-btn coral';
      brakeBtn.textContent = 'Tap Brakes (Spark Wave)';
      brakeBtn.addEventListener('click', () => this.cb.onScenarioAction('tapBrake'));
      this.scenarioActions.append(brakeBtn);
    } else if (scenarioId === 'cells') {
      this.scenarioActions.classList.remove('hidden');
      const presets: [string, string][] = [
        ['gliders', 'Gliders'],
        ['pulsar', 'Pulsar'],
        ['random', 'Random'],
        ['clear', 'Clear'],
      ];
      for (const [key, label] of presets) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'chip-action-btn';
        btn.textContent = label;
        btn.addEventListener('click', () => this.cb.onScenarioAction(key));
        this.scenarioActions.append(btn);
      }
    } else {
      this.scenarioActions.classList.add('hidden');
    }
  }

  public syncRuleValue(scenarioId: ScenarioId, key: string, value: number): void {
    const entry = this.sliderElements.get(key);
    if (!entry) return;
    const spec = SCENARIOS[scenarioId].rules.find((r) => r.key === key);
    entry.input.value = String(value);
    entry.valEl.textContent = `${value}${spec?.unit ?? ''}`;
  }

  public updateLinksState(on: boolean): void {
    this.btnLinks.classList.toggle('on', on);
    this.btnLinks.setAttribute('aria-checked', on ? 'true' : 'false');
  }

  public updateMuteState(muted: boolean): void {
    this.muteIcon.textContent = muted ? '✕' : '♪';
    this.muteLabel.textContent = muted ? 'Muted' : 'Sound On';
  }

  public updateTelemetry(harmony: number, statusDetail: string): void {
    const pct = Math.round(harmony * 100);
    this.hudHarmonyFill.style.width = `${pct}%`;
    this.hudHarmonyPct.textContent = `${pct}%`;
    this.hudStatusDetail.textContent = statusDetail;
  }

  public renderTutorialStep(stepIndex: number): void {
    // Clear previous highlights
    this.sliderElements.forEach((entry) => entry.blockEl.classList.remove('highlight-pulse'));
    this.linksRow.classList.remove('highlight-pulse');

    if (stepIndex < 0 || stepIndex >= TUTORIAL_STEPS.length) {
      this.tutorialCard.classList.add('hidden');
      return;
    }

    const step = TUTORIAL_STEPS[stepIndex];
    this.tutorialCard.classList.remove('hidden');
    this.tutBadge.textContent = step.badge;
    this.tutTitle.textContent = step.title;
    this.tutBody.textContent = step.body;
    this.tutHint.textContent = step.actionHint;
    this.tutNext.textContent = step.ctaLabel;

    if (step.highlightElement === 'alignment') {
      this.setPanelCollapsed(false);
      this.sliderElements.get('alignment')?.blockEl.classList.add('highlight-pulse');
      this.tutTryBtn.classList.remove('hidden');
    } else {
      this.tutTryBtn.classList.add('hidden');
    }

    if (step.highlightElement === 'links') {
      this.setPanelCollapsed(false);
      this.linksRow.classList.add('highlight-pulse');
    }
  }

  public openGuideModal(guideId: string): void {
    const content = CONCEPT_GUIDES[guideId] ?? CONCEPT_GUIDES.murmuration;
    this.guideBadge.textContent = content.badge;
    this.guideTitle.textContent = content.title;
    this.guideSummary.textContent = content.summary;
    this.guideRealWorld.textContent = content.realWorld;

    this.guideGlossary.innerHTML = '';
    for (const item of content.glossary) {
      const card = document.createElement('div');
      card.className = 'glossary-item';
      const term = document.createElement('div');
      term.className = 'glossary-term';
      term.textContent = item.term;
      const def = document.createElement('p');
      def.className = 'glossary-def';
      def.textContent = item.definition;
      card.append(term, def);
      this.guideGlossary.append(card);
    }

    this.guideTryList.innerHTML = '';
    for (const exp of content.tryThis) {
      const li = document.createElement('li');
      li.textContent = exp;
      this.guideTryList.append(li);
    }

    this.guideBackdrop.classList.remove('hidden');
  }

  public closeGuideModal(): void {
    this.guideBackdrop.classList.add('hidden');
  }
}
