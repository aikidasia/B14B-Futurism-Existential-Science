export type ScreenMode = 'title' | 'playing' | 'gameover';

export type TraitId =
  | 'spike_a'
  | 'capsid_b'
  | 'envelope_c'
  | 'drift_x'
  | 'thermal_shield';

export interface TraitInfo {
  id: TraitId;
  name: string;
  shortDesc: string;
}

export interface HubConfig {
  id: string;
  name: string;
  region: string;
  /** Normalized map coordinates [0..1] on world_map.png */
  nx: number;
  ny: number;
  neighbors: string[];
}

export interface HubState {
  id: string;
  name: string;
  region: string;
  nx: number;
  ny: number;
  neighbors: string[];
  hasSensor: boolean;
  /** Remaining days of power outage; 0 means power is online */
  outageDays: number;
  /** True once player clicks Reroute Power during an outage */
  reroutingPower: boolean;
  /** True if an outbreak is currently active at this hub */
  infected: boolean;
  /** Days since spillover began at this hub */
  infectionAgeDays: number;
  /** Whether the player's network has detected the outbreak */
  detected: boolean;
  /** Detected at Day 3 via wastewater vs late via hospitals */
  detectedEarly: boolean;
  /** Whether rapid point-of-care diagnostics were completed here */
  diagnosed: boolean;
  /** ID of strain currently active here (null if uninfected) */
  strainId: string | null;
  /** Local severity [0..100] */
  severity: number;
  /** Regional immunity [0..100] built via modular vaccines */
  immunity: number;
  /** True if modular vaccine is actively deployed here */
  vaccinated: boolean;
}

export interface StrainState {
  id: string;
  name: string;
  traits: TraitId[];
  mutatedCount: number;
  discovered: boolean;
}

export type ConceptKey =
  | 'wastewater'
  | 'metagenomics'
  | 'diagnostics'
  | 'modular_vaccine'
  | 'mutation_pressure'
  | 'grid_failure';

export interface GlossaryEntry {
  key: ConceptKey;
  title: string;
  plainExplanation: string;
  realWorldLink: string;
}

export interface TutorialStepInfo {
  step: number;
  targetHubId: string;
  tag: string;
  text: string;
}

export interface FloatingCallout {
  hubId: string;
  text: string;
  color: string;
}

export interface SimulationSnapshot {
  screen: ScreenMode;
  victory: boolean;
  day: number;
  maxDays: number;
  speed: 0 | 1 | 2;
  pausedByModal: boolean;
  globalSpread: number;
  peakSpread: number;
  budget: number;
  researchPoints: number;
  score: number;
  lives: number;
  selectedHubId: string | null;
  hubs: HubState[];
  strains: StrainState[];
  activeFormula: TraitId[];
  formulaMismatch: boolean;
  tutorialStep: number; // 1, 2, 3, or 0 when done/skipped
  day3Intercepts: number;
  lateAlerts: number;
  outagesResolved: number;
  mutationsAdapted: number;
  monitoredHubs: number;
  outbreakCount: number;
  outageCount: number;
  player: {
    role: string;
    selectedHubId: string | null;
  };
}

export interface GameHandle {
  state: SimulationSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  selectHub(hubId: string | null): void;
  dismissModal(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
