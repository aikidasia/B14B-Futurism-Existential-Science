import type { ConceptEntry, CrisisEvent, TechGrant, TutorialStep } from './types';

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    tag: 'Tutorial 1 of 4 • The Bathtub',
    title: "Earth's Atmosphere Is Like a Bathtub",
    body: 'The water level in the center tub represents total carbon trapped in our atmosphere — and global warming in °C above pre-industrial times. We start in 2025 at 1.15°C.',
    callout: '<strong>Your Goal:</strong> Keep the water below the <strong>1.5°C</strong> (or <strong>2.0°C</strong>) warning rims through the year 2100. If it overflows the <strong>2.5°C</strong> rim, the climate system tips!',
    highlight: 'bathtub',
  },
  {
    tag: 'Tutorial 2 of 4 • The Faucet',
    title: 'Annual Emissions = The Faucet',
    body: 'On the top-left, Coal & Power, Steel & Cement, and Transport pour carbon (measured in gigatons of CO₂ per year) into the tub. Use Policy Budget credits on the bottom-left to dial these faucets down.',
    callout: '<strong>Tip:</strong> Policy Budget refills automatically every year (+12 Credits/yr). Cutting emissions early keeps the water from climbing fast!',
    highlight: 'faucet',
  },
  {
    tag: 'Tutorial 3 of 4 • The Drain',
    title: 'Nature & Tech Sinks = The Drain',
    body: 'On the bottom-right, oceans and forests naturally drain carbon out of the air. You can expand Reforestation and build Direct Air Capture (DAC) machines to widen the drain.',
    callout: '<strong>Watch Out:</strong> Natural sinks work hard, but they cannot drain everything alone — you must turn down the faucet AND widen the drain together.',
    highlight: 'drain',
  },
  {
    tag: 'Tutorial 4 of 4 • Net Zero',
    title: 'What "Net Zero" Really Means',
    body: 'Watch the balance fulcrum underneath the tub! When Faucet Inflow equals Drain Outflow, the scale levels flat at Net Zero — and the water stops rising.',
    callout: '<strong>Key Science Insight:</strong> Reaching Net Zero does <em>not</em> empty the tub immediately — it holds the water steady! To actually lower warming, Drain must be bigger than Faucet (Net Negative).',
    highlight: 'fulcrum',
  },
];

export const CONCEPTS: Record<string, ConceptEntry> = {
  carbon_budget: {
    id: 'carbon_budget',
    term: 'Carbon Budget',
    tag: 'Climate Concept Unlocked',
    explanation: 'Think of the space between the current water level and the 1.5°C rim as your remaining "Carbon Budget" — the total amount of extra CO₂ Earth can absorb before crossing that warming line.',
    realWorld: 'Climate scientists calculate global carbon budgets to help countries plan how quickly power grids, factories, and vehicles need to switch to clean energy.',
  },
  net_zero: {
    id: 'net_zero',
    term: 'Net Zero Balance',
    tag: 'Milestone Concept Unlocked',
    explanation: 'You balanced the scale! "Net Zero" means the carbon pouring in from the faucet equals the carbon leaving through the drain. Notice how the water stops rising — it stays at its current height rather than dropping right away.',
    realWorld: 'In real life, reaching global Net Zero stabilizes Earth\'s temperature. That is why every tenth of a degree we avoid BEFORE reaching Net Zero matters so much!',
  },
  dac_tech: {
    id: 'dac_tech',
    term: 'Direct Air Capture (DAC)',
    tag: 'Clean Tech Concept Unlocked',
    explanation: 'Direct Air Capture uses giant fans and chemical filters to pull CO₂ straight out of the open air and lock it safely underground in rock formations.',
    realWorld: 'Real DAC facilities already operate in places like Iceland and the U.S. They are powerful helpers for hard-to-cut sectors, though cutting fossil fuels directly is still much cheaper per ton.',
  },
  feedback_loop: {
    id: 'feedback_loop',
    term: 'Climate Feedback Loops',
    tag: 'Earth Systems Concept Unlocked',
    explanation: 'When the planet gets hotter, natural systems can react in ways that add even more warming — like hotter summers sparking megafires that shrink forest drains, or warm oceans absorbing less CO₂.',
    realWorld: 'Scientists call these "amplifying feedbacks." Keeping warming closer to 1.5°C helps prevent these chain reactions from making the bathtub harder to control.',
  },
  net_negative: {
    id: 'net_negative',
    term: 'Net Negative (Drawdown)',
    tag: 'Advanced Concept Unlocked',
    explanation: 'Your drain is now pulling out MORE carbon each year than the faucet is pouring in! The balance beam tilts right and the bathtub water slowly begins to drop.',
    realWorld: 'Combining near-zero fossil emissions with healthy forests and carbon removal is the only way humanity can gradually cool the planet back down after warming peaks.',
  },
};

export const INITIAL_GRANTS: TechGrant[] = [
  {
    id: 'smart_grid',
    title: 'Smart Grid & Battery Storage',
    summary: 'Permanently cuts Coal & Power emissions by 25% and reduces future Coal cut cost.',
    realWorldNote: 'Utility-scale batteries store daytime solar and wind power for nighttime use, retiring coal peaker plants.',
    unlocked: false,
  },
  {
    id: 'green_steel',
    title: 'Green Hydrogen Steel & Low-Carbon Cement',
    summary: 'Permanently cuts Steel & Cement emissions by 30%.',
    realWorldNote: 'Replacing coal blast furnaces with clean hydrogen and electric arc furnaces decarbonizes heavy construction.',
    unlocked: false,
  },
  {
    id: 'ev_rail',
    title: 'Electric Vehicles & High-Speed Rail',
    summary: 'Permanently cuts Transport emissions by 30%.',
    realWorldNote: 'Electrifying cars, buses, freight trucks, and trains turns oil exhaust into clean grid-powered travel.',
    unlocked: false,
  },
  {
    id: 'super_forest',
    title: 'Biochar & Resilient Reforestation',
    summary: 'Permanently boosts Reforestation drain capacity by +50%.',
    realWorldNote: 'Mixing native tree planting with soil biochar locks carbon in the ground for centuries and boosts drought resistance.',
    unlocked: false,
  },
  {
    id: 'modular_dac',
    title: 'Modular Direct Air Capture Fans',
    summary: 'Permanently boosts Direct Air Capture drain by +50% and lowers expansion cost.',
    realWorldNote: 'Mass-produced modular capture units powered by geothermal or solar energy drive down the cost of removing CO₂.',
    unlocked: false,
  },
];

export const CRISIS_EVENTS: CrisisEvent[] = [
  {
    id: 'wildfire_spike',
    title: 'Megafire Season!',
    badge: 'Climate Event Mini-Crisis',
    description: 'Extreme dry heat has sparked massive forest fires across northern timberlands, releasing stored carbon and temporarily weakening your forest drain.',
    educationalNote: 'Wildfires create a double hit: burning trees add smoke CO₂ to the faucet while leaving fewer trees to act as a drain.',
    options: [
      {
        label: 'Emergency Firebreaks & Rapid Replanting',
        description: 'Spend Policy Budget now to contain fires quickly and protect forest sinks (only 1 year minor impact).',
        budgetCost: 16,
        inflowDelta: 1.5,
        drainDelta: -1,
        durationYears: 1,
      },
      {
        label: 'Let Fires Burn Out Naturally',
        description: 'Save your budget, but suffer +4 Gt/yr smoke emissions and -3 Gt/yr forest drain for 4 years.',
        budgetCost: 0,
        inflowDelta: 4,
        drainDelta: -3,
        durationYears: 4,
      },
    ],
  },
  {
    id: 'heatwave_surge',
    title: 'Continental Heatwave Surge!',
    badge: 'Climate Event Mini-Crisis',
    description: 'Record-breaking summer temperatures have spiked air-conditioning demand across major cities, straining the electric grid.',
    educationalNote: 'Without clean backup storage, sudden heatwaves force power grids to fire up backup fossil generators.',
    options: [
      {
        label: 'Deploy Emergency Battery Peakers',
        description: 'Invest Policy Budget in rapid mobile battery storage to block the emissions spike completely.',
        budgetCost: 14,
        inflowDelta: 0,
        drainDelta: 0,
        durationYears: 1,
      },
      {
        label: 'Run Backup Fossil Generators',
        description: 'No budget cost, but backup plants add +5.5 Gt/yr to the faucet for 3 years.',
        budgetCost: 0,
        inflowDelta: 5.5,
        drainDelta: 0,
        durationYears: 3,
      },
    ],
  },
  {
    id: 'ocean_stress',
    title: 'Warming Ocean Sink Slowdown!',
    badge: 'Climate Event Mini-Crisis',
    description: 'Warmer ocean surface water holds less dissolved CO₂, slowing down Earth\'s largest natural carbon drain.',
    educationalNote: 'Just like warm soda loses its fizz faster than cold soda, warmer seawater absorbs less carbon dioxide from the air.',
    options: [
      {
        label: 'Fund Coastal Kelp & Blue Carbon',
        description: 'Spend Policy Budget to restore coastal mangroves and kelp forests (+1.5 Gt/yr permanent ocean drain!).',
        budgetCost: 18,
        inflowDelta: 0,
        drainDelta: 0,
        durationYears: 1,
        permanentOceanBonus: 1.5,
      },
      {
        label: 'Accept Reduced Ocean Drain',
        description: 'Save budget, but natural ocean drain drops by -3 Gt/yr for 5 years.',
        budgetCost: 0,
        inflowDelta: 0,
        drainDelta: -3,
        durationYears: 5,
      },
    ],
  },
  {
    id: 'permafrost_thaw',
    title: 'Arctic Permafrost Thaw Pulse!',
    badge: 'High-Warming Tipping Warning',
    description: 'Warming above 1.75°C is thawing frozen Arctic soil, releasing ancient trapped carbon and methane into the sky.',
    educationalNote: 'Permafrost stores twice as much carbon as is currently in the atmosphere. Avoiding high warming prevents this extra faucet from turning on!',
    options: [
      {
        label: 'Rapid Methane Leak Capture',
        description: 'Spend Policy Budget to seal industrial methane leaks and offset most of the thaw pulse.',
        budgetCost: 20,
        inflowDelta: 1.5,
        drainDelta: 0,
        durationYears: 2,
      },
      {
        label: 'Absorb the Permafrost Feedback',
        description: 'Save budget, but thawing ground adds +5 Gt/yr to the faucet for 4 years.',
        budgetCost: 0,
        inflowDelta: 5,
        drainDelta: 0,
        durationYears: 4,
      },
    ],
  },
];
