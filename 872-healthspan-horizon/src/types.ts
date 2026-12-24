export type GameScreen = 'title' | 'playing' | 'gameover';

export type InterventionCategory = 'pillar' | 'biotech';

export interface Metrics {
  vitality: number;
  cognition: number;
  mobility: number;
}

export interface DecadePoint {
  age: number;
  vitality: number;
  cognition: number;
  mobility: number;
  healthspan: number;
}

export interface Intervention {
  id: string;
  name: string;
  shortName: string;
  category: InterventionCategory;
  cost: number;
  unlockDecadeIndex: number; // 0 = 20s, 1 = 30s, ..., 7 = 90s
  icon: string;
  tagline: string;
  plainExplanation: string;
  realWorldTip: string;
  glossaryTermId?: string;
  effects: Metrics;
  baseRisk: number; // 0 for proven pillars, 0.10 - 0.35 for experimental biotech
  stressMitigation: number; // 0 to 0.6 reduction of decade stress penalty
  specialTag: string;
}

export interface DecadeEvent {
  decadeIndex: number; // 0..7
  ageLabel: string; // "20s", "30s", ... "90s"
  startAge: number;
  endAge: number;
  stageTitle: string;
  portraitIndex: number; // 0..3
  workflowTitle: string;
  workflowDesc: string;
  stressTitle: string;
  stressDesc: string;
  stressPenalty: Metrics;
  baseAgingDecay: Metrics;
  energyBudget: number;
  typicalHealthspan: number; // Baseline "typical aging" value at endAge
  conceptUnlockId?: string;
}

export interface GlossaryTerm {
  id: string;
  term: string;
  category: 'Core Concept' | 'Proven Habit' | 'Biotech Science';
  plainDefinition: string;
  whyItMatters: string;
}

export interface ConceptPopup {
  id: string;
  badge: string;
  title: string;
  summary: string;
  howItWorks: string;
  realLifeLink: string;
  glossaryTermId?: string;
}

export interface TutorialStep {
  title: string;
  badge: string;
  body: string;
  highlightTip: string;
}

export interface DecadeOutcome {
  decadeIndex: number;
  ageLabel: string;
  selectedIds: string[];
  biotechSideEffects: string[];
  biotechBreakthroughs: string[];
  stressMitigatedPct: number;
  deltaVitality: number;
  deltaCognition: number;
  deltaMobility: number;
  healthspanAfter: number;
  summaryNote: string;
}

export interface MilestoneBadge {
  id: string;
  icon: string;
  title: string;
  description: string;
}

export interface SavedRecords {
  bestActiveYears: number;
  bestSquareness: number;
  runsCompleted: number;
}

export interface SimState {
  screen: GameScreen;
  decadeIndex: number; // 0..7 while playing, 8 at age 100 gameover/celebration
  currentAge: number; // 20, 30, ..., 100
  metrics: Metrics;
  healthspan: number;
  energyMax: number;
  energyRemaining: number;
  selectedIds: string[];
  history: DecadePoint[];
  outcomes: DecadeOutcome[];
  activeHealthspanYears: number;
  curveSquareness: number; // 0..100
  // Long-term compounding reserves
  muscleReserve: number; // built by strength training
  sleepMomentum: number; // bonus energy / recovery from sleep
  cardioShield: number; // reduces late-life vitality drop
  pillarCount: number;
  biotechCount: number;
  pillarUseCounts: Record<string, number>;
  seenConcepts: string[];
  tutorialActive: boolean;
  tutorialStep: number;
  activeConceptId: string | null;
  glossaryOpen: boolean;
  glossaryFocusId: string | null;
  lastOutcome: DecadeOutcome | null;
  milestones: MilestoneBadge[];
  archetype: { title: string; subtitle: string };
  rngSeed: number;
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    score: number;
    lives: number;
    player: {
      age: number;
      decadeIndex: number;
      vitality: number;
      cognition: number;
      mobility: number;
      healthspan: number;
      energyRemaining: number;
      activeHealthspanYears: number;
      curveSquareness: number;
    };
    tutorialActive: boolean;
    activeConceptId: string | null;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startRun(skipTutorial?: boolean): void;
  toggleIntervention(id: string): boolean;
  advanceDecade(): void;
  openGlossary(termId?: string): void;
  closeModals(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
