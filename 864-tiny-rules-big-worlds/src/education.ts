import type { ConceptGuideContent, ScenarioId, ScenarioMeta, TutorialStep } from './types';

export const SCENARIOS: Record<ScenarioId, ScenarioMeta> = {
  murmuration: {
    id: 'murmuration',
    name: 'Starling Murmuration',
    shortName: 'Flocking',
    tagline: 'Hundreds of birds sweep the sky in unison with zero leader.',
    metricLabel: 'Flock Harmony',
    interactionHintDesktop: 'Click & drag anywhere to gently guide the flock',
    interactionHintTouch: 'Drag anywhere on the sky to gently guide the flock',
    rules: [
      {
        key: 'alignment',
        label: 'Alignment',
        shortHint: 'Match nearby neighbors’ flight direction',
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 64,
        unit: '%',
      },
      {
        key: 'cohesion',
        label: 'Cohesion',
        shortHint: 'Steer gently toward the center of nearby birds',
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 54,
        unit: '%',
      },
      {
        key: 'separation',
        label: 'Separation',
        shortHint: 'Keep personal space so wings never collide',
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 58,
        unit: '%',
      },
    ],
  },
  traffic: {
    id: 'traffic',
    name: 'Highway Traffic',
    shortName: 'Traffic',
    tagline: 'Watch phantom traffic jams appear—and vanish—with no red lights!',
    metricLabel: 'Traffic Flow',
    interactionHintDesktop: 'Click any car to tap its brakes and spark a wave',
    interactionHintTouch: 'Tap any car to tap its brakes and spark a wave',
    rules: [
      {
        key: 'following',
        label: 'Following Distance',
        shortHint: 'Safe buffer space left behind the car ahead',
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 26,
        unit: '%',
      },
      {
        key: 'reaction',
        label: 'Reaction Speed',
        shortHint: 'How fast drivers respond to braking ahead',
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 34,
        unit: '%',
      },
      {
        key: 'acceleration',
        label: 'Acceleration',
        shortHint: 'How smoothly drivers speed back up in open road',
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 55,
        unit: '%',
      },
    ],
  },
  cells: {
    id: 'cells',
    name: 'Living Cells',
    shortName: 'Cells',
    tagline: 'Simple grid neighbors create gliders, pulses, and self-replicating life.',
    metricLabel: 'Cell Vitality',
    interactionHintDesktop: 'Click & drag on the grid to paint living cells',
    interactionHintTouch: 'Tap & drag on the grid to paint living cells',
    rules: [
      {
        key: 'birth',
        label: 'Birth Neighbors',
        shortHint: 'Exact neighbors needed for an empty cell to wake up',
        min: 1,
        max: 6,
        step: 1,
        defaultValue: 3,
      },
      {
        key: 'minSurvive',
        label: 'Min Survival',
        shortHint: 'Fewest neighbors needed so a cell isn’t lonely',
        min: 0,
        max: 5,
        step: 1,
        defaultValue: 2,
      },
      {
        key: 'maxSurvive',
        label: 'Max Survival',
        shortHint: 'Most neighbors allowed before overcrowding',
        min: 1,
        max: 7,
        step: 1,
        defaultValue: 3,
      },
    ],
  },
};

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: 0,
    badge: 'Welcome · Step 1 of 3',
    title: 'No Central Boss Needed!',
    body: 'Look at the glowing flock sweeping across the sky. Not a single bird is the leader! Each one only follows three tiny local rules using the neighbors right beside it. When simple rules combine, big patterns appear—scientists call this Emergence.',
    actionHint: 'Watch the trails flow, then continue to try tuning a rule yourself.',
    ctaLabel: 'Next: Tune a Rule →',
  },
  {
    id: 1,
    badge: 'Hands-On · Step 2 of 3',
    title: 'Try Sliding "Alignment"',
    body: 'Alignment tells each bird how strongly to match its neighbors’ direction. Try dragging the Alignment slider on the right panel up to 95% (or down to 10%) and watch the entire flock transform—and listen to the ambient chords shift!',
    actionHint: 'Adjust the Alignment slider in the control panel, or click Next whenever ready.',
    highlightElement: 'alignment',
    ctaLabel: 'Next: Neighbor Web →',
  },
  {
    id: 2,
    badge: 'Explore · Step 3 of 3',
    title: 'See Who Follows Whom',
    body: 'Toggle "Show Neighbor Links" to reveal the glowing web of local connections between agents. There are no timers or scores here—switch between Flocking, Highway Traffic, and Living Cells anytime to experiment freely!',
    actionHint: 'Tip: You can collapse the panel anytime for a full-screen view.',
    highlightElement: 'links',
    ctaLabel: 'Start Exploring!',
  },
];

export const CONCEPT_GUIDES: Record<string, ConceptGuideContent> = {
  murmuration: {
    id: 'murmuration',
    badge: 'System 1 · Flocking & Swarms',
    title: 'Starling Murmuration',
    summary:
      'Thousands of starlings can twist through the twilight sky like a single living ribbon—even though every bird only pays attention to a handful of close neighbors.',
    glossary: [
      {
        term: 'Emergence',
        definition:
          'When many simple parts follow easy local rules and together create a surprising big-picture pattern no single part planned.',
      },
      {
        term: 'Alignment',
        definition: 'Steering in the same direction as the neighbors flying right next to you.',
      },
      {
        term: 'Cohesion & Separation',
        definition:
          'Cohesion pulls birds gently toward the group center; Separation keeps a tiny bubble of personal space so they never bump.',
      },
    ],
    tryThis: [
      'Drop Alignment to 0% to see a buzzing swarm, then slowly slide it up to 90% and watch flowing rivers appear.',
      'Lower Separation to 10% to watch tight swirling knots form, then raise it back to spread the flock wide.',
    ],
    realWorld:
      'Computer scientists use these exact 3 rules ("Boids") to animate movie crowds, coordinate search-and-rescue drone swarms, and understand how schools of fish dodge predators together.',
  },
  traffic: {
    id: 'traffic',
    badge: 'System 2 · Waves & Feedback',
    title: 'Highway Traffic & Phantom Jams',
    summary:
      'Ever been stuck in stop-and-go highway traffic only to find zero accidents or roadwork ahead? That is a Phantom Traffic Jam—a backward-moving wave created purely by tiny following-distance habits.',
    glossary: [
      {
        term: 'Phantom Jam',
        definition:
          'A traffic jam with no obstacle or crash! One driver tapping their brakes makes the next driver brake harder, creating a ripple that travels backward around the road.',
      },
      {
        term: 'Following Distance',
        definition:
          'The safety cushion between your bumper and the car ahead. Bigger cushions absorb tiny slowdowns before they snowball.',
      },
      {
        term: 'Reaction Speed',
        definition:
          'How quickly a driver notices the car ahead slowing down or speeding up. Slow reactions amplify tiny wobbles into full stops.',
      },
    ],
    tryThis: [
      'Watch the glowing red braking wave creep backward around the ring, then raise Following Distance above 65% and Reaction Speed above 65% to dissolve the jam!',
      'Click or tap any green moving car to tap its brakes—see if your current rules absorb the wobble or trigger a new jam.',
    ],
    realWorld:
      'Traffic engineers and self-driving car teams design Adaptive Cruise Control to keep steady following cushions. Even just 5% of cars on a highway smoothing their spacing can erase phantom jams for everyone!',
  },
  cells: {
    id: 'cells',
    badge: 'System 3 · Grid Automata',
    title: 'Living Cells (Cellular Automata)',
    summary:
      'Every square on this grid only checks its 8 touching neighbors to decide whether to be born, stay alive, or rest. Yet from those tiny rules emerge traveling "gliders," beating pulses, and self-replicating colonies.',
    glossary: [
      {
        term: 'Cellular Automaton',
        definition:
          'A grid of tiny cells that all update together in steps using simple neighbor-counting rules.',
      },
      {
        term: 'Birth Rule',
        definition:
          'How many living neighbors an empty square needs to spring to life on the next tick (classic Life uses exactly 3).',
      },
      {
        term: 'Survival Range',
        definition:
          'Too few neighbors and a cell fades from loneliness; too many and it fades from overcrowding. Just right (2–3) keeps it alive!',
      },
    ],
    tryThis: [
      'Click "Glider Fleet" or paint your own shapes on the grid with your mouse or finger.',
      'Try setting Birth Neighbors to 2 for explosive crystal-like growth, then reset back to 3 / 2–3 for balanced living patterns.',
    ],
    realWorld:
      'Mathematicians, biologists, and physicists use cellular automata to model how snowflakes grow six-sided crystals, how leopard spots form on skin, how forest fires spread, and how tiny logic gates compute.',
  },
  links: {
    id: 'links',
    badge: 'Visualizer · Local Rules',
    title: 'Neighbor Connection Lines',
    summary:
      'Emergence can feel like magic until you see the invisible threads! These glowing lines reveal the exact local neighbors each agent is sensing right now.',
    glossary: [
      {
        term: 'Local Neighborhood',
        definition:
          'Each agent only sees a short distance around itself—it has no map of the whole world, yet information ripples across the entire network through these links.',
      },
    ],
    tryThis: [
      'Watch how a turn or brake-tap travels link by link like a game of telephone across the screen.',
    ],
    realWorld:
      'Your own brain works this way: billions of neurons only talk to their direct neighbors across synapses, yet together they create thoughts, memories, and music!',
  },
};
