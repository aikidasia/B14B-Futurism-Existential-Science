import EventEmitter from 'eventemitter3';
import {
  CONCEPTS,
  GRID_COLS,
  GRID_ROWS,
  INITIAL_MILESTONES,
  LAND_CONFIGS,
  MARKET_SHIFT_TEMPLATES,
  TOTAL_PLOTS,
  TUTORIAL_STEPS,
} from './data';
import type {
  ConceptExplanation,
  LandType,
  MarketShift,
  RewildMilestone,
  SimSnapshot,
  TileData,
  ToolId,
} from './types';

export interface SimEvents {
  stateChanged: (snap: SimSnapshot) => void;
  tileUpdated: (tile: TileData, prevType: LandType, feedbackText: string, feedbackColor: string) => void;
  conceptTriggered: (concept: ConceptExplanation) => void;
  milestoneUnlocked: (milestone: RewildMilestone) => void;
  marketShiftStarted: (shift: MarketShift) => void;
  famineChanged: (active: boolean) => void;
  victoryReached: (snap: SimSnapshot) => void;
  actionDenied: (reason: string) => void;
}

/** Curated starting layout: 12 cattle, 5 legume, 2 aquaculture, 1 vertical, 4 forest */
const STARTING_LAYOUT: LandType[] = [
  'forest', 'cattle', 'cattle', 'legume', 'cattle', 'forest',
  'cattle', 'legume', 'cattle', 'aquaculture', 'cattle', 'legume',
  'cattle', 'cattle', 'vertical', 'legume', 'cattle', 'cattle',
  'forest', 'cattle', 'aquaculture', 'legume', 'cattle', 'forest',
];

export class FeedRewildSim extends EventEmitter<SimEvents> {
  public screen: 'title' | 'playing' | 'gameover' = 'title';
  public paused = false;
  public tiles: TileData[] = [];
  public selectedTool: ToolId = 'legume';

  public elapsedSec = 0;
  public year = 2025;
  public populationB = 7.5;
  public readonly targetPopulationB = 10.0;
  public ecoCredits = 120;

  public proteinSupply = 0;
  public proteinDemand = 0;
  public proteinRatio = 1;
  public famineActive = false;
  public sustainabilityScore = 240;
  public carbonReductionPct = 0;
  public forestPct = 0;
  public forestCount = 0;

  public activeShift: MarketShift | null = null;
  public milestones: RewildMilestone[] = [];
  public tutorialStep = 0;
  public tutorialCompleted = false;
  public victoryShown = false;

  private seenConcepts = new Set<string>();
  private nextShiftTimer = 26;
  private shiftIndex = 0;
  private emitAccum = 0;
  private baseEmissions = 12 * LAND_CONFIGS.cattle.emissions; // reference starting emissions

  constructor() {
    super();
    this.reset();
  }

  public reset(): void {
    this.screen = 'title';
    this.paused = false;
    this.elapsedSec = 0;
    this.year = 2025;
    this.populationB = 7.5;
    this.ecoCredits = 120;
    this.famineActive = false;
    this.activeShift = null;
    this.milestones = INITIAL_MILESTONES.map((m) => ({ ...m, unlocked: false }));
    this.selectedTool = 'legume';
    this.tutorialStep = 0;
    this.tutorialCompleted = false;
    this.victoryShown = false;
    this.seenConcepts.clear();
    this.nextShiftTimer = 26;
    this.shiftIndex = 0;
    this.emitAccum = 0;

    this.tiles = [];
    for (let row = 0; row < GRID_ROWS; row++) {
      for (let col = 0; col < GRID_COLS; col++) {
        const id = row * GRID_COLS + col;
        this.tiles.push({
          id,
          col,
          row,
          type: STARTING_LAYOUT[id] ?? 'cattle',
          age: 0,
        });
      }
    }

    this.recomputeMetrics(false);
    this.emit('stateChanged', this.getSnapshot());
  }

  public startGame(): void {
    if (this.screen === 'playing') return;
    this.screen = 'playing';
    this.paused = false;
    this.recomputeMetrics(false);
    this.emit('stateChanged', this.getSnapshot());
  }

  public restartGame(): void {
    this.reset();
    this.screen = 'playing';
    this.paused = false;
    this.recomputeMetrics(false);
    this.emit('stateChanged', this.getSnapshot());
  }

  public setPaused(p: boolean): void {
    this.paused = p;
    this.emit('stateChanged', this.getSnapshot());
  }

  public selectTool(tool: ToolId): void {
    this.selectedTool = tool;
    this.emit('stateChanged', this.getSnapshot());
  }

  public skipTutorial(): void {
    this.tutorialCompleted = true;
    this.tutorialStep = TUTORIAL_STEPS.length;
    this.emit('stateChanged', this.getSnapshot());
  }

  public advanceTutorialIfManual(): void {
    if (this.tutorialCompleted) return;
    const step = TUTORIAL_STEPS[this.tutorialStep];
    if (!step) {
      this.tutorialCompleted = true;
    } else if (!step.requiredAction) {
      this.tutorialStep += 1;
      if (this.tutorialStep >= TUTORIAL_STEPS.length) {
        this.tutorialCompleted = true;
      }
    }
    this.emit('stateChanged', this.getSnapshot());
  }

  public getEffectiveCost(tool: ToolId): number {
    if (tool === 'forest') return 0;
    if (tool === 'seaweed_upgrade') {
      return LAND_CONFIGS.cattle_seaweed.cost;
    }
    const base = LAND_CONFIGS[tool].cost;
    if (this.activeShift && this.activeShift.affectedType === tool) {
      return Math.round(base * this.activeShift.costMultiplier);
    }
    return base;
  }

  public applyToolAt(col: number, row: number): boolean {
    if (this.screen !== 'playing') return false;
    if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) return false;

    const tile = this.tiles[row * GRID_COLS + col];
    if (!tile) return false;

    const tool = this.selectedTool;
    const prevType = tile.type;

    if (tool === 'seaweed_upgrade') {
      if (tile.type !== 'cattle') {
        this.emit('actionDenied', 'Seaweed Feed can only be applied to a Cattle Ranch!');
        return false;
      }
      const cost = this.getEffectiveCost('seaweed_upgrade');
      if (this.ecoCredits < cost) {
        this.emit('actionDenied', `Need ${cost} Eco-Credits for Seaweed Feed!`);
        return false;
      }
      this.ecoCredits -= cost;
      tile.type = 'cattle_seaweed';
      tile.age = 0;
      this.emit('tileUpdated', tile, prevType, '-80% Methane!', '#2b9c76');
      this.checkTutorialProgress('apply_seaweed');
      this.triggerConceptOnce('seaweed_feed');
      this.recomputeMetrics(true);
      this.emit('stateChanged', this.getSnapshot());
      return true;
    }

    const targetType: LandType = tool;
    if (tile.type === targetType) {
      return false;
    }

    const cost = this.getEffectiveCost(tool);
    if (this.ecoCredits < cost) {
      this.emit('actionDenied', `Need ${cost} Eco-Credits to build ${LAND_CONFIGS[targetType].label}!`);
      return false;
    }

    this.ecoCredits -= cost;
    tile.type = targetType;
    tile.age = 0;

    if (targetType === 'forest') {
      this.emit('tileUpdated', tile, prevType, 'Rewilded! -CO₂', '#247343');
      this.checkTutorialProgress('rewild_forest');
    } else if (targetType === 'legume') {
      this.emit('tileUpdated', tile, prevType, '+6.8 Protein!', '#5c8f32');
      this.checkTutorialProgress('place_legume');
    } else if (targetType === 'vertical') {
      this.emit('tileUpdated', tile, prevType, '+9.4 Protein!', '#2e8a6b');
      this.triggerConceptOnce('vertical_farming');
    } else if (targetType === 'aquaculture') {
      this.emit('tileUpdated', tile, prevType, '+5.8 Protein!', '#267d94');
      this.triggerConceptOnce('aquaculture');
    } else {
      this.emit('tileUpdated', tile, prevType, 'Cattle Ranch', '#b56d37');
    }

    this.recomputeMetrics(true);
    this.emit('stateChanged', this.getSnapshot());
    return true;
  }

  public step(dtSeconds: number): void {
    if (this.screen !== 'playing' || this.paused) return;
    const dt = Math.min(Math.max(dtSeconds, 0), 0.25);
    this.elapsedSec += dt;

    for (const tile of this.tiles) {
      tile.age += dt;
    }

    // Year progresses gently (~1 year every 5 seconds => 2025 to 2050 in ~125s)
    this.year = 2025 + Math.floor(this.elapsedSec / 5);

    // Market shift lifecycle
    if (this.activeShift) {
      this.activeShift.remainingSec -= dt;
      if (this.activeShift.remainingSec <= 0) {
        this.activeShift = null;
        this.nextShiftTimer = 24;
      }
    } else if (this.tutorialCompleted || this.elapsedSec > 28) {
      this.nextShiftTimer -= dt;
      if (this.nextShiftTimer <= 0) {
        this.spawnMarketShift();
      }
    }

    // Recompute supply/demand before growth
    this.recomputeMetrics(true);

    // Population growth toward 10.0B (slowed heavily by Famine Penalty)
    const baseGrowthRate = 0.022; // ~113 seconds from 7.5B to 10.0B at healthy balance
    const surplusBoost = this.proteinRatio >= 1.1 ? 1.15 : 1.0;
    const famineFactor = this.famineActive ? 0.15 : 1.0;
    this.populationB = Math.min(11.0, this.populationB + baseGrowthRate * surplusBoost * famineFactor * dt);

    // Eco-Credit income (rewards sustainable food security & planetary carbon sink)
    const carbonBonus = this.milestones[2]?.unlocked ? 1.25 : 1.0;
    const baseIncome = this.famineActive ? 1.2 : 3.4;
    const forestDividend = this.forestCount * 0.14;
    this.ecoCredits = Math.min(999, this.ecoCredits + (baseIncome + forestDividend) * carbonBonus * dt);

    // Victory check at 10.0B
    if (!this.victoryShown && this.populationB >= this.targetPopulationB) {
      this.victoryShown = true;
      this.paused = true;
      this.emit('victoryReached', this.getSnapshot());
    }

    // Throttle HUD refreshes to ~8 Hz during steady simulation
    this.emitAccum += dt;
    if (this.emitAccum >= 0.125) {
      this.emitAccum = 0;
      this.emit('stateChanged', this.getSnapshot());
    }
  }

  public getCounts(): Record<LandType, number> {
    const counts: Record<LandType, number> = {
      cattle: 0,
      cattle_seaweed: 0,
      legume: 0,
      aquaculture: 0,
      vertical: 0,
      forest: 0,
    };
    for (const tile of this.tiles) {
      counts[tile.type] += 1;
    }
    return counts;
  }

  public getSnapshot(): SimSnapshot {
    return {
      screen: this.screen,
      paused: this.paused,
      elapsedSec: this.elapsedSec,
      year: this.year,
      populationB: this.populationB,
      targetPopulationB: this.targetPopulationB,
      proteinSupply: this.proteinSupply,
      proteinDemand: this.proteinDemand,
      proteinRatio: this.proteinRatio,
      famineActive: this.famineActive,
      ecoCredits: Math.floor(this.ecoCredits),
      sustainabilityScore: Math.round(this.sustainabilityScore),
      carbonReductionPct: Math.round(this.carbonReductionPct),
      forestPct: Math.round(this.forestPct),
      forestCount: this.forestCount,
      totalPlots: TOTAL_PLOTS,
      counts: this.getCounts(),
      activeShift: this.activeShift ? { ...this.activeShift } : null,
      milestones: this.milestones.map((m) => ({ ...m })),
      selectedTool: this.selectedTool,
      tutorialStep: this.tutorialStep,
      tutorialCompleted: this.tutorialCompleted,
      victoryShown: this.victoryShown,
    };
  }

  public getConcept(id: string): ConceptExplanation | undefined {
    return CONCEPTS[id];
  }

  private checkTutorialProgress(action: 'place_legume' | 'apply_seaweed' | 'rewild_forest'): void {
    if (this.tutorialCompleted) return;
    const step = TUTORIAL_STEPS[this.tutorialStep];
    if (step && step.requiredAction === action) {
      this.tutorialStep += 1;
      if (this.tutorialStep >= TUTORIAL_STEPS.length) {
        this.tutorialCompleted = true;
      }
    }
  }

  private triggerConceptOnce(conceptId: string): void {
    if (this.seenConcepts.has(conceptId)) return;
    const concept = CONCEPTS[conceptId];
    if (!concept) return;
    this.seenConcepts.add(conceptId);
    this.paused = true;
    this.emit('conceptTriggered', concept);
  }

  private spawnMarketShift(): void {
    const template = MARKET_SHIFT_TEMPLATES[this.shiftIndex % MARKET_SHIFT_TEMPLATES.length];
    this.shiftIndex += 1;
    this.activeShift = {
      ...template,
      remainingSec: template.durationSec,
    };
    this.emit('marketShiftStarted', { ...this.activeShift });
    this.triggerConceptOnce('market_shift');
  }

  private recomputeMetrics(allowTriggers: boolean): void {
    const counts = this.getCounts();
    this.forestCount = counts.forest;
    this.forestPct = (this.forestCount / TOTAL_PLOTS) * 100;

    // Check Global Rewilding Milestones
    let newlyUnlocked: RewildMilestone | null = null;
    for (const m of this.milestones) {
      if (!m.unlocked && this.forestPct >= m.thresholdPct) {
        m.unlocked = true;
        newlyUnlocked = m;
      }
    }
    if (allowTriggers && newlyUnlocked) {
      this.emit('milestoneUnlocked', { ...newlyUnlocked });
      this.triggerConceptOnce('rewild_bonus');
    }

    const pollinatorMult = this.milestones[0]?.unlocked ? 1.1 : 1.0;
    const watershedMult = this.milestones[1]?.unlocked ? 1.15 : 1.0;
    const carbonSinkMult = this.milestones[2]?.unlocked ? 1.5 : 1.0;

    let supply = 0;
    let totalEmissions = 0;
    let totalWater = 0;

    for (const tile of this.tiles) {
      const cfg = LAND_CONFIGS[tile.type];
      let p = cfg.protein;

      if ((tile.type === 'legume' || tile.type === 'vertical') && pollinatorMult > 1) {
        p *= pollinatorMult;
      }
      if (tile.type === 'aquaculture' && watershedMult > 1) {
        p *= watershedMult;
      }
      if (this.activeShift && this.activeShift.affectedType === tile.type) {
        p *= this.activeShift.proteinMultiplier;
      }

      supply += p;
      totalEmissions += tile.type === 'forest' ? cfg.emissions * carbonSinkMult : cfg.emissions;
      totalWater += cfg.waterFootprint;
    }

    this.proteinSupply = supply;
    this.proteinDemand = this.populationB * 12.1;
    this.proteinRatio = this.proteinDemand > 0 ? supply / this.proteinDemand : 1;

    const wasFamine = this.famineActive;
    this.famineActive = this.proteinRatio < 0.98;
    if (allowTriggers && this.famineActive !== wasFamine) {
      this.emit('famineChanged', this.famineActive);
      if (this.famineActive) {
        this.triggerConceptOnce('famine_penalty');
      }
    }

    // Carbon Reduction % compared to starting map emissions (~1220)
    const rawReduction = ((this.baseEmissions - totalEmissions) / this.baseEmissions) * 100;
    this.carbonReductionPct = Math.max(0, Math.min(100, rawReduction));

    // Sustainability Score (0 to 1000)
    const forestScore = Math.min(360, this.forestPct * 5.8);
    const carbonScore = Math.min(380, this.carbonReductionPct * 3.8);
    const waterAvg = totalWater / TOTAL_PLOTS;
    const waterScore = Math.max(0, Math.min(140, (65 - waterAvg) * 2.4));
    const foodScore = this.famineActive ? 20 : 120;
    const milestoneBonus = this.milestones.filter((m) => m.unlocked).length * 40;

    this.sustainabilityScore = Math.max(
      0,
      Math.min(1000, forestScore + carbonScore + waterScore + foodScore + milestoneBonus),
    );
  }
}
