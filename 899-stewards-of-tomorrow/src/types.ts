export type PillarId =
  | 'poverty'
  | 'healthcare'
  | 'cleanEnergy'
  | 'pandemicReadiness'
  | 'bioDomes'
  | 'planetaryDefense';

export type ThreatId = 'soilDepletion' | 'antibioticResistance' | 'climateTipping';

export type ScreenState = 'title' | 'playing' | 'gameover' | 'victory';

export interface EraInfo {
  index: number;
  name: string;
  startYear: number;
  endYear: number;
  theme: string;
}

export interface PillarConfig {
  id: PillarId;
  name: string;
  category: 'today' | 'future';
  shortDesc: string;
  spriteKey: string;
  conceptId?: string;
}

export interface ThreatConfig {
  id: ThreatId;
  name: string;
  shortDesc: string;
  conceptId: string;
  color: string;
}

export interface ConceptEntry {
  id: string;
  title: string;
  kicker: string;
  plainExplanation: string;
  inGameTip: string;
  realWorldConnection: string;
}

export interface ActiveLoan {
  id: string;
  label: string;
  paymentPerDecade: number;
  decadesRemaining: number;
}

export interface CrisisChoice {
  id: string;
  title: string;
  description: string;
  effectsSummary: string;
  requiresPillar?: { id: PillarId; minLevel: number };
  apply: (state: SimState) => string;
}

export interface CrisisEvent {
  id: string;
  title: string;
  kicker: string;
  description: string;
  conceptId?: string;
  choices: CrisisChoice[];
}

export interface SimState {
  screen: ScreenState;
  year: number; // 0 to 500
  decade: number; // 0 to 50
  eraIndex: number; // 0 to 4
  baseBudget: number;
  bonusBudget: number;
  allocations: Record<PillarId, number>; // 0..5 per decade
  cumulativeInvest: Record<PillarId, number>; // total invested over centuries
  publicTrust: number; // 0..100
  futureSafety: number; // 0..100
  workerStrain: number; // 0..100
  threats: Record<ThreatId, number>; // 0..100
  loans: ActiveLoan[];
  score: number;
  lastDecadeSummary: string;
  seenConcepts: string[];
  seenCrises: string[];
  pendingConcepts: string[];
  activeCrisisId: string | null;
  tutorialStep: number; // 0..3 active, -1 completed/skipped
  collapseReason: string | null;
  legacyTitle: string | null;
}

export interface SavePayload {
  schemaVersion: number;
  sim: SimState;
  highScore: number;
  completedRuns: number;
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    score: number;
    lives: number;
    year: number;
    decade: number;
    publicTrust: number;
    futureSafety: number;
    budgetRemaining: number;
    player: {
      era: string;
      workerStrain: number;
      activeLoans: number;
    };
    threats: Record<ThreatId, number>;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startNewGame(): void;
  advanceDecade(): void;
  setAllocation(id: PillarId, amount: number): void;
  chooseCrisis(choiceId: string): void;
  dismissModal(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
