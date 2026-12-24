import EventEmitter from 'eventemitter3';
import { CONCEPTS, TANK_CONFIGS, TUTORIAL_STEPS } from './education';
import type {
  ConceptDefinition,
  FacilitySaveData,
  GrowthFactorMode,
  MicrobeEntity,
  ScaffoldType,
  ScreenState,
  TankState,
} from './types';

export interface SimEvents {
  stateChanged: () => void;
  sfx: (key: 'click' | 'pump' | 'sparger' | 'algae' | 'scaffold' | 'hepa' | 'alert' | 'harvest') => void;
  concept: (def: ConceptDefinition) => void;
  hepaWave: () => void;
  floatingText: (tankId: number, text: string, color: string) => void;
  parityVictory: () => void;
  saveNeeded: () => void;
}

export const AUTO_FEED_COST = 520;
export const ALGAE_COST = 460;
export const SPARGER_COST = 95;
export const SOY_COST = 150;
export const CELLULOSE_COST = 300;
export const STERILIZE_COST = 160;
export const HEPA_COST = 60;
export const PARITY_TARGET = 12.0;

export function createInitialTanks(): TankState[] {
  return TANK_CONFIGS.map((cfg, idx) => ({
    id: cfg.id,
    unlocked: idx === 0,
    biomass: idx === 0 ? 18 : 0,
    broth: idx === 0 ? 52 : 70,
    oxygen: idx === 0 ? 48 : 70,
    sterility: 100,
    growthFactor: 'balanced',
    autoFeed: false,
    algaeConnected: false,
    scaffold: 'none',
    batchHarvestedCount: 0,
    spargerFlash: 0,
    contaminated: false,
  }));
}

export class LabSimulation extends EventEmitter<SimEvents> {
  screen: ScreenState = 'title';
  paused = false;

  funds = 1200;
  totalYieldKg = 0;
  batchesHarvested = 0;
  microbesBlocked = 0;
  costPerKg = 120.0;
  parityReached = false;
  endlessMode = false;

  selectedTankId = 0;
  tanks: TankState[] = createInitialTanks();
  microbes: MicrobeEntity[] = [];

  tutorialIndex = 0;
  tutorialDone = false;
  seenConcepts: Set<string> = new Set();

  private nextMicrobeId = 1;
  private microbeSpawnTimer = 14;
  private scaffoldMasteryBonus = 0;
  private elapsedSeconds = 0;

  constructor() {
    super();
    this.recomputeCostPerKg();
  }

  resetNewRun(): void {
    this.funds = 1200;
    this.totalYieldKg = 0;
    this.batchesHarvested = 0;
    this.microbesBlocked = 0;
    this.costPerKg = 120.0;
    this.parityReached = false;
    this.endlessMode = false;
    this.selectedTankId = 0;
    this.tanks = createInitialTanks();
    this.microbes = [];
    this.tutorialIndex = 0;
    this.tutorialDone = false;
    this.seenConcepts.clear();
    this.microbeSpawnTimer = 15;
    this.scaffoldMasteryBonus = 0;
    this.elapsedSeconds = 0;
    this.recomputeCostPerKg();
    this.emit('stateChanged');
  }

  hydrate(save: FacilitySaveData): void {
    this.funds = Number.isFinite(save.funds) ? Math.max(0, save.funds) : 1200;
    this.totalYieldKg = Number.isFinite(save.totalYieldKg) ? Math.max(0, save.totalYieldKg) : 0;
    this.batchesHarvested = Number.isFinite(save.batchesHarvested) ? Math.max(0, save.batchesHarvested) : 0;
    this.microbesBlocked = Number.isFinite(save.microbesBlocked) ? Math.max(0, save.microbesBlocked) : 0;
    this.tutorialIndex = Number.isFinite(save.tutorialIndex) ? Math.max(0, Math.min(TUTORIAL_STEPS.length, save.tutorialIndex)) : 0;
    this.tutorialDone = Boolean(save.tutorialDone);
    this.parityReached = Boolean(save.parityReached);
    this.endlessMode = this.parityReached;
    this.seenConcepts = new Set(Array.isArray(save.seenConcepts) ? save.seenConcepts : []);

    const defaults = createInitialTanks();
    if (Array.isArray(save.tanks) && save.tanks.length === defaults.length) {
      this.tanks = defaults.map((def, i) => {
        const raw = save.tanks[i];
        return {
          ...def,
          unlocked: i === 0 ? true : Boolean(raw.unlocked),
          biomass: Number.isFinite(raw.biomass) ? Math.max(0, Math.min(100, raw.biomass)) : def.biomass,
          broth: Number.isFinite(raw.broth) ? Math.max(0, Math.min(100, raw.broth)) : def.broth,
          oxygen: Number.isFinite(raw.oxygen) ? Math.max(0, Math.min(100, raw.oxygen)) : def.oxygen,
          sterility: Number.isFinite(raw.sterility) ? Math.max(0, Math.min(100, raw.sterility)) : def.sterility,
          growthFactor: raw.growthFactor === 'eco' || raw.growthFactor === 'turbo' ? raw.growthFactor : 'balanced',
          autoFeed: Boolean(raw.autoFeed),
          algaeConnected: Boolean(raw.algaeConnected),
          scaffold: raw.scaffold === 'soy' || raw.scaffold === 'cellulose' ? raw.scaffold : 'none',
          batchHarvestedCount: Number.isFinite(raw.batchHarvestedCount) ? raw.batchHarvestedCount : 0,
          spargerFlash: 0,
          contaminated: Boolean(raw.contaminated),
        };
      });
    } else {
      this.tanks = defaults;
    }

    this.scaffoldMasteryBonus = Math.min(12, this.batchesHarvested * 2);
    this.microbes = [];
    this.recomputeCostPerKg();
    this.emit('stateChanged');
  }

  toSaveData(): FacilitySaveData {
    return {
      schemaVersion: 1,
      funds: Math.round(this.funds),
      totalYieldKg: Math.round(this.totalYieldKg * 10) / 10,
      batchesHarvested: this.batchesHarvested,
      microbesBlocked: this.microbesBlocked,
      costPerKg: Math.round(this.costPerKg * 100) / 100,
      tutorialIndex: this.tutorialIndex,
      tutorialDone: this.tutorialDone,
      seenConcepts: Array.from(this.seenConcepts),
      parityReached: this.parityReached,
      tanks: this.tanks.map((t) => ({ ...t })),
    };
  }

  getAvgSterility(): number {
    const active = this.tanks.filter((t) => t.unlocked);
    if (active.length === 0) return 100;
    const sum = active.reduce((acc, t) => acc + t.sterility, 0);
    return Math.round(sum / active.length);
  }

  getEstimatedHarvest(tankId: number): { yieldKg: number; payout: number } {
    const cfg = TANK_CONFIGS[tankId];
    const tank = this.tanks[tankId];
    const scaffoldYieldMult = tank.scaffold === 'cellulose' ? 1.75 : tank.scaffold === 'soy' ? 1.35 : 0.72;
    const sterilityMult = 0.5 + 0.5 * (tank.sterility / 100);
    const yieldKg = Math.round(cfg.baseYieldKg * scaffoldYieldMult * sterilityMult * 10) / 10;
    const gfCostFactor = tank.growthFactor === 'turbo' ? 0.92 : tank.growthFactor === 'eco' ? 1.08 : 1.0;
    const payout = Math.round(cfg.basePayout * scaffoldYieldMult * sterilityMult * gfCostFactor);
    return { yieldKg, payout };
  }

  selectTank(tankId: number): void {
    if (tankId < 0 || tankId >= this.tanks.length) return;
    this.selectedTankId = tankId;
    this.emit('sfx', 'click');
    if (!this.tutorialDone && this.tutorialIndex === 0 && tankId === 0) {
      this.advanceTutorial();
    }
    this.emit('stateChanged');
  }

  skipTutorial(): void {
    this.tutorialDone = true;
    this.tutorialIndex = TUTORIAL_STEPS.length;
    this.emit('sfx', 'click');
    this.emit('stateChanged');
  }

  private advanceTutorial(): void {
    this.tutorialIndex += 1;
    if (this.tutorialIndex >= TUTORIAL_STEPS.length) {
      this.tutorialDone = true;
    }
  }

  private triggerConceptOnce(id: string): void {
    if (this.seenConcepts.has(id)) return;
    const def = CONCEPTS[id];
    if (!def) return;
    this.seenConcepts.add(id);
    this.paused = true;
    this.emit('concept', def);
  }

  refillBroth(tankId: number): boolean {
    const tank = this.tanks[tankId];
    const cfg = TANK_CONFIGS[tankId];
    if (!tank || !tank.unlocked || tank.broth >= 99) return false;
    const cost = cfg.brothRefillCost;
    if (this.funds < cost) return false;

    this.funds -= cost;
    tank.broth = 100;
    this.emit('sfx', 'pump');
    this.emit('floatingText', tankId, '+Broth 100%', '#38e0f0');

    if (!this.tutorialDone && this.tutorialIndex <= 1) {
      this.tutorialIndex = 2;
    }
    this.triggerConceptOnce('nutrient_broth');
    this.emit('stateChanged');
    return true;
  }

  setGrowthFactor(tankId: number, mode: GrowthFactorMode): void {
    const tank = this.tanks[tankId];
    if (!tank || !tank.unlocked) return;
    tank.growthFactor = mode;
    this.recomputeCostPerKg();
    this.emit('sfx', 'click');
    this.triggerConceptOnce('nutrient_broth');
    this.emit('stateChanged');
  }

  installAutoFeed(tankId: number): boolean {
    const tank = this.tanks[tankId];
    if (!tank || !tank.unlocked || tank.autoFeed || this.funds < AUTO_FEED_COST) return false;
    this.funds -= AUTO_FEED_COST;
    tank.autoFeed = true;
    this.recomputeCostPerKg();
    this.emit('sfx', 'pump');
    this.emit('floatingText', tankId, 'Auto-Feed Installed!', '#2de2a0');
    this.emit('saveNeeded');
    this.emit('stateChanged');
    return true;
  }

  fireMicroSparger(tankId: number): boolean {
    const tank = this.tanks[tankId];
    if (!tank || !tank.unlocked || tank.oxygen >= 99 || this.funds < SPARGER_COST) return false;
    this.funds -= SPARGER_COST;
    tank.oxygen = Math.min(100, tank.oxygen + 42);
    tank.spargerFlash = 1.2;
    this.emit('sfx', 'sparger');
    this.emit('floatingText', tankId, '+42% O₂ Sparger!', '#7ef5c6');

    if (!this.tutorialDone && this.tutorialIndex === 2) {
      this.advanceTutorial();
    }
    this.triggerConceptOnce('oxygen_perfusion');
    this.emit('stateChanged');
    return true;
  }

  installAlgae(tankId: number): boolean {
    const tank = this.tanks[tankId];
    if (!tank || !tank.unlocked || tank.algaeConnected || this.funds < ALGAE_COST) return false;
    this.funds -= ALGAE_COST;
    tank.algaeConnected = true;
    tank.oxygen = Math.min(100, tank.oxygen + 25);
    this.recomputeCostPerKg();
    this.emit('sfx', 'algae');
    this.emit('floatingText', tankId, 'Algae O₂ Linked!', '#2de2a0');

    if (!this.tutorialDone && this.tutorialIndex === 2) {
      this.advanceTutorial();
    }
    this.triggerConceptOnce('oxygen_perfusion');
    this.emit('saveNeeded');
    this.emit('stateChanged');
    return true;
  }

  applyScaffold(tankId: number, type: Exclude<ScaffoldType, 'none'>): boolean {
    const tank = this.tanks[tankId];
    if (!tank || !tank.unlocked) return false;
    if (tank.scaffold === type) return false;
    const cost = type === 'cellulose' ? CELLULOSE_COST : SOY_COST;
    if (this.funds < cost) return false;

    this.funds -= cost;
    tank.scaffold = type;
    this.recomputeCostPerKg();
    this.emit('sfx', 'scaffold');
    this.emit(
      'floatingText',
      tankId,
      type === 'cellulose' ? 'Cellulose Mesh!' : 'Soy Matrix!',
      '#f5b942',
    );

    if (!this.tutorialDone && this.tutorialIndex === 3) {
      this.advanceTutorial();
    }
    this.triggerConceptOnce('scaffolding');
    this.emit('stateChanged');
    return true;
  }

  sterilizeTank(tankId: number): boolean {
    const tank = this.tanks[tankId];
    if (!tank || !tank.unlocked || tank.sterility >= 99) return false;
    const actualCost = this.funds >= STERILIZE_COST ? STERILIZE_COST : 0;
    this.funds -= actualCost;
    tank.sterility = 100;
    tank.contaminated = false;
    this.emit('sfx', 'hepa');
    this.emit('floatingText', tankId, 'Sterilized 100%!', '#7de4ff');
    this.emit('stateChanged');
    return true;
  }

  triggerHepaCurtain(): boolean {
    const actualCost = this.funds >= HEPA_COST ? HEPA_COST : 0;
    this.funds -= actualCost;
    const cleared = this.microbes.length;
    this.microbes = [];
    this.microbesBlocked += cleared;
    for (const tank of this.tanks) {
      if (tank.unlocked) {
        tank.sterility = Math.min(100, tank.sterility + 15);
        if (tank.sterility >= 90) tank.contaminated = false;
      }
    }
    this.emit('sfx', 'hepa');
    this.emit('hepaWave');
    if (cleared > 0) {
      const bonus = cleared * 45;
      this.funds += bonus;
      this.emit('floatingText', this.selectedTankId, `HEPA Cleared! +$${bonus}`, '#7de4ff');
    } else {
      this.emit('floatingText', this.selectedTankId, 'HEPA Curtain Active!', '#7de4ff');
    }
    this.emit('stateChanged');
    return true;
  }

  tapMicrobe(microbeId: number): boolean {
    const idx = this.microbes.findIndex((m) => m.id === microbeId);
    if (idx === -1) return false;
    const m = this.microbes[idx];
    this.microbes.splice(idx, 1);
    this.microbesBlocked += 1;
    this.funds += 40;
    this.emit('sfx', 'hepa');
    this.emit('floatingText', m.targetTankId, 'Microbe Blocked! +$40', '#7de4ff');
    this.emit('stateChanged');
    return true;
  }

  unlockTank(tankId: number): boolean {
    const tank = this.tanks[tankId];
    const cfg = TANK_CONFIGS[tankId];
    if (!tank || tank.unlocked || !cfg) return false;
    if (this.funds < cfg.unlockCost) return false;
    this.funds -= cfg.unlockCost;
    tank.unlocked = true;
    tank.biomass = 10;
    tank.broth = 80;
    tank.oxygen = 75;
    tank.sterility = 100;
    this.selectedTankId = tankId;
    this.recomputeCostPerKg();
    this.emit('sfx', 'harvest');
    this.emit('floatingText', tankId, `${cfg.volumeLiters}L Tank Online!`, '#2de2a0');
    this.triggerConceptOnce('price_parity');
    this.emit('saveNeeded');
    this.emit('stateChanged');
    this.checkVictory();
    return true;
  }

  harvestTank(tankId: number): boolean {
    const tank = this.tanks[tankId];
    if (!tank || !tank.unlocked || tank.biomass < 99.5) return false;

    const { yieldKg, payout } = this.getEstimatedHarvest(tankId);
    this.funds += payout;
    this.totalYieldKg = Math.round((this.totalYieldKg + yieldKg) * 10) / 10;
    this.batchesHarvested += 1;
    tank.batchHarvestedCount += 1;

    if (tank.scaffold === 'cellulose') {
      this.scaffoldMasteryBonus = Math.min(14, this.scaffoldMasteryBonus + 3.5);
    } else if (tank.scaffold === 'soy') {
      this.scaffoldMasteryBonus = Math.min(14, this.scaffoldMasteryBonus + 2.0);
    }

    // Reset tank for next batch
    tank.biomass = 0;
    tank.scaffold = 'none';
    tank.broth = Math.max(25, tank.broth - 15);
    tank.oxygen = Math.max(30, tank.oxygen - 10);

    this.recomputeCostPerKg();
    this.emit('sfx', 'harvest');
    this.emit('floatingText', tankId, `+$${payout} (${yieldKg} kg)`, '#2de2a0');

    if (!this.tutorialDone && this.tutorialIndex === 4) {
      this.advanceTutorial();
    }
    this.triggerConceptOnce('price_parity');
    this.emit('saveNeeded');
    this.emit('stateChanged');
    this.checkVictory();
    return true;
  }

  spawnMicrobe(force = false): void {
    const unlocked = this.tanks.filter((t) => t.unlocked);
    if (unlocked.length === 0) return;
    if (!force && this.microbes.length >= 3) return;
    const target = unlocked[Math.floor(Math.random() * unlocked.length)];
    const cfg = TANK_CONFIGS[target.id];

    // Spawn from left or top edge of cleanroom
    const fromTop = Math.random() > 0.5;
    const sx = fromTop ? 0.15 + Math.random() * 0.6 : 0.04;
    const sy = fromTop ? 0.06 : 0.2 + Math.random() * 0.65;
    const dx = cfg.normX - sx;
    const dy = cfg.normY - sy;
    const dist = Math.hypot(dx, dy) || 1;
    const speed = 0.036; // normalized units per second (~12-16s to reach tank)

    this.microbes.push({
      id: this.nextMicrobeId++,
      targetTankId: target.id,
      x: sx,
      y: sy,
      vx: (dx / dist) * speed,
      vy: (dy / dist) * speed,
      hp: 1,
      radius: 0.045,
    });

    this.emit('sfx', 'alert');
    if (!force) {
      this.triggerConceptOnce('hepa_sterility');
    }
    this.emit('stateChanged');
  }

  recomputeCostPerKg(): void {
    const unlockedTanks = this.tanks.filter((t) => t.unlocked);
    const totalVolume = unlockedTanks.reduce((acc, t) => acc + TANK_CONFIGS[t.id].volumeLiters, 0);

    // Economy of scale: 50L -> 0, 200L -> ~16, 700L -> ~34, 1700L -> ~50
    const scaleReduction = Math.min(52, Math.log2(Math.max(1, totalVolume / 50)) * 10.2);

    // Batch learning curve
    const batchReduction = Math.min(34, this.batchesHarvested * 4.4);

    // Algae O2 savings
    const algaeCount = unlockedTanks.filter((t) => t.algaeConnected).length;
    const algaeReduction = Math.min(20, algaeCount * 6.5);

    // Auto-feed dosing efficiency
    const autoCount = unlockedTanks.filter((t) => t.autoFeed).length;
    const autoReduction = Math.min(10, autoCount * 3.2);

    // Eco / Balanced growth factor cost optimization
    const ecoBonus = unlockedTanks.some((t) => t.growthFactor === 'eco')
      ? 5.0
      : unlockedTanks.every((t) => t.growthFactor !== 'turbo')
        ? 2.0
        : 0;

    const raw =
      120.0 -
      scaleReduction -
      batchReduction -
      algaeReduction -
      autoReduction -
      this.scaffoldMasteryBonus -
      ecoBonus;

    this.costPerKg = Math.max(8.5, Math.min(120.0, Math.round(raw * 100) / 100));
  }

  private checkVictory(): void {
    if (!this.parityReached && this.costPerKg <= PARITY_TARGET) {
      this.parityReached = true;
      this.screen = 'gameover';
      this.paused = true;
      this.emit('sfx', 'harvest');
      this.emit('parityVictory');
      this.emit('stateChanged');
    }
  }

  step(dt: number): void {
    if (this.screen !== 'playing' || this.paused) return;
    const clampedDt = Math.min(0.1, Math.max(0, dt));
    this.elapsedSeconds += clampedDt;

    let changed = false;

    // Update active bioreactor tanks
    for (const tank of this.tanks) {
      if (!tank.unlocked) continue;
      if (tank.spargerFlash > 0) {
        tank.spargerFlash = Math.max(0, tank.spargerFlash - clampedDt);
      }

      if (tank.biomass < 100) {
        const gfMult =
          tank.growthFactor === 'turbo' ? 1.45 : tank.growthFactor === 'eco' ? 0.68 : 1.0;
        const brothDrain =
          (tank.growthFactor === 'turbo' ? 3.5 : tank.growthFactor === 'eco' ? 1.25 : 2.15) *
          clampedDt;
        const o2Drain =
          (tank.growthFactor === 'turbo' ? 3.1 : tank.growthFactor === 'eco' ? 1.7 : 2.25) *
          clampedDt;

        tank.broth = Math.max(0, tank.broth - brothDrain);
        if (tank.algaeConnected) {
          // Photosynthetic algae replenish O2 steadily
          tank.oxygen = Math.min(100, Math.max(0, tank.oxygen + (3.2 - o2Drain)));
        } else {
          tank.oxygen = Math.max(0, tank.oxygen - o2Drain);
        }

        // Auto-feed pump triggers below 45% broth at a 25% efficiency discount
        if (tank.autoFeed && tank.broth < 45) {
          const autoCost = Math.round(TANK_CONFIGS[tank.id].brothRefillCost * 0.75);
          if (this.funds >= autoCost) {
            this.funds -= autoCost;
            tank.broth = 100;
            this.emit('sfx', 'pump');
            this.emit('floatingText', tank.id, `Auto-Feed -$${autoCost}`, '#38e0f0');
          }
        }

        const brothFactor = tank.broth > 2 ? 0.25 + 0.75 * (tank.broth / 100) : 0.05;
        const o2Factor = tank.oxygen > 2 ? 0.22 + 0.78 * (tank.oxygen / 100) : 0.05;
        const sterilFactor = 0.25 + 0.75 * (tank.sterility / 100);
        const scafFactor =
          tank.scaffold === 'cellulose' ? 1.22 : tank.scaffold === 'soy' ? 1.12 : 1.0;

        const growthPerSec = 6.2 * gfMult * brothFactor * o2Factor * sterilFactor * scafFactor;
        const prevBio = tank.biomass;
        tank.biomass = Math.min(100, tank.biomass + growthPerSec * clampedDt);
        if (prevBio < 100 && tank.biomass >= 100) {
          this.emit('sfx', 'algae');
          this.emit('floatingText', tank.id, 'Batch Ready!', '#ffe45e');
        }
        changed = true;
      }
    }

    // Microbe spawning after tutorial finishes (or step >= 4)
    if (this.tutorialDone || this.tutorialIndex >= 4) {
      this.microbeSpawnTimer -= clampedDt;
      if (this.microbeSpawnTimer <= 0) {
        this.microbeSpawnTimer = 15 + Math.random() * 9;
        this.spawnMicrobe(false);
        changed = true;
      }
    }

    // Update drifting airborne microbes
    for (let i = this.microbes.length - 1; i >= 0; i--) {
      const m = this.microbes[i];
      m.x += m.vx * clampedDt;
      m.y += m.vy * clampedDt;
      const cfg = TANK_CONFIGS[m.targetTankId];
      const dist = Math.hypot(cfg.normX - m.x, cfg.normY - m.y);
      if (dist < 0.055) {
        const tank = this.tanks[m.targetTankId];
        if (tank && tank.unlocked) {
          tank.sterility = Math.max(25, tank.sterility - 24);
          tank.contaminated = true;
          this.emit('sfx', 'alert');
          this.emit('floatingText', tank.id, 'Contamination! -24%', '#ff5c77');
        }
        this.microbes.splice(i, 1);
        changed = true;
      }
    }

    // Gentle emergency grant if player runs completely dry and has no harvestable tank
    const canHarvest = this.tanks.some((t) => t.unlocked && t.biomass >= 99.5);
    if (!canHarvest && this.funds < 110 && this.tanks.every((t) => !t.unlocked || t.broth < 5)) {
      this.funds += 300;
      this.emit('floatingText', 0, 'STEM Lab Grant +$300', '#2de2a0');
      changed = true;
    }

    if (changed) {
      this.emit('stateChanged');
    }
  }
}
