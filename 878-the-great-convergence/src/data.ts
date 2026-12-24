import {
  GlossaryEntry,
  HurdleEvent,
  LeverId,
  RegionId,
  RegionState,
  SimulationState,
} from './types';

export const REGION_ORDER: RegionId[] = ['ssa', 'sa', 'eap', 'lac', 'mena'];

export const CONVERGENCE_TARGETS = {
  extremePovertyMax: 15, // down from ~38% in 1990
  lifeExpectancyMin: 72, // up from ~62y in 1990
  girlsSchoolingMin: 85, // up from ~62% in 1990
};

export interface LeverMeta {
  id: LeverId;
  name: string;
  icon: string;
  shortDesc: string;
  glossaryId: string;
  accent: string;
}

export const LEVERS: LeverMeta[] = [
  {
    id: 'schooling',
    name: "Girls' Schooling",
    icon: '🎓',
    shortDesc: 'Boosts literacy, long-term income & compounding progress',
    glossaryId: 'girls_schooling',
    accent: '#a78bfa',
  },
  {
    id: 'health',
    name: 'Immunization & Water',
    icon: '💉',
    shortDesc: 'Boosts child survival, life expectancy & outbreak defense',
    glossaryId: 'immunization',
    accent: '#2ee89a',
  },
  {
    id: 'solar',
    name: 'Micro-Solar & Banking',
    icon: '☀️',
    shortDesc: 'Leapfrogs power grids, lifts income & energy resilience',
    glossaryId: 'micro_solar',
    accent: '#fbbf24',
  },
];

export function createInitialRegions(): Record<RegionId, RegionState> {
  const mk = (
    id: RegionId,
    name: string,
    shortCode: string,
    color: string,
    glowColor: string,
    populationM: number,
    mapX: number,
    mapY: number,
    gdpPerCapita: number,
    lifeExpectancy: number,
    extremePoverty: number,
    girlsSchooling: number,
    immunization: number,
    microSolar: number,
    mobileBanking: number,
  ): RegionState => {
    const snap = {
      year: 1990,
      gdpPerCapita,
      lifeExpectancy,
      extremePoverty,
      girlsSchooling,
      immunization,
      microSolar,
      mobileBanking,
    };
    return {
      id,
      name,
      shortCode,
      color,
      glowColor,
      populationM,
      mapX,
      mapY,
      ...snap,
      history: [snap],
      leapfrogged: false,
      compoundingActive: false,
    };
  };

  return {
    ssa: mk(
      'ssa',
      'Sub-Saharan Africa',
      'AFR',
      '#ff6b6b',
      'rgba(255, 107, 107, 0.5)',
      510,
      0.53,
      0.60,
      1450,
      50.5,
      55,
      44,
      52,
      5,
      3,
    ),
    sa: mk(
      'sa',
      'South Asia',
      'SAS',
      '#fbbf24',
      'rgba(251, 191, 36, 0.5)',
      1130,
      0.69,
      0.47,
      1650,
      58.5,
      46,
      52,
      58,
      8,
      4,
    ),
    eap: mk(
      'eap',
      'East Asia & Pacific',
      'EAP',
      '#2ee89a',
      'rgba(46, 232, 154, 0.5)',
      1620,
      0.81,
      0.45,
      2400,
      67.5,
      52,
      74,
      76,
      14,
      8,
    ),
    lac: mk(
      'lac',
      'Latin America',
      'LAC',
      '#38bdf8',
      'rgba(56, 189, 248, 0.5)',
      440,
      0.27,
      0.62,
      6800,
      68.0,
      16,
      81,
      74,
      20,
      12,
    ),
    mena: mk(
      'mena',
      'Middle East & N. Africa',
      'MNA',
      '#a78bfa',
      'rgba(167, 139, 250, 0.5)',
      255,
      0.55,
      0.38,
      5200,
      64.5,
      9,
      66,
      72,
      14,
      9,
    ),
  };
}

export const GLOSSARY: GlossaryEntry[] = [
  {
    id: 'extreme_poverty',
    term: 'Extreme Poverty',
    shortDef: 'Living on less than about $2.15 per day, struggling to afford basic food, clean water, and shelter.',
    realWorldExample: 'Between 1990 and 2020, extreme poverty dropped from about 38% of the world to under 10%—over 1 billion people lifted out!',
  },
  {
    id: 'life_expectancy',
    term: 'Life Expectancy',
    shortDef: 'The average number of years a newborn baby is expected to live based on current health and safety conditions.',
    realWorldExample: 'Thanks to vaccines, clean water, and better clinics, global life expectancy rose from 64 years in 1990 to over 72 years today.',
  },
  {
    id: 'gdp_per_capita',
    term: 'Income (GDP per Capita)',
    shortDef: 'A region’s total economic output divided by its population—a rough guide to average income and resources per person.',
    realWorldExample: 'When families have electricity, roads, and education, small businesses grow and incomes climb.',
  },
  {
    id: 'girls_schooling',
    term: "Girls' Schooling & Compounding",
    shortDef: 'Ensuring girls finish primary and secondary school. Educated girls earn higher incomes and raise healthier, better-educated kids.',
    realWorldExample: 'World Bank studies show every extra year of secondary school can raise a girl’s future earnings by 10–20%—creating a compounding ripple effect!',
  },
  {
    id: 'immunization',
    term: 'Immunization & Clean Water',
    shortDef: 'Vaccines teach the immune system to fight deadly diseases before they spread, while clean water stops waterborne illness.',
    realWorldExample: 'Routine childhood vaccines save an estimated 3.5 to 5 million young lives every single year.',
  },
  {
    id: 'micro_solar',
    term: 'Micro-Solar & Mobile Leapfrogging',
    shortDef: 'Skipping expensive old technology (like giant power lines or brick bank branches) by jumping straight to rooftop solar panels and mobile-phone banking.',
    realWorldExample: 'In Kenya and across East Africa, mobile money apps and pay-as-you-go home solar brought electricity and banking to millions of rural homes in just a decade.',
  },
  {
    id: 'emergency_reserve',
    term: 'Emergency Reserve',
    shortDef: 'Unspent aid credits kept ready as a safety cushion so droughts, outbreaks, or price spikes do not wipe out years of progress.',
    realWorldExample: 'Development banks maintain rapid-response crisis funds so countries can buy vaccines or food supplies immediately during shocks.',
  },
  {
    id: 'cost_effectiveness',
    term: 'Cost-Effectiveness (ROI)',
    shortDef: 'How much human progress each credit buys. Early investments in underserved regions often produce the biggest breakthroughs per dollar!',
    realWorldExample: 'A $2 vaccine or $5 mosquito net can save a life—one of the highest-impact investments in human history.',
  },
];

export const HURDLE_TEMPLATES: Array<{
  id: string;
  title: string;
  kicker: string;
  description: (regionName: string) => string;
  preferredRegions: RegionId[];
  resilienceLever: LeverId;
  resilienceThreshold: number;
  resilienceLabel: string;
  reserveCost: number;
}> = [
  {
    id: 'outbreak',
    title: 'Regional Health Outbreak',
    kicker: 'Public Health Hurdle',
    description: (r) =>
      `A fast-spreading seasonal outbreak hits clinics in ${r}. Without rapid support, life expectancy gains could stall this turn.`,
    preferredRegions: ['ssa', 'sa'],
    resilienceLever: 'health',
    resilienceThreshold: 72,
    resilienceLabel: 'High Immunization Network (≥72%)',
    reserveCost: 2,
  },
  {
    id: 'energy_spike',
    title: 'Global Energy Price Spike',
    kicker: 'Infrastructure Hurdle',
    description: (r) =>
      `Imported fuel prices surge across ${r}, raising costs for local clinics, schools, and small farms.`,
    preferredRegions: ['sa', 'eap', 'lac', 'mena'],
    resilienceLever: 'solar',
    resilienceThreshold: 40,
    resilienceLabel: 'Off-Grid Micro-Solar Shield (≥40%)',
    reserveCost: 2,
  },
  {
    id: 'drought',
    title: 'Severe Regional Drought',
    kicker: 'Climate & Food Hurdle',
    description: (r) =>
      `Delayed rains shrink harvests in ${r}, putting rural families at risk of slipping back into extreme poverty.`,
    preferredRegions: ['ssa', 'mena', 'sa'],
    resilienceLever: 'solar',
    resilienceThreshold: 35,
    resilienceLabel: 'Mobile Banking Relief Transfers (≥35%)',
    reserveCost: 3,
  },
  {
    id: 'supply_shock',
    title: 'Supply Chain Disruption',
    kicker: 'Economic Hurdle',
    description: (r) =>
      `Port delays and trade slowdowns squeeze household incomes and school supplies in ${r}.`,
    preferredRegions: ['eap', 'lac', 'mena'],
    resilienceLever: 'schooling',
    resilienceThreshold: 78,
    resilienceLabel: 'Skilled Workforce Adaptation (≥78%)',
    reserveCost: 2,
  },
];

export function buildHurdleEvent(
  templateIdx: number,
  state: SimulationState,
): HurdleEvent {
  const tpl = HURDLE_TEMPLATES[templateIdx % HURDLE_TEMPLATES.length];
  // Pick a target region from preferred list
  const targetRegionId =
    tpl.preferredRegions[(state.turn + templateIdx) % tpl.preferredRegions.length];
  const region = state.regions[targetRegionId];

  return {
    id: `${tpl.id}_${state.year}`,
    title: tpl.title,
    kicker: tpl.kicker,
    description: tpl.description(region.name),
    targetRegionId,
    choices: [
      {
        id: 'use_reserve',
        title: `🛡️ Deploy Emergency Reserve (-${tpl.reserveCost} Reserve)`,
        subtitle: `Fully shields ${region.name} and boosts resilience (+2% immunization & micro-solar).`,
        reserveCost: tpl.reserveCost,
        effectSummary: 'Full protection + resilience boost',
        apply: (st, rid) => {
          st.emergencyReserve = Math.max(0, st.emergencyReserve - tpl.reserveCost);
          st.regions[rid].immunization = Math.min(99, st.regions[rid].immunization + 2);
          st.regions[rid].microSolar = Math.min(98, st.regions[rid].microSolar + 2);
          st.crisesWeathered += 1;
          st.score += 45;
        },
      },
      {
        id: 'use_resilience',
        title: `⚡ Activate Local Resilience (0 Reserve)`,
        subtitle: `Requires ${tpl.resilienceLabel} in ${region.name}. Turns a crisis into a leapfrog moment!`,
        reserveCost: 0,
        requiresLever: {
          lever: tpl.resilienceLever,
          minPct: tpl.resilienceThreshold,
          label: tpl.resilienceLabel,
        },
        effectSummary: 'Zero cost, zero damage + bonus score',
        apply: (st, rid) => {
          st.regions[rid].gdpPerCapita = Math.round(st.regions[rid].gdpPerCapita * 1.04);
          st.crisesWeathered += 1;
          st.score += 75;
        },
      },
      {
        id: 'absorb',
        title: '📉 Absorb the Shock (0 Reserve)',
        subtitle: `Keep your reserves, but ${region.name} suffers a temporary setback (-4% GDP, +2.5% poverty).`,
        reserveCost: 0,
        effectSummary: 'Temporary setback in region',
        apply: (st, rid) => {
          const r = st.regions[rid];
          r.gdpPerCapita = Math.max(600, Math.round(r.gdpPerCapita * 0.96));
          r.extremePoverty = Math.min(80, +(r.extremePoverty + 2.5).toFixed(1));
          r.lifeExpectancy = Math.max(45, +(r.lifeExpectancy - 0.6).toFixed(1));
        },
      },
    ],
  };
}

export const TUTORIAL_STEPS = [
  {
    step: 1,
    badge: 'STEP 1 OF 3 • READ THE CHART',
    text: 'Each bubble is a world region! Further right = higher income, higher up = longer life expectancy. Click or tap any bubble (or region tab) to inspect its data.',
  },
  {
    step: 2,
    badge: 'STEP 2 OF 3 • INVEST AID',
    text: "Use the + buttons to invest Aid Credits in Girls' Schooling, Immunization, or Micro-Solar. Any unspent credits automatically go into your 🛡️ Emergency Reserve!",
  },
  {
    step: 3,
    badge: 'STEP 3 OF 3 • LAUNCH PROGRESS',
    text: 'Ready? Click "Advance 5 Years →" to watch the glowing green growth curves shoot upward toward 2030!',
  },
];

export const REAL_WORLD_BENCHMARKS = {
  poverty1990: 38,
  povertyToday: 9,
  lifeExp1990: 64,
  lifeExpToday: 73,
  girlsSchool1990: 65,
  girlsSchoolToday: 89,
};
