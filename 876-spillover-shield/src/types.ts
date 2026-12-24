export type TileKind =
  | 'empty'
  | 'wildlife_habitat'
  | 'forest_buffer'
  | 'factory_farm'
  | 'clean_farm'
  | 'clinic'
  | 'sustainable_farm'
  | 'town';

export type ToolId =
  | 'forest_buffer'
  | 'clean_upgrade'
  | 'clinic'
  | 'sustainable_farm'
  | 'inspect'
  | 'clear';

export type ConceptId =
  | 'zoonosis'
  | 'corridor'
  | 'antibiotics'
  | 'one_health'
  | 'sustainable_farm';

export type MilestoneId =
  | 'first_shield'
  | 'stewardship'
  | 'living_corridor'
  | 'spillover_shield';

export interface ToolDef {
  id: ToolId;
  name: string;
  shortName: string;
  cost: number;
  hotkey: string;
  iconPath?: string;
  badgeText?: string;
  description: string;
}

export interface TileCell {
  col: number;
  row: number;
  kind: TileKind;
  playerPlaced: boolean;
  /** True when a factory farm is adjacent to wildlife (high spillover hotspot). */
  isHotspot: boolean;
  /** True when part of a connected wildlife migration corridor. */
  inCorridor: boolean;
  /** True when protected by a nearby clinic surveillance zone. */
  monitored: boolean;
}

export interface RegionalMetrics {
  spilloverRisk: number;      // 0..100 (goal <= 10)
  foodSupply: number;         // 0..100 (goal >= 75)
  wildlifeHealth: number;     // 0..100 (goal >= 75)
  budget: number;             // regional grant dollars
  incomePerTick: number;      // passive income every 4s
  corridorConnected: boolean; // NW and NE wildlife habitats linked
  cleanFarmCount: number;
  factoryFarmCount: number;
  forestBufferCount: number;
  clinicCount: number;
  sustainableFarmCount: number;
  hotspotCount: number;
  score: number;
}

export interface ConceptCard {
  id: ConceptId;
  tag: string;
  title: string;
  plainExplanation: string;
  realWorldLink: string;
}

export interface MilestoneDef {
  id: MilestoneId;
  title: string;
  shortLabel: string;
  reward: number;
  description: string;
}

export interface TutorialStep {
  index: number;
  tag: string;
  text: string;
  requiresClickNext: boolean;
  targetCol?: number;
  targetRow?: number;
  recommendedTool?: ToolId;
}

export interface ActionResult {
  ok: boolean;
  reason?: string;
  tile?: TileCell;
  riskDelta?: number;
  foodDelta?: number;
  wildlifeDelta?: number;
  costSpent?: number;
  refunded?: number;
  newConcept?: ConceptId;
  newMilestones?: MilestoneId[];
  wonNow?: boolean;
}

export interface SavedState {
  schemaVersion: number;
  bestScore: number;
  bestRisk: number;
  completedRuns: number;
  muted: boolean;
}

export type GameScreen = 'title' | 'playing' | 'gameover';

export interface GameHandle {
  state: {
    screen: GameScreen;
    score: number;
    lives: number;
    player: { x: number; y: number };
    spilloverRisk: number;
    foodSupply: number;
    wildlifeHealth: number;
    budget: number;
    corridorConnected: boolean;
    selectedTool: ToolId;
    tutorialStep: number;
    won: boolean;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  selectTool(tool: ToolId): void;
  applyAt(col: number, row: number): ActionResult;
  startNewGame(skipTutorial?: boolean): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
