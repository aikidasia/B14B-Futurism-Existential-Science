export type ScaleMode = 'linear' | 'log';

export type ScreenMode = 'title' | 'playing' | 'gameover';

export type ScenarioId =
  | 'lily-pond'
  | 'viral-spread'
  | 'solar-breakthrough'
  | 'compound-growth';

export type ConceptId =
  | 'doubling-time'
  | 'tipping-point'
  | 'log-scale'
  | 'compound-growth';

export type MilestoneId =
  | 'glowing-lily'
  | 'dragonfly'
  | 'lotus-bloom'
  | 'kingfisher';

export interface ScenarioConfig {
  id: ScenarioId;
  index: number;
  shortTitle: string;
  title: string;
  badge: string;
  isTutorial: boolean;
  prompt: string;
  unitSingular: string;
  unitPlural: string;
  yUnitLabel: string;
  xMin: number;
  xMax: number;
  defaultGuessX: number;
  /** Value at x = 0 for the exponential curve */
  yStart: number;
  /** Doubling period in x units */
  doublingPeriod: number;
  /** Target threshold Y value to predict */
  targetY: number;
  /** Exact true X where exponential hits targetY */
  trueTippingX: number;
  /** Maximum Y shown on the axis */
  yMax: number;
  /** Minimum positive Y shown on log scale */
  yLogMin: number;
  /** Linear comparison slope per x unit */
  linearSlope: number;
  /** Linear comparison starting value */
  linearStart: number;
  /** Linear comparison label */
  linearLabel: string;
  /** Exponential curve label */
  expLabel: string;
  /** Optional round timer in seconds (0 = untimed) */
  timeLimitSec: number;
  /** Concept card to trigger on scenario entry (if unseen) */
  introConcept?: ConceptId;
  /** Concept card to trigger after first simulation (if unseen) */
  postSimConcept?: ConceptId;
  /** Plain-language debrief explanation */
  debriefExplanation: string;
  /** Real-world takeaway callout */
  debriefTakeaway: string;
  /** Pond visual theme accent */
  theme: 'pond' | 'viral' | 'solar' | 'compound';
  /** Format Y values cleanly for axis & live readout */
  formatY: (val: number) => string;
}

export interface ConceptCard {
  id: ConceptId;
  eyebrow: string;
  title: string;
  body: string;
  analogy: string;
}

export interface EcosystemMilestone {
  id: MilestoneId;
  name: string;
  icon: string;
  requiredScore: number;
  description: string;
}

export interface SaveData {
  schemaVersion: number;
  ecosystemScore: number;
  unlockedScenarios: ScenarioId[];
  completedScenarios: ScenarioId[];
  bestAccuracy: Partial<Record<ScenarioId, number>>;
  seenConcepts: ConceptId[];
  unlockedMilestones: MilestoneId[];
}

export interface PlotRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface LayoutMetrics {
  width: number;
  height: number;
  isPortrait: boolean;
  plotPanel: PlotRect;
  plotInner: PlotRect;
  pondPanel: PlotRect;
}

export interface GameRuntimeState {
  screen: ScreenMode;
  score: number;
  lives: number;
  player: {
    predictionX: number;
    scaleMode: ScaleMode;
    scenarioId: ScenarioId;
  };
  scenarioIndex: number;
  simulating: boolean;
  simFinished: boolean;
  simCurrentX: number;
  scaleMorph: number; // 0 = linear, 1 = log
  timeRemaining: number;
  unlockedMilestones: MilestoneId[];
  unlockedScenarios: ScenarioId[];
  lastAccuracy: number;
  tutorialStep: number;
}

export interface GameHandle {
  state: GameRuntimeState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  setPrediction(x: number): void;
  toggleScale(mode?: ScaleMode): void;
  startSimulation(): void;
  selectScenario(id: ScenarioId): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
