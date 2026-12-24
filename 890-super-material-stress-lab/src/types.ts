export type MaterialId =
  | 'aerogel'
  | 'graphene'
  | 'spider_silk'
  | 'diamond'
  | 'carbon_fiber';

export type PropertyKey = 'tensile' | 'toughness' | 'density' | 'thermal';

export interface PropertyValues {
  tensile: number;   // 0..100 (Resistance to being pulled apart)
  toughness: number; // 0..100 (Energy absorbed before breaking/shattering)
  density: number;   // 0..100 (Weight per volume — LOWER is lighter)
  thermal: number;   // 0..100 (Heat blocking / thermal insulation)
}

export interface MaterialDef {
  id: MaterialId;
  name: string;
  shortName: string;
  cost: number;
  spriteKey: string;
  thumbPath: string;
  tagline: string;
  scienceFact: string;
  brittle?: boolean; // True for Industrial Diamond — shatters on impact!
  base: PropertyValues;
  min: PropertyValues;
  max: PropertyValues;
  conceptId?: string;
}

export interface SpecRule {
  prop: PropertyKey;
  op: 'gte' | 'lte';
  target: number;
  label: string;
}

export interface MissionDef {
  id: string;
  index: number;
  title: string;
  shortTitle: string;
  budget: number;
  payloadName: string;
  briefing: string;
  realWorldContext: string;
  specs: SpecRule[];
  impactHazard: number; // 0..100 (high impact shatters brittle materials)
  heatIntensity: number; // 0..100 (controls blowtorch thermal surge speed)
  recommendedHint: string;
  successFact: string;
  introConceptId?: string;
}

export interface ConceptDef {
  id: string;
  kicker: string;
  title: string;
  body: string;
  fact: string;
}

export type GameScreen = 'title' | 'playing' | 'gameover';
export type TestPhase = 'idle' | 'testing' | 'flare' | 'passed' | 'failed';

export interface ActiveTestResult {
  passed: boolean;
  reasonTitle: string;
  reasonBody: string;
  scienceNote: string;
  failureType?: 'shatter' | 'overheat' | 'spec_fail';
  pointsEarned: number;
}

export interface LabState {
  screen: GameScreen;
  missionIndex: number;
  credits: number;
  score: number;
  lives: number;
  ownedMaterials: MaterialId[];
  selectedMaterial: MaterialId | null;
  sliders: PropertyValues;
  testPhase: TestPhase;
  testProgress: number; // 0..1
  chamberTempC: number; // 22..1000
  flareActive: boolean;
  flareVented: boolean;
  flareTimer: number;
  balanceAngleDeg: number;
  completedMissions: number;
  seenConcepts: string[];
  tutorialDone: boolean;
  player: {
    selectedMaterial: MaterialId | null;
    credits: number;
    mission: number;
  };
}

export interface GameHandle {
  state: LabState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startLab(): void;
  selectOrBuyMaterial(id: MaterialId): boolean;
  setSlider(prop: PropertyKey, value: number): void;
  runStressTest(): void;
  triggerCryoVent(): void;
  skipTutorial(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
