export type ScreenMode = 'title' | 'playing' | 'gameover';

export type RegionId = 'northern' | 'eastern' | 'equatorial' | 'southern';

export interface RegionDef {
  id: RegionId;
  name: string;
  shortName: string;
  u: number; // Normalized X on world_map.png (0..1)
  v: number; // Normalized Y on world_map.png (0..1)
  grainSharePct: number;
  role: string;
}

export interface YearProjection {
  year: number;
  sootTg: number;
  sunlightLossPct: number;
  cropYieldPct: number;
}

export interface AtmosphereReport {
  sootTg: number;
  sunlightReductionPct: number;
  tempDropC: number;
  cropYieldPct: number;
  severityLabel: string;
  severityColor: string;
  timeline: YearProjection[];
}

export interface TreatyDef {
  id: string;
  name: string;
  description: string;
  maxTension: number;
  minTrust: number;
  sootRiskReductionTg: number;
  tensionBonus: number;
  scoreBonus: number;
}

export interface CrisisEventDef {
  id: string;
  tag: string;
  title: string;
  description: string;
  regionId: RegionId;
  isFalsePositive: boolean;
  tensionDelta: number;
  timeLimitSec: number;
  triggerTelemetryGap?: boolean;
  conceptId?: ConceptId;
}

export type ConceptId =
  | 'stratospheric_soot'
  | 'sunlight_blocking'
  | 'crop_yield'
  | 'diplomatic_hotline'
  | 'arms_treaty'
  | 'telemetry_gap';

export interface ConceptExplanation {
  id: ConceptId;
  kicker: string;
  title: string;
  body: string;
  takeaway: string;
}

export interface GlossaryEntry {
  term: string;
  definition: string;
}

export interface TelemetryNode {
  id: number;
  u: number;
  v: number;
  verified: boolean;
}

export interface GameSnapshot {
  screen: ScreenMode;
  score: number;
  lives: number;
  player: { x: number; y: number };
  cycle: number;
  maxCycles: number;
  tension: number;
  trust: number;
  modeledSootTg: number;
  scenarioRiskSootTg: number;
  treatiesSigned: number;
  tutorialStep: number;
  telemetryGapActive: boolean;
  paused: boolean;
}

export interface GameHandle {
  state: GameSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  setSoot(tg: number): void;
  verifyRadar(): void;
  openChannel(): void;
  deescalate(): void;
  negotiateTreaty(): void;
  calibrateNextNode(): void;
  advanceCycle(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
