import { GLOSSARY_ENTRIES, STAGES } from './data/stages';
import { getActiveStage, LOCK_THRESHOLD } from './simulation';
import type { SaveData, SimState, StageConfig } from './types';

export interface UIHandlers {
  onStartCampaign: () => void;
  onSelectStage: (stageIndex: number) => void;
  onSpacingChange: (value: number) => void;
  onIndexChange: (value: number) => void;
  onDismissPopup: () => void;
  onNextStage: () => void;
  onRetryStage: () => void;
  onToggleMute: () => boolean;
  onOpenModalPause: (paused: boolean) => void;
}

export class GameUI {
  private handlers: UIHandlers;
  private isCoarse = false;
  private lastStageId = -1;
  private lastPopupId: string | null = null;
  private lastScreen: string = '';

  // Cached DOM references
  private titleOverlay: HTMLElement;
  private hudTop: HTMLElement;
  private controlDeck: HTMLElement;
  private tutorialBanner: HTMLElement;
  private tutorialText: HTMLElement;

  // Top HUD readouts
  private hudStageBadge: HTMLElement;
  private hudWavePill: HTMLElement;
  private hudWavelengthVal: HTMLElement;
  private hudStabilityVal: HTMLElement;
  private hudStabilityBar: HTMLElement;
  private hudLockVal: HTMLElement;
  private hudLockBar: HTMLElement;
  private hudIntegrityWrap: HTMLElement;
  private hudIntegrityVal: HTMLElement;
  private hudMuteBtn: HTMLButtonElement;

  // Control deck elements
  private spacingSlider: HTMLInputElement;
  private spacingReadout: HTMLElement;
  private spacingHint: HTMLElement;
  private spacingTargetMarker: HTMLElement;
  private spacingDecBtn: HTMLButtonElement;
  private spacingIncBtn: HTMLButtonElement;

  private indexGroup: HTMLElement;
  private indexSlider: HTMLInputElement;
  private indexReadout: HTMLElement;
  private indexTargetMarker: HTMLElement;
  private indexDecBtn: HTMLButtonElement;
  private indexIncBtn: HTMLButtonElement;
  private controlTip: HTMLElement;

  // Modals
  private popupModal: HTMLElement;
  private popupBadge: HTMLElement;
  private popupTitle: HTMLElement;
  private popupSummary: HTMLElement;
  private popupTerm: HTMLElement;
  private popupDef: HTMLElement;
  private popupApply: HTMLElement;

  private clearModal: HTMLElement;
  private clearStars: HTMLElement;
  private clearSubtitle: HTMLElement;
  private clearStats: HTMLElement;
  private clearInsightTitle: HTMLElement;
  private clearInsightBody: HTMLElement;
  private clearInsightFact: HTMLElement;
  private clearInsightEveryday: HTMLElement;
  private clearNextBtn: HTMLButtonElement;

  private gameoverModal: HTMLElement;
  private gameoverText: HTMLElement;

  private drawerModal: HTMLElement;
  private drawerTitle: HTMLElement;
  private drawerBody: HTMLElement;

  // Title buttons
  private titleStartBtn: HTMLButtonElement;
  private titleProgressHint: HTMLElement;

  constructor(handlers: UIHandlers) {
    this.handlers = handlers;
    this.isCoarse =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(pointer: coarse)').matches;

    this.titleOverlay = mustEl('title-overlay');
    this.hudTop = mustEl('hud-top');
    this.controlDeck = mustEl('control-deck');
    this.tutorialBanner = mustEl('tutorial-banner');
    this.tutorialText = mustEl('tutorial-text');

    this.hudStageBadge = mustEl('hud-stage-badge');
    this.hudWavePill = mustEl('hud-wave-pill');
    this.hudWavelengthVal = mustEl('hud-wavelength-val');
    this.hudStabilityVal = mustEl('hud-stability-val');
    this.hudStabilityBar = mustEl('hud-stability-bar');
    this.hudLockVal = mustEl('hud-lock-val');
    this.hudLockBar = mustEl('hud-lock-bar');
    this.hudIntegrityWrap = mustEl('hud-integrity-wrap');
    this.hudIntegrityVal = mustEl('hud-integrity-val');
    this.hudMuteBtn = mustEl('btn-mute') as HTMLButtonElement;

    this.spacingSlider = mustEl('slider-spacing') as HTMLInputElement;
    this.spacingReadout = mustEl('readout-spacing');
    this.spacingHint = mustEl('hint-spacing');
    this.spacingTargetMarker = mustEl('marker-spacing');
    this.spacingDecBtn = mustEl('btn-spacing-dec') as HTMLButtonElement;
    this.spacingIncBtn = mustEl('btn-spacing-inc') as HTMLButtonElement;

    this.indexGroup = mustEl('group-index');
    this.indexSlider = mustEl('slider-index') as HTMLInputElement;
    this.indexReadout = mustEl('readout-index');
    this.indexTargetMarker = mustEl('marker-index');
    this.indexDecBtn = mustEl('btn-index-dec') as HTMLButtonElement;
    this.indexIncBtn = mustEl('btn-index-inc') as HTMLButtonElement;
    this.controlTip = mustEl('control-tip');

    this.popupModal = mustEl('popup-modal');
    this.popupBadge = mustEl('popup-badge');
    this.popupTitle = mustEl('popup-title');
    this.popupSummary = mustEl('popup-summary');
    this.popupTerm = mustEl('popup-term');
    this.popupDef = mustEl('popup-def');
    this.popupApply = mustEl('popup-apply');

    this.clearModal = mustEl('clear-modal');
    this.clearStars = mustEl('clear-stars');
    this.clearSubtitle = mustEl('clear-subtitle');
    this.clearStats = mustEl('clear-stats');
    this.clearInsightTitle = mustEl('clear-insight-title');
    this.clearInsightBody = mustEl('clear-insight-body');
    this.clearInsightFact = mustEl('clear-insight-fact');
    this.clearInsightEveryday = mustEl('clear-insight-everyday');
    this.clearNextBtn = mustEl('btn-next-stage') as HTMLButtonElement;

    this.gameoverModal = mustEl('gameover-modal');
    this.gameoverText = mustEl('gameover-text');

    this.drawerModal = mustEl('drawer-modal');
    this.drawerTitle = mustEl('drawer-title');
    this.drawerBody = mustEl('drawer-body');

    this.titleStartBtn = mustEl('btn-start-game') as HTMLButtonElement;
    this.titleProgressHint = mustEl('title-progress-hint');

    this.bindEvents();
  }

  private bindEvents(): void {
    this.titleStartBtn.addEventListener('click', () => {
      this.handlers.onStartCampaign();
    });

    mustEl('btn-title-stages').addEventListener('click', () => {
      this.openStageDrawer();
    });
    mustEl('btn-title-insights').addEventListener('click', () => {
      this.openInsightsDrawer();
    });
    mustEl('btn-hud-stages').addEventListener('click', () => {
      this.openStageDrawer();
    });
    mustEl('btn-hud-guide').addEventListener('click', () => {
      this.openGlossaryDrawer();
    });
    mustEl('btn-hud-insights').addEventListener('click', () => {
      this.openInsightsDrawer();
    });

    this.hudMuteBtn.addEventListener('click', () => {
      const muted = this.handlers.onToggleMute();
      this.updateMuteLabel(muted);
    });

    this.spacingSlider.addEventListener('input', () => {
      this.handlers.onSpacingChange(parseFloat(this.spacingSlider.value));
    });
    this.spacingDecBtn.addEventListener('click', () => {
      const step = parseFloat(this.spacingSlider.step) || 0.2;
      this.handlers.onSpacingChange(parseFloat(this.spacingSlider.value) - step * 2);
    });
    this.spacingIncBtn.addEventListener('click', () => {
      const step = parseFloat(this.spacingSlider.step) || 0.2;
      this.handlers.onSpacingChange(parseFloat(this.spacingSlider.value) + step * 2);
    });

    this.indexSlider.addEventListener('input', () => {
      this.handlers.onIndexChange(parseFloat(this.indexSlider.value));
    });
    this.indexDecBtn.addEventListener('click', () => {
      this.handlers.onIndexChange(parseFloat(this.indexSlider.value) - 0.1);
    });
    this.indexIncBtn.addEventListener('click', () => {
      this.handlers.onIndexChange(parseFloat(this.indexSlider.value) + 0.1);
    });

    mustEl('btn-popup-ok').addEventListener('click', () => {
      this.handlers.onDismissPopup();
    });

    this.clearNextBtn.addEventListener('click', () => {
      this.handlers.onNextStage();
    });
    mustEl('btn-replay-stage').addEventListener('click', () => {
      this.handlers.onRetryStage();
    });

    mustEl('btn-gameover-retry').addEventListener('click', () => {
      this.handlers.onRetryStage();
    });
    mustEl('btn-gameover-stages').addEventListener('click', () => {
      this.gameoverModal.classList.add('hidden');
      this.openStageDrawer();
    });

    mustEl('btn-drawer-close').addEventListener('click', () => {
      this.closeDrawer();
    });
  }

  private lastSaveRef: SaveData | null = null;

  updateMuteLabel(muted: boolean): void {
    this.hudMuteBtn.textContent = muted ? 'Muted' : 'Audio';
    this.hudMuteBtn.setAttribute('aria-pressed', muted ? 'true' : 'false');
  }

  sync(state: SimState, save: SaveData): void {
    this.lastSaveRef = save;
    const stage = getActiveStage(state);

    // 1. Screen transitions
    if (this.lastScreen !== state.screen) {
      this.lastScreen = state.screen;
      this.titleOverlay.classList.toggle('hidden', state.screen !== 'title');
      const inPlay = state.screen === 'playing';
      this.hudTop.classList.toggle('hidden', !inPlay);
      this.controlDeck.classList.toggle('hidden', !inPlay);

      if (state.screen === 'title') {
        const totalStars = Object.values(save.starsByStage).reduce((a, b) => a + b, 0);
        this.titleStartBtn.textContent =
          save.unlockedStage > 1 ? `Continue · Stage ${save.unlockedStage}` : 'Start Campaign';
        this.titleProgressHint.textContent =
          totalStars > 0
            ? `${totalStars}/15 Stability Stars · ${save.unlockedInsights.length}/5 Insight Cards`
            : '5 Guided Physics Stages · K–12 Interactive Optics Lab';
      }

      this.clearModal.classList.toggle('hidden', state.screen !== 'stage_clear');
      this.gameoverModal.classList.toggle('hidden', state.screen !== 'gameover');

      if (state.screen === 'gameover') {
        this.gameoverText.textContent =
          `Unshielded ${stage.waveLabel.toLowerCase()} waves destabilized the ${stage.coreName}. Match Lattice Spacing to λ ÷ 4 and keep Negative Index aligned!`;
      }
    }

    // 2. Stage config sync (sliders & labels)
    if (this.lastStageId !== stage.id) {
      this.lastStageId = stage.id;
      this.hudStageBadge.textContent = `Stage ${stage.id}: ${stage.name}`;
      this.hudWavePill.textContent = stage.waveLabel;
      this.hudWavePill.style.borderColor = stage.accentHex;
      this.hudWavePill.style.color = stage.accentHex;

      this.spacingSlider.min = String(stage.spacingMin);
      this.spacingSlider.max = String(stage.spacingMax);
      this.spacingSlider.step = String(stage.spacingStep);

      this.indexGroup.classList.toggle('hidden', !stage.unlocksIndexControl);
      this.hudIntegrityWrap.classList.toggle('hidden', stage.damageRate <= 0);

      this.controlTip.textContent = this.isCoarse
        ? 'Drag slider or tap − / + to match the emerald resonance marker'
        : stage.unlocksIndexControl
          ? 'Keys: ← → Lattice Spacing · ↑ ↓ Refractive Index · Match λ ÷ 4'
          : 'Keys: ← → or drag slider to tune Lattice Spacing to λ ÷ 4';
    }

    // 3. Live HUD & Control Deck readouts
    if (state.screen === 'playing') {
      this.hudWavelengthVal.textContent = `${state.currentWavelength.toFixed(1)} ${stage.unit}`;
      const stabPct = Math.round(state.smoothAlignment * 100);
      this.hudStabilityVal.textContent = `${stabPct}%`;
      this.hudStabilityVal.classList.toggle('good', state.smoothAlignment >= LOCK_THRESHOLD);
      this.hudStabilityBar.style.width = `${stabPct}%`;
      this.hudStabilityBar.style.background =
        state.smoothAlignment >= LOCK_THRESHOLD
          ? 'linear-gradient(90deg, #38f2ff, #6effb8)'
          : state.smoothAlignment >= 0.6
            ? 'linear-gradient(90deg, #ffbe3b, #38f2ff)'
            : 'linear-gradient(90deg, #ff5a79, #ffbe3b)';

      const lockPct = Math.round(state.lockProgress * 100);
      this.hudLockVal.textContent = `${lockPct}%`;
      this.hudLockBar.style.width = `${lockPct}%`;

      if (stage.damageRate > 0) {
        const intPct = Math.round(state.coreIntegrity);
        this.hudIntegrityVal.textContent = `${intPct}%`;
        this.hudIntegrityVal.classList.toggle('danger', intPct < 35);
      }

      // Sliders & target resonance markers
      if (document.activeElement !== this.spacingSlider) {
        this.spacingSlider.value = String(state.playerSpacing);
      }
      this.spacingReadout.textContent = `${state.playerSpacing.toFixed(1)} ${stage.unit}`;
      this.spacingHint.textContent = `Target ≈ ${state.targetSpacing.toFixed(1)} ${stage.unit} (λ÷4)`;

      const spFrac =
        (state.targetSpacing - stage.spacingMin) /
        Math.max(0.01, stage.spacingMax - stage.spacingMin);
      this.spacingTargetMarker.style.left = `${Math.max(2, Math.min(98, spFrac * 100))}%`;

      if (stage.unlocksIndexControl) {
        if (document.activeElement !== this.indexSlider) {
          this.indexSlider.value = String(state.playerIndex);
        }
        this.indexReadout.textContent =
          state.playerIndex >= 0
            ? `+${state.playerIndex.toFixed(2)}`
            : state.playerIndex.toFixed(2);
        const idxFrac = (state.targetIndex - -2.2) / (0.6 - -2.2);
        this.indexTargetMarker.style.left = `${Math.max(2, Math.min(98, idxFrac * 100))}%`;
      }

      // Stage 1 interactive tutorial banner
      const showTut =
        state.tutorial.active && !state.tutorial.completed && !state.activePopup;
      this.tutorialBanner.classList.toggle('hidden', !showTut);
      if (showTut) {
        if (state.tutorial.step === 1) {
          this.tutorialText.textContent = `Tutorial 1/2: Slide Lattice Spacing toward ${state.targetSpacing.toFixed(1)} ${stage.unit} (one-quarter of the ${state.currentWavelength.toFixed(0)} ${stage.unit} wavelength) until the hexagonal rings glow emerald!`;
        } else {
          this.tutorialText.textContent =
            'Tutorial 2/2: Harmonic Lock active! Watch the microwaves curve smoothly around the dome and hold steady until Cloak Lock hits 100%!';
        }
      }
    } else {
      this.tutorialBanner.classList.add('hidden');
    }

    // 4. Concept Pop-Up Dialogue
    const popupId = state.activePopup?.id ?? null;
    if (popupId !== this.lastPopupId) {
      this.lastPopupId = popupId;
      if (state.activePopup) {
        this.popupBadge.textContent = state.activePopup.badge;
        this.popupTitle.textContent = state.activePopup.title;
        this.popupSummary.textContent = state.activePopup.summary;
        this.popupTerm.textContent = state.activePopup.plainLanguageTerm;
        this.popupDef.textContent = state.activePopup.plainLanguageDef;
        this.popupApply.textContent = state.activePopup.howToApply;
        this.popupModal.classList.remove('hidden');
      } else {
        this.popupModal.classList.add('hidden');
      }
    }
  }

  showStageClear(stage: StageConfig, stars: number, avgStability: number): void {
    const starIcons = '★'.repeat(stars) + '☆'.repeat(3 - stars);
    this.clearStars.textContent = starIcons;
    this.clearSubtitle.textContent = `Stage ${stage.id}: ${stage.name} Complete`;
    this.clearStats.textContent = `Average Wave Re-emergence: ${Math.round(avgStability * 100)}% · Stability Rating: ${stars}/3 Stars`;

    const card = stage.insightCard;
    this.clearInsightTitle.textContent = card.title;
    this.clearInsightBody.textContent = card.realWorldExample;
    this.clearInsightFact.textContent = card.scienceFact;
    this.clearInsightEveryday.textContent = card.everydayConnection;

    const isLast = stage.id >= STAGES.length;
    this.clearNextBtn.textContent = isLast ? 'Campaign Complete · Replay' : `Next: Stage ${stage.id + 1}`;
  }

  private openStageDrawer(): void {
    const save = this.lastSaveRef;
    this.drawerTitle.textContent = 'Campaign Stages';
    this.drawerBody.innerHTML = '';

    for (let i = 0; i < STAGES.length; i++) {
      const s = STAGES[i];
      const unlocked = !save || s.id <= save.unlockedStage;
      const stars = save?.starsByStage[s.id] ?? 0;
      const item = document.createElement('button');
      item.className = `drawer-card stage-item ${unlocked ? '' : 'locked'}`;
      item.disabled = !unlocked;
      item.innerHTML = `
        <div class="drawer-card-head">
          <span class="stage-num" style="color:${s.accentHex}">Stage ${s.id}</span>
          <span class="stage-stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</span>
        </div>
        <div class="drawer-card-title">${s.name}</div>
        <div class="drawer-card-sub">${s.subtitle}</div>
      `;
      if (unlocked) {
        item.addEventListener('click', () => {
          this.closeDrawer();
          this.handlers.onSelectStage(i);
        });
      }
      this.drawerBody.appendChild(item);
    }

    this.drawerModal.classList.remove('hidden');
    this.handlers.onOpenModalPause(true);
  }

  private openInsightsDrawer(): void {
    const save = this.lastSaveRef;
    this.drawerTitle.textContent = 'Educational Insight Cards';
    this.drawerBody.innerHTML = '';

    for (const s of STAGES) {
      const card = s.insightCard;
      const unlocked = save ? save.unlockedInsights.includes(card.id) : false;
      const el = document.createElement('div');
      el.className = `drawer-card ${unlocked ? '' : 'locked'}`;
      if (unlocked) {
        el.innerHTML = `
          <div class="drawer-card-head">
            <span class="stage-num" style="color:${s.accentHex}">${card.subtitle}</span>
            <span class="badge-unlocked">Unlocked</span>
          </div>
          <div class="drawer-card-title">${card.title}</div>
          <p class="drawer-card-copy">${card.realWorldExample}</p>
          <p class="drawer-card-copy muted"><strong>Why it works:</strong> ${card.scienceFact}</p>
          <p class="drawer-card-copy accent"><strong>Real life:</strong> ${card.everydayConnection}</p>
        `;
      } else {
        el.innerHTML = `
          <div class="drawer-card-head">
            <span class="stage-num">Stage ${s.id} Reward</span>
            <span class="badge-locked">Locked</span>
          </div>
          <div class="drawer-card-title">${card.title}</div>
          <p class="drawer-card-copy muted">Complete Stage ${s.id} (${s.name}) to unlock this real-world physics insight card.</p>
        `;
      }
      this.drawerBody.appendChild(el);
    }

    this.drawerModal.classList.remove('hidden');
    this.handlers.onOpenModalPause(true);
  }

  private openGlossaryDrawer(): void {
    this.drawerTitle.textContent = 'Wave Physics Field Guide';
    this.drawerBody.innerHTML = '';

    for (const entry of GLOSSARY_ENTRIES) {
      const el = document.createElement('div');
      el.className = 'drawer-card';
      el.innerHTML = `
        <div class="drawer-card-title">${entry.term}${entry.pronunciation ? ` <span class="pron">(${entry.pronunciation})</span>` : ''}</div>
        <p class="drawer-card-copy">${entry.simpleDef}</p>
        <p class="drawer-card-copy accent"><strong>Everyday analogy:</strong> ${entry.analogy}</p>
      `;
      this.drawerBody.appendChild(el);
    }

    this.drawerModal.classList.remove('hidden');
    this.handlers.onOpenModalPause(true);
  }

  closeDrawer(): void {
    if (this.drawerModal.classList.contains('hidden')) return;
    this.drawerModal.classList.add('hidden');
    this.handlers.onOpenModalPause(false);
  }
}

function mustEl(id: string): HTMLElement {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing DOM element #${id}`);
  return el;
}
