export type ScreenState = 'title' | 'playing' | 'gameover' | 'victory';

export type DemographicStage = 1 | 2 | 3 | 4;

export interface BudgetAllocation {
  healthcare: number; // 0..100
  education: number;  // 0..100
  pensions: number;   // 0..100
  economy: number;    // 0..100
}

export interface NationProfile {
  id: string;
  name: string;
  subtitle: string;
  difficulty: 'Guided' | 'Balanced' | 'Challenge';
  startYear: number;
  startStage: DemographicStage;
  initialPopulationM: number; // Millions
  globalScaleFactor: number;  // Maps nation pop to global ~10B equivalent for S-curve framing
  initialFertility: number;   // Kids per family
  initialLifeExpectancy: number;
  initialHealthIndex: number; // 0..100
  initialEduIndex: number;    // 0..100
  initialPensionIndex: number;// 0..100
  initialEconIndex: number;   // 0..100
  initialBudget: BudgetAllocation;
  cohortShape: 'triangle' | 'youth_boom' | 'maturing';
  description: string;
}

export interface CohortSlice {
  label: string;       // e.g. "0–4", "5–9", ..., "85+"
  ageStart: number;
  male: number;        // Millions
  female: number;      // Millions
  group: 'youth' | 'working' | 'senior';
}

export interface HistoryPoint {
  year: number;
  populationM: number;
  globalEquivB: number;
  birthRate: number;    // per 1,000
  deathRate: number;    // per 1,000
  fertilityRate: number;// kids per family
  stage: DemographicStage;
}

export interface PolicyState {
  coreSchoolsActive: boolean;
  catchUpCooldownYears: number;
  studentSupportCooldownYears: number;
  catchUpActiveYears: number;
  studentSupportActiveYears: number;
}

export interface WizardEvent {
  id: string;
  badge: string;
  title: string;
  summary: string;
  keyTakeaway: string;
  actionTip: string;
  accent: 'teal' | 'amber' | 'indigo' | 'coral';
}

export interface SimMetrics {
  year: number;
  stage: DemographicStage;
  stageName: string;
  pyramidShapeName: string;
  populationM: number;
  globalEquivB: number;
  peakGlobalEquivB: number;
  birthRate: number;
  deathRate: number;
  growthRatePct: number;
  fertilityRate: number;
  lifeExpectancy: number;
  youthPct: number;
  workingPct: number;
  seniorPct: number;
  youthDependencyRatio: number;  // Youth per 100 working-age
  seniorDependencyRatio: number; // Seniors per 100 working-age
  workersPerSenior: number;
  healthIndex: number;           // 0..100
  eduIndex: number;              // 0..100
  pensionIndex: number;          // 0..100
  econIndex: number;             // 0..100
  fiscalReserve: number;         // 0..100
  annualBalance: number;         // -10..+10
  schoolStrain: number;          // 0..100
  pensionStrain: number;         // 0..100
  stability: number;             // 0..100
  stage4StableYears: number;     // Progress toward 10-year stabilization milestone
  score: number;
  pensionSolvencyYears: number;  // Forecasted years of pension sustainability
  workforceReadiness: number;    // 0..100 literacy & job readiness
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    score: number;
    lives: number;
    year: number;
    stage: DemographicStage;
    fertilityRate: number;
    globalEquivB: number;
    stability: number;
    paused: boolean;
    speed: number;
    player: {
      nationId: string;
      budget: BudgetAllocation;
      coreSchoolsActive: boolean;
    };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  setBudget(budget: Partial<BudgetAllocation>): void;
  triggerAction(action: 'core_schools' | 'catch_up' | 'student_support' | 'step_decade'): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
