import type {
  BlackoutScenario,
  ChemistryDef,
  ChemistryId,
  GlossaryEntry,
  MissionDef,
} from '../types';

export const CHEMISTRIES: ChemistryDef[] = [
  {
    id: 'lithium',
    slotIndex: 0,
    keyNumber: 1,
    name: 'Lithium-Ion',
    shortName: 'Li-Ion',
    spriteKey: 'bin_lithium',
    spritePath: 'assets/sprites/bin_lithium.png',
    accentHex: '#38bdf8',
    accentNum: 0x38bdf8,
    durationLabel: '1–4 hrs',
    traitPill: 'Ultra-Light',
    unlockCostBp: 0,
    energyDensity: 95,
    cycleCostValue: 45,
    materialAbundance: 40,
    durationScore: 22,
    plainSummary:
      'Packs lots of energy into a tiny, lightweight package—perfect for vehicles and gadgets that have to carry their own battery.',
    realWorldUse: 'Long-range electric cars (EVs), smartphones, laptops, and delivery drones.',
    keyTerm: 'Energy Density',
    keyTermDef:
      'How much energy fits inside a battery for its weight and size—like packing more snacks into a smaller backpack.',
  },
  {
    id: 'sodium',
    slotIndex: 1,
    keyNumber: 2,
    name: 'Sodium-Ion',
    shortName: 'Na-Ion',
    spriteKey: 'bin_sodium',
    spritePath: 'assets/sprites/bin_sodium.png',
    accentHex: '#14b8a6',
    accentNum: 0x14b8a6,
    durationLabel: '2–6 hrs',
    traitPill: 'Low Cost',
    unlockCostBp: 0,
    energyDensity: 68,
    cycleCostValue: 82,
    materialAbundance: 95,
    durationScore: 34,
    plainSummary:
      'Made from abundant salt instead of scarce metals! Slightly heavier than Lithium-Ion, but much cheaper and safer in cold weather.',
    realWorldUse: 'Affordable city EVs, neighborhood e-buses, and short urban delivery vans.',
    keyTerm: 'Material Abundance',
    keyTermDef:
      'How easy it is to find a battery’s raw ingredients on Earth. Sodium comes from ordinary salt, so it is everywhere!',
  },
  {
    id: 'hydro',
    slotIndex: 2,
    keyNumber: 3,
    name: 'Pumped Hydro',
    shortName: 'Hydro',
    spriteKey: 'bin_hydro',
    spritePath: 'assets/sprites/bin_hydro.png',
    accentHex: '#60a5fa',
    accentNum: 0x60a5fa,
    durationLabel: '8–12 hrs',
    traitPill: 'Daily Grid',
    unlockCostBp: 50,
    energyDensity: 15,
    cycleCostValue: 88,
    materialAbundance: 90,
    durationScore: 60,
    plainSummary:
      'Pumps water up a hill into a huge reservoir when solar power is plentiful, then lets it flow back through turbines all night.',
    realWorldUse: 'Overnight city power shifting—storing midday sunshine for evening peak hours.',
    keyTerm: 'Daily Shifting',
    keyTermDef:
      'Saving extra clean energy from sunny afternoons so families can turn on lights and cook dinner after sunset.',
  },
  {
    id: 'ironair',
    slotIndex: 3,
    keyNumber: 4,
    name: 'Iron-Air Rust',
    shortName: 'Iron-Air',
    spriteKey: 'bin_ironair',
    spritePath: 'assets/sprites/bin_ironair.png',
    accentHex: '#f97316',
    accentNum: 0xf97316,
    durationLabel: '100 hrs',
    traitPill: '4-Day Lull',
    unlockCostBp: 100,
    energyDensity: 20,
    cycleCostValue: 96,
    materialAbundance: 98,
    durationScore: 88,
    plainSummary:
      'Uses ultra-cheap iron pellets that "rust" in air to release electricity and "un-rust" when recharging—powering cities for 4 straight days!',
    realWorldUse: 'Multi-day grid backup when wind turbines slow down and clouds block solar panels.',
    keyTerm: 'Multi-Day Wind Lull',
    keyTermDef:
      'A multi-day stretch of calm, cloudy weather when wind and solar produce less power and cities rely on long-duration backup.',
  },
  {
    id: 'sand',
    slotIndex: 4,
    keyNumber: 5,
    name: 'Thermal Sand',
    shortName: 'Sand Silo',
    spriteKey: 'bin_sand',
    spritePath: 'assets/sprites/bin_sand.png',
    accentHex: '#f59e0b',
    accentNum: 0xf59e0b,
    durationLabel: '7+ days',
    traitPill: 'Winter Heat',
    unlockCostBp: 150,
    energyDensity: 18,
    cycleCostValue: 95,
    materialAbundance: 100,
    durationScore: 100,
    plainSummary:
      'Heats ordinary sand to 500°C inside an insulated silo using surplus clean power, keeping whole towns warm for a week or more.',
    realWorldUse: 'Week-long winter district heating, green factories, and cold-snap city heat backup.',
    keyTerm: 'Thermal Storage',
    keyTermDef:
      'Saving energy as stored heat inside sand or bricks instead of electricity—super cheap for heating homes and buildings.',
  },
];

export const CHEMISTRY_BY_ID: Record<ChemistryId, ChemistryDef> = {
  lithium: CHEMISTRIES[0],
  sodium: CHEMISTRIES[1],
  hydro: CHEMISTRIES[2],
  ironair: CHEMISTRIES[3],
  sand: CHEMISTRIES[4],
};

export const MISSIONS: MissionDef[] = [
  // Lithium-Ion
  {
    id: 'ev_highway',
    title: 'Long-Range EV Sedan',
    shortTag: 'EV Sedan · 3h',
    targetChemistry: 'lithium',
    description: 'Needs maximum energy in a lightweight pack for a 320-mile highway trip.',
    durationDisplay: '2–4 hrs',
    energyDensityNeed: 96,
    cycleCostNeed: 45,
    abundanceNeed: 40,
    durationNeed: 22,
    whyMatch: 'Lithium-Ion has the highest energy density, keeping highway EVs light and nimble!',
    wrongHint: 'Highway EVs need ultra-light, high energy density packs—try Lithium-Ion (1)!',
  },
  {
    id: 'phone_drone',
    title: 'Smartphones & Delivery Drones',
    shortTag: 'Drones · 2h',
    targetChemistry: 'lithium',
    description: 'Pocket devices and flying drones must stay feather-light with compact cells.',
    durationDisplay: '1–3 hrs',
    energyDensityNeed: 98,
    cycleCostNeed: 40,
    abundanceNeed: 35,
    durationNeed: 18,
    whyMatch: 'Compact Lithium-Ion cells fit in pockets and keep drones light enough to fly!',
    wrongHint: 'Flying drones and phones need tiny, lightweight power—route to Lithium-Ion (1)!',
  },
  {
    id: 'electric_ferry',
    title: 'Fast Commuter E-Bike Fleet',
    shortTag: 'E-Bikes · 2h',
    targetChemistry: 'lithium',
    description: 'Swappable bike packs must be light enough for riders to carry upstairs.',
    durationDisplay: '1–3 hrs',
    energyDensityNeed: 90,
    cycleCostNeed: 50,
    abundanceNeed: 45,
    durationNeed: 20,
    whyMatch: 'Lithium-Ion keeps portable e-bike packs light enough to lift with one hand!',
    wrongHint: 'Portable rider-carried packs need high energy density—use Lithium-Ion (1)!',
  },

  // Sodium-Ion
  {
    id: 'city_car',
    title: 'Budget City Commuter Car',
    shortTag: 'City Car · 4h',
    targetChemistry: 'sodium',
    description: 'Short daily city hops where low price and abundant salt materials beat top range.',
    durationDisplay: '3–5 hrs',
    energyDensityNeed: 65,
    cycleCostNeed: 85,
    abundanceNeed: 95,
    durationNeed: 32,
    whyMatch: 'Sodium-Ion cuts car costs using abundant salt—ideal for affordable city driving!',
    wrongHint: 'Budget city cars prioritize low cost & abundant materials—try Sodium-Ion (2)!',
  },
  {
    id: 'urban_ebus',
    title: 'Cold-Weather School E-Bus',
    shortTag: 'City Bus · 5h',
    targetChemistry: 'sodium',
    description: 'Neighborhood bus route needing affordable, cold-safe batteries charged every night.',
    durationDisplay: '4–6 hrs',
    energyDensityNeed: 62,
    cycleCostNeed: 84,
    abundanceNeed: 92,
    durationNeed: 38,
    whyMatch: 'Sodium-Ion works great in freezing mornings and saves cities money on bus fleets!',
    wrongHint: 'Affordable short-route urban transit fits Sodium-Ion (2) best!',
  },
  {
    id: 'micro_van',
    title: 'Neighborhood Parcel Van',
    shortTag: 'Parcel Van · 4h',
    targetChemistry: 'sodium',
    description: 'Low-speed local delivery van prioritizing low battery cost and abundant materials.',
    durationDisplay: '3–5 hrs',
    energyDensityNeed: 66,
    cycleCostNeed: 86,
    abundanceNeed: 94,
    durationNeed: 35,
    whyMatch: 'Sodium-Ion delivers reliable local range without expensive scarce metals!',
    wrongHint: 'Low-cost local delivery vans match Sodium-Ion (2)!',
  },

  // Pumped Hydro
  {
    id: 'solar_evening',
    title: 'Overnight Solar Peak Shift',
    shortTag: 'Night Grid · 10h',
    targetChemistry: 'hydro',
    description: 'Store huge midday solar surpluses to power an entire valley through the night.',
    durationDisplay: '8–12 hrs',
    energyDensityNeed: 18,
    cycleCostNeed: 88,
    abundanceNeed: 90,
    durationNeed: 60,
    whyMatch: 'Pumped Hydro moves huge amounts of water to supply steady overnight grid power!',
    wrongHint: 'Massive 8–12 hour overnight grid shifting is Pumped Hydro (3) territory!',
  },
  {
    id: 'valley_reservoir',
    title: 'Mountain Valley Evening Peak',
    shortTag: 'Peak Dam · 12h',
    targetChemistry: 'hydro',
    description: 'Stationary utility storage bridging sunset dinner rush until morning sunrise.',
    durationDisplay: '10–12 hrs',
    energyDensityNeed: 15,
    cycleCostNeed: 90,
    abundanceNeed: 88,
    durationNeed: 64,
    whyMatch: 'Pumped Hydro turbines spin up fast for 10–12 hours of clean evening grid power!',
    wrongHint: 'Stationary 10–12 hour daily grid power matches Pumped Hydro (3)!',
  },

  // Iron-Air
  {
    id: 'wind_lull_4day',
    title: '4-Day Calm Wind Lull',
    shortTag: '4-Day Lull · 100h',
    targetChemistry: 'ironair',
    description: 'Keep city hospitals and homes powered through 4 straight days of calm wind.',
    durationDisplay: '100 hrs',
    energyDensityNeed: 18,
    cycleCostNeed: 96,
    abundanceNeed: 98,
    durationNeed: 90,
    whyMatch: 'Iron-Air rust batteries deliver 100 hours of ultra-cheap multi-day grid electricity!',
    wrongHint: 'A 100-hour multi-day electric lull needs Iron-Air Rust (4)!',
  },
  {
    id: 'cloudy_week_grid',
    title: 'Storm-Front City Backup',
    shortTag: 'Storm Grid · 96h',
    targetChemistry: 'ironair',
    description: 'Regional electricity backup using ultra-abundant iron during a 4-day cloudy spell.',
    durationDisplay: '96–100 hrs',
    energyDensityNeed: 20,
    cycleCostNeed: 95,
    abundanceNeed: 98,
    durationNeed: 88,
    whyMatch: 'Iron-Air uses abundant iron and air to carry cities across 4-day weather lulls!',
    wrongHint: 'Multi-day 96–100 hour electric grid backup needs Iron-Air (4)!',
  },

  // Thermal Sand
  {
    id: 'winter_district',
    title: 'Week-Long Winter Town Heating',
    shortTag: 'Town Heat · 7d',
    targetChemistry: 'sand',
    description: 'Keep apartments and schools warm during a freezing 7-day winter wind lull.',
    durationDisplay: '7–14 days',
    energyDensityNeed: 16,
    cycleCostNeed: 95,
    abundanceNeed: 100,
    durationNeed: 100,
    whyMatch: 'Thermal Sand Silos hold 500°C heat for weeks to warm whole towns cheaply!',
    wrongHint: 'Week-long winter heating uses Thermal Sand Silos (5)!',
  },
  {
    id: 'industrial_steam',
    title: 'Clean Factory Process Heat',
    shortTag: 'Heat Silo · 10d',
    targetChemistry: 'sand',
    description: 'Store surplus wind power as 500°C hot sand to run bakeries and district pipes.',
    durationDisplay: '7+ days',
    energyDensityNeed: 18,
    cycleCostNeed: 96,
    abundanceNeed: 100,
    durationNeed: 98,
    whyMatch: 'Storing energy directly as hot sand is super cheap for week-long heating!',
    wrongHint: 'High-heat week-long thermal storage belongs in Thermal Sand (5)!',
  },
];

export const BLACKOUT_SCENARIOS: BlackoutScenario[] = [
  {
    id: 'evening_sunset_drop',
    title: 'Sunset Peak Blackout',
    weatherEvent: 'Sudden evening cloudbank + 10-hour overnight demand',
    failedChemistry: 'lithium',
    failedSummary:
      'The 3-hour Lithium-Ion bank ran empty halfway through the evening dinner rush!',
    requiredDurationLabel: '8–12 hours of steady overnight grid power',
    validSolutions: ['hydro', 'ironair'],
    minUnlockRequired: 'hydro',
    wrongFeedback: {
      lithium:
        'Lithium-Ion only lasted 3 hours—too expensive and short for a whole city overnight!',
      sodium:
        'Sodium-Ion stretched to 5 hours, then dimmed out before sunrise. We need 10+ hours!',
      sand:
        'Thermal Sand stores heat for radiators, not fast evening electricity for TVs & lights.',
    },
    successFeedback:
      'Pumped Hydro turbines spun right up—releasing stored water power all night long!',
    rewardBp: 40,
    rewardScore: 250,
  },
  {
    id: 'four_day_wind_lull',
    title: '4-Day Rolling Wind Lull',
    weatherEvent: '96 hours of calm air & overcast skies across the region',
    failedChemistry: 'lithium',
    failedSummary:
      '4-hour Lithium-Ion backup ran completely dry on Night 1 of a 4-day wind lull!',
    requiredDurationLabel: '100 hours (4+ days) of affordable electric backup',
    validSolutions: ['ironair'],
    minUnlockRequired: 'ironair',
    wrongFeedback: {
      lithium:
        'Lithium-Ion ran out after 4 hours—way too short for a 4-day wind lull!',
      sodium:
        'Sodium-Ion lasted 6 hours—great for city cars, but the grid still needs 90 more hours!',
      hydro:
        'Pumped Hydro held strong for 12 hours, then the upper reservoir emptied. We need 100 hours!',
      sand:
        'Thermal Sand heats homes well, but this hospital grid needs 100 hours of electricity!',
    },
    successFeedback:
      'Iron-Air rust batteries kicked in smoothly—delivering 100 hours of steady green power!',
    rewardBp: 50,
    rewardScore: 350,
  },
  {
    id: 'winter_cold_snap',
    title: '7-Day Winter Freeze & Wind Lull',
    weatherEvent: 'Week-long freezing wind lull starving the town heating grid',
    failedChemistry: 'sodium',
    failedSummary:
      'Short-duration 5-hour Sodium-Ion packs froze out on Day 1 of a 7-day winter cold snap!',
    requiredDurationLabel: '7+ days of ultra-cheap winter district heating',
    validSolutions: ['sand'],
    minUnlockRequired: 'sand',
    wrongFeedback: {
      lithium:
        'Lithium-Ion ran dry in 3 hours and costs far too much for week-long town heating!',
      sodium:
        'Sodium-Ion only lasted 5 hours—not nearly enough for a 7-day winter freeze!',
      hydro:
        'Pumped Hydro lasted 12 hours, leaving 6 freezing days without heat!',
      ironair:
        'Iron-Air covered 4 days of power, but a 7-day winter heating grid needs hot Thermal Sand!',
    },
    successFeedback:
      'The 500°C Thermal Sand Silo opened its heat exchangers—warming every home all week!',
    rewardBp: 60,
    rewardScore: 450,
  },
];

export const GLOSSARY: GlossaryEntry[] = [
  {
    id: 'energy_density',
    term: 'Energy Density',
    plainDefinition:
      'How much energy a battery holds for its weight and size. High energy density = light and compact (like Lithium-Ion for cars & phones).',
    realWorldTip: 'Moving things (cars, drones, phones) care most about lightweight energy density.',
  },
  {
    id: 'discharge_duration',
    term: 'Discharge Duration',
    plainDefinition:
      'How many hours a full battery can keep delivering power before it runs empty—from 2 hours up to 100+ hours or a whole week.',
    realWorldTip: 'Cities need long-duration storage when wind and sun take a multi-day break.',
  },
  {
    id: 'cycle_cost',
    term: 'Cycle Cost',
    plainDefinition:
      'How affordable it is to charge and discharge a battery over and over again. Lower cost means cheaper electricity bills for families.',
    realWorldTip: 'Grid batteries are stationary, so engineers trade lightness for ultra-low cost.',
  },
  {
    id: 'material_abundance',
    term: 'Material Abundance',
    plainDefinition:
      'How common a battery’s raw ingredients are on Earth. Salt (sodium), iron, water, and sand are super abundant and inexpensive.',
    realWorldTip: 'Using common materials lets us build huge grid storage without mining rare metals.',
  },
  {
    id: 'wind_lull',
    term: 'Rolling Wind Lull',
    plainDefinition:
      'A stretch of calm, cloudy days when wind turbines spin slowly and solar panels make less power—testing a city’s long-duration backup.',
    realWorldTip: 'Energy architects mix fast short batteries with 100-hour iron-air and sand silos!',
  },
  {
    id: 'grid_scale',
    term: 'Grid-Scale Storage',
    plainDefinition:
      'Giant stationary energy banks (like reservoirs, iron-air warehouses, and hot sand silos) that keep whole towns powered 24/7.',
    realWorldTip: 'Because grid storage never drives down a road, weight does not matter!',
  },
];
