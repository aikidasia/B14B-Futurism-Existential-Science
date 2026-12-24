export type ToolId = 'interceptor' | 'municipal' | 'packaging' | 'ocean_boom';

export type SlotType = 'river_mouth' | 'urban' | 'innovation' | 'ocean';

export type GameScreen = 'title' | 'playing' | 'gameover';

export interface Vec2 {
  x: number;
  y: number;
}

export interface RiverDef {
  id: string;
  name: string;
  cityName: string;
  baseRate: number; // macro-plastic particles spawned per second
  width: number;
  points: Vec2[]; // polyline in logical 1280x720 map space
  mouthSlotId: string;
  urbanSlotId: string;
}

export interface PlacementSlot {
  id: string;
  type: SlotType;
  label: string;
  x: number;
  y: number;
  riverId?: string;
  angle?: number; // radians for river-mouth interceptor alignment
  builtTool: ToolId | null;
  level: number; // 0 = empty, 1 = built, 2 = upgraded
  caughtTons: number;
  wheelAngle: number;
  pulseTimer: number;
  patrolPhase: number;
}

export interface DebrisParticle {
  id: number;
  kind: 'macro' | 'micro';
  riverId: string;
  t: number; // 0..1 progress along river spline (macro)
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  shape: 'bottle' | 'bag' | 'wrapper' | 'speck';
  rotation: number;
  vRot: number;
  tons: number;
  age: number;
  caught: boolean;
}

export interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface RippleEffect {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  life: number;
  maxLife: number;
}

export interface ToolConfig {
  id: ToolId;
  name: string;
  shortName: string;
  slotType: SlotType;
  cost: number;
  upgradeCost: number;
  upkeep: number;
  roiLabel: string;
  roiTier: 'high' | 'medium' | 'low';
  spritePath: string;
  accentColor: string;
  summary: string;
}

export interface EduPopup {
  id: string;
  badge: string;
  title: string;
  body: string;
  glossaryTerm: string;
  glossaryDef: string;
  realWorld: string;
}

export interface GrantMilestone {
  id: string;
  targetTons: number;
  bonus: number;
  title: string;
  claimed: boolean;
}

export interface SaveRecord {
  schemaVersion: number;
  bestTonsPrevented: number;
  bestRoi: number;
  campaignsWon: number;
  tutorialCompleted: boolean;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  lives: number;
  budget: number;
  tonsPrevented: number;
  tonsEscaped: number;
  roiTonsPer1k: number;
  oceanPlasticPct: number;
  quarter: number;
  maxQuarters: number;
  stormActive: boolean;
  stormWarning: boolean;
  tutorialStep: number;
  paused: boolean;
  deployedCount: number;
  player: {
    selectedTool: ToolId | null;
    upstreamSpent: number;
    oceanSpent: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  selectTool(tool: ToolId | null): void;
  placeAtSlot(slotId: string, tool?: ToolId): boolean;
  dismissModal(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
