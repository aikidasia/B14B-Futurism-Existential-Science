export type TileType =
  | 'empty'
  | 'road'
  | 'sprawl'
  | 'mixed_use'
  | 'tram_track'
  | 'tram_station'
  | 'bike_lane'
  | 'pocket_park'
  | 'civic_hub';

export type ToolId =
  | 'tram_station'
  | 'tram_track'
  | 'mixed_use'
  | 'bike_lane'
  | 'pocket_park'
  | 'demolish';

export type OverlayMode = 'off' | 'walkshed' | 'carbon';

export type ConceptId =
  | 'walkshed'
  | 'density'
  | 'shade'
  | 'bikelane'
  | 'gridlock';

export interface TileData {
  gx: number;
  gy: number;
  type: TileType;
  variant: number; // 0 or 1 for mixed_use building variety
  inWalkshed: boolean;
  nearPark: boolean;
  nearBike: boolean;
  carbonHeat: number; // 0 (clean) to 1 (high emission)
  gridlocked: boolean;
  placedAt: number;
}

export interface CityMetrics {
  carbonPerCapita: number; // tons CO2 / person / year
  livability: number; // 0 - 100
  health: number; // 0 - 100
  creativity: number; // 0 - 100
  population: number;
  walkshedPct: number; // 0 - 100
  civicPoints: number;
  incomePerCycle: number;
  tramCount: number;
  sprawlCount: number;
  roadCount: number;
  gridlockCount: number;
}

export interface GridlockEvent {
  active: boolean;
  tiles: Array<{ gx: number; gy: number }>;
  totalTiles: number;
  clearedCount: number;
  requiredClears: number;
  elapsed: number;
}

export interface TutorialStep {
  id: number;
  badge: string;
  text: string;
  targetTile?: { gx: number; gy: number };
  requiredTool?: ToolId | ToolId[];
  autoAdvanceOnNext?: boolean;
}

export interface ConceptCard {
  id: ConceptId;
  tag: string;
  title: string;
  body: string;
  realWorld: string;
}

export interface MilestoneDef {
  id: string;
  title: string;
  reward: number;
  description: string;
}

export interface ActionResult {
  ok: boolean;
  reason?: string;
  cost: number;
  carbonDelta: number;
  livabilityDelta: number;
  popDelta: number;
  clearedGridlock: boolean;
  newConcept?: ConceptId;
  newMilestones: MilestoneDef[];
  victoryTriggered: boolean;
}

export interface GameHandle {
  state: {
    screen: 'title' | 'playing' | 'gameover';
    score: number;
    lives: number;
    carbonPerCapita: number;
    livability: number;
    walkshedPct: number;
    population: number;
    civicPoints: number;
    tutorialStep: number;
    gridlockActive: boolean;
    selectedTool: ToolId;
    overlayMode: OverlayMode;
    victoryAchieved: boolean;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  placeTile(gx: number, gy: number, tool?: ToolId): ActionResult;
  startGame(): void;
  restartGame(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
