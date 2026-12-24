import type { ConceptEntry, ConceptId, ToolSpec, TutorialStep } from './types';

export const TOOLS: ToolSpec[] = [
  {
    id: 'erosion_sill',
    name: 'Log & Stone Sill',
    shortName: 'Stone Sill',
    cost: 20,
    icon: 'assets/sprites/erosion_sill.png',
    hint: 'Place on a steep Gully tile (upper-left) to slow storm runoff and stop soil erosion.',
  },
  {
    id: 'beaver_dam',
    name: 'Beaver-Dam Wetland',
    shortName: 'Beaver Dam',
    cost: 25,
    icon: 'assets/sprites/beaver_dam.png',
    hint: 'Place on a dry Riverbed tile to pool water and hydrate nearby parched soil into emerald wetlands.',
  },
  {
    id: 'willow_stakes',
    name: 'Deep-Root Willows',
    shortName: 'Willows',
    cost: 15,
    icon: 'assets/sprites/willow_stakes.png',
    hint: 'Plant on soil next to the river or gully to anchor banks with deep roots and extend moisture.',
  },
  {
    id: 'native_polyculture',
    name: 'Native Polyculture',
    shortName: 'Polyculture',
    cost: 25,
    icon: 'assets/sprites/native_polyculture.png',
    hint: 'Plant a diverse mix of wildflowers, sedges & trees on moist green soil. Attracts seed-spreading songbirds!',
  },
  {
    id: 'monoculture_pine',
    name: 'Timber Monoculture',
    shortName: 'Monoculture',
    cost: 15,
    icon: 'assets/sprites/monoculture_pine.png',
    hint: 'Single-species pine row. Cheap, but attracts no birds and is vulnerable to pests & drought!',
    isMonoculture: true,
  },
  {
    id: 'wildlife_overpass',
    name: 'Wildlife Overpass',
    shortName: 'Overpass',
    cost: 40,
    icon: 'assets/sprites/wildlife_overpass.png',
    hint: 'Build across the gray Highway to reconnect the West Basin and East Parkland for wildlife.',
  },
  {
    id: 'reintro_beaver',
    name: 'Reintroduce Beavers',
    shortName: 'Beavers',
    cost: 30,
    icon: 'assets/sprites/beaver.png',
    hint: 'Place near a Beaver Dam (needs 1+ Dam & 1+ Willows). Beavers expand wetlands automatically!',
    isWildlife: true,
  },
  {
    id: 'reintro_grazer',
    name: 'Native Grazers',
    shortName: 'Grazers',
    cost: 35,
    icon: 'assets/sprites/grazer.png',
    hint: 'Place on green meadow (needs 2+ Polycultures & 1+ Overpass). Grazers fertilize soil across both parks!',
    isWildlife: true,
  },
  {
    id: 'reintro_wolf',
    name: 'Timber Wolves',
    shortName: 'Wolves',
    cost: 45,
    icon: 'assets/sprites/wolf.png',
    hint: 'Place in parkland (needs Native Grazers & Overpass). Wolves keep grazers moving so riverbanks thrive!',
    isWildlife: true,
  },
];

export const CONCEPTS: Record<ConceptId, ConceptEntry> = {
  erosion_sill: {
    id: 'erosion_sill',
    title: 'Cascading Erosion Sills',
    tag: 'Watershed Engineering',
    icon: 'assets/sprites/erosion_sill.png',
    definition:
      'Stepped barriers of local stones and logs placed across steep gullies to slow rushing rainwater, trap fertile silt, and stop the ground from washing away.',
    whyItWorks:
      'Fast water cuts deep scars into dry land. By breaking a steep drop into gentle steps, water slows down and soaks back into the soil instead of flooding downstream.',
    realWorld:
      'Conservation teams and student volunteers build "one-rock dams" and Zeedyk log sills across the American Southwest to heal eroded rangelands.',
  },
  hydrology_beaver: {
    id: 'hydrology_beaver',
    title: 'Natural Hydrology & Beaver Dams',
    tag: 'Water Cycle & Wetlands',
    icon: 'assets/sprites/beaver_dam.png',
    definition:
      'Hydrology is how water moves through the land. Beaver dams act like natural sponges—holding water in calm ponds that refill underground water tables.',
    whyItWorks:
      'Instead of vanishing in one day after a storm, pooled water slowly seeps sideways into dry banks, turning dusty beige soil into lush emerald wetlands all summer.',
    realWorld:
      'Engineers now install "Beaver Dam Analogs" (woven wooden posts) in dry creeks to invite wild beavers back, which dramatically reduces wildfire severity.',
  },
  willow_roots: {
    id: 'willow_roots',
    title: 'Deep-Root Willow Stakes',
    tag: 'Riparian Stabilization',
    icon: 'assets/sprites/willow_stakes.png',
    definition:
      'Live cuttings of native willow branches pushed directly into damp stream banks. They quickly sprout dense webs of deep roots that hold soil together.',
    whyItWorks:
      'Willow roots act like natural rebar inside mud banks, shading cool water for fish and providing food and building branches for beavers.',
    realWorld:
      'Park rangers call this "live staking"—it is one of the fastest, lowest-cost ways communities restore crumbling stream banks after floods.',
  },
  polyculture_vs_mono: {
    id: 'polyculture_vs_mono',
    title: 'Native Polyculture vs. Monoculture',
    tag: 'Biodiversity Principle',
    icon: 'assets/sprites/native_polyculture.png',
    definition:
      'A polyculture mixes many native plants (wildflowers, grasses, shrubs, trees) together. A monoculture plants only one identical tree species in straight rows.',
    whyItWorks:
      'Diverse plants share nutrients underground, shelter pollinators, and resist pests. In a monoculture, one beetle or drought can wipe out the entire plantation at once!',
    realWorld:
      'Modern climate projects are shifting away from single-species timber rows toward native polyculture forests that store carbon more safely for centuries.',
  },
  songbird_dispersal: {
    id: 'songbird_dispersal',
    title: 'Migratory Songbird Seed Dispersal',
    tag: 'Living Ecosystem Engine',
    icon: 'assets/sprites/songbird.png',
    definition:
      'When native polycultures bloom with berries and insects, migratory songbirds arrive to nest—carrying and dropping native seeds across neighboring land.',
    whyItWorks:
      'Nature starts planting for you! Bird-dispersed seeds reach spots people never planted, accelerating forest and meadow recovery automatically.',
    realWorld:
      'In tropical and temperate rewilding sites, simply adding native fruit-bearing perches can double the speed of natural forest regrowth.',
  },
  wildlife_corridor: {
    id: 'wildlife_corridor',
    title: 'Wildlife Highway Overpasses',
    tag: 'Habitat Connectivity',
    icon: 'assets/sprites/wildlife_overpass.png',
    definition:
      'A vegetated land bridge built over a busy road so animals can safely cross between fragmented parks without risking highway traffic.',
    whyItWorks:
      'Highways chop wild habitats into tiny islands, trapping populations. Green corridors reconnect food, water, and healthy genetic diversity across whole regions.',
    realWorld:
      'Famous wildlife crossings in Banff National Park (Canada) and the Wallis Annenberg Crossing (California) have cut wildlife-vehicle collisions by over 80%.',
  },
  carbon_storage: {
    id: 'carbon_storage',
    title: 'Wetland Carbon Storage',
    tag: 'Climate Resilience',
    icon: 'assets/sprites/beaver_dam.png',
    definition:
      'Wetland soils lock away carbon from the atmosphere inside waterlogged roots and organic peat, keeping greenhouse gases safely stored underground.',
    whyItWorks:
      'Per acre, healthy wetlands and diverse native soils store far more long-term carbon than dry timber plantations—and resist burning during wildfires.',
    realWorld:
      'Wetlands cover only about 6% of Earth’s land yet store nearly one-third of all land-based soil carbon worldwide.',
  },
  trophic_cascade: {
    id: 'trophic_cascade',
    title: 'Trophic Cascades',
    tag: 'Food-Web Balance',
    icon: 'assets/sprites/wolf.png',
    definition:
      'A powerful ecological chain reaction where top predators (like wolves) balance prey behavior (like elk/deer), allowing plants, rivers, and entire landscapes to recover.',
    whyItWorks:
      'Without wolves, grazers stay in one spot and overeat young river willows. When wolves return, grazers keep moving—letting riverside forests and beaver ponds flourish!',
    realWorld:
      'After wolves returned to Yellowstone National Park in 1995, recovering willows and aspens helped beaver colonies rebound and even stabilized meandering riverbanks.',
  },
};

export const CONCEPT_ORDER: ConceptId[] = [
  'erosion_sill',
  'hydrology_beaver',
  'willow_roots',
  'polyculture_vs_mono',
  'songbird_dispersal',
  'wildlife_corridor',
  'carbon_storage',
  'trophic_cascade',
];

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    step: 0,
    tag: 'STEP 1/6',
    instruction: 'Dry Riverbed Tutorial: Select Stone Sill and tap a glowing steep Gully tile (top-left) to slow storm runoff.',
    focusTool: 'erosion_sill',
    checkComplete: (s) => s.counts.sills >= 1,
  },
  {
    step: 1,
    tag: 'STEP 2/6',
    instruction: 'Great! Now select Beaver Dam and place it on a glowing dry Riverbed tile to pool water and hydrate the soil.',
    focusTool: 'beaver_dam',
    checkComplete: (s) => s.counts.dams >= 1,
  },
  {
    step: 2,
    tag: 'STEP 3/6',
    instruction: 'Water is pooling! Plant Deep-Root Willows on a moist soil tile next to the river to stabilize the bank.',
    focusTool: 'willow_stakes',
    checkComplete: (s) => s.counts.willows >= 1,
  },
  {
    step: 3,
    tag: 'STEP 4/6',
    instruction: 'Now plant 2 Native Polycultures on emerald soil to attract Migratory Songbirds that spread seeds!',
    focusTool: 'native_polyculture',
    checkComplete: (s) => s.counts.polycultures >= 2,
  },
  {
    step: 4,
    tag: 'STEP 5/6',
    instruction: 'Connect the parks! Build a Wildlife Overpass across the gray Highway to link the West Basin and East Parkland.',
    focusTool: 'wildlife_overpass',
    checkComplete: (s) => s.counts.overpasses >= 1,
  },
  {
    step: 5,
    tag: 'STEP 6/6',
    instruction: 'Spark the Trophic Cascade! Reintroduce Beavers, Native Grazers, and Wolves, and raise Resilience to 85%.',
    focusTool: null,
    checkComplete: (s) => s.victoryReached,
  },
];
