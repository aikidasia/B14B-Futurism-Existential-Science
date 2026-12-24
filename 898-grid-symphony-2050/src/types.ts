export type RegionId = 'ocean' | 'south' | 'coast' | 'heartland' | 'north';

export type TerrainType = 'ocean' | 'land' | 'river' | 'mountain' | 'pass';

export type NodeType =
  | 'none'
  | 'city'
  | 'solar'
  | 'wind'
  | 'nuclear'
  | 'battery';

export type WireType = 'none' | 'ac' | 'hvdc';

export type ToolId =
  | 'ac'
  | 'hvdc'
  | 'solar'
  | 'wind'
  | 'nuclear'
  | 'battery'
  | 'demolish';

export type SeasonId = 'spring' | 'summer' | 'autumn' | 'winter';

export type WeatherId = 'sunny' | 'breezy' | 'cloudy' | 'windy' | 'storm' | 'calm_cold';

export type GameScreen = 'title' | 'playing' | 'stage_clear' | 'victory' | 'gameover';

export interface GridCell {
  col: number;
  row: number;
  region: RegionId;
  terrain: TerrainType;
  node: NodeType;
  wire: WireType;
  locked: boolean; // pre-placed cities or starter plants cannot be demolished
  cityName?: string;
  baseDemandMW?: number;
  // Runtime telemetry per cell
  currentOutputMW: number;
  currentDemandMW: number;
  suppliedMW: number;
  fossilBackupMW: number;
  batteryChargeMWh: number;
  batteryCapacityMWh: number;
  batteryFlowMW: number; // + charging, - discharging
  powered: boolean;
  componentId: number;
}

export interface WeatherSlot {
  season: SeasonId;
  weather: WeatherId;
  label: string;
  solarMult: number;
  windMult: number;
  demandMult: number;
  durationHours: number;
}

export interface LevelTargets {
  minLightsOnPct: number;
  maxCarbonG: number;
  maxBillUsd: number;
}

export interface LevelConfig {
  id: number;
  title: string;
  subtitle: string;
  budgetM: number;
  cols: number;
  rows: number;
  unlockedTools: ToolId[];
  unlockedOpsTools: {
    forecast: boolean;
    reserve: boolean;
    hvdcBalance: boolean;
  };
  targets: LevelTargets;
  schedule: WeatherSlot[];
  introConceptIds: string[];
  tutorialEnabled?: boolean;
  hintPath?: Array<[number, number]>;
  // ASCII-like blueprint or explicit layout builder
  buildGrid: () => GridCell[][];
}

export interface ConceptEntry {
  id: string;
  title: string;
  badge: string;
  color: string;
  simpleDef: string;
  analogy: string;
  whyItMatters: string;
}

export interface TutorialStep {
  id: string;
  title: string;
  instruction: string;
  touchInstruction: string;
  highlightTool?: ToolId;
  highlightCells?: Array<[number, number]>;
  highlightRunButton?: boolean;
}

export interface ToolSpec {
  id: ToolId;
  name: string;
  shortName: string;
  costM: number;
  hotkey: string;
  color: string;
  summary: string;
  outputMW?: number;
  capacityMWh?: number;
}

export interface FlowEdge {
  c1: number;
  r1: number;
  c2: number;
  r2: number;
  wire: WireType;
  intensity: number; // 0..1
  color: string;
  direction: 1 | -1; // 1 means from (c1,r1) -> (c2,r2)
}

export interface SimMetrics {
  lightsOnPct: number;        // rolling/mission average 0..100
  instantLightsOnPct: number; // current hour 0..100
  carbonIntensity: number;    // gCO2/kWh
  householdBill: number;      // $/month
  totalCleanMW: number;
  totalSolarMW: number;
  totalWindMW: number;
  totalNuclearMW: number;
  totalBatteryFlowMW: number; // + charging, - discharging
  totalBatteryPct: number;    // 0..100
  totalDemandMW: number;
  totalFossilMW: number;
  curtailedMW: number;
  connectedCities: number;
  totalCities: number;
}

export interface SaveData {
  schemaVersion: number;
  unlockedStage: number;
  bestScore: number;
  stageStars: Record<number, number>;
  seenConcepts: string[];
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    score: number;
    lives: number;
    stage: number;
    season: SeasonId;
    weather: WeatherId;
    simRunning: boolean;
    budgetM: number;
    lightsOnPct: number;
    carbonIntensity: number;
    householdBill: number;
    tutorialStep: number;
    player: { x: number; y: number; tool: ToolId };
    [key: string]: unknown;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startStage(stageIndex: number): void;
  toggleSim(running?: boolean): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
