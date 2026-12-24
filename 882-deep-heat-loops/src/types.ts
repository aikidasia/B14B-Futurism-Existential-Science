export type ToolMode = 'scan' | 'drill' | 'valve';

export type GameScreen = 'title' | 'playing' | 'victory';

export type ConceptId =
  | 'thermal_gradient'
  | 'closed_loop'
  | 'pressure_spike'
  | 'fault_line'
  | 'drill_alloys'
  | 'regional_interconnect';

export interface ConceptCard {
  id: ConceptId;
  kicker: string;
  title: string;
  body: string;
  realWorld: string;
}

export interface GlossaryEntry {
  term: string;
  definition: string;
}

export interface UpgradeDef {
  id: string;
  name: string;
  cost: number;
  maxDepthKm?: number;
  description: string;
  requires?: string;
}

export interface MilestoneDef {
  level: number;
  title: string;
  targetMw: number;
  requiresInterconnect?: boolean;
  rewardCredits: number;
  description: string;
}

export interface Hotspot {
  x: number;
  depthKm: number;
  radiusX: number;
  radiusKm: number;
  bonusC: number;
}

export interface FaultLine {
  id: string;
  siteIndex: number;
  xTop: number;
  xBottom: number;
  depthStartKm: number;
  depthEndKm: number;
  active: boolean;
  tremorTimer: number;
  discovered: boolean;
}

export interface WellState {
  id: number;
  siteIndex: number;
  x: number;
  currentDepthKm: number;
  targetDepthKm: number;
  drilling: boolean;
  temperatureC: number;
  outputMw: number;
  pressure: number; // 0..100, >72 triggers pressure spike alert
  pressureSpiking: boolean;
  seismicStress: number; // 0..100 when near an active fault
  nearActiveFault: boolean;
  active: boolean;
  valveCooldown: number;
}

export interface DrillSite {
  index: number;
  label: string;
  x: number;
  scanned: boolean;
  scanning: boolean;
  scanProgress: number; // 0..1
  peakTempC: number;
  well: WellState | null;
}

export interface HudSnapshot {
  screen: GameScreen;
  supplyMw: number;
  demandMw: number;
  credits: number;
  carbonSavedTons: number;
  milestoneIndex: number;
  milestoneTitle: string;
  milestoneDesc: string;
  activeTool: ToolMode;
  targetDepthKm: number;
  maxDepthKm: number;
  drillCost: number;
  ownedUpgrades: string[];
  tutorialStep: number;
  tutorialHidden: boolean;
  activeAlert: {
    type: 'pressure' | 'seismic';
    wellId: number;
    siteIndex: number;
    message: string;
    actionLabel: string;
  } | null;
  muted: boolean;
  wellCount: number;
  scannedCount: number;
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    score: number;
    lives: number;
    player: { x: number; y: number };
    supplyMw: number;
    demandMw: number;
    credits: number;
    carbonSavedTons: number;
    milestoneIndex: number;
    wellCount: number;
    scannedCount: number;
    tutorialStep: number;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startMission(): void;
  scanSite(siteIndex: number): boolean;
  drillSite(siteIndex: number, depthKm?: number): boolean;
  ventWell(wellId: number): boolean;
  relocateWell(wellId: number): boolean;
  buyUpgrade(upgradeId: string): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
