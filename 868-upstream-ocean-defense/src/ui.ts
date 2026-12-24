import { TOOL_ORDER, TOOLS } from './config';
import { WatershedSimulation } from './simulation';
import { EduPopup, SaveRecord, ToolId } from './types';

export interface UiCallbacks {
  onStart: () => void;
  onRestart: () => void;
  onSelectTool: (tool: ToolId) => void;
  onDragStart: (tool: ToolId, clientX: number, clientY: number) => void;
  onToggleSpeed: () => void;
  onTogglePause: () => void;
  onToggleMute: () => boolean;
  onOpenGuide: () => void;
  onCloseEdu: () => void;
  onSkipTutorial: () => void;
  onFinishTutorial: () => void;
}

export class GameUiController {
  private topHud = document.getElementById('top-hud')!;
  private bottomArea = document.getElementById('bottom-area')!;
  private titleOverlay = document.getElementById('title-overlay')!;
  private titleBest = document.getElementById('title-best-record')!;
  private toolDock = document.getElementById('tool-dock')!;

  private hudBudget = document.getElementById('hud-budget')!;
  private hudTons = document.getElementById('hud-tons')!;
  private hudRoi = document.getElementById('hud-roi')!;
  private hudOceanFill = document.getElementById('hud-ocean-fill')!;
  private hudOceanPct = document.getElementById('hud-ocean-pct')!;
  private hudQuarter = document.getElementById('hud-quarter')!;
  private hudTimer = document.getElementById('hud-timer')!;
  private hudGrantTarget = document.getElementById('hud-grant-target')!;
  private hudUpkeep = document.getElementById('hud-upkeep')!;
  private hudHintText = document.getElementById('hud-hint-text')!;

  private btnSpeed = document.getElementById('btn-speed')!;
  private btnPause = document.getElementById('btn-pause')!;
  private btnMute = document.getElementById('btn-mute')!;
  private btnGuide = document.getElementById('btn-guide')!;

  private tutorialBanner = document.getElementById('tutorial-banner')!;
  private tutorialText = document.getElementById('tutorial-text')!;
  private btnTutNext = document.getElementById('btn-tut-next')!;
  private btnTutSkip = document.getElementById('btn-tut-skip')!;
  private stormBanner = document.getElementById('storm-banner')!;
  private stormText = document.getElementById('storm-text')!;
  private grantBanner = document.getElementById('grant-banner')!;
  private grantText = document.getElementById('grant-text')!;

  private eduModal = document.getElementById('edu-modal')!;
  private eduBadge = document.getElementById('edu-badge')!;
  private eduTitle = document.getElementById('edu-title')!;
  private eduBody = document.getElementById('edu-body')!;
  private eduGlossary = document.getElementById('edu-glossary')!;
  private eduRealWorld = document.getElementById('edu-realworld')!;
  private btnEduClose = document.getElementById('btn-edu-close')!;

  private endModal = document.getElementById('end-modal')!;
  private endBadge = document.getElementById('end-badge')!;
  private endTitle = document.getElementById('end-title')!;
  private endSub = document.getElementById('end-sub')!;
  private endMetrics = document.getElementById('end-metrics')!;
  private endTakeaway = document.getElementById('end-takeaway')!;

  private toolButtons = new Map<ToolId, HTMLButtonElement>();
  private grantBannerTimeout: number | null = null;
  private isTouch = false;

  constructor(private callbacks: UiCallbacks) {
    this.isTouch = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    this.hudHintText.textContent = this.isTouch
      ? '• Tap or drag a tool onto glowing slots'
      : '• Click or drag a tool onto glowing map slots (Keys 1-4)';

    this.buildToolDock();
    this.bindEvents();
  }

  private buildToolDock(): void {
    this.toolDock.innerHTML = '';
    for (const id of TOOL_ORDER) {
      const cfg = TOOLS[id];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tool-card';
      btn.dataset.tool = id;
      btn.title = cfg.summary;
      btn.innerHTML = `
        <img class="tool-icon" src="${cfg.spritePath}" alt="${cfg.name}" draggable="false" />
        <div class="tool-meta">
          <span class="tool-name">${cfg.name}</span>
          <span class="tool-cost">$${cfg.cost} <small style="color:#9ec5db;">($${cfg.upkeep}/Q)</small></span>
          <span class="tool-roi ${cfg.roiTier === 'low' ? 'low' : 'high'}">${cfg.roiLabel}</span>
        </div>
      `;

      // Support both click-to-select AND click-and-drag onto map
      let startX = 0;
      let startY = 0;
      let dragging = false;

      btn.addEventListener('pointerdown', (e) => {
        startX = e.clientX;
        startY = e.clientY;
        dragging = false;
        const onMove = (me: PointerEvent) => {
          if (!dragging && Math.hypot(me.clientX - startX, me.clientY - startY) > 10) {
            dragging = true;
            this.callbacks.onDragStart(id, me.clientX, me.clientY);
          }
        };
        const onUp = () => {
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
          window.removeEventListener('pointercancel', onUp);
          if (!dragging) {
            this.callbacks.onSelectTool(id);
          }
        };
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
        window.addEventListener('pointercancel', onUp);
      });

      this.toolDock.appendChild(btn);
      this.toolButtons.set(id, btn);
    }
  }

  private bindEvents(): void {
    document.getElementById('btn-start')!.addEventListener('click', () => this.callbacks.onStart());
    document.getElementById('btn-restart')!.addEventListener('click', () => this.callbacks.onRestart());
    this.btnSpeed.addEventListener('click', () => this.callbacks.onToggleSpeed());
    this.btnPause.addEventListener('click', () => this.callbacks.onTogglePause());
    this.btnMute.addEventListener('click', () => {
      const muted = this.callbacks.onToggleMute();
      this.setMuteVisual(muted);
    });
    this.btnGuide.addEventListener('click', () => this.callbacks.onOpenGuide());
    this.btnEduClose.addEventListener('click', () => {
      this.hideEduPopup();
      this.callbacks.onCloseEdu();
    });
    this.btnTutSkip.addEventListener('click', () => this.callbacks.onSkipTutorial());
    this.btnTutNext.addEventListener('click', () => this.callbacks.onFinishTutorial());
  }

  setMuteVisual(muted: boolean): void {
    this.btnMute.textContent = muted ? 'Muted' : 'Sound';
    this.btnMute.classList.toggle('active', !muted);
  }

  showBestRecord(record: SaveRecord): void {
    if (record.bestTonsPrevented > 0) {
      this.titleBest.textContent = `Personal Best: ${record.bestTonsPrevented.toFixed(0)} tons prevented • Peak ROI: ${record.bestRoi.toFixed(1)} t/$1k`;
    } else {
      this.titleBest.textContent = 'Interactive tutorial included • Saves your conservation record';
    }
  }

  sync(sim: WatershedSimulation): void {
    const playing = sim.screen === 'playing';
    this.titleOverlay.classList.toggle('hidden', sim.screen !== 'title');
    this.topHud.style.display = playing ? 'flex' : 'none';
    this.bottomArea.style.display = playing ? 'flex' : 'none';

    if (!playing) {
      this.tutorialBanner.style.display = 'none';
      this.stormBanner.style.display = 'none';
      return;
    }

    this.hudBudget.textContent = `$${Math.round(sim.budget)}`;
    this.hudTons.textContent = `${sim.tonsPrevented.toFixed(1)} t`;
    this.hudRoi.textContent = `${sim.getRoiTonsPer1k().toFixed(1)} t/$1k`;

    const pct = Math.round(sim.oceanPlasticPct);
    this.hudOceanPct.textContent = `${pct}%`;
    this.hudOceanPct.classList.toggle('ocean-warn', pct >= 60);
    this.hudOceanFill.style.width = `${Math.min(100, pct)}%`;

    this.hudQuarter.textContent = sim.getSeasonLabel();
    this.hudTimer.textContent = `${Math.ceil(Math.max(0, sim.quarterTimer))}s left`;

    this.btnSpeed.textContent = `${sim.speedMultiplier}×`;
    this.btnSpeed.classList.toggle('active', sim.speedMultiplier > 1);
    this.btnPause.textContent = sim.paused ? 'Resume' : 'Pause';
    this.btnPause.classList.toggle('active', sim.paused);

    const nextGrant = sim.getNextGrant();
    this.hudGrantTarget.textContent = nextGrant
      ? `${nextGrant.targetTons} t (+$${nextGrant.bonus})`
      : 'All Grants Earned!';
    this.hudUpkeep.textContent = `$${sim.getUpkeepPerQuarter()}/Q`;

    // Sync tool cards
    for (const id of TOOL_ORDER) {
      const btn = this.toolButtons.get(id)!;
      const cfg = TOOLS[id];
      btn.classList.toggle('selected', sim.selectedTool === id);
      btn.classList.toggle('cant-afford', sim.budget < cfg.cost);
      const pulse =
        (sim.tutorialStep === 1 && id === 'interceptor') ||
        (sim.tutorialStep === 2 && id === 'municipal');
      btn.classList.toggle('tutorial-pulse', pulse);
    }

    // Tutorial banner
    if (sim.tutorialStep === 1) {
      this.tutorialBanner.style.display = 'flex';
      this.btnTutNext.style.display = 'none';
      this.tutorialText.innerHTML =
        '<strong>Step 1 / 3:</strong> Place a <strong>Solar Interceptor</strong> on any glowing <strong>River Mouth</strong> to catch macro-plastics before they reach the ocean!';
    } else if (sim.tutorialStep === 2) {
      this.tutorialBanner.style.display = 'flex';
      this.btnTutNext.style.display = 'none';
      this.tutorialText.innerHTML =
        '<strong>Step 2 / 3:</strong> Now place a <strong>Municipal Waste Hub</strong> at an inland city to stop plastic entering the river at its source!';
    } else if (sim.tutorialStep === 3) {
      this.tutorialBanner.style.display = 'flex';
      this.btnTutNext.style.display = 'inline-flex';
      this.tutorialText.innerHTML =
        '<strong>Step 3 / 3:</strong> Great strategy! Watch for <strong>Storm Surges</strong> (click a built unit again to upgrade to Lv2) and unlock <strong>Municipal Grants</strong>!';
    } else {
      this.tutorialBanner.style.display = 'none';
    }

    // Storm banner
    if (sim.stormActive) {
      this.stormBanner.style.display = 'flex';
      this.stormText.textContent = '⚡ STORM SURGE ACTIVE! River plastic flow doubled — upgrade River Interceptors if needed!';
    } else if (sim.stormWarning) {
      this.stormBanner.style.display = 'flex';
      this.stormText.textContent = '🌧️ Storm Surge Approaching! Heavy rain will double river debris next quarter.';
    } else {
      this.stormBanner.style.display = 'none';
    }
  }

  showGrantBanner(text: string): void {
    this.grantText.textContent = text;
    this.grantBanner.style.display = 'flex';
    if (this.grantBannerTimeout) window.clearTimeout(this.grantBannerTimeout);
    this.grantBannerTimeout = window.setTimeout(() => {
      this.grantBanner.style.display = 'none';
    }, 4500);
  }

  showEduPopup(popup: EduPopup): void {
    this.eduBadge.textContent = popup.badge;
    this.eduTitle.textContent = popup.title;
    this.eduBody.textContent = popup.body;
    this.eduGlossary.innerHTML = `<strong>Plain-Language Term — ${popup.glossaryTerm}:</strong> ${popup.glossaryDef}`;
    this.eduRealWorld.innerHTML = `<strong>Real-World Connection:</strong> ${popup.realWorld}`;
    this.eduModal.classList.remove('hidden');
  }

  hideEduPopup(): void {
    this.eduModal.classList.add('hidden');
  }

  showEndModal(sim: WatershedSimulation, won: boolean, stars: number): void {
    this.endModal.classList.remove('hidden');
    this.endBadge.textContent = won ? `Campaign Complete • ${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}` : 'Ocean Gyre Overwhelmed';
    this.endTitle.textContent = won ? 'Watershed Protected!' : 'Ocean Plastic Reached 100%';
    this.endSub.textContent = won
      ? 'You guided the coastal watershed through 8 quarters and storm surges, preventing massive plastic pollution from scattering into the Pacific Gyre.'
      : 'Too much plastic escaped past the river mouths and broke into micro-plastics at sea. Try investing earlier in River Interceptors and Packaging Redesign!';

    const roi = sim.getRoiTonsPer1k();
    const upstreamShare =
      sim.totalSpent > 0 ? Math.round((sim.upstreamSpent / sim.totalSpent) * 100) : 100;

    this.endMetrics.innerHTML = `
      <div class="summary-item"><div class="k">Total Plastic Prevented</div><div class="v" style="color:#2dd4bf;">${sim.tonsPrevented.toFixed(1)} t</div></div>
      <div class="summary-item"><div class="k">Cleanup ROI</div><div class="v" style="color:#fbbf24;">${roi.toFixed(1)} t/$1k</div></div>
      <div class="summary-item"><div class="k">Final Ocean Plastic</div><div class="v" style="color:${sim.oceanPlasticPct < 45 ? '#4ade80' : '#fb7185'};">${Math.round(sim.oceanPlasticPct)}%</div></div>
      <div class="summary-item"><div class="k">Upstream Budget Share</div><div class="v" style="color:#38bdf8;">${upstreamShare}%</div></div>
    `;

    this.endTakeaway.innerHTML =
      upstreamShare >= 75
        ? '<strong>Key Takeaway:</strong> Awesome upstream strategy! By focusing your budget on river mouths, city waste collection, and packaging redesign, you achieved a strong Return on Investment (ROI) instead of chasing scattered micro-plastics at sea.'
        : '<strong>Key Takeaway:</strong> You spent a large share on open-ocean booms. Next run, try stopping plastic at the river mouths and redesigning packaging upstream first to boost your tons prevented per dollar!';
  }

  hideEndModal(): void {
    this.endModal.classList.add('hidden');
  }
}
