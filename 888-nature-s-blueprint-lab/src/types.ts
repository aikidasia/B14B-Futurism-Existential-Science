export type MissionId = 'train' | 'ship' | 'tower' | 'solar';

export type BioId = 'kingfisher' | 'shark' | 'termite' | 'lotus';

export type GameScreen = 'title' | 'playing' | 'gameover';

export type LabPhase = 'title' | 'match' | 'tunnel' | 'victory';

export interface SliderParam {
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  initial: number;
  targetMin: number;
  targetMax: number;
  ideal: number;
}

export interface GaugeMetric {
  label: string;
  unit: string;
  value: number;
  min: number;
  max: number;
  targetText: string;
  inTarget: boolean;
  /** 0 = worst, 1 = optimal */
  quality: number;
}

export interface TunnelResult {
  metric1: GaugeMetric;
  metric2: GaugeMetric;
  allInTarget: boolean;
  /** Overall prototype efficiency 0..1 */
  efficiency: number;
  diagnosticTip: string;
}

export interface ConceptEntry {
  id: string;
  eyebrow: string;
  title: string;
  definition: string;
  realWorldExample: string;
}

export interface BioSpecimen {
  id: BioId;
  name: string;
  shortTrait: string;
  spritePath: string;
  textureKey: string;
}

export interface MissionConfig {
  index: number;
  id: MissionId;
  title: string;
  labName: string;
  bottleneckTitle: string;
  bottleneckDesc: string;
  bottleneckGoal: string;
  correctBio: BioId;
  wrongHints: Record<BioId, string>;
  matchSuccessMsg: string;
  techSpritePath: string;
  techTextureKey: string;
  badgeTitle: string;
  badgeImgPath: string;
  badgeSummary: string;
  realWorldFact: string;
  introConceptId: string;
  tunnelConceptId: string;
  param1: SliderParam;
  param2: SliderParam;
  evaluate: (p1: number, p2: number) => TunnelResult;
}

export interface SaveData {
  schemaVersion: number;
  earnedBadges: MissionId[];
  unlockedMissions: number[];
  seenConcepts: string[];
  tutorialDone: boolean;
  muted: boolean;
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    phase: LabPhase;
    missionIndex: number;
    missionId: MissionId;
    score: number;
    lives: number;
    earnedBadges: MissionId[];
    inTargetZone: boolean;
    param1: number;
    param2: number;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startMission(index: number): void;
  selectBio(bioId: BioId): void;
  setParams(p1: number, p2: number): void;
  runPatentTest(): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
