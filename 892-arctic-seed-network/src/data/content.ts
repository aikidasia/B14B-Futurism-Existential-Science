import type {
  ConceptCard,
  DisasterEvent,
  GlossaryEntry,
  NetworkLink,
  UpgradeSpec,
  VaultConfig,
} from '../types';

export const MAX_CYCLES = 8;
export const PREP_DURATION = 16;
export const WARNING_DURATION = 10;
export const IMPACT_DURATION = 12;

export const SHIELD_COST_ENERGY = 15;
export const POWER_ROUTE_COST_ENERGY = 12;
export const REBOOT_COST_ENERGY = 25;

export const VAULT_CONFIGS: VaultConfig[] = [
  {
    id: 'arctic',
    name: 'Arctic Permafrost Vault',
    shortName: 'Arctic Vault',
    region: 'Polar Permafrost Zone',
    spriteKey: 'vault_arctic',
    nx: 0.525,
    ny: 0.225,
    accentColor: 0x5ce6ff,
    climateNote: 'Naturally sub-zero permafrost keeps seeds frozen even if main power drops briefly.',
    baseIncome: { energy: 7, water: 5, archive: 8 },
  },
  {
    id: 'coastal',
    name: 'Temperate Coastal Archive',
    shortName: 'Coastal Archive',
    region: 'North Atlantic Coast',
    spriteKey: 'vault_coastal',
    nx: 0.215,
    ny: 0.40,
    accentColor: 0x62d9e8,
    climateNote: 'Wave-power turbines and deep offline server racks store open-source engineering manuals.',
    baseIncome: { energy: 8, water: 6, archive: 9 },
  },
  {
    id: 'tropical',
    name: 'Tropical Agro-Cache',
    shortName: 'Tropical Cache',
    region: 'Equatorial Rainforest Belt',
    spriteKey: 'vault_tropical',
    nx: 0.305,
    ny: 0.72,
    accentColor: 0x4ee39c,
    climateNote: 'Rich biodiversity greenhouse and rainwater collectors preserve heat-adapted food crops.',
    baseIncome: { energy: 6, water: 9, archive: 6 },
  },
  {
    id: 'desert',
    name: 'Desert Solar-Seed Hub',
    shortName: 'Desert Solar Hub',
    region: 'Subtropical Solar Belt',
    spriteKey: 'vault_desert',
    nx: 0.535,
    ny: 0.57,
    accentColor: 0xffbe4f,
    climateNote: 'High-efficiency solar arrays generate surplus energy and store drought-hardy grain seeds.',
    baseIncome: { energy: 10, water: 4, archive: 6 },
  },
  {
    id: 'alpine',
    name: 'Alpine Microgrid',
    shortName: 'Alpine Microgrid',
    region: 'High-Altitude Mountain Plateau',
    spriteKey: 'vault_alpine',
    nx: 0.745,
    ny: 0.42,
    accentColor: 0xb88cff,
    climateNote: 'Wind turbines and glacial hydro-power provide steady decentralized backup electricity.',
    baseIncome: { energy: 9, water: 8, archive: 7 },
  },
];

export const NETWORK_LINKS: NetworkLink[] = [
  { from: 'arctic', to: 'coastal' },
  { from: 'arctic', to: 'alpine' },
  { from: 'arctic', to: 'desert' },
  { from: 'coastal', to: 'tropical' },
  { from: 'coastal', to: 'desert' },
  { from: 'tropical', to: 'desert' },
  { from: 'desert', to: 'alpine' },
];

export const UPGRADE_SPECS: UpgradeSpec[] = [
  {
    key: 'seeds',
    name: 'Crop Genetic Diversity',
    workflowTag: 'Seed Redundancy',
    description: 'Stores diverse seed varieties across climates so blight or volcanic cold cannot wipe out crops.',
    costs: [
      { energy: 10, water: 12, archive: 8 },
      { energy: 16, water: 20, archive: 14 },
    ],
  },
  {
    key: 'knowledge',
    name: 'Offline Knowledge Cache',
    workflowTag: 'Air-Gapped Backup',
    description: 'Disconnected from the internet so solar storms or outages cannot erase medical and farming guides.',
    costs: [
      { energy: 10, water: 6, archive: 14 },
      { energy: 16, water: 10, archive: 22 },
    ],
  },
  {
    key: 'microgrid',
    name: 'Microgrid & Battery',
    workflowTag: 'Local Microgrid',
    description: 'Independent solar, wind, and battery storage slows battery drain and boosts cycle energy output.',
    costs: [
      { energy: 14, water: 8, archive: 6 },
      { energy: 22, water: 14, archive: 10 },
    ],
  },
];

export const DISASTER_SCHEDULE: DisasterEvent[] = [
  {
    cycle: 1,
    type: 'solar_storm',
    title: 'Solar Storm (Polar Flare)',
    targetIds: ['arctic', 'coastal'],
    severity: 1.0,
    warningSummary: 'Geomagnetic surge approaching northern grids! Shield vaults or route emergency power.',
  },
  {
    cycle: 2,
    type: 'volcanic_winter',
    title: 'Volcanic Winter (Ash Plume)',
    targetIds: ['alpine', 'tropical'],
    severity: 1.05,
    warningSummary: 'Stratospheric ash clouds blocking sunlight! Upgrade Crop Diversity or activate Thermal Shields.',
  },
  {
    cycle: 3,
    type: 'regional_drought',
    title: 'Regional Drought & Grid Strain',
    targetIds: ['desert', 'tropical'],
    severity: 1.1,
    warningSummary: 'Severe dry spell straining cooling water and power lines in southern hubs!',
  },
  {
    cycle: 4,
    type: 'solar_storm',
    title: 'Major Solar Storm',
    targetIds: ['coastal', 'desert', 'arctic'],
    severity: 1.2,
    warningSummary: 'Strong coronal mass ejection! Unshielded vaults risk losing main grid power.',
  },
  {
    cycle: 5,
    type: 'volcanic_winter',
    title: 'Deep Volcanic Winter',
    targetIds: ['arctic', 'alpine', 'coastal'],
    severity: 1.25,
    warningSummary: 'Global temperatures dropping fast! Protect seed diversity and keep battery heat online.',
  },
  {
    cycle: 6,
    type: 'regional_drought',
    title: 'Continental Megadrought',
    targetIds: ['desert', 'alpine', 'tropical'],
    severity: 1.3,
    warningSummary: 'Widespread water shortage and grid brownouts across three regions!',
  },
  {
    cycle: 7,
    type: 'solar_storm',
    title: 'Extreme Carrington-Class Flare',
    targetIds: ['arctic', 'coastal', 'desert', 'alpine'],
    severity: 1.4,
    warningSummary: 'Massive planetary solar storm! Watch Emergency Battery bars closely and route power!',
  },
  {
    cycle: 8,
    type: 'volcanic_winter',
    title: 'Global Ash Winter Finale',
    targetIds: ['arctic', 'coastal', 'tropical', 'desert', 'alpine'],
    severity: 1.45,
    warningSummary: 'Final shock across all five vaults! Hold the network together to secure humanity’s backup.',
  },
];

export const CONCEPT_CARDS: Record<string, ConceptCard> = {
  welcome: {
    id: 'welcome',
    badge: 'MISSION BRIEFING',
    title: 'Welcome, Resilience Archivist!',
    body: 'Modern supply chains can break during rare disasters. Your job is to fortify 5 regional backup vaults—protecting crop seeds, offline science libraries, and local power microgrids across 8 planetary shock cycles.',
    realWorld: 'Real seed vaults like the Svalbard Global Seed Vault in the Arctic use natural permafrost (permanently frozen ground) as a fail-safe freezer for over a million seed samples.',
  },
  solar_storm: {
    id: 'solar_storm',
    badge: 'DISASTER ALERT',
    title: 'Solar Storm & Faraday Shielding',
    body: 'A Solar Storm sends charged particles from the Sun that can knock out long-distance power grids. Vaults that lose main power switch to their Emergency Battery Reserve. Activate a Faraday Shield (metal protective casing) to block the surge!',
    realWorld: 'Air-gapped offline backups (stored disconnected from the internet inside shielded metal enclosures) survive geomagnetic storms that could disrupt cloud servers.',
  },
  battery_reserve: {
    id: 'battery_reserve',
    badge: 'CRITICAL SYSTEM',
    title: 'Emergency Battery Reserves',
    body: 'A vault has lost main grid power! Its amber Emergency Battery Reserve bar is now counting down. If the battery hits 0%, the vault freezes and goes offline. Select the vault and tap "Route Power" to recharge its battery!',
    realWorld: 'Hospitals, water stations, and seed vaults rely on local battery banks and backup microgrids to bridge the gap until main power lines are repaired.',
  },
  volcanic_winter: {
    id: 'volcanic_winter',
    badge: 'NEW DISASTER',
    title: 'Volcanic Winter & Genetic Diversity',
    body: 'A massive volcanic eruption lifts ash high into the sky, dimming sunlight and dropping temperatures. Vaults with upgraded Crop Genetic Diversity withstand cold and low light far better.',
    realWorld: 'Storing many varieties of wheat, rice, potatoes, and legumes across different climates ("Seed Redundancy") helps farmers replant resilient crops if weather patterns shift.',
  },
  regional_drought: {
    id: 'regional_drought',
    badge: 'NEW DISASTER',
    title: 'Regional Drought & Local Microgrids',
    body: 'Extended droughts reduce cooling water and hydroelectric power. Decentralized Local Microgrids (solar, wind, and rainwater reserves) keep regional archives running even when outside utilities fail.',
    realWorld: 'Community microgrids can "island" themselves—disconnecting from a failing regional grid so local clinics, pumps, and schools stay powered.',
  },
};

export const RESOURCE_TOOLTIPS: Record<string, string> = {
  energy: '⚡ Energy: Electricity produced by your active vaults each cycle. Used for upgrades, Faraday Shields, and routing emergency power to draining batteries.',
  water: '💧 Water: Clean water for crop nurseries and thermal cooling. Used to expand Crop Genetic Diversity and local microgrids.',
  archive: '💾 Archive Capacity: Hardened offline storage and indexing bandwidth. Used to build Air-Gapped Offline Knowledge Caches.',
  resilience: '🌱 Global Survival: Average integrity of humanity’s distributed seeds and offline knowledge. Keep this at 50% or higher (and at least 3 vaults active) to succeed!',
};

export const GLOSSARY_ENTRIES: GlossaryEntry[] = [
  {
    term: 'Permafrost',
    definition: 'Ground that stays frozen all year round in polar regions, providing natural backup cooling for Arctic seed vaults.',
  },
  {
    term: 'Microgrid',
    definition: 'A small, local energy system (solar panels, wind turbines, and batteries) that can keep running even if the main national power grid goes down.',
  },
  {
    term: 'Solar Storm',
    definition: 'A burst of magnetic energy and charged particles from the Sun that can disrupt satellites, radio links, and long power lines on Earth.',
  },
  {
    term: 'Faraday Shielding',
    definition: 'A conductive metal enclosure that blocks electromagnetic surges from reaching sensitive electronics inside.',
  },
  {
    term: 'Offline Knowledge Cache (Air-Gapped Backup)',
    definition: 'An open-source digital library of medicine, farming, and engineering manuals stored completely disconnected from the internet so outages cannot wipe it.',
  },
  {
    term: 'Crop Genetic Diversity (Seed Redundancy)',
    definition: 'Saving many different varieties of food crops in multiple regions so a single plant disease, drought, or cold snap cannot destroy humanity’s food supply.',
  },
  {
    term: 'Volcanic Winter',
    definition: 'Temporary global cooling caused when a huge volcanic eruption puts reflective ash and aerosols into the upper atmosphere, dimming sunlight.',
  },
  {
    term: 'Emergency Battery Reserve',
    definition: 'On-site backup power that keeps climate controls and servers alive for a limited time after main power fails, giving archivists time to route emergency power.',
  },
];

export const TUTORIAL_STEPS: { tag: string; text: string }[] = [
  {
    tag: 'STEP 1 / 4',
    text: 'Tap the glowing Arctic Permafrost Vault on the map to inspect its battery and backup systems.',
  },
  {
    tag: 'STEP 2 / 4',
    text: 'Fortify the vault! Upgrade "Microgrid & Battery" or activate "Faraday Shield" in the Inspector.',
  },
  {
    tag: 'STEP 3 / 4',
    text: 'Early Warning Radar active! Tap "Next Scan" or wait for the Solar Storm warning—shield any targeted vault.',
  },
  {
    tag: 'STEP 4 / 4',
    text: 'Solar Storm hitting! Watch Emergency Battery bars—if any vault turns amber, select it and tap "Route Power".',
  },
];
