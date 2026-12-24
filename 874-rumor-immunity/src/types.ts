export type TacticType = 'emotion' | 'dilemma' | 'expert';

export type ToolType =
  | 'prebunk_emotion'
  | 'prebunk_dilemma'
  | 'prebunk_expert'
  | 'factcheck'
  | 'broadcast';

export type NodeStatus = 'susceptible' | 'prebunked' | 'infected' | 'factchecked';

export type ScreenState = 'title' | 'playing' | 'summary' | 'gameover';

export interface NetworkNode {
  id: number;
  label: string;
  /** Normalized layout coordinates in [0, 1] mapped to the responsive playfield */
  nx: number;
  ny: number;
  /** Current world/screen pixel coordinates */
  x: number;
  y: number;
  isHub: boolean;
  degree: number;
  status: NodeStatus;
  /** Which manipulation tactic this node is currently prebunked against (or infected by) */
  tactic: TacticType | null;
  /** Remaining duration for temporary fact-check immunity (seconds) */
  factCheckImmunityTimer: number;
  /** Active fact-check verification progress (0..1); > 0 means currently being verified */
  factCheckProgress: number;
  /** Cooldown until this infected node emits its next rumor pulse (seconds) */
  spreadTimer: number;
  /** Visual hit/pulse animation timer */
  pulseTimer: number;
  /** Counts how many times this node blocked a rumor */
  blocksCount: number;
}

export interface NetworkEdge {
  id: number;
  a: number;
  b: number;
  /** Close friends spread rumors much faster than casual connections */
  closeness: 'close' | 'casual';
  /** Highlight glow intensity (0..1) when a rumor or ripple traverses this edge */
  activity: number;
}

export interface RumorPacket {
  id: number;
  fromId: number;
  toId: number;
  edgeId: number;
  tactic: TacticType;
  progress: number; // 0..1
  speed: number; // progress per second
}

export interface RippleEffect {
  id: number;
  x: number;
  y: number;
  nodeId: number;
  color: number;
  age: number;
  duration: number;
  maxRadius: number;
  kind: 'block' | 'deploy' | 'factcheck' | 'infect' | 'broadcast';
}

export interface FloatingCallout {
  id: number;
  x: number;
  y: number;
  text: string;
  color: string;
  age: number;
  duration: number;
}

export interface ScheduledHoax {
  timeRemaining: number;
  tactic: TacticType;
  targetNodeId: number;
  headline: string;
}

export interface WaveConfig {
  waveNumber: number;
  title: string;
  subtitle: string;
  nodeCount: number;
  hubCount: number;
  durationSeconds: number;
  initialHoaxDelay: number;
  hoaxInterval: number;
  totalHoaxBursts: number;
  allowedTactics: TacticType[];
  unlockedTools: ToolType[];
  hasLateralReading: boolean;
  hasSourceVerification: boolean;
  maxInfectedFailRatio: number;
  maxInfectedWinRatio: number;
  startingEnergy: number;
  energyPerSecond: number;
  introConcepts: string[];
}

export interface WaveStats {
  prebunksDeployed: number;
  prebunkBlocks: number;
  prebunkEnergySpent: number;
  factChecksStarted: number;
  factChecksCompleted: number;
  factCheckEnergySpent: number;
  peakInfectedRatio: number;
  finalR0: number;
  totalInfections: number;
  broadcastsUsed: number;
}

export interface ConceptEntry {
  id: string;
  kicker: string;
  title: string;
  body: string;
  realLifeTip: string;
}

export interface TacticInfo {
  id: TacticType;
  name: string;
  shortName: string;
  shieldName: string;
  colorHex: string;
  colorNum: number;
  badgeChar: string;
  sampleHeadlines: string[];
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    score: number;
    lives: number;
    wave: number;
    r0: number;
    infectedCount: number;
    infectedRatio: number;
    prebunkedCount: number;
    energy: number;
    selectedTool: ToolType;
    paused: boolean;
    tutorialStep: number;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startWave(waveNumber: number): void;
  dismissModals(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
