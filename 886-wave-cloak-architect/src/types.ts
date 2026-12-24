export type WaveType = 'radar' | 'acoustic' | 'seismic';

export type ScreenMode =
  | 'title'
  | 'playing'
  | 'stage_clear'
  | 'gameover';

export interface WaveShiftKeyframe {
  /** Period in seconds for smooth oscillation */
  periodSec: number;
  /** Amplitude of wavelength shift around baseWavelength */
  wavelengthAmp: number;
  /** Optional amplitude of target refractive index shift */
  indexAmp?: number;
  /** Optional secondary harmonic for master stage */
  secondaryPeriodSec?: number;
  secondaryWavelengthAmp?: number;
}

export interface ConceptPopup {
  id: string;
  badge: string;
  title: string;
  summary: string;
  plainLanguageTerm: string;
  plainLanguageDef: string;
  howToApply: string;
}

export interface InsightCard {
  id: string;
  stageId: number;
  waveType: WaveType;
  title: string;
  subtitle: string;
  realWorldExample: string;
  scienceFact: string;
  everydayConnection: string;
}

export interface GlossaryEntry {
  term: string;
  pronunciation?: string;
  simpleDef: string;
  analogy: string;
}

export interface StageConfig {
  id: number;
  name: string;
  subtitle: string;
  waveType: WaveType;
  waveLabel: string;
  unit: string;
  coreSpriteKey: 'core_radar' | 'core_acoustic' | 'core_seismic';
  coreName: string;
  accentHex: string;
  accentRgb: [number, number, number];
  /** Incoming base wavelength in stage units */
  baseWavelength: number;
  /** Allowed lattice spacing range (slider bounds) */
  spacingMin: number;
  spacingMax: number;
  spacingStep: number;
  /** Starting mistuned lattice spacing */
  initialSpacing: number;
  /** Whether player controls Negative Refractive Index (n) on this stage */
  unlocksIndexControl: boolean;
  /** Target negative refractive index (e.g. -1.0 to -1.8) */
  baseTargetIndex: number;
  /** Starting mistuned refractive index (or locked at target in Stage 1) */
  initialIndex: number;
  /** How close spacing must be (ratio tolerance) for high alignment */
  spacingTolerance: number;
  /** How close refractive index must be for high alignment */
  indexTolerance: number;
  /** Seconds of >= 85% stability required to complete stage */
  lockDurationSec: number;
  /** Integrity drain rate per second when severely mistuned (0 = tutorial safe) */
  damageRate: number;
  /** Optional dynamic frequency/wavelength shift profile */
  dynamicShift?: WaveShiftKeyframe;
  /** Concept popups automatically shown at the start of this stage */
  conceptPopups: ConceptPopup[];
  /** Educational insight card unlocked on completion */
  insightCard: InsightCard;
}

export interface TutorialState {
  active: boolean;
  step: number; // 0: intro, 1: tune lattice spacing, 2: hold harmonic lock, 3: done
  completed: boolean;
}

export interface SaveData {
  schemaVersion: number;
  unlockedStage: number; // 1..5
  starsByStage: Record<number, number>; // stageId -> 1..3
  unlockedInsights: string[];
  seenPopups: string[];
  bestScore: number;
}

export interface ScatterRipple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  angle: number;
}

export interface SimState {
  screen: ScreenMode;
  stageIndex: number; // 0..4
  elapsedSec: number;
  wavePhase: number;
  /** Live incoming wavelength (changes dynamically in Stages 3-5) */
  currentWavelength: number;
  /** Optimal lattice spacing = currentWavelength / 4 (sub-wavelength quarter-wave resonator rule) */
  targetSpacing: number;
  /** Player-tuned periodic lattice spacing */
  playerSpacing: number;
  /** Target negative refractive index */
  targetIndex: number;
  /** Player-tuned refractive index (-2.2 to +0.6) */
  playerIndex: number;
  /** 0..1 spacing match quality */
  spacingMatch: number;
  /** 0..1 refractive index match quality */
  indexMatch: number;
  /** 0..1 overall cloak alignment / wave re-emergence efficiency */
  alignment: number;
  /** Smoothed alignment for visuals & audio */
  smoothAlignment: number;
  /** 0..1 lock progress towards stage completion */
  lockProgress: number;
  /** 0..100 protected core structural integrity */
  coreIntegrity: number;
  /** Running stability integral for 1-3 star calculation */
  stabilitySum: number;
  stabilitySamples: number;
  /** Current stage score & total campaign score */
  score: number;
  earnedStars: number;
  /** Core hit flash intensity (0..1) */
  hitFlash: number;
  /** Harmonic lock celebration pulse (0..1) */
  lockPulse: number;
  /** Was aligned above threshold on previous tick (for lock chime) */
  wasLockedBand: boolean;
  /** Cooldown for core impact sound/ripples */
  hitSfxCooldown: number;
  /** Active scatter ripples when mistuned */
  ripples: ScatterRipple[];
  /** Tutorial state (active on Stage 1) */
  tutorial: TutorialState;
  /** True when a modal/popup pauses simulation */
  paused: boolean;
  /** Active popup queue */
  popupQueue: ConceptPopup[];
  activePopup: ConceptPopup | null;
}

export interface GameHandle {
  state: {
    screen: ScreenMode;
    score: number;
    lives: number;
    stageId: number;
    stageName: string;
    alignment: number;
    lockProgress: number;
    coreIntegrity: number;
    currentWavelength: number;
    targetSpacing: number;
    playerSpacing: number;
    targetIndex: number;
    playerIndex: number;
    paused: boolean;
    activePopupId: string | null;
    tutorialStep: number;
    player: {
      spacing: number;
      refractiveIndex: number;
    };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startStage(stageId: number): void;
  dismissPopup(): void;
  setTuning(spacing: number, refractiveIndex?: number): void;
  snapToOptimal(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
