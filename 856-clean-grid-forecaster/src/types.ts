export type EnergySourceId =
  | 'coal'
  | 'gas'
  | 'nuclear'
  | 'hydro'
  | 'wind'
  | 'solar'
  | 'battery';

export type ScreenMode = 'title' | 'playing' | 'gameover';

export type SimSpeed = 0 | 1 | 2;

export interface EnergySourceDef {
  id: EnergySourceId;
  name: string;
  shortName: string;
  spriteKey: string;
  spritePath: string;
  color: string;
  costB: number;
  baseOutputGW: number;
  /** For batteries: max storage capacity in GWh */
  storageGWh?: number;
  /** For batteries: max charge/discharge rate in GW */
  maxRateGW?: number;
  isBaseload: boolean;
  /** Real-world deaths per TWh (air pollution + accidents) */
  deathsPerTWh: number;
  /** Lifecycle CO2 grams per kWh */
  co2PerKWh: number;
  /** Land footprint in km2 per TWh/year */
  landKm2PerTWh: number;
  /** Normalized waste/pollution impact score (0-100) */
  wasteScore: number;
  wasteLabel: string;
  shortDesc: string;
  kidTooltip: string;
}

export interface GridSlotDef {
  id: string;
  name: string;
  regionLabel: string;
  /** Normalized 0..1 coordinates on national_map.png */
  nx: number;
  ny: number;
  bonusSource?: EnergySourceId;
  bonusPct?: number;
  bonusLabel?: string;
  initialSource?: EnergySourceId;
}

export interface GridSlotState extends GridSlotDef {
  installed: EnergySourceId | null;
  upgraded: boolean;
  currentOutputGW: number;
  /** For battery slots: current stored energy in GWh */
  storedGWh: number;
}

export interface CityHubDef {
  id: string;
  name: string;
  nx: number;
  ny: number;
}

export interface ConceptPopup {
  id: string;
  badge: string;
  badgeColor: string;
  title: string;
  body: string;
  funFact: string;
}

export interface HistorySample {
  hour: number;
  supplyGW: number;
  demandGW: number;
  deathsPerTWh: number;
}

export interface GridMetrics {
  simHour: number; // 0..24 relative to 06:00 start (clockHour = (6 + simHour) % 24)
  clockHour: number;
  dayNumber: number;
  supplyGW: number;
  generationGW: number;
  batteryFlowGW: number; // + discharging, - charging
  demandGW: number;
  rawDemandGW: number;
  solarFactor: number;
  windFactor: number;
  reliabilityPct: number;
  instabilityPct: number;
  isBlackout: boolean;
  deathsPerTWh: number;
  co2PerKWh: number;
  landKm2PerTWh: number;
  wasteScore: number;
  totalBatteryStoredGWh: number;
  totalBatteryCapGWh: number;
  demandResponseActive: boolean;
  demandResponseLeftHours: number;
  demandResponseCooldownHours: number;
  budgetB: number;
  score: number;
  grade: 'S' | 'A' | 'B' | 'C';
  endReason: 'certified' | 'collapse' | null;
}

export interface SavedProgress {
  bestScore: number;
  bestGrade: string;
  completedRuns: number;
  seenPopups: string[];
}

export interface GameHandle {
  state: {
    screen: ScreenMode;
    score: number;
    lives: number;
    player: {
      budgetB: number;
      reliabilityPct: number;
      deathsPerTWh: number;
      simHour: number;
    };
    metrics: GridMetrics;
    slots: GridSlotState[];
    tutorialStep: number;
    activePopupId: string | null;
    comparatorOpen: boolean;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  placeSource(slotId: string, sourceId: EnergySourceId): boolean;
  removeSource(slotId: string): boolean;
  openComparator(open: boolean): void;
  dismissPopup(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
