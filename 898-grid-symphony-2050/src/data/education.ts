import { ConceptEntry, ToolSpec, TutorialStep } from '../types';

export const TOOL_SPECS: Record<string, ToolSpec> = {
  ac: {
    id: 'ac',
    name: 'AC Transmission Line',
    shortName: 'AC Line',
    costM: 2,
    hotkey: '1',
    color: '#22d3ee',
    summary: 'Connects power plants, batteries, and cities across open land.',
  },
  hvdc: {
    id: 'hvdc',
    name: 'HVDC Interconnector',
    shortName: 'HVDC',
    costM: 6,
    hotkey: '2',
    color: '#e879f9',
    summary: 'Long-distance super-line that crosses rivers & mountain passes.',
  },
  solar: {
    id: 'solar',
    name: 'Solar Farm',
    shortName: 'Solar',
    costM: 14,
    hotkey: '3',
    color: '#fbbf24',
    summary: 'Ultra-cheap daytime power. Strongest in Sunbelt South & Summer.',
    outputMW: 55,
  },
  wind: {
    id: 'wind',
    name: 'Wind Turbine',
    shortName: 'Wind',
    costM: 18,
    hotkey: '4',
    color: '#38bdf8',
    summary: 'Cheap clean breeze power. Strongest on Windy Coast & Autumn/Winter.',
    outputMW: 60,
  },
  nuclear: {
    id: 'nuclear',
    name: 'Clean Firm Baseload',
    shortName: 'Nuclear',
    costM: 42,
    hotkey: '5',
    color: '#34d399',
    summary: 'Nuclear/Geothermal: 100% steady 24/7 zero-carbon power in all weather.',
    outputMW: 85,
  },
  battery: {
    id: 'battery',
    name: 'Multi-Day Storage',
    shortName: 'Battery',
    costM: 22,
    hotkey: '6',
    color: '#a78bfa',
    summary: 'Saves extra clean energy & discharges automatically when sun/wind dip.',
    outputMW: 45,
    capacityMWh: 240,
  },
  demolish: {
    id: 'demolish',
    name: 'Remove / Refund',
    shortName: 'Remove',
    costM: 0,
    hotkey: '7',
    color: '#fb7185',
    summary: 'Clears a wire or plant and refunds 80% of its cost.',
  },
};

export const CONCEPTS: Record<string, ConceptEntry> = {
  grid_basics: {
    id: 'grid_basics',
    title: 'The Continental Power Grid',
    badge: 'GRID BASICS',
    color: '#22d3ee',
    simpleDef:
      'A power grid is a network of wires connecting electricity makers (power plants) to electricity users (cities and homes).',
    analogy:
      'Think of AC Transmission Lines like roads for electricity—every city needs a connected road to stay lit!',
    whyItMatters:
      'Your mission: keep Lights On at 100%, drop Carbon near zero, and keep monthly family electric bills low.',
  },
  solar_renewables: {
    id: 'solar_renewables',
    title: 'Solar & Variable Renewables',
    badge: 'RENEWABLES',
    color: '#fbbf24',
    simpleDef:
      'Solar panels turn sunlight directly into ultra-cheap, zero-carbon electricity—but they make less power when clouds pass or winter days get short.',
    analogy:
      'Solar is like a free all-you-can-eat lunch buffet that only stays open while the sun is shining.',
    whyItMatters:
      'Cheap solar lowers electric bills fast, but needs batteries or other clean sources to cover evening and cloudy hours.',
  },
  battery_storage: {
    id: 'battery_storage',
    title: 'Battery & Multi-Day Storage',
    badge: 'STORAGE',
    color: '#a78bfa',
    simpleDef:
      'Grid batteries automatically soak up extra clean electricity during sunny or windy hours and release it back whenever renewable power dips.',
    analogy:
      'Like a giant rechargeable power bank for an entire city—it stops "Curtailment" (wasting extra clean energy when wires are full).',
    whyItMatters:
      'Without storage, cities have to fire up dirty fossil backup plants the moment clouds roll in!',
  },
  wind_hvdc: {
    id: 'wind_hvdc',
    title: 'Wind Power & Cross-Border HVDC',
    badge: 'SUPERGRID',
    color: '#e879f9',
    simpleDef:
      'HVDC (High-Voltage Direct Current) lines are super-highways that move huge amounts of power across rivers, mountain passes, and distant regions with almost no energy loss.',
    analogy:
      'When the South is cloudy, the Windy Coast might be blowing strong! HVDC lets regions share clean energy like neighbors lending a cup of sugar.',
    whyItMatters:
      'Sharing wind and sun across weather zones smooths out dips and saves billions compared to building every region alone.',
  },
  clean_baseload: {
    id: 'clean_baseload',
    title: 'Clean Firm Baseload (Nuclear & Geothermal)',
    badge: 'FIRM POWER',
    color: '#34d399',
    simpleDef:
      'Baseload power plants run steadily 24 hours a day, 365 days a year—rain, snow, or calm nights—with zero carbon emissions.',
    analogy:
      'If solar and wind are the soaring violins in a symphony, Nuclear & Geothermal are the steady drumbeat that keeps the whole orchestra in rhythm.',
    whyItMatters:
      'Firm power costs more up front, so use it smartly alongside cheap solar, wind, and batteries to keep bills low AND lights on 100% of the time!',
  },
  seasonal_symphony: {
    id: 'seasonal_symphony',
    title: 'The Four-Season Grid Symphony',
    badge: '2050 CHALLENGE',
    color: '#38bdf8',
    simpleDef:
      'Across a full year, weather and energy needs flip: Summer brings sunny skies + AC demand, while Winter brings short dark days + heavy heating demand.',
    analogy:
      'Orchestrating a continent means blending every clean tool—Solar + Wind + Batteries + Firm Baseload + HVDC—working together as one team.',
    whyItMatters:
      'Watch the Weather Forecast bar and tune your Storage Reserve & HVDC Sharing to achieve a 100% clean, affordable 2050 grid!',
  },
};

export const STAGE1_TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: 'connect_solar',
    title: 'Step 1 of 3: Wire Solar to Solara City',
    instruction:
      'AC Line is selected. Click or drag along the glowing cyan path between the Solar Farm and Solara City!',
    touchInstruction:
      'AC Line is selected. Tap or drag along the glowing cyan path between the Solar Farm and Solara City!',
    highlightTool: 'ac',
    highlightCells: [
      [4, 6],
      [5, 6],
      [6, 6],
    ],
  },
  {
    id: 'add_battery',
    title: 'Step 2 of 3: Add Battery Backup',
    instruction:
      'Great! Now select Battery (6) and place one on the highlighted glowing tile next to the wire to store extra sun for cloudy hours.',
    touchInstruction:
      'Great! Now tap Battery in the bottom bar and tap the highlighted glowing tile next to the wire to store extra sun.',
    highlightTool: 'battery',
    highlightCells: [[5, 5]],
  },
  {
    id: 'run_sim',
    title: 'Step 3 of 3: Launch the Season!',
    instruction:
      'Your clean circuit is live! Click "Run Season" (or press Space) to watch your grid power Solara City through Spring.',
    touchInstruction:
      'Your clean circuit is live! Tap "Run Season" to watch your grid power Solara City through Spring.',
    highlightRunButton: true,
  },
];
