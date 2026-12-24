import EventEmitter from 'eventemitter3';
import { CONCEPTS, CRISIS_EVENTS, INITIAL_GRANTS } from './data';
import type {
  ActiveCrisisEffect,
  ConceptId,
  CrisisEvent,
  CrisisId,
  GrantId,
  OutcomeTier,
  ScreenState,
  SectorId,
  SectorState,
  SimulationSnapshot,
  SinkId,
  SinkState,
  TechGrant,
} from './types';

export interface SimEvents {
  update: [SimulationSnapshot];
  concept: [ConceptId];
  crisis: [CrisisEvent];
  grantEarned: [string];
  netZeroReached: [number];
  toast: [string];
  warningPulse: [number];
  gameover: [SimulationSnapshot];
  flowChanged: [string];
}

// 1 year takes 1.65 seconds at 1x speed (so 75 years = ~2 minutes at 1x, ~1 min at 2x)
const SECONDS_PER_YEAR_1X = 1.65;
// Warming sensitivity: °C added per net GtCO2 accumulated in the tub
const WARMING_PER_GT = 0.00095;
const START_YEAR = 2025;
const END_YEAR = 2100;
const START_WARMING_C = 1.15;
const OVERFLOW_WARMING_C = 2.50;
const MIN_WARMING_C = 0.85;

export class Simulation extends EventEmitter<SimEvents> {
  screen: ScreenState = 'title';
  year = START_YEAR;
  private yearFraction = 0;

  warmingC = START_WARMING_C;
  peakWarmingC = START_WARMING_C;
  baseOceanDrain = 14;
  permanentOceanBonus = 0;

  budget = 30;
  readonly maxBudget = 100;
  readonly budgetPerYear = 12;

  speed: 0 | 1 | 2 = 1;
  modalPaused = false;

  grantTokens = 0;
  grants: TechGrant[] = [];
  private earnedMilestones = new Set<string>();
  private seenConcepts = new Set<ConceptId>();
  private triggeredCrises = new Set<CrisisId>();
  private activeEffects: ActiveCrisisEffect[] = [];

  firstNetZeroYear: number | null = null;
  private wasNetZero = false;
  private warningCooldown = 0;
  outcome: OutcomeTier | null = null;

  sectors!: Record<SectorId, SectorState>;
  sinks!: Record<SinkId, SinkState>;

  constructor() {
    super();
    this.reset('title');
  }

  reset(targetScreen: ScreenState = 'title'): void {
    this.screen = targetScreen;
    this.year = START_YEAR;
    this.yearFraction = 0;
    this.warmingC = START_WARMING_C;
    this.peakWarmingC = START_WARMING_C;
    this.baseOceanDrain = 14;
    this.permanentOceanBonus = 0;
    this.budget = 30;
    this.speed = 1;
    this.modalPaused = false;
    this.grantTokens = 0;
    this.grants = INITIAL_GRANTS.map((g) => ({ ...g, unlocked: false }));
    this.earnedMilestones.clear();
    this.seenConcepts.clear();
    this.triggeredCrises.clear();
    this.activeEffects = [];
    this.firstNetZeroYear = null;
    this.wasNetZero = false;
    this.warningCooldown = 0;
    this.outcome = null;

    this.sectors = {
      coal: {
        id: 'coal',
        name: 'Coal & Power',
        shortName: 'Coal',
        iconKey: 'coal_icon',
        iconPath: 'assets/sprites/coal_icon.png',
        flow: 16,
        minFlow: 0,
        maxFlow: 18,
        stepSize: 2,
        cutCost: 10,
        efficiencyMult: 1.0,
      },
      industry: {
        id: 'industry',
        name: 'Steel & Cement',
        shortName: 'Industry',
        iconKey: 'industry_icon',
        iconPath: 'assets/sprites/industry_icon.png',
        flow: 12,
        minFlow: 0,
        maxFlow: 14,
        stepSize: 2,
        cutCost: 12,
        efficiencyMult: 1.0,
      },
      transport: {
        id: 'transport',
        name: 'Transport',
        shortName: 'Transport',
        iconKey: 'transport_icon',
        iconPath: 'assets/sprites/transport_icon.png',
        flow: 10,
        minFlow: 0,
        maxFlow: 12,
        stepSize: 2,
        cutCost: 11,
        efficiencyMult: 1.0,
      },
    };

    this.sinks = {
      forest: {
        id: 'forest',
        name: 'Reforestation',
        shortName: 'Forests',
        iconKey: 'forest_icon',
        iconPath: 'assets/sprites/forest_icon.png',
        capacity: 4,
        minCapacity: 2,
        maxCapacity: 14,
        stepSize: 2,
        expandCost: 12,
        boostMult: 1.0,
      },
      dac: {
        id: 'dac',
        name: 'Direct Air Capture',
        shortName: 'DAC Tech',
        iconKey: 'dac_icon',
        iconPath: 'assets/sprites/dac_icon.png',
        capacity: 0,
        minCapacity: 0,
        maxCapacity: 12,
        stepSize: 2,
        expandCost: 15,
        boostMult: 1.0,
      },
    };

    this.emit('update', this.getSnapshot());
  }

  startPlaying(): void {
    this.reset('playing');
  }

  setSpeed(speed: 0 | 1 | 2): void {
    this.speed = speed;
    this.emit('update', this.getSnapshot());
  }

  setModalPaused(paused: boolean): void {
    this.modalPaused = paused;
    this.emit('update', this.getSnapshot());
  }

  getSectorEffectiveFlow(id: SectorId): number {
    const s = this.sectors[id];
    return Number((s.flow * s.efficiencyMult).toFixed(1));
  }

  getSinkEffectiveCapacity(id: SinkId): number {
    const s = this.sinks[id];
    return Number((s.capacity * s.boostMult).toFixed(1));
  }

  getOceanDrain(): number {
    // Oceans absorb slightly less CO2 if warming exceeds 1.8°C
    const heatPenalty = this.warmingC > 1.8 ? Math.min(2.5, (this.warmingC - 1.8) * 3.5) : 0;
    return Math.max(8, Number((this.baseOceanDrain + this.permanentOceanBonus - heatPenalty).toFixed(1)));
  }

  getFlows(): { inflowGt: number; outflowGt: number; netFlowGt: number; oceanDrainGt: number } {
    let inflow =
      this.getSectorEffectiveFlow('coal') +
      this.getSectorEffectiveFlow('industry') +
      this.getSectorEffectiveFlow('transport');

    const oceanDrainGt = this.getOceanDrain();
    let outflow =
      oceanDrainGt +
      this.getSinkEffectiveCapacity('forest') +
      this.getSinkEffectiveCapacity('dac');

    for (const fx of this.activeEffects) {
      inflow += fx.inflowDelta;
      outflow += fx.drainDelta;
    }

    inflow = Math.max(0, Number(inflow.toFixed(1)));
    outflow = Math.max(4, Number(outflow.toFixed(1)));
    const netFlowGt = Number((inflow - outflow).toFixed(1));
    return { inflowGt: inflow, outflowGt: outflow, netFlowGt, oceanDrainGt };
  }

  cutSector(id: SectorId): boolean {
    if (this.screen !== 'playing') return false;
    const s = this.sectors[id];
    if (s.flow <= s.minFlow) return false;
    if (this.budget < s.cutCost) return false;

    this.budget -= s.cutCost;
    s.flow = Math.max(s.minFlow, s.flow - s.stepSize);
    this.checkPostActionState(`Cut ${s.shortName} emissions`);
    return true;
  }

  raiseSector(id: SectorId): boolean {
    if (this.screen !== 'playing') return false;
    const s = this.sectors[id];
    if (s.flow >= s.maxFlow) return false;

    s.flow = Math.min(s.maxFlow, s.flow + s.stepSize);
    // Re-opening fossil capacity refunds a tiny fraction of budget
    this.budget = Math.min(this.maxBudget, this.budget + 4);
    this.checkPostActionState(`Raised ${s.shortName} output`);
    return true;
  }

  expandSink(id: SinkId): boolean {
    if (this.screen !== 'playing') return false;
    const s = this.sinks[id];
    if (s.capacity >= s.maxCapacity) return false;
    if (this.budget < s.expandCost) return false;

    this.budget -= s.expandCost;
    s.capacity = Math.min(s.maxCapacity, s.capacity + s.stepSize);

    if (id === 'dac') {
      this.triggerConceptOnce('dac_tech');
    }

    this.checkPostActionState(`Expanded ${s.shortName} drain`);
    return true;
  }

  unlockGrant(id: GrantId): boolean {
    if (this.grantTokens <= 0) return false;
    const grant = this.grants.find((g) => g.id === id);
    if (!grant || grant.unlocked) return false;

    grant.unlocked = true;
    this.grantTokens -= 1;

    switch (id) {
      case 'smart_grid':
        this.sectors.coal.efficiencyMult = 0.75;
        this.sectors.coal.cutCost = Math.max(6, this.sectors.coal.cutCost - 3);
        break;
      case 'green_steel':
        this.sectors.industry.efficiencyMult = 0.70;
        break;
      case 'ev_rail':
        this.sectors.transport.efficiencyMult = 0.70;
        break;
      case 'super_forest':
        this.sinks.forest.boostMult = 1.5;
        break;
      case 'modular_dac':
        this.sinks.dac.boostMult = 1.5;
        this.sinks.dac.expandCost = Math.max(9, this.sinks.dac.expandCost - 4);
        this.triggerConceptOnce('dac_tech');
        break;
    }

    this.emit('toast', `Grant Unlocked: ${grant.title}!`);
    this.checkPostActionState(`Unlocked ${grant.title}`);
    return true;
  }

  resolveCrisisOption(crisis: CrisisEvent, optionIndex: 0 | 1): boolean {
    const opt = crisis.options[optionIndex];
    if (this.budget < opt.budgetCost) return false;

    this.budget -= opt.budgetCost;
    if (opt.permanentOceanBonus) {
      this.permanentOceanBonus += opt.permanentOceanBonus;
    }
    if (opt.inflowDelta !== 0 || opt.drainDelta !== 0) {
      this.activeEffects.push({
        id: crisis.id,
        title: crisis.title,
        inflowDelta: opt.inflowDelta,
        drainDelta: opt.drainDelta,
        yearsRemaining: opt.durationYears,
      });
    }
    this.emit('toast', `Policy applied: ${opt.label}`);
    this.emit('update', this.getSnapshot());
    return true;
  }

  getUnlockedConcepts(): ConceptId[] {
    return Array.from(this.seenConcepts);
  }

  getAllConcepts() {
    return Object.values(CONCEPTS);
  }

  private triggerConceptOnce(id: ConceptId): void {
    if (this.seenConcepts.has(id)) return;
    this.seenConcepts.add(id);
    this.emit('concept', id);
  }

  private awardGrantMilestone(key: string, reason: string): void {
    if (this.earnedMilestones.has(key)) return;
    const anyLocked = this.grants.some((g) => !g.unlocked);
    if (!anyLocked) return;
    this.earnedMilestones.add(key);
    this.grantTokens += 1;
    this.emit('grantEarned', reason);
  }

  private checkPostActionState(reason: string): void {
    const { inflowGt, netFlowGt } = this.getFlows();
    const isNetZero = Math.abs(netFlowGt) <= 1.5;
    const isNetNegative = netFlowGt < -1.5;

    if (inflowGt <= 26) {
      this.awardGrantMilestone('cut_12gt', 'Emissions Reduced Below 26 Gt/yr!');
    }
    if (isNetZero || isNetNegative) {
      if (this.firstNetZeroYear === null) {
        this.firstNetZeroYear = this.year;
        this.emit('netZeroReached', this.year);
        this.awardGrantMilestone('reached_net_zero', 'First Net Zero Balance Reached!');
      }
      if (!this.wasNetZero) {
        this.triggerConceptOnce('net_zero');
      }
      this.wasNetZero = true;
    } else {
      this.wasNetZero = false;
    }

    if (isNetNegative) {
      this.triggerConceptOnce('net_negative');
    }

    this.emit('flowChanged', reason);
    this.emit('update', this.getSnapshot());
  }

  step(dtSeconds: number): void {
    if (this.screen !== 'playing' || this.modalPaused || this.speed === 0) return;

    const effectiveDt = Math.min(dtSeconds, 0.25) * this.speed;
    const yearsDelta = effectiveDt / SECONDS_PER_YEAR_1X;
    this.yearFraction += yearsDelta;

    const { netFlowGt } = this.getFlows();
    // Smooth continuous water height change
    this.warmingC = Math.max(
      MIN_WARMING_C,
      this.warmingC + netFlowGt * WARMING_PER_GT * yearsDelta
    );
    if (this.warmingC > this.peakWarmingC) {
      this.peakWarmingC = this.warmingC;
    }

    // Periodic warning audio pulse when above 1.5°C and still filling
    this.warningCooldown -= dtSeconds;
    if (this.warmingC >= 1.55 && netFlowGt > 2 && this.warningCooldown <= 0) {
      this.warningCooldown = this.warmingC >= 2.0 ? 3.2 : 5.5;
      this.emit('warningPulse', this.warmingC);
    }

    // Concept: Carbon Budget when approaching 1.35°C
    if (this.warmingC >= 1.35) {
      this.triggerConceptOnce('carbon_budget');
    }

    // Overflow Loss Check
    if (this.warmingC >= OVERFLOW_WARMING_C) {
      this.warmingC = OVERFLOW_WARMING_C;
      this.finishGame('overflow');
      return;
    }

    // Process whole-year ticks
    while (this.yearFraction >= 1.0 && this.screen === 'playing') {
      this.yearFraction -= 1.0;
      this.advanceOneYear();
    }

    this.emit('update', this.getSnapshot());
  }

  private advanceOneYear(): void {
    this.year += 1;
    this.budget = Math.min(this.maxBudget, this.budget + this.budgetPerYear);

    // Tick down active crisis effects
    for (const fx of this.activeEffects) {
      fx.yearsRemaining -= 1;
    }
    this.activeEffects = this.activeEffects.filter((fx) => fx.yearsRemaining > 0);

    // Year-based grant milestones
    if (this.year === 2033) {
      this.awardGrantMilestone('year_2033', '2033 Clean Tech Innovation Grant!');
    } else if (this.year === 2052) {
      this.awardGrantMilestone('year_2052', 'Mid-Century Climate Accelerator Grant!');
    } else if (this.year === 2075) {
      this.awardGrantMilestone('year_2075', '2075 Global Resilience Grant!');
    }

    // Crisis triggers
    if (this.year === 2037 && !this.triggeredCrises.has('heatwave_surge')) {
      this.fireCrisis('heatwave_surge');
    } else if (
      (this.year === 2050 || this.warmingC >= 1.48) &&
      this.year >= 2031 &&
      !this.triggeredCrises.has('wildfire_spike')
    ) {
      this.fireCrisis('wildfire_spike');
    } else if (
      (this.year === 2066 || this.warmingC >= 1.68) &&
      this.year >= 2042 &&
      !this.triggeredCrises.has('ocean_stress')
    ) {
      this.fireCrisis('ocean_stress');
    } else if (this.warmingC >= 1.82 && !this.triggeredCrises.has('permafrost_thaw')) {
      this.fireCrisis('permafrost_thaw');
    }

    // End of century win check
    if (this.year >= END_YEAR) {
      this.year = END_YEAR;
      if (this.warmingC <= 1.50) {
        this.finishGame('paris_champion');
      } else if (this.warmingC <= 2.00) {
        this.finishGame('stabilized');
      } else {
        this.finishGame('narrow_recovery');
      }
    }
  }

  private fireCrisis(id: CrisisId): void {
    const ev = CRISIS_EVENTS.find((c) => c.id === id);
    if (!ev) return;
    this.triggeredCrises.add(id);
    this.seenConcepts.add('feedback_loop');
    this.emit('crisis', ev);
  }

  private finishGame(outcome: OutcomeTier): void {
    this.outcome = outcome;
    this.screen = 'gameover';
    this.speed = 0;
    const snap = this.getSnapshot();
    this.emit('update', snap);
    this.emit('gameover', snap);
  }

  computeScore(): number {
    const progress = (this.year - START_YEAR) / (END_YEAR - START_YEAR);
    const tempBonus = Math.max(0, Math.round((OVERFLOW_WARMING_C - this.warmingC) * 1000));
    const netZeroBonus = this.firstNetZeroYear ? Math.max(0, (END_YEAR - this.firstNetZeroYear) * 15) : 0;
    const grantBonus = this.grants.filter((g) => g.unlocked).length * 120;
    return Math.round(progress * 500 + tempBonus + netZeroBonus + grantBonus);
  }

  getSnapshot(): SimulationSnapshot {
    const { inflowGt, outflowGt, netFlowGt, oceanDrainGt } = this.getFlows();
    const isNetZero = Math.abs(netFlowGt) <= 1.5;
    const isNetNegative = netFlowGt < -1.5;
    return {
      screen: this.screen,
      year: this.year,
      startYear: START_YEAR,
      endYear: END_YEAR,
      warmingC: Number(this.warmingC.toFixed(2)),
      peakWarmingC: Number(this.peakWarmingC.toFixed(2)),
      inflowGt,
      outflowGt,
      oceanDrainGt,
      netFlowGt,
      isNetZero,
      isNetNegative,
      firstNetZeroYear: this.firstNetZeroYear,
      budget: Math.floor(this.budget),
      maxBudget: this.maxBudget,
      budgetPerYear: this.budgetPerYear,
      speed: this.speed,
      modalPaused: this.modalPaused,
      grantTokens: this.grantTokens,
      grantsUnlockedCount: this.grants.filter((g) => g.unlocked).length,
      sectors: {
        coal: { ...this.sectors.coal },
        industry: { ...this.sectors.industry },
        transport: { ...this.sectors.transport },
      },
      sinks: {
        forest: { ...this.sinks.forest },
        dac: { ...this.sinks.dac },
      },
      activeEffects: this.activeEffects.map((e) => ({ ...e })),
      outcome: this.outcome,
      score: this.computeScore(),
    };
  }
}
