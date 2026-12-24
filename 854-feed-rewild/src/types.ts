export type LandType =
  | 'cattle'
  | 'cattle_seaweed'
  | 'legume'
  | 'aquaculture'
  | 'vertical'
  | 'forest';

export type ToolId =
  | 'legume'
  | 'aquaculture'
  | 'vertical'
  | 'cattle'
  | 'seaweed_upgrade'
  | 'forest';

export interface TileData {
  id: number;
  col: number;
  row: number;
  type: LandType;
  age: number;
}

export interface LandConfig {
  type: LandType;
  label: string;
  shortLabel: string;
  spriteKey: string;
  spritePath: string;
  color: string;
  protein: number;
  /** Relative land footprint per 100g protein (0..100 scale, beef = 100) */
  landFootprint: number;
  /** Relative water footprint per 100g protein (0..100 scale) */
  waterFootprint: number;
  /** Relative greenhouse gas emissions per plot (negative = carbon sink) */
  emissions: number;
  /** Display CO2e per 100g protein bar (0..100) */
  co2Bar: number;
  cost: number;
  description: string;
  realWorldStat: string;
}

export interface MarketShift {
  id: string;
  title: string;
  description: string;
  affectedType: LandType;
  proteinMultiplier: number;
  costMultiplier: number;
  remainingSec: number;
  durationSec: number;
}

export interface RewildMilestone {
  id: string;
  thresholdPct: number;
  title: string;
  bonusText: string;
  unlocked: boolean;
}

export interface ConceptExplanation {
  id: string;
  badge: string;
  title: string;
  body: string;
  science: string;
  termName: string;
  termDef: string;
}

export interface TutorialStep {
  id: string;
  title: string;
  body: string;
  hint: string;
  requiredAction?: 'place_legume' | 'apply_seaweed' | 'rewild_forest';
}

export interface SimSnapshot {
  screen: 'title' | 'playing' | 'gameover';
  paused: boolean;
  elapsedSec: number;
  year: number;
  populationB: number;
  targetPopulationB: number;
  proteinSupply: number;
  proteinDemand: number;
  proteinRatio: number;
  famineActive: boolean;
  ecoCredits: number;
  sustainabilityScore: number;
  carbonReductionPct: number;
  forestPct: number;
  forestCount: number;
  totalPlots: number;
  counts: Record<LandType, number>;
  activeShift: MarketShift | null;
  milestones: RewildMilestone[];
  selectedTool: ToolId;
  tutorialStep: number;
  tutorialCompleted: boolean;
  victoryShown: boolean;
}

export interface GameHandle {
  state: {
    screen: 'title' | 'playing' | 'gameover';
    score: number;
    populationB: number;
    proteinRatio: number;
    forestPct: number;
    ecoCredits: number;
    famineActive: boolean;
    activeShift: string | null;
    tutorialStep: number;
    selectedTool: ToolId;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  selectTool(tool: ToolId): void;
  applyToolAt(col: number, row: number): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
