export type ScenarioId = 'qattara' | 'solar_canal';

export type GameScreen = 'title' | 'playing' | 'gameover';

export interface ScenarioTargets {
  minEnergyMW: number;
  minEcoHealth: number;
  minSaltControl: number;
  maxCostPerMWh: number;
}

export interface ScenarioConfig {
  id: ScenarioId;
  name: string;
  shortTag: string;
  description: string;
  basinDepthMeters: number;
  canalLengthKm: number;
  hydroPotentialMW: number;
  solarPotentialMW: number;
  evapSaltRate: number;
  ecoSensitivity: number;
  baseCapExFactor: number;
  targets: ScenarioTargets;
  initialParams: EngineeringParams;
  realWorldNote: string;
}

export interface EngineeringParams {
  intakeFlow: number;     // 10..100 (%)
  solarGrid: number;      // 0..100 (%)
  dredgerCount: number;   // 1..4 (units)
  ecoBuffer: number;      // 0..100 (%)
}

export interface MetricsState {
  energyMW: number;
  hydroMW: number;
  solarMW: number;
  ecoHealth: number;      // 0..100
  saltControl: number;    // 0..100 (100 = clean, 0 = clogged)
  costPerMWh: number;     // $/MWh
  basinFill: number;      // 0..1
  evaporationRate: number;// 0..1
  totalGWh: number;
}

export interface SaltPatch {
  id: number;
  nx: number;             // normalized map coords inside basin (-1..1)
  ny: number;
  radius: number;         // normalized radius (0.04..0.22)
  thickness: number;      // 0.1..1.0
  targetedById: number | null;
}

export interface DredgerUnit {
  id: number;
  nx: number;             // normalized basin coords (-1..1)
  ny: number;
  angle: number;          // radians
  targetPatchId: number | null;
  manualTargetId: number | null;
  scrubbing: boolean;
  scrubTimer: number;
}

export interface CrisisChoice {
  label: string;
  impactText: string;
  energyDelta?: number;
  ecoDelta?: number;
  saltDelta?: number;
  costDelta?: number;
  intakeAdjust?: number;
  ecoBufferAdjust?: number;
}

export interface CrisisTemplate {
  id: string;
  title: string;
  zoneLabel: string;
  zonePos: { x: number; y: number }; // 0..1 normalized world coordinates
  description: string;
  realWorldContext: string;
  conceptId: ConceptId;
  choices: CrisisChoice[];
}

export interface ActiveCrisis {
  uid: number;
  template: CrisisTemplate;
  timeRemaining: number;
  maxTime: number;
  x: number; // 0..1 world normalized
  y: number;
}

export type ConceptId =
  | 'hydro_evaporation'
  | 'hvdc_solar'
  | 'salt_crust'
  | 'dredger'
  | 'eco_disruption'
  | 'cost_mwh';

export interface GlossaryConcept {
  id: ConceptId;
  title: string;
  tag: string;
  plainDefinition: string;
  everydayAnalogy: string;
}

export interface TutorialStep {
  title: string;
  body: string;
  tip: string;
}

export interface AuditReport {
  scenarioId: ScenarioId;
  scenarioName: string;
  score: number;
  verdict: 'VIABLE CIVIL TRIUMPH' | 'CONDITIONAL APPROVAL' | 'WHITE ELEPHANT';
  verdictClass: 'verdict-triumph' | 'verdict-conditional' | 'verdict-elephant';
  summary: string;
  takeaway: string;
  avgEnergyMW: number;
  avgEcoHealth: number;
  avgSaltControl: number;
  avgCostPerMWh: number;
  passedEnergy: boolean;
  passedEco: boolean;
  passedSalt: boolean;
  passedCost: boolean;
  crisesResolved: number;
  saltPatchesCleared: number;
}

export interface SaveRecord {
  bestScore: number;
  bestByScenario: Record<string, number>;
  tutorialCompleted: boolean;
  autoExplain: boolean;
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    score: number;
    lives: number;
    player: { x: number; y: number };
    auditYear: number;
    metrics: MetricsState;
    params: EngineeringParams;
    saltCount: number;
    activeCrisisCount: number;
    paused: boolean;
    speed: number;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startAudit(scenarioId?: ScenarioId, skipTutorial?: boolean): void;
  skipTutorial(): void;
  triggerCrisis(): void;
  resolveCrisis(choiceIndex?: number): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
