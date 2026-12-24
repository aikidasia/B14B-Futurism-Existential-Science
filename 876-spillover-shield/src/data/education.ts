import { ConceptCard, ConceptId, MilestoneDef, ToolDef, TutorialStep } from '../types';

export const TOOLS: ToolDef[] = [
  {
    id: 'forest_buffer',
    name: 'Forest Buffer',
    shortName: 'Forest Buffer',
    cost: 25,
    hotkey: '1',
    iconPath: 'assets/sprites/forest_buffer.png',
    description: 'Separates wildlife from farms & reconnects migration corridors.',
  },
  {
    id: 'clean_upgrade',
    name: 'Clean Farm',
    shortName: 'Clean Farm',
    cost: 45,
    hotkey: '2',
    iconPath: 'assets/sprites/clean_farm.png',
    description: 'Upgrades a crowded farm with sanitation & vaccines — no routine antibiotics!',
  },
  {
    id: 'clinic',
    name: 'Health Clinic',
    shortName: 'Clinic',
    cost: 60,
    hotkey: '3',
    iconPath: 'assets/sprites/clinic.png',
    description: 'Monitors nearby farms & town, cutting outbreak spillover risk.',
  },
  {
    id: 'sustainable_farm',
    name: 'Crop Farm',
    shortName: 'Crop Farm',
    cost: 30,
    hotkey: '4',
    iconPath: 'assets/sprites/sustainable_farm.png',
    description: 'Gentle sustainable crops that boost Food Supply & regional income.',
  },
  {
    id: 'inspect',
    name: 'Inspect',
    shortName: 'Inspect',
    cost: 0,
    hotkey: '5',
    badgeText: '?',
    description: 'Tap any tile to see its One-Health impact and risk details.',
  },
  {
    id: 'clear',
    name: 'Reclaim',
    shortName: 'Reclaim',
    cost: 0,
    hotkey: '6',
    badgeText: '↺',
    description: 'Clears a tile you built and refunds 50% of its grant cost.',
  },
];

export const CONCEPTS: Record<ConceptId, ConceptCard> = {
  zoonosis: {
    id: 'zoonosis',
    tag: 'One-Health Concept',
    title: 'What is Zoonosis (Spillover)?',
    plainExplanation:
      'A zoonosis is an infectious disease that jumps from animals to humans. Over 60% of emerging human diseases start this way—especially when forests shrink and wild animals are pushed right next to crowded livestock pens.',
    realWorldLink:
      'Real-World Practice: Regional land planners map wildlife-farm borders to keep natural habitats intact and prevent viruses from jumping species.',
  },
  corridor: {
    id: 'corridor',
    tag: 'Ecology & Land Buffers',
    title: 'Wildlife Corridors & Forest Buffers',
    plainExplanation:
      'A wildlife corridor is a safe green bridge of trees connecting separated habitats. When wild animals have room to migrate and find food naturally, they stay away from farm pens—dramatically lowering spillover contact.',
    realWorldLink:
      'Real-World Practice: Conservation teams plant native tree belts ("buffer zones") between farms and forests across the globe to protect both biodiversity and rural communities.',
  },
  antibiotics: {
    id: 'antibiotics',
    tag: 'Microbiology & Farming',
    title: 'Stopping Antibiotic Resistance',
    plainExplanation:
      'Crowded factory farms often mix low-dose antibiotics into daily animal feed to speed up growth. That lets tough bacteria survive and evolve into "superbugs" that medicines struggle to treat. Clean barns, open pastures, and vaccines keep animals healthy without routine antibiotics!',
    realWorldLink:
      'Real-World Practice: Veterinary public health programs replace routine growth-antibiotics with biosecurity, clean water systems, and preventive animal vaccines.',
  },
  one_health: {
    id: 'one_health',
    tag: 'Public Health Network',
    title: 'What is "One Health"?',
    plainExplanation:
      'One Health means human health, animal health, and environmental health are all linked together. Community clinics share data with local farmers and wildlife rangers so any unusual illness is spotted early before an outbreak can spread.',
    realWorldLink:
      'Real-World Practice: Organizations like the WHO, FAO, and local health departments run joint One-Health surveillance clinics that protect towns and farms together.',
  },
  sustainable_farm: {
    id: 'sustainable_farm',
    tag: 'Food Security',
    title: 'Gentle Sustainable Farmland',
    plainExplanation:
      'Communities still need plenty of nutritious food! Sustainable crop farms use smart irrigation and terraced rows to grow high yields on smaller plots—feeding the town without cutting into wildlife migration paths.',
    realWorldLink:
      'Real-World Practice: Agroecology combines clean water management, crop rotation, and habitat buffers so farms thrive alongside healthy ecosystems.',
  },
};

export const MILESTONES: MilestoneDef[] = [
  {
    id: 'first_shield',
    title: 'Buffer Zone Established',
    shortLabel: 'Risk <= 75%',
    reward: 60,
    description: 'Lowered Spillover Risk to 75% or below!',
  },
  {
    id: 'stewardship',
    title: 'Antibiotic Stewardship',
    shortLabel: '2+ Clean Farms',
    reward: 75,
    description: 'Upgraded at least 2 crowded farms with sanitation & vaccines!',
  },
  {
    id: 'living_corridor',
    title: 'Migration Path Restored',
    shortLabel: 'Link Forests',
    reward: 80,
    description: 'Reconnected the Northwest and Northeast wildlife habitats!',
  },
  {
    id: 'spillover_shield',
    title: 'Spillover Shield Champion',
    shortLabel: 'Risk <= 10%',
    reward: 100,
    description: 'Cut Spillover Risk by 90% while keeping Food & Wildlife strong!',
  },
];

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    index: 0,
    tag: 'Step 1 of 4 • Spillover Risk',
    text: 'Look at the top bar: Spillover Risk is at 90%! Fragmented forests and crowded antibiotic farms create dangerous hotspots. Your goal: cut Risk to 10% or less.',
    requiresClickNext: true,
  },
  {
    index: 1,
    tag: 'Step 2 of 4 • Plant a Forest Buffer',
    text: 'Forest Buffer is selected. Tap the glowing meadow tile next to the northwest forest to start building a safe wildlife buffer!',
    requiresClickNext: false,
    targetCol: 2,
    targetRow: 1,
    recommendedTool: 'forest_buffer',
  },
  {
    index: 2,
    tag: 'Step 3 of 4 • Upgrade Crowded Farm',
    text: 'Now select Clean Farm and tap the glowing red Factory Barn to replace routine antibiotics with clean sanitation & vaccines!',
    requiresClickNext: false,
    targetCol: 2,
    targetRow: 2,
    recommendedTool: 'clean_upgrade',
  },
  {
    index: 3,
    tag: 'Step 4 of 4 • Watch Risk Drop!',
    text: 'Awesome! Spillover Risk dropped immediately. Keep connecting the two forests, upgrading the remaining red farms, and adding a Clinic to reach <= 10% Risk!',
    requiresClickNext: true,
  },
];
