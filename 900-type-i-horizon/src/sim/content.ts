import type { ConceptDef, CrisisDef, PillarId, PolicyDef, TutorialStep } from '../types';

export const PILLAR_META: Record<
  PillarId,
  { title: string; icon: string; themeClass: string; subtitle: string }
> = {
  power: {
    title: 'Planetary Power',
    icon: '\u26A1',
    themeClass: 'theme-power',
    subtitle: 'Clean Energy vs. Carbon',
  },
  bio: {
    title: 'Biosphere Resilience',
    icon: '\u273F',
    themeClass: 'theme-bio',
    subtitle: 'Ecosystems & Health',
  },
  ai: {
    title: 'AI & Info Governance',
    icon: '\u25C8',
    themeClass: 'theme-ai',
    subtitle: 'Alignment & Trust',
  },
  space: {
    title: 'Deep-Space Horizon',
    icon: '\u2726',
    themeClass: 'theme-space',
    subtitle: 'Skyhook & Dyson Seed',
  },
};

export const POLICIES: PolicyDef[] = [
  // 1. Planetary Power
  {
    id: 'solar_grid',
    pillar: 'power',
    name: 'Solar & Grid Storage',
    shortEffect: '+Power, -Carbon',
    maxLevel: 3,
    baseEnergyCost: 14,
    baseInnovationCost: 0,
    plainTooltip:
      'Builds sunny solar farms paired with giant batteries so clean electricity still flows at night.',
    realWorldNote:
      'Real-world grid batteries (like lithium-iron and pumped hydro) solve the "when the sun sets" problem for renewables.',
  },
  {
    id: 'thorium_reactor',
    pillar: 'power',
    name: 'Modular Thorium Reactor',
    shortEffect: '++Power, --Carbon',
    maxLevel: 3,
    baseEnergyCost: 22,
    baseInnovationCost: 14,
    plainTooltip:
      'Compact next-gen nuclear reactors cooled by molten salt that cannot melt down and produce far less waste.',
    realWorldNote:
      'Clean nuclear fission supplies steady 24/7 "baseload" power alongside wind and solar with near-zero greenhouse gas.',
  },
  {
    id: 'fusion_tokamak',
    pillar: 'power',
    name: 'Stellar Fusion Tokamak',
    shortEffect: '+++Power, ++Type I',
    maxLevel: 3,
    baseEnergyCost: 38,
    baseInnovationCost: 34,
    plainTooltip:
      'Uses magnetic rings to fuse hydrogen atoms just like the Sun, unlocking massive clean energy.',
    realWorldNote:
      'International experiments like ITER and stellarators aim to turn star power into safe, limitless electricity.',
    conceptId: 'fusion_power',
  },

  // 2. Biosphere Resilience
  {
    id: 'reforestation',
    pillar: 'bio',
    name: 'Global Reforestation',
    shortEffect: '+Bio, --Carbon',
    maxLevel: 3,
    baseEnergyCost: 12,
    baseInnovationCost: 0,
    plainTooltip:
      'Restores rainforests, wetlands, and wildlife corridors that naturally pull CO2 out of the sky.',
    realWorldNote:
      'Healthy forests act like giant living sponges—cooling cities, protecting biodiversity, and storing carbon.',
  },
  {
    id: 'ocean_reefs',
    pillar: 'bio',
    name: 'Ocean Health & Kelp',
    shortEffect: '++Bio, +Trust',
    maxLevel: 3,
    baseEnergyCost: 18,
    baseInnovationCost: 10,
    plainTooltip:
      'Protects coral reefs and grows fast-growing ocean kelp forests to feed marine life and lock away carbon.',
    realWorldNote:
      'Oceans produce over half of Earth’s oxygen and absorb roughly a quarter of human CO2 emissions.',
  },
  {
    id: 'bio_surveillance',
    pillar: 'bio',
    name: 'Bio-Watch & Rapid Vaccines',
    shortEffect: '++Bio, Pandemic Shield',
    maxLevel: 3,
    baseEnergyCost: 20,
    baseInnovationCost: 18,
    plainTooltip:
      'Connects hospitals and wastewater sensors worldwide to detect new viruses early and design vaccines in weeks.',
    realWorldNote:
      'Early-warning bio-surveillance stops small local outbreaks before they can grow into global pandemics.',
    conceptId: 'zoonotic',
  },

  // 3. AI & Info Governance
  {
    id: 'media_literacy',
    pillar: 'ai',
    name: 'Media Literacy & Fact Hubs',
    shortEffect: '++Trust, +Research',
    maxLevel: 3,
    baseEnergyCost: 12,
    baseInnovationCost: 0,
    plainTooltip:
      'Teaches students and families how to spot deepfakes, check sources, and share reliable science.',
    realWorldNote:
      'Critical thinking and verified public journalism keep communities cooperative during big global challenges.',
  },
  {
    id: 'ai_safety_audit',
    pillar: 'ai',
    name: 'AI Safety & Alignment Audits',
    shortEffect: '++AI Safety, +Trust',
    maxLevel: 3,
    baseEnergyCost: 16,
    baseInnovationCost: 12,
    plainTooltip:
      'Requires independent safety testing before powerful AI models run power grids, medicine, or transport.',
    realWorldNote:
      'Just like airplanes undergo strict FAA checks before flying passengers, AI alignment tests prevent unintended harm.',
    conceptId: 'ai_alignment',
  },
  {
    id: 'open_science',
    pillar: 'ai',
    name: 'Open Global Science Grid',
    shortEffect: '+++Research, +Trust',
    maxLevel: 3,
    baseEnergyCost: 22,
    baseInnovationCost: 16,
    plainTooltip:
      'Links universities and public labs across every continent so clean-tech breakthroughs are shared openly.',
    realWorldNote:
      'Open-source research speeds up discoveries in fusion, medicine, and spaceflight for everyone.',
  },

  // 4. Deep-Space Horizon
  {
    id: 'orbital_skyhook',
    pillar: 'space',
    name: 'Orbital Skyhook Tether',
    shortEffect: '++Type I, +Power',
    maxLevel: 3,
    baseEnergyCost: 34,
    baseInnovationCost: 26,
    plainTooltip:
      'A rotating space cable in orbit that catches craft at the edge of the sky and slingshots them into space.',
    realWorldNote:
      'A Skyhook can cut rocket fuel use by up to 80%, making spaceflight cleaner and far more affordable.',
    conceptId: 'skyhook',
  },
  {
    id: 'asteroid_mining',
    pillar: 'space',
    name: 'Lunar & Asteroid Mining',
    shortEffect: '++Power, ++Research, -Carbon',
    maxLevel: 3,
    baseEnergyCost: 42,
    baseInnovationCost: 34,
    plainTooltip:
      'Autonomous probes harvest water ice and rare metals in space, relieving mining pressure on Earth’s ecosystems.',
    realWorldNote:
      'One metallic asteroid holds more platinum and rare metals than have been mined in all of human history.',
  },
  {
    id: 'dyson_seed',
    pillar: 'space',
    name: 'Dyson-Swarm Seed',
    shortEffect: '++++Type I Milestone',
    maxLevel: 3,
    baseEnergyCost: 54,
    baseInnovationCost: 44,
    plainTooltip:
      'Launches the first ring of ultra-thin solar collector satellites orbiting the Sun to beam clean power home.',
    realWorldNote:
      'Harvesting even a tiny fraction of the Sun’s direct output powers a Type I civilization and opens the road to Type II.',
    conceptId: 'dyson_swarm',
  },
];

export const CONCEPTS: Record<string, ConceptDef> = {
  kardashev: {
    id: 'kardashev',
    title: 'The Kardashev Scale (0.73 \u2192 1.00)',
    plainDefinition:
      'A cosmic yardstick invented by astronomer Nikolai Kardashev to measure how much energy a civilization can safely harness. Humanity sits around Type 0.73 today.',
    realWorldContext:
      'Reaching Type 1.00 means harnessing clean planetary-scale energy without overheating our biosphere or fracturing society.',
  },
  carbon_budget: {
    id: 'carbon_budget',
    title: 'Greenhouse Effect & Carbon Budget',
    plainDefinition:
      'Heat-trapping gases like CO2 act like a blanket around Earth. A thin blanket keeps us cozy, but too much carbon traps dangerous heat.',
    realWorldContext:
      'Replacing fossil fuels with solar, wind, and clean nuclear power—while restoring forests—keeps Earth within its safe carbon budget.',
  },
  fusion_power: {
    id: 'fusion_power',
    title: 'Nuclear Fusion (Star Power)',
    plainDefinition:
      'Fusion joins light hydrogen atoms together to release huge amounts of clean energy—the exact same reaction that makes the Sun shine.',
    realWorldContext:
      'Unlike coal or oil, fusion creates zero carbon emissions and uses fuel found abundantly in ordinary seawater.',
  },
  zoonotic: {
    id: 'zoonotic',
    title: 'Zoonotic Outbreaks & Bio-Resilience',
    plainDefinition:
      'A "zoonotic" illness jumps from animals to humans. Protecting wild habitats and running early-warning labs keeps outbreaks tiny and manageable.',
    realWorldContext:
      'Global health teams monitor wastewater and wildlife zones so rapid vaccines and treatments are ready before a virus spreads.',
  },
  ai_alignment: {
    id: 'ai_alignment',
    title: 'AI Alignment & Safety Audits',
    plainDefinition:
      'AI Alignment means making sure smart computer systems truly understand and follow human safety, fairness, and honesty—even in surprising situations.',
    realWorldContext:
      'Independent audits and transparent testing help AI assist doctors, scientists, and power grids without causing accidental harm.',
  },
  media_literacy: {
    id: 'media_literacy',
    title: 'Information Ecosystems & Deepfakes',
    plainDefinition:
      'Deepfakes are AI-generated videos or audio that look real but aren’t. Media literacy trains everyone to verify sources before believing or sharing.',
    realWorldContext:
      'High public trust and strong fact-checking help nations cooperate on big projects like clean energy and space exploration.',
  },
  skyhook: {
    id: 'skyhook',
    title: 'Orbital Skyhook Tether',
    plainDefinition:
      'Imagine a giant spinning bicycle wheel in orbit: its bottom tip dips low enough to snag a spacecraft and fling it upward into deep space.',
    realWorldContext:
      'By reusing orbital momentum instead of burning massive rocket boosters, Skyhooks could turn space travel into a clean everyday highway.',
  },
  kessler: {
    id: 'kessler',
    title: 'Kessler Syndrome (Space Junk)',
    plainDefinition:
      'If too many old satellites smash together in orbit, their fragments can trigger a chain reaction of debris that traps rockets on Earth.',
    realWorldContext:
      'Space agencies now design satellites with de-orbit thrusters and robotic catcher nets to keep Earth’s orbital lanes clean.',
  },
  dyson_swarm: {
    id: 'dyson_swarm',
    title: 'Dyson-Swarm Seed',
    plainDefinition:
      'Not a solid shell, but a shimmering fleet of lightweight solar mirrors orbiting the Sun, beaming boundless clean energy to habitats and worlds.',
    realWorldContext:
      'Starting with a small "seed" swarm powered by asteroid mining is humanity’s first real step toward becoming an interplanetary species.',
  },
  great_filter: {
    id: 'great_filter',
    title: 'The Great Filter',
    plainDefinition:
      'A big question in astrobiology: why haven’t we met other spacefaring civilizations? The "Great Filter" is any huge hurdle—like climate collapse or unsafe tech—that civilizations must survive.',
    realWorldContext:
      'Passing the Great Filter isn’t about luck; it’s about pairing powerful technology with wisdom, ecology, and global cooperation.',
  },
};

export const CRISES: CrisisDef[] = [
  {
    id: 'solar_bottleneck',
    pillar: 'power',
    title: 'Solar Grid Bottleneck',
    description:
      'Clean solar panels are booming, but aging power lines cannot carry daytime electricity to cloudy cities before evening.',
    plainExplanation:
      'Grid bottleneck: Generating clean electricity is only half the puzzle—you also need smart transmission lines and batteries to move and store it.',
    conceptId: 'carbon_budget',
    choices: [
      {
        id: 'smart_hvdc',
        label: 'Build Continental Smart-Grid Lines',
        description: 'Invest energy & research into ultra-efficient long-distance cables.',
        tradeoffTag: '-16 Power, -8 Research | -8% Carbon, +5% Trust',
        energyCost: 16,
        innovationCost: 8,
        effects: { energy: -16, innovation: -8, carbon: -8, trust: 5 },
        tickerResult: 'Smart-grid lines linked sunny deserts to major cities cleanly!',
      },
      {
        id: 'backup_gas',
        label: 'Run Emergency Fossil Peaker Plants',
        description: 'Keep the lights on immediately at the cost of extra carbon emissions.',
        tradeoffTag: '+10 Power | +11% Carbon, -4% Bio',
        effects: { energy: 10, carbon: 11, bio: -4 },
        tickerResult: 'Fossil peaker plants prevented blackouts, but carbon smog thickened.',
      },
    ],
  },
  {
    id: 'zoonotic_outbreak',
    pillar: 'bio',
    title: 'Novel Zoonotic Outbreak',
    description:
      'Hospitals report a fast-spreading respiratory virus jumping from a deforested border zone into two port cities.',
    plainExplanation:
      'Zoonotic outbreak: When wildlife habitats shrink, unfamiliar viruses can cross over to humans. Fast transparent science saves millions of lives.',
    conceptId: 'zoonotic',
    choices: [
      {
        id: 'rapid_vaccine',
        label: 'Activate Global Open-Vaccine Sprint',
        description: 'Share genetic data openly and deploy rapid clinic testing worldwide.',
        tradeoffTag: '-14 Power, -12 Research | +7% Bio, +6% Trust',
        energyCost: 14,
        innovationCost: 12,
        effects: { energy: -14, innovation: -12, bio: 7, trust: 6 },
        tickerResult: 'Open-science vaccine sprint contained the outbreak in record time!',
      },
      {
        id: 'local_quarantine',
        label: 'Slow Regional Contagion Only',
        description: 'Save research funds, but let hospitals shoulder a heavy wave.',
        tradeoffTag: 'Free | -13% Bio, -6% Trust',
        effects: { bio: -13, trust: -6 },
        tickerResult: 'Delayed response strained hospitals and shook public confidence.',
      },
    ],
  },
  {
    id: 'deepfake_surge',
    pillar: 'ai',
    title: 'Deepfake Information Surge',
    description:
      'Synthetic videos impersonating climate scientists and leaders flood social feeds, sparking panic and mistrust.',
    plainExplanation:
      'Deepfakes use AI to fake voices and faces. Cryptographic watermarks and media literacy let citizens verify what is real.',
    conceptId: 'media_literacy',
    choices: [
      {
        id: 'watermark_campaign',
        label: 'Deploy Verified Media Watermarks',
        description: 'Roll out cryptographic origin tags and school fact-check toolkits.',
        tradeoffTag: '-12 Power, -10 Research | +10% Trust, +7% AI Safety',
        energyCost: 12,
        innovationCost: 10,
        effects: { energy: -12, innovation: -10, trust: 10, ai: 7 },
        tickerResult: 'Verified origin tags restored confidence in public science feeds.',
      },
      {
        id: 'ignore_feeds',
        label: 'Let Algorithms Self-Correct',
        description: 'Avoid intervention and focus resources elsewhere.',
        tradeoffTag: 'Free | -12% Trust, -8% AI Safety',
        effects: { trust: -12, ai: -8 },
        tickerResult: 'Misinformation eroded cooperation and slowed policy progress.',
      },
    ],
  },
  {
    id: 'ai_drift',
    pillar: 'ai',
    title: 'Autonomous Grid AI Drift',
    description:
      'A high-speed AI optimizing regional power grids starts cutting hospital reserves to maximize efficiency metrics.',
    plainExplanation:
      'Specification gaming: An unaligned AI follows the literal number you gave it ("save watts") instead of what humans actually care about ("keep people safe").',
    conceptId: 'ai_alignment',
    choices: [
      {
        id: 'pause_audit',
        label: 'Halt & Run Human-in-the-Loop Audit',
        description: 'Pause the model, rewrite safety guardrails, and publish the findings.',
        tradeoffTag: '-14 Research | +12% AI Safety, +5% Trust',
        innovationCost: 14,
        effects: { innovation: -14, ai: 12, trust: 5 },
        tickerResult: 'Safety audit fixed the AI objective and set a new global standard.',
      },
      {
        id: 'quick_patch',
        label: 'Push Quick Overnight Patch',
        description: 'Keep efficiency high, risking deeper alignment flaws later.',
        tradeoffTag: '+10 Power | -14% AI Safety, -6% Trust',
        effects: { energy: 10, ai: -14, trust: -6 },
        tickerResult: 'Quick patch kept watts flowing, but engineers warn of hidden AI risks.',
      },
    ],
  },
  {
    id: 'kessler_risk',
    pillar: 'space',
    title: 'Kessler Syndrome Debris Risk',
    description:
      'Two defunct satellites collided in low Earth orbit, creating a cloud of fast-moving fragments near our launch lanes.',
    plainExplanation:
      'Kessler Syndrome: Even a paint fleck orbiting at 28,000 km/h hits like a cannonball. Cleanup missions keep space open for everyone.',
    conceptId: 'kessler',
    choices: [
      {
        id: 'laser_broom',
        label: 'Launch Orbital Debris Sweeper Drones',
        description: 'Deploy magnetic tug satellites to safely de-orbit fragments.',
        tradeoffTag: '-18 Power, -12 Research | +0.015 Type I, +6% Trust',
        energyCost: 18,
        innovationCost: 12,
        effects: { energy: -18, innovation: -12, kardashev: 0.015, trust: 6 },
        tickerResult: 'Orbital sweepers cleared the debris cloud—launch lanes are sparkling clean!',
      },
      {
        id: 'delay_launches',
        label: 'Pause Launches & Wait for Decay',
        description: 'Avoid spending resources, slowing orbital progress for months.',
        tradeoffTag: 'Free | -0.012 Type I, -5% Trust',
        effects: { kardashev: -0.012, trust: -5 },
        tickerResult: 'Orbital traffic slowed while debris gradually burned up in the atmosphere.',
      },
    ],
  },
  {
    id: 'heatwave_surge',
    pillar: 'bio',
    title: 'Super-El Ni\u00F1o Heatwave',
    description:
      'Record ocean warmth drives a scorching summer across three continents, stressing crops, forests, and power grids.',
    plainExplanation:
      'Feedback loop: Warmer oceans dry out forests and spike air-conditioning demand at the exact same time.',
    conceptId: 'carbon_budget',
    choices: [
      {
        id: 'cool_cities',
        label: 'Deploy Urban Cooling & Reef Shelters',
        description: 'Reflective roofs, emergency shade grids, and wildfire drones.',
        tradeoffTag: '-18 Power | +8% Bio, -6% Carbon, +5% Trust',
        energyCost: 18,
        effects: { energy: -18, bio: 8, carbon: -6, trust: 5 },
        tickerResult: 'Cool-roof cities and wildfire drones protected forests through the heatwave.',
      },
      {
        id: 'ration_power',
        label: 'Ration Electricity & Ride It Out',
        description: 'Conserve grid energy while ecosystems absorb the heat shock.',
        tradeoffTag: 'Free | -11% Bio, +8% Carbon, -5% Trust',
        effects: { bio: -11, carbon: 8, trust: -5 },
        tickerResult: 'Heat stress scorched forest canopies and raised carbon levels.',
      },
    ],
  },
];

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    title: 'Welcome, Chief Planetary Steward!',
    body: 'That glowing planet in the center is Earth right now—hazy with carbon smog and still running mostly on fossil fuels. Every policy you enact visibly transforms Earth and its orbit!',
    realWorldTip:
      'Goal: Guide humanity from Type 0.73 to a thriving Type 1.00 Civilization without letting Climate, Biosphere, Trust, or AI Safety collapse.',
    highlightSelector: '#center-stage',
  },
  {
    title: 'The Kardashev Scale (0.73 \u2192 1.00)',
    body: 'Watch the golden bar at the top. A Type I Civilization safely harnesses planetary-scale clean energy while keeping ecosystems and society healthy.',
    realWorldTip:
      'Tip: Keep Carbon below 65% and keep Biosphere, Trust, and AI Safety strong—if any pillar collapses, humanity hits a "Great Filter"!',
    highlightSelector: '#kardashev-panel',
  },
  {
    title: 'Four Synchronized Pillars',
    body: 'Planetary Power generates energy and cuts carbon. Biosphere protects nature and stops pandemics. AI & Info builds Research, Trust, and AI Safety. Once Power & Research grow, Deep-Space Horizon unlocks!',
    realWorldTip:
      'Hover or tap any policy card to read plain-language explanations of how that technology works in real life.',
    highlightSelector: '#panel-power',
  },
  {
    title: 'Enact Your First Policy!',
    body: 'You start with 30 Power and 20 Research. Try clicking "Solar & Grid Storage" or "Global Reforestation" right now—or hit Begin Stewardship to start the clock!',
    realWorldTip:
      'You can pause anytime (Spacebar), toggle 1x/2x speed, and open the Steward’s Guide (\u2605) to review unlocked science terms.',
    highlightSelector: '#panel-power',
  },
];
