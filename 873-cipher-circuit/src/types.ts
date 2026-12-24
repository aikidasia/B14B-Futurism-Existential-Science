export type Direction = 0 | 1 | 2 | 3; // 0=N, 1=E, 2=S, 3=W

export type TileKind =
  | 'empty'
  | 'pipe'
  | 'source'
  | 'dest'
  | 'e2ee'
  | 'backdoor'
  | 'warrant'
  | 'blocked';

export type PipeShape = 'straight' | 'corner' | 'tee' | 'cross';

export type StreamType = 'chat' | 'bank' | 'medical';

export type PacketSecurity = 'plaintext' | 'encrypted' | 'backdoored';

export type ToolId =
  | 'rotate'
  | 'pipe_straight'
  | 'pipe_corner'
  | 'pipe_tee'
  | 'e2ee'
  | 'warrant'
  | 'backdoor'
  | 'flag'
  | 'quarantine';

export type ConceptId =
  | 'routing'
  | 'e2ee'
  | 'warrant'
  | 'backdoor'
  | 'interceptor'
  | 'pattern_flag'
  | 'quarantine';

export interface Tile {
  x: number;
  y: number;
  kind: TileKind;
  shape: PipeShape;
  rotation: Direction; // 0..3 clockwise 90deg steps
  locked: boolean; // Cannot be replaced (sources, dests, blocked)
  stream?: StreamType;
  label?: string;
  // Security / Defense states
  anomaly: number; // 0..1 stealth sniffing buildup
  flagged: boolean; // Player applied Pattern Flag
  breached: boolean; // Active crimson breach
  breachTimer: number; // Spread countdown
  quarantineTimer: number; // > 0 means isolated & purging
  pulse: number; // Visual feedback flash 0..1
}

export interface Packet {
  id: number;
  stream: StreamType;
  security: PacketSecurity;
  warrantChecked: boolean;
  tileX: number;
  tileY: number;
  prevX: number;
  prevY: number;
  fromDir: Direction;
  toDir: Direction;
  progress: number; // 0..1 across current tile
  speed: number; // tiles per second
  alive: boolean;
}

export interface RogueInterceptor {
  id: number;
  tileX: number;
  tileY: number;
  targetX: number;
  targetY: number;
  progress: number;
  state: 'probing' | 'sniffing' | 'exploiting' | 'exposed' | 'neutralized';
  timer: number;
  pulse: number;
}

export interface LegalWarrant {
  id: number;
  code: string;
  stream: StreamType;
  description: string;
  timeLeft: number;
  maxTime: number;
  fulfilled: boolean;
  expired: boolean;
}

export interface FloatingText {
  id: number;
  x: number; // grid float x
  y: number; // grid float y
  text: string;
  color: string;
  age: number;
  duration: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  age: number;
  life: number;
}

export interface TutorialStep {
  id: string;
  title: string;
  instruction: string;
  touchInstruction: string;
  highlightTile?: { x: number; y: number };
  highlightTool?: ToolId;
}

export interface LevelTilePreset {
  x: number;
  y: number;
  kind: TileKind;
  shape?: PipeShape;
  rotation?: Direction;
  locked?: boolean;
  stream?: StreamType;
  label?: string;
}

export interface LevelConfig {
  id: number;
  name: string;
  subtitle: string;
  briefing: string;
  cols: number;
  rows: number;
  targetDeliveries: number;
  targetWarrants: number;
  spawnInterval: number;
  interceptorInterval: number;
  warrantInterval: number;
  availableTools: ToolId[];
  initialConcepts: ConceptId[];
  presets: LevelTilePreset[];
  hasTutorial?: boolean;
}

export interface SaveData {
  schemaVersion: number;
  unlockedLevel: number;
  highScore: number;
  completedLevels: number[];
  seenConcepts: ConceptId[];
}

export interface GameStateSnapshot {
  screen: 'title' | 'playing' | 'gameover';
  outcome: 'none' | 'win' | 'loss';
  level: number;
  levelName: string;
  score: number;
  lives: number;
  delivered: number;
  encryptedDelivered: number;
  targetDeliveries: number;
  warrantsFulfilled: number;
  targetWarrants: number;
  breachRisk: number;
  activeTool: ToolId;
  paused: boolean;
  activeConcept: ConceptId | null;
  tutorialStep: number;
  player: {
    x: number;
    y: number;
    selectedTile: { x: number; y: number } | null;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startLevel(levelId?: number): void;
  selectTool(tool: ToolId): void;
  clickTile(x: number, y: number): void;
  dismissModal(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
