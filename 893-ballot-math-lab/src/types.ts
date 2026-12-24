export type CandidateId = 'A' | 'B' | 'C' | 'D';

export type AlgorithmId = 'fptp' | 'rcv' | 'approval' | 'assembly';

export type ScreenState = 'title' | 'playing' | 'gameover';

export interface CandidateSpec {
  id: CandidateId;
  shortName: string;
  name: string;
  tagline: string;
  roleLabel: string;
  archetype: 'divisive' | 'consensus' | 'niche' | 'spoiler';
  color: string;
  softColor: string;
  darkColor: string;
  icon: string;
}

export interface ScenarioSpec {
  id: string;
  title: string;
  townName: string;
  budgetOrContext: string;
  summary: string;
  candidates: [CandidateSpec, CandidateSpec, CandidateSpec, CandidateSpec];
  defaultSpoilerSplit: number; // 0..100
  defaultPolarization: number; // 0..100
}

export interface Voter {
  id: number;
  cluster: 'extreme' | 'consensus' | 'quiet' | 'family';
  /** Normalized 0..1 coordinates in the electorate display field */
  homeX: number;
  homeY: number;
  /** Utility score 0..100 for each candidate */
  utilities: Record<CandidateId, number>;
  /** Strict preference ranking from 1st choice to 4th choice */
  ranking: [CandidateId, CandidateId, CandidateId, CandidateId];
  /** Candidates this voter approves (utility >= 55) */
  approvals: CandidateId[];
}

export interface ElectorateParams {
  spoilerSplit: number; // 0..100
  polarization: number; // 0..100
  seed: number;
}

export interface BallotTransfer {
  voterId: number;
  from: CandidateId;
  to: CandidateId;
}

export interface RcvRound {
  roundNumber: number;
  counts: Record<CandidateId, number>;
  activeCandidates: CandidateId[];
  eliminated: CandidateId | null;
  transfers: BallotTransfer[];
  leader: CandidateId;
  majorityReached: boolean;
}

export interface AssemblyPhase {
  phaseNumber: number;
  title: string;
  description: string;
  memberChoices: Record<number, CandidateId>; // voterId -> candidate
  counts: Record<CandidateId, number>;
}

export interface AlgorithmResult {
  algorithm: AlgorithmId;
  winnerId: CandidateId;
  /** Counts shown on the final bars (votes, approvals, or assembly seats) */
  finalCounts: Record<CandidateId, number>;
  /** Max denominator for percentage display (100 for voters, 15 for assembly) */
  maxCount: number;
  /** Primary metric shown on winner card (e.g. % of ballots / approvals / assembly) */
  winningMetricPct: number;
  /** % of all 100 voters who rank winner 1st or 2nd OR approve them */
  broadSupportPct: number;
  /** % of all 100 voters who rank winner 1st */
  firstChoicePct: number;
  /** 0..100 lower is better: average regret across all 100 voters */
  voterRegret: number;
  /** 0..100 lower is better: % of voters strongly unhappy with winner */
  polarizationScore: number;
  /** 0..100 higher is better: how broadly acceptable the winner is */
  consensusScore: number;
  /** Plain-language 1-sentence takeaway */
  takeaway: string;
  /** Extra details for RCV */
  rcvRounds?: RcvRound[];
  /** Extra details for Citizen Assembly */
  assemblyMemberIds?: number[];
  assemblyPhases?: AssemblyPhase[];
}

export interface ConceptEntry {
  id: string;
  title: string;
  badge: string;
  plainDefinition: string;
  realWorldExample: string;
  takeawayTip: string;
}

export interface TutorialStep {
  id: number;
  title: string;
  instruction: string;
  targetHint: string;
}

export interface SavedLabState {
  schemaVersion: number;
  score: number;
  completedScenarios: string[];
  seenConcepts: string[];
  tutorialCompleted: boolean;
  scenarioId: string;
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    score: number;
    lives: number;
    player: {
      scenarioId: string;
      algorithm: AlgorithmId;
      algorithmsRun: AlgorithmId[];
      tutorialStep: number;
    };
    activePopup: string | null;
    compareOpen: boolean;
    lastWinner: CandidateId | null;
    voterRegret: number;
    consensusScore: number;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startLab(): void;
  selectAlgorithm(algo: AlgorithmId): void;
  runCurrentAlgorithm(): void;
  openCompare(): void;
  closeModals(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
