import type { ConceptCard, FlowType, NodeKind, ShiftConfig } from './types';

export const CONCEPT_CARDS: Record<string, ConceptCard> = {
  intro_ro: {
    id: 'intro_ro',
    glossaryTerm: 'Reverse Osmosis (RO)',
    title: 'Welcome to Solar Brine Router!',
    body:
      "Hi! I'm Mentor Maya. Our coastal city needs fresh drinking water, and the ocean is right beside us! " +
      'Reverse Osmosis (RO) pushes seawater through a super-fine membrane—like a microscopic coffee filter—that lets pure water pass through while catching the salt.',
    realWorldFact:
      'Real desalination plants use spiral-wound membranes with pores 100,000 times smaller than a human hair to separate salt ions from drinking water.',
  },
  solar_battery: {
    id: 'solar_battery',
    glossaryTerm: 'Solar & Battery Buffer',
    title: 'Cloud Cover & Battery Buffers',
    body:
      'Solar panels make clean, cheap electricity when the sun shines, but clouds can pass overhead! ' +
      'Connecting a Battery Buffer stores extra sunny power and automatically releases it during clouds so your RO pumps never sputter.',
    realWorldFact:
      'Coastal solar-desalination plants pair photovoltaic arrays with lithium-iron-phosphate battery banks to smooth out sudden cloud shadows.',
  },
  hilltop_reservoir: {
    id: 'hilltop_reservoir',
    glossaryTerm: 'Hilltop Water Reservoir',
    title: 'Store Water Uphill for Nighttime!',
    body:
      'When night falls, solar panels stop making power. Instead of burning fossil fuels at night, pump extra fresh water UP to the Hilltop Reservoir during sunny hours! ' +
      'At night, gravity naturally feeds stored water downhill to the city.',
    realWorldFact:
      'Using elevated water tanks as "water batteries" is much cheaper than storing giant amounts of electricity—gravity delivers water for free!',
  },
  brine_mining: {
    id: 'brine_mining',
    glossaryTerm: 'Brine-Mineral Extraction',
    title: 'Zero-Harm Coastal Water & Brine Mining',
    body:
      'Leftover seawater after desalination is extra-salty "brine." Dumping concentrated brine into the ocean can suffocate coastal seagrass beds! ' +
      'Route your RO brine into the Brine-Mineral Extractor instead: it pulls out valuable Magnesium (Mg) and Lithium (Li) while keeping seagrass 100% healthy!',
    realWorldFact:
      'Seawater brine contains dissolved lithium (for clean-energy batteries) and magnesium (for lightweight metals). Mining brine turns waste into treasure!',
  },
  acid_wash: {
    id: 'acid_wash',
    glossaryTerm: 'Gentle Acid Wash Cycle',
    title: 'Keeping Filters Clear with Acid Wash',
    body:
      'As minerals crystallize inside the Brine Extractor, chalky scale slowly builds up on the filters—just like hard-water spots on a kettle. ' +
      'When Filter Scale climbs above 50%, tap the Acid Wash button to run a gentle flush and restore full flow!',
    realWorldFact:
      'Real desalination engineers run mild citric-acid "Clean-In-Place" (CIP) cycles to dissolve mineral scale safely without harming membranes.',
  },
  pressure_recovery: {
    id: 'pressure_recovery',
    glossaryTerm: 'Pressure-Recovery Exchanger',
    title: 'Recycle Pressure to Save Energy!',
    body:
      'High-pressure brine leaving an RO membrane still carries huge hydraulic energy. ' +
      'Connect a Pressure-Recovery Exchanger to recycle that pressure back into incoming seawater—cutting power use in half! Use the bottom slider to tune recovery (around 75–85% is the sweet spot).',
    realWorldFact:
      'Modern rotary pressure exchangers recover up to 96% of brine pressure energy, making seawater desalination over 50% more energy-efficient than 30 years ago!',
  },
};

/**
 * Valid directed connections between node kinds and their resulting schematic flow type.
 */
export function getConnectionFlowType(fromKind: NodeKind, toKind: NodeKind): FlowType | null {
  if (fromKind === 'solar' && (toKind === 'ro' || toKind === 'battery' || toKind === 'extractor')) {
    return 'power';
  }
  if (fromKind === 'battery' && (toKind === 'ro' || toKind === 'extractor')) {
    return 'power';
  }
  if (fromKind === 'intake' && toKind === 'ro') {
    return 'seawater';
  }
  if (fromKind === 'ro' && (toKind === 'city' || toKind === 'reservoir')) {
    return 'fresh';
  }
  if (fromKind === 'reservoir' && toKind === 'city') {
    return 'fresh';
  }
  if (fromKind === 'ro' && toKind === 'extractor') {
    return 'brine';
  }
  if (fromKind === 'ro' && toKind === 'exchanger') {
    return 'pressure';
  }
  if (fromKind === 'exchanger' && toKind === 'ro') {
    return 'pressure';
  }
  return null;
}

export const SHIFTS: ShiftConfig[] = [
  {
    index: 0,
    number: 1,
    name: 'First Clean Gallon',
    subtitle: 'Guided Dry Run: Power and pipe your first Reverse-Osmosis loop.',
    nodes: [
      { id: 'intake1', kind: 'intake', label: 'Seawater Intake', x: 350, y: 400 },
      { id: 'solar1', kind: 'solar', label: 'Solar Array', x: 640, y: 222 },
      { id: 'ro1', kind: 'ro', label: 'RO Membrane', x: 640, y: 400 },
      { id: 'city1', kind: 'city', label: 'City Water Hub', x: 985, y: 400 },
    ],
    waterGoal: 60,
    mineralGoal: 0,
    minSeagrass: 80,
    hasDayNightCycle: false,
    brineDamagesSeagrass: false,
    hasExchangerControl: false,
    hasAcidWashControl: false,
    dayDurationSeconds: 70,
    cityDemandRate: 2.2,
    introConcepts: ['intro_ro'],
    tutorialSteps: [
      {
        id: 'step_solar_ro',
        promptHtml: '<strong>Step 1 of 4:</strong> Click or drag from <strong>Solar Array</strong> to <strong>RO Membrane</strong> to supply clean power.',
        highlightFrom: 'solar1',
        highlightTo: 'ro1',
        check: 'connect',
      },
      {
        id: 'step_intake_ro',
        promptHtml: '<strong>Step 2 of 4:</strong> Connect <strong>Seawater Intake</strong> to <strong>RO Membrane</strong> to pump ocean water in.',
        highlightFrom: 'intake1',
        highlightTo: 'ro1',
        check: 'connect',
      },
      {
        id: 'step_ro_city',
        promptHtml: '<strong>Step 3 of 4:</strong> Connect <strong>RO Membrane</strong> to <strong>City Water Hub</strong> to deliver fresh drinking water!',
        highlightFrom: 'ro1',
        highlightTo: 'city1',
        check: 'connect',
      },
      {
        id: 'step_deliver_water',
        promptHtml: '<strong>Step 4 of 4:</strong> Awesome! Watch pure water pulse to the city until you reach <strong>60 gal</strong>!',
        check: 'water',
        targetValue: 60,
      },
    ],
  },
  {
    index: 1,
    number: 2,
    name: 'Sun, Clouds & Gravity',
    subtitle: 'Buffer cloud cover with batteries and store daytime water uphill for nightfall.',
    nodes: [
      { id: 'intake1', kind: 'intake', label: 'Seawater Intake', x: 335, y: 405 },
      { id: 'solar1', kind: 'solar', label: 'Solar Array', x: 525, y: 185 },
      { id: 'battery1', kind: 'battery', label: 'Battery Buffer', x: 725, y: 185 },
      { id: 'ro1', kind: 'ro', label: 'RO Membrane', x: 625, y: 405 },
      { id: 'reservoir1', kind: 'reservoir', label: 'Hilltop Reservoir', x: 960, y: 205 },
      { id: 'city1', kind: 'city', label: 'City Water Hub', x: 1005, y: 445 },
    ],
    initialConnections: [
      ['intake1', 'ro1'],
      ['solar1', 'ro1'],
      ['ro1', 'city1'],
    ],
    waterGoal: 120,
    mineralGoal: 0,
    minSeagrass: 80,
    hasDayNightCycle: true,
    brineDamagesSeagrass: false,
    hasExchangerControl: false,
    hasAcidWashControl: false,
    dayDurationSeconds: 56,
    cityDemandRate: 2.6,
    introConcepts: ['solar_battery', 'hilltop_reservoir'],
    tutorialSteps: [
      {
        id: 'step_solar_bat',
        promptHtml: '<strong>Tip:</strong> Connect <strong>Solar Array → Battery Buffer</strong> and <strong>Battery Buffer → RO Membrane</strong> for cloud backup!',
        highlightFrom: 'solar1',
        highlightTo: 'battery1',
        check: 'connect',
      },
      {
        id: 'step_ro_res',
        promptHtml: '<strong>Gravity Storage:</strong> Route <strong>RO Membrane → Hilltop Reservoir</strong> and <strong>Hilltop Reservoir → City Water Hub</strong> for nighttime water!',
        highlightFrom: 'ro1',
        highlightTo: 'reservoir1',
        check: 'connect',
      },
    ],
  },
  {
    index: 2,
    number: 3,
    name: 'Salt to Treasure',
    subtitle: 'Mine Magnesium & Lithium from brine and run Acid Wash cycles to protect seagrass.',
    nodes: [
      { id: 'intake1', kind: 'intake', label: 'Seawater Intake', x: 325, y: 380 },
      { id: 'solar1', kind: 'solar', label: 'Solar Array', x: 505, y: 175 },
      { id: 'battery1', kind: 'battery', label: 'Battery Buffer', x: 695, y: 175 },
      { id: 'ro1', kind: 'ro', label: 'RO Membrane', x: 605, y: 380 },
      { id: 'extractor1', kind: 'extractor', label: 'Brine Extractor', x: 605, y: 565 },
      { id: 'reservoir1', kind: 'reservoir', label: 'Hilltop Reservoir', x: 960, y: 195 },
      { id: 'city1', kind: 'city', label: 'City Water Hub', x: 1010, y: 420 },
    ],
    initialConnections: [
      ['intake1', 'ro1'],
      ['solar1', 'ro1'],
      ['solar1', 'battery1'],
      ['battery1', 'ro1'],
      ['ro1', 'reservoir1'],
      ['reservoir1', 'city1'],
      ['ro1', 'city1'],
    ],
    waterGoal: 140,
    mineralGoal: 40,
    minSeagrass: 85,
    hasDayNightCycle: true,
    brineDamagesSeagrass: true,
    hasExchangerControl: false,
    hasAcidWashControl: true,
    dayDurationSeconds: 60,
    cityDemandRate: 2.8,
    introConcepts: ['brine_mining', 'acid_wash'],
    tutorialSteps: [
      {
        id: 'step_ro_ext',
        promptHtml: '<strong>Protect Seagrass!</strong> Connect <strong>RO Membrane → Brine Extractor</strong> to stop salty brine discharge and mine Mg &amp; Li!',
        highlightFrom: 'ro1',
        highlightTo: 'extractor1',
        check: 'connect',
      },
      {
        id: 'step_power_ext',
        promptHtml: '<strong>Power the Refinery:</strong> Connect <strong>Battery Buffer</strong> or <strong>Solar Array</strong> to <strong>Brine Extractor</strong>, and use <strong>Acid Wash</strong> when scale rises!',
        highlightFrom: 'battery1',
        highlightTo: 'extractor1',
        check: 'connect',
      },
    ],
  },
  {
    index: 3,
    number: 4,
    name: 'Master Water-Energy Nexus',
    subtitle: 'Tune Pressure-Recovery Exchangers to achieve high-efficiency, zero-harm coastal water.',
    nodes: [
      { id: 'intake1', kind: 'intake', label: 'Seawater Intake', x: 315, y: 385 },
      { id: 'solar1', kind: 'solar', label: 'Solar Array', x: 485, y: 168 },
      { id: 'battery1', kind: 'battery', label: 'Battery Buffer', x: 685, y: 168 },
      { id: 'exchanger1', kind: 'exchanger', label: 'Pressure Exchanger', x: 470, y: 555 },
      { id: 'ro1', kind: 'ro', label: 'RO Membrane', x: 605, y: 375 },
      { id: 'extractor1', kind: 'extractor', label: 'Brine Extractor', x: 755, y: 555 },
      { id: 'reservoir1', kind: 'reservoir', label: 'Hilltop Reservoir', x: 965, y: 185 },
      { id: 'city1', kind: 'city', label: 'City Water Hub', x: 1020, y: 415 },
    ],
    initialConnections: [
      ['intake1', 'ro1'],
      ['solar1', 'battery1'],
      ['battery1', 'ro1'],
      ['ro1', 'reservoir1'],
      ['reservoir1', 'city1'],
      ['ro1', 'city1'],
      ['ro1', 'extractor1'],
      ['battery1', 'extractor1'],
    ],
    waterGoal: 200,
    mineralGoal: 70,
    minSeagrass: 90,
    hasDayNightCycle: true,
    brineDamagesSeagrass: true,
    hasExchangerControl: true,
    hasAcidWashControl: true,
    dayDurationSeconds: 64,
    cityDemandRate: 3.1,
    introConcepts: ['pressure_recovery'],
    tutorialSteps: [
      {
        id: 'step_ro_exch',
        promptHtml: '<strong>Energy Saver:</strong> Connect <strong>RO Membrane → Pressure Exchanger</strong> and tune the <strong>Pressure Recovery</strong> slider at the bottom!',
        highlightFrom: 'ro1',
        highlightTo: 'exchanger1',
        check: 'connect',
      },
    ],
  },
];
