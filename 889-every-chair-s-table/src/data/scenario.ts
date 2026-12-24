import type {
  CompactPolicy,
  ExplanationTopic,
  GlossaryEntry,
  StakeholderConfig,
  StakeholderId,
} from '../types';

export const BASE_WATER_POOL = 100;
export const CIVIC_BUDGET_MAX = 100;
export const DIGNITY_GOAL_PCT = 75;
export const TRUST_GOAL_PCT = 75;

export const STAKEHOLDER_ORDER: StakeholderId[] = ['farmer', 'steward', 'neighbor'];

export const STAKEHOLDERS: Record<StakeholderId, StakeholderConfig> = {
  farmer: {
    id: 'farmer',
    name: 'Elena Morales',
    role: 'Lead Farmer',
    shortRole: 'Farmer',
    color: '#e68a3e',
    colorHex: 0xe68a3e,
    portraitUrl: 'assets/sprites/portrait_farmer.png',
    portraitKey: 'portrait_farmer',
    quote:
      'If our orchard roots dry out this month, three family farms lose their harvest—and the town loses its local food.',
    minWaterNeed: 40,
    collapseThreshold: 30,
    livelihoodLabel: 'Crop & Family Livelihood',
    fearSummary: 'Losing a whole year of crops and farm jobs during the dry heat.',
    careSummary: 'Feeding local families while keeping the soil alive for next season.',
    tableAngleRad: -Math.PI * 0.78,
    decisions: [
      {
        id: 'farmer_irrigation',
        prompt: 'Step 1 — Morning Water Limits: Your canals are half-empty. How do you water today?',
        choices: [
          {
            id: 'drip_triage',
            title: 'Dawn Drip Triage',
            description:
              'Water roots before sunrise so less water evaporates in the midday sun.',
            impactLabel: '+15 Empathy • Reveals water-saving timing',
            empathyBonus: 15,
            trustBonus: 6,
            feedback:
              'Smart! Dawn drip irrigation saves water from evaporating—a key piece for a valley-wide schedule.',
          },
          {
            id: 'midday_flood',
            title: 'Full Midday Flood',
            description:
              'Open the main gates at noon to soak every field quickly, even though heat steals water.',
            impactLabel: '+10 Empathy • Shows why urgent fear causes waste',
            empathyBonus: 10,
            trustBonus: 2,
            feedback:
              'When people feel panicked about losing crops, rushing feels safer—even when evaporation wastes precious water.',
          },
        ],
      },
      {
        id: 'farmer_neighbors',
        prompt:
          'Step 2 — Neighborly Cooperation: A sudden heatwave hits your seedlings. What do you ask?',
        choices: [
          {
            id: 'share_forecast',
            title: 'Share Crop Schedule & Ask for Help',
            description:
              'Show neighbors your exact peak week and promise to release river flow right after.',
            impactLabel: '+15 Empathy • +8 Trust • Unlocks Rotating Schedule',
            empathyBonus: 15,
            trustBonus: 8,
            feedback:
              'Transparency builds trust! Neighbors see you only need peak water for two critical weeks.',
          },
          {
            id: 'quiet_pump',
            title: 'Pump Extra Quietly',
            description:
              'Draw extra water before anyone notices to protect your family first.',
            impactLabel: '+10 Empathy • Shows how secrecy hurts community trust',
            empathyBonus: 10,
            trustBonus: 0,
            feedback:
              'You felt the pressure every farmer faces—but secret pumping leaves downstream wells dry and breaks trust.',
          },
        ],
      },
    ],
    unlockedPolicyId: 'rotating_schedule',
    insightTitle: 'Insight Unlocked: Rotating Irrigation Schedule',
    insightSummary:
      'Watering crops at dawn in staggered shifts cuts evaporation and stretches the valley water supply by +12 Water Units!',
    signedQuote:
      'Our crops are saved, and knowing our neighbors have our back makes every harvest stronger.',
  },
  steward: {
    id: 'steward',
    name: 'Marcus Okafor',
    role: 'River Steward',
    shortRole: 'Steward',
    color: '#4ea882',
    colorHex: 0x4ea882,
    portraitUrl: 'assets/sprites/portrait_steward.png',
    portraitKey: 'portrait_steward',
    quote:
      'The Willow Marsh is not just scenery—it shelters spawning fish and acts like a natural sponge that cleans our drinking water.',
    minWaterNeed: 35,
    collapseThreshold: 26,
    livelihoodLabel: 'Marsh & Fish Ecosystem',
    fearSummary: 'Warm shallow pools collapsing the trout run and drying up natural reeds.',
    careSummary: 'Keeping the river alive so wildlife and clean groundwater survive together.',
    tableAngleRad: -Math.PI * 0.22,
    decisions: [
      {
        id: 'steward_pools',
        prompt: 'Step 1 — Shrinking River: River levels drop fast. Where do you focus your crew?',
        choices: [
          {
            id: 'spawning_pools',
            title: 'Shield Deep Spawning Pools',
            description:
              'Shade the deepest bends so young fish survive until cool autumn rains return.',
            impactLabel: '+15 Empathy • Protects ecological tipping point',
            empathyBonus: 15,
            trustBonus: 6,
            feedback:
              'Protecting the deepest pools keeps the ecosystem alive even during a tough drought year.',
          },
          {
            id: 'spread_thin',
            title: 'Spread Water Across Every Channel',
            description:
              'Try to keep every side creek wet, even if each channel becomes very shallow.',
            impactLabel: '+10 Empathy • Shows how ecosystems have minimum thresholds',
            empathyBonus: 10,
            trustBonus: 3,
            feedback:
              'Too shallow means the water warms up too fast. Ecosystems need a minimum steady depth to stay healthy.',
          },
        ],
      },
      {
        id: 'steward_reeds',
        prompt:
          'Step 2 — Connecting Nature & People: Farmers worry marsh water is "wasted." How do you respond?',
        choices: [
          {
            id: 'filter_reeds',
            title: 'Build a Marsh Recharge Basin',
            description:
              'Restore natural reed beds that catch runoff, filter silt, and refill village wells.',
            impactLabel: '+15 Empathy • +8 Trust • Unlocks Recharge Basin',
            empathyBonus: 15,
            trustBonus: 8,
            feedback:
              'Everyone wins! Healthy wetlands slowly release clean, cool water back into downstream wells.',
          },
          {
            id: 'fence_marsh',
            title: 'Close Off the Marsh Reserve',
            description:
              'Post strict keep-out signs and demand fixed water without explaining the science.',
            impactLabel: '+10 Empathy • Shows why isolation creates conflict',
            empathyBonus: 10,
            trustBonus: 1,
            feedback:
              'Protecting nature matters—and sharing how wetlands help people turns rivals into allies.',
          },
        ],
      },
    ],
    unlockedPolicyId: 'marsh_recharge',
    insightTitle: 'Insight Unlocked: Marshland Recharge Basin',
    insightSummary:
      'Restoring natural wetland sponges captures runoff and returns +10 clean Water Units to the valley!',
    signedQuote:
      'The trout pools are cool, the reeds are thriving, and the whole valley now sees the river as a shared home.',
  },
  neighbor: {
    id: 'neighbor',
    name: 'Priya Deshmukh',
    role: 'Downstream Neighbor',
    shortRole: 'Village',
    color: '#5b9bd5',
    colorHex: 0x5b9bd5,
    portraitUrl: 'assets/sprites/portrait_neighbor.png',
    portraitKey: 'portrait_neighbor',
    quote:
      'Families downstream need clean taps for cooking and school—yet if the farms fail, our whole valley hurts together.',
    minWaterNeed: 35,
    collapseThreshold: 26,
    livelihoodLabel: 'Household Wells & Trust',
    fearSummary: 'Village wells running dry for elders, schools, and young families.',
    careSummary: 'Protecting every home while building fair agreements neighbors can count on.',
    tableAngleRad: Math.PI * 0.5,
    decisions: [
      {
        id: 'neighbor_wells',
        prompt: 'Step 1 — Village Well Pressure: Town storage tanks are low. What rule do you propose?',
        choices: [
          {
            id: 'tiered_conservation',
            title: 'Protect Drinking First, Pause Lawns',
            description:
              'Guarantee full drinking & cooking water for every home while pausing lawn sprinklers.',
            impactLabel: '+15 Empathy • Protects basic human dignity',
            empathyBonus: 15,
            trustBonus: 7,
            feedback:
              'Fair and practical! Everyone keeps what they need for health, and the village saves surplus water.',
          },
          {
            id: 'strict_shutoff',
            title: 'Cut Every Tap by Half',
            description:
              'Apply the exact same cut to every building, including the school and clinic.',
            impactLabel: '+10 Empathy • Shows equal cuts are not always fair',
            empathyBonus: 10,
            trustBonus: 2,
            feedback:
              'Equal cuts sound simple, but clinics and families with elders need a safe minimum baseline.',
          },
        ],
      },
      {
        id: 'neighbor_surplus',
        prompt:
          'Step 2 — Surplus Sharing Offer: Your village saved extra tank water. Elena’s crops need emergency water today.',
        choices: [
          {
            id: 'surplus_compact',
            title: 'Share Surplus for Future Cooperation',
            description:
              'Lend saved village water now in exchange for guaranteed off-peak river flow & a shared drought fund.',
            impactLabel: '+15 Empathy • +10 Trust • Unlocks Surplus Compact',
            empathyBonus: 15,
            trustBonus: 10,
            feedback:
              'That is Win-Win diplomacy! Helping a neighbor in crisis creates lasting security for the whole valley.',
          },
          {
            id: 'hold_surplus',
            title: 'Lock Tanks for Village Only',
            description:
              'Keep every extra drop inside town limits just in case the drought lasts longer.',
            impactLabel: '+10 Empathy • Shows how fear blocks cooperation',
            empathyBonus: 10,
            trustBonus: 1,
            feedback:
              'Protecting your village is understandable—yet when neighbors help each other, everyone’s safety net grows.',
          },
        ],
      },
    ],
    unlockedPolicyId: 'surplus_compact',
    insightTitle: 'Insight Unlocked: Surplus-Sharing Compact',
    insightSummary:
      'Neighbors share surplus stored water during peak farm weeks in exchange for future cooperation (+10 WU & +12 Trust)!',
    signedQuote:
      'Every family tap is safe, and our children just watched neighbors solve a hard problem with kindness.',
  },
};

export const COMPACT_POLICIES: CompactPolicy[] = [
  {
    id: 'rotating_schedule',
    title: 'Rotating Irrigation Schedule',
    sourceChair: 'farmer',
    civicCost: 30,
    waterBonus: 12,
    trustBonus: 4,
    dignityBonus: { farmer: 6 },
    plainSummary: 'Farms water at dawn in timed shifts so heat does not steal water.',
    realWorldNote: 'Real irrigation districts use timed schedules to save 15–25% of water.',
  },
  {
    id: 'marsh_recharge',
    title: 'Marshland Recharge Basin',
    sourceChair: 'steward',
    civicCost: 30,
    waterBonus: 10,
    trustBonus: 5,
    dignityBonus: { steward: 7, neighbor: 4 },
    plainSummary: 'Restored reeds filter runoff and refill underground wells naturally.',
    realWorldNote: 'Cities around the world use wetlands as living water filters and flood buffers.',
  },
  {
    id: 'surplus_compact',
    title: 'Surplus-Sharing Compact',
    sourceChair: 'neighbor',
    civicCost: 35,
    waterBonus: 10,
    trustBonus: 12,
    dignityBonus: { farmer: 5, neighbor: 6 },
    plainSummary: 'Neighbors lend surplus water in emergencies for future shared support.',
    realWorldNote: 'Mutual-aid water compacts help rural communities survive droughts together.',
  },
  {
    id: 'open_water_ledger',
    title: 'Open Valley Water Ledger',
    sourceChair: 'table',
    civicCost: 25,
    waterBonus: 6,
    trustBonus: 10,
    dignityBonus: { farmer: 3, steward: 3, neighbor: 3 },
    plainSummary: 'Public river gauges let everyone see real water levels—no guessing or secrecy.',
    realWorldNote: 'Transparent community data reduces rumors and builds lasting public trust.',
  },
];

export const EXPLANATIONS: Record<string, ExplanationTopic> = {
  perspective_shift: {
    id: 'perspective_shift',
    badge: 'New Concept • Empathy Tool',
    title: 'Perspective-Shifting',
    body: 'Perspective-shifting means stepping into someone else’s chair before judging their choices. When water is scarce, farmers, wildlife stewards, and families all feel real fear and care deeply about what they protect.',
    realWorldExample:
      'In real town-hall meetings, mediators ask groups to summarize each other’s needs before voting on a plan.',
  },
  resource_constraints: {
    id: 'resource_constraints',
    badge: 'New System • Resource Ledger',
    title: 'Resource Constraints & Trade-Offs',
    body: 'A Resource Ledger tracks what is limited (like Water Units) and what is at stake. Every choice has a trade-off—solving one problem quickly can accidentally create pressure somewhere else.',
    realWorldExample:
      'Families and city councils use ledgers and budgets to balance needs when there is not enough of a resource for everything at once.',
  },
  zero_sum_vs_win_win: {
    id: 'zero_sum_vs_win_win',
    badge: 'New Concept • Diplomacy',
    title: 'Zero-Sum vs. Win-Win Design',
    body: 'Right now Suncrest Valley has 100 Water Units, but the three chairs need 110 Water Units combined! In a Zero-Sum split, one person can only gain if someone else loses. In a Win-Win Design, we change the system using smart cooperation so everyone’s dignity is protected.',
    realWorldExample:
      'Instead of fighting over one small pie, communities use conservation schedules, wetland storage, and surplus sharing to make the pie go further.',
  },
  cooperative_compact: {
    id: 'cooperative_compact',
    badge: 'New Tool • Cooperative Compact',
    title: 'Building a Cooperative Compact',
    body: 'A Cooperative Compact is a written promise between neighbors. Each policy uses Civic Effort (time, teamwork, and planning) to unlock extra effective water and raise Community Trust.',
    realWorldExample:
      'River basin compacts are real agreements signed by towns, farms, and conservation groups to share rivers fairly during droughts.',
  },
};

export const GLOSSARY: GlossaryEntry[] = [
  {
    term: 'Stakeholder',
    definition:
      'Any person or group affected by a decision—such as farmers, wildlife protectors, and downstream families.',
  },
  {
    term: 'Perspective-Shifting',
    definition:
      'Stepping into another person’s shoes to understand their fears, responsibilities, and limits before designing a solution.',
  },
  {
    term: 'Water Allocation',
    definition:
      'Deciding how many Water Units (WU) go to each group from a shared river or reservoir.',
  },
  {
    term: 'Resource Ledger',
    definition:
      'A clear scorecard showing available supplies, minimum needs, and how healthy each part of the community is.',
  },
  {
    term: 'Zero-Sum',
    definition:
      'A situation where every gain for one side equals a loss for another—like splitting a fixed pie with nothing added.',
  },
  {
    term: 'Win-Win Institutional Design',
    definition:
      'Changing the rules, timing, or shared tools (like dawn watering or wetland basins) so every side meets its needs with dignity.',
  },
  {
    term: 'Dignity Threshold',
    definition:
      'The minimum level of health and security (75% here) needed so no family, farm, or ecosystem collapses.',
  },
  {
    term: 'Cooperative Compact',
    definition:
      'A shared community agreement where neighbors help each other today in exchange for fair support in the future.',
  },
];

export const TUTORIAL_STEPS = [
  {
    step: 0,
    tag: 'Interactive Tutorial • 1 of 4',
    text: 'Welcome to Suncrest Valley! A summer drought left only 100 Water Units for three groups who need 110 combined. Your role: step into every chair to find a Win-Win plan.',
    cta: 'Next: Meet the Chairs',
  },
  {
    step: 1,
    tag: 'Interactive Tutorial • 2 of 4',
    text: 'Look at the glowing golden Diplomacy Table. Three chairs sit around the valley map: Lead Farmer, River Steward, and Downstream Neighbor. Tap Chair 1 (Elena, Lead Farmer) or press "Step Into Chair 1" below!',
    cta: 'Step Into Chair 1',
  },
  {
    step: 2,
    tag: 'Interactive Tutorial • 3 of 4',
    text: 'Inside each chair, read the Resource Ledger to see their minimum Water Units and what is at stake. Make both decisions to uncover a Win-Win insight!',
    cta: 'Got It',
  },
  {
    step: 3,
    tag: 'Interactive Tutorial • 4 of 4',
    text: 'Once you experience all 3 chairs, the center Treaty Table unlocks! Combine your insights and balance the Water Allocation sliders so every stakeholder reaches 75%+ Dignity.',
    cta: 'Begin Exploring',
  },
];
