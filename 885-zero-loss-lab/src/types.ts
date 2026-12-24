export type CoolantType = 'LN2' | 'LHe';

export type GameScreen = 'title' | 'playing' | 'gameover';

export interface MaterialSpec {
  id: string;
  name: string;
  formula: string;
  tcK: number; // Critical temperature in Kelvin (0 if fake)
  hcT: number; // Critical magnetic field at 0 K in Tesla
  baseResistanceOhm: number; // Room-temp resistance in Ohms
  minFakeResistanceOhm?: number; // For hyped non-superconductors
  isTrueSuperconductor: boolean;
  isHypedClaim?: boolean;
  costRp: number;
  rewardRp: number;
  requiredRigTier: number;
  coolingSensitivity: number; // Higher = more prone to thermal shock if cooled too fast
  description: string;
  realWorldUse: string;
  claimNote: string;
}

export interface RigSpec {
  tier: number;
  name: string;
  shortName: string;
  maxFieldT: number;
  coolingPower: number;
  stabilityBonus: number;
  requiredPublished: number;
  description: string;
  realWorldNote: string;
}

export interface ConceptEntry {
  id: string;
  title: string;
  plainSummary: string;
  realWorldConnection: string;
}

export interface ChecklistState {
  zeroResistanceTimer: number;
  zeroResistancePassed: boolean;
  meissnerTimer: number;
  meissnerPassed: boolean;
  stabilityTimer: number;
  stabilityPassed: boolean;
  // For hyped non-superconductor skepticism evidence:
  testedColdEnough: boolean;
  testedHighField: boolean;
  readyToSubmit: boolean;
}

export interface SaveData {
  schemaVersion: number;
  researchPoints: number;
  unlockedMaterials: string[];
  completedMaterials: string[]; // Verified or debunked
  publishedCount: number;
  rigTier: number;
  seenConcepts: string[];
  tutorialStep: number; // 0..3 (3 = complete)
  muted: boolean;
}

export interface LabSimState {
  screen: GameScreen;
  materialId: string;
  rigTier: number;
  coolant: CoolantType;
  coolingValve: number; // 0..100
  targetFieldT: number; // 0..rig.maxFieldT
  temperatureK: number; // 4..295
  magneticFieldT: number; // 0..rig.maxFieldT
  currentHcT: number; // Hc(T) at current T
  resistanceOhm: number;
  thermalStability: number; // 0..100
  isSuperconducting: boolean;
  levitationHeight: number; // 0..1
  carriageXOffset: number; // -1..1 frictionless glide
  carriageVelocity: number;
  quenchFlash: number; // 0..1
  quenchCount: number;
  stabilizePulse: number; // 0..1
  activeDragTool: 'none' | 'cryo' | 'flux' | 'stabilizer';
  dragToolIntensity: number; // 0..1
  checklist: ChecklistState;
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    score: number;
    lives: number;
    player: {
      materialId: string;
      temperatureK: number;
      magneticFieldT: number;
      resistanceOhm: number;
      thermalStability: number;
      isSuperconducting: boolean;
      levitationHeight: number;
      rigTier: number;
      publishedCount: number;
      tutorialStep: number;
    };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startLab(): void;
  selectMaterial(id: string): void;
  setCooling(valve: number, coolant?: CoolantType): void;
  setField(tesla: number): void;
  submitFinding(): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
