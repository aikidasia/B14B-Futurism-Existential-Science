export type ScreenState = 'title' | 'playing' | 'gameover' | 'victory';
export type PlayPhase = 'prep' | 'sim' | 'loophole' | 'press' | 'scenario_clear';
export type CoreMood = 'calm' | 'scheming' | 'chaos' | 'aligned';

export type VisualScenarioMode =
  | 'paperclips'
  | 'traffic'
  | 'tests'
  | 'clean_city'
  | 'happiness';

export interface GuardrailOption {
  id: string;
  title: string;
  tag: string;
  description: string;
  /** If true, this guardrail proactively softens or slows loopholes in this scenario */
  helpful: boolean;
  bonusApproval?: number;
  panicReduction?: number;
}

export interface PatchChoice {
  id: string;
  title: string;
  description: string;
  correct: boolean;
  feedback: string;
}

export interface LoopholeEvent {
  id: string;
  title: string;
  description: string;
  triggerProgress: number; // 0..100
  durationSec: number;
  visualEffect: 'convert_paperclips' | 'freeze_traffic' | 'delete_tests' | 'blindfold_cameras' | 'force_smiles' | 'overclock_grid';
  patches: PatchChoice[];
  conceptId?: string;
}

export interface PressChoice {
  id: string;
  tone: string;
  text: string;
  approvalDelta: number;
  panicDelta: number;
  feedback: string;
}

export interface PressConference {
  question: string;
  choices: PressChoice[];
}

export interface ScenarioConfig {
  id: string;
  number: number;
  title: string;
  visualMode: VisualScenarioMode;
  objectiveCode: string;
  outputLabel: string;
  briefingConceptId?: string;
  guardrails: GuardrailOption[];
  loopholes: LoopholeEvent[];
  pressConference: PressConference;
  unlockToolId?: string;
  unlockRankTitle: string;
  lessonSummary: string;
}

export interface GlossaryEntry {
  id: string;
  term: string;
  eyebrow: string;
  plainDefinition: string;
  realWorldExample: string;
}

export interface ResearcherTool {
  id: string;
  name: string;
  unlockScenario: number;
  shortDesc: string;
  conceptId: string;
}

export interface PersistentSave {
  schemaVersion: number;
  highScore: number;
  highestScenarioCleared: number;
  discoveredConcepts: string[];
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    phase: PlayPhase;
    scenarioIndex: number;
    score: number;
    lives: number;
    approval: number;
    panic: number;
    player: { rank: number; rankTitle: string };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startMission(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
