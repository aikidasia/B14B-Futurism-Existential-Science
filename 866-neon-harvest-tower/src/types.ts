export type CropId = 'lettuce' | 'basil' | 'strawberry' | 'wheat' | 'rice';
export type SlotType = 'indoor' | 'outdoor';
export type SpectrumId = 'standard' | 'eco' | 'turbo' | 'dim';
export type RooftopModuleId = 'solar' | 'rainwater' | 'classroom';
export type ConceptId =
  | 'aeroponics'
  | 'led_spectrum'
  | 'grains_sunlight'
  | 'wrong_system'
  | 'grid_spike'
  | 'maintenance'
  | 'school_visit'
  | 'rooftop_modules';

export interface CropDef {
  id: CropId;
  name: string;
  shortName: string;
  spriteKey: string;
  spritePath: string;
  idealSystem: SlotType;
  plantCost: number;
  growSeconds: number;
  baseKwIndoor: number;
  waterSavedPctIndoor: number;
  waterSavedPctOutdoor: number;
  caloriesYield: number;
  creditsYield: number;
  satisfactionBonus: number;
  summary: string;
}

export interface SpectrumDef {
  id: SpectrumId;
  name: string;
  shortName: string;
  speedMult: number;
  kwMult: number;
  upgradeCost: number;
  glowColor: number;
  description: string;
}

export interface RooftopModuleDef {
  id: RooftopModuleId;
  name: string;
  spriteKey: string;
  requiredSatisfaction: number;
  cost: number;
  benefitText: string;
}

export interface FarmSlot {
  id: string;
  label: string;
  type: SlotType;
  unlocked: boolean;
  unlockCost: number;
  cropId: CropId | null;
  growth: number; // 0 to 1
  spectrum: SpectrumId;
  ecoUnlocked: boolean;
  pumpHealth: number; // 0 to 100 (indoor only)
  isMismatch: boolean;
}

export interface ScenarioDef {
  id: number;
  name: string;
  description: string;
  targetFood: number;
  targetSatisfaction: number;
  minWaterSaved: number;
  requiredModules: number;
}

export interface ConceptDef {
  id: ConceptId;
  badge: string;
  title: string;
  explanation: string;
  realWorld: string;
}

export interface GridSpikeState {
  active: boolean;
  timeRemaining: number;
  capacityDropKw: number;
  batteryBoostRemaining: number;
}

export interface SimStateSnapshot {
  screen: 'title' | 'playing' | 'gameover';
  paused: boolean;
  speedMultiplier: number;
  elapsedSeconds: number;
  scenarioIndex: number;
  scenarioName: string;
  endlessMode: boolean;
  score: number;
  lives: number;
  waterSavedPct: number;
  ledLoadKw: number;
  gridCapacityKw: number;
  isBrownout: boolean;
  foodSecurity: number;
  targetFood: number;
  satisfaction: number;
  credits: number;
  deliveriesCompleted: number;
  schoolVisitCooldown: number;
  selectedSlotId: string;
  tutorialStep: number; // 0..3 active, 4 = complete
  slots: FarmSlot[];
  unlockedModules: RooftopModuleId[];
  gridSpike: GridSpikeState;
  player: {
    selectedSlotId: string;
    deliveries: number;
    credits: number;
  };
}

export interface GameHandle {
  state: SimStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  selectSlot(slotId: string): void;
  plantCrop(slotId: string, cropId: CropId): boolean;
  harvestSlot(slotId: string): boolean;
  setSpectrum(slotId: string, spectrum: SpectrumId): boolean;
  tuneUpSlot(slotId: string): boolean;
  triggerGridSpikeForTest(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
