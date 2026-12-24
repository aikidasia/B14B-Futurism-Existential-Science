export type RegionId = 'ssa' | 'sa' | 'eap' | 'lac' | 'mena';
export type LeverId = 'schooling' | 'health' | 'solar';
export type GameScreen = 'title' | 'warmup' | 'playing' | 'gameover';
export type ViewMode = 'chart' | 'map';

export interface RegionSnapshot {
  year: number;
  gdpPerCapita: number;
  lifeExpectancy: number;
  extremePoverty: number; // 0..100 %
  girlsSchooling: number; // 0..100 %
  immunization: number;   // 0..100 %
  microSolar: number;     // 0..100 %
  mobileBanking: number;  // 0..100 %
}

export interface RegionState extends RegionSnapshot {
  id: RegionId;
  name: string;
  shortCode: string;
  color: string;
  glowColor: string;
  populationM: number; // millions
  mapX: number; // normalized 0..1 on world map
  mapY: number; // normalized 0..1 on world map
  history: RegionSnapshot[];
  leapfrogged: boolean;
  compoundingActive: boolean;
}

export type RegionAlloc = Record<LeverId, number>;
export type TurnAllocations = Record<RegionId, RegionAlloc>;

export interface GlobalMetrics {
  extremePoverty: number;
  lifeExpectancy: number;
  girlsSchooling: number;
  immunization: number;
  microSolar: number;
  mobileBanking: number;
  gdpPerCapita: number;
  totalPopulationM: number;
}

export interface HurdleChoice {
  id: string;
  title: string;
  subtitle: string;
  reserveCost: number;
  requiresLever?: { lever: LeverId; minPct: number; label: string };
  effectSummary: string;
  apply: (state: SimulationState, targetRegionId: RegionId) => void;
}

export interface HurdleEvent {
  id: string;
  title: string;
  kicker: string;
  description: string;
  targetRegionId: RegionId;
  choices: HurdleChoice[];
}

export interface StrategistTools {
  reserveGauge: boolean;
  trendForecaster: boolean;
  trendForecasterOn: boolean;
  costEffectiveness: boolean;
  costEffectivenessOn: boolean;
}

export interface GlossaryEntry {
  id: string;
  term: string;
  shortDef: string;
  realWorldExample: string;
}

export interface ExplanationPopup {
  id: string;
  kicker: string;
  title: string;
  body: string;
  fact: string;
}

export interface SimulationState {
  screen: GameScreen;
  viewMode: ViewMode;
  year: number;
  turn: number; // 1..8
  maxTurns: number;
  budget: number;
  budgetRemaining: number;
  emergencyReserve: number;
  selectedRegionId: RegionId;
  regions: Record<RegionId, RegionState>;
  allocations: TurnAllocations;
  tools: StrategistTools;
  crisesWeathered: number;
  seenExplanations: string[];
  pendingExplanations: ExplanationPopup[];
  activeHurdle: HurdleEvent | null;
  warmupGuess: 'doubled' | 'same' | 'halved' | null;
  tutorialStep: number; // 0 = off, 1..3 = active steps
  score: number;
  highScore: number;
  won: boolean;
  lastTurnDeltas: Record<RegionId, {
    gdpDelta: number;
    lifeDelta: number;
    povertyDelta: number;
    leapfrogTriggered: boolean;
    compoundingTriggered: boolean;
  }> | null;
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    score: number;
    lives: number;
    year: number;
    turn: number;
    budgetRemaining: number;
    emergencyReserve: number;
    globalPoverty: number;
    globalLifeExpectancy: number;
    player: {
      selectedRegion: RegionId;
      viewMode: ViewMode;
    };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  selectRegion(id: RegionId): void;
  allocate(regionId: RegionId, lever: LeverId, delta: number): boolean;
  advanceTurn(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
