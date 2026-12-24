export type ChemistryId = 'lithium' | 'sodium' | 'hydro' | 'ironair' | 'sand';

export type GameScreen = 'title' | 'playing' | 'gameover';

export type GamePhase =
  | 'title'
  | 'tutorial'
  | 'conveyor'
  | 'blackout'
  | 'explainer'
  | 'lab'
  | 'glossary'
  | 'gameover';

export interface ChemistryDef {
  id: ChemistryId;
  slotIndex: number; // 0..4
  keyNumber: number; // 1..5
  name: string;
  shortName: string;
  spriteKey: string;
  spritePath: string;
  accentHex: string;
  accentNum: number;
  durationLabel: string;
  traitPill: string;
  unlockCostBp: number;
  energyDensity: number; // 0..100
  cycleCostValue: number; // 0..100 (higher = cheaper / more affordable)
  materialAbundance: number; // 0..100
  durationScore: number; // 0..100
  plainSummary: string;
  realWorldUse: string;
  keyTerm: string;
  keyTermDef: string;
}

export interface MissionDef {
  id: string;
  title: string;
  shortTag: string;
  targetChemistry: ChemistryId;
  description: string;
  durationDisplay: string;
  energyDensityNeed: number; // 0..100
  cycleCostNeed: number; // 0..100
  abundanceNeed: number; // 0..100
  durationNeed: number; // 0..100
  whyMatch: string;
  wrongHint: string;
}

export interface BlackoutScenario {
  id: string;
  title: string;
  weatherEvent: string;
  failedChemistry: ChemistryId;
  failedSummary: string;
  requiredDurationLabel: string;
  validSolutions: ChemistryId[];
  minUnlockRequired: ChemistryId;
  wrongFeedback: Partial<Record<ChemistryId, string>>;
  successFeedback: string;
  rewardBp: number;
  rewardScore: number;
}

export interface GlossaryEntry {
  id: string;
  term: string;
  plainDefinition: string;
  realWorldTip: string;
}

export interface ActivePodInfo {
  uid: number;
  mission: MissionDef;
  x: number;
  progress: number;
}

export interface SaveData {
  schemaVersion: number;
  highScore: number;
  bestShift: number;
  tutorialCompleted: boolean;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  phase: GamePhase;
  score: number;
  highScore: number;
  blueprintPoints: number;
  lives: number;
  maxLives: number;
  shiftLevel: number;
  streak: number;
  sortedCount: number;
  blackoutsFixed: number;
  activeGateIndex: number;
  unlockedChemistries: ChemistryId[];
  windCalmCountdown: number;
  player: {
    activeGate: number;
    unlockedCount: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  selectGate(index: number): void;
  triggerBlackoutNow(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
