import type {
  ExplanationTopic,
  LeverConfig,
  LeverId,
  MilestoneDef,
  TutorialStep,
} from './types';

export const LEVERS: Record<LeverId, LeverConfig> = {
  rd_subsidies: {
    id: 'rd_subsidies',
    name: 'R&D Subsidies',
    shortName: 'Solar & Wind R&D',
    subtitle: 'Solar, Wind & Batteries',
    icon: '☀️',
    accentColor: '#10b981',
    baseCost: 14,
    costStep: 5,
    maxLevel: 10,
    effectSummary: 'Accelerates Wright’s Law cost drops & expands clean power.',
    realWorldNote:
      'In the real world, solar panel and lithium-battery prices fell 80–90% in just 10 years thanks to early R&D and mass manufacturing!',
    topicId: 'wrights_law',
  },
  grid_transmission: {
    id: 'grid_transmission',
    name: 'Grid Transmission',
    shortName: 'Smart Grid',
    subtitle: 'High-Voltage Lines & Storage',
    icon: '⚡',
    accentColor: '#0284c7',
    baseCost: 16,
    costStep: 5,
    maxLevel: 10,
    effectSummary: 'Raises transmission cap (+32 GW) & adds battery reserves.',
    realWorldNote:
      'Sunny deserts and windy plains need modern high-voltage power lines and big grid batteries to deliver clean electricity to cities.',
    topicId: 'grid_bottleneck',
  },
  heat_pumps: {
    id: 'heat_pumps',
    name: 'Heat Pumps & Homes',
    shortName: 'Heat Pumps',
    subtitle: 'Clean Heating & Cooling',
    icon: '🏡',
    accentColor: '#0d9488',
    baseCost: 12,
    costStep: 4,
    maxLevel: 10,
    effectSummary: 'Cuts home emissions, boosts efficiency & softens heatwaves.',
    realWorldNote:
      'A heat pump moves heat instead of burning fuel—delivering 3× more warmth per unit of energy and doubling as an efficient AC in summer!',
    topicId: 'heat_pumps',
  },
  industrial_decarb: {
    id: 'industrial_decarb',
    name: 'Green Industry',
    shortName: 'Clean Industry',
    subtitle: 'Green Steel, Cement & Freight',
    icon: '🏭',
    accentColor: '#f59e0b',
    baseCost: 18,
    costStep: 6,
    maxLevel: 10,
    effectSummary: 'Slashes heavy industrial emissions to bend warming below +2.0°C.',
    realWorldNote:
      'Steel, cement, and cargo shipping make up ~30% of emissions. Electric furnaces and green hydrogen help clean up the toughest sectors.',
    topicId: 'green_industry',
  },
};

export const LEVER_ORDER: LeverId[] = [
  'rd_subsidies',
  'grid_transmission',
  'heat_pumps',
  'industrial_decarb',
];

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: 'welcome',
    title: 'Welcome, Climate Strategist!',
    mascot: 'fox',
    body:
      'Doing nothing ("it’s already too late") leaves the planet on a +3.5°C warming track. Your mission from 2025 to 2050 is to invest smartly and bend the projected warming curve down to +1.8°C or better!',
    tip: 'Watch the emerald Warming Curve in the bottom-left chart—every smart policy bends it lower.',
  },
  {
    id: 'wrights_law',
    title: 'The Secret Weapon: Learning Curves',
    mascot: 'beaver',
    body:
      'In economics, Wright’s Law means the more solar panels, wind turbines, and batteries we build, the cheaper they get! Push Clean Energy Cost ($/MWh) below Fossil Fuel Parity ($68/MWh), and clean power becomes the cheapest default everywhere.',
    tip: 'Invest in R&D Subsidies early to trigger rapid 80–90% cost drops!',
    highlightSelector: '#lever-rd_subsidies',
  },
  {
    id: 'grid_balance',
    title: 'Keep the Lights On & Public Happy',
    mascot: 'owl',
    body:
      'You earn new Budget ($B) every quarter, boosted by Public Goodwill. If electricity demand outpaces your Grid Transmission lines, clean power gets stuck (Grid Bottleneck) or causes brownouts (Energy Deficit).',
    tip: 'Use Play / Pause / Step in the top bar anytime you want to pause and think!',
    highlightSelector: '#top-controls',
  },
  {
    id: 'first_move',
    title: 'Make Your First Investment!',
    mascot: 'fox',
    body:
      'Click "Invest" on R&D Subsidies (or any lever below) to kick off the clean-energy transition right now. Don’t worry—helpful K-12 guides will pop up whenever a new system or challenge appears!',
    tip: 'Tip: Press keys 1–4 for quick investments, or Space to Pause/Play.',
    highlightSelector: '#lever-dock',
    requireAction: 'invest',
  },
];

export const EXPLANATION_TOPICS: Record<string, ExplanationTopic> = {
  wrights_law: {
    id: 'wrights_law',
    title: 'Wright’s Law (Learning Curves)',
    category: 'Clean Tech Economics',
    mascot: 'fox',
    plainSummary:
      'Every time factories double how many solar panels or batteries they make, the cost drops by ~20%.',
    howItWorks:
      'Investing in R&D Subsidies builds more clean tech today. That experience helps engineers make factories faster and cheaper tomorrow, creating a snowball effect.',
    realWorldFact:
      'Between 2010 and 2022, real-world solar power got 89% cheaper and lithium-ion batteries got 88% cheaper!',
    actionTip:
      'Keep funding R&D until Clean Cost drops below $68/MWh (Grid Parity) to unlock rapid automatic clean growth!',
  },
  grid_parity: {
    id: 'grid_parity',
    title: 'Grid Parity Reached!',
    category: 'Breakthrough Milestone',
    mascot: 'fox',
    plainSummary:
      'Clean energy is now CHEAPER than coal and gas! Cities and businesses now choose renewables automatically to save money.',
    howItWorks:
      'Once Clean $/MWh falls below the dashed Fossil Parity line ($68/MWh), private companies build solar and wind on their own every quarter without needing as many subsidies.',
    realWorldFact:
      'In most countries today, building brand-new solar or wind is already cheaper than running existing coal plants.',
    actionTip:
      'Now shift extra budget into Grid Transmission, Heat Pumps, and Green Industry to bend warming all the way to +1.8°C!',
  },
  grid_bottleneck: {
    id: 'grid_bottleneck',
    title: 'Grid Bottleneck Detected',
    category: 'Grid Challenge',
    mascot: 'owl',
    plainSummary:
      'Your solar and wind farms can make more clean electricity than your old power lines can carry!',
    howItWorks:
      'When Clean Capacity exceeds your Transmission Cap (GW), extra clean power is wasted ("curtailed") and fossil plants have to stay on.',
    realWorldFact:
      'Hundreds of real-world solar and wind projects wait in line to connect to aging electrical grids that need upgraded high-voltage lines.',
    actionTip:
      'Invest in Grid Transmission to widen your power highways and unlock all your clean energy.',
  },
  energy_deficit: {
    id: 'energy_deficit',
    title: 'Energy Deficit (Rolling Brownouts)',
    category: 'Grid Alert',
    mascot: 'beaver',
    plainSummary:
      'Electricity demand is higher than what your grid can deliver right now, causing temporary brownouts.',
    howItWorks:
      'Brownouts hurt Public Goodwill and slow down momentum. Expanding Grid Transmission & Battery Storage adds reliable backup power.',
    realWorldFact:
      'Grid-scale lithium batteries charge up during sunny afternoons and discharge in seconds during evening peaks to prevent blackouts.',
    actionTip:
      'Upgrade Grid Transmission right away for +32 GW capacity and battery reserves, or upgrade Heat Pumps to cut wasted energy.',
  },
  supply_chain: {
    id: 'supply_chain',
    title: 'Supply Chain Hiccup',
    category: 'Market Event',
    mascot: 'beaver',
    plainSummary:
      'A temporary shortage of lithium and rare-earth minerals has raised clean-tech upgrade costs by 35% for a few quarters.',
    howItWorks:
      'Mining and refining clean-tech minerals can lag behind booming demand. Prices spike briefly until recycling and new mines catch up.',
    realWorldFact:
      'New battery chemistries (like sodium-ion and LFP) and battery recycling plants help solve mineral bottlenecks in the real world.',
    actionTip:
      'Focus on Heat Pumps or save budget while the shortage passes—or power through with your reserves!',
  },
  extreme_weather: {
    id: 'extreme_weather',
    title: 'Extreme Weather Heatwave',
    category: 'Climate Event',
    mascot: 'owl',
    plainSummary:
      'An unseasonal heatwave has spiked air-conditioning demand across the region, testing your grid reserves!',
    howItWorks:
      'Warmer temperatures make heatwaves more frequent. Extra AC load pushes total GW demand sharply upward for 3 quarters.',
    realWorldFact:
      'Modern heat pumps and well-insulated buildings cut peak summer cooling electricity demand by up to 40%.',
    actionTip:
      'Make sure Grid Transmission & Battery Reserves cover the spike, and invest in Heat Pumps & Homes to shrink future peaks!',
  },
  heat_pumps: {
    id: 'heat_pumps',
    title: 'How Real Heat Pumps Work',
    category: 'Clean Buildings',
    mascot: 'owl',
    plainSummary:
      'Instead of burning gas or oil to make heat, a heat pump works like a reverse refrigerator—moving warmth from outside air into your home.',
    howItWorks:
      'Because moving heat takes much less energy than creating it, heat pumps run at 300–400% efficiency and also cool your home in summer.',
    realWorldFact:
      'Buildings account for nearly a third of global energy use. Switching to electric heat pumps powered by clean grids slashes home emissions fast.',
    actionTip:
      'Upgrading Heat Pumps & Homes lowers both emissions AND peak heatwave demand!',
  },
  green_industry: {
    id: 'green_industry',
    title: 'Industrial Decarbonization',
    category: 'Heavy Industry',
    mascot: 'beaver',
    plainSummary:
      'Making steel, cement, and running heavy trucks requires intense heat and chemistry—cleaning them up is the final puzzle piece.',
    howItWorks:
      'Electric arc furnaces recycle steel using renewable power, while green hydrogen and new low-carbon cement recipes replace coal blast furnaces.',
    realWorldFact:
      'You cannot reach +1.8°C with electricity alone—heavy industry and freight need dedicated innovation and clean standards.',
    actionTip:
      'Pair Green Industry with a clean electric grid for maximum warming reduction!',
  },
};

export const MILESTONES: MilestoneDef[] = [
  {
    id: 'grid_parity',
    title: 'Grid Parity Unlocked!',
    subtitle: 'Clean energy is now cheaper than fossil fuels!',
    mascot: 'fox',
    mascotName: 'Sunny the Solar Fox',
    bonusBudget: 18,
    bonusGoodwill: 8,
  },
  {
    id: 'supergrid',
    title: 'Supergrid Online!',
    subtitle: 'High-voltage lines & batteries power the valley cleanly.',
    mascot: 'owl',
    mascotName: 'Gale the Wind Owl',
    bonusBudget: 16,
    bonusGoodwill: 6,
  },
  {
    id: 'clean_majority',
    title: '50%+ Clean Grid!',
    subtitle: 'Renewables now supply more than half of all electricity!',
    mascot: 'beaver',
    mascotName: 'Volt the Battery Beaver',
    bonusBudget: 20,
    bonusGoodwill: 8,
  },
  {
    id: 'below_25',
    title: 'Warming Bent Below +2.5°C!',
    subtitle: 'Systemic action is beating fatalistic apathy!',
    mascot: 'fox',
    mascotName: 'Sunny the Solar Fox',
    bonusBudget: 22,
    bonusGoodwill: 8,
  },
  {
    id: 'target_18',
    title: '+1.8°C Target Achieved!',
    subtitle: 'You bent the curve for a thriving clean-energy future!',
    mascot: 'owl',
    mascotName: 'All Mascots',
    bonusBudget: 25,
    bonusGoodwill: 10,
  },
];
