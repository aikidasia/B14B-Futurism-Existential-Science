import { ConceptCard, ConceptId, GlossaryEntry, StageConfig, TutorialStep } from './types';

export const CONCEPT_CARDS: Record<ConceptId, ConceptCard> = {
  atmospheric: {
    id: 'atmospheric',
    kicker: 'CONCEPT 1 • ATMOSPHERIC PRESSURE',
    title: 'Liquid Salt at 1.0 atm Pressure',
    plain:
      'Traditional reactors boil water under huge pressure—like a giant pressure cooker. A Molten-Salt Thorium Reactor dissolves nuclear fuel in liquid fluoride salt that stays liquid at normal room pressure (1.0 atm), so it cannot have a high-pressure steam explosion.',
    realWorld:
      'Real nuclear engineers design molten-salt loops with thin-walled, low-pressure vessels instead of thick high-pressure steel domes, making plants simpler and inherently safer.',
    action:
      'Use the + Neutron Flux button (or Up/W key) to warm the liquid salt core toward 650°C and start generating clean heat.'
  },
  ntc: {
    id: 'ntc',
    kicker: 'CONCEPT 2 • PASSIVE PHYSICS SAFETY',
    title: 'Negative Temperature Coefficient (NTC)',
    plain:
      'Notice how the molten salt expands as it gets hotter! When liquid fuel expands, its atoms move farther apart, making it harder for neutrons to split them. That means overheating automatically slows down fission—like a built-in thermostat made of physics.',
    realWorld:
      'Engineers call this a "Negative Temperature Coefficient of Reactivity." Even if every computer shut off, the laws of physics naturally push the reactor back toward a steady temperature.',
    action:
      'Balance Neutron Flux with Coolant Valve V3 to keep Core Temp in the glowing 620°C–740°C sweet spot.'
  },
  breeding: {
    id: 'breeding',
    kicker: 'CONCEPT 3 • FUEL BREEDING LOOP',
    title: 'Breeding Thorium-232 into Uranium-233',
    plain:
      'Thorium-232 is abundant in Earth’s crust, but it cannot split on its own. When you route Thorium salt past the reactor core, it catches stray neutrons and transforms into Uranium-233—fresh fuel that keeps the reactor running!',
    realWorld:
      'A thorium breeder loop can extract over 100× more energy from the same amount of mined rock than a conventional once-through reactor, while producing far less long-lived radioactive waste.',
    action:
      'Open Valve V1 (Breed) to circulate Thorium-232 through the neutron zone, then open Valve V2 (Feed) to pump fresh U-233 into the core.'
  },
  scale_flush: {
    id: 'scale_flush',
    kicker: 'CONCEPT 4 • ONLINE MAINTENANCE',
    title: 'Pipe Scale & Chemical Flush Cycles',
    plain:
      'As nuclear fuel splits, leftover fission atoms and minerals can stick to pipe walls like mineral scale inside a kettle. Scale narrows the pipes and blocks cooling, while hot salt slowly causes corrosion.',
    realWorld:
      'Because the fuel is liquid, molten-salt engineers can chemically clean and filter the salt while the reactor is still running—removing waste gases and keeping pipes clean without shutting down.',
    action:
      'Watch the Scale/Corr gauge. Tap Valve V4 (Flush) or press F to send a teal cleaning wave through the pipes whenever scale climbs above 25%.'
  },
  freeze_plug: {
    id: 'freeze_plug',
    kicker: 'CONCEPT 5 • PASSIVE EMERGENCY DRAIN',
    title: 'The Melting Freeze Plug',
    plain:
      'At the bottom of the core sits a small plug of frozen salt kept solid by a cooling fan. If the reactor gets too hot (>850°C) or power fails, the plug melts automatically and gravity drains the glowing fuel into a wide cooling tank below—zero electricity or human action needed!',
    realWorld:
      'This "walk-away safe" drain tank spreads the fuel thin so it cools naturally by air and solidifies safely into stable salt blocks that cannot leak.',
    action:
      'Once the Drain Tank cools below 500°C, tap Pump Restart (or press R) to lift the salt back into the core and resume clean power.'
  },
  grid_balance: {
    id: 'grid_balance',
    kicker: 'CONCEPT 6 • ZERO-CARBON GRID',
    title: 'Matching Real-Time City Demand',
    plain:
      'Cities use more electricity in the morning and evening, and less at midday when rooftop solar panels peak. A flexible molten-salt reactor adjusts its heat output smoothly to keep the lights on 24/7 with zero carbon emissions.',
    realWorld:
      'Grid operators pair nuclear baseload and load-following plants with wind and solar to build a reliable, 100% clean electricity grid.',
    action:
      'Track the live Grid Demand target (MW) on the Power gauge, keep U-233 fueled, and flush scale before it blocks your coolant loop!'
  }
};

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: 'step-flux',
    badge: 'STEP 1/4',
    text: 'Tap <strong>+ Neutron Flux</strong> (to 50%+) to start fission and heat the 1.0 atm molten-salt core.',
    highlightTarget: 'flux'
  },
  {
    id: 'step-coolant',
    badge: 'STEP 2/4',
    text: 'Tap <strong>V3 Cool</strong> (or click the right teal valve) to set Coolant Flow to <strong>66%</strong> and spin the turbine.',
    highlightTarget: 'v3'
  },
  {
    id: 'step-steady',
    badge: 'STEP 3/4',
    text: 'Hold electrical power near <strong>40 MW</strong> (Core Temp 620–740°C). Watch salt expand if it gets hot!',
    highlightTarget: 'core'
  },
  {
    id: 'step-done',
    badge: 'STEP 4/4',
    text: 'Great control! Keep steady zero-carbon output to finish your orientation shift.',
    highlightTarget: null
  }
];

export const STAGES: StageConfig[] = [
  {
    index: 0,
    badge: 'STAGE 1',
    title: 'Start the Salt Loop',
    goalText: 'Generate ~40 MW steady clean power',
    targetMW: 40,
    toleranceMW: 11,
    requiredSteadySeconds: 10,
    enableBreeding: false,
    enableScale: false,
    dynamicDemand: false,
    introConcept: 'atmospheric',
    completeTitle: 'Orientation Shift Complete!',
    completeSummary:
      'You started an atmospheric-pressure molten-salt loop and generated steady zero-carbon electricity while watching thermal expansion keep reactivity stable.'
  },
  {
    index: 1,
    badge: 'STAGE 2',
    title: 'Thorium Fuel Breeder',
    goalText: 'Breed U-233 (V1+V2) & hold ~48 MW',
    targetMW: 48,
    toleranceMW: 11,
    requiredSteadySeconds: 16,
    enableBreeding: true,
    enableScale: false,
    dynamicDemand: false,
    introConcept: 'breeding',
    completeTitle: 'Fuel Breeding Mastered!',
    completeSummary:
      'By routing Thorium-232 through the neutron flux zone and feeding freshly bred U-233 back into the core, you sustained clean power with minimal nuclear waste.'
  },
  {
    index: 2,
    badge: 'STAGE 3',
    title: 'Scale Flush & Passive Safety',
    goalText: 'Flush scale (V4) & hold ~52 MW',
    targetMW: 52,
    toleranceMW: 12,
    requiredSteadySeconds: 20,
    enableBreeding: true,
    enableScale: true,
    dynamicDemand: false,
    introConcept: 'scale_flush',
    completeTitle: 'Maintenance Shift Cleared!',
    completeSummary:
      'You kept the heat-exchanger pipes clean with online chemical flushes and managed corrosion while delivering steady zero-carbon power.'
  },
  {
    index: 3,
    badge: 'STAGE 4',
    title: 'City Grid Sandbox',
    goalText: 'Match live City Demand & minimize waste',
    targetMW: 46,
    toleranceMW: 13,
    requiredSteadySeconds: 30,
    enableBreeding: true,
    enableScale: true,
    dynamicDemand: true,
    introConcept: 'grid_balance',
    completeTitle: 'Master Nuclear Design Engineer!',
    completeSummary:
      'You balanced a dynamic city grid with zero-carbon molten-salt power, bred your own U-233 fuel, and kept corrosion and waste near zero!'
  }
];

export const GLOSSARY_ENTRIES: GlossaryEntry[] = [
  {
    term: 'Molten-Salt Reactor (MSR)',
    definition:
      'A nuclear reactor where fuel is dissolved directly inside hot liquid fluoride salt at normal atmospheric pressure (1.0 atm) instead of solid metal rods under high water pressure.'
  },
  {
    term: 'Negative Temperature Coefficient (NTC)',
    definition:
      'A natural physics safety brake: when liquid fuel gets hotter, it expands and becomes less dense, which automatically slows down nuclear fission.'
  },
  {
    term: 'Passive Freeze Plug',
    definition:
      'A frozen plug of salt below the core. If the reactor overheats above 850°C, the plug melts on its own and gravity drains the fuel into a passively cooled safety tank.'
  },
  {
    term: 'Thorium-232 → Uranium-233 Breeding',
    definition:
      'Abundant Thorium-232 absorbs stray neutrons around the core and transforms into Uranium-233, creating new clean fuel while leaving far less long-lived waste.'
  },
  {
    term: 'Pipe Scale & Chemical Flush',
    definition:
      'Mineral and fission-product buildup inside pipes that slows coolant flow. An online chemical flush cleans the salt and scrubs waste without shutting down the plant.'
  },
  {
    term: 'Zero-Carbon Baseload Power',
    definition:
      'Steady, weather-independent electricity produced without burning fossil fuels or releasing carbon dioxide (CO₂) into the atmosphere.'
  }
];
