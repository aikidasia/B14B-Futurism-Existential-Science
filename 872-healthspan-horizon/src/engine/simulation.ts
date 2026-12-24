import {
  DECADES,
  INTERVENTIONS,
  TYPICAL_AGING_POINTS,
} from '../data/content';
import type {
  DecadeOutcome,
  DecadePoint,
  Intervention,
  Metrics,
  MilestoneBadge,
  SimState,
} from '../types';

export const ACTIVE_THRESHOLD = 65;

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

// Deterministic LCG for reproducible simulations
function nextRand(state: SimState): number {
  state.rngSeed = (state.rngSeed * 1664525 + 1013904223) >>> 0;
  return state.rngSeed / 4294967296;
}

export function computeHealthspan(m: Metrics): number {
  return Math.round(m.vitality * 0.36 + m.cognition * 0.32 + m.mobility * 0.32);
}

export function getIntervention(id: string): Intervention | undefined {
  return INTERVENTIONS.find((item) => item.id === id);
}

export function getUnlockedInterventions(decadeIndex: number): Intervention[] {
  return INTERVENTIONS.filter((item) => item.unlockDecadeIndex <= decadeIndex);
}

export function createInitialState(skipTutorial = false): SimState {
  const startMetrics: Metrics = { vitality: 86, cognition: 84, mobility: 85 };
  const startHealthspan = computeHealthspan(startMetrics);
  const startPoint: DecadePoint = {
    age: 20,
    ...startMetrics,
    healthspan: startHealthspan,
  };
  return {
    screen: 'title',
    decadeIndex: 0,
    currentAge: 20,
    metrics: { ...startMetrics },
    healthspan: startHealthspan,
    energyMax: DECADES[0].energyBudget,
    energyRemaining: DECADES[0].energyBudget,
    selectedIds: [],
    history: [startPoint],
    outcomes: [],
    activeHealthspanYears: 0,
    curveSquareness: 100,
    muscleReserve: 0,
    sleepMomentum: 0,
    cardioShield: 0,
    pillarCount: 0,
    biotechCount: 0,
    pillarUseCounts: {},
    seenConcepts: [],
    tutorialActive: !skipTutorial,
    tutorialStep: 0,
    activeConceptId: null,
    glossaryOpen: false,
    glossaryFocusId: null,
    lastOutcome: null,
    milestones: [],
    archetype: {
      title: 'Preventive Strategist',
      subtitle: 'Building a vibrant life arc',
    },
    rngSeed: 20260872,
  };
}

export function calculateEffectiveBiotechRisk(
  state: SimState,
  intervention: Intervention,
  selectedIds: string[]
): number {
  if (intervention.category !== 'biotech' || intervention.baseRisk <= 0) return 0;
  const selectedItems = selectedIds
    .map(getIntervention)
    .filter((x): x is Intervention => Boolean(x));
  const pillarsThisDecade = selectedItems.filter((x) => x.category === 'pillar').length;
  const hasBiomarkers = selectedIds.includes('biomarker_tracking');
  let risk = intervention.baseRisk;
  // Proven pillars stabilize biotech safety
  risk -= pillarsThisDecade * 0.05;
  if (hasBiomarkers && intervention.id !== 'biomarker_tracking') {
    risk *= 0.5;
  }
  // Long-term healthy habits also stabilize late-life therapies
  if (state.pillarCount >= 6) {
    risk -= 0.04;
  }
  return clamp(Math.round(risk * 100) / 100, 0.03, 0.45);
}

/**
 * Preview the expected next decade point given currently selected cards
 * (assumes expected average biotech outcome, so the chart shows a helpful dotted forecast).
 */
export function previewNextDecade(state: SimState): DecadePoint | null {
  if (state.decadeIndex >= DECADES.length) return null;
  const decade = DECADES[state.decadeIndex];
  const selected = state.selectedIds
    .map(getIntervention)
    .filter((x): x is Intervention => Boolean(x));

  const hasBiomarkers = state.selectedIds.includes('biomarker_tracking');
  const synergyMult = hasBiomarkers ? 1.2 : 1.0;

  let stressMit = 0;
  let gainV = 0;
  let gainC = 0;
  let gainM = 0;

  for (const item of selected) {
    stressMit += item.stressMitigation;
    const mult = item.id === 'biomarker_tracking' ? 1.0 : synergyMult;
    gainV += item.effects.vitality * mult;
    gainC += item.effects.cognition * mult;
    gainM += item.effects.mobility * mult;
  }

  stressMit = Math.min(0.8, stressMit);

  // Reserve protection against natural aging decay
  const decayV = Math.max(2, decade.baseAgingDecay.vitality - state.cardioShield * 1.4);
  const decayC = Math.max(2, decade.baseAgingDecay.cognition - state.sleepMomentum * 1.0);
  const decayM = Math.max(2, decade.baseAgingDecay.mobility - state.muscleReserve * 1.6);

  const penV = decade.stressPenalty.vitality * (1 - stressMit);
  const penC = decade.stressPenalty.cognition * (1 - stressMit);
  const penM = decade.stressPenalty.mobility * (1 - stressMit);

  const nextV = clamp(Math.round(state.metrics.vitality + gainV - decayV - penV), 12, 100);
  const nextC = clamp(Math.round(state.metrics.cognition + gainC - decayC - penC), 12, 100);
  const nextM = clamp(Math.round(state.metrics.mobility + gainM - decayM - penM), 12, 100);

  return {
    age: decade.endAge,
    vitality: nextV,
    cognition: nextC,
    mobility: nextM,
    healthspan: computeHealthspan({ vitality: nextV, cognition: nextC, mobility: nextM }),
  };
}

export function toggleInterventionSelection(state: SimState, id: string): boolean {
  if (state.screen !== 'playing' || state.decadeIndex >= DECADES.length) return false;
  const item = getIntervention(id);
  if (!item || item.unlockDecadeIndex > state.decadeIndex) return false;

  const idx = state.selectedIds.indexOf(id);
  if (idx >= 0) {
    state.selectedIds.splice(idx, 1);
    state.energyRemaining += item.cost;
    return true;
  }
  if (state.energyRemaining < item.cost) {
    return false;
  }
  state.selectedIds.push(id);
  state.energyRemaining -= item.cost;
  return true;
}

export function computeActiveYears(history: DecadePoint[]): number {
  if (history.length < 2) return 0;
  let activeYears = 0;
  for (let i = 1; i < history.length; i++) {
    const a = history[i - 1].healthspan;
    const b = history[i].healthspan;
    // Integrate 10-year segment using 10 annual samples
    for (let y = 0; y < 10; y++) {
      const t = (y + 0.5) / 10;
      const val = a + (b - a) * t;
      if (val >= ACTIVE_THRESHOLD) {
        activeYears += 1;
      } else if (val >= ACTIVE_THRESHOLD - 10) {
        activeYears += 0.4;
      }
    }
  }
  return Math.round(activeYears);
}

export function computeCurveSquareness(history: DecadePoint[]): number {
  if (history.length < 2) return 100;
  // Measure how high and flat the curve stays compared to ideal 85 plateau vs typical aging
  let playerSum = 0;
  let typicalSum = 0;
  let idealSum = 0;
  for (let i = 1; i < history.length; i++) {
    const pt = history[i];
    const typ = TYPICAL_AGING_POINTS[i]?.value ?? 50;
    // Later decades count more toward squaring the curve!
    const weight = i >= 3 ? 1.5 : 1.0;
    playerSum += pt.healthspan * weight;
    typicalSum += typ * weight;
    idealSum += 86 * weight;
  }
  const denom = Math.max(1, idealSum - typicalSum * 0.6);
  const raw = ((playerSum - typicalSum * 0.6) / denom) * 100;
  return clamp(Math.round(raw), 10, 100);
}

export function commitDecade(state: SimState): DecadeOutcome | null {
  if (state.screen !== 'playing' || state.decadeIndex >= DECADES.length) return null;

  const decade = DECADES[state.decadeIndex];
  const selected = state.selectedIds
    .map(getIntervention)
    .filter((x): x is Intervention => Boolean(x));

  const hasBiomarkers = state.selectedIds.includes('biomarker_tracking');
  const synergyMult = hasBiomarkers ? 1.2 : 1.0;

  let stressMit = 0;
  let gainV = 0;
  let gainC = 0;
  let gainM = 0;

  const sideEffects: string[] = [];
  const breakthroughs: string[] = [];

  for (const item of selected) {
    stressMit += item.stressMitigation;
    const mult = item.id === 'biomarker_tracking' ? 1.0 : synergyMult;
    let effV = item.effects.vitality * mult;
    let effC = item.effects.cognition * mult;
    let effM = item.effects.mobility * mult;

    if (item.category === 'pillar') {
      state.pillarCount += 1;
      state.pillarUseCounts[item.id] = (state.pillarUseCounts[item.id] || 0) + 1;
    } else {
      state.biotechCount += 1;
      const risk = calculateEffectiveBiotechRisk(state, item, state.selectedIds);
      const roll = nextRand(state);
      if (roll < risk) {
        // Mild side-effect: half the benefit and small fatigue dip
        effV = Math.round(effV * 0.45) - 3;
        effC = Math.round(effC * 0.45) - 2;
        effM = Math.round(effM * 0.45) - 2;
        sideEffects.push(item.shortName);
      } else if (roll > 0.85 && hasBiomarkers) {
        effV = Math.round(effV * 1.15);
        effC = Math.round(effC * 1.15);
        effM = Math.round(effM * 1.15);
        breakthroughs.push(item.shortName);
      }
    }

    gainV += effV;
    gainC += effC;
    gainM += effM;
  }

  stressMit = Math.min(0.8, stressMit);

  // Apply reserve protections before updating reserves for next decade
  const decayV = Math.max(2, decade.baseAgingDecay.vitality - state.cardioShield * 1.4);
  const decayC = Math.max(2, decade.baseAgingDecay.cognition - state.sleepMomentum * 1.0);
  const decayM = Math.max(2, decade.baseAgingDecay.mobility - state.muscleReserve * 1.6);

  const penV = decade.stressPenalty.vitality * (1 - stressMit);
  const penC = decade.stressPenalty.cognition * (1 - stressMit);
  const penM = decade.stressPenalty.mobility * (1 - stressMit);

  const prev = { ...state.metrics };
  const nextV = clamp(Math.round(prev.vitality + gainV - decayV - penV), 12, 100);
  const nextC = clamp(Math.round(prev.cognition + gainC - decayC - penC), 12, 100);
  const nextM = clamp(Math.round(prev.mobility + gainM - decayM - penM), 12, 100);

  // Update compounding reserves
  const usedSleep = state.selectedIds.includes('deep_sleep');
  if (state.selectedIds.includes('strength_training')) {
    state.muscleReserve = Math.min(5, state.muscleReserve + 1);
  }
  if (usedSleep) {
    state.sleepMomentum = Math.min(4, state.sleepMomentum + 1);
  }
  if (state.selectedIds.includes('cardio_bp')) {
    state.cardioShield = Math.min(5, state.cardioShield + 1);
  }

  state.metrics = { vitality: nextV, cognition: nextC, mobility: nextM };
  state.healthspan = computeHealthspan(state.metrics);
  state.currentAge = decade.endAge;
  state.history.push({
    age: decade.endAge,
    vitality: nextV,
    cognition: nextC,
    mobility: nextM,
    healthspan: state.healthspan,
  });

  state.activeHealthspanYears = computeActiveYears(state.history);
  state.curveSquareness = computeCurveSquareness(state.history);

  let summaryNote = `Finished your ${decade.ageLabel} with Healthspan ${state.healthspan}.`;
  if (sideEffects.length > 0) {
    summaryNote = `${sideEffects.join(', ')} had a mild side-effect! Pair Biotech with Proven Pillars & Biomarkers to keep risk low.`;
  } else if (breakthroughs.length > 0) {
    summaryNote = `Biomarker precision unlocked a breakthrough boost for ${breakthroughs.join(', ')}!`;
  } else if (stressMit >= 0.5) {
    summaryNote = `Great stress resilience! You buffered ${Math.round(stressMit * 100)}% of ${decade.stressTitle}.`;
  } else if (selected.length === 0) {
    summaryNote = `You coasted through your ${decade.ageLabel} without interventions—daily habits matter!`;
  }

  const outcome: DecadeOutcome = {
    decadeIndex: decade.decadeIndex,
    ageLabel: decade.ageLabel,
    selectedIds: [...state.selectedIds],
    biotechSideEffects: sideEffects,
    biotechBreakthroughs: breakthroughs,
    stressMitigatedPct: Math.round(stressMit * 100),
    deltaVitality: nextV - prev.vitality,
    deltaCognition: nextC - prev.cognition,
    deltaMobility: nextM - prev.mobility,
    healthspanAfter: state.healthspan,
    summaryNote,
  };

  state.outcomes.push(outcome);
  state.lastOutcome = outcome;
  state.selectedIds = [];
  state.decadeIndex += 1;

  if (state.decadeIndex >= DECADES.length) {
    // Reached Age 100! Centenarian Celebration!
    state.screen = 'gameover';
    state.energyMax = 0;
    state.energyRemaining = 0;
    finalizeCentenarianSummary(state);
  } else {
    const nextDecade = DECADES[state.decadeIndex];
    const bonusEnergy = usedSleep ? 1 : 0;
    state.energyMax = nextDecade.energyBudget + bonusEnergy;
    state.energyRemaining = state.energyMax;

    // Trigger contextual concept popup if new system unlocked this decade
    if (
      nextDecade.conceptUnlockId &&
      !state.seenConcepts.includes(nextDecade.conceptUnlockId)
    ) {
      state.activeConceptId = nextDecade.conceptUnlockId;
      state.seenConcepts.push(nextDecade.conceptUnlockId);
    }
  }

  return outcome;
}

function finalizeCentenarianSummary(state: SimState): void {
  const badges: MilestoneBadge[] = [];

  if (state.curveSquareness >= 85) {
    badges.push({
      id: 'squared_master',
      icon: '📐',
      title: 'Curve Squarer',
      description: `Kept your life-arc curve ${state.curveSquareness}% squared into your 90s!`,
    });
  }
  if (state.activeHealthspanYears >= 70) {
    badges.push({
      id: 'vibrant_century',
      icon: '🌅',
      title: 'Vibrant Century',
      description: `Achieved ${state.activeHealthspanYears} active healthspan years out of 80 adult years.`,
    });
  }
  if ((state.pillarUseCounts['deep_sleep'] || 0) >= 3) {
    badges.push({
      id: 'sleep_champion',
      icon: '🌙',
      title: 'Circadian Champion',
      description: 'Prioritized restorative sleep across multiple decades.',
    });
  }
  if ((state.pillarUseCounts['strength_training'] || 0) >= 3) {
    badges.push({
      id: 'iron_mobility',
      icon: '🏋️',
      title: 'Iron Mobility Reserve',
      description: 'Built lasting strength and bone resilience for your 80s & 90s.',
    });
  }
  if ((state.pillarUseCounts['mindfulness_recovery'] || 0) >= 2) {
    badges.push({
      id: 'calm_strategist',
      icon: '🌿',
      title: 'Calm Stress Strategist',
      description: 'Mastered mindfulness to buffer career and life workload events.',
    });
  }
  if (state.biotechCount >= 2 && state.pillarCount >= 8) {
    badges.push({
      id: 'smart_integrator',
      icon: '🧬',
      title: 'Smart Science Integrator',
      description: 'Paired proven lifestyle foundations with emerging cellular biotech.',
    });
  }
  if (badges.length === 0) {
    badges.push({
      id: 'centenarian_explorer',
      icon: '🎉',
      title: 'Centenarian Explorer',
      description: 'Reached age 100 and learned how habits shape every decade!',
    });
  }

  state.milestones = badges.slice(0, 4);

  if (state.curveSquareness >= 88 && state.activeHealthspanYears >= 74) {
    state.archetype = {
      title: 'Centenarian Trailblazer',
      subtitle: 'You squared the healthspan curve with extraordinary balance and foresight!',
    };
  } else if (state.pillarCount >= state.biotechCount * 2 && state.activeHealthspanYears >= 60) {
    state.archetype = {
      title: 'Preventive Wellness Sage',
      subtitle: 'Your rock-solid daily pillars carried vitality and clarity all the way to 100.',
    };
  } else if (state.biotechCount >= 3 && state.activeHealthspanYears >= 55) {
    state.archetype = {
      title: 'Longevity Biotech Pioneer',
      subtitle: 'You embraced frontier science to power a bold late-life resurgence.',
    };
  } else {
    state.archetype = {
      title: 'Resilient Life-Arc Voyager',
      subtitle: 'You crossed age 100—try stacking sleep, strength, and biomarkers to square the curve even higher!',
    };
  }
}
