export type GateType = 'H' | 'Z' | 'S' | 'X' | 'CNOT';

export interface PlacedGate {
  id: string;
  type: GateType;
  col: number;
  qubit: number; // Primary qubit (or control qubit for CNOT)
  targetQubit?: number; // Target qubit for CNOT
}

export interface Complex {
  re: number;
  im: number;
}

export interface BasisStateResult {
  index: number;
  label: string; // e.g. "|00⟩"
  amplitude: Complex;
  pureProb: number; // 0..1 without thermal decoherence
  prob: number; // 0..1 after thermal decoherence
  phaseRad: number; // -PI..PI
  targetProb: number; // 0..1 expected target
}

export interface SimulationResult {
  numQubits: number;
  states: BasisStateResult[];
  fidelity: number; // 0..1 match against target distribution
  pureFidelity: number; // 0..1 match without thermal noise
  decoherence: number; // 0..1 thermal noise factor
  isAligned: boolean;
}

export interface GlossaryEntry {
  id: string;
  term: string;
  badge: string;
  shortTag: string;
  summary: string;
  analogy: string;
  realWorld: string;
}

export interface HintStep {
  type: GateType;
  col: number;
  qubit: number;
  targetQubit?: number;
  text: string;
}

export interface TutorialStep {
  id: string;
  title: string;
  body: string;
  highlightGate?: GateType;
  highlightSlot?: { qubit: number; col: number };
  requireCondition?: 'select_h' | 'place_h_q0_c0';
}

export interface LevelConfig {
  id: number;
  code: string;
  title: string;
  subtitle: string;
  realWorldContext: string;
  numQubits: number;
  numCols: number;
  availableGates: GateType[];
  targetProbs: Record<string, number>; // e.g. { "00": 0.5, "10": 0.5 }
  thermalDriftPerSec: number; // mK per second
  heatPerGate: number; // mK spike per placed gate
  cryoEnabled: boolean;
  introConceptIds: string[]; // Glossary concepts auto-shown on level entry
  solutionHints: HintStep[];
  tutorialSteps?: TutorialStep[];
  victoryMessage: string;
}

export interface SaveProgress {
  schemaVersion: number;
  unlockedLevel: number;
  completedLevels: number[];
  bestScores: Record<number, number>;
  seenConcepts: string[];
  totalScore: number;
}

export type GameScreen = 'title' | 'playing' | 'victory' | 'gameover';

export interface GameHandle {
  state: {
    screen: GameScreen;
    score: number;
    lives: number;
    levelIndex: number;
    levelTitle: string;
    temperatureMk: number;
    fidelity: number;
    gatesPlaced: number;
    selectedGate: GateType;
    modalOpen: boolean;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  loadLevel(index: number): void;
  triggerCryoPulse(): void;
  applyHint(): void;
  dismissModal(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
