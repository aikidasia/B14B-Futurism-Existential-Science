import type { ConceptCard, ConceptId, GlossaryEntry, MilestoneDef, UpgradeDef } from '../types';

export const CONCEPT_CARDS: Record<ConceptId, ConceptCard> = {
  thermal_gradient: {
    id: 'thermal_gradient',
    kicker: 'Step 1 • Subsurface Mapping',
    title: 'Thermal Gradient',
    body:
      'Earth gets warmer the deeper you dig — roughly 25–35°C hotter every kilometer! Some underground zones hide extra-hot granite pockets glowing bright amber on your scanner. Cooler slate-blue areas hold less heat.',
    realWorld:
      'Real-world connection: Geologists use seismic sensors and temperature probes to map underground rock layers before bringing in a drill rig.'
  },
  closed_loop: {
    id: 'closed_loop',
    kicker: 'Step 2 • Clean Energy Loop',
    title: 'Closed-Loop Deep Well',
    body:
      'Your drill just completed a closed-loop heat exchanger! Cool fluid travels down one pipe, absorbs heat from scalding rock, and rises back up glowing amber to warm homes and spin electric turbines — all without pumping underground water or burning fuel.',
    realWorld:
      'Real-world connection: Because Earth’s internal heat never turns off, deep closed-loop geothermal provides steady 24/7 "Baseload Power" even on freezing, windless winter nights.'
  },
  pressure_spike: {
    id: 'pressure_spike',
    kicker: 'Safety Alert • Fluid Physics',
    title: 'Pressure Spike & Relief Valve',
    body:
      'Superheated fluid expands rapidly! When a well’s pressure gauge flashes red, select the VALVE tool (or tap the glowing valve badge on the well) to safely vent excess steam and keep the pipes steady.',
    realWorld:
      'Real-world connection: Geothermal plants use pressure-relief valves and sensors—just like a high-tech teapot whistle—to keep deep heat loops running safely.'
  },
  fault_line: {
    id: 'fault_line',
    kicker: 'Geology Alert • Crust Movement',
    title: 'Shifting Fault Line',
    body:
      'A deep crack in the rock—called a fault line—just shifted! Drilling or running a well right through an active fault can cause tiny tremors and cut power output. Use the VALVE / MOVE tool to safely seal and relocate that well to a calmer site.',
    realWorld:
      'Real-world connection: Modern geothermal engineers monitor micro-seismic sensors continuously and avoid active tectonic faults to keep communities safe.'
  },
  drill_alloys: {
    id: 'drill_alloys',
    kicker: 'Engineering Upgrade • Deep Crust',
    title: 'Deep-Drill Bit Alloys & Millimeter-Wave',
    body:
      'Ordinary steel bits wear out in hard granite below 4.5 km. Open the UPGRADES lab to unlock Diamond-Tungsten Alloy bits (7.5 km) and Millimeter-Wave Gyrotron drills (10 km) that vaporize solid rock to reach 350°C+ granite!',
    realWorld:
      'Real-world connection: Researchers are using millimeter-wave energy beams—originally built for fusion labs—to drill ultra-deep geothermal wells anywhere on Earth.'
  },
  regional_interconnect: {
    id: 'regional_interconnect',
    kicker: 'Grid Milestone • Clean Future',
    title: 'Regional Grid Interconnect',
    body:
      'Your geothermal wells now generate enough steady winter heat to help neighboring towns! Build the Regional Interconnect in the UPGRADES lab to share zero-carbon electricity and district heating across the whole valley.',
    realWorld:
      'Real-world connection: Interconnected regional grids balance winter heating demand across cities so clean baseload power reaches everyone reliably.'
  }
};

export const GLOSSARY_ENTRIES: GlossaryEntry[] = [
  {
    term: 'Baseload Power',
    definition:
      'Steady, round-the-clock electricity (24 hours a day, 7 days a week) that cities always need—even when the sun isn’t shining or the wind stops blowing.'
  },
  {
    term: 'Thermal Gradient',
    definition:
      'How quickly rock temperature increases as you go deeper underground. Deeper granite is much hotter than shallow soil.'
  },
  {
    term: 'Closed-Loop Well',
    definition:
      'A sealed underground pipe loop that circulates fluid through hot rock like a giant radiator, bringing heat to the surface with zero carbon emissions.'
  },
  {
    term: 'District Heating',
    definition:
      'Insulated underground pipes that carry warm water from a central geothermal station directly into neighborhood homes, schools, and libraries.'
  },
  {
    term: 'Fault Line',
    definition:
      'A fracture or crack between blocks of rock in Earth’s crust. When rock shifts along a fault, it creates a seismic tremor.'
  },
  {
    term: 'Millimeter-Wave Drilling',
    definition:
      'Next-generation drilling that uses high-energy beams to melt and vaporize ultra-hard granite 5–10 km deep without wearing down metal drill bits.'
  },
  {
    term: 'Regional Interconnect',
    definition:
      'High-capacity power towers and insulated heat pipelines linking neighboring cities so they can share clean geothermal energy.'
  }
];

export const UPGRADES: UpgradeDef[] = [
  {
    id: 'alloy_bit',
    name: 'Diamond-Tungsten Alloy Bit',
    cost: 170,
    maxDepthKm: 7.5,
    description: 'Drills through hard basement granite down to 7.5 km (+45% drill speed).'
  },
  {
    id: 'mmwave_drill',
    name: 'Millimeter-Wave Gyrotron',
    cost: 340,
    maxDepthKm: 10.0,
    requires: 'alloy_bit',
    description: 'Beams vaporize solid granite down to 10.0 km for 350°C+ superhot loops!'
  },
  {
    id: 'district_pipes',
    name: 'District Heating Network',
    cost: 140,
    description: 'Insulated city heat loops boost every well’s MW output by +25%.'
  },
  {
    id: 'seismic_dampers',
    name: 'Smart Pressure & Seismic Dampers',
    cost: 200,
    description: 'Reduces pressure spike buildup and halves seismic stress near faults.'
  },
  {
    id: 'regional_interconnect',
    name: 'Regional Grid Interconnect',
    cost: 290,
    description: 'Links neighboring winter towns (+40% credits/sec & unlocks Final Milestone).'
  }
];

export const MILESTONES: MilestoneDef[] = [
  {
    level: 1,
    title: 'Milestone 1 / 3 • Winter Town',
    targetMw: 45,
    rewardCredits: 120,
    description: 'Supply 45 MW of steady heat & power to Winter Town.'
  },
  {
    level: 2,
    title: 'Milestone 2 / 3 • Deep Granite City',
    targetMw: 105,
    rewardCredits: 180,
    description: 'Upgrade drill bits & supply 105 MW during the winter cold snap.'
  },
  {
    level: 3,
    title: 'Milestone 3 / 3 • Regional Baseload',
    targetMw: 185,
    requiresInterconnect: true,
    rewardCredits: 250,
    description: 'Build the Regional Interconnect & supply 185 MW zero-carbon baseload!'
  }
];

export const TUTORIAL_STEPS: Array<{ tag: string; desktop: string; touch: string }> = [
  {
    tag: 'Tutorial 1 / 3 • Thermal Mapping',
    desktop: 'Click any surface site marker (Sites A–G) to deploy a Thermal Scanner and reveal underground heat.',
    touch: 'Tap any surface site marker (Sites A–G) to deploy a Thermal Scanner and reveal underground heat.'
  },
  {
    tag: 'Tutorial 2 / 3 • Closed-Loop Drilling',
    desktop: 'Nice scan! Now select DRILL below and click your scanned site to drill a closed-loop heat well.',
    touch: 'Nice scan! Now tap DRILL below and tap your scanned site to drill a closed-loop heat well.'
  },
  {
    tag: 'Tutorial 3 / 3 • Power the Winter City',
    desktop: 'Your first heat loop is glowing! Scan hotter amber zones & drill more wells to reach 45 MW for Winter Town.',
    touch: 'Your first heat loop is glowing! Scan hotter amber zones & drill more wells to reach 45 MW for Winter Town.'
  }
];
