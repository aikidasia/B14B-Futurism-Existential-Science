import type { CivicProgram, ExplanationDialog, RankingRound } from './types';

export const GLOSSARY: Record<string, { word: string; definition: string }> = {
  probability: {
    word: 'Probability',
    definition:
      'How likely an event is to happen in a given time—like rolling a 6 on a die (1 in 6) or facing a hazard in a year.',
  },
  availabilityBias: {
    word: 'Headline Bias (Availability Bias)',
    definition:
      'When dramatic news stories make rare dangers feel much more common than quiet, everyday risks.',
  },
  costEffectiveness: {
    word: 'Cost-Effectiveness',
    definition:
      'How many real lives or benefits each dollar saves—getting the biggest impact from a limited budget.',
  },
  diminishingReturns: {
    word: 'Diminishing Returns',
    definition:
      'Spending the first dollars on a smart program saves lots of lives, while extra dollars later save fewer and fewer.',
  },
  annualImpact: {
    word: 'Annual Impact',
    definition:
      'The total number of people affected worldwide in a typical year, based on verified public health records.',
  },
};

export const RANKING_ROUNDS: RankingRound[] = [
  {
    id: 'round-1-tutorial',
    year: 1,
    roundNumber: 1,
    title: 'Practice Round: Ocean vs. Backyard',
    subtitle:
      'Put the BIGGEST real-world annual risk at #1 (top) and the smallest at #2 (bottom).',
    isTutorial: true,
    items: [
      {
        id: 'shark',
        name: 'Shark Attacks',
        shortName: 'Sharks',
        icon: 'assets/sprites/icon_shark.png',
        annualDeaths: 10,
        annualLabel: '~10 / year',
        mediaFear: 92,
        oddsSummary: 'About 1 in 4,000,000 beachgoers',
        factNote:
          'Shark encounters make front-page headlines worldwide, yet fewer than a dozen fatal attacks happen each year.',
        category: 'vivid',
      },
      {
        id: 'mosquito',
        name: 'Mosquito-Borne Illness',
        shortName: 'Mosquitoes',
        icon: 'assets/sprites/icon_mosquito.png',
        annualDeaths: 700000,
        annualLabel: '~700,000 / year',
        mediaFear: 34,
        oddsSummary: '70,000× more deadly than sharks',
        factNote:
          'Tiny mosquitoes spread malaria and dengue to millions of families, making them one of the highest-risk animals on Earth.',
        category: 'quiet',
      },
    ],
  },
  {
    id: 'round-2-travel-health',
    year: 1,
    roundNumber: 2,
    title: 'Round 2: Skies, Roads & Hearts',
    subtitle:
      'Rank all three hazards from HIGHEST (#1) to LOWEST (#3) annual global deaths.',
    items: [
      {
        id: 'plane',
        name: 'Commercial Plane Crashes',
        shortName: 'Plane Crashes',
        icon: 'assets/sprites/icon_plane.png',
        annualDeaths: 300,
        annualLabel: '~300 / year',
        mediaFear: 88,
        oddsSummary: 'Safest long-distance travel ever built',
        factNote:
          'Strict safety checklists and pilot training make commercial flying thousands of times safer than driving.',
        category: 'vivid',
      },
      {
        id: 'car',
        name: 'Road Traffic Crashes',
        shortName: 'Traffic Crashes',
        icon: 'assets/sprites/icon_car.png',
        annualDeaths: 1200000,
        annualLabel: '~1.2M / year',
        mediaFear: 62,
        oddsSummary: '4,000× higher than plane crashes',
        factNote:
          'Everyday road trips feel familiar, yet safer crosswalks, bike lanes, and seatbelts save hundreds of thousands of lives.',
        category: 'quiet',
      },
      {
        id: 'heart',
        name: 'Heart Health Conditions',
        shortName: 'Heart Health',
        icon: 'assets/sprites/icon_heart.png',
        annualDeaths: 18000000,
        annualLabel: '~18M / year',
        mediaFear: 38,
        oddsSummary: 'The #1 health risk worldwide',
        factNote:
          'Heart conditions rarely make breaking news, yet walkable parks, healthy food, and checkups have massive impact.',
        category: 'quiet',
      },
    ],
    conceptDialog: {
      id: 'headline-bias',
      badge: 'NEW CONCEPT',
      title: 'Why Rare Events Feel Scarier',
      body: 'When a rare event is vivid and sudden, news channels replay it all week. Quiet daily risks happen slowly in the background, so our brains underestimate them.',
      term: GLOSSARY.availabilityBias,
      tip: 'Look past the scary headline—ask how many people face this risk every single day.',
      buttonLabel: 'Rank 3 Cards',
    },
  },
  {
    id: 'round-3-weather-air',
    year: 2,
    roundNumber: 3,
    title: 'Round 3: Sky & Atmosphere',
    subtitle:
      'Compare dramatic weather shocks against invisible air quality risks (#1 = highest).',
    items: [
      {
        id: 'lightning',
        name: 'Lightning Strikes',
        shortName: 'Lightning',
        icon: 'assets/sprites/icon_lightning.png',
        annualDeaths: 4000,
        annualLabel: '~4,000 / year',
        mediaFear: 74,
        oddsSummary: 'Rare, bright, and easy to remember',
        factNote:
          'Going indoors during thunder lowers lightning risk almost to zero—making it far rarer than air pollution.',
        category: 'vivid',
      },
      {
        id: 'storm',
        name: 'Extreme Storms & Floods',
        shortName: 'Extreme Storms',
        icon: 'assets/sprites/icon_storm.png',
        annualDeaths: 15000,
        annualLabel: '~15,000 / year',
        mediaFear: 84,
        oddsSummary: 'Early warnings cut storm harm sharply',
        factNote:
          'Hurricanes and floods dominate TV coverage, and modern weather alerts have helped reduce deaths dramatically.',
        category: 'vivid',
      },
      {
        id: 'air',
        name: 'Outdoor Air Pollution',
        shortName: 'Air Pollution',
        icon: 'assets/sprites/icon_air_pollution.png',
        annualDeaths: 4200000,
        annualLabel: '~4.2M / year',
        mediaFear: 41,
        oddsSummary: 'Over 1,000× deadlier than lightning',
        factNote:
          'Tiny invisible smoke and exhaust particles affect lungs and hearts every day—clean air filters save millions.',
        category: 'quiet',
      },
    ],
    conceptDialog: {
      id: 'year-2-brief',
      badge: 'YEAR 2 BRIEFING',
      title: 'Invisible Risks in the Air',
      body: 'Welcome to Year 2! Your city report inspired residents to look closer at risks they cannot see—like air quality and daily movement habits.',
      term: GLOSSARY.annualImpact,
      tip: 'Compare dramatic weather events with slow, everyday environmental hazards.',
      buttonLabel: 'Start Year 2',
    },
  },
  {
    id: 'round-4-habits-germs',
    year: 2,
    roundNumber: 4,
    title: 'Round 4: Daily Habits vs. Headlines',
    subtitle:
      'Final 4-card challenge! Rank from HIGHEST (#1) to LOWEST (#4) annual global impact.',
    items: [
      {
        id: 'shark-r4',
        name: 'Shark Attacks',
        shortName: 'Sharks',
        icon: 'assets/sprites/icon_shark.png',
        annualDeaths: 10,
        annualLabel: '~10 / year',
        mediaFear: 92,
        oddsSummary: 'Tiny probability, huge movie fame',
        factNote:
          'Even compared with seasonal germs and daily sitting habits, shark attacks stay at the very bottom of the chart.',
        category: 'vivid',
      },
      {
        id: 'flu',
        name: 'Seasonal Flu',
        shortName: 'Seasonal Flu',
        icon: 'assets/sprites/icon_flu.png',
        annualDeaths: 400000,
        annualLabel: '~400,000 / year',
        mediaFear: 52,
        oddsSummary: 'Preventable with clinics & handwashing',
        factNote:
          'Community flu clinics and clean air in schools protect vulnerable kids and grandparents every winter.',
        category: 'quiet',
      },
      {
        id: 'mosquito-r4',
        name: 'Mosquito-Borne Illness',
        shortName: 'Mosquitoes',
        icon: 'assets/sprites/icon_mosquito.png',
        annualDeaths: 700000,
        annualLabel: '~700,000 / year',
        mediaFear: 34,
        oddsSummary: 'Bed nets & drainage cut cases fast',
        factNote:
          'Simple, low-cost tools like window screens and wetland drainage stop mosquito illness before it starts.',
        category: 'quiet',
      },
      {
        id: 'sedentary',
        name: 'Sedentary Habits (Low Activity)',
        shortName: 'Low Activity',
        icon: 'assets/sprites/icon_sedentary.png',
        annualDeaths: 3200000,
        annualLabel: '~3.2M / year',
        mediaFear: 26,
        oddsSummary: 'Quiet daily habit with huge health weight',
        factNote:
          'Sitting all day never triggers an alarm bell, yet safe bike paths, recess, and walkable parks add years to life.',
        category: 'quiet',
      },
    ],
  },
];

export const CITY_BUDGET_DIALOG_Y1: ExplanationDialog = {
  id: 'city-map-unlock',
  badge: 'CITY MAP UNLOCKED',
  title: 'Harborview Civic Safety Budget',
  body: 'Now put your calibrated radar to work! Harborview City has $100M to protect residents this year. Tap any district pin on the map (or use the + / − controls) to invest funds where each dollar saves the MOST real lives.',
  term: GLOSSARY.costEffectiveness,
  tip: 'Watch the "Lives Saved" bars and district rings turn green as you fund high-impact programs!',
  buttonLabel: 'Open City Map',
};

export const CITY_BUDGET_DIALOG_Y2: ExplanationDialog = {
  id: 'diminishing-returns-unlock',
  badge: 'NEW SYSTEM UNLOCKED',
  title: 'Diminishing Returns & Full City Grid',
  body: 'All 5 Harborview districts are now open! Notice that putting all $100M into a single program hits diminishing returns—spreading your budget across the top quiet-risk programs saves even more lives.',
  term: GLOSSARY.diminishingReturns,
  tip: 'Watch the "Next $10M saves" readout on each program to squeeze every life out of your $100M budget.',
  buttonLabel: 'Allocate Year 2 Funds',
};

export const CIVIC_PROGRAMS: CivicProgram[] = [
  {
    id: 'heart-parks',
    name: 'Heart Health & Walkable Parks',
    district: 'Central Park & Clinic',
    icon: 'assets/sprites/icon_heart.png',
    mapX: 52,
    mapY: 47,
    baseLivesPerMillion: 56,
    decayRate: 0.72,
    maxRecommendedM: 40,
    mediaBuzz: 'Low',
    description:
      'Builds shaded walking/bike trails, free blood-pressure clinics, and active schoolyards.',
    impactLabel: 'Heart & Activity Risk',
    availableFromYear: 1,
  },
  {
    id: 'mosquito-nets',
    name: 'Mosquito Nets & Drainage',
    district: 'Riverbank Wetlands',
    icon: 'assets/sprites/icon_mosquito.png',
    mapX: 19,
    mapY: 28,
    baseLivesPerMillion: 44,
    decayRate: 0.7,
    maxRecommendedM: 30,
    mediaBuzz: 'Low',
    description:
      'Drains standing floodwater and distributes window screens and bed nets near the river.',
    impactLabel: 'Mosquito-Borne Illness',
    availableFromYear: 1,
  },
  {
    id: 'air-filters',
    name: 'Clean Air Filters',
    district: 'Highway & Industrial Zone',
    icon: 'assets/sprites/icon_air_pollution.png',
    mapX: 82,
    mapY: 22,
    baseLivesPerMillion: 48,
    decayRate: 0.71,
    maxRecommendedM: 30,
    mediaBuzz: 'Medium',
    description:
      'Installs factory scrubbers and HEPA clean-air filters in nearby schools and homes.',
    impactLabel: 'Outdoor Air Pollution',
    availableFromYear: 2,
  },
  {
    id: 'safe-streets',
    name: 'Safer Streets & Flu Clinics',
    district: 'Downtown & Schools',
    icon: 'assets/sprites/icon_car.png',
    mapX: 77,
    mapY: 73,
    baseLivesPerMillion: 34,
    decayRate: 0.74,
    maxRecommendedM: 30,
    mediaBuzz: 'Medium',
    description:
      'Adds protected crosswalks, calmer traffic speeds, and neighborhood seasonal flu clinics.',
    impactLabel: 'Traffic & Seasonal Flu',
    availableFromYear: 1,
  },
  {
    id: 'shark-buoys',
    name: 'Shark Warning Buoys',
    district: 'Sunny Cove Beach',
    icon: 'assets/sprites/icon_shark.png',
    mapX: 15,
    mapY: 76,
    baseLivesPerMillion: 0.45,
    decayRate: 0.62,
    maxRecommendedM: 10,
    mediaBuzz: 'High',
    description:
      'High-tech beach sonar drones that get glowing TV news coverage—but shark attacks are already ultra-rare.',
    impactLabel: 'Shark Attacks (Rare)',
    availableFromYear: 1,
  },
];

/**
 * Computes lives saved for a program given funding in millions ($M),
 * using a concave diminishing-returns curve: base * (funding ^ decayRate) * scale.
 */
export function computeLivesSaved(program: CivicProgram, millions: number): number {
  if (millions <= 0) return 0;
  // Normalize so $10M gives ~10 * baseLivesPerMillion * 0.65, smoothly concave
  const raw = program.baseLivesPerMillion * Math.pow(millions, program.decayRate) * 2.15;
  return Math.round(raw);
}

/**
 * Computes marginal lives saved if we invest the next `stepM` ($10M) into this program.
 */
export function computeMarginalLives(
  program: CivicProgram,
  currentM: number,
  stepM = 10,
): number {
  return computeLivesSaved(program, currentM + stepM) - computeLivesSaved(program, currentM);
}

/**
 * Computes the theoretical optimal lives saved for a given year's available programs
 * and total budget (in $10M steps) using greedy marginal allocation (exact for concave curves!).
 */
export function computeOptimalLives(programs: CivicProgram[], totalBudgetM: number, stepM = 10): number {
  const alloc: Record<string, number> = {};
  for (const p of programs) alloc[p.id] = 0;
  let rem = totalBudgetM;
  while (rem >= stepM) {
    let bestId = programs[0].id;
    let bestGain = -1;
    for (const p of programs) {
      const gain = computeMarginalLives(p, alloc[p.id], stepM);
      if (gain > bestGain) {
        bestGain = gain;
        bestId = p.id;
      }
    }
    alloc[bestId] += stepM;
    rem -= stepM;
  }
  return programs.reduce((sum, p) => sum + computeLivesSaved(p, alloc[p.id]), 0);
}
