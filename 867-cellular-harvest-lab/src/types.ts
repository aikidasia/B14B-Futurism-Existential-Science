export type ScreenState = 'title' | 'playing' | 'gameover';

export type GrowthFactorMode = 'eco' | 'balanced' | 'turbo';
export type ScaffoldType = 'none' | 'soy' | 'cellulose';

export interface TankConfig {
  id: number;
  name: string;
  volumeLiters: number;
  tier: 'pilot' | 'industrial';
  unlockCost: number;
  baseYieldKg: number;
  brothRefillCost: number;
  basePayout: number;
  description: string;
  /** Normalized position on the lab floor (0..1) */
  normX: number;
  normY: number;
}

export interface TankState {
  id: number;
  unlocked: boolean;
  biomass: number; // 0..100
  broth: number; // 0..100
  oxygen: number; // 0..100
  sterility: number; // 0..100
  growthFactor: GrowthFactorMode;
  autoFeed: boolean;
  algaeConnected: boolean;
  scaffold: ScaffoldType;
  batchHarvestedCount: number;
  spargerFlash: number; // visual timer in seconds
  contaminated: boolean;
}

export interface MicrobeEntity {
  id: number;
  targetTankId: number;
  /** Normalized lab coordinates */
  x: number;
  y: number;
  vx: number;
  vy: number;
  hp: number;
  radius: number;
}

export interface ConceptDefinition {
  id: string;
  tag: string;
  title: string;
  plainExplanation: string;
  realWorldConnection: string;
}

export interface TutorialStep {
  id: string;
  title: string;
  body: string;
}

export interface FacilitySaveData {
  schemaVersion: number;
  funds: number;
  totalYieldKg: number;
  batchesHarvested: number;
  microbesBlocked: number;
  costPerKg: number;
  tutorialIndex: number;
  tutorialDone: boolean;
  seenConcepts: string[];
  parityReached: boolean;
  tanks: TankState[];
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    score: number;
    lives: number;
    funds: number;
    costPerKg: number;
    totalYieldKg: number;
    batchesHarvested: number;
    sterilityAvg: number;
    selectedTankId: number;
    activeMicrobes: number;
    parityReached: boolean;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  triggerHarvestForTest?: () => void;
  spawnMicrobeForTest?: () => void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
