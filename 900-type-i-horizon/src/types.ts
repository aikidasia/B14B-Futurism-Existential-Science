export type PillarId = 'power' | 'bio' | 'ai' | 'space';

export type ScreenMode = 'title' | 'playing' | 'gameover';

export type OutcomeType = 'none' | 'win' | 'filter_climate' | 'filter_bio' | 'filter_ai';

export interface PolicyDef {
  id: string;
  pillar: PillarId;
  name: string;
  shortEffect: string;
  maxLevel: number;
  baseEnergyCost: number;
  baseInnovationCost: number;
  plainTooltip: string;
  realWorldNote: string;
  conceptId?: string;
}

export interface CrisisChoice {
  id: string;
  label: string;
  description: string;
  tradeoffTag: string;
  energyCost?: number;
  innovationCost?: number;
  effects: {
    energy?: number;
    innovation?: number;
    carbon?: number;
    bio?: number;
    trust?: number;
    ai?: number;
    kardashev?: number;
  };
  tickerResult: string;
}

export interface CrisisDef {
  id: string;
  pillar: PillarId;
  title: string;
  description: string;
  plainExplanation: string;
  conceptId?: string;
  choices: CrisisChoice[];
}

export interface ConceptDef {
  id: string;
  title: string;
  plainDefinition: string;
  realWorldContext: string;
}

export interface TutorialStep {
  title: string;
  body: string;
  realWorldTip: string;
  highlightSelector: string | null;
}

export interface SimSnapshot {
  year: number;
  elapsedSimSeconds: number;
  kardashev: number;
  energy: number;
  innovation: number;
  carbon: number;
  bio: number;
  trust: number;
  ai: number;
  spaceUnlocked: boolean;
  policyLevels: Record<string, number>;
  resolvedCrises: string[];
}

export interface SimState extends SimSnapshot {
  screen: ScreenMode;
  outcome: OutcomeType;
  paused: boolean;
  speed: 1 | 2;
  energyRate: number;
  innovationRate: number;
  cleanPowerShare: number;
  kardashevRate: number;
  activeCrisis: CrisisDef | null;
  pendingConceptQueue: string[];
  unlockedConcepts: string[];
  tutorialActive: boolean;
  tutorialStep: number;
  tickerText: string;
  crisesHandled: number;
  score: number;
}

export interface PersistentRecord {
  schemaVersion: number;
  bestKardashev: number;
  wins: number;
  unlockedConcepts: string[];
  tutorialCompleted: boolean;
}

export interface GameHandle {
  state: {
    screen: ScreenMode;
    score: number;
    lives: number;
    kardashev: number;
    year: number;
    energy: number;
    innovation: number;
    carbon: number;
    bio: number;
    trust: number;
    ai: number;
    spaceUnlocked: boolean;
    outcome: OutcomeType;
    paused: boolean;
    activeCrisisId: string | null;
    tutorialActive: boolean;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startMission(skipTutorial?: boolean): void;
  enactPolicy(policyId: string): boolean;
  triggerCrisis(crisisId?: string): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
