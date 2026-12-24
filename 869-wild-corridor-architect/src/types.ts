export type BaseTerrain = 'soil' | 'gully' | 'river' | 'highway' | 'park_west' | 'park_east';

export type StructureType =
  | 'none'
  | 'erosion_sill'
  | 'beaver_dam'
  | 'willow_stakes'
  | 'native_polyculture'
  | 'monoculture_pine'
  | 'wildlife_overpass';

export type ToolId =
  | 'erosion_sill'
  | 'beaver_dam'
  | 'willow_stakes'
  | 'native_polyculture'
  | 'monoculture_pine'
  | 'wildlife_overpass'
  | 'reintro_beaver'
  | 'reintro_grazer'
  | 'reintro_wolf';

export type WildlifeSpecies = 'beaver' | 'songbird' | 'grazer' | 'wolf';

export type ConceptId =
  | 'erosion_sill'
  | 'hydrology_beaver'
  | 'willow_roots'
  | 'polyculture_vs_mono'
  | 'songbird_dispersal'
  | 'wildlife_corridor'
  | 'carbon_storage'
  | 'trophic_cascade';

export interface TileData {
  col: number;
  row: number;
  base: BaseTerrain;
  structure: StructureType;
  /** 0 (parched ochre) to 1 (lush emerald / deep turquoise pool) */
  hydration: number;
  /** 0 to 1 plant maturity / bloom level */
  bloom: number;
  /** True if monoculture is currently stressed by pests/drought */
  stressed: boolean;
  /** True if river/gully has active flowing water */
  waterFlow: number;
  /** True if overgrazed recently before wolves arrived */
  grazedTimer: number;
}

export interface WildlifeAgent {
  id: number;
  species: WildlifeSpecies;
  x: number; // grid col space (0..COLS)
  y: number; // grid row space (0..ROWS)
  vx: number;
  vy: number;
  targetX: number;
  targetY: number;
  timer: number;
  seedCooldown: number;
  angle: number;
}

export interface ToolSpec {
  id: ToolId;
  name: string;
  shortName: string;
  cost: number;
  icon: string;
  hint: string;
  isWildlife?: boolean;
  isMonoculture?: boolean;
}

export interface ConceptEntry {
  id: ConceptId;
  title: string;
  tag: string;
  icon: string;
  definition: string;
  whyItWorks: string;
  realWorld: string;
}

export interface TutorialStep {
  step: number;
  tag: string;
  instruction: string;
  focusTool: ToolId | null;
  checkComplete: (sim: SimSnapshot) => boolean;
}

export interface SimSnapshot {
  screen: 'title' | 'playing' | 'gameover';
  score: number;
  lives: number;
  ecoPoints: number;
  biodiversity: number;
  carbon: number;
  resilience: number;
  tutorialStep: number;
  selectedTool: ToolId;
  corridorLinked: boolean;
  victoryReached: boolean;
  counts: {
    sills: number;
    dams: number;
    willows: number;
    polycultures: number;
    monocultures: number;
    overpasses: number;
    beavers: number;
    songbirds: number;
    grazers: number;
    wolves: number;
  };
  unlockedConcepts: ConceptId[];
  player: { x: number; y: number };
}

export interface GameHandle {
  state: SimSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  selectTool(id: ToolId): void;
  placeTool(id: ToolId, col: number, row: number): boolean;
  dismissModal(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
