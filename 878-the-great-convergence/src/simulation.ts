import {
  buildHurdleEvent,
  CONVERGENCE_TARGETS,
  createInitialRegions,
  REGION_ORDER,
} from './data';
import {
  GlobalMetrics,
  LeverId,
  RegionId,
  RegionState,
  SimulationState,
  TurnAllocations,
} from './types';

export function createEmptyAllocations(): TurnAllocations {
  return {
    ssa: { schooling: 0, health: 0, solar: 0 },
    sa: { schooling: 0, health: 0, solar: 0 },
    eap: { schooling: 0, health: 0, solar: 0 },
    lac: { schooling: 0, health: 0, solar: 0 },
    mena: { schooling: 0, health: 0, solar: 0 },
  };
}

export function createInitialState(highScore = 0): SimulationState {
  return {
    screen: 'title',
    viewMode: 'chart',
    year: 1990,
    turn: 1,
    maxTurns: 8,
    budget: 12,
    budgetRemaining: 12,
    emergencyReserve: 2,
    selectedRegionId: 'ssa',
    regions: createInitialRegions(),
    allocations: createEmptyAllocations(),
    tools: {
      reserveGauge: false,
      trendForecaster: false,
      trendForecasterOn: false,
      costEffectiveness: false,
      costEffectivenessOn: false,
    },
    crisesWeathered: 0,
    seenExplanations: [],
    pendingExplanations: [],
    activeHurdle: null,
    warmupGuess: null,
    tutorialStep: 1,
    score: 0,
    highScore,
    won: false,
    lastTurnDeltas: null,
  };
}

export function computeGlobalMetrics(regions: Record<RegionId, RegionState>): GlobalMetrics {
  let totalPop = 0;
  let povSum = 0;
  let lifeSum = 0;
  let schoolSum = 0;
  let immSum = 0;
  let solarSum = 0;
  let bankSum = 0;
  let gdpSum = 0;

  for (const id of REGION_ORDER) {
    const r = regions[id];
    totalPop += r.populationM;
    povSum += r.extremePoverty * r.populationM;
    lifeSum += r.lifeExpectancy * r.populationM;
    schoolSum += r.girlsSchooling * r.populationM;
    immSum += r.immunization * r.populationM;
    solarSum += r.microSolar * r.populationM;
    bankSum += r.mobileBanking * r.populationM;
    gdpSum += r.gdpPerCapita * r.populationM;
  }

  const div = Math.max(totalPop, 1);
  return {
    extremePoverty: +(povSum / div).toFixed(1),
    lifeExpectancy: +(lifeSum / div).toFixed(1),
    girlsSchooling: +(schoolSum / div).toFixed(1),
    immunization: +(immSum / div).toFixed(1),
    microSolar: +(solarSum / div).toFixed(1),
    mobileBanking: +(bankSum / div).toFixed(1),
    gdpPerCapita: Math.round(gdpSum / div),
    totalPopulationM: Math.round(totalPop),
  };
}

export function getCostEffectiveness(region: RegionState, lever: LeverId): {
  label: string;
  tier: 'high' | 'med' | 'steady';
} {
  let headroom = 0;
  if (lever === 'schooling') headroom = 100 - region.girlsSchooling;
  else if (lever === 'health') headroom = 100 - region.immunization;
  else headroom = 100 - region.microSolar;

  if (headroom >= 42) return { label: '★ High ROI', tier: 'high' };
  if (headroom >= 22) return { label: '◆ Solid ROI', tier: 'med' };
  return { label: '● Steady', tier: 'steady' };
}

export interface ProjectedRegionStep {
  gdpPerCapita: number;
  lifeExpectancy: number;
  extremePoverty: number;
  girlsSchooling: number;
  immunization: number;
  microSolar: number;
  mobileBanking: number;
  populationM: number;
  leapfrogTriggered: boolean;
  compoundingTriggered: boolean;
}

export function projectRegionStep(
  r: RegionState,
  alloc: { schooling: number; health: number; solar: number },
): ProjectedRegionStep {
  const s = alloc.schooling;
  const h = alloc.health;
  const m = alloc.solar;

  // Diminishing returns factor as metrics approach 98%
  const schoolHeadroom = Math.max(0.18, (100 - r.girlsSchooling) / 60);
  const healthHeadroom = Math.max(0.18, (100 - r.immunization) / 55);
  const solarHeadroom = Math.max(0.22, (100 - r.microSolar) / 75);

  const nextSchool = Math.min(
    99,
    +(r.girlsSchooling + 1.5 + s * 6.2 * schoolHeadroom).toFixed(1),
  );
  const nextImm = Math.min(
    99,
    +(r.immunization + 1.2 + h * 6.4 * healthHeadroom).toFixed(1),
  );
  const nextSolar = Math.min(
    98,
    +(r.microSolar + 1.4 + m * 8.5 * solarHeadroom).toFixed(1),
  );
  const nextBank = Math.min(
    98,
    +(r.mobileBanking + 1.2 + m * 7.8 * solarHeadroom + s * 1.4).toFixed(1),
  );

  const leapfrogNow = nextSolar >= 35;
  const compoundingNow = nextSchool >= 75;

  const leapfrogTriggered = !r.leapfrogged && leapfrogNow;
  const compoundingTriggered = !r.compoundingActive && compoundingNow;

  // GDP per capita growth (5-year step)
  let gdpGrowthRate = 0.08; // baseline 5-yr productivity
  gdpGrowthRate += s * 0.045;
  gdpGrowthRate += m * 0.075;
  gdpGrowthRate += h * 0.025;
  if (compoundingNow) gdpGrowthRate += 0.065;
  if (leapfrogNow) gdpGrowthRate += 0.075;
  // Catch-up convergence bonus for lower-income regions
  if (r.gdpPerCapita < 4000) gdpGrowthRate += 0.05;

  const nextGdp = Math.min(
    42000,
    Math.round(r.gdpPerCapita * (1 + gdpGrowthRate)),
  );

  // Life expectancy gain (5-year step)
  const lifeHeadroom = Math.max(0.15, (85 - r.lifeExpectancy) / 28);
  let lifeGain = 0.65 * lifeHeadroom;
  lifeGain += h * 1.85 * lifeHeadroom;
  lifeGain += s * 0.65 * lifeHeadroom;
  lifeGain += m * 0.45 * lifeHeadroom;
  if (nextImm >= 80) lifeGain += 0.45 * lifeHeadroom;
  const nextLife = Math.min(84.5, +(r.lifeExpectancy + lifeGain).toFixed(1));

  // Extreme poverty drop (5-year step)
  let povDrop = 1.1;
  povDrop += s * 2.4;
  povDrop += m * 2.8;
  povDrop += h * 1.5;
  if (compoundingNow) povDrop += 1.8;
  if (leapfrogNow) povDrop += 2.2;
  if (r.extremePoverty > 30) povDrop *= 1.22; // rapid early convergence
  const nextPoverty = Math.max(0.8, +(r.extremePoverty - povDrop).toFixed(1));

  // Population slows as girls' schooling & life expectancy rise (real demographic transition!)
  const popGrowthRate = Math.max(0.015, 0.095 - (nextSchool / 100) * 0.065);
  const nextPop = Math.round(r.populationM * (1 + popGrowthRate));

  return {
    gdpPerCapita: nextGdp,
    lifeExpectancy: nextLife,
    extremePoverty: nextPoverty,
    girlsSchooling: nextSchool,
    immunization: nextImm,
    microSolar: nextSolar,
    mobileBanking: nextBank,
    populationM: nextPop,
    leapfrogTriggered,
    compoundingTriggered,
  };
}

export function adjustAllocation(
  state: SimulationState,
  regionId: RegionId,
  lever: LeverId,
  delta: number,
): boolean {
  if (state.screen !== 'playing' || state.activeHurdle) return false;
  const current = state.allocations[regionId][lever];
  if (delta > 0) {
    if (state.budgetRemaining <= 0 || current >= 5) return false;
    state.allocations[regionId][lever] = current + 1;
    state.budgetRemaining -= 1;
    return true;
  } else if (delta < 0) {
    if (current <= 0) return false;
    state.allocations[regionId][lever] = current - 1;
    state.budgetRemaining += 1;
    return true;
  }
  return false;
}

function queueExplanationOnce(
  state: SimulationState,
  id: string,
  kicker: string,
  title: string,
  body: string,
  fact: string,
): void {
  if (state.seenExplanations.includes(id)) return;
  state.seenExplanations.push(id);
  state.pendingExplanations.push({ id, kicker, title, body, fact });
}

export function advanceSimulationTurn(state: SimulationState): void {
  if (state.screen !== 'playing' || state.activeHurdle) return;

  // Unspent credits roll into Emergency Reserve (capped at 10)
  const banked = state.budgetRemaining;
  state.emergencyReserve = Math.min(10, state.emergencyReserve + banked);

  const nextYear = state.year + 5;
  const deltas: SimulationState['lastTurnDeltas'] = {
    ssa: { gdpDelta: 0, lifeDelta: 0, povertyDelta: 0, leapfrogTriggered: false, compoundingTriggered: false },
    sa: { gdpDelta: 0, lifeDelta: 0, povertyDelta: 0, leapfrogTriggered: false, compoundingTriggered: false },
    eap: { gdpDelta: 0, lifeDelta: 0, povertyDelta: 0, leapfrogTriggered: false, compoundingTriggered: false },
    lac: { gdpDelta: 0, lifeDelta: 0, povertyDelta: 0, leapfrogTriggered: false, compoundingTriggered: false },
    mena: { gdpDelta: 0, lifeDelta: 0, povertyDelta: 0, leapfrogTriggered: false, compoundingTriggered: false },
  };

  let anyLeapfrog = false;
  let anyCompounding = false;

  for (const id of REGION_ORDER) {
    const r = state.regions[id];
    const proj = projectRegionStep(r, state.allocations[id]);

    deltas[id] = {
      gdpDelta: proj.gdpPerCapita - r.gdpPerCapita,
      lifeDelta: +(proj.lifeExpectancy - r.lifeExpectancy).toFixed(1),
      povertyDelta: +(proj.extremePoverty - r.extremePoverty).toFixed(1),
      leapfrogTriggered: proj.leapfrogTriggered,
      compoundingTriggered: proj.compoundingTriggered,
    };

    if (proj.leapfrogTriggered) anyLeapfrog = true;
    if (proj.compoundingTriggered) anyCompounding = true;

    r.year = nextYear;
    r.gdpPerCapita = proj.gdpPerCapita;
    r.lifeExpectancy = proj.lifeExpectancy;
    r.extremePoverty = proj.extremePoverty;
    r.girlsSchooling = proj.girlsSchooling;
    r.immunization = proj.immunization;
    r.microSolar = proj.microSolar;
    r.mobileBanking = proj.mobileBanking;
    r.populationM = proj.populationM;
    if (proj.leapfrogTriggered) r.leapfrogged = true;
    if (proj.compoundingTriggered) r.compoundingActive = true;

    r.history.push({
      year: nextYear,
      gdpPerCapita: r.gdpPerCapita,
      lifeExpectancy: r.lifeExpectancy,
      extremePoverty: r.extremePoverty,
      girlsSchooling: r.girlsSchooling,
      immunization: r.immunization,
      microSolar: r.microSolar,
      mobileBanking: r.mobileBanking,
    });
  }

  state.lastTurnDeltas = deltas;
  state.year = nextYear;
  state.turn += 1;

  // Award turn score based on global improvements
  const global = computeGlobalMetrics(state.regions);
  const povertyProgress = Math.max(0, 38 - global.extremePoverty);
  const lifeProgress = Math.max(0, global.lifeExpectancy - 62);
  const schoolProgress = Math.max(0, global.girlsSchooling - 62);
  state.score = Math.round(
    povertyProgress * 16 +
      lifeProgress * 22 +
      schoolProgress * 8 +
      state.crisesWeathered * 50,
  );

  // Reset allocations for the next turn & grow budget slightly as world develops
  state.allocations = createEmptyAllocations();
  const prosperityDividend = global.gdpPerCapita > 5500 ? 2 : global.gdpPerCapita > 3500 ? 1 : 0;
  state.budget = 12 + prosperityDividend;
  state.budgetRemaining = state.budget;

  // Educational pop-up triggers for newly discovered systems
  if (anyLeapfrog) {
    queueExplanationOnce(
      state,
      'leapfrog',
      'New Concept Unlocked!',
      '⚡ Micro-Solar & Mobile Leapfrogging',
      'A region just crossed 35% Micro-Solar & Mobile Banking! Instead of waiting decades for expensive power lines and brick-and-mortar banks, communities are "leapfrogging" straight to rooftop solar panels and phone banking.',
      'Real-World Fact: Just like many regions skipped landline phones and went straight to smartphones, clean micro-solar is lighting up rural homes and clinics faster than ever before.',
    );
  }

  if (anyCompounding) {
    queueExplanationOnce(
      state,
      'compounding',
      'New Concept Unlocked!',
      '🎓 Compounding Progress from Girls’ Schooling',
      'A region reached 75% Girls’ Schooling! Educated girls earn higher incomes, start businesses, and raise healthier children—so every future 5-year turn now grows faster automatically!',
      'Real-World Fact: Economists call girls’ education one of the highest-return investments on Earth because its benefits multiply across generations.',
    );
  }

  // Unlock realistic strategist tools at milestones
  if (state.turn === 2 && !state.tools.reserveGauge) {
    state.tools.reserveGauge = true;
    queueExplanationOnce(
      state,
      'tool_reserve',
      'Strategist Tool Unlocked • Turn 2',
      '🛡️ Emergency Reserve Planner',
      'Real development strategists always keep an Emergency Reserve ready for droughts, outbreaks, or price spikes. Unspent credits automatically roll into your Reserve each turn!',
      'Pro Tip: Keeping at least 2–3 Reserve credits lets you shield a region instantly when a sudden hurdle strikes.',
    );
  }

  if (state.turn === 3 && !state.tools.trendForecaster) {
    state.tools.trendForecaster = true;
    state.tools.trendForecasterOn = true;
    queueExplanationOnce(
      state,
      'tool_forecaster',
      'Strategist Tool Unlocked • Turn 3',
      '📈 Trend Forecaster Activated!',
      'You unlocked the Trend Forecaster! Dotted green arrows on the Bubble Chart now preview where each region will move next turn based on your current budget choices.',
      'Real-World Workflow: Data scientists at the UN and World Bank run "what-if" projections before committing billions in aid.',
    );
  }

  if (state.turn === 5 && !state.tools.costEffectiveness) {
    state.tools.costEffectiveness = true;
    state.tools.costEffectivenessOn = true;
    queueExplanationOnce(
      state,
      'tool_roi',
      'Strategist Tool Unlocked • Turn 5',
      '★ Cost-Effectiveness (ROI) View!',
      'You unlocked Cost-Effectiveness badges! Each investment lever now shows whether your credits will have High ROI (★), Solid ROI (◆), or Steady impact in that region.',
      'Real-World Workflow: Organizations like GiveWell and the World Bank measure impact-per-dollar to help the most people with every budget.',
    );
  }

  // Check if simulation reached 2030 (after 8 turns: 1990->2030)
  if (state.year >= 2030) {
    state.screen = 'gameover';
    state.won =
      global.extremePoverty <= CONVERGENCE_TARGETS.extremePovertyMax &&
      global.lifeExpectancy >= CONVERGENCE_TARGETS.lifeExpectancyMin &&
      global.girlsSchooling >= CONVERGENCE_TARGETS.girlsSchoolingMin;
    if (state.won) state.score += 150;
    state.highScore = Math.max(state.highScore, state.score);
    return;
  }

  // Trigger a regional/global hurdle on Turns 2, 4, 6, 7
  if ([2, 4, 6, 7].includes(state.turn)) {
    const hurdleIdx = [2, 4, 6, 7].indexOf(state.turn);
    state.activeHurdle = buildHurdleEvent(hurdleIdx, state);
  }
}

export function canUseHurdleChoice(
  state: SimulationState,
  targetRegionId: RegionId,
  choice: { reserveCost: number; requiresLever?: { lever: LeverId; minPct: number } },
): boolean {
  if (choice.reserveCost > state.emergencyReserve) return false;
  if (choice.requiresLever) {
    const r = state.regions[targetRegionId];
    const val =
      choice.requiresLever.lever === 'schooling'
        ? r.girlsSchooling
        : choice.requiresLever.lever === 'health'
          ? r.immunization
          : r.microSolar;
    if (val < choice.requiresLever.minPct) return false;
  }
  return true;
}
