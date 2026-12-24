import { EduPopup } from './types';

export const TUTORIAL_STEPS: EduPopup[] = [
  {
    id: 'tut_1',
    tag: 'Tutorial 1 / 4',
    title: 'Welcome to the Archipelago!',
    body: 'Player 1 (Teal Fleet) and Player 2 (Coral Fleet) share one coastal bay for 10 seasons. Every fish caught earns coins — but if both fleets race to take too many, the whole fishery can collapse!',
    vocab:
      'Shared Resource (The Commons): A natural resource like a fishery, forest, or clean lake that a community uses together.',
    isTutorial: true,
    stepIndex: 0,
    totalSteps: 4,
  },
  {
    id: 'tut_2',
    tag: 'Tutorial 2 / 4',
    title: 'The Fish-Stock Renewal Curve',
    body: 'Fish populations reproduce naturally between seasons! Notice the bell-shaped curve: fish regrow fastest when the bay is around half full. If fish stock drops too low, the water turns murky and recovery slows down.',
    vocab:
      'Maximum Sustainable Yield (MSY): The sweet-spot harvest that lets nature replace every fish you catch, season after season.',
    isTutorial: true,
    stepIndex: 1,
    totalSteps: 4,
  },
  {
    id: 'tut_3',
    tag: 'Tutorial 3 / 4',
    title: 'The Commons Treaty Table',
    body: 'Before each season, both fleets meet at the Treaty Table to vote on a Seasonal Catch Quota. If you both agree, the rule takes effect! If you disagree, the bay defaults to Open Access (no limits).',
    vocab:
      'Cooperative Governance: Local rules agreed upon by the people who depend on a resource, rather than an unmanaged free-for-all.',
    isTutorial: true,
    stepIndex: 2,
    totalSteps: 4,
  },
  {
    id: 'tut_4',
    tag: 'Tutorial 4 / 4',
    title: 'Sailing & Catching Fish',
    body: 'During the 20-second Fishing Season, steer your boats into shimmering fish schools! P1 uses WASD + Space; P2 uses Arrow Keys + Enter. You can also tap or click anywhere on the water to steer!',
    vocab:
      'Goal: Reach Season 10 with a healthy, thriving bay to unlock the Endless Jubilee Coastal Festival!',
    isTutorial: true,
    stepIndex: 3,
    totalSteps: 4,
  },
];

export const SYSTEM_POPUPS: Record<string, EduPopup> = {
  monitoring: {
    id: 'monitoring',
    tag: 'New Governance Tool — Season 2',
    title: 'Community Monitoring Unlocked!',
    body: 'Agreements only work when everyone knows the rules are being followed! Turning ON Community Monitoring places patrol buoys around the bay for 15 coins per fleet. Anyone caught overfishing faces graduated consequences.',
    vocab:
      'Transparent Monitoring: Community members checking catches openly so cooperative players can trust that nobody is cheating.',
  },
  sanctuary: {
    id: 'sanctuary',
    tag: 'New Ecological Tool — Season 3',
    title: 'Marine Sanctuaries Unlocked!',
    body: 'You can now cooperatively invest 35 coins to build Marine Sanctuary & Hatchery zones! Protected buoys create safe breeding habitats that raise the bay’s Carrying Capacity and speed up fish renewal.',
    vocab:
      'Ecological Recovery Zone: A protected "no-take" area where marine life grows safely and spills over into nearby fishing waters.',
  },
  sanction: {
    id: 'sanction',
    tag: 'Accountability Rule',
    title: 'Graduated Accountability Triggered!',
    body: 'A fleet broke the agreed seasonal quota while Community Monitoring was active! Instead of harsh instant bans, fair communities use graduated sanctions: 1st offense = Warning, 2nd = Coin Fine, 3rd+ = Restricted Nets next season.',
    vocab:
      'Graduated Sanctions: Fair, step-by-step penalties that start gentle for honest mistakes and grow firmer for repeated rule-breaking.',
  },
  murky: {
    id: 'murky',
    tag: 'Ecological Warning',
    title: 'Murky Waters — Low Fish Stock!',
    body: 'Look at the bay! When fish stock drops low, coastal ecosystems lose balance and the water turns murky. Consider voting for a Conservation Quota or funding a Marine Sanctuary so the population can bounce back.',
    vocab:
      'Carrying Capacity (K): The maximum number of fish an ecosystem can healthy support without running out of food or habitat.',
  },
  jubilee: {
    id: 'jubilee',
    tag: 'Victory — Endless Jubilee!',
    title: 'Grand Coastal Festival Unlocked!',
    body: 'Congratulations, Commons Stewards! You guided the archipelago through all 10 seasons without collapsing the bay. Festive lanterns now light the harbor, and bonus Jubilee Parade Boats will sail through every season for extra festival points!',
    vocab:
      'Sustainable Commons: Real-world fishing villages and forestry guilds have sustained shared resources for centuries using these exact cooperative principles.',
  },
  glossary: {
    id: 'glossary',
    tag: 'Steward’s Field Guide',
    title: 'Key Economics & Ecology Terms',
    body: '• Carrying Capacity (K): Max fish the bay can hold.\n• MSY (Maximum Sustainable Yield): Highest harvest nature can replace each season.\n• Open Access: No rules—often causes Tragedy of the Commons.\n• Graduated Sanctions: Warning → Fine → Restricted Nets.\n• Marine Sanctuary: Protected hatchery zone boosting regrowth.',
    vocab:
      'Controls — P1 Teal: WASD + Space | P2 Coral: Arrows + Enter | Mouse/Touch: Tap water to steer active fleet & tap Cast Net!',
  },
};
