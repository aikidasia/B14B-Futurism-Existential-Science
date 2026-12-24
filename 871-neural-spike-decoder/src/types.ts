export type ScreenMode = 'title' | 'playing' | 'mission_complete' | 'gameover';

export type StageType = 'prosthetic' | 'typing' | 'combined';

export type ConceptId =
  | 'signal_filter'
  | 'directional_reach'
  | 'muscle_drift'
  | 'biocompatibility'
  | 'neural_privacy'
  | 'thought_typing';

export interface ConceptCard {
  id: ConceptId;
  tag: string;
  title: string;
  body: string;
  realWorld: string;
  glossarySummary: string;
}

export interface TargetItemConfig {
  id: string;
  label: string;
  spriteKey: 'target_cup' | 'target_button' | 'target_cube';
  /** Normalized position in the right arena [0..1] */
  nx: number;
  ny: number;
}

export interface MissionConfig {
  index: number;
  tag: string;
  title: string;
  objectiveText: string;
  stageType: StageType;
  targetLowHz: number;
  targetHighHz: number;
  bandToleranceHz: number;
  enableDrift: boolean;
  driftStrength: number;
  enableUnstableNodes: boolean;
  unstableIntervalSec: number;
  enablePrivacy: boolean;
  privacyIntervalSec: number;
  dynamicBandShift: boolean;
  targets: TargetItemConfig[];
  typingPhrases: string[];
  introConcepts: ConceptId[];
  completionText: string;
}

export interface ElectrodeNode {
  id: number;
  row: number;
  col: number;
  /** 0 = healthy, 0..1 = escalating instability */
  instability: number;
  unstable: boolean;
  pulsePhase: number;
}

export interface PrivacyToken {
  id: number;
  symbolIndex: number; // 0..3 => ▲ ◆ ● ■
  /** 1.0 = right edge, 0.0 = left edge; lock zone is around 0.16 */
  x: number;
  resolved: boolean;
}

export interface ProstheticState {
  /** Normalized position [0..1] inside right arena */
  nx: number;
  ny: number;
  vx: number;
  vy: number;
  grasping: boolean;
  graspProgress: number; // 0..1
  targetIndex: number;
  completedTargets: number;
}

export interface TypingState {
  phraseIndex: number;
  currentPhrase: string;
  typedCount: number;
  /** 0..1 lock progress for the next character */
  letterLockProgress: number;
  /** Highlighted directional sector 0..3 (Up, Right, Down, Left) */
  desiredDir: number;
  cursorAngle: number;
  completedPhrases: number;
}

export interface GameStateSnapshot {
  screen: ScreenMode;
  score: number;
  lives: number;
  missionIndex: number;
  missionTitle: string;
  clarity: number;
  privacy: number;
  interference: number;
  recalibrating: boolean;
  pausedByModal: boolean;
  lowCutHz: number;
  highCutHz: number;
  targetLowHz: number;
  targetHighHz: number;
  player: {
    x: number;
    y: number;
    grasping: boolean;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startMission(index: number): void;
  dismissConcept(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
