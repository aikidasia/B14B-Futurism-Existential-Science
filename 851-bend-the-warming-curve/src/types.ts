export type ScreenState = 'title' | 'playing' | 'gameover';

export type LeverId =
  | 'rd_subsidies'
  | 'grid_transmission'
  | 'heat_pumps'
  | 'industrial_decarb';

export type EventId =
  | 'grid_bottleneck'
  | 'energy_deficit'
  | 'supply_chain'
  | 'extreme_weather';

export type MascotId = 'fox' | 'owl' | 'beaver';

export interface LeverConfig {
  id: LeverId;
  name: string;
  shortName: string;
  subtitle: string;
  icon: string;
  accentColor: string;
  baseCost: number;
  costStep: number;
  maxLevel: number;
  effectSummary: string;
  realWorldNote: string;
  topicId?: string;
}

export interface ActiveEvent {
  id: EventId;
  title: string;
  badge: string;
  severity: 'warn' | 'alert';
  quartersLeft: number;
  summary: string;
  remedyHint: string;
}

export interface ExplanationTopic {
  id: string;
  title: string;
  category: string;
  mascot: MascotId;
  plainSummary: string;
  howItWorks: string;
  realWorldFact: string;
  actionTip: string;
}

export interface MilestoneDef {
  id: string;
  title: string;
  subtitle: string;
  mascot: MascotId;
  mascotName: string;
  bonusBudget: number;
  bonusGoodwill: number;
}

export interface TutorialStep {
  id: string;
  title: string;
  mascot: MascotId;
  body: string;
  tip: string;
  highlightSelector?: string;
  requireAction?: 'invest';
}

export interface HistoryPoint {
  turn: number;
  yearLabel: string;
  warming: number;
  cleanCost: number;
  fossilCost: number;
  cleanShare: number;
  emissionsGt: number;
  cleanSupplyGW: number;
  demandGW: number;
  transmissionCapGW: number;
}

export interface SimState {
  screen: ScreenState;
  year: number;
  quarter: number;
  turn: number;
  maxTurns: number;
  paused: boolean;
  speed: 1 | 2;
  budget: number;
  annualIncome: number;
  goodwill: number;
  projectedWarming: number;
  cleanCostPerMWh: number;
  fossilCostPerMWh: number;
  cumCleanDeployedGW: number;
  rawCleanCapacityGW: number;
  deliveredCleanGW: number;
  curtailedCleanGW: number;
  fossilSupplyGW: number;
  transmissionCapGW: number;
  batteryReserveGW: number;
  demandGW: number;
  emissionsGt: number;
  cleanSharePct: number;
  costDropPct: number;
  parityReached: boolean;
  apathyTurns: number;
  score: number;
  lives: number;
  levers: Record<LeverId, number>;
  activeEvents: ActiveEvent[];
  history: HistoryPoint[];
  milestonesReached: string[];
  seenTopics: string[];
  outcome: 'none' | 'victory' | 'partial' | 'stalled';
  bestWarming: number;
  bestScore: number;
}

export interface CelebrationState {
  milestone: MilestoneDef;
  timer: number;
  duration: number;
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    score: number;
    lives: number;
    year: number;
    quarter: number;
    turn: number;
    warming: number;
    budget: number;
    goodwill: number;
    cleanCost: number;
    cleanShare: number;
    parityReached: boolean;
    activeEvents: EventId[];
    player: {
      levers: Record<LeverId, number>;
      score: number;
      goodwill: number;
    };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  step(): void;
  invest(id: LeverId): boolean;
  start(): void;
  reset(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
