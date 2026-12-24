import { GLOSSARY_ITEMS, LAND_CONFIGS, TOOL_LIST, TUTORIAL_STEPS } from '../data';
import type { FeedRewildSim } from '../simulation';
import type { ConceptExplanation, LandType, SimSnapshot, ToolId } from '../types';
import type { GameAudio } from '../audio';
import type { WorldScene } from '../scenes/WorldScene';

const FOOTPRINT_ORDER: LandType[] = [
  'cattle',
  'cattle_seaweed',
  'aquaculture',
  'vertical',
  'legume',
];

const BREAKDOWN_ORDER: LandType[] = [
  'forest',
  'legume',
  'vertical',
  'aquaculture',
  'cattle_seaweed',
  'cattle',
];

export class HudController {
  private sim: FeedRewildSim;
  private audio: GameAudio;
  private scene?: WorldScene;

  private titleOverlay = document.getElementById('title-overlay')!;
  private btnStart = document.getElementById('btn-start-game') as HTMLButtonElement;
  private hudRoot = document.getElementById('hud-root')!;

  private valPop = document.getElementById('val-pop')!;
  private barPop = document.getElementById('bar-pop')!;
  private subPop = document.getElementById('sub-pop')!;

  private statProtein = document.getElementById('stat-protein')!;
  private valProtein = document.getElementById('val-protein')!;
  private barProtein = document.getElementById('bar-protein')!;
  private subProtein = document.getElementById('sub-protein')!;

  private valForest = document.getElementById('val-forest')!;
  private barForest = document.getElementById('bar-forest')!;
  private subForest = document.getElementById('sub-forest')!;

  private valScore = document.getElementById('val-score')!;
  private subCredits = document.getElementById('sub-credits')!;

  private famineBanner = document.getElementById('famine-banner')!;
  private shiftBanner = document.getElementById('shift-banner')!;
  private shiftText = document.getElementById('shift-text')!;

  private footprintPanel = document.getElementById('footprint-panel')!;
  private footprintBarsList = document.getElementById('footprint-bars-list')!;
  private mapBreakdownBar = document.getElementById('map-breakdown-bar')!;
  private mapBreakdownLegend = document.getElementById('map-breakdown-legend')!;
  private milestoneList = document.getElementById('milestone-list')!;

  private tutorialCard = document.getElementById('tutorial-card')!;
  private tutStepBadge = document.getElementById('tut-step-badge')!;
  private tutTitle = document.getElementById('tut-title')!;
  private tutBody = document.getElementById('tut-body')!;
  private tutHint = document.getElementById('tut-hint')!;
  private btnTutNext = document.getElementById('btn-tut-next') as HTMLButtonElement;

  private toolPalette = document.getElementById('tool-palette')!;
  private selectedToolSummary = document.getElementById('selected-tool-summary')!;
  private toolButtons = new Map<ToolId, HTMLButtonElement>();

  private conceptModal = document.getElementById('concept-modal')!;
  private conceptBadge = document.getElementById('concept-badge')!;
  private conceptTitle = document.getElementById('concept-title')!;
  private conceptBody = document.getElementById('concept-body')!;
  private conceptScience = document.getElementById('concept-science')!;
  private conceptTermName = document.getElementById('concept-term-name')!;
  private conceptTermDef = document.getElementById('concept-term-def')!;

  private glossaryModal = document.getElementById('glossary-modal')!;
  private glossaryList = document.getElementById('glossary-list')!;

  private victoryModal = document.getElementById('victory-modal')!;
  private victorySummary = document.getElementById('victory-summary')!;
  private victoryStats = document.getElementById('victory-stats')!;

  private labelPause = document.getElementById('label-pause')!;
  private labelMute = document.getElementById('label-mute')!;
  private btnFootprint = document.getElementById('btn-footprint')!;

  private footprintOpen = window.innerWidth >= 1080;

  constructor(sim: FeedRewildSim, audio: GameAudio) {
    this.sim = sim;
    this.audio = audio;
    this.buildStaticPanels();
    this.bindEvents();
    this.applyFootprintDockState();
  }

  public attachScene(scene: WorldScene): void {
    this.scene = scene;
    this.scene.setFootprintDockOpen(this.footprintOpen);
    this.btnStart.disabled = false;
    this.btnStart.textContent = 'Start Planning';
  }

  public startFromExternal(): void {
    this.handleStartClick();
  }

  private buildStaticPanels(): void {
    // Land-Footprint comparison bars
    this.footprintBarsList.innerHTML = '';
    for (const type of FOOTPRINT_ORDER) {
      const cfg = LAND_CONFIGS[type];
      const row = document.createElement('div');
      row.className = 'fp-row';
      row.innerHTML = `
        <div class="fp-row-head">
          <span>${cfg.shortLabel}</span>
          <span style="color: var(--forest-dark)">+${cfg.protein} Pro</span>
        </div>
        <div class="fp-metric">
          <span>Land</span>
          <div class="fp-track"><div class="fp-fill fp-land" style="width:${cfg.landFootprint}%"></div></div>
          <span>${cfg.landFootprint}</span>
        </div>
        <div class="fp-metric">
          <span>Water</span>
          <div class="fp-track"><div class="fp-fill fp-water" style="width:${cfg.waterFootprint}%"></div></div>
          <span>${cfg.waterFootprint}</span>
        </div>
        <div class="fp-metric">
          <span>CO₂e</span>
          <div class="fp-track"><div class="fp-fill fp-co2" style="width:${cfg.co2Bar}%"></div></div>
          <span>${cfg.co2Bar}</span>
        </div>
      `;
      this.footprintBarsList.appendChild(row);
    }

    // Build tool palette buttons
    this.toolPalette.innerHTML = '';
    for (const tool of TOOL_LIST) {
      const btn = document.createElement('button');
      btn.className = 'tool-btn';
      btn.dataset.tool = tool.id;
      btn.innerHTML = `
        <img class="tool-thumb" src="${tool.thumb}" alt="${tool.label}" />
        <div class="tool-meta">
          <span class="tool-name">${tool.label}</span>
          <span class="tool-cost">${tool.badgeText}</span>
        </div>
        <span class="tool-key">${tool.hotkey}</span>
      `;
      btn.addEventListener('click', () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx('click');
        this.sim.selectTool(tool.id);
      });
      this.toolPalette.appendChild(btn);
      this.toolButtons.set(tool.id, btn);
    }

    // Build Science Guide Glossary
    this.glossaryList.innerHTML = '';
    for (const item of GLOSSARY_ITEMS) {
      const div = document.createElement('div');
      div.className = 'glossary-item';
      div.innerHTML = `
        <div class="glossary-term">${item.term}</div>
        <div class="glossary-def">${item.def}</div>
      `;
      this.glossaryList.appendChild(div);
    }
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => this.handleStartClick());

    document.getElementById('btn-footprint')!.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.footprintOpen = !this.footprintOpen;
      this.applyFootprintDockState();
    });

    document.getElementById('btn-close-footprint')!.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.footprintOpen = false;
      this.applyFootprintDockState();
    });

    document.getElementById('btn-pause')!.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.sim.setPaused(!this.sim.paused);
    });

    document.getElementById('btn-mute')!.addEventListener('click', () => {
      const muted = this.audio.toggleMute();
      this.labelMute.textContent = muted ? 'Muted' : 'Sound';
    });

    document.getElementById('btn-glossary')!.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.sim.setPaused(true);
      this.glossaryModal.classList.remove('hidden');
    });

    const closeGlossary = () => {
      this.audio.playSfx('click');
      this.glossaryModal.classList.add('hidden');
      this.sim.setPaused(false);
    };
    document.getElementById('btn-glossary-close')!.addEventListener('click', closeGlossary);
    document.getElementById('btn-glossary-done')!.addEventListener('click', closeGlossary);

    document.getElementById('btn-concept-ok')!.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.conceptModal.classList.add('hidden');
      this.sim.setPaused(false);
    });

    document.getElementById('btn-famine-why')!.addEventListener('click', () => {
      const c = this.sim.getConcept('famine_penalty');
      if (c) this.showConceptModal(c);
    });

    document.getElementById('btn-shift-why')!.addEventListener('click', () => {
      const c = this.sim.getConcept('market_shift');
      if (c) this.showConceptModal(c);
    });

    document.getElementById('btn-skip-tutorial')!.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.sim.skipTutorial();
    });

    this.btnTutNext.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.sim.advanceTutorialIfManual();
    });

    document.getElementById('btn-continue-sandbox')!.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.victoryModal.classList.add('hidden');
      this.sim.setPaused(false);
    });

    document.getElementById('btn-play-again')!.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.victoryModal.classList.add('hidden');
      this.sim.restartGame();
      this.scene?.syncAllTiles();
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (this.sim.screen !== 'playing') return;
      if (e.key >= '1' && e.key <= '6') {
        const idx = Number(e.key) - 1;
        const tool = TOOL_LIST[idx];
        if (tool) {
          this.audio.playSfx('click');
          this.sim.selectTool(tool.id);
        }
      } else if (e.code === 'Space') {
        if (this.conceptModal.classList.contains('hidden') && this.glossaryModal.classList.contains('hidden')) {
          e.preventDefault();
          this.sim.setPaused(!this.sim.paused);
        }
      } else if (e.key === 'Escape') {
        if (!this.conceptModal.classList.contains('hidden')) {
          this.conceptModal.classList.add('hidden');
          this.sim.setPaused(false);
        } else if (!this.glossaryModal.classList.contains('hidden')) {
          this.glossaryModal.classList.add('hidden');
          this.sim.setPaused(false);
        }
      }
    });

    // Simulation listeners
    this.sim.on('stateChanged', (snap) => this.render(snap));
    this.sim.on('tileUpdated', (tile) => {
      if (tile.type === 'forest') {
        this.audio.playSfx('rewild');
      } else if (tile.type === 'cattle_seaweed') {
        this.audio.playSfx('upgrade');
      } else {
        this.audio.playSfx('place');
      }
    });
    this.sim.on('milestoneUnlocked', () => this.audio.playSfx('milestone'));
    this.sim.on('famineChanged', (active) => {
      if (active) this.audio.playSfx('alert');
    });
    this.sim.on('marketShiftStarted', () => this.audio.playSfx('upgrade'));
    this.sim.on('conceptTriggered', (concept) => this.showConceptModal(concept));
    this.sim.on('victoryReached', (snap) => this.showVictoryModal(snap));
    this.sim.on('actionDenied', (reason) => {
      this.audio.playSfx('alert');
      this.selectedToolSummary.textContent = reason;
    });
  }

  private handleStartClick(): void {
    this.audio.unlockAndStartBgm();
    this.audio.playSfx('milestone');
    this.titleOverlay.classList.add('hidden');
    this.hudRoot.classList.remove('hud-hidden');
    this.sim.startGame();
    this.scene?.setFootprintDockOpen(this.footprintOpen);
    this.render(this.sim.getSnapshot());
  }

  private applyFootprintDockState(): void {
    if (this.footprintOpen) {
      this.footprintPanel.classList.remove('collapsed');
      this.btnFootprint.classList.add('active');
    } else {
      this.footprintPanel.classList.add('collapsed');
      this.btnFootprint.classList.remove('active');
    }
    this.scene?.setFootprintDockOpen(this.footprintOpen);
  }

  private showConceptModal(concept: ConceptExplanation): void {
    this.sim.setPaused(true);
    this.conceptBadge.textContent = concept.badge;
    this.conceptTitle.textContent = concept.title;
    this.conceptBody.textContent = concept.body;
    this.conceptScience.textContent = concept.science;
    this.conceptTermName.textContent = `${concept.termName}:`;
    this.conceptTermDef.textContent = concept.termDef;
    this.conceptModal.classList.remove('hidden');
  }

  private showVictoryModal(snap: SimSnapshot): void {
    this.audio.playSfx('milestone');
    const rating =
      snap.sustainabilityScore >= 750
        ? 'Planetary Steward'
        : snap.sustainabilityScore >= 520
          ? 'Eco-Innovator'
          : 'Balanced Planner';

    this.victorySummary.textContent = `You guided humanity to 10.00 billion people in Year ${snap.year} as a ${rating}! By blending plant-rich proteins and climate-smart farming, you returned ${snap.forestPct}% of the map to Wild Forest.`;

    this.victoryStats.innerHTML = `
      <div class="v-stat"><div class="v-stat-val">${snap.sustainabilityScore}</div><div class="v-stat-lbl">Sustainability Score</div></div>
      <div class="v-stat"><div class="v-stat-val">${snap.forestPct}%</div><div class="v-stat-lbl">Wild Forest Rewilded</div></div>
      <div class="v-stat"><div class="v-stat-val">${snap.carbonReductionPct}%</div><div class="v-stat-lbl">Carbon Reduction</div></div>
      <div class="v-stat"><div class="v-stat-val">${Math.round(snap.proteinRatio * 100)}%</div><div class="v-stat-lbl">Protein Balance</div></div>
    `;
    this.victoryModal.classList.remove('hidden');
  }

  private render(snap: SimSnapshot): void {
    // Top bar stats
    this.valPop.textContent = `${snap.populationB.toFixed(2)}B`;
    const popPct = Math.max(0, Math.min(100, ((snap.populationB - 7.5) / 2.5) * 100));
    this.barPop.style.width = `${popPct}%`;
    this.subPop.textContent = `Year ${snap.year} • Goal 10.0B`;

    const proPct = Math.round(snap.proteinRatio * 100);
    this.valProtein.textContent = `${proPct}%`;
    this.barProtein.style.width = `${Math.min(100, proPct)}%`;
    this.barProtein.classList.toggle('low', snap.famineActive);
    this.statProtein.classList.toggle('warning-state', snap.famineActive);
    this.subProtein.textContent = snap.famineActive
      ? 'Deficit! Add efficient protein'
      : proPct >= 115
        ? 'Surplus! Rewild spare land'
        : 'Balanced food supply';

    this.valForest.textContent = `${snap.forestPct}%`;
    this.barForest.style.width = `${Math.min(100, snap.forestPct)}%`;
    const nextMilestone = snap.milestones.find((m) => !m.unlocked);
    this.subForest.textContent = nextMilestone
      ? `Next Bonus: ${nextMilestone.thresholdPct}%`
      : 'All Bonuses Unlocked!';

    this.valScore.textContent = `${snap.sustainabilityScore}`;
    this.subCredits.innerHTML = `Eco-Credits: <strong>${snap.ecoCredits}</strong>`;

    this.labelPause.textContent = snap.paused ? 'Resume' : 'Pause';

    // Banners
    this.famineBanner.classList.toggle('hidden', !snap.famineActive);
    if (snap.activeShift) {
      this.shiftBanner.classList.remove('hidden');
      this.shiftText.textContent = `${snap.activeShift.title}: ${snap.activeShift.description} (${Math.ceil(snap.activeShift.remainingSec)}s)`;
    } else {
      this.shiftBanner.classList.add('hidden');
    }

    // Selected tool highlights
    for (const [toolId, btn] of this.toolButtons.entries()) {
      btn.classList.toggle('selected', toolId === snap.selectedTool);
    }
    const activeMeta = TOOL_LIST.find((t) => t.id === snap.selectedTool);
    if (activeMeta) {
      this.selectedToolSummary.textContent = activeMeta.summary;
    }

    // Map breakdown stacked bar & legend
    this.mapBreakdownBar.innerHTML = '';
    this.mapBreakdownLegend.innerHTML = '';
    for (const type of BREAKDOWN_ORDER) {
      const count = snap.counts[type];
      if (count <= 0) continue;
      const pct = (count / snap.totalPlots) * 100;
      const cfg = LAND_CONFIGS[type];
      const seg = document.createElement('div');
      seg.className = 'stacked-seg';
      seg.style.width = `${pct}%`;
      seg.style.background = cfg.color;
      this.mapBreakdownBar.appendChild(seg);

      const leg = document.createElement('span');
      leg.className = 'legend-item';
      leg.innerHTML = `<span class="legend-dot" style="background:${cfg.color}"></span>${cfg.shortLabel}: ${count}`;
      this.mapBreakdownLegend.appendChild(leg);
    }

    // Milestones list
    this.milestoneList.innerHTML = '';
    for (const m of snap.milestones) {
      const div = document.createElement('div');
      div.className = `milestone-item ${m.unlocked ? 'unlocked' : ''}`;
      div.textContent = `${m.unlocked ? '✓ ' : ''}${m.title} — ${m.bonusText}`;
      this.milestoneList.appendChild(div);
    }

    // Interactive Tutorial Card
    if (snap.screen === 'playing' && !snap.tutorialCompleted) {
      const step = TUTORIAL_STEPS[snap.tutorialStep];
      if (step) {
        this.tutorialCard.classList.remove('hidden');
        this.tutStepBadge.textContent = `Step ${snap.tutorialStep + 1} of ${TUTORIAL_STEPS.length}`;
        this.tutTitle.textContent = step.title;
        this.tutBody.textContent = step.body;
        this.tutHint.textContent = step.hint;
        this.btnTutNext.classList.toggle('hidden', Boolean(step.requiredAction));
        this.btnTutNext.textContent = snap.tutorialStep === TUTORIAL_STEPS.length - 1 ? 'Start Playing' : 'Next';
      } else {
        this.tutorialCard.classList.add('hidden');
      }
    } else {
      this.tutorialCard.classList.add('hidden');
    }
  }
}
