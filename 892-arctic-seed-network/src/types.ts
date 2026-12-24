export type ScreenState = 'title' | 'playing' | 'gameover';

export type CyclePhase = 'prep' | 'warning' | 'impact';

export type DisasterType = 'solar_storm' | 'volcanic_winter' | 'regional_drought';

export type UpgradeKey = 'seeds' | 'knowledge' | 'microgrid';

export type NodePowerState = 'online' | 'battery' | 'frozen';

export interface ResourcePool {
  energy: number;
  water: number;
  archive: number;
}

export interface VaultConfig {
  id: string;
  name: string;
  shortName: string;
  region: string;
  spriteKey: string;
  nx: number; // normalized 0..1 map X
  ny: number; // normalized 0..1 map Y
  accentColor: number;
  climateNote: string;
  baseIncome: ResourcePool;
}

export interface VaultState {
  id: string;
  name: string;
  shortName: string;
  region: string;
  spriteKey: string;
  nx: number;
  ny: number;
  accentColor: number;
  climateNote: string;
  baseIncome: ResourcePool;
  integrity: number; // 0..100
  battery: number; // 0..100 emergency battery reserve
  powerState: NodePowerState;
  shielded: boolean;
  targeted: boolean;
  upgrades: Record<UpgradeKey, number>; // 1..3
}

export interface NetworkLink {
  from: string;
  to: string;
}

export interface DisasterEvent {
  cycle: number;
  type: DisasterType;
  title: string;
  targetIds: string[];
  severity: number; // 1.0 - 1.6
  warningSummary: string;
}

export interface ConceptCard {
  id: string;
  badge: string;
  title: string;
  body: string;
  realWorld: string;
}

export interface GlossaryEntry {
  term: string;
  definition: string;
}

export interface UpgradeSpec {
  key: UpgradeKey;
  name: string;
  workflowTag: string;
  description: string;
  costs: [ResourcePool, ResourcePool]; // Lv 1->2, Lv 2->3
}

export interface SaveRecord {
  schemaVersion: number;
  highScore: number;
  completedTutorial: boolean;
  runsCompleted: number;
}

export interface FloatingCallout {
  nodeId: string;
  text: string;
  color: string;
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    score: number;
    lives: number;
    cycle: number;
    maxCycles: number;
    phase: CyclePhase;
    phaseTimer: number;
    victory: boolean;
    paused: boolean;
    tutorialStep: number;
    selectedNodeId: string | null;
    survivalPct: number;
    seedsPct: number;
    knowledgePct: number;
    resources: ResourcePool;
    player: {
      activeVaults: number;
      frozenVaults: number;
    };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  start(withTutorial?: boolean): void;
  selectNode(nodeId: string | null): void;
  dismissModal(): void;
  advancePrep(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
