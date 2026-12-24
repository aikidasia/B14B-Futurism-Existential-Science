export type ScreenState = 'title' | 'playing' | 'gameover';

export type SectorId = 'coal' | 'industry' | 'transport';
export type SinkId = 'forest' | 'dac';
export type GrantId = 'smart_grid' | 'green_steel' | 'ev_rail' | 'super_forest' | 'modular_dac';
export type ConceptId = 'carbon_budget' | 'net_zero' | 'dac_tech' | 'feedback_loop' | 'net_negative';
export type CrisisId = 'wildfire_spike' | 'heatwave_surge' | 'ocean_stress' | 'permafrost_thaw';

export interface SectorState {
  id: SectorId;
  name: string;
  shortName: string;
  iconKey: string;
  iconPath: string;
  flow: number;        // Current base GtCO2/yr before grant efficiency multiplier
  minFlow: number;
  maxFlow: number;
  stepSize: number;    // Gt/yr per click
  cutCost: number;     // Policy credits to cut 1 step
  efficiencyMult: number; // 1.0 default, reduced by grants (e.g., 0.70)
}

export interface SinkState {
  id: SinkId;
  name: string;
  shortName: string;
  iconKey: string;
  iconPath: string;
  capacity: number;    // Current base GtCO2/yr before grant multiplier
  minCapacity: number;
  maxCapacity: number;
  stepSize: number;
  expandCost: number;
  boostMult: number;   // 1.0 default, increased by grants (e.g., 1.5)
}

export interface TechGrant {
  id: GrantId;
  title: string;
  summary: string;
  realWorldNote: string;
  unlocked: boolean;
}

export interface CrisisOption {
  label: string;
  description: string;
  budgetCost: number;
  inflowDelta: number;      // temporary Gt/yr added
  drainDelta: number;       // temporary Gt/yr removed (negative reduces drain)
  durationYears: number;
  permanentOceanBonus?: number;
}

export interface CrisisEvent {
  id: CrisisId;
  title: string;
  badge: string;
  description: string;
  educationalNote: string;
  options: [CrisisOption, CrisisOption];
}

export interface ActiveCrisisEffect {
  id: CrisisId;
  title: string;
  inflowDelta: number;
  drainDelta: number;
  yearsRemaining: number;
}

export interface ConceptEntry {
  id: ConceptId;
  term: string;
  tag: string;
  explanation: string;
  realWorld: string;
}

export interface TutorialStep {
  title: string;
  tag: string;
  body: string;
  callout: string;
  highlight: 'bathtub' | 'faucet' | 'drain' | 'fulcrum';
}

export type OutcomeTier = 'paris_champion' | 'stabilized' | 'narrow_recovery' | 'overflow';

export interface SimulationSnapshot {
  screen: ScreenState;
  year: number;
  startYear: number;
  endYear: number;
  warmingC: number;
  peakWarmingC: number;
  inflowGt: number;
  outflowGt: number;
  oceanDrainGt: number;
  netFlowGt: number;
  isNetZero: boolean;
  isNetNegative: boolean;
  firstNetZeroYear: number | null;
  budget: number;
  maxBudget: number;
  budgetPerYear: number;
  speed: 0 | 1 | 2;
  modalPaused: boolean;
  grantTokens: number;
  grantsUnlockedCount: number;
  sectors: Record<SectorId, SectorState>;
  sinks: Record<SinkId, SinkState>;
  activeEffects: ActiveCrisisEffect[];
  outcome: OutcomeTier | null;
  score: number;
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    score: number;
    lives: number;
    year: number;
    warmingC: number;
    netFlowGt: number;
    budget: number;
    isNetZero: boolean;
    player: {
      warmingC: number;
      inflowGt: number;
      outflowGt: number;
      budget: number;
    };
    [key: string]: unknown;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  start(withTutorial?: boolean): void;
  reset(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
