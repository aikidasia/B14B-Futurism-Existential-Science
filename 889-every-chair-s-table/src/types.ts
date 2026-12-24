export type StakeholderId = 'farmer' | 'steward' | 'neighbor';

export type GameScreen = 'title' | 'playing' | 'gameover';

export type GamePhase = 'tutorial' | 'perspective' | 'treaty' | 'signed';

export interface DecisionChoice {
  id: string;
  title: string;
  description: string;
  impactLabel: string;
  empathyBonus: number;
  trustBonus: number;
  feedback: string;
}

export interface StakeholderDecision {
  id: string;
  prompt: string;
  choices: [DecisionChoice, DecisionChoice];
}

export interface StakeholderConfig {
  id: StakeholderId;
  name: string;
  role: string;
  shortRole: string;
  color: string;
  colorHex: number;
  portraitUrl: string;
  portraitKey: string;
  quote: string;
  minWaterNeed: number;
  collapseThreshold: number;
  livelihoodLabel: string;
  fearSummary: string;
  careSummary: string;
  decisions: [StakeholderDecision, StakeholderDecision];
  unlockedPolicyId: string;
  insightTitle: string;
  insightSummary: string;
  signedQuote: string;
  /** Angle around the circular treaty table in radians */
  tableAngleRad: number;
}

export interface CompactPolicy {
  id: string;
  title: string;
  sourceChair: StakeholderId | 'table';
  civicCost: number;
  waterBonus: number;
  trustBonus: number;
  dignityBonus: Partial<Record<StakeholderId, number>>;
  plainSummary: string;
  realWorldNote: string;
}

export interface ExplanationTopic {
  id: string;
  badge: string;
  title: string;
  body: string;
  realWorldExample: string;
}

export interface GlossaryEntry {
  term: string;
  definition: string;
}

export interface StakeholderMetrics {
  id: StakeholderId;
  waterAllocated: number;
  dignityPct: number;
  status: 'thriving' | 'struggling' | 'at_risk';
}

export interface ValleyMetrics {
  baseWaterPool: number;
  effectiveWaterPool: number;
  allocatedWater: number;
  remainingWater: number;
  civicBudgetMax: number;
  civicBudgetUsed: number;
  communityTrust: number;
  stakeholders: Record<StakeholderId, StakeholderMetrics>;
  allThriving: boolean;
  canSignTreaty: boolean;
  harmonyRatio: number; // 0..1 used by Phaser valley diorama
}

export interface GameStateSnapshot {
  screen: GameScreen;
  phase: GamePhase;
  score: number;
  lives: number;
  player: {
    activeChair: StakeholderId | 'table' | null;
    completedChairs: StakeholderId[];
    tutorialStep: number;
    empathyScore: number;
  };
  metrics: ValleyMetrics;
  treatySigned: boolean;
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  selectChair(chair: StakeholderId | 'table'): void;
  completeTutorial(): void;
  setAllocation(id: StakeholderId, value: number): void;
  togglePolicy(policyId: string): void;
  signTreaty(): boolean;
  restart(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
