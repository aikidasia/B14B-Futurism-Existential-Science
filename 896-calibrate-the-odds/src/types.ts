export type GameScreen = 'title' | 'ranking' | 'reveal' | 'citymap' | 'report';

export interface RiskItem {
  id: string;
  name: string;
  shortName: string;
  icon: string;
  annualDeaths: number; // Global approximate annual deaths
  annualLabel: string; // Plain K-12 readable format, e.g. "~700,000 / yr"
  mediaFear: number; // 0-100 perceived fear from dramatic headlines
  oddsSummary: string; // Plain-language comparison
  factNote: string; // Concise surprising fact shown after reveal
  category: 'vivid' | 'quiet';
}

export interface RankingRound {
  id: string;
  year: 1 | 2;
  roundNumber: number;
  title: string;
  subtitle: string;
  isTutorial?: boolean;
  items: RiskItem[];
  conceptDialog?: ExplanationDialog;
}

export interface CivicProgram {
  id: string;
  name: string;
  district: string;
  icon: string;
  mapX: number; // Percentage 0..100 on city_map.png
  mapY: number; // Percentage 0..100 on city_map.png
  baseLivesPerMillion: number; // Lives saved by first $1M
  decayRate: number; // Diminishing returns curve exponent/factor
  maxRecommendedM: number;
  mediaBuzz: 'High' | 'Medium' | 'Low';
  description: string;
  impactLabel: string;
  availableFromYear: 1 | 2;
}

export interface ExplanationDialog {
  id: string;
  badge: string;
  title: string;
  body: string;
  term?: {
    word: string;
    definition: string;
  };
  tip?: string;
  buttonLabel?: string;
}

export interface YearReportData {
  year: 1 | 2;
  headline: string;
  subheadline: string;
  livesSaved: number;
  maxPossibleLives: number;
  budgetEfficiencyPct: number;
  calibrationAccuracyPct: number;
  grade: string;
  highlights: string[];
  topProgramName: string;
  topProgramLives: number;
}

export interface PersistedRecords {
  bestScore: number;
  bestLivesSaved: number;
  yearsCompleted: number;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  lives: number;
  year: 1 | 2;
  roundIndex: number;
  totalRounds: number;
  calibrationScore: number;
  budgetRemainingM: number;
  totalBudgetM: number;
  livesSavedThisYear: number;
  totalLivesSaved: number;
  tutorialStep: number;
  dialogOpen: boolean;
  muted: boolean;
  player: {
    rankTitle: string;
    accuracyPct: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  dismissDialog(): void;
  revealCurrentRound(): void;
  advanceFromReveal(): void;
  allocateBudget(programId: string, deltaM: number): void;
  publishYearReport(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
