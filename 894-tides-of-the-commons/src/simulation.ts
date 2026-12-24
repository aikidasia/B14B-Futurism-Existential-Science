import { QuotaChoice, SeasonRecord, SimulationState } from './types';

export const BASE_CARRYING_CAPACITY = 1000;
export const BASE_GROWTH_RATE = 0.52;
export const SANCTUARY_CAPACITY_BONUS = 100;
export const SANCTUARY_GROWTH_BONUS = 0.08;
export const MAX_SANCTUARIES = 3;
export const MONITORING_COST_PER_FLEET = 15;
export const SANCTUARY_COST = 35;
export const COIN_PER_FISH = 1;
export const SEASON_DURATION_SECONDS = 20;

export function createInitialState(): SimulationState {
  return {
    screen: 'title',
    season: 1,
    maxSeasons: 10,
    jubileeActive: false,
    stock: 600,
    baseCarryingCapacity: BASE_CARRYING_CAPACITY,
    trust: 100,
    seasonTimeLeft: SEASON_DURATION_SECONDS,
    seasonDuration: SEASON_DURATION_SECONDS,
    players: [
      {
        id: 1,
        name: 'Teal Fleet',
        coins: 50,
        seasonCatch: 0,
        totalCatch: 0,
        festivalPoints: 0,
        vote: 'moderate',
        ready: false,
        offenses: 0,
        violatedThisSeason: false,
        restricted: false,
        x: 320,
        y: 360,
        angle: 0,
      },
      {
        id: 2,
        name: 'Coral Fleet',
        coins: 50,
        seasonCatch: 0,
        totalCatch: 0,
        festivalPoints: 0,
        vote: 'moderate',
        ready: false,
        offenses: 0,
        violatedThisSeason: false,
        restricted: false,
        x: 680,
        y: 360,
        angle: 0,
      },
    ],
    treaty: {
      activeQuota: 'moderate',
      quotaLimitPerFleet: 65,
      monitoringEnabled: false,
      sanctuaries: 0,
      agreed: true,
    },
    history: [],
    seenPopups: {},
    score: 0,
    activeTouchFleet: 1,
    lastSanctionMessages: [],
  };
}

export function getEffectiveCapacity(sanctuaries: number): number {
  return BASE_CARRYING_CAPACITY + sanctuaries * SANCTUARY_CAPACITY_BONUS;
}

export function getEffectiveGrowthRate(sanctuaries: number): number {
  return BASE_GROWTH_RATE + sanctuaries * SANCTUARY_GROWTH_BONUS;
}

export function calculateRegrowth(stock: number, sanctuaries: number): number {
  if (stock <= 0) return 0;
  const K = getEffectiveCapacity(sanctuaries);
  const r = getEffectiveGrowthRate(sanctuaries);
  // Logistic growth with a slight Allee penalty when critically depleted (<80 fish)
  const allee = stock < 80 ? Math.max(0.25, stock / 80) : 1;
  const raw = r * stock * (1 - stock / K) * allee;
  return Math.max(0, Math.round(raw));
}

export function getMSY(sanctuaries: number): { stockAtMsy: number; maxYield: number } {
  const K = getEffectiveCapacity(sanctuaries);
  const r = getEffectiveGrowthRate(sanctuaries);
  return {
    stockAtMsy: Math.round(K / 2),
    maxYield: Math.round((r * K) / 4),
  };
}

export function getQuotaLimitForChoice(choice: QuotaChoice, sanctuaries: number): number {
  const { maxYield } = getMSY(sanctuaries);
  if (choice === 'open') return Infinity;
  if (choice === 'moderate') return Math.max(40, Math.round(maxYield * 0.46));
  return Math.max(25, Math.round(maxYield * 0.26));
}

export function resolveTreatyVotes(state: SimulationState): void {
  const [p1, p2] = state.players;
  if (p1.vote === p2.vote) {
    state.treaty.agreed = true;
    state.treaty.activeQuota = p1.vote;
  } else {
    // Disagreement defaults to Open Access — teaching that cooperation requires consensus!
    state.treaty.agreed = false;
    state.treaty.activeQuota = 'open';
  }
  state.treaty.quotaLimitPerFleet = getQuotaLimitForChoice(
    state.treaty.activeQuota,
    state.treaty.sanctuaries
  );
}

export function getWaterHealthRatio(state: SimulationState): number {
  const K = getEffectiveCapacity(state.treaty.sanctuaries);
  return Math.max(0, Math.min(1, state.stock / (K * 0.65)));
}

export function getWaterStatusLabel(state: SimulationState): string {
  const ratio = getWaterHealthRatio(state);
  if (state.stock <= 0) return 'Collapsed Bay';
  if (ratio >= 0.72) return 'Vibrant Turquoise';
  if (ratio >= 0.42) return 'Fair Coastal';
  if (ratio >= 0.2) return 'Murky Warning';
  return 'Critical Murk!';
}

export function finalizeSeason(
  state: SimulationState,
  startStock: number
): {
  record: SeasonRecord;
  sanctionMessages: string[];
  insight: string;
  insightTone: 'good' | 'warn' | 'danger';
  collapsed: boolean;
  triggeredJubilee: boolean;
} {
  const [p1, p2] = state.players;
  const sanctionMessages: string[] = [];
  const limit = state.treaty.quotaLimitPerFleet;
  let anyViolation = false;

  // Evaluate accountability & trust
  if (state.treaty.activeQuota !== 'open') {
    for (const p of state.players) {
      if (p.seasonCatch > limit) {
        anyViolation = true;
        if (state.treaty.monitoringEnabled) {
          p.offenses += 1;
          if (p.offenses === 1) {
            state.trust = Math.max(0, state.trust - 15);
            sanctionMessages.push(
              `${p.name} exceeded the ${limit}-fish quota (caught ${p.seasonCatch}). Graduated Sanction #1: Official Warning (-15% Trust).`
            );
          } else if (p.offenses === 2) {
            state.trust = Math.max(0, state.trust - 25);
            const fine = Math.min(p.coins, 40);
            p.coins -= fine;
            sanctionMessages.push(
              `${p.name} broke the quota again! Graduated Sanction #2: ${fine}-coin Fine (-25% Trust).`
            );
          } else {
            state.trust = Math.max(0, state.trust - 30);
            const fine = Math.min(p.coins, 50);
            p.coins -= fine;
            p.restricted = true;
            sanctionMessages.push(
              `${p.name} repeatedly broke the quota! Graduated Sanction #3: ${fine}-coin Fine & Restricted Nets next season (-30% Trust).`
            );
          }
        } else {
          // Unmonitored overfishing still erodes community trust silently
          state.trust = Math.max(0, state.trust - 12);
          sanctionMessages.push(
            `${p.name} quietly exceeded the quota without monitoring. Rumors erode Community Trust (-12%).`
          );
        }
      } else {
        // Respected quota -> clear previous restriction
        p.restricted = false;
      }
    }

    if (!anyViolation) {
      state.trust = Math.min(100, state.trust + 10);
    }
  } else {
    // Open access: clear restrictions, small trust dip if heavy harvest
    p1.restricted = false;
    p2.restricted = false;
    if (p1.seasonCatch + p2.seasonCatch > getMSY(state.treaty.sanctuaries).maxYield * 1.25) {
      state.trust = Math.max(0, state.trust - 10);
    }
  }

  const endStockBeforeGrowth = Math.max(0, Math.round(state.stock));
  const collapsed = endStockBeforeGrowth <= 0;
  const K = getEffectiveCapacity(state.treaty.sanctuaries);
  const regrowth = collapsed ? 0 : calculateRegrowth(endStockBeforeGrowth, state.treaty.sanctuaries);
  const endStockAfterGrowth = collapsed ? 0 : Math.min(K, endStockBeforeGrowth + regrowth);
  state.stock = endStockAfterGrowth;

  // Update cooperative score
  state.score =
    p1.coins +
    p2.coins +
    p1.festivalPoints +
    p2.festivalPoints +
    Math.round(state.stock * 0.5) +
    state.trust * 2;

  const record: SeasonRecord = {
    season: state.season,
    startStock,
    endStockBeforeGrowth,
    regrowth,
    endStockAfterGrowth,
    p1Catch: p1.seasonCatch,
    p2Catch: p2.seasonCatch,
    quotaUsed: state.treaty.activeQuota,
    monitoring: state.treaty.monitoringEnabled,
    sanctuaries: state.treaty.sanctuaries,
    trustAfter: state.trust,
  };
  state.history.push(record);
  state.lastSanctionMessages = sanctionMessages;

  // Trigger Endless Jubilee if completing Season 10 with a healthy bay!
  const triggeredJubilee = !collapsed && !state.jubileeActive && state.season >= state.maxSeasons;
  if (triggeredJubilee) {
    state.jubileeActive = true;
  }

  // Plain-language educational insight
  let insight = '';
  let insightTone: 'good' | 'warn' | 'danger' = 'good';
  const totalCatch = p1.seasonCatch + p2.seasonCatch;

  if (collapsed) {
    insightTone = 'danger';
    insight =
      'Fishery Collapse! Without enough breeding fish left in the bay, the population cannot recover. This is the classic Tragedy of the Commons — when open competition drains a shared resource faster than nature can renew it.';
  } else if (triggeredJubilee) {
    insightTone = 'good';
    insight =
      'Endless Jubilee Unlocked! You proved that cooperative quotas, transparent monitoring, and recovery zones can keep a shared coastal fishery thriving forever. Enjoy the Grand Coastal Festival and bonus Jubilee Boats!';
  } else if (endStockAfterGrowth < 220) {
    insightTone = 'danger';
    insight = `Dangerously low stock (${endStockAfterGrowth} fish)! The water has turned murky and regrowth dropped to only +${regrowth}. Try a Conservation Quota and fund a Marine Sanctuary next season!`;
  } else if (totalCatch > regrowth + 20) {
    insightTone = 'warn';
    insight = `Your fleets caught ${totalCatch} fish, but nature only regrew +${regrowth}. Harvesting faster than renewal shrinks the bay over time.`;
  } else {
    insightTone = 'good';
    insight = `Sustainable harvest! Your fleets caught ${totalCatch} fish and the bay naturally regrew +${regrowth} fish (ending at ${endStockAfterGrowth}). Great stewardship!`;
  }

  return { record, sanctionMessages, insight, insightTone, collapsed, triggeredJubilee };
}
