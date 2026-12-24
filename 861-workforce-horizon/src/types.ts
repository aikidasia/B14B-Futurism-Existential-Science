export type ScreenMode = 'title' | 'playing' | 'gameover';

export type SectorId = 'clerical' | 'creative' | 'care' | 'craft' | 'tech';

export interface SectorHistoryPoint {
  share: number;
  stability: number;
}

export interface SectorState {
  id: SectorId;
  name: string;
  shortName: string;
  iconPath: string;
  color: string;
  glowColor: string;
  description: string;
  realWorldExamples: string;
  /** Percentage of total national workforce (all sectors sum to 100) */
  workforceShare: number;
  /** 0..100 how rapidly AI is currently automating tasks in this sector */
  automationPressure: number;
  /** 0..100 job security & wage stability in this sector */
  stability: number;
  /** -1..+1 visual pulse feedback: >0 glows green & ripples upward; <0 pulses amber/red */
  pulseEnergy: number;
  /** Rolling history for the flowing ribbon river visualization */
  history: SectorHistoryPoint[];
}

export interface PolicySettings {
  /** 0..100 Productivity Dividend Redistribution */
  dividendTax: number;
  /** 0..100 Reskilling Academies Funding */
  reskillingFunding: number;
  /** 0..100 Universal Skill Credits (Portable Benefits) */
  skillCredits: number;
  /** 0..100 Human-Care & Craft Job Growth Incentives */
  careCraftIncentives: number;
}

export interface CertificationMilestone {
  id: string;
  tier: number;
  title: string;
  requiredPoints: number;
  unlocked: boolean;
  bonusSummary: string;
  explanation: string;
}

export interface DisruptionEvent {
  id: string;
  quarterTriggered: number;
  title: string;
  sectorId: SectorId;
  severity: number;
  remainingQuarters: number;
  totalQuarters: number;
  description: string;
  plainTip: string;
  grantMitigated: boolean;
}

export interface GlossaryEntry {
  id: string;
  term: string;
  definition: string;
  realWorldExample: string;
}

export interface ConceptDialog {
  id: string;
  kicker: string;
  title: string;
  body: string;
  callout: string;
}

export interface TutorialStep {
  id: string;
  kicker: string;
  title: string;
  body: string;
  callout: string;
  spotlightSelector?: string;
}

export interface SimulationState {
  screen: ScreenMode;
  quarter: number;
  maxQuarters: number;
  quarterProgress: number;
  elapsedSeconds: number;
  paused: boolean;
  speed: 1 | 2;
  /** Core National Metrics */
  livingStandards: number;
  livingStandardsDelta: number;
  productivityDividend: number;
  netBudgetPerQuarter: number;
  workforceReadiness: number;
  inequalityIndex: number;
  certificationPoints: number;
  /** Entities & Policies */
  sectors: SectorState[];
  policies: PolicySettings;
  milestones: CertificationMilestone[];
  activeEvent: DisruptionEvent | null;
  eventsHandled: number;
  grantsUsed: number;
  emergencyGrantCooldown: number;
  emergencyGrantCost: number;
  /** UI & Educational State */
  tutorialStep: number; // -1 = finished/skipped, 0..N-1 = active step
  activeConcept: ConceptDialog | null;
  seenConcepts: string[];
  selectedSectorId: SectorId | null;
  glossaryOpen: boolean;
  /** Scoring & End-of-Term */
  score: number;
  highScore: number;
  outcomeGrade: 'S' | 'A' | 'B' | 'C' | 'D';
  outcomeHeadline: string;
  outcomeSummary: string;
  outcomeTip: string;
  /** Visual trigger counters */
  lastGrantTime: number;
  lastMilestoneTime: number;
}

export interface GameHandle {
  state: {
    screen: ScreenMode;
    score: number;
    lives: number;
    player: {
      quarter: number;
      livingStandards: number;
      productivityDividend: number;
      workforceReadiness: number;
      inequalityIndex: number;
      paused: boolean;
    };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  start(skipTutorial?: boolean): void;
  restart(): void;
  setPolicy(key: keyof PolicySettings, value: number): void;
  triggerEmergencyGrant(): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
