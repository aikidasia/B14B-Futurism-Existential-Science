import type { ConceptCard, EcosystemMilestone, ScenarioConfig, SaveData } from './types';

export const SCENARIOS: ScenarioConfig[] = [
  {
    id: 'lily-pond',
    index: 0,
    shortTitle: '1. Lily Pond',
    title: 'Lily-Pond Surprise',
    badge: 'Tutorial',
    isTutorial: true,
    prompt:
      'Lily pads double every day and cover 100% of the pond on Day 30. On what day was the pond half full (50%)?',
    unitSingular: 'Day',
    unitPlural: 'Days',
    yUnitLabel: 'Pond Coverage',
    xMin: 0,
    xMax: 31,
    defaultGuessX: 15,
    // At x = 30, y = 100%. So y(x) = 100 * 2^(x - 30).
    yStart: 100 * Math.pow(2, -30),
    doublingPeriod: 1,
    targetY: 50,
    trueTippingX: 29,
    yMax: 100,
    yLogMin: 0.01,
    linearSlope: 100 / 30,
    linearStart: 0,
    linearLabel: 'Linear Guess (+3.3%/day)',
    expLabel: 'Doubling Lily Pads',
    timeLimitSec: 0,
    postSimConcept: 'doubling-time',
    debriefExplanation:
      'Because the lily pads double every single day, going from 50% (half full) to 100% (completely full) takes just ONE final day! That means the pond hits 50% on Day 29—even though it looked less than 2% full back on Day 24.',
    debriefTakeaway:
      'Why our brains get tricked: We naturally picture steady, straight-line growth (guessing Day 15). Exponential growth hides quietly, then fills the whole pond in the last few doublings.',
    theme: 'pond',
    formatY: (v: number) => {
      if (v <= 0) return '0%';
      if (v >= 10) return `${Math.round(v)}%`;
      if (v >= 1) return `${v.toFixed(1)}%`;
      if (v >= 0.01) return `${v.toFixed(2)}%`;
      return '<0.01%';
    },
  },
  {
    id: 'viral-spread',
    index: 1,
    shortTitle: '2. Viral Spread',
    title: 'Viral Spread Threshold',
    badge: 'Health Lab',
    isTutorial: false,
    prompt:
      'A seasonal flu starts at 10 cases on Day 0 and doubles every 3 days. Local clinic capacity is 1,280 cases. On what day does it hit that tipping point?',
    unitSingular: 'Day',
    unitPlural: 'Days',
    yUnitLabel: 'Active Cases',
    xMin: 0,
    xMax: 25,
    defaultGuessX: 12,
    // 10 * 2^(x/3) = 1280 => 2^(x/3) = 128 = 2^7 => x = 21
    yStart: 10,
    doublingPeriod: 3,
    targetY: 1280,
    trueTippingX: 21,
    yMax: 2400,
    yLogMin: 10,
    linearSlope: 32,
    linearStart: 10,
    linearLabel: 'Linear Trend (+32/day)',
    expLabel: 'Doubling Cases (every 3d)',
    timeLimitSec: 45,
    introConcept: 'tipping-point',
    debriefExplanation:
      'Starting from 10 cases, seven doublings reach 1,280 (10 → 20 → 40 → 80 → 160 → 320 → 640 → 1,280). At 3 days per doubling, 7 × 3 = Day 21!',
    debriefTakeaway:
      'Real-World Link: Acting just 3 days earlier cuts the peak in half. In public health, recognizing doubling time early gives communities time to prepare before hospitals overflow.',
    theme: 'viral',
    formatY: (v: number) => {
      if (v >= 1000) return `${(v / 1000).toFixed(1)}k`;
      return `${Math.round(v)}`;
    },
  },
  {
    id: 'solar-breakthrough',
    index: 2,
    shortTitle: '3. Solar Grid',
    title: 'Solar-Panel Breakthrough',
    badge: 'Clean Tech',
    isTutorial: false,
    prompt:
      'Solar manufacturing doubles every 2 years, starting at 2% of grid power in Year 0. Try the Log Scale! In what year does solar cross 64% of the grid?',
    unitSingular: 'Year',
    unitPlural: 'Years',
    yUnitLabel: 'Grid Share',
    xMin: 0,
    xMax: 12,
    defaultGuessX: 6,
    // 2 * 2^(x/2) = 64 => 2^(x/2) = 32 = 2^5 => x = 10
    yStart: 2,
    doublingPeriod: 2,
    targetY: 64,
    trueTippingX: 10,
    yMax: 100,
    yLogMin: 1,
    linearSlope: 4,
    linearStart: 2,
    linearLabel: 'Linear Forecast (+4%/yr)',
    expLabel: 'Doubling Solar (every 2y)',
    timeLimitSec: 45,
    introConcept: 'log-scale',
    debriefExplanation:
      'Going from 2% to 64% takes five doublings (2% → 4% → 8% → 16% → 32% → 64%). At 2 years per doubling, 5 × 2 = Year 10! On a Log Scale, that curve becomes a ruler-straight line.',
    debriefTakeaway:
      'Real-World Link: Forecasters often underestimate clean tech like solar panels and batteries when they are only 2% of the market—forgetting that steady doubling turns a niche into the majority fast.',
    theme: 'solar',
    formatY: (v: number) => `${Math.round(v)}%`,
  },
  {
    id: 'compound-growth',
    index: 3,
    shortTitle: '4. Compound',
    title: 'Compound Growth Vault',
    badge: 'Life Skills',
    isTutorial: false,
    prompt:
      'You invest $100 in a fund that doubles every 7 years (vs. adding $100 linearly every 7 years). In what year does your $100 reach $1,600?',
    unitSingular: 'Year',
    unitPlural: 'Years',
    yUnitLabel: 'Savings ($)',
    xMin: 0,
    xMax: 35,
    defaultGuessX: 18,
    // 100 * 2^(x/7) = 1600 => 2^(x/7) = 16 = 2^4 => x = 28
    yStart: 100,
    doublingPeriod: 7,
    targetY: 1600,
    trueTippingX: 28,
    yMax: 3200,
    yLogMin: 100,
    linearSlope: 100 / 7,
    linearStart: 100,
    linearLabel: 'Linear Saving (+$100/7y)',
    expLabel: 'Compound Growth (2x/7y)',
    timeLimitSec: 45,
    introConcept: 'compound-growth',
    debriefExplanation:
      'Four doublings turn $100 into $1,600 ($100 → $200 → $400 → $800 → $1,600). At 7 years per doubling, 4 × 7 = Year 28—more than 3× higher than linear saving ($500)!',
    debriefTakeaway:
      'Real-World Link (Rule of 72): Divide 72 by an annual interest rate to estimate doubling time (e.g., 72 ÷ 10% ≈ 7 years). Starting early gives your savings extra doublings at the end!',
    theme: 'compound',
    formatY: (v: number) => `$${Math.round(v).toLocaleString('en-US')}`,
  },
];

export const CONCEPT_CARDS: Record<string, ConceptCard> = {
  'doubling-time': {
    id: 'doubling-time',
    eyebrow: 'Core Concept • Doubling Time',
    title: 'What Is Doubling Time?',
    body: 'Doubling time is how long it takes for a quantity to grow to twice its size. Unlike linear growth (adding the same amount each step), doubling multiplies by 2 every period.',
    analogy:
      'Everyday Tip: In any doubling process, the final doubling adds as much as ALL previous steps combined!',
  },
  'tipping-point': {
    id: 'tipping-point',
    eyebrow: 'Core Concept • Tipping Point',
    title: 'Spotting the Tipping Point',
    body: 'A tipping point is the moment a quiet, slow-looking trend suddenly crosses a big threshold—like clinic capacity, a pond rim, or majority adoption.',
    analogy:
      'Everyday Tip: Count how many times the starting number must double to reach the target, then multiply by the doubling time.',
  },
  'log-scale': {
    id: 'log-scale',
    eyebrow: 'Tool Unlocked • Logarithmic Scale',
    title: 'Why Use a Log Scale?',
    body: 'On a normal (Linear) graph, exponential growth looks flat and then shoots straight up like a wall. On a Log Scale, each grid line multiplies by 10—turning any steady doubling curve into a straight, easy-to-predict line!',
    analogy:
      'Try tapping "Log Scale" at the bottom of the plotter to watch the curve straighten out in real time.',
  },
  'compound-growth': {
    id: 'compound-growth',
    eyebrow: 'Life Skill • Compound Growth',
    title: 'Interest Earning Interest',
    body: 'Compound growth happens when your gains earn their own gains. Over decades, the last one or two doublings create most of the total value—just like the final days of the lily pond.',
    analogy:
      'Parent & Student Tip: The same math applies in reverse to high-interest debt—knowing doubling time helps you stay on the right side of the curve!',
  },
};

export const ECOSYSTEM_MILESTONES: EcosystemMilestone[] = [
  {
    id: 'glowing-lily',
    name: 'Glowing Lily',
    icon: '🪷',
    requiredScore: 100,
    description: 'Bioluminescent emerald-gold lilies illuminate the pond.',
  },
  {
    id: 'dragonfly',
    name: 'Emerald Dragonfly',
    icon: '🪰',
    requiredScore: 300,
    description: 'A shimmering turquoise dragonfly glides above the water.',
  },
  {
    id: 'lotus-bloom',
    name: 'Radiant Lotus',
    icon: '🌸',
    requiredScore: 550,
    description: 'A serene pearl-pink lotus opens at the heart of the sanctuary.',
  },
  {
    id: 'kingfisher',
    name: 'River Kingfisher',
    icon: '🐦',
    requiredScore: 800,
    description: 'A sleek teal-and-amber kingfisher perches on the pond reeds.',
  },
];

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  ecosystemScore: 0,
  unlockedScenarios: ['lily-pond'],
  completedScenarios: [],
  bestAccuracy: {},
  seenConcepts: [],
  unlockedMilestones: [],
};

export function evalExponential(scenario: ScenarioConfig, x: number): number {
  return scenario.yStart * Math.pow(2, x / scenario.doublingPeriod);
}

export function evalLinear(scenario: ScenarioConfig, x: number): number {
  return scenario.linearStart + scenario.linearSlope * x;
}
