import type {
  ConceptExplanation,
  LandConfig,
  LandType,
  RewildMilestone,
  ToolId,
  TutorialStep,
} from './types';

export const GRID_COLS = 6;
export const GRID_ROWS = 4;
export const TOTAL_PLOTS = GRID_COLS * GRID_ROWS; // 24 plots

export const LAND_CONFIGS: Record<LandType, LandConfig> = {
  cattle: {
    type: 'cattle',
    label: 'Cattle Ranch',
    shortLabel: 'Cattle',
    spriteKey: 'tile_cattle',
    spritePath: 'assets/sprites/tile_cattle.png',
    color: '#c87b42',
    protein: 3.2,
    landFootprint: 100,
    waterFootprint: 95,
    emissions: 100,
    co2Bar: 100,
    cost: 10,
    description: 'Traditional beef pasture. Low protein per plot and high methane & water use.',
    realWorldStat: '~164 m² of land per 100g of protein',
  },
  cattle_seaweed: {
    type: 'cattle_seaweed',
    label: 'Seaweed-Fed Cattle',
    shortLabel: 'Seaweed Beef',
    spriteKey: 'tile_cattle_seaweed',
    spritePath: 'assets/sprites/tile_cattle_seaweed.png',
    color: '#5fa082',
    protein: 3.6,
    landFootprint: 92,
    waterFootprint: 82,
    emissions: 20,
    co2Bar: 22,
    cost: 20,
    description: 'Red seaweed feed cuts cow methane burps by 80% while keeping pasture healthy.',
    realWorldStat: 'Up to 80% less methane with red seaweed feed',
  },
  legume: {
    type: 'legume',
    label: 'Legume Farm',
    shortLabel: 'Legumes',
    spriteKey: 'tile_legume',
    spritePath: 'assets/sprites/tile_legume.png',
    color: '#7da84c',
    protein: 6.8,
    landFootprint: 7,
    waterFootprint: 14,
    emissions: 6,
    co2Bar: 6,
    cost: 10,
    description: 'Beans, lentils & peas! Huge protein per plot, tiny land & water footprint.',
    realWorldStat: 'Only ~3–7 m² of land per 100g of protein (20–50x less than beef!)',
  },
  aquaculture: {
    type: 'aquaculture',
    label: 'Aquaculture',
    shortLabel: 'Aquaculture',
    spriteKey: 'tile_aquaculture',
    spritePath: 'assets/sprites/tile_aquaculture.png',
    color: '#2e8ea6',
    protein: 5.8,
    landFootprint: 18,
    waterFootprint: 36,
    emissions: 22,
    co2Bar: 20,
    cost: 15,
    description: 'Sustainable freshwater fish ponds with steady protein and low greenhouse gases.',
    realWorldStat: '~5x more feed-efficient than beef cattle',
  },
  vertical: {
    type: 'vertical',
    label: 'Vertical Greens',
    shortLabel: 'Vertical Farm',
    spriteKey: 'tile_vertical',
    spritePath: 'assets/sprites/tile_vertical.png',
    color: '#3d9a7b',
    protein: 9.4,
    landFootprint: 3,
    waterFootprint: 6,
    emissions: 16,
    co2Bar: 14,
    cost: 35,
    description: 'Stacked solar-powered greenhouses. Ultra-compact, massive yield, 95% less water.',
    realWorldStat: 'Uses up to 95% less water and stacks crops vertically',
  },
  forest: {
    type: 'forest',
    label: 'Wild Forest',
    shortLabel: 'Wild Forest',
    spriteKey: 'tile_forest',
    spritePath: 'assets/sprites/tile_forest.png',
    color: '#2f7d4e',
    protein: 0,
    landFootprint: 0,
    waterFootprint: 0,
    emissions: -40,
    co2Bar: 0,
    cost: 0,
    description: 'Return spare farmland to nature! Absorbs CO₂ and unlocks Global Rewilding Bonuses.',
    realWorldStat: 'Restored forests act as natural carbon sinks & wildlife habitats',
  },
};

export interface ToolMeta {
  id: ToolId;
  label: string;
  hotkey: string;
  thumb: string;
  cost: number;
  badgeText: string;
  summary: string;
}

export const TOOL_LIST: ToolMeta[] = [
  {
    id: 'legume',
    label: 'Legumes',
    hotkey: '1',
    thumb: 'assets/sprites/tile_legume.png',
    cost: 10,
    badgeText: '10 Cr • +6.8 Pro',
    summary: 'Legume Farm (10 Cr): Beans & lentils produce high protein using 20–50x less land than beef.',
  },
  {
    id: 'aquaculture',
    label: 'Aquaculture',
    hotkey: '2',
    thumb: 'assets/sprites/tile_aquaculture.png',
    cost: 15,
    badgeText: '15 Cr • +5.8 Pro',
    summary: 'Aquaculture (15 Cr): Clean fish ponds provide steady protein with a much smaller climate footprint.',
  },
  {
    id: 'vertical',
    label: 'Vertical',
    hotkey: '3',
    thumb: 'assets/sprites/tile_vertical.png',
    cost: 35,
    badgeText: '35 Cr • +9.4 Pro',
    summary: 'Vertical Greens (35 Cr): Stacked solar greenhouses maximize protein per plot with 95% less water.',
  },
  {
    id: 'cattle',
    label: 'Cattle',
    hotkey: '4',
    thumb: 'assets/sprites/tile_cattle.png',
    cost: 10,
    badgeText: '10 Cr • +3.2 Pro',
    summary: 'Cattle Ranch (10 Cr): Traditional pasture. High land, water, and methane footprint per unit of protein.',
  },
  {
    id: 'seaweed_upgrade',
    label: 'Seaweed Feed',
    hotkey: '5',
    thumb: 'assets/sprites/tile_cattle_seaweed.png',
    cost: 20,
    badgeText: '20 Cr • -80% CH₄',
    summary: 'Seaweed Feed Upgrade (20 Cr): Tap any Cattle Ranch to mix red seaweed into cattle feed, cutting methane by 80%!',
  },
  {
    id: 'forest',
    label: 'Wild Forest',
    hotkey: '6',
    thumb: 'assets/sprites/tile_forest.png',
    cost: 0,
    badgeText: 'FREE • -CO₂',
    summary: 'Wild Forest (FREE): Return spare farmland to wild forest to capture carbon and unlock Global Rewilding Bonuses!',
  },
];

export const INITIAL_MILESTONES: RewildMilestone[] = [
  {
    id: 'rewild_25',
    thresholdPct: 25,
    title: 'Pollinator Revival (25% Forest)',
    bonusText: '+10% protein from Legume & Vertical farms',
    unlocked: false,
  },
  {
    id: 'rewild_40',
    thresholdPct: 40,
    title: 'Living Watersheds (40% Forest)',
    bonusText: '+15% Aquaculture yield & cleaner rivers',
    unlocked: false,
  },
  {
    id: 'rewild_55',
    thresholdPct: 55,
    title: 'Planetary Carbon Sink (55% Forest)',
    bonusText: '+50% Carbon Reduction score & +25% Eco-Credits',
    unlocked: false,
  },
];

export const MARKET_SHIFT_TEMPLATES = [
  {
    id: 'shift_legumes',
    title: 'Plant-Rich Diet Boom',
    description: 'Schools & cities embrace bean and lentil meals! Legume protein output +20%.',
    affectedType: 'legume' as LandType,
    proteinMultiplier: 1.2,
    costMultiplier: 1.0,
    durationSec: 22,
  },
  {
    id: 'shift_aqua',
    title: 'Blue Food Wave',
    description: 'Shoppers choose sustainable freshwater fish! Aquaculture protein output +22%.',
    affectedType: 'aquaculture' as LandType,
    proteinMultiplier: 1.22,
    costMultiplier: 1.0,
    durationSec: 22,
  },
  {
    id: 'shift_vertical',
    title: 'Urban Greenhouse Surge',
    description: 'Solar energy gets cheaper! Vertical Greens produce +18% protein and cost 30% less.',
    affectedType: 'vertical' as LandType,
    proteinMultiplier: 1.18,
    costMultiplier: 0.7,
    durationSec: 22,
  },
];

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: 'welcome',
    title: 'Welcome, Food-Systems Planner!',
    body: 'Earth’s population is growing from 7.5B toward 10B. Right now, half our map is Cattle Ranches—which take 20–50x more land per 100g of protein than plant crops.',
    hint: 'Click Next to make your first land-use upgrade.',
  },
  {
    id: 'place_legume',
    title: 'Boost Protein Efficiency',
    body: 'Select Legumes in the bottom toolbar, then tap any Cattle Ranch on the map to convert it into a high-efficiency bean & lentil farm.',
    hint: 'Action: Place 1 Legume Farm on a Cattle Ranch.',
    requiredAction: 'place_legume',
  },
  {
    id: 'apply_seaweed',
    title: 'Cut Methane with Seaweed Feed',
    body: 'Keeping some ranches? Select Seaweed Feed and tap another Cattle Ranch! Adding a tiny amount of red seaweed to cow feed cuts methane emissions by 80%.',
    hint: 'Action: Upgrade 1 Cattle Ranch with Seaweed Feed.',
    requiredAction: 'apply_seaweed',
  },
  {
    id: 'rewild_forest',
    title: 'Return Spare Land to Wild Forest',
    body: 'Because legumes produce much more protein per plot, you now have extra land! Select Wild Forest (it’s FREE) and rewild a Cattle Ranch to absorb CO₂.',
    hint: 'Action: Rewild 1 plot into Wild Forest.',
    requiredAction: 'rewild_forest',
  },
  {
    id: 'ready',
    title: 'You’re Ready to Lead!',
    body: 'Keep Protein Balance at 100%+ to avoid Famine, check the Footprint Bars to compare foods, and hit 25%, 40%, and 55% Wild Forest for Global Rewilding Bonuses!',
    hint: 'Guide Earth to 10 Billion people!',
  },
];

export const CONCEPTS: Record<string, ConceptExplanation> = {
  seaweed_feed: {
    id: 'seaweed_feed',
    badge: 'Climate Innovation',
    title: 'Methane-Reducing Seaweed Feed',
    body: 'You just upgraded a cattle ranch with red seaweed feed! Mixing just 1–2% of a special red algae into cattle feed blocks the stomach enzymes that make methane gas.',
    science: 'Cows burp methane, a greenhouse gas over 25x stronger at trapping heat than CO₂ over 100 years. Trials show red seaweed (Asparagopsis) can cut cattle methane by up to 80%!',
    termName: 'Methane (CH₄)',
    termDef: 'A powerful heat-trapping greenhouse gas released when cattle and sheep digest grass.',
  },
  rewild_bonus: {
    id: 'rewild_bonus',
    badge: 'Global Rewilding Bonus!',
    title: 'Nature Helps Farms Thrive',
    body: 'Returning spare farmland to Wild Forest unlocked a Global Rewilding Bonus! Wild ecosystems shelter bees, clean rainwater, and pull carbon dioxide out of the air.',
    science: 'If the world shifts toward plant-rich diets and higher-efficiency farms, scientists estimate an area the size of an entire continent could be returned to wild forests and grasslands.',
    termName: 'Rewilding',
    termDef: 'Restoring human-used land back into self-sustaining wild forests, wetlands, and wildlife habitats.',
  },
  famine_penalty: {
    id: 'famine_penalty',
    badge: 'Food Security Alert',
    title: 'Famine Penalty Active',
    body: 'Your Protein Balance dropped below 100%! When food production cannot keep up with population demand, communities face shortages and population growth slows down.',
    science: 'Balancing sustainability with food security is the core challenge of 2050: we must produce enough nutritious protein for 10 billion people without clearing more forests.',
    termName: 'Protein Efficiency',
    termDef: 'How much edible protein a food system produces for every hectare of land and liter of water it uses.',
  },
  market_shift: {
    id: 'market_shift',
    badge: 'World Event',
    title: 'Market Shift in Consumer Demand',
    body: 'People’s food habits are changing! During a Market Shift, families and restaurants buy more of an eco-friendly protein, boosting its yield or lowering its setup cost.',
    science: 'Consumer choices send powerful signals to farmers. Even swapping a few beef meals each week for beans, fish, or greens dramatically shrinks a household’s food footprint.',
    termName: 'Food Footprint',
    termDef: 'The total land, fresh water, and greenhouse gases required to grow, raise, and deliver a food.',
  },
  vertical_farming: {
    id: 'vertical_farming',
    badge: 'Agri-Tech Unlocked',
    title: 'Vertical Greens & Hydroponics',
    body: 'You built a Vertical Greens greenhouse! By stacking plants in indoor trays powered by solar panels, you grow huge harvests on a tiny patch of land.',
    science: 'Vertical hydroponic farms recycle water in a closed loop, using up to 95% less water than outdoor fields and protecting crops from droughts and storms.',
    termName: 'Hydroponics',
    termDef: 'Growing plants in mineral-rich water trays instead of soil, often stacked vertically indoors.',
  },
  aquaculture: {
    id: 'aquaculture',
    badge: 'Blue Foods',
    title: 'Sustainable Aquaculture',
    body: 'You added an Aquaculture pond! Responsibly managed freshwater fish ponds deliver steady, nutritious protein with far less land and methane than beef.',
    science: 'Because fish are cold-blooded and float in water, they don’t burn energy staying warm or standing up—converting feed into protein much more efficiently than land livestock.',
    termName: 'Aquaculture',
    termDef: 'Farming fish, shellfish, or aquatic plants in clean, carefully managed ponds or coastal waters.',
  },
};

export const GLOSSARY_ITEMS: Array<{ term: string; def: string }> = [
  {
    term: 'Protein Efficiency',
    def: 'How much protein a farm produces per unit of land and water. Legumes (beans & lentils) produce 20–50x more protein per hectare than beef.',
  },
  {
    term: 'Food Footprint',
    def: 'The total land, fresh water, and greenhouse gas emissions needed to produce a specific food.',
  },
  {
    term: 'Methane (CH₄)',
    def: 'A potent greenhouse gas produced by grazing cattle. Adding red seaweed to cattle feed can cut it by up to 80%.',
  },
  {
    term: 'Rewilding & Carbon Sink',
    def: 'Returning spare farmland to Wild Forest. Growing trees act as a "carbon sink" by absorbing CO₂ from the atmosphere.',
  },
  {
    term: 'Aquaculture',
    def: 'Sustainable farming of fish and aquatic foods in managed ponds—much lower emissions than traditional cattle ranches.',
  },
  {
    term: 'Vertical Farming (Hydroponics)',
    def: 'Growing stacked layers of nutrient-rich greens indoors using solar power and up to 95% less water.',
  },
];
