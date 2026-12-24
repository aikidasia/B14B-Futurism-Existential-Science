import {
  ConceptId,
  CrisisTemplate,
  GlossaryConcept,
  ScenarioConfig,
  ScenarioId,
  TutorialStep,
} from './types';

export const SCENARIOS: Record<ScenarioId, ScenarioConfig> = {
  qattara: {
    id: 'qattara',
    name: 'Qattara Hydro-Basin',
    shortTag: '-133m DEPRESSION',
    description:
      'Channel seawater 80 km inland into a below-sea-level desert depression for nonstop hydro-evaporation power, paired with coastal solar lines.',
    basinDepthMeters: 133,
    canalLengthKm: 80,
    hydroPotentialMW: 2600,
    solarPotentialMW: 1450,
    evapSaltRate: 1.0,
    ecoSensitivity: 0.95,
    baseCapExFactor: 1.0,
    targets: {
      minEnergyMW: 2400,
      minEcoHealth: 65,
      minSaltControl: 65,
      maxCostPerMWh: 65,
    },
    initialParams: {
      intakeFlow: 55,
      solarGrid: 45,
      dredgerCount: 2,
      ecoBuffer: 50,
    },
    realWorldNote:
      'Real engineers studied flooding the Qattara Depression for over a century. Evaporation keeps water flowing forever, but left-behind salt would turn the lake hyper-saline within decades unless actively managed.',
  },
  solar_canal: {
    id: 'solar_canal',
    name: 'Sahara HVDC Solar Canal',
    shortTag: 'TRANSCONTINENTAL',
    description:
      'Pair a shallower desert evaporation canal with massive high-voltage DC solar arrays exporting clean power across continents.',
    basinDepthMeters: 78,
    canalLengthKm: 120,
    hydroPotentialMW: 1650,
    solarPotentialMW: 2800,
    evapSaltRate: 1.18,
    ecoSensitivity: 1.15,
    baseCapExFactor: 1.12,
    targets: {
      minEnergyMW: 2650,
      minEcoHealth: 68,
      minSaltControl: 65,
      maxCostPerMWh: 72,
    },
    initialParams: {
      intakeFlow: 45,
      solarGrid: 65,
      dredgerCount: 2,
      ecoBuffer: 55,
    },
    realWorldNote:
      'Transcontinental HVDC solar grids can power millions of homes, yet huge upfront transmission costs and fragile desert oasis ecosystems make careful feasibility auditing essential.',
  },
};

export const GLOSSARY: Record<ConceptId, GlossaryConcept> = {
  hydro_evaporation: {
    id: 'hydro_evaporation',
    title: 'Hydro-Evaporation Power',
    tag: 'ENERGY SYSTEM',
    plainDefinition:
      'When seawater flows downhill into a deep desert basin below sea level, gravity spins hydro turbines to make electricity. The blazing desert sun evaporates the water into the sky, keeping the basin low so fresh seawater can keep rushing in!',
    everydayAnalogy:
      'Think of a sink with the faucet running while a giant hairdryer evaporates the water just as fast—the water wheel under the faucet can spin day and night.',
  },
  hvdc_solar: {
    id: 'hvdc_solar',
    title: 'HVDC Solar Transmission',
    tag: 'POWER GRID',
    plainDefinition:
      'HVDC stands for High-Voltage Direct Current. Normal power lines lose lots of electricity as heat over long distances, but HVDC super-highways carry desert solar power thousands of miles with minimal loss.',
    everydayAnalogy:
      'Like an express bullet train for electricity—it costs more to build the track, but delivers power far away much more efficiently.',
  },
  salt_crust: {
    id: 'salt_crust',
    title: 'Evaporation Salt Crust',
    tag: 'MAINTENANCE HAZARD',
    plainDefinition:
      'When salty ocean water evaporates in the desert sun, only pure water turns into vapor. All the salt stays behind and hardens into thick white crusts that shrink the basin and choke intake channels.',
    everydayAnalogy:
      'Leave a bowl of salty soup in the sun: once the water dries up, a crusty white ring of salt stays stuck to the bowl.',
  },
  dredger: {
    id: 'dredger',
    title: 'Desalination Dredger',
    tag: 'FIELD FLEET',
    plainDefinition:
      'A heavy-duty floating work barge with spinning metal scrubbers and high-pressure water jets. It grinds up hardened salt crusts and pumps concentrated brine to safe mineral-harvesting ponds.',
    everydayAnalogy:
      'Think of an industrial street-sweeper boat that scrapes salt off the lakebed so the power plant keeps running smoothly.',
  },
  eco_disruption: {
    id: 'eco_disruption',
    title: 'Ecological Impact & Buffers',
    tag: 'ENVIRONMENT',
    plainDefinition:
      'Flooding a desert changes local humidity, groundwater saltiness, and habitats for desert wildlife and nearby towns. Funding Eco Buffer Zones creates filtered wetlands and safe wildlife corridors.',
    everydayAnalogy:
      'Like planting a green park and rain garden around a new highway so nature and neighborhoods stay healthy.',
  },
  cost_mwh: {
    id: 'cost_mwh',
    title: 'Cost-per-MWh & White Elephants',
    tag: 'ECONOMICS',
    plainDefinition:
      'Engineers divide a megaproject’s total building and maintenance cost by the Megawatt-hours (MWh) of electricity it produces. If it costs too much for too little power, it becomes a "White Elephant"—an impressive-looking project that loses money.',
    everydayAnalogy:
      'A Megawatt-hour powers roughly 300 homes for an hour. Checking Cost-per-MWh is like comparing the price-per-ounce tag at the grocery store!',
  },
};

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    title: 'Welcome, Feasibility Engineer!',
    body: 'Your mission is to run a 10-year engineering audit on a planetary megaproject. Can we flood a below-sea-level desert basin for clean power—without ruining the ecosystem, choking on salt, or blowing the budget?',
    tip: 'Goal: Meet all 4 target gauges by Year 10 to earn a "Viable Civil Triumph" rating instead of a "White Elephant".',
  },
  {
    title: 'Balance the 4 Feasibility Gauges',
    body: 'Watch the top telemetry bar: Energy Output (MW), Eco Health (%), Salt Control (%), and Cost-per-MWh ($). Every engineering choice is a trade-off—more power often means more salt or higher cost!',
    tip: 'Click any gauge or "?" icon anytime to open a plain-language explanation of how that real-world system works.',
  },
  {
    title: 'Tune Your Blueprint Controls',
    body: 'Use the bottom sliders during the audit to adjust Intake Canal Flow, HVDC Solar Grid capacity, active Desalination Dredgers, and Eco Buffer Zones as conditions change.',
    tip: 'Start balanced, then fine-tune! Too much canal flow spikes salt buildup; too many idle dredgers raise Cost-per-MWh.',
  },
  {
    title: 'Direct Dredgers & Handle Crises',
    body: 'White salt crusts will grow inside the basin—click or tap any salt crust to send your nearest Desalination Dredger to scrub it! When a flashing RED warning marker appears, click it quickly to resolve protests or budget shortfalls.',
    tip: 'Ready to begin? You can pause (II) or speed up (2x) the simulation anytime from the top-right bar.',
  },
];

export const CRISIS_TEMPLATES: CrisisTemplate[] = [
  {
    id: 'wetland_protest',
    title: 'Environmental Protest at Rim Oasis',
    zoneLabel: 'SOUTH ECO-CORRIDOR',
    zonePos: { x: 0.56, y: 0.77 },
    description:
      'Local conservation groups and farmers are protesting rising saltwater seepage near the desert oasis wetlands.',
    realWorldContext:
      'Real megaprojects often stall when nearby communities are left out. Transparent mitigation funding builds trust and protects habitats.',
    conceptId: 'eco_disruption',
    choices: [
      {
        label: 'Fund Bio-Filter Wetland Barrier',
        impactText: 'Eco Health +14% • Cost +$5/MWh',
        ecoDelta: 14,
        costDelta: 5,
      },
      {
        label: 'Throttle Intake Canal & Reroute',
        impactText: 'Eco Health +8% • Intake Flow -10%',
        ecoDelta: 8,
        intakeAdjust: -10,
      },
      {
        label: 'Hold Hearing Later (Minimal Action)',
        impactText: 'Eco Health -9% • Cost -$2/MWh',
        ecoDelta: -9,
        costDelta: -2,
      },
    ],
  },
  {
    id: 'budget_shortfall',
    title: 'HVDC Converter Budget Shortfall',
    zoneLabel: 'NORTH SOLAR SUBSTATION',
    zonePos: { x: 0.66, y: 0.25 },
    description:
      'Copper and power-electronics prices spiked 22%, creating a mid-project financing gap on the HVDC solar transmission line.',
    realWorldContext:
      'Cost overruns are the #1 reason megaprojects turn into "White Elephants." Engineers must trim waste without cutting safety.',
    conceptId: 'cost_mwh',
    choices: [
      {
        label: 'Value-Engineer Modular Transformers',
        impactText: 'Cost -$7/MWh • Energy -110 MW (temp)',
        costDelta: -7,
        energyDelta: -110,
      },
      {
        label: 'Issue Green Infrastructure Bond',
        impactText: 'Cost +$3/MWh • Eco Health +6%',
        costDelta: 3,
        ecoDelta: 6,
      },
      {
        label: 'Cut Maintenance Reserve',
        impactText: 'Cost -$6/MWh • Salt Control -10%',
        costDelta: -6,
        saltDelta: -10,
      },
    ],
  },
  {
    id: 'salt_choke',
    title: 'Brine Crust Surge at Turbine Outfall',
    zoneLabel: 'WEST BASIN SHELF',
    zonePos: { x: 0.36, y: 0.49 },
    description:
      'A heatwave doubled evaporation speed, forming a dense salt shoal right below the hydro-turbine outfall!',
    realWorldContext:
      'In arid basins like the Dead Sea or Qattara, summer heatwaves accelerate evaporation and crystallize salt rapidly near shallow rims.',
    conceptId: 'salt_crust',
    choices: [
      {
        label: 'Deploy Emergency Dredger Overdrive',
        impactText: 'Salt Control +15% • Cost +$4/MWh',
        saltDelta: 15,
        costDelta: 4,
      },
      {
        label: 'Flush Outfall with High-Pressure Jet',
        impactText: 'Salt Control +9% • Eco Health -4%',
        saltDelta: 9,
        ecoDelta: -4,
      },
      {
        label: 'Reduce Turbine Flow Temporarily',
        impactText: 'Salt Control +6% • Intake Flow -10%',
        saltDelta: 6,
        intakeAdjust: -10,
      },
    ],
  },
  {
    id: 'canal_silt',
    title: 'Coastal Silt Buildup in Intake Canal',
    zoneLabel: 'INTAKE SLUICE GATES',
    zonePos: { x: 0.16, y: 0.48 },
    description:
      'Mediterranean coastal currents are washing heavy sand and silt into the intake sluice gates, slowing turbine flow.',
    realWorldContext:
      'Coastal canals require sediment traps and regular dredging, just like the Suez and Panama Canals.',
    conceptId: 'hydro_evaporation',
    choices: [
      {
        label: 'Install Automated Sediment Traps',
        impactText: 'Energy +130 MW • Cost +$4/MWh',
        energyDelta: 130,
        costDelta: 4,
      },
      {
        label: 'Divert Dredger Crew to Clear Gates',
        impactText: 'Energy +90 MW • Salt Control -6%',
        energyDelta: 90,
        saltDelta: -6,
      },
      {
        label: 'Run Turbines at Reduced Head',
        impactText: 'Energy -140 MW • Cost -$2/MWh',
        energyDelta: -140,
        costDelta: -2,
      },
    ],
  },
  {
    id: 'grid_protest',
    title: 'Migratory Bird Corridor Dispute',
    zoneLabel: 'EAST SOLAR CORRIDOR',
    zonePos: { x: 0.78, y: 0.56 },
    description:
      'Ornithologists flagged that high-voltage towers cross a seasonal migratory bird flyway.',
    realWorldContext:
      'Adding bird-safe diverters and burying short cable segments is a standard real-world engineering fix for clean-energy corridors.',
    conceptId: 'hvdc_solar',
    choices: [
      {
        label: 'Add High-Visibility Bird Diverters',
        impactText: 'Eco Health +11% • Cost +$3/MWh',
        ecoDelta: 11,
        costDelta: 3,
      },
      {
        label: 'Expand Eco Buffer Sanctuary',
        impactText: 'Eco Health +14% • Eco Buffer +10%',
        ecoDelta: 14,
        ecoBufferAdjust: 10,
      },
      {
        label: 'Keep Original Tower Routing',
        impactText: 'Eco Health -10% • Cost -$1/MWh',
        ecoDelta: -10,
        costDelta: -1,
      },
    ],
  },
];
