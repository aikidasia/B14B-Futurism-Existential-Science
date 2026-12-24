import type { ConceptEntry, CrisisEvent, EraInfo, PillarConfig, ThreatConfig } from './types';

export const ERAS: EraInfo[] = [
  {
    index: 0,
    name: 'Era I: The Awakening',
    startYear: 0,
    endYear: 100,
    theme: 'Building foundations while recognizing slow-moving risks.',
  },
  {
    index: 1,
    name: 'Era II: The Great Transition',
    startYear: 100,
    endYear: 200,
    theme: 'Shifting energy grids and restoring living soils.',
  },
  {
    index: 2,
    name: 'Era III: The Resilience Age',
    startYear: 200,
    endYear: 300,
    theme: 'Scaling bio-dome ecosystems and global health shields.',
  },
  {
    index: 3,
    name: 'Era IV: The Planetary Horizon',
    startYear: 300,
    endYear: 400,
    theme: 'Protecting deep-future generations from rare global shocks.',
  },
  {
    index: 4,
    name: 'Era V: The Golden Century',
    startYear: 400,
    endYear: 500,
    theme: 'Sustaining thriving families and a safe horizon to Year 500.',
  },
];

export const PILLARS: PillarConfig[] = [
  {
    id: 'poverty',
    name: 'Poverty Alleviation',
    category: 'today',
    shortDesc: 'Food, housing & opportunity today. Boosts Public Trust & future budget.',
    spriteKey: 'community_hub',
  },
  {
    id: 'healthcare',
    name: 'Healthcare & Clinics',
    category: 'today',
    shortDesc: 'Protects families, lowers Worker Strain & slows Antibiotic Resistance.',
    spriteKey: 'community_hub',
  },
  {
    id: 'cleanEnergy',
    name: 'Clean Energy Grid',
    category: 'future',
    shortDesc: 'Solar & wind spires that slow and reverse Climate Tipping Points.',
    spriteKey: 'clean_energy',
    conceptId: 'climate_tipping',
  },
  {
    id: 'pandemicReadiness',
    name: 'Pandemic Readiness',
    category: 'future',
    shortDesc: 'Vaccines & bio-labs that combat Antibiotic Resistance & outbreaks.',
    spriteKey: 'research_lab',
    conceptId: 'antibiotic_resistance',
  },
  {
    id: 'bioDomes',
    name: 'Bio-Dome Agriculture',
    category: 'future',
    shortDesc: 'Closed-loop farms that heal Soil Depletion & shield against droughts.',
    spriteKey: 'bio_dome',
    conceptId: 'soil_depletion',
  },
  {
    id: 'planetaryDefense',
    name: 'Planetary Defense',
    category: 'future',
    shortDesc: 'Orbital sensors & global shields for rare century-scale threats.',
    spriteKey: 'planetary_defense',
    conceptId: 'planetary_defense',
  },
];

export const THREATS: ThreatConfig[] = [
  {
    id: 'soilDepletion',
    name: 'Soil Depletion',
    shortDesc: 'Topsoil loss threatens global harvests.',
    conceptId: 'soil_depletion',
    color: '#f59e0b',
  },
  {
    id: 'antibioticResistance',
    name: 'Antibiotic Resistance',
    shortDesc: 'Bacteria evolving past everyday medicines.',
    conceptId: 'antibiotic_resistance',
    color: '#c084fc',
  },
  {
    id: 'climateTipping',
    name: 'Climate Tipping Points',
    shortDesc: 'Warming loops that trigger extreme weather.',
    conceptId: 'climate_tipping',
    color: '#fb7185',
  },
];

export const CONCEPTS: Record<string, ConceptEntry> = {
  soil_depletion: {
    id: 'soil_depletion',
    title: 'Soil Depletion',
    kicker: 'Slow-Moving Threat Explained',
    plainExplanation:
      'Healthy soil is alive with nutrients and microbes that grow our food. When land is over-farmed without rest or restoration, soil loses its nutrients and turns to dust over decades.',
    inGameTip:
      'Invest in Bio-Dome Agriculture to heal Soil Depletion and unlock reserve harvests during Mega Droughts.',
    realWorldConnection:
      'Real-life farmers protect topsoil through crop rotation, composting, cover crops, and precision watering—ensuring future generations can still grow healthy food.',
  },
  antibiotic_resistance: {
    id: 'antibiotic_resistance',
    title: 'Antibiotic Resistance',
    kicker: 'Slow-Moving Threat Explained',
    plainExplanation:
      'Antibiotics are medicines that fight bacterial infections. When they are overused or not researched further, bacteria adapt and become "superbugs" that ordinary medicine can no longer stop.',
    inGameTip:
      'Fund Healthcare & Clinics alongside Pandemic Readiness to keep Antibiotic Resistance low and protect Public Trust.',
    realWorldConnection:
      'In everyday life, finishing prescribed medicine courses, washing hands, and funding medical research help keep life-saving antibiotics effective for everyone.',
  },
  climate_tipping: {
    id: 'climate_tipping',
    title: 'Climate Tipping Points',
    kicker: 'Slow-Moving Threat Explained',
    plainExplanation:
      'Earth’s climate is like a balanced seesaw. If heat builds up too far, melting ice and dry forests can speed up warming on their own—making droughts and storms much harder to stop.',
    inGameTip:
      'Steady funding in Clean Energy Grid lowers Climate Tipping Points and reduces the chance of severe weather crises.',
    realWorldConnection:
      'Transitioning to solar, wind, battery storage, and energy-efficient homes reduces greenhouse gases and keeps our planet stable for kids growing up a century from now.',
  },
  mega_drought: {
    id: 'mega_drought',
    title: 'Mega Drought & Food Resilience',
    kicker: 'Sudden Crisis Explained',
    plainExplanation:
      'A Mega Drought is a severe multi-year dry spell that dries up rivers and causes regional harvests to fail. Even short-term budgets suddenly face urgent food shortages.',
    inGameTip:
      'When a Mega Drought strikes, you may have to weigh Worker Strain against Emergency Loans—unless you built Bio-Dome Agriculture early!',
    realWorldConnection:
      'Cities prepare for droughts by building water recycling plants, drought-tolerant crops, and emergency food reserves before dry years arrive.',
  },
  worker_strain: {
    id: 'worker_strain',
    title: 'Worker Strain & Burnout',
    kicker: 'Civic Concept Explained',
    plainExplanation:
      'Asking farmers, nurses, and engineers to work nonstop overtime can solve an emergency today, but exhausted workers get sick and lose trust in leadership.',
    inGameTip:
      'High Worker Strain reduces Public Trust each decade. Invest in Healthcare & Clinics or choose relief policies to let communities recover.',
    realWorldConnection:
      'Healthy workplaces balance productivity with rest, fair pay, and safety—because burned-out teams cannot sustain long-term progress.',
  },
  emergency_loans: {
    id: 'emergency_loans',
    title: 'Emergency Loans & Interest',
    kicker: 'Financial Literacy Explained',
    plainExplanation:
      'Borrowing money gives you extra budget right away during a crisis, but you must pay it back over future decades—plus extra interest on top of what you borrowed.',
    inGameTip:
      'Emergency Loans boost your budget immediately, but subtract repayment points from your next several decades. Use them wisely!',
    realWorldConnection:
      'Whether it is a family loan or a national budget, understanding interest helps you decide when borrowing is a smart bridge versus when it creates heavy future debt.',
  },
  planetary_defense: {
    id: 'planetary_defense',
    title: 'Planetary Defense & Longtermism',
    kicker: 'Deep-Future Safety Explained',
    plainExplanation:
      'Some rare events—like large asteroids or solar storms—might only happen once in centuries, yet they could threaten all of civilization if nobody prepares ahead of time.',
    inGameTip:
      'Investing in Planetary Defense builds your Future Safety score and shields Earth during late-century deep-space events.',
    realWorldConnection:
      'Real space agencies track near-Earth asteroids and test deflection missions decades in advance—a classic example of caring for people not yet born.',
  },
};

export interface TutorialStepData {
  step: number;
  title: string;
  body: string;
  targetSelector?: string;
}

export const TUTORIAL_STEPS: TutorialStepData[] = [
  {
    step: 0,
    title: 'Welcome, Steward of Tomorrow!',
    body: 'Your mission is to guide humanity from Year 0 to Year 500. Keep Public Trust above 0% and prevent all 3 Slow-Moving Threats from reaching 100%.',
    targetSelector: '#top-hud',
  },
  {
    step: 1,
    title: '1. Care for Today’s Families',
    body: 'Use the + and − buttons under Today’s Urgent Needs to fund Poverty Alleviation and Healthcare. Neglecting today’s needs quickly erodes Public Trust!',
    targetSelector: '#panel-today',
  },
  {
    step: 2,
    title: '2. Protect Future Centuries',
    body: 'Invest your remaining budget in Long-Horizon Investments (Clean Energy, Bio-Domes, Pandemic Readiness, Planetary Defense) to stop slow-moving threats from compounding.',
    targetSelector: '#panel-future',
  },
  {
    step: 3,
    title: '3. Advance Through the Centuries',
    body: 'When your budget is set, click "Advance Decade (+10 Yrs)" to watch your civilization grow along the sunrise horizon and face new historical milestones!',
    targetSelector: '#btn-advance',
  },
];

export const CRISES: Record<string, CrisisEvent> = {
  mega_drought: {
    id: 'mega_drought',
    title: 'Continental Mega Drought',
    kicker: 'Sudden Environmental Crisis',
    description:
      'Five straight years without rain have parched major river valleys, triggering regional agricultural collapse. Families need food relief immediately!',
    conceptId: 'mega_drought',
    choices: [
      {
        id: 'overtime',
        title: 'Push Emergency Harvest Overtime',
        description:
          'Mobilize every farm and logistics worker on double shifts to stretch remaining grain supplies without borrowing.',
        effectsSummary: '+25 Worker Strain • -6 Public Trust • +4 Soil Depletion',
        apply: (s) => {
          s.workerStrain = Math.min(100, s.workerStrain + 25);
          s.publicTrust = Math.max(0, s.publicTrust - 6);
          s.threats.soilDepletion = Math.min(100, s.threats.soilDepletion + 4);
          return 'Workers pulled double shifts to avert famine, leaving communities exhausted.';
        },
      },
      {
        id: 'loan',
        title: 'Take Emergency Relief Loan',
        description:
          'Borrow global reserve funds to import food and water desalination kits right away, paying back principal + interest over 4 decades.',
        effectsSummary: '+6 Immediate Bonus Budget • -2 Budget/decade (4 decades) • +4 Public Trust',
        apply: (s) => {
          s.bonusBudget += 6;
          s.publicTrust = Math.min(100, s.publicTrust + 4);
          s.loans.push({
            id: `loan_${s.year}`,
            label: 'Drought Relief Bond',
            paymentPerDecade: 2,
            decadesRemaining: 4,
          });
          return 'Emergency food relief stabilized families, though loan repayments will weigh on future budgets.';
        },
      },
      {
        id: 'biodome_reserve',
        title: 'Open Bio-Dome Agricultural Reserves',
        description:
          'Channel surplus water-recycled crops from your Bio-Dome network directly to drought-stricken regions.',
        effectsSummary: 'Requires Bio-Dome Level 4+ • +8 Public Trust • -6 Soil Depletion',
        requiresPillar: { id: 'bioDomes', minLevel: 4 },
        apply: (s) => {
          s.publicTrust = Math.min(100, s.publicTrust + 8);
          s.threats.soilDepletion = Math.max(0, s.threats.soilDepletion - 6);
          s.workerStrain = Math.max(0, s.workerStrain - 8);
          return 'Your early Bio-Dome investments saved millions from famine with zero debt!';
        },
      },
    ],
  },
  superbug_outbreak: {
    id: 'superbug_outbreak',
    title: 'Resistant Superbug Wave',
    kicker: 'Public Health Alert',
    description:
      'Hospitals report a fast-spreading infection that resists standard antibiotics. Clinics are overwhelmed and families are anxious.',
    conceptId: 'antibiotic_resistance',
    choices: [
      {
        id: 'clinic_overtime',
        title: 'Stretch Hospital Staff & Ration Care',
        description: 'Keep costs down by extending clinic hours while labs race for a new compound.',
        effectsSummary: '+22 Worker Strain • -7 Public Trust • +5 Antibiotic Resistance',
        apply: (s) => {
          s.workerStrain = Math.min(100, s.workerStrain + 22);
          s.publicTrust = Math.max(0, s.publicTrust - 7);
          s.threats.antibioticResistance = Math.min(100, s.threats.antibioticResistance + 5);
          return 'Nurses held the line through grueling shifts, raising burnout across clinics.';
        },
      },
      {
        id: 'emergency_grant',
        title: 'Issue Bio-Research Emergency Bond',
        description: 'Borrow funds to fast-track new antimicrobials and mobile clinics nationwide.',
        effectsSummary: '+4 Bonus Budget • -2 Budget/decade (3 decades) • -8 Antibiotic Resistance',
        apply: (s) => {
          s.bonusBudget += 4;
          s.threats.antibioticResistance = Math.max(0, s.threats.antibioticResistance - 8);
          s.loans.push({
            id: `loan_${s.year}`,
            label: 'Health Research Bond',
            paymentPerDecade: 2,
            decadesRemaining: 3,
          });
          return 'Emergency research funding halted the superbug wave at the cost of multi-decade debt.';
        },
      },
      {
        id: 'rapid_vaccine',
        title: 'Deploy Rapid Pandemic Shield',
        description: 'Activate pre-built vaccine platforms from your Pandemic Readiness labs.',
        effectsSummary: 'Requires Pandemic Readiness Level 5+ • -12 Antibiotic Resistance • +7 Trust',
        requiresPillar: { id: 'pandemicReadiness', minLevel: 5 },
        apply: (s) => {
          s.threats.antibioticResistance = Math.max(0, s.threats.antibioticResistance - 12);
          s.publicTrust = Math.min(100, s.publicTrust + 7);
          return 'Preparedness labs deployed targeted treatments within weeks—a triumph of foresight!';
        },
      },
    ],
  },
  heatwave_grid: {
    id: 'heatwave_grid',
    title: 'Record Heatwave & Grid Strain',
    kicker: 'Climate Stress Event',
    description:
      'Sustained summer temperatures push power grids to their limit as millions of homes run cooling systems nonstop.',
    conceptId: 'climate_tipping',
    choices: [
      {
        id: 'fossil_backup',
        title: 'Fire Up Emergency Coal Peakers',
        description: 'Keep lights on immediately using legacy high-carbon backup plants.',
        effectsSummary: '+4 Public Trust • +10 Climate Tipping Points',
        apply: (s) => {
          s.publicTrust = Math.min(100, s.publicTrust + 4);
          s.threats.climateTipping = Math.min(100, s.threats.climateTipping + 10);
          return 'Legacy backup plants prevented blackouts today, but pushed the climate closer to tipping.';
        },
      },
      {
        id: 'rolling_conservation',
        title: 'Community Cooling Centers & Rationing',
        description: 'Coordinate neighborhood cooling hubs and temporary industrial slowdowns.',
        effectsSummary: '-5 Public Trust • +10 Worker Strain • +2 Climate Tipping',
        apply: (s) => {
          s.publicTrust = Math.max(0, s.publicTrust - 5);
          s.workerStrain = Math.min(100, s.workerStrain + 10);
          s.threats.climateTipping = Math.min(100, s.threats.climateTipping + 2);
          return 'Neighborhood cooling centers kept emissions low, though citizens felt the strain.';
        },
      },
      {
        id: 'clean_microgrid',
        title: 'Balance Load with Clean Battery Spires',
        description: 'Use your Clean Energy Grid’s stored solar-wind reserves to cool every city cleanly.',
        effectsSummary: 'Requires Clean Energy Level 6+ • +6 Public Trust • -6 Climate Tipping',
        requiresPillar: { id: 'cleanEnergy', minLevel: 6 },
        apply: (s) => {
          s.publicTrust = Math.min(100, s.publicTrust + 6);
          s.threats.climateTipping = Math.max(0, s.threats.climateTipping - 6);
          return 'Clean microgrids absorbed the heatwave seamlessly—zero blackouts and falling emissions!';
        },
      },
    ],
  },
  asteroid_near_miss: {
    id: 'asteroid_near_miss',
    title: 'Deep-Space Asteroid Trajectory',
    kicker: 'Planetary Horizon Alert',
    description:
      'Observatories detect a kilometer-wide asteroid on a close orbital crossing! Acting early makes deflection safe and inexpensive.',
    conceptId: 'planetary_defense',
    choices: [
      {
        id: 'crash_program',
        title: 'Emergency Crash-Deflection Loan',
        description: 'Borrow heavily to assemble an emergency kinetic interceptor mission.',
        effectsSummary: '-3 Budget/decade (4 decades) • +6 Future Safety',
        apply: (s) => {
          s.loans.push({
            id: `loan_${s.year}`,
            label: 'Orbital Interceptor Loan',
            paymentPerDecade: 3,
            decadesRemaining: 4,
          });
          s.publicTrust = Math.min(100, s.publicTrust + 3);
          return 'The rushed interceptor nudged the asteroid safely past Earth, leaving heavy debt.';
        },
      },
      {
        id: 'orbital_shield',
        title: 'Launch Planned Gravity Tractor',
        description: 'Use your existing Planetary Defense array to gently steer the asteroid years ahead.',
        effectsSummary: 'Requires Planetary Defense Level 4+ • +10 Public Trust • +4 Bonus Budget',
        requiresPillar: { id: 'planetaryDefense', minLevel: 4 },
        apply: (s) => {
          s.publicTrust = Math.min(100, s.publicTrust + 10);
          s.bonusBudget += 4;
          return 'Your Planetary Defense array deflected the asteroid effortlessly, inspiring global unity!';
        },
      },
      {
        id: 'wait_and_hope',
        title: 'Delay Action to Next Decade',
        description: 'Hope orbital drift carries it clear without spending funds now.',
        effectsSummary: '-14 Public Trust • High Risk of Regional Shock',
        apply: (s) => {
          s.publicTrust = Math.max(0, s.publicTrust - 14);
          s.threats.climateTipping = Math.min(100, s.threats.climateTipping + 8);
          return 'A fragment airburst rattled coastlines and shook global confidence in leadership.';
        },
      },
    ],
  },
  civic_breakthrough: {
    id: 'civic_breakthrough',
    title: 'Youth Innovation Summit',
    kicker: 'Inspiring Milestone',
    description:
      'Students and engineers across your cities propose a century-spanning civic fellowship. Where should their energy focus?',
    choices: [
      {
        id: 'community_coops',
        title: 'Neighborhood Food & Care Co-ops',
        description: 'Empower local families directly and relieve tired healthcare and farm workers.',
        effectsSummary: '+10 Public Trust • -15 Worker Strain',
        apply: (s) => {
          s.publicTrust = Math.min(100, s.publicTrust + 10);
          s.workerStrain = Math.max(0, s.workerStrain - 15);
          return 'Local co-ops lifted spirits and gave exhausted communities room to breathe.';
        },
      },
      {
        id: 'future_labs',
        title: 'Open-Source Horizon Labs',
        description: 'Share clean energy, soil biology, and medical discoveries freely worldwide.',
        effectsSummary: '-6 to All 3 Slow-Moving Threats • +4 Public Trust',
        apply: (s) => {
          s.threats.soilDepletion = Math.max(0, s.threats.soilDepletion - 6);
          s.threats.antibioticResistance = Math.max(0, s.threats.antibioticResistance - 6);
          s.threats.climateTipping = Math.max(0, s.threats.climateTipping - 6);
          s.publicTrust = Math.min(100, s.publicTrust + 4);
          return 'Open-source breakthroughs pushed back every slow-moving global threat!';
        },
      },
    ],
  },
};
