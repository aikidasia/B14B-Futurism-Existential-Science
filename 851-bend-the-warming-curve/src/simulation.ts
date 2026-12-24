import { LEVERS, MILESTONES } from './data';
import type {
  ActiveEvent,
  EventId,
  HistoryPoint,
  LeverId,
  MilestoneDef,
  SimState,
} from './types';

export interface StepResult {
  newMilestones: MilestoneDef[];
  newTopics: string[];
  newWarnings: EventId[];
  gameEnded: boolean;
}

export function createInitialState(
  bestWarming = 3.5,
  bestScore = 0,
): SimState {
  const initialHistory: HistoryPoint = {
    turn: 0,
    yearLabel: '2025',
    warming: 3.5,
    cleanCost: 120,
    fossilCost: 68,
    cleanShare: 18,
    emissionsGt: 42.0,
    cleanSupplyGW: 22,
    demandGW: 120,
    transmissionCapGW: 65,
  };

  return {
    screen: 'title',
    year: 2025,
    quarter: 1,
    turn: 0,
    maxTurns: 100, // 25 years (2025 Q1 -> 2050 Q1)
    paused: true,
    speed: 1,
    budget: 36,
    annualIncome: 15,
    goodwill: 72,
    projectedWarming: 3.5,
    cleanCostPerMWh: 120,
    fossilCostPerMWh: 68,
    cumCleanDeployedGW: 18,
    rawCleanCapacityGW: 22,
    deliveredCleanGW: 22,
    curtailedCleanGW: 0,
    fossilSupplyGW: 102,
    transmissionCapGW: 65,
    batteryReserveGW: 10,
    demandGW: 120,
    emissionsGt: 42.0,
    cleanSharePct: 18,
    costDropPct: 0,
    parityReached: false,
    apathyTurns: 0,
    score: 0,
    lives: 3,
    levers: {
      rd_subsidies: 0,
      grid_transmission: 0,
      heat_pumps: 0,
      industrial_decarb: 0,
    },
    activeEvents: [],
    history: [initialHistory],
    milestonesReached: [],
    seenTopics: [],
    outcome: 'none',
    bestWarming,
    bestScore,
  };
}

export function getLeverCost(state: SimState, id: LeverId): number {
  const cfg = LEVERS[id];
  const lvl = state.levers[id];
  let cost = cfg.baseCost + lvl * cfg.costStep;

  // Supply Chain Hiccup temporarily raises clean-tech/grid hardware costs by 35%
  const hasSupplyHiccup = state.activeEvents.some((e) => e.id === 'supply_chain');
  if (hasSupplyHiccup && (id === 'rd_subsidies' || id === 'grid_transmission')) {
    cost = Math.round(cost * 1.35);
  }

  // Once Grid Parity is reached, R&D and clean deployment become slightly cheaper
  if (state.parityReached && id === 'rd_subsidies') {
    cost = Math.max(10, Math.round(cost * 0.85));
  }

  return cost;
}

export function canInvest(state: SimState, id: LeverId): boolean {
  const cfg = LEVERS[id];
  if (state.levers[id] >= cfg.maxLevel) return false;
  return state.budget >= getLeverCost(state, id);
}

export function applyInvestment(
  state: SimState,
  id: LeverId,
): { ok: boolean; topicToExplain: string | null } {
  if (!canInvest(state, id)) {
    return { ok: false, topicToExplain: null };
  }

  const cost = getLeverCost(state, id);
  state.budget = Math.max(0, Math.round((state.budget - cost) * 10) / 10);
  state.levers[id] += 1;
  state.apathyTurns = 0;

  // Immediate tangible feedback on investment
  if (id === 'rd_subsidies') {
    state.cumCleanDeployedGW += 26 + state.levers.rd_subsidies * 14;
    state.rawCleanCapacityGW += 12 + state.levers.rd_subsidies * 2;
    state.goodwill = Math.min(100, state.goodwill + 2);
  } else if (id === 'grid_transmission') {
    state.transmissionCapGW += 32;
    state.batteryReserveGW += 10;
    state.goodwill = Math.min(100, state.goodwill + 2);
  } else if (id === 'heat_pumps') {
    state.goodwill = Math.min(100, state.goodwill + 3);
  } else if (id === 'industrial_decarb') {
    state.goodwill = Math.min(100, state.goodwill + 2);
  }

  recomputeDerivedMetrics(state);

  const topicId = LEVERS[id].topicId ?? null;
  let topicToExplain: string | null = null;
  if (topicId && !state.seenTopics.includes(topicId)) {
    state.seenTopics.push(topicId);
    topicToExplain = topicId;
  }

  return { ok: true, topicToExplain };
}

function recomputeDerivedMetrics(state: SimState): void {
  // Wright's Law learning curve: cost drops 80-90% as cumulative deployment scales
  const ratio = Math.max(1, state.cumCleanDeployedGW / 18);
  state.cleanCostPerMWh = Math.max(
    14,
    Math.round(120 * Math.pow(ratio, -0.36) * 10) / 10,
  );
  state.costDropPct = Math.max(
    0,
    Math.min(90, Math.round(((120 - state.cleanCostPerMWh) / 120) * 100)),
  );
  state.parityReached = state.cleanCostPerMWh <= state.fossilCostPerMWh;

  // Check if extreme weather is active
  const heatwave = state.activeEvents.find((e) => e.id === 'extreme_weather');
  const heatwaveSpike = heatwave
    ? Math.max(8, 24 - state.levers.heat_pumps * 1.4)
    : 0;

  // Base demand grows modestly with economy, offset by heat pump efficiency
  const baseDemand =
    120 +
    state.turn * 0.65 -
    state.levers.heat_pumps * 2.4 +
    state.levers.industrial_decarb * 1.1;
  state.demandGW = Math.round(Math.max(95, baseDemand + heatwaveSpike));

  // Delivered clean power is capped by transmission capacity
  state.deliveredCleanGW = Math.min(
    state.rawCleanCapacityGW,
    state.transmissionCapGW,
  );
  state.curtailedCleanGW = Math.max(
    0,
    Math.round(state.rawCleanCapacityGW - state.deliveredCleanGW),
  );

  // Fossil power gradually retires as clean energy fills demand, unless deficit occurs
  const neededFossil = Math.max(0, state.demandGW - state.deliveredCleanGW);
  const maxAvailableFossil = Math.max(
    12,
    108 - state.turn * 0.45 - state.levers.industrial_decarb * 2.5,
  );
  state.fossilSupplyGW = Math.round(Math.min(neededFossil, maxAvailableFossil));

  const totalDelivered = Math.max(
    1,
    state.deliveredCleanGW + state.fossilSupplyGW,
  );
  state.cleanSharePct = Math.min(
    98,
    Math.max(5, Math.round((state.deliveredCleanGW / totalDelivered) * 100)),
  );

  // Emissions breakdown (42 Gt/yr baseline):
  // Power sector ~18 Gt, Buildings ~10 Gt, Industry/Transport ~14 Gt
  const powerEmissions = 18.0 * (1 - state.cleanSharePct / 100) + 0.6;
  const buildingCleanFactor =
    (state.levers.heat_pumps / 10) * (0.45 + 0.55 * (state.cleanSharePct / 100));
  const buildingEmissions = 10.0 * (1 - buildingCleanFactor * 0.88);
  const industryCleanFactor =
    (state.levers.industrial_decarb / 10) *
    (0.55 + 0.45 * (state.cleanSharePct / 100));
  const industryEmissions = 14.0 * (1 - industryCleanFactor * 0.88);

  state.emissionsGt =
    Math.round((powerEmissions + buildingEmissions + industryEmissions) * 10) /
    10;

  // Score calculation: rewards lower warming, clean share, goodwill, and cost drops
  const warmingBent = Math.max(0, 3.5 - state.projectedWarming);
  state.score = Math.round(
    warmingBent * 1200 +
      state.cleanSharePct * 12 +
      state.costDropPct * 8 +
      state.goodwill * 5 +
      state.milestonesReached.length * 250,
  );
}

export function advanceQuarter(state: SimState): StepResult {
  const newMilestones: MilestoneDef[] = [];
  const newTopics: string[] = [];
  const newWarnings: EventId[] = [];

  if (state.screen !== 'playing') {
    return { newMilestones, newTopics, newWarnings, gameEnded: false };
  }

  state.turn += 1;
  state.quarter += 1;
  if (state.quarter > 4) {
    state.quarter = 1;
    state.year += 1;
  }

  // Track fatalistic apathy (no investments across turns)
  const totalLevels =
    state.levers.rd_subsidies +
    state.levers.grid_transmission +
    state.levers.heat_pumps +
    state.levers.industrial_decarb;
  if (totalLevels === 0) {
    state.apathyTurns += 1;
  }

  // Organic clean energy growth: driven by R&D + huge snowball once Grid Parity is reached!
  const parityBoost = state.parityReached ? 2.4 : 1.0;
  const rdGrowth = (1.5 + state.levers.rd_subsidies * 3.8) * parityBoost;
  state.cumCleanDeployedGW += rdGrowth * 5.2;
  state.rawCleanCapacityGW = Math.min(
    360,
    Math.round((state.rawCleanCapacityGW + rdGrowth * 0.85) * 10) / 10,
  );

  // Decrement timed events
  state.activeEvents = state.activeEvents
    .map((ev) => ({ ...ev, quartersLeft: ev.quartersLeft - 1 }))
    .filter((ev) => {
      if (ev.id === 'supply_chain' || ev.id === 'extreme_weather') {
        return ev.quartersLeft > 0;
      }
      return false; // Dynamic grid events are recomputed freshly below
    });

  // Trigger scheduled realistic market / climate events
  if (state.turn === 14 || state.turn === 46) {
    if (!state.activeEvents.some((e) => e.id === 'supply_chain')) {
      state.activeEvents.push({
        id: 'supply_chain',
        title: 'Supply Chain Hiccup',
        badge: 'Mineral Shortage (+35% Tech Cost)',
        severity: 'warn',
        quartersLeft: 4,
        summary: 'Lithium & rare-earth shortages raise R&D & Grid upgrade costs.',
        remedyHint: 'Focus on Heat Pumps or wait 4 quarters for mines to catch up.',
      });
      newWarnings.push('supply_chain');
      if (!state.seenTopics.includes('supply_chain')) {
        state.seenTopics.push('supply_chain');
        newTopics.push('supply_chain');
      }
    }
  }

  if (
    (state.turn === 22 || state.turn === 54 || state.turn === 76) &&
    state.projectedWarming > 2.05
  ) {
    if (!state.activeEvents.some((e) => e.id === 'extreme_weather')) {
      state.activeEvents.push({
        id: 'extreme_weather',
        title: 'Extreme Weather Heatwave',
        badge: 'AC Demand Spike!',
        severity: 'alert',
        quartersLeft: 3,
        summary: 'Unseasonal heatwave spikes AC electricity demand across cities.',
        remedyHint: 'Battery reserves & Heat Pumps cushion peak demand.',
      });
      newWarnings.push('extreme_weather');
      if (!state.seenTopics.includes('extreme_weather')) {
        state.seenTopics.push('extreme_weather');
        newTopics.push('extreme_weather');
      }
    }
  }

  const prevParity = state.parityReached;
  recomputeDerivedMetrics(state);

  // Check Grid Parity breakthrough topic
  if (!prevParity && state.parityReached && !state.seenTopics.includes('grid_parity')) {
    state.seenTopics.push('grid_parity');
    newTopics.push('grid_parity');
  }

  // Dynamic Grid Bottleneck check
  if (state.curtailedCleanGW >= 6) {
    state.activeEvents.push({
      id: 'grid_bottleneck',
      title: 'Grid Bottleneck',
      badge: `${state.curtailedCleanGW} GW Clean Blocked`,
      severity: 'warn',
      quartersLeft: 1,
      summary: 'Old power lines cap clean wind/solar distribution.',
      remedyHint: 'Invest in Grid Transmission to unlock clean power!',
    });
    if (!state.seenTopics.includes('grid_bottleneck')) {
      state.seenTopics.push('grid_bottleneck');
      newTopics.push('grid_bottleneck');
    }
  }

  // Dynamic Energy Deficit check (rolling brownouts)
  const effectiveSupply =
    state.deliveredCleanGW + state.fossilSupplyGW + state.batteryReserveGW;
  if (effectiveSupply < state.demandGW - 1) {
    const gap = Math.round(state.demandGW - effectiveSupply);
    state.activeEvents.push({
      id: 'energy_deficit',
      title: 'Energy Deficit',
      badge: `Brownouts (-${gap} GW)`,
      severity: 'alert',
      quartersLeft: 1,
      summary: 'Demand outpaces grid supply, costing goodwill & momentum.',
      remedyHint: 'Upgrade Grid Transmission or Heat Pumps immediately!',
    });
    state.goodwill = Math.max(0, state.goodwill - 5);
    newWarnings.push('energy_deficit');
    if (!state.seenTopics.includes('energy_deficit')) {
      state.seenTopics.push('energy_deficit');
      newTopics.push('energy_deficit');
    }
  } else {
    // Stable clean grid gradually rebuilds goodwill
    const goodwillDelta =
      state.apathyTurns >= 6
        ? -2.5
        : state.cleanSharePct >= 45
          ? 1.5
          : 0.5;
    state.goodwill = Math.max(
      0,
      Math.min(100, Math.round((state.goodwill + goodwillDelta) * 10) / 10),
    );
  }

  // Update projected warming smoothly toward emissions trajectory
  const targetWarming = 1.52 + (state.emissionsGt / 42.0) * 1.98;
  const inertia = 0.22;
  const apathyPenalty = state.apathyTurns >= 8 ? 0.015 : 0;
  state.projectedWarming =
    Math.round(
      Math.max(
        1.55,
        Math.min(
          3.85,
          state.projectedWarming +
            (targetWarming - state.projectedWarming) * inertia +
            apathyPenalty,
        ),
      ) * 100,
    ) / 100;

  // Quarterly budget income scales with Goodwill + Clean Economy dividend
  const parityDividend = state.parityReached ? 3.5 : 0;
  const quarterlyIncome =
    Math.round((8.5 + state.goodwill * 0.08 + parityDividend) * 10) / 10;
  state.annualIncome = Math.round(quarterlyIncome * 4);
  state.budget = Math.round((state.budget + quarterlyIncome) * 10) / 10;

  // Check milestones
  const milestoneChecks: Record<string, boolean> = {
    grid_parity: state.parityReached,
    supergrid:
      state.transmissionCapGW >= 180 &&
      !state.activeEvents.some((e) => e.id === 'grid_bottleneck'),
    clean_majority: state.cleanSharePct >= 50,
    below_25: state.projectedWarming <= 2.5,
    target_18: state.projectedWarming <= 1.85,
  };

  for (const m of MILESTONES) {
    if (!state.milestonesReached.includes(m.id) && milestoneChecks[m.id]) {
      state.milestonesReached.push(m.id);
      state.budget = Math.round((state.budget + m.bonusBudget) * 10) / 10;
      state.goodwill = Math.min(100, state.goodwill + m.bonusGoodwill);
      newMilestones.push(m);
    }
  }

  // Update lives indicator (3 hearts mapped to goodwill health)
  state.lives = state.goodwill > 55 ? 3 : state.goodwill > 25 ? 2 : state.goodwill > 0 ? 1 : 0;

  // Recompute final score after milestones
  recomputeDerivedMetrics(state);

  // Record history point
  state.history.push({
    turn: state.turn,
    yearLabel: `${state.year}`,
    warming: state.projectedWarming,
    cleanCost: state.cleanCostPerMWh,
    fossilCost: state.fossilCostPerMWh,
    cleanShare: state.cleanSharePct,
    emissionsGt: state.emissionsGt,
    cleanSupplyGW: state.deliveredCleanGW,
    demandGW: state.demandGW,
    transmissionCapGW: state.transmissionCapGW,
  });

  // Check end-of-game conditions
  let gameEnded = false;
  if (state.goodwill <= 0) {
    state.screen = 'gameover';
    state.outcome = 'stalled';
    state.paused = true;
    gameEnded = true;
  } else if (state.turn >= state.maxTurns) {
    state.screen = 'gameover';
    state.paused = true;
    if (state.projectedWarming <= 1.85) {
      state.outcome = 'victory';
    } else if (state.projectedWarming <= 2.4) {
      state.outcome = 'partial';
    } else {
      state.outcome = 'stalled';
    }
    gameEnded = true;
  }

  if (gameEnded) {
    if (state.projectedWarming < state.bestWarming) {
      state.bestWarming = state.projectedWarming;
    }
    if (state.score > state.bestScore) {
      state.bestScore = state.score;
    }
  }

  return { newMilestones, newTopics, newWarnings, gameEnded };
}
