import {
  COMPARATOR_SOURCES,
  DOCK_ORDER,
  ENERGY_SOURCES,
  TUTORIAL_STEPS,
} from '../data/energyData';
import type { GameAudio } from '../audio/gameAudio';
import type { GridMapScene } from '../scenes/GridMapScene';
import type { GridSim } from '../sim/gridSim';
import type { EnergySourceId, SavedProgress } from '../types';

type ComparatorTab = 'deaths' | 'co2' | 'land' | 'waste';

export class HudController {
  private root: HTMLElement;
  private sim: GridSim;
  private audio: GameAudio;
  private getScene: () => GridMapScene | null;
  private getProgress: () => SavedProgress;

  public selectedBuildSource: EnergySourceId | null = null;
  private inspectedSlotId: string | null = null;
  private compTab: ComparatorTab = 'deaths';

  // Drag state
  private draggingSource: EnergySourceId | null = null;
  private dragStartX = 0;
  private dragStartY = 0;
  private isDraggingActive = false;
  private dragGhostEl: HTMLDivElement | null = null;

  // Persistent DOM sections so rapid telemetry updates never clobber clicks
  private titleLayer!: HTMLDivElement;
  private topHudEl!: HTMLDivElement;
  private bannerStackEl!: HTMLDivElement;
  private inspectorEl!: HTMLDivElement;
  private bottomDockWrapEl!: HTMLDivElement;
  private modalLayerEl!: HTMLDivElement;

  // Cached telemetry value nodes
  private clockTimeEl!: HTMLElement;
  private clockPhaseEl!: HTMLElement;
  private budgetEl!: HTMLElement;
  private speedBtns: HTMLButtonElement[] = [];
  private muteBtn!: HTMLButtonElement;
  private supplyValEl!: HTMLElement;
  private supplyBarEl!: HTMLElement;
  private demandMarkerEl!: HTMLElement;
  private relValEl!: HTMLElement;
  private relBarEl!: HTMLElement;
  private deathsValEl!: HTMLElement;
  private deathsBarEl!: HTMLElement;
  private co2ValEl!: HTMLElement;
  private co2BarEl!: HTMLElement;
  private landValEl!: HTMLElement;
  private landBarEl!: HTMLElement;
  private drBtn!: HTMLButtonElement;
  private drSubEl!: HTMLElement;
  private dockHintEl!: HTMLElement;
  private sourceCards = new Map<EnergySourceId, HTMLButtonElement>();

  // State signatures to avoid redundant modal/banner rebuilds
  private lastScreen = '';
  private lastTutorialStep = -1;
  private lastBlackout = false;
  private lastPopupId: string | null = null;
  private lastComparatorOpen = false;
  private lastCompTab: ComparatorTab = 'deaths';
  private lastInspectorSig = '';

  constructor(
    root: HTMLElement,
    sim: GridSim,
    audio: GameAudio,
    getScene: () => GridMapScene | null,
    getProgress: () => SavedProgress
  ) {
    this.root = root;
    this.sim = sim;
    this.audio = audio;
    this.getScene = getScene;
    this.getProgress = getProgress;

    this.buildShell();
    this.bindGlobalDragListeners();
    this.render();
  }

  public onMapSlotClicked(slotId: string): void {
    this.audio.unlockAndStartBgm();
    if (this.sim.screen !== 'playing') return;

    const slot = this.sim.slots.find((s) => s.id === slotId);
    if (!slot) return;

    if (this.selectedBuildSource) {
      const ok = this.sim.placeSource(slotId, this.selectedBuildSource);
      if (ok) {
        this.selectedBuildSource = null;
        this.inspectedSlotId = null;
        this.getScene()?.setSelectedSlot(null);
      } else {
        this.audio.playSfx('alert', 0.45);
      }
      this.render();
      return;
    }

    if (slot.installed) {
      this.audio.playSfx('click', 0.5);
      this.inspectedSlotId = this.inspectedSlotId === slotId ? null : slotId;
      this.getScene()?.setSelectedSlot(this.inspectedSlotId);
      this.render();
    } else {
      // Empty slot clicked without a source selected: prompt nicely
      this.audio.playSfx('click', 0.4);
      this.inspectedSlotId = null;
      this.getScene()?.setSelectedSlot(null);
      this.dockHintEl.textContent = 'Select or drag a power source below, then place it on a slot!';
      this.render();
    }
  }

  private buildShell(): void {
    this.root.innerHTML = '';

    // 1. Top HUD
    this.topHudEl = document.createElement('div');
    this.topHudEl.className = 'top-hud';
    this.topHudEl.innerHTML = `
      <div class="top-bar-row interactive">
        <div class="hud-group">
          <div class="clock-pill">
            <span id="hud-clock" class="clock-time">06:00</span>
            <span id="hud-phase" class="clock-phase">Morning · Day 1</span>
          </div>
          <div class="speed-btns">
            <button class="icon-btn" data-speed="0" title="Pause">II</button>
            <button class="icon-btn active" data-speed="1" title="Normal Speed">1×</button>
            <button class="icon-btn" data-speed="2" title="Fast Speed">2×</button>
          </div>
          <div id="hud-budget" class="budget-pill">$26B</div>
        </div>
        <div class="hud-group">
          <button id="btn-compare" class="btn-secondary" style="min-height:34px;padding:5px 12px;font-size:13px;">Compare Data</button>
          <button id="btn-mute" class="icon-btn" title="Toggle Audio">SFX</button>
        </div>
      </div>
      <div class="metrics-strip">
        <div class="metric-card">
          <div class="metric-head">
            <span class="metric-label">Supply / Demand</span>
            <span id="m-supply-val" class="metric-value">34 / 30 GW</span>
          </div>
          <div class="metric-bar-bg">
            <div id="m-supply-bar" class="metric-bar-fill" style="width:60%;background:#10b981;"></div>
            <div id="m-demand-mark" class="metric-demand-marker" style="left:50%;"></div>
          </div>
        </div>
        <div class="metric-card">
          <div class="metric-head">
            <span class="metric-label">Reliability</span>
            <span id="m-rel-val" class="metric-value">100%</span>
          </div>
          <div class="metric-bar-bg">
            <div id="m-rel-bar" class="metric-bar-fill" style="width:100%;background:#10b981;"></div>
          </div>
        </div>
        <div class="metric-card">
          <div class="metric-head">
            <span class="metric-label">Deaths / TWh</span>
            <span id="m-deaths-val" class="metric-value">18.2</span>
          </div>
          <div class="metric-bar-bg">
            <div id="m-deaths-bar" class="metric-bar-fill" style="width:74%;background:#ef4444;"></div>
          </div>
        </div>
        <div class="metric-card hide-mobile">
          <div class="metric-head">
            <span class="metric-label">CO₂ (g/kWh)</span>
            <span id="m-co2-val" class="metric-value">720g</span>
          </div>
          <div class="metric-bar-bg">
            <div id="m-co2-bar" class="metric-bar-fill" style="width:85%;background:#f97316;"></div>
          </div>
        </div>
        <div class="metric-card hide-narrow hide-mobile">
          <div class="metric-head">
            <span class="metric-label">Land Use</span>
            <span id="m-land-val" class="metric-value">12 km²</span>
          </div>
          <div class="metric-bar-bg">
            <div id="m-land-bar" class="metric-bar-fill" style="width:20%;background:#38bdf8;"></div>
          </div>
        </div>
      </div>
    `;

    // 2. Banner Stack (Tutorial + Blackout warning)
    this.bannerStackEl = document.createElement('div');
    this.bannerStackEl.className = 'banner-stack';

    const topWrapper = document.createElement('div');
    topWrapper.appendChild(this.topHudEl);
    topWrapper.appendChild(this.bannerStackEl);
    this.root.appendChild(topWrapper);

    // 3. Slot Inspector Popover
    this.inspectorEl = document.createElement('div');
    this.inspectorEl.className = 'slot-inspector interactive';
    this.inspectorEl.style.display = 'none';
    this.root.appendChild(this.inspectorEl);

    // 4. Bottom Build Dock
    this.bottomDockWrapEl = document.createElement('div');
    this.bottomDockWrapEl.className = 'bottom-dock-wrap';

    this.dockHintEl = document.createElement('div');
    this.dockHintEl.className = 'dock-hint';
    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches;
    this.dockHintEl.textContent = isCoarse
      ? 'Tap or drag a power source onto a glowing map slot'
      : 'Drag or click a power source, then click any glowing map slot';
    this.bottomDockWrapEl.appendChild(this.dockHintEl);

    const dock = document.createElement('div');
    dock.className = 'build-dock interactive';

    for (const id of DOCK_ORDER) {
      const def = ENERGY_SOURCES[id];
      const card = document.createElement('button');
      card.className = 'source-card';
      card.type = 'button';
      card.dataset.source = id;

      const deathBadgeColor =
        def.deathsPerTWh <= 0.1
          ? 'background:rgba(16,185,129,0.22);color:#6ee7b7;'
          : def.deathsPerTWh <= 3
          ? 'background:rgba(245,158,11,0.22);color:#fcd34d;'
          : 'background:rgba(239,68,68,0.25);color:#fca5a5;';

      const metricLabel =
        id === 'battery' ? `${def.storageGWh}GWh` : `${def.baseOutputGW} GW`;
      const deathLabel =
        id === 'battery' ? 'Storage' : `${def.deathsPerTWh} d/TWh`;

      card.innerHTML = `
        <img src="${def.spritePath}" alt="${def.name}" draggable="false" />
        <span class="source-name">${def.shortName}</span>
        <div class="source-meta">
          <span class="source-gw">${metricLabel}</span>
          <span class="source-cost">$${def.costB}B</span>
        </div>
        <span class="source-death-pill" style="${deathBadgeColor}">${deathLabel}</span>
      `;

      card.addEventListener('pointerdown', (ev) => {
        this.audio.unlockAndStartBgm();
        if (this.sim.screen !== 'playing') return;
        this.draggingSource = id;
        this.dragStartX = ev.clientX;
        this.dragStartY = ev.clientY;
        this.isDraggingActive = false;
      });

      card.addEventListener('click', () => {
        if (this.isDraggingActive) return;
        this.audio.unlockAndStartBgm();
        this.audio.playSfx('click', 0.5);
        this.selectedBuildSource = this.selectedBuildSource === id ? null : id;
        this.inspectedSlotId = null;
        this.getScene()?.setSelectedSlot(null);
        this.getScene()?.syncSlots();
        this.render();
      });

      this.sourceCards.set(id, card);
      dock.appendChild(card);
    }

    // Demand Response button
    this.drBtn = document.createElement('button');
    this.drBtn.type = 'button';
    this.drBtn.className = 'dr-btn';
    this.drBtn.innerHTML = `
      <span class="dr-title">⚡ Demand<br/>Response</span>
      <span id="dr-sub" class="dr-sub">-18% Peak</span>
    `;
    this.drBtn.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.sim.activateDemandResponse();
    });
    dock.appendChild(this.drBtn);

    this.bottomDockWrapEl.appendChild(dock);
    this.root.appendChild(this.bottomDockWrapEl);

    // 5. Title Layer
    this.titleLayer = document.createElement('div');
    this.titleLayer.className = 'title-backdrop';
    this.root.appendChild(this.titleLayer);

    // 6. Modal Layer
    this.modalLayerEl = document.createElement('div');
    this.modalLayerEl.className = 'modal-backdrop';
    this.modalLayerEl.style.display = 'none';
    this.root.appendChild(this.modalLayerEl);

    // Bind cached DOM refs
    this.clockTimeEl = this.topHudEl.querySelector('#hud-clock')!;
    this.clockPhaseEl = this.topHudEl.querySelector('#hud-phase')!;
    this.budgetEl = this.topHudEl.querySelector('#hud-budget')!;
    this.supplyValEl = this.topHudEl.querySelector('#m-supply-val')!;
    this.supplyBarEl = this.topHudEl.querySelector('#m-supply-bar')!;
    this.demandMarkerEl = this.topHudEl.querySelector('#m-demand-mark')!;
    this.relValEl = this.topHudEl.querySelector('#m-rel-val')!;
    this.relBarEl = this.topHudEl.querySelector('#m-rel-bar')!;
    this.deathsValEl = this.topHudEl.querySelector('#m-deaths-val')!;
    this.deathsBarEl = this.topHudEl.querySelector('#m-deaths-bar')!;
    this.co2ValEl = this.topHudEl.querySelector('#m-co2-val')!;
    this.co2BarEl = this.topHudEl.querySelector('#m-co2-bar')!;
    this.landValEl = this.topHudEl.querySelector('#m-land-val')!;
    this.landBarEl = this.topHudEl.querySelector('#m-land-bar')!;
    this.drSubEl = this.drBtn.querySelector('#dr-sub')!;

    this.speedBtns = Array.from(this.topHudEl.querySelectorAll<HTMLButtonElement>('[data-speed]'));
    for (const btn of this.speedBtns) {
      btn.addEventListener('click', () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx('click', 0.45);
        const spd = Number(btn.dataset.speed) as 0 | 1 | 2;
        this.sim.setSpeed(spd);
      });
    }

    const compareBtn = this.topHudEl.querySelector('#btn-compare') as HTMLButtonElement;
    compareBtn.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('click', 0.5);
      this.sim.setComparatorOpen(!this.sim.comparatorOpen);
    });

    this.muteBtn = this.topHudEl.querySelector('#btn-mute') as HTMLButtonElement;
    this.muteBtn.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      const muted = this.audio.toggleMute();
      this.muteBtn.textContent = muted ? '🔇' : '🔊';
    });
  }

  private bindGlobalDragListeners(): void {
    window.addEventListener('pointermove', (ev) => {
      if (!this.draggingSource) return;
      const dist = Math.hypot(ev.clientX - this.dragStartX, ev.clientY - this.dragStartY);
      if (!this.isDraggingActive && dist > 10) {
        this.isDraggingActive = true;
        this.selectedBuildSource = this.draggingSource;
        this.createDragGhost(this.draggingSource, ev.clientX, ev.clientY);
      }
      if (this.isDraggingActive && this.dragGhostEl) {
        this.dragGhostEl.style.left = `${ev.clientX}px`;
        this.dragGhostEl.style.top = `${ev.clientY}px`;
        this.getScene()?.setDragHoverScreenPos(ev.clientX, ev.clientY);
      }
    });

    window.addEventListener('pointerup', (ev) => {
      if (!this.draggingSource) return;
      const src = this.draggingSource;
      const wasDragging = this.isDraggingActive;
      this.draggingSource = null;
      this.removeDragGhost();

      if (wasDragging) {
        const hitSlotId = this.getScene()?.setDragHoverScreenPos(ev.clientX, ev.clientY) ?? null;
        this.getScene()?.setDragHoverScreenPos(null, null);
        if (hitSlotId) {
          const ok = this.sim.placeSource(hitSlotId, src);
          if (!ok) this.audio.playSfx('alert', 0.45);
        }
        this.selectedBuildSource = null;
        setTimeout(() => {
          this.isDraggingActive = false;
        }, 0);
        this.render();
      }
    });
  }

  private createDragGhost(sourceId: EnergySourceId, x: number, y: number): void {
    this.removeDragGhost();
    const el = document.createElement('div');
    el.className = 'drag-ghost';
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.innerHTML = `<img src="${ENERGY_SOURCES[sourceId].spritePath}" alt="" />`;
    document.body.appendChild(el);
    this.dragGhostEl = el;
  }

  private removeDragGhost(): void {
    if (this.dragGhostEl) {
      this.dragGhostEl.remove();
      this.dragGhostEl = null;
    }
  }

  public render(): void {
    const screen = this.sim.screen;
    const m = this.sim.metrics;

    // Toggle visibility between Title and Gameplay HUD
    const playingOrEnd = screen !== 'title';
    this.topHudEl.style.display = playingOrEnd ? 'flex' : 'none';
    this.bottomDockWrapEl.style.display = screen === 'playing' ? 'flex' : 'none';
    this.bannerStackEl.style.display = screen === 'playing' ? 'flex' : 'none';

    if (screen !== this.lastScreen) {
      this.lastScreen = screen;
      if (screen === 'title') {
        this.renderTitleScreen();
        this.titleLayer.style.display = 'flex';
      } else {
        this.titleLayer.style.display = 'none';
      }
    }

    if (playingOrEnd) {
      this.updateTelemetry();
      this.updateDockCards();
      this.updateBanners();
      this.updateInspector();
    }

    this.updateModalLayer();
  }

  private renderTitleScreen(): void {
    const progress = this.getProgress();
    const bestHtml =
      progress.bestScore > 0
        ? `<div style="font-size:13px;color:#5eead4;margin-bottom:12px;">Best Analyst Record: Grade <b>${progress.bestGrade}</b> · ${progress.bestScore} pts</div>`
        : '';

    this.titleLayer.innerHTML = `
      <div class="title-card">
        <div class="title-eyebrow">Energy Policy &amp; Health Simulator</div>
        <h1 class="title-heading">Clean Grid Forecaster</h1>
        <p class="title-subtitle">
          Public fear often confuses nuclear power with bombs—yet real-world data reveals fossil-fuel air pollution causes thousands of times more deaths per terawatt-hour. Build a safe, reliable 24-hour national power grid!
        </p>
        <div class="title-fact-strip">
          <div class="title-fact-box">
            <div class="title-fact-val" style="color:#f87171;">24.6</div>
            <div class="title-fact-lbl">Coal Deaths / TWh</div>
          </div>
          <div class="title-fact-box">
            <div class="title-fact-val" style="color:#fb923c;">2.8</div>
            <div class="title-fact-lbl">Gas Deaths / TWh</div>
          </div>
          <div class="title-fact-box">
            <div class="title-fact-val" style="color:#2dd4bf;">0.03</div>
            <div class="title-fact-lbl">Nuclear Deaths / TWh</div>
          </div>
        </div>
        ${bestHtml}
        <div class="title-actions">
          <button id="start-btn" class="btn-primary" type="button">Start Forecast</button>
        </div>
      </div>
    `;

    const startBtn = this.titleLayer.querySelector('#start-btn') as HTMLButtonElement;
    startBtn.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('success', 0.65);
      this.sim.startGame();
    });
  }

  private updateTelemetry(): void {
    const m = this.sim.metrics;
    const hr = Math.floor(m.clockHour);
    const min = Math.floor((m.clockHour - hr) * 60);
    this.clockTimeEl.textContent = `${String(hr).padStart(2, '0')}:${String(min).padStart(2, '0')}`;

    let phase = 'Night';
    if (hr >= 6 && hr < 12) phase = 'Morning';
    else if (hr >= 12 && hr < 17) phase = 'Midday';
    else if (hr >= 17 && hr < 21) phase = 'Evening Peak';
    this.clockPhaseEl.textContent = `${phase} · Day ${m.dayNumber}`;

    this.budgetEl.textContent = `$${m.budgetB}B`;

    for (const btn of this.speedBtns) {
      btn.classList.toggle('active', Number(btn.dataset.speed) === this.sim.speed);
    }
    this.muteBtn.textContent = this.audio.isMuted() ? 'Muted' : 'SFX';

    // Supply vs Demand bar (scale 0..75 GW)
    const maxGW = 75;
    this.supplyValEl.textContent = `${m.supplyGW.toFixed(1)} / ${m.demandGW.toFixed(1)} GW`;
    const supplyPct = Math.min(100, (m.supplyGW / maxGW) * 100);
    const demandPct = Math.min(98, (m.demandGW / maxGW) * 100);
    this.supplyBarEl.style.width = `${supplyPct}%`;
    this.supplyBarEl.style.backgroundColor =
      m.supplyGW + 0.1 < m.demandGW ? '#f43f5e' : '#10b981';
    this.demandMarkerEl.style.left = `${demandPct}%`;

    // Reliability
    this.relValEl.textContent = `${m.reliabilityPct.toFixed(1)}%`;
    this.relBarEl.style.width = `${Math.max(0, Math.min(100, m.reliabilityPct))}%`;
    this.relBarEl.style.backgroundColor =
      m.reliabilityPct >= 95 ? '#10b981' : m.reliabilityPct >= 85 ? '#f59e0b' : '#f43f5e';

    // Deaths / TWh (lower is better!)
    this.deathsValEl.textContent = `${m.deathsPerTWh.toFixed(2)}`;
    const dPct = Math.min(100, (m.deathsPerTWh / 25) * 100);
    this.deathsBarEl.style.width = `${Math.max(3, dPct)}%`;
    this.deathsBarEl.style.backgroundColor =
      m.deathsPerTWh <= 0.5 ? '#10b981' : m.deathsPerTWh <= 3.5 ? '#f59e0b' : '#ef4444';

    // CO2
    this.co2ValEl.textContent = `${m.co2PerKWh}g`;
    this.co2BarEl.style.width = `${Math.max(3, Math.min(100, (m.co2PerKWh / 820) * 100))}%`;
    this.co2BarEl.style.backgroundColor =
      m.co2PerKWh <= 60 ? '#10b981' : m.co2PerKWh <= 250 ? '#f59e0b' : '#f97316';

    // Land
    this.landValEl.textContent = `${m.landKm2PerTWh.toFixed(1)} km²`;
    this.landBarEl.style.width = `${Math.max(4, Math.min(100, (m.landKm2PerTWh / 100) * 100))}%`;

    // Demand Response button state
    if (m.demandResponseActive) {
      this.drBtn.classList.add('active');
      this.drBtn.disabled = true;
      this.drSubEl.textContent = `Active (${m.demandResponseLeftHours.toFixed(1)}h)`;
    } else if (m.demandResponseCooldownHours > 0) {
      this.drBtn.classList.remove('active');
      this.drBtn.disabled = true;
      this.drSubEl.textContent = `Ready in ${m.demandResponseCooldownHours.toFixed(1)}h`;
    } else {
      this.drBtn.classList.remove('active');
      this.drBtn.disabled = false;
      this.drSubEl.textContent = '-18% Peak';
    }
  }

  private updateDockCards(): void {
    const budget = this.sim.metrics.budgetB;
    for (const [id, card] of this.sourceCards.entries()) {
      const def = ENERGY_SOURCES[id];
      card.classList.toggle('selected', this.selectedBuildSource === id);
      card.classList.toggle('unaffordable', budget < def.costB);
    }

    if (this.selectedBuildSource) {
      const def = ENERGY_SOURCES[this.selectedBuildSource];
      this.dockHintEl.textContent = `Placing ${def.name} ($${def.costB}B) — Tap any map slot! (${def.shortDesc})`;
    }
  }

  private updateBanners(): void {
    const step = this.sim.tutorialStep;
    const blackout = this.sim.metrics.isBlackout;
    if (step === this.lastTutorialStep && blackout === this.lastBlackout) return;
    this.lastTutorialStep = step;
    this.lastBlackout = blackout;

    this.bannerStackEl.innerHTML = '';

    if (blackout) {
      const warn = document.createElement('div');
      warn.className = 'blackout-banner interactive';
      warn.textContent =
        '⚡ ROLLING BLACKOUT! Supply is below demand — add Nuclear/Hydro, Batteries, or activate Demand Response!';
      this.bannerStackEl.appendChild(warn);
    }

    if (step < TUTORIAL_STEPS.length) {
      const t = TUTORIAL_STEPS[step];
      const box = document.createElement('div');
      box.className = 'tutorial-banner interactive';
      box.innerHTML = `
        <div>
          <div class="tutorial-step-tag">${t.title}</div>
          <div class="tutorial-text">${t.text}</div>
        </div>
        <div style="display:flex;gap:6px;flex-shrink:0;">
          ${step < 2 ? `<button id="tut-next" class="btn-secondary" style="min-height:36px;padding:6px 12px;font-size:12px;">Next</button>` : ''}
          <button id="tut-skip" class="btn-secondary" style="min-height:36px;padding:6px 10px;font-size:12px;">Dismiss</button>
        </div>
      `;
      box.querySelector('#tut-next')?.addEventListener('click', () => {
        this.audio.playSfx('click', 0.45);
        this.sim.advanceTutorial(step + 1);
      });
      box.querySelector('#tut-skip')?.addEventListener('click', () => {
        this.audio.playSfx('click', 0.45);
        this.sim.skipTutorial();
      });
      this.bannerStackEl.appendChild(box);
    }
  }

  private updateInspector(): void {
    if (!this.inspectedSlotId || this.sim.screen !== 'playing') {
      if (this.lastInspectorSig !== '') {
        this.lastInspectorSig = '';
        this.inspectorEl.style.display = 'none';
      }
      return;
    }

    const slot = this.sim.slots.find((s) => s.id === this.inspectedSlotId);
    if (!slot || !slot.installed) {
      this.inspectedSlotId = null;
      this.lastInspectorSig = '';
      this.inspectorEl.style.display = 'none';
      return;
    }

    const def = ENERGY_SOURCES[slot.installed];
    const upgCost = this.sim.getUpgradeCost(slot);
    const refund = this.sim.getSlotCost(slot);
    const sig = `${slot.id}:${slot.installed}:${slot.upgraded}:${slot.currentOutputGW.toFixed(1)}:${this.sim.metrics.budgetB}`;
    if (sig === this.lastInspectorSig) return;
    this.lastInspectorSig = sig;

    this.inspectorEl.style.display = 'block';
    const canUpgrade = !slot.upgraded && this.sim.metrics.budgetB >= upgCost;

    this.inspectorEl.innerHTML = `
      <div class="inspector-header">
        <div>
          <div class="inspector-title">${def.name} ${slot.upgraded ? '★' : ''}</div>
          <div class="inspector-region">${slot.name} · ${slot.regionLabel}</div>
        </div>
        <button id="insp-close" class="icon-btn" type="button">✕</button>
      </div>
      <div class="inspector-stats">
        <div class="inspector-stat-box">
          <div class="inspector-stat-val" style="color:#38bdf8;">${slot.currentOutputGW.toFixed(1)} GW</div>
          <div class="inspector-stat-lbl">Live Output</div>
        </div>
        <div class="inspector-stat-box">
          <div class="inspector-stat-val" style="color:${def.deathsPerTWh <= 0.1 ? '#34d399' : '#f87171'};">${def.deathsPerTWh}</div>
          <div class="inspector-stat-lbl">Deaths / TWh</div>
        </div>
        <div class="inspector-stat-box">
          <div class="inspector-stat-val">${def.co2PerKWh}g</div>
          <div class="inspector-stat-lbl">CO₂ / kWh</div>
        </div>
      </div>
      <div style="font-size:12px;color:#cbd5e1;margin-bottom:10px;line-height:1.35;">${def.kidTooltip}</div>
      <div class="inspector-actions">
        <button id="insp-upg" class="btn-secondary" type="button" ${canUpgrade ? '' : 'disabled'} style="${canUpgrade ? 'border-color:#38bdf8;color:#38bdf8;' : 'opacity:0.5;'}">
          ${slot.upgraded ? 'Max Upgraded' : `Upgrade +50% ($${upgCost}B)`}
        </button>
        <button id="insp-rem" class="btn-secondary" type="button" style="border-color:#f43f5e;color:#fda4af;">
          Remove (+$${refund}B)
        </button>
      </div>
    `;

    this.inspectorEl.querySelector('#insp-close')?.addEventListener('click', () => {
      this.inspectedSlotId = null;
      this.getScene()?.setSelectedSlot(null);
      this.render();
    });
    this.inspectorEl.querySelector('#insp-upg')?.addEventListener('click', () => {
      this.sim.upgradeSlot(slot.id);
    });
    this.inspectorEl.querySelector('#insp-rem')?.addEventListener('click', () => {
      this.sim.removeSource(slot.id);
      this.inspectedSlotId = null;
      this.getScene()?.setSelectedSlot(null);
      this.render();
    });
  }

  private updateModalLayer(): void {
    const popup = this.sim.activePopup;
    const compOpen = this.sim.comparatorOpen;
    const isGameOver = this.sim.screen === 'gameover';

    const desiredPopupId = popup?.id ?? null;
    if (
      desiredPopupId === this.lastPopupId &&
      compOpen === this.lastComparatorOpen &&
      this.compTab === this.lastCompTab &&
      (!isGameOver || this.modalLayerEl.dataset.mode === 'gameover')
    ) {
      return;
    }

    this.lastPopupId = desiredPopupId;
    this.lastComparatorOpen = compOpen;
    this.lastCompTab = this.compTab;

    if (isGameOver) {
      this.modalLayerEl.dataset.mode = 'gameover';
      this.modalLayerEl.style.display = 'flex';
      this.renderGameOverModal();
      return;
    }

    if (popup) {
      this.modalLayerEl.dataset.mode = 'popup';
      this.modalLayerEl.style.display = 'flex';
      this.modalLayerEl.innerHTML = `
        <div class="modal-card compact">
          <div class="modal-badge" style="background:${popup.badgeColor}28;color:${popup.badgeColor};border:1px solid ${popup.badgeColor}66;">${popup.badge}</div>
          <h2 class="modal-title">${popup.title}</h2>
          <p class="modal-body" style="margin-top:10px;">${popup.body}</p>
          <div class="fun-fact-box"><b>Real-World Data:</b> ${popup.funFact}</div>
          <div style="display:flex;justify-content:flex-end;gap:10px;">
            <button id="popup-ok" class="btn-primary" type="button" style="font-size:15px;padding:10px 22px;min-height:44px;">Got It!</button>
          </div>
        </div>
      `;
      this.modalLayerEl.querySelector('#popup-ok')?.addEventListener('click', () => {
        this.audio.playSfx('click', 0.5);
        this.sim.dismissPopup();
      });
      return;
    }

    if (compOpen) {
      this.modalLayerEl.dataset.mode = 'comparator';
      this.modalLayerEl.style.display = 'flex';
      this.renderComparatorModal();
      return;
    }

    this.modalLayerEl.dataset.mode = '';
    this.modalLayerEl.style.display = 'none';
  }

  private renderComparatorModal(): void {
    const tab = this.compTab;

    let headingNote = '';
    if (tab === 'deaths') {
      headingNote =
        'Deaths per terawatt-hour (TWh) include both power-plant accidents and everyday air-pollution illnesses. Notice how Coal (24.6) and Gas (2.8) cause vastly more deaths than Nuclear (0.03), Wind (0.04), and Solar (0.02) combined!';
    } else if (tab === 'co2') {
      headingNote =
        'Lifecycle CO₂ emissions (grams per kWh) measure climate impact from mining, construction, and fuel burning. Nuclear, Wind, Hydro, and Solar are all ultra-low-carbon.';
    } else if (tab === 'land') {
      headingNote =
        'Land footprint (km² per TWh/year): Because atomic fission packs millions of times more energy per gram than chemical fuel or sunlight, Nuclear uses the tiniest land area of any source!';
    } else {
      headingNote =
        'Waste & Baseload: Fossil fuels dump millions of tons of smoke and ash into the air. Nuclear waste is tiny, solid ceramic sealed in dry steel casks—never released into the air.';
    }

    const rowsHtml = COMPARATOR_SOURCES.map((id) => {
      const def = ENERGY_SOURCES[id];
      let valStr = '';
      let pct = 0;
      let barCol = def.color;

      if (tab === 'deaths') {
        valStr = `${def.deathsPerTWh}`;
        pct = Math.max(1.5, (def.deathsPerTWh / 25) * 100);
        barCol = def.deathsPerTWh <= 0.1 ? '#10b981' : def.deathsPerTWh <= 3 ? '#f59e0b' : '#ef4444';
      } else if (tab === 'co2') {
        valStr = `${def.co2PerKWh}g`;
        pct = Math.max(2, (def.co2PerKWh / 820) * 100);
        barCol = def.co2PerKWh <= 50 ? '#10b981' : def.co2PerKWh <= 500 ? '#f59e0b' : '#ef4444';
      } else if (tab === 'land') {
        valStr = `${def.landKm2PerTWh} km²`;
        pct = Math.max(2, (def.landKm2PerTWh / 100) * 100);
        barCol = def.landKm2PerTWh <= 5 ? '#14b8a6' : '#38bdf8';
      } else {
        valStr = def.isBaseload ? '24/7 Base' : 'Variable';
        pct = Math.max(5, def.wasteScore);
        barCol = def.wasteScore <= 15 ? '#10b981' : def.wasteScore <= 60 ? '#f59e0b' : '#ef4444';
      }

      return `
        <div class="comp-row">
          <div class="comp-src">
            <img src="${def.spritePath}" alt="${def.shortName}" />
            <span>${def.shortName}</span>
          </div>
          <div class="comp-bar-track">
            <div class="comp-bar-fill" style="width:${pct}%;background:${barCol};"></div>
          </div>
          <div class="comp-val">${valStr}</div>
        </div>
      `;
    }).join('');

    this.modalLayerEl.innerHTML = `
      <div class="modal-card">
        <div class="modal-header">
          <div>
            <div class="modal-badge" style="background:rgba(56,189,248,0.2);color:#38bdf8;border:1px solid rgba(56,189,248,0.5);">Real-World Energy Audit</div>
            <h2 class="modal-title">Energy Source Comparator</h2>
          </div>
          <button id="comp-close" class="icon-btn" type="button">✕</button>
        </div>
        <div class="comp-tabs">
          <button class="comp-tab ${tab === 'deaths' ? 'active' : ''}" data-tab="deaths">Deaths / TWh</button>
          <button class="comp-tab ${tab === 'co2' ? 'active' : ''}" data-tab="co2">CO₂ Emissions</button>
          <button class="comp-tab ${tab === 'land' ? 'active' : ''}" data-tab="land">Land Footprint</button>
          <button class="comp-tab ${tab === 'waste' ? 'active' : ''}" data-tab="waste">Waste &amp; Baseload</button>
        </div>
        <div>${rowsHtml}</div>
        <div class="comp-note">${headingNote}</div>
        <div style="display:flex;justify-content:flex-end;margin-top:14px;">
          <button id="comp-done" class="btn-primary" type="button" style="font-size:15px;padding:10px 22px;min-height:44px;">Back to Grid</button>
        </div>
      </div>
    `;

    this.modalLayerEl.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.audio.playSfx('click', 0.45);
        this.compTab = btn.dataset.tab as ComparatorTab;
        this.render();
      });
    });

    const closeFn = () => {
      this.audio.playSfx('click', 0.45);
      this.sim.setComparatorOpen(false);
    };
    this.modalLayerEl.querySelector('#comp-close')?.addEventListener('click', closeFn);
    this.modalLayerEl.querySelector('#comp-done')?.addEventListener('click', closeFn);
  }

  private renderGameOverModal(): void {
    const m = this.sim.metrics;
    const isCollapse = m.endReason === 'collapse';

    const gradeColors: Record<string, string> = {
      S: '#10b981',
      A: '#38bdf8',
      B: '#f59e0b',
      C: '#f43f5e',
    };
    const col = isCollapse ? '#f43f5e' : gradeColors[m.grade] ?? '#38bdf8';

    // Build mini 24h Supply vs Demand SVG chart
    const hist = this.sim.history;
    const svgW = 420;
    const svgH = 92;
    const maxVal = 70;
    const ptsSupply = hist
      .map((s, i) => {
        const x = hist.length > 1 ? (i / (hist.length - 1)) * svgW : 0;
        const y = svgH - Math.min(1, s.supplyGW / maxVal) * (svgH - 12) - 6;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
    const ptsDemand = hist
      .map((s, i) => {
        const x = hist.length > 1 ? (i / (hist.length - 1)) * svgW : 0;
        const y = svgH - Math.min(1, s.demandGW / maxVal) * (svgH - 12) - 6;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');

    const headline = isCollapse
      ? 'Grid Collapse — Rolling Blackouts Overwhelmed the Network'
      : m.grade === 'S'
      ? 'Certified Clean Energy Analyst (Grade S)!'
      : m.grade === 'A'
      ? 'Strong Clean Grid Forecast (Grade A)!'
      : '24-Hour Forecast Complete!';

    const feedback = isCollapse
      ? 'Electricity demand exceeded your supply for too long. Try placing steady 24/7 Nuclear or Hydro baseload plus a Battery Bank before retiring coal!'
      : m.deathsPerTWh <= 0.5 && m.reliabilityPct >= 95
      ? 'Outstanding! You eliminated fossil-fuel air pollution while keeping the lights on through the evening peak—saving thousands of lives per TWh.'
      : 'Good progress! To reach Grade S, retire remaining Coal/Gas plants to bring Deaths/TWh under 0.5 while keeping Reliability ≥ 95%.';

    this.modalLayerEl.innerHTML = `
      <div class="modal-card compact">
        <div class="grade-banner">
          <div class="grade-circle" style="background:${col}28;color:${col};border:3px solid ${col};">
            ${isCollapse ? '!' : m.grade}
          </div>
          <div>
            <h2 class="modal-title" style="font-size:20px;">${headline}</h2>
            <div style="font-size:13px;color:#cbd5e1;margin-top:4px;">Score: <b style="color:#ffffff;">${m.score} pts</b></div>
          </div>
        </div>
        <div class="summary-grid">
          <div class="summary-tile">
            <div class="summary-tile-lbl">Grid Reliability</div>
            <div class="summary-tile-val" style="color:${m.reliabilityPct >= 95 ? '#34d399' : '#fbbf24'};">${m.reliabilityPct.toFixed(1)}%</div>
          </div>
          <div class="summary-tile">
            <div class="summary-tile-lbl">Final Deaths / TWh</div>
            <div class="summary-tile-val" style="color:${m.deathsPerTWh <= 0.5 ? '#34d399' : '#f87171'};">${m.deathsPerTWh.toFixed(2)}</div>
          </div>
          <div class="summary-tile">
            <div class="summary-tile-lbl">CO₂ Intensity</div>
            <div class="summary-tile-val">${m.co2PerKWh} g/kWh</div>
          </div>
          <div class="summary-tile">
            <div class="summary-tile-lbl">Land Footprint</div>
            <div class="summary-tile-val">${m.landKm2PerTWh.toFixed(1)} km²</div>
          </div>
        </div>
        <div style="background:rgba(30,41,59,0.85);border-radius:10px;padding:8px 10px;margin-bottom:12px;">
          <div style="display:flex;justify-content:space-between;font-size:11px;color:#94a3b8;margin-bottom:4px;">
            <span>24h Supply (teal) vs Demand (amber)</span>
            <span>06:00 → 06:00</span>
          </div>
          <svg viewBox="0 0 ${svgW} ${svgH}" style="width:100%;height:76px;display:block;">
            <polyline fill="none" stroke="#f59e0b" stroke-width="2.5" stroke-dasharray="5,4" points="${ptsDemand}" />
            <polyline fill="none" stroke="#14b8a6" stroke-width="3" points="${ptsSupply}" />
          </svg>
        </div>
        <p class="modal-body" style="font-size:14px;">${feedback}</p>
        <div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:flex-end;">
          ${!isCollapse ? `<button id="btn-sandbox" class="btn-secondary" type="button">Continue Multi-Day</button>` : ''}
          <button id="btn-retry" class="btn-primary" type="button" style="font-size:15px;padding:10px 22px;min-height:44px;">New Forecast</button>
        </div>
      </div>
    `;

    this.modalLayerEl.querySelector('#btn-sandbox')?.addEventListener('click', () => {
      this.audio.playSfx('click', 0.5);
      this.sim.continueSandbox();
    });
    this.modalLayerEl.querySelector('#btn-retry')?.addEventListener('click', () => {
      this.audio.playSfx('click', 0.5);
      this.sim.startGame();
    });
  }
}
