export type GameScreen = 'title' | 'treaty' | 'playing' | 'summary' | 'gameover';

export type QuotaChoice = 'open' | 'moderate' | 'strict';

export interface PlayerFleetState {
  id: 1 | 2;
  name: string;
  coins: number;
  seasonCatch: number;
  totalCatch: number;
  festivalPoints: number;
  vote: QuotaChoice;
  ready: boolean;
  offenses: number;
  violatedThisSeason: boolean;
  restricted: boolean; // true if 3rd+ offense restricts boat speed/net next season
  x: number;
  y: number;
  angle: number;
}

export interface TreatyConfig {
  activeQuota: QuotaChoice;
  quotaLimitPerFleet: number; // Infinity for open access
  monitoringEnabled: boolean;
  sanctuaries: number; // 0..3
  agreed: boolean;
}

export interface SeasonRecord {
  season: number;
  startStock: number;
  endStockBeforeGrowth: number;
  regrowth: number;
  endStockAfterGrowth: number;
  p1Catch: number;
  p2Catch: number;
  quotaUsed: QuotaChoice;
  monitoring: boolean;
  sanctuaries: number;
  trustAfter: number;
}

export interface EduPopup {
  id: string;
  tag: string;
  title: string;
  body: string;
  vocab: string;
  isTutorial?: boolean;
  stepIndex?: number;
  totalSteps?: number;
}

export interface SimulationState {
  screen: GameScreen;
  season: number;
  maxSeasons: number;
  jubileeActive: boolean;
  stock: number;
  baseCarryingCapacity: number;
  trust: number; // 0..100
  seasonTimeLeft: number;
  seasonDuration: number;
  players: [PlayerFleetState, PlayerFleetState];
  treaty: TreatyConfig;
  history: SeasonRecord[];
  seenPopups: Record<string, boolean>;
  score: number;
  activeTouchFleet: 1 | 2;
  lastSanctionMessages: string[];
}

export interface GameHandle {
  state: {
    screen: string;
    score: number;
    lives: number;
    season: number;
    stock: number;
    trust: number;
    jubileeActive: boolean;
    player: { x: number; y: number };
    [key: string]: unknown;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame?: () => void;
  launchSeason?: () => void;
  triggerJubileeForTest?: () => void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
