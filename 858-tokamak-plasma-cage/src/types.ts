export type ScreenState = 'title' | 'playing' | 'gameover';

export type ConceptId =
  | 'first_instability'
  | 'wall_contact'
  | 'boronization_ready'
  | 'ignition_q1'
  | 'unlock_dt_ratio'
  | 'unlock_lawson';

export interface ConceptEntry {
  id: ConceptId;
  kicker: string;
  title: string;
  body: string;
  science: string;
}

export interface TutorialStep {
  title: string;
  body: string;
  hint: string;
  highlightElementId?: string;
}

export interface ControlsState {
  toroidalField: number; // 10..100
  poloidalField: number; // 10..100
  neutralBeam: number; // 0..100
  dtRatio: number; // 15..85 (% Tritium; 50 = ideal 50/50)
}

export interface UnlockedTools {
  divertor: boolean;
  dtMixer: boolean;
  lawsonReadout: boolean;
}

export interface SimParticle {
  kind: 'deuterium' | 'tritium' | 'helium' | 'debris' | 'boron';
  angle: number;
  radialOffset: number; // -1..1 relative to plasma channel half-width
  angularVel: number;
  radialVel: number;
  life: number;
  maxLife: number;
  size: number;
}

export interface FusionBurst {
  angle: number;
  radialOffset: number;
  age: number;
  maxAge: number;
  radius: number;
}

export interface TokamakState {
  screen: ScreenState;
  paused: boolean;
  elapsed: number;
  score: number; // Total clean energy generated (MWh)
  lives: number; // 1..3 derived from wall integrity tiers for standardized state reporting

  // Physics telemetry
  temperatureMC: number; // Million °C (15..220)
  stability: number; // 0..100%
  qFactor: number; // Fusion Power Out / Heating Power In
  peakQ: number;
  ignitionSeconds: number;
  energyReserves: number; // MJ (spent on Boronization)
  wallIntegrity: number; // 0..100%
  tungstenDebris: number; // 0..100%
  heliumAsh: number; // 0..100%
  lawsonProduct: number; // 10^21 keV*s/m^3 (ignition >= 3.0)

  // Dynamic equilibrium targets (drifting gently to keep player engaged)
  idealToroidal: number;
  idealPoloidal: number;
  plasmaRadialOffset: number; // -1 (inner wall) to +1 (outer wall)
  instabilityWave: number; // 0..1 MHD kink amplitude
  wallTouching: boolean;
  touchSide: 'inner' | 'outer' | 'none';

  // Active actions & cooldowns
  boronizationTimer: number; // >0 while coating walls
  quenchTimer: number; // >0 during safe magnetic dump recovery
  quenchFlash: number; // 0..1 visual flash
  divertorPulse: number; // 0..1 visual sweep

  // Controls & progression
  controls: ControlsState;
  unlocked: UnlockedTools;
  seenConcepts: ConceptId[];
  pendingConcept: ConceptId | null;

  // Tutorial
  tutorialActive: boolean;
  tutorialStep: number; // 0..3

  // Game Over reason
  gameOverReason: string;
}

export interface SavedProgress {
  schemaVersion: number;
  bestScore: number;
  bestQ: number;
  bestIgnitionSeconds: number;
  unlockedConcepts: ConceptId[];
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    score: number;
    lives: number;
    player: {
      temperatureMC: number;
      stability: number;
      qFactor: number;
      wallIntegrity: number;
      energyReserves: number;
    };
    tutorialActive: boolean;
    paused: boolean;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  start(skipTutorial?: boolean): void;
  setControl(key: keyof ControlsState, value: number): void;
  triggerBoronization(): boolean;
  triggerQuench(): boolean;
  triggerDivertor(): boolean;
  dismissModal(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
