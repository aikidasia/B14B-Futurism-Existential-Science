import type { ConceptId, SimState } from './types';

export const START_YEAR = 2025;
export const END_YEAR = 2100;

export function createInitialSimState(): SimState {
  return {
    year: START_YEAR,
    emissionsCuts: 15,
    aerosolLevel: 0,
    co2Ppm: 425,
    baseWarming: 1.25,
    aerosolCooling: 0,
    tempAnomaly: 1.25,
    oceanPh: 8.06,
    monsoonStability: 94,
    funding: 86,
    fundingHalted: false,
    terminationShockIntensity: 0,
    peakTempShockRate: 0,
    usedAerosolBridge: false,
    triggeredConcepts: {
      stratospheric_aerosols: false,
      ocean_acidification: false,
      monsoon_shifts: false,
      termination_shock: false,
      safe_bridge: false,
    },
    outcome: 'none',
    score: 0,
    history: [
      {
        year: START_YEAR,
        tempAnomaly: 1.25,
        oceanPh: 8.06,
        monsoonStability: 94,
        aerosolLevel: 0,
        emissionsCuts: 15,
      },
    ],
  };
}

export interface StepEvents {
  newConcept: ConceptId | null;
  fundingJustHalted: boolean;
  shockTriggeredNow: boolean;
  outcomeReached: boolean;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

/**
 * Advances the climate-governance simulation by `dtYears` (typically small fixed slices like 0.05 yr).
 * Scientifically inspired, transparent, and tuned so K-12 students can clearly feel:
 *  - Emissions Cuts = slower inertia, permanently bends CO2 & Ocean pH
 *  - Aerosol Shield = rapid cooling, zero CO2 reduction, monsoon side effects, funding drain
 *  - Abrupt Aerosol halt while CO2 is high = dramatic Termination Shock!
 */
export function stepSimulation(sim: SimState, dtYears: number): StepEvents {
  const events: StepEvents = {
    newConcept: null,
    fundingJustHalted: false,
    shockTriggeredNow: false,
    outcomeReached: false,
  };

  if (sim.outcome !== 'none' || dtYears <= 0) {
    return events;
  }

  const prevYearInt = Math.floor(sim.year);
  const prevTemp = sim.tempAnomaly;

  sim.year = Math.min(END_YEAR, sim.year + dtYears);

  // Track if student used aerosol bridge meaningfully
  if (sim.aerosolLevel >= 12) {
    sim.usedAerosolBridge = true;
  }

  // 1. Atmospheric CO2 dynamics (ppm/year)
  // At 0% cuts: +3.3 ppm/yr; at 50% cuts: +1.35 ppm/yr; at 85% cuts: ~0 ppm/yr; at 100% cuts: -0.65 ppm/yr drawdown
  const cutsNorm = sim.emissionsCuts / 100;
  const co2Rate = 3.3 * (1 - cutsNorm * 1.18) - Math.max(0, cutsNorm - 0.85) * 1.4;
  sim.co2Ppm = clamp(sim.co2Ppm + co2Rate * dtYears, 355, 760);

  // 2. Underlying unmasked CO2-driven warming (°C above pre-industrial)
  // Equilibrium target scales logarithmically with CO2 (simplified climate sensitivity)
  const targetBaseWarming = 1.25 + 4.35 * Math.log2(sim.co2Ppm / 425) + 0.14;
  // Thermal inertia: warms/cools gradually toward equilibrium
  const warmingResponseRate = targetBaseWarming > sim.baseWarming ? 0.14 : 0.08;
  sim.baseWarming += (targetBaseWarming - sim.baseWarming) * warmingResponseRate * dtYears;
  sim.baseWarming = clamp(sim.baseWarming, 0.9, 4.8);

  // 3. Program Funding & Public Support
  // High aerosol spraying costs sustained funding & erodes public trust when monsoons shift.
  // Low/moderate aerosols + strong clean energy investment builds public support.
  const aeroNorm = sim.aerosolLevel / 100;
  if (sim.fundingHalted) {
    // Once funding collapses, spraying stays locked off for a brief crisis period unless player reduces load
    sim.aerosolLevel = 0;
    sim.funding = clamp(sim.funding + 2.2 * dtYears, 0, 100);
    if (sim.funding >= 25) {
      sim.fundingHalted = false;
    }
  } else {
    const sprayCost = aeroNorm > 0.05 ? Math.pow(aeroNorm, 1.55) * 8.2 : 0;
    const monsoonPenalty = sim.monsoonStability < 72 ? (72 - sim.monsoonStability) * 0.16 : 0;
    const cleanEnergyTrust = cutsNorm * 3.1 + (aeroNorm < 0.25 ? 1.4 : 0);
    const fundingDelta = cleanEnergyTrust - sprayCost - monsoonPenalty;
    sim.funding = clamp(sim.funding + fundingDelta * dtYears, 0, 100);

    if (sim.funding <= 0.1 && sim.aerosolLevel >= 12) {
      sim.funding = 0;
      sim.fundingHalted = true;
      sim.aerosolLevel = 0;
      events.fundingJustHalted = true;
    }
  }

  // 4. Stratospheric Aerosol Cooling (°C)
  // Builds up quickly (~1.6 yr), falls out even faster (~0.75 yr) when spraying stops!
  const targetCooling = (sim.aerosolLevel / 100) * 1.95;
  const coolingRate = targetCooling >= sim.aerosolCooling ? 0.72 : 1.45;
  sim.aerosolCooling += (targetCooling - sim.aerosolCooling) * coolingRate * dtYears;
  sim.aerosolCooling = clamp(sim.aerosolCooling, 0, 2.0);

  // 5. Net Global Temperature Anomaly (°C)
  sim.tempAnomaly = clamp(sim.baseWarming - sim.aerosolCooling, 0.4, 4.8);

  // Detect Termination Shock! (Rapid temperature jump caused by dropping aerosol cooling while CO2 warming is high)
  const tempChangeRate = (sim.tempAnomaly - prevTemp) / Math.max(dtYears, 0.001);
  const coolingDrop = targetCooling < sim.aerosolCooling - 0.18;
  const highHiddenHeat = sim.baseWarming >= 1.85;

  if ((tempChangeRate > 0.26 && coolingDrop && highHiddenHeat) || (events.fundingJustHalted && highHiddenHeat)) {
    sim.terminationShockIntensity = clamp(sim.terminationShockIntensity + dtYears * 1.8, 0.35, 1.0);
    sim.peakTempShockRate = Math.max(sim.peakTempShockRate, tempChangeRate);
    events.shockTriggeredNow = true;
  } else {
    sim.terminationShockIntensity = Math.max(0, sim.terminationShockIntensity - dtYears * 0.22);
  }

  // 6. Ocean Acidity / pH (Depends ONLY on CO2, NOT on aerosol cooling!)
  // At 425 ppm -> ~8.06; at 520 ppm -> ~7.95; at 620 ppm -> ~7.85; at 680 ppm -> ~7.79
  const targetPh = clamp(8.06 - ((sim.co2Ppm - 425) / 100) * 0.112, 7.72, 8.12);
  sim.oceanPh += (targetPh - sim.oceanPh) * 0.32 * dtYears;

  // 7. Monsoon Rainfall Stability (0..100%)
  // Degrades significantly when aerosols exceed 30%, or under extreme global heat (> 2.4°C)
  const excessAero = Math.max(0, sim.aerosolLevel - 28);
  const aeroDisruption = Math.pow(excessAero / 72, 1.35) * 68;
  const heatDisruption = Math.max(0, sim.tempAnomaly - 2.2) * 18;
  const targetMonsoon = clamp(96 - aeroDisruption - heatDisruption, 15, 98);
  sim.monsoonStability += (targetMonsoon - sim.monsoonStability) * 0.42 * dtYears;

  // Record yearly history snapshot
  const currYearInt = Math.floor(sim.year);
  if (currYearInt > prevYearInt) {
    sim.history.push({
      year: currYearInt,
      tempAnomaly: Number(sim.tempAnomaly.toFixed(2)),
      oceanPh: Number(sim.oceanPh.toFixed(3)),
      monsoonStability: Math.round(sim.monsoonStability),
      aerosolLevel: Math.round(sim.aerosolLevel),
      emissionsCuts: Math.round(sim.emissionsCuts),
    });
  }

  // 8. Check educational concept triggers (at most one per step, priority order)
  if (!sim.triggeredConcepts.termination_shock && sim.terminationShockIntensity >= 0.35) {
    sim.triggeredConcepts.termination_shock = true;
    events.newConcept = 'termination_shock';
  } else if (!sim.triggeredConcepts.stratospheric_aerosols && sim.aerosolLevel >= 15) {
    sim.triggeredConcepts.stratospheric_aerosols = true;
    events.newConcept = 'stratospheric_aerosols';
  } else if (
    !sim.triggeredConcepts.ocean_acidification &&
    ((sim.oceanPh <= 7.99 && sim.aerosolLevel >= 15) || sim.oceanPh <= 7.95)
  ) {
    sim.triggeredConcepts.ocean_acidification = true;
    events.newConcept = 'ocean_acidification';
  } else if (!sim.triggeredConcepts.monsoon_shifts && sim.monsoonStability <= 74) {
    sim.triggeredConcepts.monsoon_shifts = true;
    events.newConcept = 'monsoon_shifts';
  } else if (
    !sim.triggeredConcepts.safe_bridge &&
    sim.emissionsCuts >= 75 &&
    sim.aerosolLevel >= 15 &&
    sim.year >= 2040
  ) {
    sim.triggeredConcepts.safe_bridge = true;
    events.newConcept = 'safe_bridge';
  }

  // 9. Evaluate Crisis / Victory Outcomes
  if (sim.tempAnomaly >= 3.15) {
    sim.outcome = sim.terminationShockIntensity > 0.15 || sim.peakTempShockRate > 0.28
      ? 'termination_shock_crisis'
      : 'heat_crisis';
    events.outcomeReached = true;
  } else if (sim.oceanPh <= 7.80) {
    sim.outcome = 'ocean_crisis';
    events.outcomeReached = true;
  } else if (sim.monsoonStability <= 30) {
    sim.outcome = 'monsoon_crisis';
    events.outcomeReached = true;
  } else if (sim.year >= END_YEAR) {
    if (
      sim.tempAnomaly <= 2.05 &&
      sim.oceanPh >= 7.90 &&
      sim.monsoonStability >= 62 &&
      sim.aerosolLevel <= 15
    ) {
      sim.outcome = 'safe_landing';
    } else {
      sim.outcome = 'aerosol_trap';
    }
    events.outcomeReached = true;
  }

  sim.score = computeLabScore(sim);
  return events;
}

export function computeLabScore(sim: SimState): number {
  // Temperature health (0..35)
  const tempScore = clamp((2.6 - sim.tempAnomaly) / 1.35, 0, 1) * 35;
  // Ocean pH health (0..25)
  const phScore = clamp((sim.oceanPh - 7.82) / 0.24, 0, 1) * 25;
  // Monsoon stability (0..20)
  const monsoonScore = clamp((sim.monsoonStability - 35) / 60, 0, 1) * 20;
  // Independence from aerosols + clean energy (0..20)
  const cleanScore =
    clamp(sim.emissionsCuts / 90, 0, 1) * 12 +
    clamp(1 - sim.aerosolLevel / 60, 0, 1) * 8;

  let total = tempScore + phScore + monsoonScore + cleanScore;
  if (sim.outcome === 'safe_landing') {
    total = Math.max(total, 82);
  } else if (
    sim.outcome === 'termination_shock_crisis' ||
    sim.outcome === 'ocean_crisis' ||
    sim.outcome === 'monsoon_crisis' ||
    sim.outcome === 'heat_crisis'
  ) {
    total = Math.min(total, 48);
  }
  return Math.round(clamp(total, 0, 100));
}
