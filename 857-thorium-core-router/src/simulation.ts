import { STAGES } from './education';
import { ConceptId, ReactorState } from './types';

export interface SimCallbacks {
  onSfx?: (name: 'valve' | 'alert' | 'drain' | 'flush' | 'breed' | 'stage' | 'ui') => void;
  onConcept?: (id: ConceptId) => void;
  onStageComplete?: () => void;
}

const COOLANT_RATIOS = [0.0, 0.33, 0.66, 1.0];

export function createInitialState(): ReactorState {
  return {
    screen: 'title',
    paused: false,
    stageIndex: 0,
    stageProgress: 0,
    steadySeconds: 0,
    elapsedTime: 0,

    tutorialStep: 0,
    tutorialDone: false,

    coreTemp: 540,
    pressureAtm: 1.0,
    saltDensity: 2.06,
    ntcDamping: 0,
    neutronFlux: 25,
    effectiveFission: 14,

    u233Fuel: 82,
    thoriumBlanket: 100,
    bredU233Buffer: 25,
    breedingRate: 0,

    v1BreedOpen: false,
    v2FeedOpen: false,
    v3CoolantLevel: 1, // 33%
    v4FlushActive: false,
    v4FlushTimer: 0,
    v4FlushCooldown: 0,

    pipeScale: 0,
    corrosion: 4,
    wasteIndex: 5,

    freezePlugMelt: 0,
    drained: false,
    drainTankTemp: 320,
    drainCount: 0,

    electricMW: 12,
    targetMW: STAGES[0].targetMW,
    zeroCarbonMWh: 0,
    score: 0,
    lives: 3,
    integrity: 100,

    seenConcepts: {
      atmospheric: false,
      ntc: false,
      breeding: false,
      scale_flush: false,
      freeze_plug: false,
      grid_balance: false
    },
    pendingConcept: null,
    stageJustCompleted: false,
    lastAlertMessage: ''
  };
}

export function loadStage(state: ReactorState, stageIndex: number, cb?: SimCallbacks): void {
  const clamped = Math.max(0, Math.min(STAGES.length - 1, stageIndex));
  const cfg = STAGES[clamped];
  state.stageIndex = clamped;
  state.stageProgress = 0;
  state.steadySeconds = 0;
  state.stageJustCompleted = false;
  state.targetMW = cfg.targetMW;
  state.drained = false;
  state.freezePlugMelt = 0;
  state.v4FlushActive = false;
  state.v4FlushTimer = 0;
  state.v4FlushCooldown = 0;

  if (clamped === 0) {
    state.coreTemp = 540;
    state.neutronFlux = 25;
    state.v3CoolantLevel = 1;
    state.v1BreedOpen = false;
    state.v2FeedOpen = false;
    state.u233Fuel = 85;
    state.pipeScale = 0;
    state.corrosion = 4;
    state.wasteIndex = 5;
    state.tutorialStep = 0;
    state.tutorialDone = false;
  } else if (clamped === 1) {
    state.coreTemp = 640;
    state.neutronFlux = 55;
    state.v3CoolantLevel = 2;
    state.u233Fuel = 56; // Encourages breeding right away!
    state.bredU233Buffer = 18;
    state.v1BreedOpen = false;
    state.v2FeedOpen = false;
    state.pipeScale = 0;
    state.tutorialDone = true;
  } else if (clamped === 2) {
    state.coreTemp = 675;
    state.neutronFlux = 60;
    state.v3CoolantLevel = 2;
    state.u233Fuel = 72;
    state.v1BreedOpen = true;
    state.v2FeedOpen = true;
    state.pipeScale = 24; // Visible scale to flush soon
    state.corrosion = 14;
    state.tutorialDone = true;
  } else {
    state.coreTemp = 665;
    state.neutronFlux = 58;
    state.v3CoolantLevel = 2;
    state.u233Fuel = 75;
    state.v1BreedOpen = true;
    state.v2FeedOpen = true;
    state.pipeScale = 12;
    state.corrosion = 10;
    state.tutorialDone = true;
  }

  if (cfg.introConcept && !state.seenConcepts[cfg.introConcept]) {
    triggerConcept(state, cfg.introConcept, cb);
  }
}

export function triggerConcept(state: ReactorState, id: ConceptId, cb?: SimCallbacks): void {
  if (state.seenConcepts[id]) return;
  state.seenConcepts[id] = true;
  state.pendingConcept = id;
  state.paused = true;
  cb?.onConcept?.(id);
}

export function adjustNeutronFlux(state: ReactorState, delta: number, cb?: SimCallbacks): void {
  if (state.screen !== 'playing' || state.pendingConcept) return;
  const next = Math.max(0, Math.min(100, Math.round(state.neutronFlux + delta)));
  if (next !== state.neutronFlux) {
    state.neutronFlux = next;
    cb?.onSfx?.('ui');
  }
}

export function toggleV1Breed(state: ReactorState, cb?: SimCallbacks): void {
  if (state.screen !== 'playing' || state.pendingConcept) return;
  state.v1BreedOpen = !state.v1BreedOpen;
  cb?.onSfx?.('valve');
}

export function toggleV2Feed(state: ReactorState, cb?: SimCallbacks): void {
  if (state.screen !== 'playing' || state.pendingConcept) return;
  state.v2FeedOpen = !state.v2FeedOpen;
  cb?.onSfx?.('valve');
}

export function cycleV3Coolant(state: ReactorState, delta = 1, cb?: SimCallbacks): void {
  if (state.screen !== 'playing' || state.pendingConcept) return;
  if (delta === 1) {
    state.v3CoolantLevel = (state.v3CoolantLevel + 1) % 4;
  } else {
    state.v3CoolantLevel = Math.max(0, Math.min(3, state.v3CoolantLevel + delta));
  }
  cb?.onSfx?.('valve');
}

export function triggerV4Flush(state: ReactorState, cb?: SimCallbacks): void {
  if (state.screen !== 'playing' || state.pendingConcept) return;
  if (state.v4FlushActive || state.v4FlushCooldown > 0 || state.drained) return;
  state.v4FlushActive = true;
  state.v4FlushTimer = 4.5;
  state.v4FlushCooldown = 11.0;
  cb?.onSfx?.('flush');
}

export function triggerFreezeDrainOrRestart(state: ReactorState, cb?: SimCallbacks): void {
  if (state.screen !== 'playing' || state.pendingConcept) return;
  if (!state.drained) {
    // Manual safety drill: melt freeze plug & drain passively
    state.drained = true;
    state.freezePlugMelt = 100;
    state.drainTankTemp = state.coreTemp;
    state.drainCount += 1;
    state.neutronFlux = Math.min(state.neutronFlux, 25);
    cb?.onSfx?.('drain');
    if (!state.seenConcepts.freeze_plug) {
      triggerConcept(state, 'freeze_plug', cb);
    }
  } else if (state.drainTankTemp <= 520) {
    // Pump cooled salt back up into core
    state.drained = false;
    state.freezePlugMelt = 0;
    state.coreTemp = Math.max(520, state.drainTankTemp);
    cb?.onSfx?.('valve');
  } else {
    cb?.onSfx?.('alert');
  }
}

export function stepSimulation(state: ReactorState, dt: number, cb?: SimCallbacks): void {
  // Always keep gentle idle animation clock running on title screen
  if (state.screen === 'title') {
    state.elapsedTime += dt;
    state.coreTemp = 665 + Math.sin(state.elapsedTime * 0.9) * 14;
    state.electricMW = 44 + Math.sin(state.elapsedTime * 0.9) * 3;
    state.saltDensity = 2.0 - 0.00055 * (state.coreTemp - 650);
    state.v3CoolantLevel = 2;
    state.v1BreedOpen = true;
    state.v2FeedOpen = true;
    return;
  }

  if (state.screen !== 'playing' || state.paused || state.pendingConcept || state.stageJustCompleted) {
    return;
  }

  const stepDt = Math.min(dt, 0.05);
  state.elapsedTime += stepDt;
  const cfg = STAGES[state.stageIndex];

  // Dynamic city grid demand in Stage 4
  if (cfg.dynamicDemand) {
    state.targetMW = Math.round(46 + Math.sin(state.elapsedTime * 0.22) * 12);
  } else {
    state.targetMW = cfg.targetMW;
  }

  // Atmospheric pressure is ALWAYS 1.00 atm
  state.pressureAtm = 1.0;

  // Flush timer & cooldown
  if (state.v4FlushActive) {
    state.v4FlushTimer = Math.max(0, state.v4FlushTimer - stepDt);
    // Clean scale, corrosion, and waste smoothly during flush wave
    state.pipeScale = Math.max(0, state.pipeScale - 19 * stepDt);
    state.corrosion = Math.max(2, state.corrosion - 9 * stepDt);
    state.wasteIndex = Math.max(2, state.wasteIndex - 10 * stepDt);
    if (state.v4FlushTimer <= 0) {
      state.v4FlushActive = false;
    }
  } else if (state.v4FlushCooldown > 0) {
    state.v4FlushCooldown = Math.max(0, state.v4FlushCooldown - stepDt);
  }

  // If fuel is drained into the Passive Cooling Tank
  if (state.drained) {
    state.effectiveFission = 0;
    state.electricMW = Math.max(0, state.electricMW - 35 * stepDt);
    state.coreTemp = Math.max(310, state.coreTemp - 45 * stepDt);
    // Passive air-finned drain tank cools down naturally with zero electricity
    state.drainTankTemp = Math.max(360, state.drainTankTemp - 68 * stepDt);
    state.saltDensity = 2.0 - 0.00055 * (state.drainTankTemp - 650);
    state.ntcDamping = 0;
    return;
  }

  // 1. Negative Temperature Coefficient (NTC) Physics
  // Higher temp -> lower liquid salt density -> fewer fissions!
  state.saltDensity = Math.max(1.72, Math.min(2.22, 2.0 - 0.00055 * (state.coreTemp - 650)));
  const tempAboveRef = Math.max(0, state.coreTemp - 660);
  // Natural damping reaches up to 58% at extreme temps, visibly fighting runaway heat
  state.ntcDamping = Math.min(0.58, tempAboveRef / 420);

  // Trigger NTC explanation popup the first time NTC clearly engages during Stage 1/2
  if (state.coreTemp >= 715 && !state.seenConcepts.ntc && state.tutorialStep >= 1) {
    triggerConcept(state, 'ntc', cb);
  }

  // 2. Fission Thermal Generation
  const fuelFactor = Math.max(0.08, Math.min(1.15, state.u233Fuel / 75));
  const rawFissionMW = (state.neutronFlux / 100) * 115 * fuelFactor;
  state.effectiveFission = rawFissionMW * (1 - state.ntcDamping);

  // 3. Coolant Heat Extraction & Scale Blockage
  const baseCoolantRatio = COOLANT_RATIOS[state.v3CoolantLevel] ?? 0.33;
  const scaleBlockage = 1 - (state.pipeScale / 100) * 0.58; // Up to 58% flow loss when encrusted
  const flushDivert = state.v4FlushActive ? 0.85 : 1.0;
  const effectiveCoolant = baseCoolantRatio * scaleBlockage * flushDivert;

  // Heat transferred to secondary turbine loop depends on temperature head above 430°C
  const tempHead = Math.max(0, (state.coreTemp - 430) / 260);
  const heatExtractedMW = effectiveCoolant * tempHead * 110;
  const ambientLossMW = Math.max(0, (state.coreTemp - 300) * 0.018);

  // Core temperature differential
  const netThermalMW = state.effectiveFission - heatExtractedMW - ambientLossMW;
  state.coreTemp = Math.max(320, Math.min(940, state.coreTemp + netThermalMW * 0.85 * stepDt));

  // Electrical MW (high-efficiency Brayton/Rankine molten-salt turbine ~48% thermal efficiency)
  const targetElectric = Math.max(0, heatExtractedMW * 0.58);
  state.electricMW += (targetElectric - state.electricMW) * Math.min(1, stepDt * 4.5);

  // 4. Thorium-232 -> U-233 Fuel Breeding Loop
  if (cfg.enableBreeding) {
    // Burn U-233 slowly proportional to fission
    const burnRate = (state.effectiveFission / 100) * 1.45;
    state.u233Fuel = Math.max(8, state.u233Fuel - burnRate * stepDt);

    if (state.v1BreedOpen && state.neutronFlux > 15 && state.thoriumBlanket > 1) {
      // Stray neutrons convert Th-232 -> Pa-233 -> U-233
      state.breedingRate = (state.neutronFlux / 100) * 3.1;
      const prevBuffer = state.bredU233Buffer;
      state.bredU233Buffer = Math.min(100, state.bredU233Buffer + state.breedingRate * stepDt);
      state.thoriumBlanket = Math.max(10, state.thoriumBlanket - 0.12 * stepDt);
      if (prevBuffer < 60 && state.bredU233Buffer >= 60) {
        cb?.onSfx?.('breed');
      }
    } else {
      state.breedingRate = 0;
    }

    if (state.v2FeedOpen && state.bredU233Buffer > 0.5 && state.u233Fuel < 98) {
      const transfer = Math.min(state.bredU233Buffer, 4.2 * stepDt);
      state.bredU233Buffer -= transfer;
      state.u233Fuel = Math.min(100, state.u233Fuel + transfer * 0.95);
    }
  } else {
    // Keep fuel healthy in Stage 1 tutorial
    state.u233Fuel = Math.max(76, state.u233Fuel - 0.08 * stepDt);
    state.breedingRate = 0;
  }

  // 5. Pipe Scale Buildup, Corrosion & Waste
  if (cfg.enableScale && !state.v4FlushActive) {
    const heatStress = state.coreTemp > 755 ? 1 + (state.coreTemp - 755) / 65 : 0.7;
    const scaleGrowth = (0.95 + (state.electricMW / 60) * 0.85) * heatStress;
    state.pipeScale = Math.min(100, state.pipeScale + scaleGrowth * stepDt);

    if (state.coreTemp > 760 || state.pipeScale > 45) {
      state.corrosion = Math.min(100, state.corrosion + (0.65 + state.pipeScale * 0.015) * stepDt);
    } else {
      state.corrosion = Math.max(4, state.corrosion - 0.15 * stepDt);
    }

    const wasteGrowth = (state.effectiveFission / 100) * (state.v1BreedOpen ? 0.35 : 0.55);
    state.wasteIndex = Math.min(100, state.wasteIndex + wasteGrowth * stepDt);
  } else if (!state.v4FlushActive) {
    // Gentle waste tracking in early stages
    state.wasteIndex = Math.min(25, state.wasteIndex + 0.08 * stepDt);
  }

  // 6. Passive Freeze Plug Physics (> 850°C melts plug automatically!)
  if (state.coreTemp > 850) {
    const meltSpeed = 28 + (state.coreTemp - 850) * 0.9;
    const prevMelt = state.freezePlugMelt;
    state.freezePlugMelt = Math.min(100, state.freezePlugMelt + meltSpeed * stepDt);
    if (prevMelt < 25 && state.freezePlugMelt >= 25) {
      cb?.onSfx?.('alert');
    }
    if (state.freezePlugMelt >= 100) {
      state.drained = true;
      state.drainTankTemp = state.coreTemp;
      state.drainCount += 1;
      state.neutronFlux = Math.min(state.neutronFlux, 25);
      cb?.onSfx?.('drain');
      if (!state.seenConcepts.freeze_plug) {
        triggerConcept(state, 'freeze_plug', cb);
      }
      return;
    }
  } else {
    state.freezePlugMelt = Math.max(0, state.freezePlugMelt - 22 * stepDt);
  }

  // 7. Plant Integrity (only degrades under extreme neglected corrosion > 88%)
  if (state.corrosion > 88) {
    state.integrity = Math.max(0, state.integrity - 5.5 * stepDt);
    state.lives = state.integrity > 66 ? 3 : state.integrity > 33 ? 2 : state.integrity > 0 ? 1 : 0;
    if (state.integrity <= 0) {
      state.screen = 'gameover';
      cb?.onSfx?.('alert');
      return;
    }
  }

  // 8. Tutorial Progression (Stage 0)
  if (state.stageIndex === 0 && !state.tutorialDone) {
    if (state.tutorialStep === 0 && state.neutronFlux >= 45) {
      state.tutorialStep = 1;
      cb?.onSfx?.('breed');
    } else if (state.tutorialStep === 1 && state.v3CoolantLevel >= 2) {
      state.tutorialStep = 2;
      cb?.onSfx?.('breed');
    } else if (state.tutorialStep === 2 && Math.abs(state.electricMW - state.targetMW) <= cfg.toleranceMW) {
      state.tutorialStep = 3;
    }
  }

  // 9. Zero-Carbon Generation & Stage Objective Progress
  state.zeroCarbonMWh += (state.electricMW / 3600) * stepDt * 30; // Scaled for lively educational readout

  const inPowerBand = Math.abs(state.electricMW - state.targetMW) <= cfg.toleranceMW;
  const safeTemp = state.coreTemp >= 550 && state.coreTemp <= 820;
  const cleanBonus = state.pipeScale < 45 && state.corrosion < 55;

  if (inPowerBand && safeTemp) {
    state.steadySeconds += stepDt;
    const pts = Math.round((12 + (cleanBonus ? 6 : 0)) * stepDt * 10);
    state.score += pts;
  } else {
    state.steadySeconds = Math.max(0, state.steadySeconds - stepDt * 0.25);
  }

  state.stageProgress = Math.min(1, state.steadySeconds / cfg.requiredSteadySeconds);

  if (state.stageProgress >= 1 && !state.stageJustCompleted) {
    state.stageJustCompleted = true;
    state.score += 250 + Math.round((100 - state.wasteIndex) * 3);
    cb?.onSfx?.('stage');
    cb?.onStageComplete?.();
  }
}

export function getSafetyGrade(state: ReactorState): string {
  const penalty = state.corrosion * 0.4 + state.wasteIndex * 0.35 + (100 - state.integrity) * 0.6;
  if (penalty < 18) return 'A+';
  if (penalty < 34) return 'A';
  if (penalty < 52) return 'B+';
  return 'B';
}
