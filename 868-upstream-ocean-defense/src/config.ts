import { EduPopup, GrantMilestone, SaveRecord, ToolConfig, ToolId } from './types';

export const LOGICAL_WIDTH = 1280;
export const LOGICAL_HEIGHT = 720;

export const MAX_QUARTERS = 8;
export const QUARTER_DURATION_SEC = 18;
export const STARTING_BUDGET = 360;
export const BASE_QUARTER_INCOME = 140;
export const INITIAL_OCEAN_PLASTIC_PCT = 12;
export const VICTORY_TONS_GOAL = 520;

export const SEASON_NAMES = [
  'Spring', 'Summer', 'Autumn', 'Winter',
  'Spring', 'Summer', 'Autumn', 'Winter',
];

// Storm surges hit in Quarter 3 and Quarter 6
export const STORM_QUARTERS = new Set([3, 6]);

export const TOOLS: Record<ToolId, ToolConfig> = {
  interceptor: {
    id: 'interceptor',
    name: 'Solar Interceptor',
    shortName: 'Interceptor',
    slotType: 'river_mouth',
    cost: 120,
    upgradeCost: 100,
    upkeep: 12,
    roiLabel: 'Very High ROI',
    roiTier: 'high',
    spritePath: 'assets/sprites/interceptor.png',
    accentColor: '#2dd4bf',
    summary: 'River-mouth barge catches 82% of macro-plastic before it reaches the ocean.',
  },
  municipal: {
    id: 'municipal',
    name: 'Municipal Waste Hub',
    shortName: 'Waste Hub',
    slotType: 'urban',
    cost: 150,
    upgradeCost: 120,
    upkeep: 15,
    roiLabel: 'High ROI',
    roiTier: 'high',
    spritePath: 'assets/sprites/municipal.png',
    accentColor: '#4ade80',
    summary: 'Inland city recycling cuts plastic entering that river by 45% at the source.',
  },
  packaging: {
    id: 'packaging',
    name: 'Packaging Redesign',
    shortName: 'Redesign',
    slotType: 'innovation',
    cost: 220,
    upgradeCost: 180,
    upkeep: 5,
    roiLabel: 'Best Long-Term',
    roiTier: 'high',
    spritePath: 'assets/sprites/packaging.png',
    accentColor: '#38bdf8',
    summary: 'Refill & paper swaps permanently cut plastic across ALL 4 rivers by 20%.',
  },
  ocean_boom: {
    id: 'ocean_boom',
    name: 'Open-Ocean Boom',
    shortName: 'Ocean Boom',
    slotType: 'ocean',
    cost: 260,
    upgradeCost: 200,
    upkeep: 45,
    roiLabel: 'Low ROI • Costly',
    roiTier: 'low',
    spritePath: 'assets/sprites/ocean_boom.png',
    accentColor: '#fb7185',
    summary: 'Expensive sea vessel catches ~25% of scattered micro-plastics in open water.',
  },
};

export const TOOL_ORDER: ToolId[] = ['interceptor', 'municipal', 'packaging', 'ocean_boom'];

export function createInitialGrants(): GrantMilestone[] {
  return [
    {
      id: 'grant_1',
      targetTons: 70,
      bonus: 160,
      title: 'Clean Harbor Starter Grant',
      claimed: false,
    },
    {
      id: 'grant_2',
      targetTons: 190,
      bonus: 200,
      title: 'Regional Watershed Resilience Grant',
      claimed: false,
    },
    {
      id: 'grant_3',
      targetTons: 350,
      bonus: 250,
      title: 'Blue Coast Innovation Award',
      claimed: false,
    },
  ];
}

export const EDU_POPUPS: Record<string, EduPopup> = {
  interceptor_first: {
    id: 'interceptor_first',
    badge: 'River-Mouth Defense',
    title: 'Solar River Interceptors',
    body: 'Nice work! Your Solar Interceptor sits right at the river mouth, using floating guide booms and a solar-powered conveyor belt to scoop up bottles and bags while they are still bunched together in one narrow channel.',
    glossaryTerm: 'Macro-Plastic',
    glossaryDef: 'Large, visible plastic trash (like bottles, wrappers, and bags) that has not yet broken down into tiny pieces. It is much easier to catch in rivers than in the open ocean.',
    realWorld: 'Real-world river interceptors run on 100% solar power and can extract up to 50,000 kg of trash per day in busy urban rivers.',
  },
  municipal_first: {
    id: 'municipal_first',
    badge: 'Source Control',
    title: 'Municipal Waste Collection',
    body: 'By funding curbside bins and sorting stations inside the city, you stopped plastic from ever washing into the river in the first place—and you took pressure off your river-mouth interceptors during storms!',
    glossaryTerm: 'Watershed',
    glossaryDef: 'All the land area where rainwater, drains, and streams flow downhill into the same river and out to the sea.',
    realWorld: 'Cities that expand reliable trash pickup and storm-drain screens cut river litter by 40% to 70% before it ever touches water.',
  },
  packaging_first: {
    id: 'packaging_first',
    badge: 'Upstream Innovation',
    title: 'Packaging Redesign & Circular Economy',
    body: 'Instead of chasing trash after it is thrown away, Packaging Redesign replaces single-use plastics with refillable or compostable materials—permanently lowering plastic flow across EVERY river on the map with tiny upkeep!',
    glossaryTerm: 'Upstream Solution',
    glossaryDef: 'Fixing a problem at its root cause (how products are made and packaged) rather than only cleaning up the mess afterward.',
    realWorld: 'Refill stations, reusable glass/metal containers, and compostable fiber wraps are the highest long-term ROI tool in climate and ocean policy.',
  },
  ocean_boom_first: {
    id: 'ocean_boom_first',
    badge: 'ROI Reality Check',
    title: 'Why Open-Ocean Booms Have Low ROI',
    body: 'Notice how expensive the Open-Ocean Boom is to buy and operate ($45 every quarter!), yet it only catches a small fraction of passing micro-plastics. Once plastic leaves a river, waves and currents scatter it across thousands of miles of sea.',
    glossaryTerm: 'ROI (Return on Investment) & Micro-Plastics',
    glossaryDef: 'ROI measures how many tons of plastic you prevent for every $1,000 spent. Micro-plastics are tiny confetti-like fragments (< 5 mm) created when sunlight and waves break up larger plastic.',
    realWorld: 'Marine scientists call this "turning off the tap before mopping the floor": stopping plastic at ~1,000 urban rivers prevents far more pollution per dollar than sweeping the open ocean.',
  },
  storm_surge: {
    id: 'storm_surge',
    badge: 'Weather Alert',
    title: 'Seasonal Storm Surge Incoming!',
    body: 'Heavy monsoon rain is sweeping through the watershed! Fast runoff washes stored street litter into rivers, more than doubling debris flow. Watch your river mouths—upgrading an Interceptor (click it again with the Interceptor tool) boosts its storm capacity!',
    glossaryTerm: 'Stormwater Runoff',
    glossaryDef: 'Rainwater that flows quickly over streets and roofs instead of soaking into soil, carrying loose litter straight into storm drains and rivers.',
    realWorld: 'Over 60% of a river\'s yearly plastic discharge can happen during just a few major flood weeks each year.',
  },
  grant_bonus: {
    id: 'grant_bonus',
    badge: 'Milestone Funding',
    title: 'Municipal Grant Bonus Unlocked!',
    body: 'Your high-impact cleanup results impressed local mayors and coastal foundations! They awarded extra conservation funds so you can expand upstream recycling and packaging redesign.',
    glossaryTerm: 'Conservation Grant',
    glossaryDef: 'Bonus funding given by cities or environmental agencies when a project proves measurable, cost-effective results.',
    realWorld: 'In real coastal management, tracking tons prevented per dollar helps communities win state and international grants to scale up river defenses.',
  },
  field_guide: {
    id: 'field_guide',
    badge: 'Strategist Field Guide',
    title: 'How to Win Upstream Ocean Defense',
    body: 'Goal: Complete 8 Quarters while keeping Ocean Plastic below 100% (under 35% earns 3 Stars!). Click or drag tools onto glowing slots. Click an already-built slot with the same tool to UPGRADE it to Level 2 for stronger storm defense!',
    glossaryTerm: 'Smart Budget Mix',
    glossaryDef: '1) Place Solar Interceptors at river mouths first for fast ROI. 2) Add Municipal Waste Hubs at busy cities. 3) Invest in Packaging Redesign for permanent watershed-wide cuts. 4) Use Ocean Booms sparingly!',
    realWorld: 'Real ocean conservation combines all four layers—prioritizing upstream prevention so the ocean stays healthy for marine life.',
  },
};

export const DEFAULT_SAVE: SaveRecord = {
  schemaVersion: 1,
  bestTonsPrevented: 0,
  bestRoi: 0,
  campaignsWon: 0,
  tutorialCompleted: false,
};
