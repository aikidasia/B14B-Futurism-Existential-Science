export type BarrierId = 'glass' | 'copper' | 'bentonite' | 'granite';
export type BarrierGrade = 'standard' | 'reinforced';
export type CameraPreset = 'cutaway' | 'tunnel' | 'closeup';
export type GameScreen = 'title' | 'playing' | 'gameover';

export interface BarrierSpec {
  id: BarrierId;
  order: number;
  name: string;
  shortName: string;
  swatch: string;
  conceptId: string;
  standardCost: number;
  reinforcedCost: number;
  standardLabel: string;
  reinforcedLabel: string;
  summary: string;
}

export interface PlacedBarrier {
  id: BarrierId;
  grade: BarrierGrade;
}

export interface ScenarioConfig {
  id: string;
  index: number;
  code: string;
  name: string;
  depthLabel: string;
  budget: number;
  allowReinforced: boolean;
  seismicPeakMPa: number;
  tectonicLimitMPa: number;
  groundwaterFlow: number; // 0..1 intensity
  sulfideCorrosion: number; // 0..1 intensity
  briefing: string;
  engineeringTip: string;
}

export interface ConceptInfo {
  id: string;
  title: string;
  eyebrow: string;
  body: string;
  fact: string;
}

export interface IsotopeStage {
  year: number;
  label: string;
  shortLivedPct: number; // Cs-137 & Sr-90
  longLivedPct: number;  // Pu-239 & actinides
  hazardRatioText: string;
  hazardBarPct: number;
  detail: string;
}

export interface SimulationResult {
  certified: boolean;
  failedAtYear: number | null;
  failureReason: string | null;
  failureCause: 'missing_glass' | 'corrosion' | 'seismic' | 'seal' | null;
  finalIntegrity: number;
  peakStressMPa: number;
  finalRadiationPct: number;
}

export interface SaveData {
  schemaVersion: number;
  certifiedSites: string[];
  seenConcepts: string[];
  currentSiteIndex: number;
  score: number;
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    score: number;
    lives: number;
    siteIndex: number;
    siteName: string;
    simRunning: boolean;
    elapsedYears: number;
    barrierIntegrity: number;
    radiationPct: number;
    tectonicStressMPa: number;
    installedBarriers: BarrierId[];
    certifiedSites: string[];
    player: { x: number; y: number; z: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  installBarrier(id: BarrierId, grade?: BarrierGrade): void;
  startSimulation(): void;
  selectSite(index: number): void;
  setCameraPreset(preset: CameraPreset): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
