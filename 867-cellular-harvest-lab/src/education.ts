import type { ConceptDefinition, TankConfig, TutorialStep } from './types';

export const TANK_CONFIGS: TankConfig[] = [
  {
    id: 0,
    name: 'Bay 1 · 50L Pilot',
    volumeLiters: 50,
    tier: 'pilot',
    unlockCost: 0,
    baseYieldKg: 4.0,
    brothRefillCost: 110,
    basePayout: 680,
    description: 'Compact starter stainless-steel bioreactor for perfecting your muscle cell recipe.',
    normX: 0.30,
    normY: 0.36,
  },
  {
    id: 1,
    name: 'Bay 2 · 150L Scale-Up',
    volumeLiters: 150,
    tier: 'pilot',
    unlockCost: 1500,
    baseYieldKg: 11.0,
    brothRefillCost: 160,
    basePayout: 1350,
    description: 'Mid-size scale-up bioreactor that triples biomass output and drops cost per kg.',
    normX: 0.62,
    normY: 0.36,
  },
  {
    id: 2,
    name: 'Bay 3 · 500L Commercial',
    volumeLiters: 500,
    tier: 'industrial',
    unlockCost: 3400,
    baseYieldKg: 28.0,
    brothRefillCost: 220,
    basePayout: 2650,
    description: 'Commercial stainless vat with high-volume agitators for major economy-of-scale savings.',
    normX: 0.30,
    normY: 0.72,
  },
  {
    id: 3,
    name: 'Bay 4 · 1000L Mega-Vat',
    volumeLiters: 1000,
    tier: 'industrial',
    unlockCost: 6200,
    baseYieldKg: 55.0,
    brothRefillCost: 280,
    basePayout: 4400,
    description: 'Flagship supermarket-scale bioreactor capable of driving cultured meat to $12/kg price parity!',
    normX: 0.62,
    normY: 0.72,
  },
];

export const CONCEPTS: Record<string, ConceptDefinition> = {
  welcome_bioreactor: {
    id: 'welcome_bioreactor',
    tag: 'Cellular Agriculture 101',
    title: 'Welcome to Cellular Harvest Lab!',
    plainExplanation:
      'Instead of raising a whole cow for years just to eat its muscle, a bioreactor gives real animal muscle cells a warm, sterile home with food and oxygen so they multiply naturally in days.',
    realWorldConnection:
      'Stainless-steel bioreactors (called cultivators) work a lot like giant gleaming brewery tanks—except they grow protein-rich muscle and fat cells using far less land and water.',
  },
  nutrient_broth: {
    id: 'nutrient_broth',
    tag: 'Cell Nutrition',
    title: 'Nutrient Broth & Growth Factors',
    plainExplanation:
      'Nutrient broth is the liquid "smoothie" of amino acids, sugars, vitamins, and special signaling proteins called Growth Factors that tell muscle cells when to divide. Higher growth-factor settings speed up growth, but cost more!',
    realWorldConnection:
      'In real cultured-meat startups, growth factors were once the most expensive ingredient. Engineers use precision fermentation and smart dosing (Eco/Balanced modes) to cut broth costs by over 90%.',
  },
  oxygen_perfusion: {
    id: 'oxygen_perfusion',
    tag: 'Respiration & Perfusion',
    title: 'Oxygen Perfusion & Algae Co-Culture',
    plainExplanation:
      'Growing muscle cells breathe oxygen just like you do! A Micro-Sparger blasts emergency tiny oxygen bubbles into the tank, while a Photosynthetic Algae Co-Culture uses light and living green algae to supply steady, low-cost oxygen automatically.',
    realWorldConnection:
      'Real bioprocess engineers are testing symbiotic algae photobioreactors alongside animal cells: the muscle cells exhale CO₂, and the algae turn that CO₂ right back into fresh oxygen!',
  },
  scaffolding: {
    id: 'scaffolding',
    tag: 'Tissue Engineering',
    title: 'Plant-Based Textured Scaffolding',
    plainExplanation:
      'Without a frame to hold onto, muscle cells grow into a loose liquid. Edible plant-based scaffolds—like porous Soy-Protein Matrices or aligned Electrospun Cellulose Meshes—give cells tiny climbing trellises so they form real, chewy meat texture.',
    realWorldConnection:
      'Food scientists spin plant fibers (similar to cotton candy machines at a microscopic scale!) so muscle fibers line up in parallel bundles, creating realistic burger patties and whole-cut steaks.',
  },
  hepa_sterility: {
    id: 'hepa_sterility',
    tag: 'Cleanroom Biosecurity',
    title: 'HEPA Air Curtains & Sterility',
    plainExplanation:
      'Because animal cells grow slowly compared to wild bacteria, even a few airborne microbes can spoil a tank. Firing the HEPA Air Curtain sweeps ultra-filtered sterile air across the lab to block contaminants before they reach your bioreactors.',
    realWorldConnection:
      'Real cellular-agriculture cleanrooms use hospital-grade HEPA filters and positive air pressure so cultured meat stays 100% safe without needing routine antibiotics.',
  },
  price_parity: {
    id: 'price_parity',
    tag: 'Food Economics',
    title: 'Economies of Scale & Price Parity',
    plainExplanation:
      'Price Parity means making cultured meat cost about the same as regular grocery-store meat ($12/kg). Unlocking larger bioreactors, connecting algae oxygen, and mastering scaffolding dramatically lowers your cost per kilogram!',
    realWorldConnection:
      'The very first lab-grown burger in 2013 cost over $300,000! By scaling up to large food-grade bioreactors and recycling nutrients, engineers are racing to bring cultured meat to everyday supermarket prices.',
  },
};

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: 'select_tank',
    title: '1. Inspect Pilot Bioreactor',
    body: 'Tap Bay 1 (the gleaming stainless tank on the lab floor) to check its live nutrient and oxygen gauges.',
  },
  {
    id: 'refill_broth',
    title: '2. Feed the Muscle Cells',
    body: 'Click "Refill Broth" in the right panel to top up amino acids and growth factors so cells multiply quickly.',
  },
  {
    id: 'boost_oxygen',
    title: '3. Boost Dissolved Oxygen',
    body: 'Click "Micro-Sparger" (or install "Algae Co-Culture") so your cells have plenty of oxygen to breathe.',
  },
  {
    id: 'add_scaffold',
    title: '4. Add Plant-Based Scaffolding',
    body: 'Click "Soy Matrix" so cells attach to a plant-protein frame and grow into real textured meat.',
  },
  {
    id: 'first_harvest',
    title: '5. Harvest Your First Batch!',
    body: 'Watch Cell Biomass reach 100%, then click "Harvest Cultured Meat" to earn funds and drop your Cost/kg!',
  },
];
