export type ScreenState = 'title' | 'playing' | 'gameover';

export type BuildableId = 'turbine' | 'prevention' | 'scrubber' | 'weathering' | 'dac';

export interface BuildableConfig {
  id: BuildableId;
  name: string;
  shortName: string;
  tagline: string;
  buildCost: number;        // $M
  costPerTon: number;       // $/ton CO2 (0 for power turbine)
  energyMW: number;         // positive = consumes MW, negative = supplies MW
  co2Reduction: number;     // Mt CO2/yr reduced or removed
  category: 'power' | 'prevent' | 'point' | 'removal';
  maxUnits: number;
  trustBonusOnBuild: number;
  barColor: string;
  costBarPct: number;       // 0-100 visual width for $/ton bar
  energyBarPct: number;     // 0-100 visual width for MW/ton bar
  unlockRequirement?: string;
}

export interface ConceptPopup {
  id: string;
  kicker: string;
  title: string;
  body: string;
  callout: string;
  tone: 'info' | 'warn' | 'danger' | 'good';
}

export interface TutorialStep {
  index: number;
  title: string;
  body: string;
  highlightCard?: BuildableId;
  waitForBuild?: BuildableId;
  actionHint?: string;
}

export interface GlossaryTerm {
  term: string;
  definition: string;
}

export interface SimStateSnapshot {
  screen: ScreenState;
  won: boolean;
  score: number;
  lives: number;
  year: number;
  elapsedSeconds: number;
  budget: number;
  grantProgress: number;       // 0..1
  cleanSupplyMW: number;
  powerDemandMW: number;
  shortCircuitTimer: number;   // > 0 when active
  dirtyBackupCO2: number;      // Mt CO2/yr spike during short circuit
  communityTrust: number;      // 0..100
  permitFreezeTimer: number;   // > 0 when active
  greenwashWarning: boolean;
  baselineEmissions: number;   // 100 Mt
  residualFloor: number;       // 10 Mt (cannot be cut by prevention/scrubber alone)
  totalEmissions: number;      // remaining emissions + dirty backup
  totalRemoval: number;        // weathering + DAC removal
  netCO2: number;              // totalEmissions - totalRemoval (<= 0 is Net Zero!)
  netZeroHoldSeconds: number;  // hold 5s at Net Zero to win
  weatheringUnlocked: boolean;
  counts: Record<BuildableId, number>;
  avgCostPerTon: number;
  shortCircuitCount: number;
  permitFreezeCount: number;
  tutorialActive: boolean;
  tutorialStep: number;
  activePopupId: string | null;
  paused: boolean;
  player: {
    budget: number;
    trust: number;
    netCO2: number;
  };
}

export interface GameHandle {
  state: SimStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  start(skipTutorial?: boolean): void;
  build(id: BuildableId): boolean;
  refund(id: BuildableId): boolean;
  dismissPopup(): void;
  skipTutorial(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
