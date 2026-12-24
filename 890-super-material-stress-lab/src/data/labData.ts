import { ConceptDef, MaterialDef, MissionDef, PropertyKey } from '../types';

export const PROPERTY_META: Record<
  PropertyKey,
  { name: string; unit: string; shortDef: string; lowerIsBetter?: boolean }
> = {
  tensile: {
    name: 'Tensile Strength',
    unit: 'GPa*',
    shortDef: 'Resists pulling apart'
  },
  toughness: {
    name: 'Toughness',
    unit: 'MJ/m³*',
    shortDef: 'Absorbs impacts without shattering'
  },
  density: {
    name: 'Density',
    unit: 'kg/m³*',
    shortDef: 'Weight for its size (lower = lighter)',
    lowerIsBetter: true
  },
  thermal: {
    name: 'Thermal Insulation',
    unit: 'R-Idx',
    shortDef: 'Blocks extreme heat & cold'
  }
};

export const MATERIALS: MaterialDef[] = [
  {
    id: 'aerogel',
    name: 'Silica Aerogel',
    shortName: 'Aerogel',
    cost: 45,
    spriteKey: 'mat_aerogel',
    thumbPath: 'assets/sprites/mat_aerogel.png',
    tagline: '99.8% trapped air • Ultra-light heat blocker',
    scienceFact:
      'Silica Aerogel is nicknamed "frozen smoke." Its tiny air-filled glass pores block a 1,000°C blowtorch flame just inches from a delicate flower!',
    base: { tensile: 24, toughness: 32, density: 8, thermal: 94 },
    min: { tensile: 12, toughness: 18, density: 4, thermal: 78 },
    max: { tensile: 42, toughness: 58, density: 24, thermal: 100 },
    conceptId: 'aerogel_air'
  },
  {
    id: 'spider_silk',
    name: 'Spider Silk',
    shortName: 'Spider Silk',
    cost: 60,
    spriteKey: 'mat_spider_silk',
    thumbPath: 'assets/sprites/mat_spider_silk.png',
    tagline: 'Stretchy & super-tough • Absorbs huge shock',
    scienceFact:
      'Spider silk can stretch up to 40% of its length! That elastic stretch lets it absorb massive impact energy without snapping—making it tougher than steel by weight.',
    base: { tensile: 76, toughness: 92, density: 24, thermal: 64 },
    min: { tensile: 60, toughness: 78, density: 16, thermal: 48 },
    max: { tensile: 92, toughness: 100, density: 38, thermal: 80 },
    conceptId: 'strength_vs_toughness'
  },
  {
    id: 'diamond',
    name: 'Industrial Diamond',
    shortName: 'Diamond',
    cost: 55,
    spriteKey: 'mat_diamond',
    thumbPath: 'assets/sprites/mat_diamond.png',
    tagline: 'Ultra-hard & stiff • Brittle under impact!',
    scienceFact:
      'Diamond is the hardest natural material on Earth, so it resists scratches—but it is very brittle (low toughness). Hit it with a sudden shock and it shatters along crystal planes!',
    brittle: true,
    base: { tensile: 84, toughness: 14, density: 72, thermal: 18 },
    min: { tensile: 68, toughness: 8, density: 62, thermal: 10 },
    max: { tensile: 96, toughness: 28, density: 84, thermal: 32 },
    conceptId: 'strength_vs_toughness'
  },
  {
    id: 'graphene',
    name: 'Graphene Sheet',
    shortName: 'Graphene',
    cost: 85,
    spriteKey: 'mat_graphene',
    thumbPath: 'assets/sprites/mat_graphene.png',
    tagline: '1-atom-thick carbon • Extreme tensile strength',
    scienceFact:
      'Graphene is a single honeycomb layer of carbon atoms—about 200 times stronger than steel by weight while staying feather-light and flexible!',
    base: { tensile: 95, toughness: 76, density: 28, thermal: 58 },
    min: { tensile: 80, toughness: 62, density: 18, thermal: 42 },
    max: { tensile: 100, toughness: 90, density: 44, thermal: 78 },
    conceptId: 'graphene_lattice'
  },
  {
    id: 'carbon_fiber',
    name: 'Carbon Fiber',
    shortName: 'Carbon Fiber',
    cost: 70,
    spriteKey: 'mat_carbon_fiber',
    thumbPath: 'assets/sprites/mat_carbon_fiber.png',
    tagline: 'Woven aerospace composite • Balanced & sturdy',
    scienceFact:
      'Carbon fiber weaves microscopic carbon filaments in resin. Engineers tune its weave angle to balance stiffness, impact toughness, and low weight for rockets and bridges.',
    base: { tensile: 82, toughness: 72, density: 34, thermal: 68 },
    min: { tensile: 66, toughness: 58, density: 22, thermal: 52 },
    max: { tensile: 94, toughness: 86, density: 48, thermal: 84 }
  }
];

export function getMaterialById(id: string | null): MaterialDef | undefined {
  return MATERIALS.find((m) => m.id === id);
}

export const MISSIONS: MissionDef[] = [
  {
    id: 'aerogel_flower',
    index: 0,
    title: 'Aerogel Flame Shield',
    shortTitle: '1. Flame Shield',
    budget: 120,
    payloadName: 'Lab Flower',
    briefing:
      'Protect a delicate hibiscus flower from a 1,000°C blowtorch flame! Pick an ultra-light insulator and tune the thermal slider to pass.',
    realWorldContext:
      'NASA uses Silica Aerogel blankets to insulate Mars rover electronics from extreme temperature swings without adding heavy launch mass.',
    specs: [
      { prop: 'thermal', op: 'gte', target: 85, label: 'Thermal Insulation ≥ 85' },
      { prop: 'density', op: 'lte', target: 25, label: 'Density ≤ 25 (Ultra-Light)' }
    ],
    impactHazard: 15,
    heatIntensity: 55,
    recommendedHint: 'Buy Silica Aerogel (45 CR) and keep Thermal Insulation high!',
    successFact:
      'Amazing! Silica Aerogel is 99.8% trapped air, which stops heat conduction so well that the flower stayed cool inches from the blowtorch!'
  },
  {
    id: 'mars_suit',
    index: 1,
    title: 'Mars Exploration Suit',
    shortTitle: '2. Mars Suit',
    budget: 160,
    payloadName: 'Mars Visor',
    briefing:
      'Outfit an astronaut suit for Mars! It must block -80°C Martian nights, stay lightweight for hiking, and resist sharp dust impacts.',
    realWorldContext:
      'Real planetary spacesuits layer lightweight aerogel or woven aramid/silk fibers so astronauts can bend their joints while staying insulated.',
    specs: [
      { prop: 'thermal', op: 'gte', target: 72, label: 'Thermal Insulation ≥ 72' },
      { prop: 'toughness', op: 'gte', target: 58, label: 'Toughness ≥ 58' },
      { prop: 'density', op: 'lte', target: 36, label: 'Density ≤ 36 (Light)' }
    ],
    impactHazard: 55,
    heatIntensity: 72,
    recommendedHint:
      'Try Spider Silk (60 CR) or Carbon Fiber (70 CR) and tune Thermal Insulation up and Density down!',
    successFact:
      'Mission Ready! Balancing low density with high toughness and thermal insulation lets Mars explorers move freely and survive harsh dust storms.',
    introConceptId: 'density_tradeoff'
  },
  {
    id: 'spacecraft_shield',
    index: 2,
    title: 'Orbital Spacecraft Shield',
    shortTitle: '3. Space Shield',
    budget: 210,
    payloadName: 'Heat Tile',
    briefing:
      'Build a Whipple-style orbital shield that survives blazing re-entry heat AND high-speed micrometeoroid impacts without shattering!',
    realWorldContext:
      'Spacecraft shields combine ultra-strong carbon lattices with thermal insulation layers to absorb tiny space rocks moving faster than a bullet.',
    specs: [
      { prop: 'tensile', op: 'gte', target: 76, label: 'Tensile Strength ≥ 76' },
      { prop: 'toughness', op: 'gte', target: 72, label: 'Toughness ≥ 72' },
      { prop: 'thermal', op: 'gte', target: 72, label: 'Thermal Insulation ≥ 72' }
    ],
    impactHazard: 82,
    heatIntensity: 88,
    recommendedHint:
      'Graphene Sheet (85 CR) or Carbon Fiber (70 CR) tuned for high Thermal Insulation & Toughness can pass. Beware brittle Diamond!',
    successFact:
      'Shield Certified! Your composite absorbed micrometeoroid shock and blocked re-entry plasma heat—avoiding brittle fracture!'
  },
  {
    id: 'bridge_cables',
    index: 3,
    title: 'Mega-Span Bridge Cables',
    shortTitle: '4. Bridge Cables',
    budget: 250,
    payloadName: 'Bridge Deck',
    briefing:
      'Engineer suspension cables for a 2-kilometer storm-proof bridge! They need huge pulling strength, high impact toughness, and manageable weight.',
    realWorldContext:
      'Long-span suspension bridges fail if cables are either too heavy (sagging under their own weight) or too brittle during sudden hurricane gusts.',
    specs: [
      { prop: 'tensile', op: 'gte', target: 86, label: 'Tensile Strength ≥ 86' },
      { prop: 'toughness', op: 'gte', target: 82, label: 'Toughness ≥ 82' },
      { prop: 'density', op: 'lte', target: 42, label: 'Density ≤ 42' }
    ],
    impactHazard: 92,
    heatIntensity: 80,
    recommendedHint:
      'Spider Silk (60 CR) or Graphene Sheet (85 CR) tuned to peak Tensile Strength and Toughness will keep the bridge swaying safely!',
    successFact:
      'Chief Curator Status Achieved! High tensile strength holds the bridge up, while high toughness absorbs sudden hurricane gusts without snapping!'
  }
];

export const CONCEPTS: Record<string, ConceptDef> = {
  strength_vs_toughness: {
    id: 'strength_vs_toughness',
    kicker: 'Core Physics Concept',
    title: 'Strength vs. Stiffness vs. Toughness',
    body:
      'These three words sound similar, but engineers treat them very differently! <strong>Tensile Strength</strong> is how hard you can pull something before it breaks. <strong>Stiffness</strong> is how much it resists bending. <strong>Toughness</strong> is how much sudden impact energy it can soak up by stretching or flexing.',
    fact:
      'Real-World Example: Diamond is ultra-hard and stiff, yet it shatters if struck hard. Spider silk is flexible and stretchy, so it absorbs massive impact energy!'
  },
  aerogel_air: {
    id: 'aerogel_air',
    kicker: 'Super-Insulator Discovery',
    title: '99.8% Air: How Silica Aerogel Blocks Fire',
    body:
      'Heat travels easily through solid metal, but struggles to cross tiny pockets of trapped gas. Silica Aerogel is made of microscopic glass pores filled with <strong>99.8% air</strong>—making it one of the lightest solids ever created.',
    fact:
      'Real-World Example: You can aim a 1,000°C blowtorch at the bottom of a thin Silica Aerogel tile while a delicate flower rests safely on top!'
  },
  graphene_lattice: {
    id: 'graphene_lattice',
    kicker: 'Nanotechnology Discovery',
    title: '1-Atom-Thick Carbon Honeycomb',
    body:
      '<strong>Graphene</strong> is a single flat sheet of carbon atoms locked into hexagons—just one atom thick! Those tight carbon-to-carbon bonds give it extraordinary <strong>Tensile Strength</strong> at a tiny fraction of steel’s weight.',
    fact:
      'Real-World Example: Scientists originally isolated graphene from ordinary pencil graphite using sticky tape—and won the Nobel Prize in Physics!'
  },
  thermal_flare: {
    id: 'thermal_flare',
    kicker: 'Lab Hazard Alert',
    title: 'Sudden Blowtorch Thermal Flare Surges',
    body:
      'During live stress tests, pressure spikes in the plasma torch can trigger a <strong>Thermal Flare Surge</strong>! Chamber temperature climbs rapidly toward the danger zone.',
    fact:
      'How to React: Tap the glowing CRYO-VENT button (or press SPACE) as soon as the flare alert appears to blast cooling mist and protect your payload!'
  },
  density_tradeoff: {
    id: 'density_tradeoff',
    kicker: 'Engineering Trade-Off',
    title: 'Why Density Matters in Space & Mars Suits',
    body:
      '<strong>Density</strong> measures how much mass is packed into a given size (like comparing a brick to a sponge). In aerospace engineering, lower density saves huge amounts of rocket fuel and keeps spacesuits nimble.',
    fact:
      'Real-World Example: Every extra kilogram launched to Mars costs tens of thousands of dollars in propellant—so light, tough composites win!'
  }
};

export const TUTORIAL_STEPS = [
  {
    kicker: 'Interactive Tutorial • Step 1 of 3',
    title: 'Welcome, Materials Curator!',
    body:
      'Your job is to match extreme super-materials to real engineering missions. Each mission gives you a fixed pool of <strong>Research Credits (CR)</strong> to buy candidate materials from the <strong>Material Vault</strong> on the bottom left.',
    fact:
      'Tip: Start Mission 1 by clicking <strong>Silica Aerogel (45 CR)</strong> to buy and mount it onto the 2D balance scale fulcrum!'
  },
  {
    kicker: 'Interactive Tutorial • Step 2 of 3',
    title: 'Tune the 4 Property Sliders',
    body:
      'Once a material is mounted on the scale, adjust the 4 sliders—<strong>Tensile Strength</strong>, <strong>Toughness</strong>, <strong>Density</strong>, and <strong>Thermal Insulation</strong>—to meet the green targets on the <strong>Mission Spec Sheet</strong>.',
    fact:
      'Watch the 2D Balance Scale! As your settings match the mission spec, the scale levels out and glows electric blue.'
  },
  {
    kicker: 'Interactive Tutorial • Step 3 of 3',
    title: 'Run the Stress Test & Watch for Flares!',
    body:
      'Click <strong>RUN STRESS TEST</strong> to fire the blowtorch and drop the load! Mid-test, a sudden <strong>Thermal Flare Surge</strong> will spike the heat—click <strong>CRYO-VENT</strong> (or press <strong>SPACE</strong>) to cool the chamber before the flower overheats!',
    fact:
      'Curious what happens if you test brittle Industrial Diamond under high impact? You can experiment anytime!'
  }
];
