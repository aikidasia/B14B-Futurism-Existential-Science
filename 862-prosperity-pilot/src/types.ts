export type ScreenState = 'title' | 'playing' | 'gameover';

export interface PolicyConfig {
  /** Monthly UBI stipend per resident in USD (0 to 1500, step 100) */
  ubiMonthly: number;
  /** Carbon Dividend tax rate (0 to 100%, step 5) */
  carbonRate: number;
  /** Land-Value Tax rate (0 to 100%, step 5) */
  lvtRate: number;
  /** Value-Added Tax rate (0 to 25%, step 1) */
  vatRate: number;
}

export interface CityMetrics {
  /** % of residents below poverty line (lower is better) */
  povertyRate: number;
  /** Annual consumer price inflation % (target 1.5 - 3.5%) */
  inflation: number;
  /** Average monthly apartment rent in USD */
  housingRent: number;
  /** Active neighborhood small-business startups */
  startups: number;
  /** Public health & community wellbeing score (0 - 100) */
  publicHealth: number;
  /** Annual city budget balance in $M (positive = surplus, negative = deficit) */
  annualBalance: number;
  /** Cumulative municipal treasury reserve in $M */
  treasury: number;
  /** Voter approval rating (0 - 100%) */
  voterApproval: number;
  /** Number of surplus-funded Green Space parks (0 - 5) */
  greenSpaces: number;
}

export interface BudgetBreakdown {
  baseRevenue: number;
  carbonRevenue: number;
  lvtRevenue: number;
  vatRevenue: number;
  totalRevenue: number;
  baseServicesCost: number;
  ubiCost: number;
  debtService: number;
  totalExpenses: number;
  projectedBalance: number;
}

export interface YearSnapshot {
  year: number;
  policy: PolicyConfig;
  metrics: CityMetrics;
  headline: string;
}

export interface ReferendumOption {
  id: string;
  title: string;
  description: string;
  impactLabel: string;
  apply: (state: SimulationState) => string;
}

export interface ReferendumEvent {
  year: number;
  passedMandate: boolean;
  approvalAtVote: number;
  title: string;
  summary: string;
  options: ReferendumOption[];
}

export interface ConceptPopup {
  id: string;
  badge: string;
  badgeStyle: 'brief' | 'surplus' | 'warn' | 'ballot';
  title: string;
  body: string;
  tip: string;
}

export interface PolicyReport {
  score: number;
  grade: string;
  archetype: string;
  summary: string;
  povertyDrop: number;
  avgInflation: number;
  startupGrowth: number;
  finalHealth: number;
  finalTreasury: number;
  greenSpaces: number;
  referendumsPassed: number;
}

export interface SimulationState {
  screen: ScreenState;
  year: number;
  maxYears: number;
  policy: PolicyConfig;
  metrics: CityMetrics;
  previousMetrics: CityMetrics;
  history: YearSnapshot[];
  headline: string;
  activeReferendum: ReferendumEvent | null;
  pendingConcept: ConceptPopup | null;
  seenConcepts: string[];
  tutorialActive: boolean;
  tutorialStep: number;
  referendumsPassed: number;
  /** Optional UBI cap imposed by a voter referendum compromise */
  ubiCap: number | null;
  report: PolicyReport | null;
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    score: number;
    lives: number;
    year: number;
    metrics: CityMetrics;
    policy: PolicyConfig;
    player: { x: number; y: number };
    [key: string]: unknown;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  advanceYear(): void;
  startGame(withTutorial?: boolean): void;
  restartGame(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
