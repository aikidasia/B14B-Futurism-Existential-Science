export type BayId = 'cement' | 'steel' | 'ammonia' | 'aviation';

export type ScreenMode = 'title' | 'playing' | 'victory' | 'gameover';

export type QualityMode = 'rush' | 'standard' | 'precision';

export type MarketPhase = 'surplus' | 'normal' | 'spike';

export type ConceptId =
  | 'chemical_co2'
  | 'subpar_quality'
  | 'h2_market'
  | 'bank_loan'
  | 'rival_valve'
  | 'clean_upgrade';

export interface BayTierSpec {
  tier: 0 | 1 | 2;
  name: string;
  shortName: string;
  upgradeCost: number;
  co2PerBatch: number; // metric tons direct chemical CO2 per batch
  h2Required: number; // kg green H2 per batch
  basePayout: number; // $ earned at >= spec quality
  minQualitySpec: number; // minimum % structural strength / quality
  baseQuality: number; // inherent % quality before modifiers
  batchDuration: number; // seconds to complete a batch
  chemistryEquation: string;
  plainExplanation: string;
}

export interface BayDefinition {
  id: BayId;
  title: string;
  shortLabel: string;
  spriteKey: string;
  spritePath: string;
  accentColor: string;
  smokeOffsetX: number; // normalized offset inside cell (-0.5..0.5)
  smokeOffsetY: number; // normalized height from bottom (0..1)
  tiers: [BayTierSpec, BayTierSpec, BayTierSpec];
}

export interface BayRuntimeState {
  id: BayId;
  tier: 0 | 1 | 2;
  qualityMode: QualityMode;
  running: boolean;
  progress: number; // 0..1
  elapsed: number;
  duration: number;
  lastQuality: number;
  lastPayout: number;
  lastSubpar: boolean;
  batchesCompleted: number;
  activeH2Shortage: boolean;
  activeSabotageHit: boolean;
}

export interface LoanOffer {
  id: string;
  label: string;
  principal: number;
  interestRate: number; // e.g., 0.15 for 15%
  withholdRate: number; // e.g., 0.30 of future payouts
}

export interface SecurityTierSpec {
  level: 0 | 1 | 2;
  name: string;
  cost: number;
  blockChance: number; // 0..1
  h2Discount: number; // 0..0.15
  description: string;
}

export interface ConceptPopup {
  id: ConceptId;
  badge: string;
  title: string;
  summary: string;
  realWorldLink: string;
  tip: string;
}

export interface TutorialStep {
  step: number;
  title: string;
  body: string;
  highlightTarget?: string;
}

export interface GlossaryEntry {
  term: string;
  simpleMeaning: string;
  whyItMatters: string;
}

export interface PayoutEvent {
  bayId: BayId;
  grossPayout: number;
  loanWithheld: number;
  netPayout: number;
  quality: number;
  minSpec: number;
  subpar: boolean;
  co2Emitted: number;
}

export interface FoundrySnapshot {
  screen: ScreenMode;
  score: number;
  lives: number;
  capital: number;
  h2Stock: number;
  h2Capacity: number;
  h2TankLevel: number;
  h2Price: number;
  marketPhase: MarketPhase;
  marketHistory: number[];
  loanBalance: number;
  loansTaken: number;
  securityLevel: 0 | 1 | 2;
  valveSabotaged: boolean;
  valveSabotageTimer: number;
  totalCo2PerCycle: number;
  initialCo2PerCycle: number;
  co2ReductionPct: number;
  totalCo2Emitted: number;
  avgQuality: number;
  batchesCompleted: number;
  cycleTime: number;
  selectedBay: BayId;
  bays: Record<BayId, BayRuntimeState>;
  tutorialActive: boolean;
  tutorialStep: number;
  activePopup: ConceptPopup | null;
  player: {
    x: number;
    y: number;
    selectedBay: BayId;
    capital: number;
    h2Stock: number;
  };
}

export interface GameHandle {
  state: FoundrySnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  selectBay(bayId: BayId): void;
  runBatch(bayId?: BayId): boolean;
  upgradeBay(bayId?: BayId): boolean;
  buyH2(kg: number): boolean;
  takeLoan(principal: number): boolean;
  upgradeSecurity(): boolean;
  clearSabotage(): boolean;
  skipTutorial(): void;
  dismissPopup(): void;
  triggerSabotageForTest(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
