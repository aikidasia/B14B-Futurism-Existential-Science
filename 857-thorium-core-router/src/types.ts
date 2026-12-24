export type GameScreen = 'title' | 'playing' | 'gameover';

export type ConceptId =
  | 'atmospheric'
  | 'ntc'
  | 'breeding'
  | 'scale_flush'
  | 'freeze_plug'
  | 'grid_balance';

export interface ConceptCard {
  id: ConceptId;
  kicker: string;
  title: string;
  plain: string;
  realWorld: string;
  action: string;
}

export interface GlossaryEntry {
  term: string;
  definition: string;
}

export interface TutorialStep {
  id: string;
  badge: string;
  text: string;
  highlightTarget: 'flux' | 'v3' | 'v1' | 'v2' | 'v4' | 'core' | 'drain' | null;
}

export interface StageConfig {
  index: number;
  badge: string;
  title: string;
  goalText: string;
  targetMW: number;
  toleranceMW: number;
  requiredSteadySeconds: number;
  enableBreeding: boolean;
  enableScale: boolean;
  dynamicDemand: boolean;
  introConcept: ConceptId | null;
  completeTitle: string;
  completeSummary: string;
}

export interface ReactorState {
  screen: GameScreen;
  paused: boolean;
  stageIndex: number;
  stageProgress: number; // 0..1
  steadySeconds: number;
  elapsedTime: number;

  // Tutorial tracking (Stage 0)
  tutorialStep: number; // 0..3
  tutorialDone: boolean;

  // Core Physics
  coreTemp: number;          // °C (ambient 300, operating 620-740, freeze plug > 850)
  pressureAtm: number;       // Always 1.00 atm!
  saltDensity: number;       // g/cm³ (expands as temp rises -> NTC)
  ntcDamping: number;        // 0..1 (higher = stronger natural fission slowdown)
  neutronFlux: number;       // 0..100 player setting
  effectiveFission: number;  // 0..120 MW thermal

  // Fuel & Breeding
  u233Fuel: number;          // 0..100% fissile U-233 in core
  thoriumBlanket: number;    // 0..100% Th-232 supply
  bredU233Buffer: number;    // 0..100% freshly bred U-233 waiting in breeder loop
  breedingRate: number;      // % per sec

  // Valves & Routing
  v1BreedOpen: boolean;      // Thorium-232 blanket circulation through neutron flux
  v2FeedOpen: boolean;       // Feed bred U-233 into core
  v3CoolantLevel: number;    // 0, 1, 2, 3 -> 0%, 33%, 66%, 100%
  v4FlushActive: boolean;    // Chemical flush cleaning wave active
  v4FlushTimer: number;      // seconds remaining in flush
  v4FlushCooldown: number;   // seconds until flush ready again

  // Maintenance, Corrosion, Waste
  pipeScale: number;         // 0..100% blockage inside heat exchanger pipes
  corrosion: number;         // 0..100% chemical wear
  wasteIndex: number;        // 0..100% fission product buildup (lower is cleaner)

  // Passive Freeze Plug & Emergency Drain Tank
  freezePlugMelt: number;    // 0..100% (melts above 850°C)
  drained: boolean;          // True when molten salt has drained into cooling tank
  drainTankTemp: number;     // °C of salt in passive drain tank
  drainCount: number;        // How many times freeze plug activated

  // Power & Scoring
  electricMW: number;        // Current electrical output (MW)
  targetMW: number;          // Current city grid demand (MW)
  zeroCarbonMWh: number;     // Cumulative clean energy generated
  score: number;
  lives: number;             // Plant integrity (3 = nominal, 0 = overhaul needed)
  integrity: number;         // 0..100%

  // Concept popups already shown
  seenConcepts: Record<ConceptId, boolean>;
  pendingConcept: ConceptId | null;
  stageJustCompleted: boolean;
  lastAlertMessage: string;
}

export interface HitZone {
  id: 'v1' | 'v2' | 'v3' | 'v4' | 'core' | 'drain';
  x: number;
  y: number;
  r: number;
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    score: number;
    lives: number;
    stage: number;
    coreTemp: number;
    electricMW: number;
    drained: boolean;
    player: {
      neutronFlux: number;
      v1BreedOpen: boolean;
      v2FeedOpen: boolean;
      v3CoolantLevel: number;
      pipeScale: number;
    };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  start(): void;
  triggerConcept?(id: ConceptId): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
