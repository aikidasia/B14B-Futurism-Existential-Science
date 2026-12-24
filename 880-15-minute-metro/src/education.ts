import type { ConceptCard, ConceptId, MilestoneDef, ToolId, TutorialStep } from './types';

export const TOOL_CONFIG: Record<
  ToolId,
  { name: string; cost: number; hint: string; emoji: string }
> = {
  tram_station: {
    name: 'Tram Station',
    cost: 55,
    emoji: '🚉',
    hint: 'Tram Station (55 CP): Creates a 15-Minute Walkshed (3-tile radius) & anchors electric trams.',
  },
  tram_track: {
    name: 'Tram Line',
    cost: 25,
    emoji: '🚋',
    hint: 'Tram Line (25 CP): Replaces car roads or empty lots with clean grassy electric rail tracks.',
  },
  mixed_use: {
    name: 'Mixed-Use',
    cost: 45,
    emoji: '🏢',
    hint: 'Mixed-Use Housing (45 CP): Upgrades sprawl houses into leafy apartments + shops. Best near Trams & Parks!',
  },
  bike_lane: {
    name: 'Bike Lane',
    cost: 20,
    emoji: '🚲',
    hint: 'Bike Lane (20 CP): Upgrades car roads into safe green bikeways. Boosts health & clears traffic jams!',
  },
  pocket_park: {
    name: 'Pocket Park',
    cost: 30,
    emoji: '🌳',
    hint: 'Pocket Park (30 CP): Adds shade trees & benches. Cools nearby blocks and boosts livability!',
  },
  demolish: {
    name: 'Clear',
    cost: 5,
    emoji: '🧹',
    hint: 'Clear (5 CP): Clears a tile back to open grass (refunds 50% on player-built structures).',
  },
};

export const DISTRICT_GOALS = {
  maxCarbon: 3.8,
  minLivability: 78,
  minWalkshed: 70,
  minPopulation: 340,
};

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: 0,
    badge: 'Step 1 / 4',
    text: 'Look at our district: wide car roads and spread-out houses push carbon to <strong>11+ tons/person</strong>! Let’s transform it into a leafy 15-minute city.',
    autoAdvanceOnNext: true,
  },
  {
    id: 1,
    badge: 'Step 2 / 4',
    text: 'Tap the <strong>glowing road tile</strong> to build your first <strong>Tram Station</strong>. Stations create a 15-minute walkshed so families can skip car trips.',
    targetTile: { gx: 4, gy: 2 },
    requiredTool: 'tram_station',
  },
  {
    id: 2,
    badge: 'Step 3 / 4',
    text: 'Great! Now tap the <strong>glowing sprawl house</strong> next to the station to upgrade it into <strong>Mixed-Use Housing</strong> with rooftop gardens and cafes.',
    targetTile: { gx: 3, gy: 1 },
    requiredTool: 'mixed_use',
  },
  {
    id: 3,
    badge: 'Step 4 / 4',
    text: 'Finish the block! Place a <strong>Pocket Park</strong> on the glowing tile (or convert a road to a <strong>Bike Lane</strong>) to add cooling shade and boost health.',
    targetTile: { gx: 5, gy: 1 },
    requiredTool: ['pocket_park', 'bike_lane'],
  },
];

export const CONCEPT_CARDS: Record<ConceptId, ConceptCard> = {
  walkshed: {
    id: 'walkshed',
    tag: 'Transit Concept',
    title: '15-Minute Walkshed',
    body: 'A "walkshed" is the area around a transit station or neighborhood hub that you can comfortably reach on foot or by bike in 15 minutes. Toggle the Map Overlay anytime to see your glowing green walksheds!',
    realWorld:
      'Cities like Paris, Barcelona, and Portland use 15-minute neighborhood planning so daily needs—school, groceries, parks, and rail—are close enough that families don’t need a car for every errand.',
  },
  density: {
    id: 'density',
    tag: 'Housing & Climate',
    title: 'Transit-Oriented Density',
    body: 'It sounds surprising, but compact 3-to-4 story mixed-use buildings produce FAR less carbon per person than spread-out suburbs! Shared walls save heating energy, and living near trams cuts driving.',
    realWorld:
      'Ground-floor shops and cafes bring neighbors together on foot, sparking local businesses, street safety, and higher community creativity.',
  },
  shade: {
    id: 'shade',
    tag: 'Urban Ecology',
    title: 'Urban Shade & Pocket Parks',
    body: 'Asphalt roads absorb sunlight and trap heat—called the "Urban Heat Island" effect. Leafy pocket parks and street trees cool nearby blocks, clean the air, and make walking joyful.',
    realWorld:
      'Even a tiny corner park with shade trees and benches can cool a city block by several degrees and boost neighborhood physical and mental health.',
  },
  bikelane: {
    id: 'bikelane',
    tag: 'Active Mobility',
    title: 'Protected Bike Network',
    body: 'Replacing excess car lanes with protected green bikeways makes short trips safe for kids, students, and seniors. One bike lane can move way more people per hour than a car lane—with zero exhaust!',
    realWorld:
      'When cities build connected, separated bike lanes—like in Copenhagen or Utrecht—nearly half of all daily commutes shift to bicycles.',
  },
  gridlock: {
    id: 'gridlock',
    tag: 'Traffic Event',
    title: 'Traffic Gridlock Surge!',
    body: 'Morning rush hour just hit a car-heavy corridor! Idling cars spike carbon emissions and lower air quality. Convert 2 jammed road tiles into Bike Lanes or Tram Lines (or place a Tram Station nearby) to clear the jam fast!',
    realWorld:
      'Widening car roads usually invites more cars ("induced demand"). Real cities break gridlock by giving commuters faster, cleaner alternatives like light rail and bikeways.',
  },
};

export const MILESTONES: MilestoneDef[] = [
  {
    id: 'transit_spine',
    title: 'Electric Transit Spine',
    reward: 110,
    description: 'Build 2+ Tram Stations & 5+ Tram Lines',
  },
  {
    id: 'leafy_blocks',
    title: 'Cool & Active Streets',
    reward: 110,
    description: 'Build 3+ Pocket Parks & 4+ Bike Lanes',
  },
  {
    id: 'compact_community',
    title: 'Thriving Compact District',
    reward: 130,
    description: 'Reach 280+ Population under 6.5t CO₂/person',
  },
];
