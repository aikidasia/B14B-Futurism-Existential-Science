import { AlgorithmId, ConceptEntry, ScenarioSpec, TutorialStep } from '../types';

export const SCENARIOS: ScenarioSpec[] = [
  {
    id: 'community-park',
    title: 'Community Park Fund',
    townName: 'Maplewood',
    budgetOrContext: '$250,000 Park Grant',
    summary:
      '100 Maplewood residents are voting on how to upgrade Oakridge Park. Notice how one loud minority favorite competes against three friendly park plans!',
    defaultSpoilerSplit: 78,
    defaultPolarization: 72,
    candidates: [
      {
        id: 'A',
        shortName: 'Skatepark',
        name: 'Skatepark Only',
        tagline: 'Concrete bowls & ramps covering the whole park',
        roleLabel: 'Passionate Minority',
        archetype: 'divisive',
        color: '#EC766B',
        softColor: '#FDECEB',
        darkColor: '#8B2922',
        icon: '🛹',
      },
      {
        id: 'B',
        shortName: 'Community Green',
        name: 'Multi-Use Community Green',
        tagline: 'Shaded paths, picnic lawn, small play & skate corner',
        roleLabel: 'Broad Consensus',
        archetype: 'consensus',
        color: '#43BC93',
        softColor: '#E5F7F0',
        darkColor: '#145D45',
        icon: '🌳',
      },
      {
        id: 'C',
        shortName: 'Botanical Garden',
        name: 'Quiet Botanical Garden',
        tagline: 'Peaceful native wildflowers & reading benches',
        roleLabel: 'Quiet Favorite',
        archetype: 'niche',
        color: '#917BE5',
        softColor: '#F0ECFD',
        darkColor: '#432E88',
        icon: '🌷',
      },
      {
        id: 'D',
        shortName: 'Dog & Splash',
        name: 'Dog Park & Splash Pad',
        tagline: 'Fenced dog run plus summer water splash pad',
        roleLabel: 'Friendly Split',
        archetype: 'spoiler',
        color: '#4FA3E3',
        softColor: '#E7F4FD',
        darkColor: '#184F7B',
        icon: '🐾',
      },
    ],
  },
  {
    id: 'school-schedule',
    title: 'School Schedule Reform',
    townName: 'Riverview District',
    budgetOrContext: 'K–12 Bell Schedule',
    summary:
      '100 students, parents, and teachers are choosing next year’s school schedule. Can the voting rule find a plan most families can live with?',
    defaultSpoilerSplit: 74,
    defaultPolarization: 68,
    candidates: [
      {
        id: 'A',
        shortName: '7:00 AM Start',
        name: '7:00 AM Ultra-Early Start',
        tagline: 'Finish school by 1:30 PM for early sports & jobs',
        roleLabel: 'Passionate Minority',
        archetype: 'divisive',
        color: '#EC766B',
        softColor: '#FDECEB',
        darkColor: '#8B2922',
        icon: '⏰',
      },
      {
        id: 'B',
        shortName: '8:30 AM Balanced',
        name: '8:30 AM Balanced Start',
        tagline: 'Healthier sleep + standard after-school clubs',
        roleLabel: 'Broad Consensus',
        archetype: 'consensus',
        color: '#43BC93',
        softColor: '#E5F7F0',
        darkColor: '#145D45',
        icon: '☀️',
      },
      {
        id: 'C',
        shortName: '4-Day Week',
        name: '4-Day Extended Week',
        tagline: 'Longer Mon–Thu days with Fridays off for projects',
        roleLabel: 'Niche Favorite',
        archetype: 'niche',
        color: '#917BE5',
        softColor: '#F0ECFD',
        darkColor: '#432E88',
        icon: '📅',
      },
      {
        id: 'D',
        shortName: 'Flex Block',
        name: 'Flexible Advisory Block',
        tagline: '8:15 AM start with rotating study & art periods',
        roleLabel: 'Friendly Split',
        archetype: 'spoiler',
        color: '#4FA3E3',
        softColor: '#E7F4FD',
        darkColor: '#184F7B',
        icon: '🎨',
      },
    ],
  },
  {
    id: 'transit-budget',
    title: 'Neighborhood Transit',
    townName: 'Cedar Hills',
    budgetOrContext: '$1.2M Street Upgrade',
    summary:
      '100 neighbors are deciding how to improve Main Avenue. Watch how splitting support across three green options changes the winner!',
    defaultSpoilerSplit: 80,
    defaultPolarization: 75,
    candidates: [
      {
        id: 'A',
        shortName: 'Extra Car Lane',
        name: 'Widen Highway Lane',
        tagline: 'Remove sidewalks & trees to add a fast car lane',
        roleLabel: 'Passionate Minority',
        archetype: 'divisive',
        color: '#EC766B',
        softColor: '#FDECEB',
        darkColor: '#8B2922',
        icon: '🚗',
      },
      {
        id: 'B',
        shortName: 'Bike & Bus',
        name: 'Protected Bike & Bus Lanes',
        tagline: 'Safe bikeways, faster buses, and calmer traffic',
        roleLabel: 'Broad Consensus',
        archetype: 'consensus',
        color: '#43BC93',
        softColor: '#E5F7F0',
        darkColor: '#145D45',
        icon: '🚌',
      },
      {
        id: 'C',
        shortName: 'Mini-Shuttle',
        name: 'Free Electric Micro-Shuttle',
        tagline: 'Looping neighborhood van every 10 minutes',
        roleLabel: 'Niche Favorite',
        archetype: 'niche',
        color: '#917BE5',
        softColor: '#F0ECFD',
        darkColor: '#432E88',
        icon: '⚡',
      },
      {
        id: 'D',
        shortName: 'Safe Crosswalks',
        name: 'Pedestrian Plazas & Crosswalks',
        tagline: 'Wide sidewalks, raised crosswalks, and trees',
        roleLabel: 'Friendly Split',
        archetype: 'spoiler',
        color: '#4FA3E3',
        softColor: '#E7F4FD',
        darkColor: '#184F7B',
        icon: '🚶',
      },
    ],
  },
];

export const ALGORITHM_META: Record<
  AlgorithmId,
  {
    id: AlgorithmId;
    shortName: string;
    name: string;
    subtitle: string;
    conceptId: string;
  }
> = {
  fptp: {
    id: 'fptp',
    shortName: 'Pick One',
    name: 'First-Past-The-Post',
    subtitle: 'Each voter picks 1 favorite. Highest pile wins.',
    conceptId: 'fptp-spoiler',
  },
  rcv: {
    id: 'rcv',
    shortName: 'Ranked-Choice',
    name: 'Ranked-Choice Voting',
    subtitle: 'Eliminate lowest & transfer ballots to 2nd choices.',
    conceptId: 'rcv-runoff',
  },
  approval: {
    id: 'approval',
    shortName: 'Approval',
    name: 'Approval Voting',
    subtitle: 'Voters check every option they would be happy with.',
    conceptId: 'approval-voting',
  },
  assembly: {
    id: 'assembly',
    shortName: 'Assembly',
    name: 'Citizen Assembly',
    subtitle: '15 randomly drawn citizens talk & build consensus.',
    conceptId: 'citizen-assembly',
  },
};

export const CONCEPTS: Record<string, ConceptEntry> = {
  'fptp-spoiler': {
    id: 'fptp-spoiler',
    title: 'First-Past-The-Post & The Spoiler Effect',
    badge: 'Rule #1 • Plurality Math',
    plainDefinition:
      'In "Pick One" voting, whoever gets the most 1st-choice votes wins—even if over 60% of the town dislikes them! When similar ideas share the same group of voters, they split the vote. That is called the Spoiler Effect.',
    realWorldExample:
      'Imagine 3 friends want different flavors of ice cream while 2 friends want broccoli. Because the ice-cream voters split their votes 1–1–1, broccoli wins 2 to 1!',
    takeawayTip:
      'Watch the Balance Scale tilt toward Polarization when a divisive choice wins without a majority.',
  },
  'rcv-runoff': {
    id: 'rcv-runoff',
    title: 'Ranked-Choice Voting (Instant Runoff)',
    badge: 'Rule #2 • Ballot Cascade',
    plainDefinition:
      'Instead of picking just one option, voters rank their choices 1st, 2nd, 3rd, and 4th. If nobody gets over 50%, the lowest option is eliminated and those voters’ ballots flow automatically to their next favorite!',
    realWorldExample:
      'Cities like Minneapolis, Portland, and states like Maine and Alaska use Ranked-Choice Voting so voters never have to worry about "wasting" a vote on their true favorite.',
    takeawayTip:
      'Watch the pastel ribbons flow from eliminated bars into voters’ backup choices until a majority winner emerges!',
  },
  'approval-voting': {
    id: 'approval-voting',
    title: 'Approval Voting',
    badge: 'Rule #3 • Check All You Like',
    plainDefinition:
      'With Approval Voting, you can vote "Yes" for as many options as you like! You do not have to choose between two good ideas. The option approved by the widest share of the community wins.',
    realWorldExample:
      'Used by cities like Fargo and St. Louis—and by scientists choosing award winners—Approval Voting rewards bridge-building plans that most people find acceptable.',
    takeawayTip:
      'Notice how total approvals can add up above 100%, and broad-consensus plans surge past divisive extremes!',
  },
  'citizen-assembly': {
    id: 'citizen-assembly',
    title: 'Citizen Assembly & Sortition',
    badge: 'Rule #4 • Random Mini-Public',
    plainDefinition:
      'Sortition means picking a fair, random sample of everyday citizens—just like a jury! This 15-person "mini-public" listens to neighbors, weighs trade-offs together, and works toward a shared consensus.',
    realWorldExample:
      'Countries like Ireland, France, and cities across Oregon and Canada have used Citizen Assemblies to solve tough climate and neighborhood budget questions with high public trust.',
    takeawayTip:
      'Watch the 15 randomly drawn citizens move into the Deliberation Ring and soften extreme views as they listen to one another.',
  },
  'voter-regret': {
    id: 'voter-regret',
    title: 'Voter Regret vs. Consensus',
    badge: 'Math Metric • Lab Summary',
    plainDefinition:
      'Voter Regret measures how unhappy the whole town feels with the final winner compared to their favorite choice. Lower regret means more neighbors feel heard and represented!',
    realWorldExample:
      'A voting rule with low Voter Regret and high Consensus keeps communities working together instead of splitting into angry teams.',
    takeawayTip:
      'Compare all four rules side-by-side! Notice how the exact same 100 voters get dramatically lower regret simply by changing the ballot math.',
  },
};

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: 0,
    title: 'Step 1 of 4 • Test "Pick One" Voting',
    instruction:
      'Meet Maplewood’s 100 voters! Each dot is a neighbor colored by their #1 park choice. Tap "Run Pick One" to see who wins under First-Past-The-Post.',
    targetHint: 'Tap "Run Pick One" below',
  },
  {
    id: 1,
    title: 'Step 2 of 4 • Try Ranked-Choice Voting',
    instruction:
      'Whoa—Skatepark Only won with just ~34%, leaving most neighbors unhappy! Now select "2. Ranked-Choice" to test the exact same 100 voters with backup choices.',
    targetHint: 'Tap "2. Ranked-Choice"',
  },
  {
    id: 2,
    title: 'Step 3 of 4 • Compare Ballot Math',
    instruction:
      'See how transferring backup choices flipped the winner and lowered Voter Regret? Tap "Compare All 4" in the top bar to inspect the chart!',
    targetHint: 'Tap "Compare All 4"',
  },
  {
    id: 3,
    title: 'Step 4 of 4 • Full Lab Unlocked!',
    instruction:
      'Now test Approval Voting & Citizen Assembly, or drag the Spoiler Split & Polarization sliders to run your own civics experiments!',
    targetHint: 'Explore all 4 rules & scenarios',
  },
];
