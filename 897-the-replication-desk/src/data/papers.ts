import type { PaperSubmission, VariableTestCell, VerdictId } from '../types';

function makeVars(
  total: number,
  luckyIndex: number,
  luckyP: number,
  labels?: string[],
): VariableTestCell[] {
  const defaultNames = [
    'Focus', 'Mood', 'Sleep', 'Memory', 'Speed', 'Calm', 'Energy', 'Grip',
    'Math', 'Reading', 'Pitch', 'Posture', 'Blink', 'Pulse', 'Balance',
    'Reflex', 'Recall', 'Logic', 'Stamina', 'Vocab', 'Tone', 'Sight', 'Humor', 'Pace',
  ];
  const cells: VariableTestCell[] = [];
  for (let i = 0; i < total; i++) {
    const label = labels?.[i] ?? defaultNames[i % defaultNames.length];
    if (i === luckyIndex) {
      cells.push({ label, pValue: luckyP, significant: true });
    } else {
      const p = Number((0.18 + ((i * 37) % 68) / 100).toFixed(2));
      cells.push({ label, pValue: p, significant: false });
    }
  }
  return cells;
}

export interface DayConfig {
  day: number;
  title: string;
  subtitle: string;
  pressure: 'none' | 'funding_panic' | 'viral_hype';
  secondsPerPaper: number; // 0 = no timer
  papers: PaperSubmission[];
}

export const CAMPAIGN_DAYS: DayConfig[] = [
  // DAY 1: Interactive Tutorial + Core Concepts
  {
    day: 1,
    title: 'Day 1: Welcome to The Replication Desk',
    subtitle: 'Learn to spot strong replicated science vs. p-hacked noise and tiny trials.',
    pressure: 'none',
    secondsPerPaper: 0,
    papers: [
      {
        id: 'd1_p1',
        headline: 'Daily 20-Minute Walk Improves Teen Sleep Quality',
        authors: 'Dr. Maya Lin & Sleep Health Consortium',
        section: 'Health & Sleep',
        summary:
          'Students tracked over 8 weeks fell asleep 14 minutes faster on average after adding an afternoon walk.',
        sampleSize: 1240,
        statisticalPower: 96,
        pValue: 0.002,
        preRegistered: true,
        variablesTested: 1,
        variableCells: makeVars(1, 0, 0.002, ['Sleep Onset']),
        hiddenNegativeTrials: 0,
        replicatedLabs: 2,
        correctVerdict: 'gold_seal',
        explanation:
          'Large sample (n = 1,240), pre-registered single goal, zero hidden trials, and replicated by 2 independent labs. Textbook Replicated Gold Seal!',
        consultantHint:
          'Every check is green: huge sample, pre-registered plan, and confirmed by 2 other labs. Award the Replicated Gold Seal!',
        introConcept: 'sample_size',
        tutorialGuide: {
          focusBox: 'sample',
          prompt:
            'TUTORIAL STEP 1: Check Sample Size (n = 1,240) and the glowing emerald Power Meter (96%). Pre-Registered, 1 variable, and replicated by 2 labs—tap "Gold Seal" below!',
        },
      },
      {
        id: 'd1_p2',
        headline: 'Dark Chocolate Cures Everything! (Boosts Focus 400%)',
        authors: 'SweetTooth Institute Press Release',
        section: 'Nutrition Hype',
        summary:
          'Authors measured 20 unrelated traits after eating one chocolate square and highlighted the single trait that dipped below p < 0.05.',
        sampleSize: 82,
        statisticalPower: 52,
        pValue: 0.04,
        preRegistered: false,
        variablesTested: 20,
        variableCells: makeVars(20, 13, 0.04),
        hiddenNegativeTrials: 0,
        replicatedLabs: 0,
        correctVerdict: 'reject_phacking',
        explanation:
          'Classic P-Hacking! Testing 20 random variables without pre-registration almost guarantees 1 lucky p < 0.05 hit by pure chance.',
        consultantHint:
          'Look at the 20-variable grid: 19 misses and just 1 lucky p = 0.04 without pre-registration. Flag it as P-Hacking!',
        introConcept: 'p_hacking',
        tutorialGuide: {
          focusBox: 'variables',
          prompt:
            'TUTORIAL STEP 2: Spot the P-Hacking! They tested 20 variables until 1 hit p = 0.04 by luck. Tap "Flag / Reject" → "P-Hacking"!',
        },
      },
      {
        id: 'd1_p3',
        headline: 'Video Games Boost Math Scores 500% Overnight!',
        authors: 'Arcade Labs Pilot Note',
        section: 'Education Tech',
        summary:
          'A single after-school club of 11 students played a puzzle game for one evening and scored higher on a short quiz.',
        sampleSize: 11,
        statisticalPower: 16,
        pValue: 0.045,
        preRegistered: true,
        variablesTested: 1,
        variableCells: makeVars(1, 0, 0.045, ['Quiz Score']),
        hiddenNegativeTrials: 0,
        replicatedLabs: 0,
        correctVerdict: 'reject_underpowered',
        explanation:
          'With only n = 11 students and 16% statistical power, results bounce wildly by luck. Always reject underpowered tiny trials making huge claims!',
        consultantHint:
          'Look at the red Power Meter: n = 11 is far too small to support a 500% claim. Flag as Underpowered Tiny Trial.',
        tutorialGuide: {
          focusBox: 'sample',
          prompt:
            'TUTORIAL STEP 3: Only n = 11 people were tested (16% Power in the red zone!). Tap "Flag / Reject" → "Tiny Trial"!',
        },
      },
      {
        id: 'd1_p4',
        headline: 'Handwritten Class Notes Beat Verbatim Typing for Concept Recall',
        authors: 'Prof. Elena Gomez & Learning Network',
        section: 'Cognitive Science',
        summary:
          'Across three independent universities, students who summarized ideas by hand answered conceptual questions 11% more accurately.',
        sampleSize: 890,
        statisticalPower: 91,
        pValue: 0.004,
        preRegistered: true,
        variablesTested: 2,
        variableCells: makeVars(2, 0, 0.004, ['Concept Recall', 'Fact Recall']),
        hiddenNegativeTrials: 0,
        replicatedLabs: 3,
        correctVerdict: 'gold_seal',
        explanation:
          'Strong sample size (n = 890), pre-registered design, clean p = 0.004, transparent reporting, and 3 independent replications!',
        consultantHint:
          'Solid across every metric—large sample, pre-registered, and replicated by 3 labs. Award the Replicated Gold Seal.',
      },
    ],
  },

  // DAY 2: File Drawer Bias & Requesting Replication / Pre-Registration
  {
    day: 2,
    title: 'Day 2: File Drawers & Peer Requests',
    subtitle: 'Catch hidden negative results and guide promising studies toward replication.',
    pressure: 'none',
    secondsPerPaper: 0,
    papers: [
      {
        id: 'd2_p1',
        headline: 'Blue-Light Desk Stickers Eliminate All Exam Stress!',
        authors: 'CalmGlow Gadgets Research',
        section: 'Consumer Wellness',
        summary:
          'Submitted one positive classroom survey while keeping 7 earlier "no-effect" classroom tests unpublished in the lab cabinet.',
        sampleSize: 260,
        statisticalPower: 74,
        pValue: 0.03,
        preRegistered: false,
        variablesTested: 2,
        variableCells: makeVars(2, 0, 0.03, ['Calm Score', 'Heart Rate']),
        hiddenNegativeTrials: 7,
        replicatedLabs: 0,
        correctVerdict: 'reject_filedrawer',
        explanation:
          'File Drawer Bias! Hiding 7 negative trials while publishing only the 1 positive outcome distorts the true evidence.',
        consultantHint:
          'Check the File Drawer audit: 7 negative trials were hidden! Flag this for File Drawer Bias.',
        introConcept: 'file_drawer',
      },
      {
        id: 'd2_p2',
        headline: 'Starting High School 45 Minutes Later Lifts Attendance by 8%',
        authors: 'Dr. Omar Hassan, Metro Education Lab',
        section: 'Public Policy',
        summary:
          'A clean, pre-registered district trial with 980 students showed higher attendance, though no other city has replicated it yet.',
        sampleSize: 980,
        statisticalPower: 93,
        pValue: 0.006,
        preRegistered: true,
        variablesTested: 1,
        variableCells: makeVars(1, 0, 0.006, ['Attendance']),
        hiddenNegativeTrials: 0,
        replicatedLabs: 0,
        correctVerdict: 'request_replication',
        explanation:
          'This study has a great sample and pre-registration, so do not reject it! Request Independent Replication so another team verifies the result.',
        consultantHint:
          'Everything is clean and pre-registered, but it is still from a single lab (0 replications). Request Independent Replication!',
        introConcept: 'prereg_replication',
      },
      {
        id: 'd2_p3',
        headline: 'Spaced Flashcard Reviews Outperform Night-Before Cramming',
        authors: 'Midwest Middle-School Study Group',
        section: 'Learning Science',
        summary:
          '420 students showed stronger 2-week history retention with spaced flashcards, but the team did not pre-register their analysis plan first.',
        sampleSize: 420,
        statisticalPower: 84,
        pValue: 0.009,
        preRegistered: false,
        variablesTested: 3,
        variableCells: makeVars(3, 0, 0.009, ['2-Wk Recall', 'Quiz Speed', 'Confidence']),
        hiddenNegativeTrials: 0,
        replicatedLabs: 1,
        correctVerdict: 'request_prereg',
        explanation:
          'Promising sample (n = 420) and clean data without p-hacking, but exploratory without pre-registration. Request a Pre-Registered confirmatory trial!',
        consultantHint:
          'Good sample and no file drawer or p-hacking—it is just missing Pre-Registration. Tap Request Action → Pre-Registration.',
      },
      {
        id: 'd2_p4',
        headline: 'Acoustic Classroom Panels Improve Reading Comprehension in Noisy Wings',
        authors: 'Nordic & Pacific Acoustics Consortium',
        section: 'School Environment',
        summary:
          'Four independent school districts tested sound-absorbing panels under a pre-registered protocol with 1,520 students.',
        sampleSize: 1520,
        statisticalPower: 97,
        pValue: 0.001,
        preRegistered: true,
        variablesTested: 1,
        variableCells: makeVars(1, 0, 0.001, ['Reading Score']),
        hiddenNegativeTrials: 0,
        replicatedLabs: 4,
        correctVerdict: 'gold_seal',
        explanation:
          'Huge sample (n = 1,520), pre-registered, transparent, and replicated across 4 independent districts. Deserves the Replicated Gold Seal!',
        consultantHint:
          'Zero flaws and 4 independent replications. Stamp it with the Replicated Gold Seal!',
      },
    ],
  },

  // DAY 3: Funding Deadline Panic!
  {
    day: 3,
    title: 'Day 3: Funding Deadline Panic!',
    subtitle: 'Grant deadlines trigger a countdown timer. Stay sharp under pressure!',
    pressure: 'funding_panic',
    secondsPerPaper: 34,
    papers: [
      {
        id: 'd3_p1',
        headline: 'Mint Chewing Gum Doubles Geometry Speed!',
        authors: 'QuickGrant Behavioral Lab',
        section: 'Cognition',
        summary:
          'Rushed before grant cutoffs: tested 18 flavors and quiz sub-scores until spearmint + triangle speed hit p = 0.048.',
        sampleSize: 95,
        statisticalPower: 56,
        pValue: 0.048,
        preRegistered: false,
        variablesTested: 18,
        variableCells: makeVars(18, 9, 0.048),
        hiddenNegativeTrials: 0,
        replicatedLabs: 0,
        correctVerdict: 'reject_phacking',
        explanation:
          '18 variables tested without pre-registration and a barely-lucky p = 0.048. Classic p-hacking under grant pressure!',
        consultantHint:
          '18 variables tested with only 1 borderline p = 0.048 hit. Reject for P-Hacking!',
        introConcept: 'funding_panic',
      },
      {
        id: 'd3_p2',
        headline: 'Green Schoolyards Lower Afternoon Heat & Boost Outdoor Play',
        authors: 'Urban Ecology Multi-Lab',
        section: 'Environmental Science',
        summary:
          'Pre-registered study across 34 schools (n = 1,850) replicated in two climate zones with all temperature logs published.',
        sampleSize: 1850,
        statisticalPower: 98,
        pValue: 0.001,
        preRegistered: true,
        variablesTested: 2,
        variableCells: makeVars(2, 0, 0.001, ['Play Minutes', 'Shade Temp']),
        hiddenNegativeTrials: 0,
        replicatedLabs: 2,
        correctVerdict: 'gold_seal',
        explanation:
          'High power, pre-registered, zero hidden trials, and independently replicated. Gold Seal approved!',
        consultantHint:
          'Everything checks out cleanly with n = 1,850 and 2 replications. Gold Seal!',
      },
      {
        id: 'd3_p3',
        headline: 'Magnetic Wristbands Prevent All Sports Sprains!',
        authors: 'ProBand Athletics Dept.',
        section: 'Sports Medicine',
        summary:
          'Reported one small tournament victory while locking 5 zero-effect season datasets in their internal archive.',
        sampleSize: 210,
        statisticalPower: 70,
        pValue: 0.036,
        preRegistered: false,
        variablesTested: 2,
        variableCells: makeVars(2, 1, 0.036, ['Speed', 'Sprains']),
        hiddenNegativeTrials: 5,
        replicatedLabs: 0,
        correctVerdict: 'reject_filedrawer',
        explanation:
          '5 hidden negative trials in the file drawer! Reject for File Drawer Bias.',
        consultantHint:
          'Look at the File Drawer box—5 negative datasets were hidden from review.',
      },
      {
        id: 'd3_p4',
        headline: '10-Minute Morning Stretching Cuts Backpack Shoulder Strain',
        authors: 'Dr. Priya Nair, Youth Ergonomics',
        section: 'Physical Health',
        summary:
          'Well-powered pre-registered trial (n = 640) with clean outcome reporting, awaiting a second independent lab.',
        sampleSize: 640,
        statisticalPower: 88,
        pValue: 0.007,
        preRegistered: true,
        variablesTested: 1,
        variableCells: makeVars(1, 0, 0.007, ['Strain Index']),
        hiddenNegativeTrials: 0,
        replicatedLabs: 0,
        correctVerdict: 'request_replication',
        explanation:
          'Strong pre-registered single-lab study—request Independent Replication before awarding the Gold Seal.',
        consultantHint:
          'Clean and well-powered, just needs a second lab to confirm. Request Independent Replication.',
      },
      {
        id: 'd3_p5',
        headline: 'Classical Violin Reverses Jet Lag in 15 Minutes!',
        authors: 'Harmony Pilot Note',
        section: 'Chronobiology',
        summary:
          'Tested only 14 travelers after one weekend flight; statistical power is just 19%.',
        sampleSize: 14,
        statisticalPower: 19,
        pValue: 0.041,
        preRegistered: true,
        variablesTested: 1,
        variableCells: makeVars(1, 0, 0.041, ['Alertness']),
        hiddenNegativeTrials: 0,
        replicatedLabs: 0,
        correctVerdict: 'reject_underpowered',
        explanation:
          'n = 14 is way too tiny to draw conclusions (19% power). Flag as Underpowered Tiny Trial.',
        consultantHint:
          'Check the Power Meter—only 14 participants! Reject as Underpowered Tiny Trial.',
      },
    ],
  },

  // DAY 4: Viral Media Hype!
  {
    day: 4,
    title: 'Day 4: Viral Media Hype!',
    subtitle: 'Clickbait headlines are trending everywhere. Audit fast and protect truth!',
    pressure: 'viral_hype',
    secondsPerPaper: 28,
    papers: [
      {
        id: 'd4_p1',
        headline: 'Neon Socks Make Sprinters 30% Faster—Going Viral!',
        authors: 'TrendTrack Sports Blog',
        section: 'Viral Claims',
        summary:
          'Tested 22 sock colors, shoe laces, and warmups without pre-registration until neon lime hit p = 0.044.',
        sampleSize: 76,
        statisticalPower: 48,
        pValue: 0.044,
        preRegistered: false,
        variablesTested: 22,
        variableCells: makeVars(22, 17, 0.044),
        hiddenNegativeTrials: 0,
        replicatedLabs: 0,
        correctVerdict: 'reject_phacking',
        explanation:
          '22 variables tested without pre-registration—textbook viral p-hacking!',
        consultantHint:
          '22 variables tested with only 1 lucky hit! Flag as P-Hacking.',
        introConcept: 'viral_hype',
      },
      {
        id: 'd4_p2',
        headline: 'Alkaline Sparkling Water Raises IQ by 25 Points!',
        authors: 'FizzBrain Labs',
        section: 'Viral Claims',
        summary:
          'Submitted one small positive club trial while hiding 9 null trials in their corporate file drawer.',
        sampleSize: 190,
        statisticalPower: 68,
        pValue: 0.039,
        preRegistered: false,
        variablesTested: 2,
        variableCells: makeVars(2, 0, 0.039, ['Logic Test', 'Memory']),
        hiddenNegativeTrials: 9,
        replicatedLabs: 0,
        correctVerdict: 'reject_filedrawer',
        explanation:
          '9 hidden negative trials! That is massive File Drawer Bias.',
        consultantHint:
          '9 unpublished null studies are sitting in the File Drawer. Reject for File Drawer Bias!',
      },
      {
        id: 'd4_p3',
        headline: 'Peer Tutoring Pairs Boost 7th-Grade Fraction Mastery',
        authors: 'Dr. Samira Patel & Math Equity Team',
        section: 'Education',
        summary:
          'Large exploratory dataset (n = 540) with 2 clean outcomes and zero hidden trials, but not pre-registered yet.',
        sampleSize: 540,
        statisticalPower: 87,
        pValue: 0.005,
        preRegistered: false,
        variablesTested: 2,
        variableCells: makeVars(2, 0, 0.005, ['Fractions', 'Confidence']),
        hiddenNegativeTrials: 0,
        replicatedLabs: 1,
        correctVerdict: 'request_prereg',
        explanation:
          'Good sample and honest reporting, just needs Pre-Registration to lock in the hypothesis before confirmation.',
        consultantHint:
          'No p-hacking and no hidden trials—only Pre-Registration is missing. Request Pre-Registration!',
      },
      {
        id: 'd4_p4',
        headline: 'Cinnamon Tea Guarantees Zero Winter Colds!',
        authors: 'SpiceClub Micro-Trial',
        section: 'Viral Wellness',
        summary:
          'Tracked just 16 volunteers over two weeks; power meter sits deep in the red at 21%.',
        sampleSize: 16,
        statisticalPower: 21,
        pValue: 0.047,
        preRegistered: true,
        variablesTested: 1,
        variableCells: makeVars(1, 0, 0.047, ['Cold Days']),
        hiddenNegativeTrials: 0,
        replicatedLabs: 0,
        correctVerdict: 'reject_underpowered',
        explanation:
          'Only n = 16 participants cannot prove immunity to colds. Reject as Underpowered Tiny Trial.',
        consultantHint:
          'Tiny sample (n = 16) and red 21% Power Meter. Flag as Underpowered Tiny Trial!',
      },
      {
        id: 'd4_p5',
        headline: 'Structured Recess Games Improve Afternoon Classroom Focus',
        authors: 'Global Child Development Network',
        section: 'Child Development',
        summary:
          'Pre-registered study with n = 2,100 students replicated independently across 5 countries with full open data.',
        sampleSize: 2100,
        statisticalPower: 99,
        pValue: 0.001,
        preRegistered: true,
        variablesTested: 2,
        variableCells: makeVars(2, 0, 0.001, ['Focus Task', 'Mood']),
        hiddenNegativeTrials: 0,
        replicatedLabs: 5,
        correctVerdict: 'gold_seal',
        explanation:
          'Gold-standard meta-science: n = 2,100, pre-registered, open data, and 5 independent replications!',
        consultantHint:
          '99% Power and 5 independent replications—award the Replicated Gold Seal!',
      },
    ],
  },

  // DAY 5: Chief Editor's Grand Audit
  {
    day: 5,
    title: 'Day 5: Chief Editor Grand Audit',
    subtitle: 'Mixed pressure shift! Prove your mastery of the scientific method.',
    pressure: 'funding_panic',
    secondsPerPaper: 26,
    papers: [
      {
        id: 'd5_p1',
        headline: 'Community Tree Planting Cuts Neighborhood Asthma Visits',
        authors: 'Public Health Open Replication Project',
        section: 'Public Health',
        summary:
          'Pre-registered 3-city study (n = 3,400) independently replicated by 3 municipal health boards with open datasets.',
        sampleSize: 3400,
        statisticalPower: 99,
        pValue: 0.001,
        preRegistered: true,
        variablesTested: 1,
        variableCells: makeVars(1, 0, 0.001, ['Clinic Visits']),
        hiddenNegativeTrials: 0,
        replicatedLabs: 3,
        correctVerdict: 'gold_seal',
        explanation:
          'Massive sample, pre-registered, open reporting, and 3 independent replications. Replicated Gold Seal!',
        consultantHint:
          'A shining example of open science. Award the Replicated Gold Seal!',
      },
      {
        id: 'd5_p2',
        headline: 'Lavender Pencils Boost Essay Creativity 300%!',
        authors: 'AromaDesk Syndicate',
        section: 'Viral Claims',
        summary:
          'Measured 20 essay features without pre-registration; only "adjective count" crossed p = 0.046.',
        sampleSize: 88,
        statisticalPower: 51,
        pValue: 0.046,
        preRegistered: false,
        variablesTested: 20,
        variableCells: makeVars(20, 6, 0.046),
        hiddenNegativeTrials: 0,
        replicatedLabs: 0,
        correctVerdict: 'reject_phacking',
        explanation:
          '20 variables dredged for one lucky p = 0.046. Reject for P-Hacking!',
        consultantHint:
          '20 variables tested and not pre-registered—classic P-Hacking.',
      },
      {
        id: 'd5_p3',
        headline: 'Bilingual Storytime Accelerates Preschool Vocabulary Growth',
        authors: 'Dr. Clara Chen, Early Literacy Lab',
        section: 'Linguistics',
        summary:
          'Pre-registered trial with n = 710 families and clean results, awaiting a second independent research group.',
        sampleSize: 710,
        statisticalPower: 90,
        pValue: 0.004,
        preRegistered: true,
        variablesTested: 2,
        variableCells: makeVars(2, 0, 0.004, ['Vocab Size', 'Listening']),
        hiddenNegativeTrials: 0,
        replicatedLabs: 0,
        correctVerdict: 'request_replication',
        explanation:
          'Well-powered and pre-registered, just needs Independent Replication from another lab.',
        consultantHint:
          'Everything is strong except 0 independent replications. Request Independent Replication!',
      },
      {
        id: 'd5_p4',
        headline: 'Titanium Water Bottles Double Swim Endurance!',
        authors: 'HydroMetal Marketing Lab',
        section: 'Sports Tech',
        summary:
          'Submitted one swim-meet win while hiding 6 unpublished pool trials that showed zero difference.',
        sampleSize: 230,
        statisticalPower: 72,
        pValue: 0.032,
        preRegistered: false,
        variablesTested: 2,
        variableCells: makeVars(2, 0, 0.032, ['Lap Time', 'Recovery']),
        hiddenNegativeTrials: 6,
        replicatedLabs: 0,
        correctVerdict: 'reject_filedrawer',
        explanation:
          '6 hidden negative trials in the file drawer! Reject for File Drawer Bias.',
        consultantHint:
          '6 negative trials were hidden away. Flag for File Drawer Bias!',
      },
      {
        id: 'd5_p5',
        headline: 'Standing Desks Triple Reading Speed in One Day!',
        authors: 'QuickPosture Pilot',
        section: 'Ergonomics',
        summary:
          'Only n = 15 students participated in a single afternoon test (Power: 20%).',
        sampleSize: 15,
        statisticalPower: 20,
        pValue: 0.043,
        preRegistered: true,
        variablesTested: 1,
        variableCells: makeVars(1, 0, 0.043, ['Words/Min']),
        hiddenNegativeTrials: 0,
        replicatedLabs: 0,
        correctVerdict: 'reject_underpowered',
        explanation:
          'n = 15 is severely underpowered (20%). Flag as Underpowered Tiny Trial.',
        consultantHint:
          'Tiny sample size of 15 and red Power Meter. Reject as Underpowered Tiny Trial!',
      },
    ],
  },
];

// Procedural generator for Endless Mode (Day 6+)
export function buildDayConfig(day: number): DayConfig {
  if (day <= CAMPAIGN_DAYS.length) {
    return CAMPAIGN_DAYS[day - 1];
  }
  const pressure = day % 2 === 0 ? 'viral_hype' : 'funding_panic';
  const secondsPerPaper = Math.max(18, 28 - (day - 5) * 2);
  const archetypes: VerdictId[] = [
    'gold_seal',
    'reject_phacking',
    'reject_filedrawer',
    'reject_underpowered',
    'request_replication',
    'request_prereg',
  ];
  const topics = [
    'Solar Roof Tiles Cool Classrooms',
    'Oatmeal Breakfast Steadiness in Science Lab',
    'Hologram Notebooks Boost Spelling 400%',
    'Quiet Library Zones Aid Essay Focus',
    'Berry Smoothies Double Chess Elo',
    'Outdoor Sketching Lifts Botany Recall',
  ];

  const papers: PaperSubmission[] = [];
  for (let i = 0; i < 5; i++) {
    const verdict = archetypes[(day * 3 + i) % archetypes.length];
    const topic = topics[(day + i) % topics.length];
    const baseId = `d${day}_p${i + 1}`;
    if (verdict === 'gold_seal') {
      papers.push({
        id: baseId,
        headline: `${topic}: Multi-Lab Open Trial`,
        authors: 'Open Science Collaborative',
        section: 'Verified Meta-Science',
        summary: 'Pre-registered, well-powered study independently replicated across multiple institutions.',
        sampleSize: 950 + i * 180,
        statisticalPower: 94,
        pValue: 0.002,
        preRegistered: true,
        variablesTested: 1,
        variableCells: makeVars(1, 0, 0.002, ['Primary Outcome']),
        hiddenNegativeTrials: 0,
        replicatedLabs: 2 + (i % 3),
        correctVerdict: 'gold_seal',
        explanation: 'Large sample, pre-registered, no hidden trials, and independently replicated!',
        consultantHint: 'All statistical and replication criteria pass. Award the Gold Seal!',
      });
    } else if (verdict === 'reject_phacking') {
      papers.push({
        id: baseId,
        headline: `Miracle Claim: ${topic} by 350%!`,
        authors: 'ClickMetrics Lab',
        section: 'Trending Hype',
        summary: 'Tested 20 variables without pre-registration and promoted the single lucky p = 0.04 hit.',
        sampleSize: 80,
        statisticalPower: 50,
        pValue: 0.042,
        preRegistered: false,
        variablesTested: 20,
        variableCells: makeVars(20, (day + i * 5) % 20, 0.042),
        hiddenNegativeTrials: 0,
        replicatedLabs: 0,
        correctVerdict: 'reject_phacking',
        explanation: '20 variables tested without pre-registration—textbook P-Hacking!',
        consultantHint: 'Look at the 20-variable matrix: 19 misses and 1 lucky p < 0.05.',
      });
    } else if (verdict === 'reject_filedrawer') {
      papers.push({
        id: baseId,
        headline: `Breakthrough: ${topic} Every Single Time!`,
        authors: 'Selective Press Institute',
        section: 'Consumer Claims',
        summary: 'Published one positive test while locking 6 null studies away in the file drawer.',
        sampleSize: 240,
        statisticalPower: 73,
        pValue: 0.034,
        preRegistered: false,
        variablesTested: 2,
        variableCells: makeVars(2, 0, 0.034, ['Score', 'Time']),
        hiddenNegativeTrials: 6,
        replicatedLabs: 0,
        correctVerdict: 'reject_filedrawer',
        explanation: '6 hidden negative trials found—File Drawer Bias!',
        consultantHint: 'Check the File Drawer audit: 6 negative studies were hidden.',
      });
    } else if (verdict === 'reject_underpowered') {
      papers.push({
        id: baseId,
        headline: `Shocking Pilot: ${topic} Instantly!`,
        authors: 'MicroSample Notes',
        section: 'Pilot Reports',
        summary: 'Only 13 participants were tested in a single afternoon session.',
        sampleSize: 13,
        statisticalPower: 18,
        pValue: 0.044,
        preRegistered: true,
        variablesTested: 1,
        variableCells: makeVars(1, 0, 0.044, ['Outcome']),
        hiddenNegativeTrials: 0,
        replicatedLabs: 0,
        correctVerdict: 'reject_underpowered',
        explanation: 'Tiny sample (n = 13) with 18% statistical power. Reject as Underpowered Tiny Trial.',
        consultantHint: 'Sample size n = 13 is far too small—red Power Meter!',
      });
    } else if (verdict === 'request_replication') {
      papers.push({
        id: baseId,
        headline: `Promising Trial: ${topic}`,
        authors: 'Regional University Team',
        section: 'Applied Science',
        summary: 'Pre-registered with n = 720 and clean data, awaiting confirmation from a second lab.',
        sampleSize: 720,
        statisticalPower: 90,
        pValue: 0.005,
        preRegistered: true,
        variablesTested: 1,
        variableCells: makeVars(1, 0, 0.005, ['Primary Metric']),
        hiddenNegativeTrials: 0,
        replicatedLabs: 0,
        correctVerdict: 'request_replication',
        explanation: 'Strong single-lab study—request Independent Replication!',
        consultantHint: 'Solid sample and pre-registered, just needs a second independent lab.',
      });
    } else {
      papers.push({
        id: baseId,
        headline: `Exploratory Study: ${topic}`,
        authors: 'Civic Learning Collective',
        section: 'Exploratory Science',
        summary: 'Healthy sample (n = 480) and honest reporting, but not pre-registered yet.',
        sampleSize: 480,
        statisticalPower: 85,
        pValue: 0.008,
        preRegistered: false,
        variablesTested: 2,
        variableCells: makeVars(2, 0, 0.008, ['Primary', 'Secondary']),
        hiddenNegativeTrials: 0,
        replicatedLabs: 1,
        correctVerdict: 'request_prereg',
        explanation: 'Good sample and clean data, just missing Pre-Registration. Request Pre-Registration!',
        consultantHint: 'Only Pre-Registration is missing—ask them to pre-register a confirmatory test.',
      });
    }
  }

  return {
    day,
    title: `Day ${day}: Endless Editorial Shift`,
    subtitle: 'High-speed meta-science auditing under live press pressure.',
    pressure,
    secondsPerPaper,
    papers,
  };
}
