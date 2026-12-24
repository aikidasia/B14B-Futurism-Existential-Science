import { STAGES } from './data/stages';
import type { SaveData, SimState, StageConfig } from './types';

export const LOCK_THRESHOLD = 0.85;

export interface SimCallbacks {
  onLockEntered?: () => void;
  onWaveHit?: () => void;
  onStageClear?: (stage: StageConfig, stars: number, avgStability: number) => void;
  onGameOver?: (stage: StageConfig) => void;
  onPopupChanged?: () => void;
}

export function createInitialSimState(): SimState {
  const stage = STAGES[0];
  return {
    screen: 'title',
    stageIndex: 0,
    elapsedSec: 0,
    wavePhase: 0,
    currentWavelength: stage.baseWavelength,
    targetSpacing: stage.baseWavelength / 4,
    playerSpacing: stage.initialSpacing,
    targetIndex: stage.baseTargetIndex,
    playerIndex: stage.initialIndex,
    spacingMatch: 0.25,
    indexMatch: 1.0,
    alignment: 0.25,
    smoothAlignment: 0.92, // Demo cloak looks smoothly aligned on Title screen
    lockProgress: 0,
    coreIntegrity: 100,
    stabilitySum: 0,
    stabilitySamples: 0,
    score: 0,
    earnedStars: 0,
    hitFlash: 0,
    lockPulse: 0,
    wasLockedBand: false,
    hitSfxCooldown: 0,
    ripples: [],
    tutorial: {
      active: false,
      step: 0,
      completed: false,
    },
    paused: false,
    popupQueue: [],
    activePopup: null,
  };
}

export function getActiveStage(state: SimState): StageConfig {
  return STAGES[Math.max(0, Math.min(STAGES.length - 1, state.stageIndex))];
}

export function loadStageIntoState(
  state: SimState,
  stageIndex: number,
  save: SaveData,
  showPopups = true,
): void {
  const clamped = Math.max(0, Math.min(STAGES.length - 1, stageIndex));
  const stage = STAGES[clamped];

  state.screen = 'playing';
  state.stageIndex = clamped;
  state.elapsedSec = 0;
  state.currentWavelength = stage.baseWavelength;
  state.targetSpacing = round1(stage.baseWavelength / 4);
  state.playerSpacing = stage.initialSpacing;
  state.targetIndex = stage.baseTargetIndex;
  state.playerIndex = stage.initialIndex;
  state.lockProgress = 0;
  state.coreIntegrity = 100;
  state.stabilitySum = 0;
  state.stabilitySamples = 0;
  state.earnedStars = 0;
  state.hitFlash = 0;
  state.lockPulse = 0;
  state.wasLockedBand = false;
  state.hitSfxCooldown = 0;
  state.ripples = [];

  // Recompute initial alignment
  computeMatches(state, stage);
  state.smoothAlignment = state.alignment;

  // Stage 1 interactive tutorial
  state.tutorial = {
    active: stage.id === 1,
    step: stage.id === 1 ? 1 : 0,
    completed: false,
  };

  // Queue any unseen (or stage-intro) concept popups
  state.popupQueue = [];
  state.activePopup = null;
  if (showPopups && stage.conceptPopups.length > 0) {
    // Always show the stage's concept popup on first encounter; also show on Stage 1 if not yet completed
    const unseen = stage.conceptPopups.filter(
      (p) => !save.seenPopups.includes(p.id),
    );
    const toShow = unseen.length > 0 ? unseen : [];
    if (toShow.length > 0) {
      state.popupQueue = [...toShow];
      state.activePopup = state.popupQueue.shift() ?? null;
      state.paused = true;
    } else {
      state.paused = false;
    }
  } else {
    state.paused = false;
  }
}

export function dismissActivePopup(state: SimState, save: SaveData): boolean {
  if (!state.activePopup) return false;
  if (!save.seenPopups.includes(state.activePopup.id)) {
    save.seenPopups.push(state.activePopup.id);
  }
  state.activePopup = state.popupQueue.shift() ?? null;
  if (!state.activePopup) {
    state.paused = false;
  }
  return true;
}

export function computeMatches(state: SimState, stage: StageConfig): void {
  const spacingErr = Math.abs(state.playerSpacing - state.targetSpacing);
  // Smooth Gaussian-like resonance curve
  const sRatio = spacingErr / stage.spacingTolerance;
  state.spacingMatch = Math.exp(-0.55 * sRatio * sRatio);

  if (stage.unlocksIndexControl) {
    const idxErr = Math.abs(state.playerIndex - state.targetIndex);
    const iRatio = idxErr / stage.indexTolerance;
    state.indexMatch = Math.exp(-0.6 * iRatio * iRatio);
    state.alignment = 0.62 * state.spacingMatch + 0.38 * state.indexMatch;
  } else {
    state.indexMatch = 1.0;
    state.alignment = state.spacingMatch;
  }

  // Snap near-perfect resonance cleanly to 1.0 for crisp UX
  if (state.alignment > 0.985) {
    state.alignment = 1.0;
  }
}

export function stepSimulation(
  state: SimState,
  dt: number,
  callbacks: SimCallbacks,
): void {
  const clampedDt = Math.min(0.05, Math.max(0, dt));
  if (clampedDt <= 0) return;

  // Always animate wave phase for live visual backdrop on title / modals
  const speed = state.screen === 'title' ? 2.4 : 3.2;
  state.wavePhase += clampedDt * speed;

  // On title screen, animate a serene auto-aligned demo cloak
  if (state.screen === 'title') {
    state.smoothAlignment += (0.95 - state.smoothAlignment) * Math.min(1, clampedDt * 4);
    state.lockPulse = 0.5 + 0.5 * Math.sin(state.wavePhase * 0.9);
    updateRipples(state, clampedDt);
    return;
  }

  if (state.screen !== 'playing' || state.paused) {
    updateRipples(state, clampedDt);
    return;
  }

  const stage = getActiveStage(state);
  state.elapsedSec += clampedDt;

  // 1. Dynamic wavelength & refractive index shifts (Stages 3–5)
  if (stage.dynamicShift) {
    const {
      periodSec,
      wavelengthAmp,
      indexAmp = 0,
      secondaryPeriodSec,
      secondaryWavelengthAmp = 0,
    } = stage.dynamicShift;
    let wl =
      stage.baseWavelength +
      Math.sin((state.elapsedSec / periodSec) * Math.PI * 2) * wavelengthAmp;
    if (secondaryPeriodSec && secondaryWavelengthAmp) {
      wl +=
        Math.sin((state.elapsedSec / secondaryPeriodSec) * Math.PI * 2 + 0.7) *
        secondaryWavelengthAmp;
    }
    state.currentWavelength = round1(Math.max(12, wl));
    state.targetSpacing = round1(
      clamp(state.currentWavelength / 4, stage.spacingMin + 0.4, stage.spacingMax - 0.4),
    );

    if (indexAmp > 0) {
      const idx =
        stage.baseTargetIndex +
        Math.cos((state.elapsedSec / (periodSec * 1.15)) * Math.PI * 2) * indexAmp;
      state.targetIndex = round2(clamp(idx, -2.1, -0.4));
    }
  } else {
    state.currentWavelength = stage.baseWavelength;
    state.targetSpacing = round1(stage.baseWavelength / 4);
    state.targetIndex = stage.baseTargetIndex;
  }

  // 2. Compute resonance alignment
  computeMatches(state, stage);
  state.smoothAlignment +=
    (state.alignment - state.smoothAlignment) * Math.min(1, clampedDt * 8.5);

  // 3. Track stability average for star rating
  state.stabilitySum += state.alignment * clampedDt;
  state.stabilitySamples += clampedDt;

  // 4. Lock progress & harmonic chime
  const inLockBand = state.alignment >= LOCK_THRESHOLD;
  if (inLockBand) {
    if (!state.wasLockedBand) {
      callbacks.onLockEntered?.();
    }
    const bonusSpeed = 1 + (state.alignment - LOCK_THRESHOLD) * 1.6;
    state.lockProgress = Math.min(
      1,
      state.lockProgress + (clampedDt * bonusSpeed) / stage.lockDurationSec,
    );
    state.lockPulse = Math.min(1, state.lockPulse + clampedDt * 3.0);
    // Slight core integrity recovery while locked
    state.coreIntegrity = Math.min(100, state.coreIntegrity + clampedDt * 2.5);
  } else {
    // Gentle decay if mistuned
    state.lockProgress = Math.max(0, state.lockProgress - clampedDt * 0.08);
    state.lockPulse = Math.max(0, state.lockPulse - clampedDt * 2.5);
  }
  state.wasLockedBand = inLockBand;

  // 5. Mistuned core impacts & ripples
  state.hitSfxCooldown = Math.max(0, state.hitSfxCooldown - clampedDt);
  state.hitFlash = Math.max(0, state.hitFlash - clampedDt * 3.2);

  if (state.alignment < 0.68) {
    const severity = (0.68 - state.alignment) / 0.68;
    if (stage.damageRate > 0) {
      state.coreIntegrity = Math.max(
        0,
        state.coreIntegrity - stage.damageRate * severity * clampedDt,
      );
    }
    if (state.hitSfxCooldown <= 0) {
      state.hitSfxCooldown = 0.55 + (1 - severity) * 0.45;
      state.hitFlash = Math.min(1, 0.35 + severity * 0.65);
      // Spawn a scatter ripple on the front (left) edge of the core in normalized coordinates
      state.ripples.push({
        x: -1.0,
        y: (Math.sin(state.wavePhase * 3.7) * 0.45),
        radius: 0.15,
        maxRadius: 1.5 + severity * 0.9,
        alpha: 0.78,
        angle: Math.PI + (Math.sin(state.wavePhase * 2.3) * 0.6),
      });
      callbacks.onWaveHit?.();
    }
  }

  updateRipples(state, clampedDt);

  // 6. Interactive Tutorial progression (Stage 1)
  if (state.tutorial.active && !state.tutorial.completed) {
    if (state.tutorial.step === 1 && state.alignment >= LOCK_THRESHOLD) {
      state.tutorial.step = 2;
    } else if (state.tutorial.step === 2 && state.lockProgress >= 0.98) {
      state.tutorial.step = 3;
      state.tutorial.completed = true;
    }
  }

  // 7. Win / Loss checks
  if (state.lockProgress >= 1) {
    const avgStab =
      state.stabilitySamples > 0
        ? state.stabilitySum / state.stabilitySamples
        : state.alignment;
    const stars = computeStars(avgStab, state.coreIntegrity);
    state.earnedStars = stars;
    const stageScore = Math.round(avgStab * 700 + state.coreIntegrity * 3 + stars * 150);
    state.score += stageScore;
    state.screen = 'stage_clear';
    callbacks.onStageClear?.(stage, stars, avgStab);
    return;
  }

  if (state.coreIntegrity <= 0) {
    state.screen = 'gameover';
    callbacks.onGameOver?.(stage);
  }
}

function updateRipples(state: SimState, dt: number): void {
  for (let i = state.ripples.length - 1; i >= 0; i--) {
    const r = state.ripples[i];
    r.radius += dt * 2.2;
    r.alpha -= dt * 1.1;
    if (r.alpha <= 0 || r.radius >= r.maxRadius) {
      state.ripples.splice(i, 1);
    }
  }
}

function computeStars(avgStability: number, integrity: number): number {
  if (avgStability >= 0.72 && integrity >= 85) return 3;
  if (avgStability >= 0.52 && integrity >= 55) return 2;
  return 1;
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function round1(v: number): number {
  return Math.round(v * 10) / 10;
}

function round2(v: number): number {
  return Math.round(v * 100) / 100;
}
