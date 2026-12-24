import type {
  ConceptDef,
  ConceptId,
  CropDef,
  CropId,
  RooftopModuleDef,
  RooftopModuleId,
  ScenarioDef,
  SpectrumDef,
  SpectrumId,
} from '../types';

export const CROPS: Record<CropId, CropDef> = {
  lettuce: {
    id: 'lettuce',
    name: 'Crisp Lettuce',
    shortName: 'Lettuce',
    spriteKey: 'crop_lettuce',
    spritePath: 'assets/sprites/crop_lettuce.png',
    idealSystem: 'indoor',
    plantCost: 15,
    growSeconds: 10,
    baseKwIndoor: 12,
    waterSavedPctIndoor: 95,
    waterSavedPctOutdoor: 40,
    caloriesYield: 35,
    creditsYield: 38,
    satisfactionBonus: 3,
    summary: '95% less water indoors • Fast harvest',
  },
  basil: {
    id: 'basil',
    name: 'Sweet Basil',
    shortName: 'Basil',
    spriteKey: 'crop_basil',
    spritePath: 'assets/sprites/crop_basil.png',
    idealSystem: 'indoor',
    plantCost: 22,
    growSeconds: 12,
    baseKwIndoor: 14,
    waterSavedPctIndoor: 95,
    waterSavedPctOutdoor: 42,
    caloriesYield: 40,
    creditsYield: 56,
    satisfactionBonus: 5,
    summary: '95% less water • High market credits',
  },
  strawberry: {
    id: 'strawberry',
    name: 'Ruby Berries',
    shortName: 'Berries',
    spriteKey: 'crop_strawberry',
    spritePath: 'assets/sprites/crop_strawberry.png',
    idealSystem: 'indoor',
    plantCost: 30,
    growSeconds: 15,
    baseKwIndoor: 18,
    waterSavedPctIndoor: 93,
    waterSavedPctOutdoor: 38,
    caloriesYield: 65,
    creditsYield: 74,
    satisfactionBonus: 8,
    summary: '93% less water • Huge satisfaction boost',
  },
  wheat: {
    id: 'wheat',
    name: 'Golden Wheat',
    shortName: 'Wheat',
    spriteKey: 'crop_wheat',
    spritePath: 'assets/sprites/crop_wheat.png',
    idealSystem: 'outdoor',
    plantCost: 18,
    growSeconds: 14,
    baseKwIndoor: 38,
    waterSavedPctIndoor: 70,
    waterSavedPctOutdoor: 55,
    caloriesYield: 95,
    creditsYield: 42,
    satisfactionBonus: 4,
    summary: '0 kW free sunlight outdoors • High calories',
  },
  rice: {
    id: 'rice',
    name: 'Sunlit Rice',
    shortName: 'Rice',
    spriteKey: 'crop_rice',
    spritePath: 'assets/sprites/crop_rice.png',
    idealSystem: 'outdoor',
    plantCost: 24,
    growSeconds: 16,
    baseKwIndoor: 42,
    waterSavedPctIndoor: 68,
    waterSavedPctOutdoor: 48,
    caloriesYield: 125,
    creditsYield: 52,
    satisfactionBonus: 5,
    summary: '0 kW free sunlight outdoors • Max calories',
  },
};

export const CROP_ORDER: CropId[] = ['lettuce', 'basil', 'strawberry', 'wheat', 'rice'];

export const SPECTRUMS: Record<SpectrumId, SpectrumDef> = {
  standard: {
    id: 'standard',
    name: 'Standard Magenta',
    shortName: 'Standard',
    speedMult: 1.0,
    kwMult: 1.0,
    upgradeCost: 0,
    glowColor: 0xff2e93,
    description: 'Balanced red + blue magenta LED grow light.',
  },
  eco: {
    id: 'eco',
    name: 'Eco-Tuned LED',
    shortName: 'Eco (-28% kW)',
    speedMult: 1.08,
    kwMult: 0.72,
    upgradeCost: 45,
    glowColor: 0x22d3ee,
    description: 'Precision wavelengths cut electricity use by 28% while growing faster!',
  },
  turbo: {
    id: 'turbo',
    name: 'Turbo Bloom',
    shortName: 'Turbo (+40% Spd)',
    speedMult: 1.4,
    kwMult: 1.32,
    upgradeCost: 0,
    glowColor: 0xe879f9,
    description: 'High-intensity magenta boost for fast harvests when grid power is plentiful.',
  },
  dim: {
    id: 'dim',
    name: 'Grid-Save Dim',
    shortName: 'Dim (-75% kW)',
    speedMult: 0.3,
    kwMult: 0.25,
    upgradeCost: 0,
    glowColor: 0x6b21a8,
    description: 'Low-power standby mode to prevent blackouts during Grid Spikes.',
  },
};

export const ROOFTOP_MODULES: Record<RooftopModuleId, RooftopModuleDef> = {
  solar: {
    id: 'solar',
    name: 'Solar Array',
    spriteKey: 'rooftop_solar',
    requiredSatisfaction: 60,
    cost: 65,
    benefitText: '+22 kW clean rooftop power capacity (protects against Grid Spikes!)',
  },
  rainwater: {
    id: 'rainwater',
    name: 'Rainwater Cistern',
    spriteKey: 'rooftop_rainwater',
    requiredSatisfaction: 72,
    cost: 75,
    benefitText: '+12% Water Saved across all plots & slower pump wear',
  },
  classroom: {
    id: 'classroom',
    name: 'Sky Eco-Classroom',
    spriteKey: 'rooftop_classroom',
    requiredSatisfaction: 82,
    cost: 90,
    benefitText: '+20% Food & Credit bonuses + faster School Visits',
  },
};

export const ROOFTOP_ORDER: RooftopModuleId[] = ['solar', 'rainwater', 'classroom'];

export const SCENARIOS: ScenarioDef[] = [
  {
    id: 1,
    name: 'Stage 1: Neighborhood Greens',
    description: 'Learn indoor aeroponics vs. sunlit grain fields and deliver fresh food to your block.',
    targetFood: 140,
    targetSatisfaction: 58,
    minWaterSaved: 70,
    requiredModules: 0,
  },
  {
    id: 2,
    name: 'Stage 2: Heatwave & Grid Spikes',
    description: 'Keep pumps tuned, manage sudden Grid Spikes, and unlock your first Rooftop Module!',
    targetFood: 360,
    targetSatisfaction: 72,
    minWaterSaved: 75,
    requiredModules: 1,
  },
  {
    id: 3,
    name: 'Stage 3: Zero-Runoff Food Hub',
    description: 'Scale up to a thriving climate-smart district with high water savings and community support.',
    targetFood: 680,
    targetSatisfaction: 86,
    minWaterSaved: 80,
    requiredModules: 2,
  },
];

export const CONCEPTS: Record<ConceptId, ConceptDef> = {
  aeroponics: {
    id: 'aeroponics',
    badge: 'Eco-Science: Aeroponics',
    title: 'How Aeroponics Saves 95% Water',
    explanation:
      'Instead of soaking huge fields, aeroponic towers gently mist nutrient-rich water directly onto hanging plant roots. Unused mist condenses and recycles in a closed loop—using up to 95% less water with zero pesticide runoff!',
    realWorld:
      'Real vertical farms grow lettuce, basil, and strawberries right inside cities, cutting water use and long-distance refrigerated truck trips.',
  },
  led_spectrum: {
    id: 'led_spectrum',
    badge: 'Energy Math: LED Spectrum',
    title: 'Why Grow Lights Glow Neon Magenta',
    explanation:
      'Plants absorb mostly red and blue light for photosynthesis and reflect green light. Combining red + blue LEDs creates that bright magenta glow! Upgrading to Eco-Tuned LEDs cuts electricity (kW) by 28% for the same harvest.',
    realWorld:
      'Electricity is the biggest cost in indoor farming. Balancing LED watts against crop yield is the core math of urban agritech!',
  },
  grains_sunlight: {
    id: 'grains_sunlight',
    badge: 'Smart Farming: Regenerative Soil',
    title: 'Why Wheat & Rice Belong Under the Sun',
    explanation:
      'Calorie-heavy staple grains like wheat and rice need huge amounts of light energy to pack calories into seeds. Outdoors in healthy regenerative soil, sunlight is 100% free (0 kW)!',
    realWorld:
      'Climate planners pair indoor towers (for delicate greens and berries) with outdoor regenerative fields (for staple grains) to get the best of both worlds.',
  },
  wrong_system: {
    id: 'wrong_system',
    badge: 'System Mismatch Tip',
    title: 'Check Your Crop-to-System Match!',
    explanation:
      'Growing staple grains indoors under artificial LEDs burns massive electricity for a tiny harvest, while growing delicate leafy greens outdoors uses far more water than indoor misting pods.',
    realWorld:
      'You can still harvest it, but matching greens/berries to the Indoor Tower and wheat/rice to the Sunlit Field gives far better Food Security and Power Efficiency!',
  },
  grid_spike: {
    id: 'grid_spike',
    badge: 'Alert: Grid Spike Event',
    title: 'Power Surge on the City Grid!',
    explanation:
      'On hot afternoons, air conditioners across the city spike electricity demand, temporarily lowering available Grid Capacity. If your LEDs draw more kW than the grid can supply, a brownout slows your tower!',
    realWorld:
      'Smart vertical farms use "Demand Response"—dimming LEDs for a few minutes or running on rooftop Solar Arrays to keep the neighborhood lights on.',
  },
  maintenance: {
    id: 'maintenance',
    badge: 'Engineering: Preventative Maintenance',
    title: 'Keep Misting Pumps Tuned Up!',
    explanation:
      'Mineral buildup slowly wears down aeroponic pumps and misting nozzles. Scheduling a quick, affordable Tune-Up before pump health drops below 40% prevents slow growth and costly breakdowns.',
    realWorld:
      'Technicians in real indoor farms check sensors and clean misting lines proactively so crops never miss a hydration cycle.',
  },
  school_visit: {
    id: 'school_visit',
    badge: 'Community Impact',
    title: 'School Visits & Rooftop Unlocks',
    explanation:
      'Inviting local K–12 students and families to tour the glass tower builds District Satisfaction and teaches neighbors how sustainable urban food works. High satisfaction unlocks new Rooftop Modules!',
    realWorld:
      'Many urban farms double as STEM classrooms where students test water pH, track kilowatts, and taste freshly harvested greens.',
  },
  rooftop_modules: {
    id: 'rooftop_modules',
    badge: 'Upgrade Unlocked',
    title: 'Rooftop Sustainability Modules',
    explanation:
      'Your community support lets you install clean-tech upgrades right on the tower roof: Solar Arrays add free grid capacity, Rainwater Cisterns boost water savings, and the Sky Eco-Classroom amplifies every harvest!',
    realWorld:
      'Stacking solar panels and rainwater capture onto urban buildings turns roofs into active climate-resilience engines.',
  },
};

export const TUTORIAL_STEPS: string[] = [
  'Step 1: Indoor Floor 1 is selected! Click "Crisp Lettuce" below to grow 95% less-water greens under magenta LEDs.',
  'Step 2: Now click Sunlit Plot A on the right and plant "Golden Wheat" to harness free 0 kW outdoor sunlight!',
  'Step 3: Select Floor 1 and test "Eco-Tuned LED" (or harvest when ready) to optimize your LED energy math.',
  'Step 4: Click any glowing READY crop to harvest & launch a Local Delivery Drone! Reach 140 Food Security to clear Stage 1.',
];
