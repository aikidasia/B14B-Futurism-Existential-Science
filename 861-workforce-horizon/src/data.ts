import type {
  CertificationMilestone,
  ConceptDialog,
  GlossaryEntry,
  SectorState,
  TutorialStep,
} from './types';

export const HISTORY_LENGTH = 26;

export function createInitialSectors(): SectorState[] {
  const specs: Array<{
    id: SectorState['id'];
    name: string;
    shortName: string;
    iconPath: string;
    color: string;
    glowColor: string;
    description: string;
    realWorldExamples: string;
    share: number;
    pressure: number;
    stability: number;
  }> = [
    {
      id: 'clerical',
      name: 'Cognitive & Clerical',
      shortName: 'Clerical',
      iconPath: 'assets/sprites/icon_clerical.png',
      color: '#38bdf8',
      glowColor: '#7dd3fc',
      description: 'Office administration, scheduling, bookkeeping, and routine data analysis—highly exposed to fast AI automation.',
      realWorldExamples: 'Payroll clerks, customer support, paralegal research, scheduling',
      share: 26,
      pressure: 34,
      stability: 60,
    },
    {
      id: 'creative',
      name: 'Creative & Media',
      shortName: 'Creative',
      iconPath: 'assets/sprites/icon_creative.png',
      color: '#a855f7',
      glowColor: '#d8b4fe',
      description: 'Design, journalism, music, and video production—AI changes workflows rapidly, rewarding human-AI co-creation.',
      realWorldExamples: 'Graphic designers, writers, game artists, audio editors',
      share: 15,
      pressure: 28,
      stability: 64,
    },
    {
      id: 'care',
      name: 'Human Care & Health',
      shortName: 'Human Care',
      iconPath: 'assets/sprites/icon_care.png',
      color: '#22c55e',
      glowColor: '#86efac',
      description: 'Teaching, nursing, elder care, and counseling—deeply human empathy jobs that grow stronger with smart investment.',
      realWorldExamples: 'Nurses, teachers, physical therapists, community counselors',
      share: 22,
      pressure: 10,
      stability: 72,
    },
    {
      id: 'craft',
      name: 'Skilled Craft & Trades',
      shortName: 'Skilled Craft',
      iconPath: 'assets/sprites/icon_craft.png',
      color: '#f59e0b',
      glowColor: '#fde68a',
      description: 'Clean-energy technicians, electricians, carpenters, and precision makers—hands-on physical skills in high demand.',
      realWorldExamples: 'Solar installers, electricians, robotics repair, sustainable builders',
      share: 23,
      pressure: 15,
      stability: 70,
    },
    {
      id: 'tech',
      name: 'AI & Tech Infrastructure',
      shortName: 'AI & Tech',
      iconPath: 'assets/sprites/icon_tech.png',
      color: '#14b8a6',
      glowColor: '#5eead4',
      description: 'Data centers, AI safety auditors, cybersecurity, and software builders—drives the national Productivity Dividend.',
      realWorldExamples: 'AI safety testers, network engineers, data stewards, cloud ops',
      share: 14,
      pressure: 12,
      stability: 76,
    },
  ];

  return specs.map((s) => ({
    id: s.id,
    name: s.name,
    shortName: s.shortName,
    iconPath: s.iconPath,
    color: s.color,
    glowColor: s.glowColor,
    description: s.description,
    realWorldExamples: s.realWorldExamples,
    workforceShare: s.share,
    automationPressure: s.pressure,
    stability: s.stability,
    pulseEnergy: s.stability >= 66 ? 0.35 : 0.0,
    history: Array.from({ length: HISTORY_LENGTH }, () => ({
      share: s.share,
      stability: s.stability,
    })),
  }));
}

export function createInitialMilestones(): CertificationMilestone[] {
  return [
    {
      id: 'cert_labs',
      tier: 1,
      title: 'Community Tech Labs',
      requiredPoints: 70,
      unlocked: false,
      bonusSummary: '+25% Reskilling Speed',
      explanation: 'Local libraries and high schools now offer hands-on AI co-pilot and clean-energy workshops for every resident.',
    },
    {
      id: 'cert_passport',
      tier: 2,
      title: 'Portable Credential Passport',
      requiredPoints: 155,
      unlocked: false,
      bonusSummary: '+25% Disruption Shield & Faster Transitions',
      explanation: 'Verified digital skill badges let workers prove what they know across any employer without starting over from scratch.',
    },
    {
      id: 'cert_grid',
      tier: 3,
      title: 'Lifelong Learning Grid',
      requiredPoints: 245,
      unlocked: false,
      bonusSummary: '+40% Broad Living Standards Momentum',
      explanation: 'Continuous micro-credentials keep the whole workforce ahead of new AI waves so productivity lifts every community.',
    },
  ];
}

export interface ScheduledDisruption {
  id: string;
  quarter: number;
  title: string;
  sectorId: SectorState['id'];
  severity: number;
  durationQuarters: number;
  description: string;
  plainTip: string;
}

export const SCHEDULED_DISRUPTIONS: ScheduledDisruption[] = [
  {
    id: 'surge_admin_q3',
    quarter: 3,
    title: 'Administrative Tech Surge',
    sectorId: 'clerical',
    severity: 34,
    durationQuarters: 2,
    description: 'Autonomous scheduling & accounting agents are rolling out across offices twice as fast as expected.',
    plainTip: 'Deploy an Emergency Reskilling Grant or raise Reskilling Academies + Skill Credits to cushion clerical workers.',
  },
  {
    id: 'surge_creative_q6',
    quarter: 6,
    title: 'Cognitive Automation Wave',
    sectorId: 'creative',
    severity: 32,
    durationQuarters: 2,
    description: 'Generative design & media pipelines are reshaping studio jobs overnight, stressing freelancers and junior creators.',
    plainTip: 'Universal Skill Credits help freelancers keep healthcare and training stipends while shifting to human-led creative roles.',
  },
  {
    id: 'surge_logistics_q9',
    quarter: 9,
    title: 'Autonomous Operations Leap',
    sectorId: 'clerical',
    severity: 36,
    durationQuarters: 2,
    description: 'AI supply-chain coordinators are automating routine logistics and back-office jobs nationwide.',
    plainTip: 'Combine Care & Craft Growth with an Emergency Grant to move displaced workers smoothly into thriving sectors.',
  },
];

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: 'tut_welcome',
    kicker: 'Step 1 of 5 • Welcome, Future-of-Work Economist!',
    title: 'Guide Society Through the AI Transition',
    body: 'Hi! I’m Maya, your civic economics advisor. Past industrial revolutions automated muscle power—now AI automates office and creative tasks too. Your mission over 12 Quarters (3 Years) is to keep Broad Living Standards rising for everyone!',
    callout: 'Goal: Finish Quarter 12 with high Living Standards, strong Workforce Readiness, and low Inequality.',
  },
  {
    id: 'tut_ribbons',
    kicker: 'Step 2 of 5 • Reading the Job-Sector Ribbons',
    title: 'Watch the Five Shifting Workforce Ribbons',
    body: 'The flowing ribbons in the center show where people work. When a sector is thriving and stable, its ribbon glows emerald green and ripples upward! When rapid AI automation stresses a sector, it pulses amber or coral-red.',
    callout: 'Tip: Click or tap any sector badge on the right side of the canvas to inspect its jobs and stability.',
  },
  {
    id: 'tut_metrics',
    kicker: 'Step 3 of 5 • Your National Dashboard',
    title: 'Track Four Vital Civic Gauges',
    body: 'At the top, watch Broad Living Standards (your #1 score), Dividend Budget (funds created by AI productivity), Workforce Readiness (how prepared workers are), and Inequality Index (keep this low so gains are shared broadly!).',
    callout: 'Hover or tap any top metric card anytime for a quick plain-language reminder.',
    spotlightSelector: '.hud-metrics',
  },
  {
    id: 'tut_sliders',
    kicker: 'Step 4 of 5 • Policy Sliders & Milestones',
    title: 'Balance Four National Policies',
    body: 'Use the bottom sliders to steer the economy: Dividend Sharing raises public budget from AI gains, Reskilling Academies unlocks 3 Skill Certification Milestones, Universal Skill Credits protect workers between jobs, and Care & Craft Growth expands human-centered careers.',
    callout: 'Watch your net budget (+ or - per quarter) so you don’t run out of funds!',
    spotlightSelector: '.policy-grid',
  },
  {
    id: 'tut_grant',
    kicker: 'Step 5 of 5 • Handling AI Surges & Glossary',
    title: 'Deploy Emergency Grants & Explore Terms',
    body: 'When a sudden "Administrative Tech Surge" hits, press Emergency Reskilling Grant to cushion the shock and accelerate retraining! You can also open the Econ Glossary (?) anytime to learn real-world terms.',
    callout: 'Ready? Let’s launch Quarter 1 and build an inclusive future of work!',
    spotlightSelector: '.grant-dock',
  },
];

export const CONCEPT_DIALOGS: Record<string, ConceptDialog> = {
  first_surge: {
    id: 'first_surge',
    kicker: 'New Economic Event • Disruption Wave',
    title: 'What Is an Administrative Tech Surge?',
    body: 'Unlike a factory machine that replaces lifting, modern AI software can spread across thousands of offices in weeks. That creates a sudden drop in stability for Clerical & Cognitive jobs—shown by the amber-red pulse on the ribbon.',
    callout: 'Try clicking "Emergency Reskilling Grant" on the bottom right or boosting Reskilling Academies to help workers move into growing sectors!',
  },
  portable_benefits: {
    id: 'portable_benefits',
    kicker: 'New Policy System • Safety Net',
    title: 'Universal Skill Credits (Portable Benefits)',
    body: 'Normally, benefits like health insurance, retirement savings, and training stipends are tied to one employer. Portable Benefits travel WITH the worker from job to job—so changing careers or freelancing doesn’t mean losing security.',
    callout: 'Real-World Link: Portable benefits help families stay financially stable while adults learn new skills between careers.',
  },
  first_milestone: {
    id: 'first_milestone',
    kicker: 'Milestone Unlocked • Skill Certification',
    title: 'Skill Certification Milestone Reached!',
    body: 'Your steady investment in Reskilling Academies paid off! National certification milestones make it much faster for employers to trust a worker’s newly learned skills—permanently speeding up transitions across the whole economy.',
    callout: 'Keep funding Reskilling Academies to unlock all 3 Certification Tiers!',
  },
  inequality_warning: {
    id: 'inequality_warning',
    kicker: 'Civic Alert • Concentration Risk',
    title: 'Why Inequality Matters for Everyone',
    body: 'When AI boosts productivity but all the profits stay in a tiny corner of the economy, Inequality rises and Broad Living Standards stall—even if total output looks high!',
    callout: 'Try raising Dividend Sharing and Universal Skill Credits so the AI Productivity Dividend lifts every household.',
  },
};

export const GLOSSARY_ENTRIES: GlossaryEntry[] = [
  {
    id: 'g_dividend',
    term: 'Productivity Dividend',
    definition: 'Extra wealth and time created when AI and new technology help people produce more value with less effort.',
    realWorldExample: 'Example: If AI cuts paperwork time in half, society can share part of those savings to fund schools and training.',
  },
  {
    id: 'g_reskilling',
    term: 'Reskilling',
    definition: 'Learning brand-new skills to move from a shrinking job field into a growing career path.',
    realWorldExample: 'Example: A data-entry clerk training at a community tech lab to become a healthcare data coordinator or solar technician.',
  },
  {
    id: 'g_portable',
    term: 'Portable Benefits (Universal Skill Credits)',
    definition: 'Benefits like health coverage, paid leave, and learning stipends that belong to the worker instead of a single company.',
    realWorldExample: 'Example: A freelance designer keeping their healthcare and tuition credits while switching between studios.',
  },
  {
    id: 'g_living_standards',
    term: 'Broad Living Standards',
    definition: 'How well everyday families can afford housing, healthcare, education, and meaningful work—not just how rich the top 1% are.',
    realWorldExample: 'Example: Rising wages and stable neighborhoods across towns, not just in one tech hub.',
  },
  {
    id: 'g_inequality',
    term: 'Inequality Index',
    definition: 'A measure of how unevenly income and opportunity are spread across society. Lower means gains are shared more fairly.',
    realWorldExample: 'Example: Sharing productivity gains through training and portable benefits keeps the Inequality Index low.',
  },
  {
    id: 'g_cognitive',
    term: 'Cognitive & Clerical Automation',
    definition: 'Software and AI systems that can summarize documents, schedule meetings, or check spreadsheets—tasks once done only by humans.',
    realWorldExample: 'Example: AI assistants drafting routine invoices or answering basic customer-service tickets.',
  },
  {
    id: 'g_human_care',
    term: 'Human-Centered Professions',
    definition: 'Careers built on empathy, trust, mentoring, and physical care—areas where human connection matters most.',
    realWorldExample: 'Example: Teachers, nurses, elder-care specialists, therapists, and community coaches.',
  },
  {
    id: 'g_craft',
    term: 'Skilled Craft & Trades',
    definition: 'Hands-on technical work in the physical world that adapts to unique spaces and real-world problem solving.',
    realWorldExample: 'Example: Clean-energy electricians, precision carpenters, HVAC specialists, and robotics maintenance techs.',
  },
  {
    id: 'g_certification',
    term: 'Skill Certification Milestone',
    definition: 'A trusted, bite-sized credential that proves someone mastered a practical skill—faster and more affordable than a 4-year degree.',
    realWorldExample: 'Example: A 12-week certified apprenticeship in battery grid repair or clinical patient navigation.',
  },
  {
    id: 'g_grant',
    term: 'Emergency Reskilling Grant',
    definition: 'Rapid public funding deployed during a sudden tech wave to cover living expenses and fast-track training for affected workers.',
    realWorldExample: 'Example: A regional transition fund helping office workers retrain immediately after a major software rollout.',
  },
];
