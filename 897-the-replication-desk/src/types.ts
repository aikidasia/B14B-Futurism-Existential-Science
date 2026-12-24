export type ScreenState = 'title' | 'playing' | 'day_complete' | 'gameover';

export type VerdictId =
  | 'gold_seal'
  | 'reject_phacking'
  | 'reject_filedrawer'
  | 'reject_underpowered'
  | 'request_replication'
  | 'request_prereg';

export type PressureEventType = 'none' | 'funding_panic' | 'viral_hype';

export type ConceptId =
  | 'sample_size'
  | 'p_hacking'
  | 'file_drawer'
  | 'prereg_replication'
  | 'funding_panic'
  | 'viral_hype'
  | 'scanner_upgrade'
  | 'consultant_upgrade';

export interface VariableTestCell {
  label: string;
  pValue: number;
  significant: boolean;
}

export interface PaperSubmission {
  id: string;
  headline: string;
  authors: string;
  section: string;
  summary: string;
  sampleSize: number;
  statisticalPower: number; // 0..100
  pValue: number;
  preRegistered: boolean;
  variablesTested: number;
  variableCells: VariableTestCell[];
  hiddenNegativeTrials: number; // >0 means File Drawer Bias
  replicatedLabs: number; // 0 = single lab, >=1 = independently replicated
  correctVerdict: VerdictId;
  explanation: string;
  consultantHint: string;
  introConcept?: ConceptId;
  tutorialGuide?: {
    focusBox: 'sample' | 'variables' | 'drawer' | 'replication';
    prompt: string;
  };
}

export interface UpgradeState {
  scannerLevel: number; // 0 = locked, 1 = flags sample/vars, 2 = flags sample/vars/drawer/prereg
  consultantMax: number; // max uses per day
  consultantCharges: number; // remaining uses today
}

export interface SavedProgress {
  schemaVersion: number;
  highScore: number;
  bestStreak: number;
  highestDay: number;
  seenConcepts: ConceptId[];
}

export interface GameStateSnapshot {
  screen: ScreenState;
  day: number;
  score: number;
  credibility: number;
  integrity: number;
  maxIntegrity: number;
  streak: number;
  bestStreak: number;
  paperIndex: number;
  papersInDay: number;
  currentPaperId: string | null;
  currentPower: number;
  pressureEvent: PressureEventType;
  timerRemaining: number;
  timerMax: number;
  upgrades: UpgradeState;
  tutorialActive: boolean;
  muted: boolean;
  paused: boolean;
  player: {
    auditedCount: number;
    correctCount: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  start(skipTutorial?: boolean): void;
  submitVerdict(verdict: VerdictId): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
