import { CONCEPTS, CRISES, ERAS } from './data';
import type { PillarId, SimState, ThreatId } from './types';

export const MAX_YEAR = 500;
export const YEARS_PER_DECADE = 10;
export const MAX_PILLAR_ALLOC = 5;

export function createInitialState(skipTutorial = false): SimState {
  const state: SimState = {
    screen: 'title',
    year: 0,
    decade: 0,
    eraIndex: 0,
    baseBudget: 10,
    bonusBudget: 0,
    allocations: {
      poverty: 2,
      healthcare: 2,
      cleanEnergy: 2,
      pandemicReadiness: 1,
      bioDomes: 2,
      planetaryDefense: 1,
    },
    cumulativeInvest: {
      poverty: 0,
      healthcare: 0,
      cleanEnergy: 0,
      pandemicReadiness: 0,
      bioDomes: 0,
      planetaryDefense: 0,
    },
    publicTrust: 74,
    futureSafety: 68,
    workerStrain: 10,
    threats: {
      soilDepletion: 22,
      antibioticResistance: 18,
      climateTipping: 24,
    },
    loans: [],
    score: 0,
    lastDecadeSummary: 'Year 0: Balance today’s families with the centuries ahead.',
    seenConcepts: [],
    seenCrises: [],
    pendingConcepts: [],
    activeCrisisId: null,
    tutorialStep: skipTutorial ? -1 : 0,
    collapseReason: null,
    legacyTitle: null,
  };
  recomputeDerived(state);
  return state;
}

export function getLoanPaymentTotal(state: SimState): number {
  return state.loans.reduce((sum, l) => sum + l.paymentPerDecade, 0);
}

export function getAvailableBudget(state: SimState): number {
  const prosperityBonus = state.publicTrust >= 75 ? 2 : state.publicTrust >= 50 ? 1 : 0;
  const eraScale = Math.floor(state.eraIndex * 0.5);
  const debtDrag = getLoanPaymentTotal(state);
  return Math.max(4, state.baseBudget + prosperityBonus + eraScale + state.bonusBudget - debtDrag);
}

export function getAllocatedTotal(state: SimState): number {
  return (Object.values(state.allocations) as number[]).reduce((a, b) => a + b, 0);
}

export function getBudgetRemaining(state: SimState): number {
  return getAvailableBudget(state) - getAllocatedTotal(state);
}

export function clampAllocationsToBudget(state: SimState): void {
  const maxB = getAvailableBudget(state);
  let total = getAllocatedTotal(state);
  const order: PillarId[] = [
    'planetaryDefense',
    'pandemicReadiness',
    'bioDomes',
    'cleanEnergy',
    'healthcare',
    'poverty',
  ];
  while (total > maxB) {
    let reduced = false;
    for (const id of order) {
      if (state.allocations[id] > 0 && total > maxB) {
        state.allocations[id] -= 1;
        total -= 1;
        reduced = true;
      }
    }
    if (!reduced) break;
  }
}

export function recomputeDerived(state: SimState): void {
  const avgThreat =
    (state.threats.soilDepletion +
      state.threats.antibioticResistance +
      state.threats.climateTipping) /
    3;
  const defenseBonus = Math.min(18, state.cumulativeInvest.planetaryDefense * 1.1);
  const ecoBonus = Math.min(12, (state.cumulativeInvest.cleanEnergy + state.cumulativeInvest.bioDomes) * 0.35);
  state.futureSafety = Math.round(
    Math.max(0, Math.min(100, 100 - avgThreat * 1.05 + defenseBonus * 0.45 + ecoBonus * 0.35))
  );
  state.eraIndex = Math.min(ERAS.length - 1, Math.floor(state.year / 100));
  state.score = Math.round(
    state.year * 2 +
      state.publicTrust * 4 +
      state.futureSafety * 5 -
      state.workerStrain * 1.5 -
      getLoanPaymentTotal(state) * 15
  );
}

export function queueConceptIfNew(state: SimState, conceptId: string): void {
  if (!CONCEPTS[conceptId]) return;
  if (!state.seenConcepts.includes(conceptId) && !state.pendingConcepts.includes(conceptId)) {
    state.pendingConcepts.push(conceptId);
  }
}

export function setPillarAllocation(state: SimState, id: PillarId, nextValue: number): boolean {
  const clamped = Math.max(0, Math.min(MAX_PILLAR_ALLOC, Math.round(nextValue)));
  const current = state.allocations[id];
  const delta = clamped - current;
  if (delta === 0) return false;
  if (delta > 0 && delta > getBudgetRemaining(state)) return false;
  state.allocations[id] = clamped;
  return true;
}

export function applyBalancedPreset(state: SimState): void {
  const keys: PillarId[] = [
    'poverty',
    'healthcare',
    'cleanEnergy',
    'bioDomes',
    'pandemicReadiness',
    'planetaryDefense',
  ];
  for (const k of keys) state.allocations[k] = 0;
  let rem = getAvailableBudget(state);
  let i = 0;
  while (rem > 0) {
    const k = keys[i % keys.length];
    if (state.allocations[k] < MAX_PILLAR_ALLOC) {
      state.allocations[k] += 1;
      rem -= 1;
    } else if (keys.every((p) => state.allocations[p] >= MAX_PILLAR_ALLOC)) {
      break;
    }
    i += 1;
  }
}

export function resolveDecade(state: SimState): {
  triggeredCrisis: string | null;
  newEra: boolean;
} {
  if (state.screen !== 'playing' || state.activeCrisisId) {
    return { triggeredCrisis: null, newEra: false };
  }

  const prevEra = state.eraIndex;
  const a = state.allocations;

  // Record cumulative investments
  (Object.keys(a) as PillarId[]).forEach((k) => {
    state.cumulativeInvest[k] += a[k];
  });

  // Consume one-time bonus budget
  state.bonusBudget = 0;

  // Advance loans
  state.loans = state.loans
    .map((loan) => ({ ...loan, decadesRemaining: loan.decadesRemaining - 1 }))
    .filter((loan) => loan.decadesRemaining > 0);

  // Advance time
  state.decade += 1;
  state.year = Math.min(MAX_YEAR, state.decade * YEARS_PER_DECADE);

  // 1. Today's Urgent Needs -> Public Trust & Worker Strain
  let trustDelta = 0;
  trustDelta += (a.poverty - 1.7) * 3.4;
  trustDelta += (a.healthcare - 1.5) * 2.8;

  // Worker strain naturally eases with healthcare, hurts trust when high
  let strainDelta = -6 - a.healthcare * 2.5 + (a.poverty === 0 ? 6 : 0);
  if (state.threats.climateTipping >= 60) strainDelta += 4;
  state.workerStrain = Math.round(Math.max(0, Math.min(100, state.workerStrain + strainDelta)));

  if (state.workerStrain >= 35) {
    trustDelta -= Math.round((state.workerStrain - 30) * 0.22);
    queueConceptIfNew(state, 'worker_strain');
  }

  // Threat pressure on Public Trust
  const maxThreat = Math.max(
    state.threats.soilDepletion,
    state.threats.antibioticResistance,
    state.threats.climateTipping
  );
  if (maxThreat >= 65) {
    trustDelta -= 4;
  }

  state.publicTrust = Math.round(Math.max(0, Math.min(100, state.publicTrust + trustDelta)));

  // 2. Slow-Moving Threats (compound faster when neglected!)
  const eraPressure = 1 + state.eraIndex * 0.22;

  const updateThreat = (id: ThreatId, mitigation: number, baseGrowth: number) => {
    const current = state.threats[id];
    // Compounding effect: higher threats grow faster if unaddressed
    const compound = current > 45 ? (current - 45) * 0.09 : 0;
    const delta = baseGrowth * eraPressure + compound - mitigation;
    state.threats[id] = Math.round(Math.max(0, Math.min(100, current + delta)));
  };

  updateThreat('soilDepletion', a.bioDomes * 3.4 + (a.poverty > 0 ? 0.5 : 0), 4.6);
  updateThreat(
    'antibioticResistance',
    a.pandemicReadiness * 3.3 + a.healthcare * 1.4,
    4.5
  );
  updateThreat('climateTipping', a.cleanEnergy * 3.5 + a.bioDomes * 0.6, 5.1);

  // Trigger educational explanations when threats cross noticeable thresholds
  if (state.threats.soilDepletion >= 35) queueConceptIfNew(state, 'soil_depletion');
  if (state.threats.climateTipping >= 35) queueConceptIfNew(state, 'climate_tipping');
  if (state.threats.antibioticResistance >= 32) queueConceptIfNew(state, 'antibiotic_resistance');
  if (state.year >= 120) queueConceptIfNew(state, 'planetary_defense');

  recomputeDerived(state);
  clampAllocationsToBudget(state);

  // Build concise decade summary
  const parts: string[] = [];
  if (trustDelta >= 3) parts.push('Public Trust rose');
  else if (trustDelta <= -4) parts.push('Public Trust slipped');
  if (a.cleanEnergy >= 3 || a.bioDomes >= 3) parts.push('horizon infrastructure expanded');
  if (state.loans.length > 0) parts.push(`loan payments active (-${getLoanPaymentTotal(state)} budget)`);
  state.lastDecadeSummary =
    parts.length > 0
      ? `Year ${state.year}: ${parts.join(', ')}.`
      : `Year ${state.year}: Steady stewardship across the horizon.`;

  // 3. Check Collapse (Loss)
  if (state.publicTrust <= 0) {
    state.screen = 'gameover';
    state.collapseReason =
      'Public Trust fell to 0%. When immediate family needs go unmet for too long, communities lose faith in long-term plans.';
    return { triggeredCrisis: null, newEra: false };
  }
  const collapsedThreat = (Object.keys(state.threats) as ThreatId[]).find(
    (t) => state.threats[t] >= 100
  );
  if (collapsedThreat) {
    state.screen = 'gameover';
    const names: Record<ThreatId, string> = {
      soilDepletion: 'Soil Depletion reached 100%, triggering irreversible global harvest collapse.',
      antibioticResistance:
        'Antibiotic Resistance reached 100%, leaving everyday infections untreatable.',
      climateTipping:
        'Climate Tipping Points reached 100%, locking Earth into runaway extreme weather.',
    };
    state.collapseReason = names[collapsedThreat];
    return { triggeredCrisis: null, newEra: false };
  }

  // 4. Check Victory (Year 500!)
  if (state.year >= MAX_YEAR) {
    state.screen = 'victory';
    const avgHealth = (state.publicTrust + state.futureSafety) / 2;
    if (avgHealth >= 80) state.legacyTitle = 'Radiant Ancestor';
    else if (avgHealth >= 62) state.legacyTitle = 'Steadfast Horizon Steward';
    else state.legacyTitle = 'Resilient Survivor';
    return { triggeredCrisis: null, newEra: false };
  }

  // 5. Check Sudden Crises & Milestones
  let triggeredCrisis: string | null = null;
  if (state.year === 40 && !state.seenCrises.includes('mega_drought')) {
    triggeredCrisis = 'mega_drought';
  } else if (
    state.year >= 90 &&
    !state.seenCrises.includes('superbug_outbreak') &&
    (state.threats.antibioticResistance >= 34 || state.year === 110)
  ) {
    triggeredCrisis = 'superbug_outbreak';
  } else if (
    state.year >= 160 &&
    !state.seenCrises.includes('heatwave_grid') &&
    (state.threats.climateTipping >= 35 || state.year === 180)
  ) {
    triggeredCrisis = 'heatwave_grid';
  } else if (state.year === 250 && !state.seenCrises.includes('civic_breakthrough')) {
    triggeredCrisis = 'civic_breakthrough';
  } else if (state.year === 340 && !state.seenCrises.includes('asteroid_near_miss')) {
    triggeredCrisis = 'asteroid_near_miss';
  } else if (
    state.year === 420 &&
    state.threats.soilDepletion >= 45 &&
    !state.seenCrises.includes('mega_drought_2')
  ) {
    triggeredCrisis = 'mega_drought';
    state.seenCrises.push('mega_drought_2');
  }

  if (triggeredCrisis && CRISES[triggeredCrisis]) {
    state.activeCrisisId = triggeredCrisis;
    if (!state.seenCrises.includes(triggeredCrisis)) {
      state.seenCrises.push(triggeredCrisis);
    }
    const crisis = CRISES[triggeredCrisis];
    if (crisis.conceptId) {
      queueConceptIfNew(state, crisis.conceptId);
    }
  }

  return {
    triggeredCrisis,
    newEra: state.eraIndex > prevEra,
  };
}

export function applyCrisisChoice(state: SimState, choiceId: string): string | null {
  if (!state.activeCrisisId) return null;
  const crisis = CRISES[state.activeCrisisId];
  if (!crisis) {
    state.activeCrisisId = null;
    return null;
  }
  const choice = crisis.choices.find((c) => c.id === choiceId);
  if (!choice) return null;

  if (
    choice.requiresPillar &&
    state.cumulativeInvest[choice.requiresPillar.id] < choice.requiresPillar.minLevel
  ) {
    return null;
  }

  const prevLoans = state.loans.length;
  const prevStrain = state.workerStrain;
  const outcome = choice.apply(state);
  state.activeCrisisId = null;

  if (state.loans.length > prevLoans) {
    queueConceptIfNew(state, 'emergency_loans');
  }
  if (state.workerStrain > prevStrain + 10) {
    queueConceptIfNew(state, 'worker_strain');
  }

  state.lastDecadeSummary = outcome;
  recomputeDerived(state);
  clampAllocationsToBudget(state);

  if (state.publicTrust <= 0) {
    state.screen = 'gameover';
    state.collapseReason = 'Public Trust collapsed under crisis pressure.';
  }
  return outcome;
}
