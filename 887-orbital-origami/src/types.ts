export type MissionId = 'telescope' | 'sail';

export type GamePhase =
  | 'title'
  | 'studio'
  | 'fairing_test'
  | 'launching'
  | 'orbit'
  | 'mission_complete';

export type ConceptId =
  | 'welcome'
  | 'miura_ori'
  | 'kawasaki'
  | 'xray_stress'
  | 'fairing_envelope'
  | 'single_dof'
  | 'solar_sail';

export interface MissionConfig {
  id: MissionId;
  code: string;
  name: string;
  shortName: string;
  unfoldedSpanMeters: number;
  /** Visual world-unit span when flat in the 3D studio */
  studioSpanUnits: number;
  /** Usable interior fairing bay diameter in meters (inside 5.0m fairing) */
  fairingBayDiameterM: number;
  /** Usable interior fairing bay height in meters */
  fairingBayHeightM: number;
  defaultCols: number;
  defaultRows: number;
  defaultAlphaDeg: number;
  defaultKawasakiOffsetDeg: number;
  defaultFoldProgress: number;
  description: string;
}

export interface OrigamiParams {
  cols: number;
  rows: number;
  /** Miura-Ori acute sector angle alpha in degrees (52..80) */
  alphaDeg: number;
  /** Alternating angle skew delta in degrees (-12..+12); 0 = Kawasaki valid */
  kawasakiOffsetDeg: number;
  /** 0 = completely flat deployed, 1 = maximally folded */
  foldProgress: number;
  /** Flipped interior crease IDs that violate Maekawa's M/V rule */
  flippedCreases: Set<string>;
}

export interface CreaseSegment {
  id: string;
  x1: number;
  y1: number;
  z1: number;
  x2: number;
  y2: number;
  z2: number;
  /** 2D normalized coordinates [0..1] for the interactive SVG blueprint */
  u1: number;
  v1: number;
  u2: number;
  v2: number;
  isMountain: boolean;
  isBorder: boolean;
  isFlipped: boolean;
  /** 0 = zero stress (safe), 1 = critical red stress */
  stress: number;
}

export interface OrigamiSolution {
  /** 3D vertices indexed [j * (cols + 1) + i] in studio units */
  vertices: Float32Array;
  cols: number;
  rows: number;
  creases: CreaseSegment[];
  /** Alternating angle sum theta1 + theta3 in degrees (180 = perfect Kawasaki) */
  kawasakiSumDeg: number;
  kawasakiValid: boolean;
  maekawaValid: boolean;
  /** Overall stress score 0..1 */
  maxStress: number;
  /** Packed physical dimensions in real-world meters */
  packedDiameterM: number;
  packedHeightM: number;
  /** Packed studio-space bounding box */
  studioRadius: number;
  studioHeight: number;
  /** Volume / area compression ratio */
  compressionPercent: number;
}

export interface FairingCheckResult {
  fitsDiameter: boolean;
  fitsHeight: boolean;
  stressSafe: boolean;
  passed: boolean;
  packedDiameterM: number;
  packedHeightM: number;
  reason: string;
}

export interface GameHandle {
  state: {
    screen: 'title' | 'playing' | 'gameover';
    phase: GamePhase;
    mission: MissionId;
    score: number;
    lives: number;
    player: {
      foldProgress: number;
      alphaDeg: number;
      kawasakiOffsetDeg: number;
      cols: number;
      rows: number;
      xrayMode: boolean;
      kawasakiValid: boolean;
      packedDiameterM: number;
      orbitDeployProgress: number;
    };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  setParams(partial: Partial<Omit<OrigamiParams, 'flippedCreases'>>): void;
  startFairingTest(): void;
  setMission(id: MissionId): void;
  pullActuator(delta: number): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
