export type TileCategory = 'architecture' | 'pictogram' | 'oral';

export type TileId =
  | 'thorns'
  | 'monolith'
  | 'chasm'
  | 'rubble'
  | 'suffering'
  | 'skull'
  | 'trefoil'
  | 'rays'
  | 'hand'
  | 'story_stone'
  | 'chant_beacon'
  | 'boundary';

export type ToolSelection = TileId | 'erase';

export type ScreenMode = 'title' | 'playing' | 'simulating' | 'gameover';

export interface TileDef {
  id: TileId;
  name: string;
  shortName: string;
  category: TileCategory;
  cost: number;
  dread: number;
  allure: number; // Can be negative (reduces curiosity)
  oral: number;
  durability: number; // 0-100: resistance to 10,000-year erosion
  culturalSurvival: number; // 0-100: how well meaning survives language loss
  driftToAllure?: number; // Extra allure gained when meaning is lost (e.g. Trefoil)
  blocksPath?: boolean;
  shieldsAdjacent?: boolean;
  perimeterBonus?: boolean;
  description: string;
  realWorldNote: string;
  conceptTrigger?: ConceptId;
}

export interface PlacedTile {
  id: TileId;
  col: number;
  row: number;
  integrity: number; // 1.0 down to 0.0 during simulation
  drifted: boolean; // True if symbol lost its original meaning
  placedAt: number; // Timestamp for subtle pop-in animation
}

export interface ScenarioDef {
  id: number;
  name: string;
  subtitle: string;
  gridSize: number; // Odd number (7 or 9) so center is exact
  budget: number;
  erosionMultiplier: number; // 1.0 normal, 1.45 harsh desert wind
  curiosityMultiplier: number; // 1.0 normal, 1.35 treasure-hunter heavy
  introNote: string;
}

export interface EraDef {
  index: number;
  year: number;
  label: string;
  visitorName: string;
  visitorCount: number;
  baseCuriosity: number;
  erosionStep: number;
  languageLoss: number; // 0.0 (modern) -> 1.0 (total language loss)
  summary: string;
}

export type ConceptId =
  | 'semiotics_intro'
  | 'landscape_thorns'
  | 'cultural_drift'
  | 'pharaoh_trap'
  | 'oral_tradition';

export interface ConceptDef {
  id: ConceptId;
  tag: string;
  title: string;
  body: string;
  realWorld: string;
}

export interface TutorialStep {
  stepIndex: number;
  title: string;
  instruction: string;
  highlightTool?: ToolSelection;
  highlightCategory?: TileCategory;
  highlightSimulate?: boolean;
}

export interface VisitorAgent {
  id: number;
  x: number; // Grid float col
  y: number; // Grid float row
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  state: 'approaching' | 'evaluating' | 'fleeing' | 'digging';
  timer: number;
  badge: string;
  eraIndex: number;
  hasDamaged: boolean;
}

export interface EraLogEntry {
  eraYear: number;
  eraLabel: string;
  visitorName: string;
  breached: boolean;
  text: string;
}

export interface SiteMetrics {
  dread: number; // 0-100
  allure: number; // 0-100
  oral: number; // 0-100
  clarity: number; // 0-100
  shieldedCount: number;
  ringBonus: boolean;
  pharaohPenalty: boolean;
  driftedTrefoils: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  color: string;
}

export interface SaveData {
  schemaVersion: number;
  highScore: number;
  unlockedSites: number[];
  seenConcepts: ConceptId[];
  tutorialDone: boolean;
}

export interface GameStateSnapshot {
  screen: ScreenMode;
  score: number;
  lives: number;
  siteId: number;
  budgetRemaining: number;
  dread: number;
  allure: number;
  oral: number;
  vaultIntegrity: number;
  currentEraIndex: number;
  currentYear: number;
  tileCount: number;
  tutorialStep: number;
  player: {
    selectedTool: ToolSelection;
    placedCount: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startMission(): void;
  placeTileAt(col: number, row: number, tool?: ToolSelection): boolean;
  runSimulation(): void;
  resetGrid(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
