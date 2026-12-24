export type NodeKind =
  | 'intake'
  | 'ro'
  | 'exchanger'
  | 'solar'
  | 'battery'
  | 'reservoir'
  | 'city'
  | 'extractor';

export type FlowType = 'seawater' | 'fresh' | 'power' | 'brine' | 'pressure';

export type ToolMode = 'connect' | 'remove';

export interface NodeConfig {
  id: string;
  kind: NodeKind;
  label: string;
  /** Normalized virtual world coordinates on 1280x720 schematic canvas */
  x: number;
  y: number;
}

export interface NodeRuntime extends NodeConfig {
  /** Normalized charge / fill / buffer 0..1 */
  level: number;
  /** Current throughput or output 0..1 */
  activity: number;
  /** Filter fouling / mineral scale 0..1 (for extractor & ro) */
  fouling: number;
  /** Remaining acid wash timer in seconds */
  acidWashTimer: number;
  /** Short live readout string shown below node */
  readout: string;
  /** Warning flag (e.g., low power, clogged, unrouted brine) */
  warning: boolean;
}

export interface PipeConnection {
  id: string;
  from: string;
  to: string;
  flowType: FlowType;
  /** Actual normalized flow 0..1 computed each tick */
  flowRate: number;
}

export interface ConceptCard {
  id: string;
  title: string;
  body: string;
  realWorldFact: string;
  glossaryTerm: string;
}

export interface TutorialStep {
  id: string;
  promptHtml: string;
  /** Optional node pair to highlight with pulsing rings */
  highlightFrom?: string;
  highlightTo?: string;
  /** Check condition against simulation */
  check: 'connect' | 'water' | 'acidWash' | 'exchanger';
  targetValue?: number;
}

export interface ShiftConfig {
  index: number; // 0-based
  number: number; // 1-based display
  name: string;
  subtitle: string;
  nodes: NodeConfig[];
  initialConnections?: Array<[string, string]>;
  /** Target fresh water gallons delivered to city */
  waterGoal: number;
  /** Target Mg+Li kg mined (0 if brine mining not yet active) */
  mineralGoal: number;
  /** Minimum seagrass health required to pass */
  minSeagrass: number;
  /** Whether day/cloud/night cycle runs (false = steady sunny dry run) */
  hasDayNightCycle: boolean;
  /** Whether unrouted brine damages coastal seagrass */
  brineDamagesSeagrass: boolean;
  /** Whether Pressure-Recovery slider is unlocked */
  hasExchangerControl: boolean;
  /** Whether Brine Extractor & Acid Wash control is unlocked */
  hasAcidWashControl: boolean;
  /** Duration of one full 24h cycle in seconds */
  dayDurationSeconds: number;
  /** City water drain rate per second (for storage buffer feel) */
  cityDemandRate: number;
  /** Concepts to automatically introduce at start of shift */
  introConcepts: string[];
  /** Optional guided tutorial steps */
  tutorialSteps?: TutorialStep[];
}

export interface GameStateSnapshot {
  screen: 'title' | 'playing' | 'gameover';
  shiftIndex: number;
  shiftNumber: number;
  shiftName: string;
  score: number;
  lives: number;
  waterDelivered: number;
  waterGoal: number;
  mineralsMined: number;
  mineralGoal: number;
  seagrassHealth: number;
  sunlight: number;
  cloudCover: number;
  dayProgress: number; // 0..1
  timeOfDayLabel: string;
  skyState: 'sunny' | 'cloudy' | 'dusk' | 'night';
  pressureRecovery: number; // 30..95
  extractorFouling: number; // 0..100
  acidWashing: boolean;
  brineDischarging: boolean;
  speedMultiplier: 1 | 2;
  toolMode: ToolMode;
  tutorialStepIndex: number;
  wonShift: boolean;
  lostShift: boolean;
  failReason: string;
  player: { x: number; y: number; connections: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  loadShift(shiftIndex: number): void;
  connect(fromId: string, toId: string): boolean;
  disconnect(fromId: string, toId: string): boolean;
  setPressureRecovery(pct: number): void;
  triggerAcidWash(): boolean;
  dismissModal(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
