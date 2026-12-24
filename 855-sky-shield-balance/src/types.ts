export type ScreenMode = 'title' | 'tutorial' | 'playing' | 'gameover';

export type ConceptId =
  | 'stratospheric_aerosols'
  | 'ocean_acidification'
  | 'monsoon_shifts'
  | 'termination_shock'
  | 'safe_bridge';

export type OutcomeType =
  | 'none'
  | 'safe_landing'
  | 'aerosol_trap'
  | 'termination_shock_crisis'
  | 'ocean_crisis'
  | 'monsoon_crisis'
  | 'heat_crisis';

export interface HistoryPoint {
  year: number;
  tempAnomaly: number;
  oceanPh: number;
  monsoonStability: number;
  aerosolLevel: number;
  emissionsCuts: number;
}

export interface SimState {
  year: number;
  emissionsCuts: number; // 0..100
  aerosolLevel: number; // 0..100
  co2Ppm: number; // ~380..720
  baseWarming: number; // Unmasked CO2 warming (°C above pre-industrial)
  aerosolCooling: number; // Current cooling effect from stratospheric aerosols (°C)
  tempAnomaly: number; // Net global temperature anomaly (°C)
  oceanPh: number; // ~7.75..8.12
  monsoonStability: number; // 0..100 (%)
  funding: number; // 0..100 (%)
  fundingHalted: boolean; // True when funding hit 0% and forced aerosol shutoff
  terminationShockIntensity: number; // 0..1 visual & alert severity
  peakTempShockRate: number; // Peak warming spike °C/yr
  usedAerosolBridge: boolean;
  triggeredConcepts: Record<ConceptId, boolean>;
  outcome: OutcomeType;
  score: number; // 0..100 Lab Rating
  history: HistoryPoint[];
}

export interface ConceptCard {
  id: ConceptId;
  badge: string;
  title: string;
  accent: 'cyan' | 'amber' | 'rose' | 'emerald';
  summary: string;
  keyFact: string;
  tip: string;
}

export interface TutorialStep {
  step: number;
  total: number;
  title: string;
  body: string;
  highlight: 'layers' | 'balance' | 'gauges' | 'mission';
  cta: string;
}

export interface OutcomeSummary {
  type: OutcomeType;
  title: string;
  badge: string;
  accent: 'emerald' | 'amber' | 'rose';
  headline: string;
  takeaways: string[];
  score: number;
}

export interface SavedRecords {
  bestScore: number;
  safeLandings: number;
  runsCompleted: number;
  tutorialSeen: boolean;
}

export interface GameHandle {
  state: {
    screen: ScreenMode;
    score: number;
    lives: number;
    year: number;
    tempAnomaly: number;
    oceanPh: number;
    monsoonStability: number;
    funding: number;
    emissionsCuts: number;
    aerosolLevel: number;
    outcome: OutcomeType;
    paused: boolean;
    player: { emissionsCuts: number; aerosolLevel: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  setControls(emissionsCuts: number, aerosolLevel: number): void;
  startGame(skipTutorial?: boolean): void;
  reset(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
