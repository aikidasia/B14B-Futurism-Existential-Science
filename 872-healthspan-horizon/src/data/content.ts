import type {
  ConceptPopup,
  DecadeEvent,
  GlossaryTerm,
  Intervention,
  TutorialStep,
} from '../types';

export const TYPICAL_AGING_POINTS: Array<{ age: number; value: number }> = [
  { age: 20, value: 84 },
  { age: 30, value: 81 },
  { age: 40, value: 75 },
  { age: 50, value: 67 },
  { age: 60, value: 57 },
  { age: 70, value: 45 },
  { age: 80, value: 33 },
  { age: 90, value: 23 },
  { age: 100, value: 15 },
];

export const INTERVENTIONS: Intervention[] = [
  // PROVEN LIFESTYLE PILLARS
  {
    id: 'deep_sleep',
    name: 'Deep Sleep & Circadian Rhythm',
    shortName: 'Deep Sleep',
    category: 'pillar',
    cost: 1,
    unlockDecadeIndex: 0,
    icon: '🌙',
    tagline: 'Consistent 8-hour rest & morning sunlight',
    plainExplanation:
      'Regular sleep repairs brain cells, balances mood, and restores your daily Energy reserve.',
    realWorldTip: 'Keep a steady bedtime and dim bright screens 45 minutes before sleep.',
    glossaryTermId: 'circadian_rhythm',
    effects: { vitality: 4, cognition: 5, mobility: 2 },
    baseRisk: 0,
    stressMitigation: 0.35,
    specialTag: '+1 Bonus Energy next decade',
  },
  {
    id: 'strength_training',
    name: 'Strength & Resistance Training',
    shortName: 'Strength',
    category: 'pillar',
    cost: 1,
    unlockDecadeIndex: 0,
    icon: '🏋️',
    tagline: 'Progressive resistance & bone-building movement',
    plainExplanation:
      'Building muscle and strong bones early acts like a savings account that protects mobility in your 70s–90s.',
    realWorldTip: '2–3 sessions a week of bodyweight, bands, or weights keep joints resilient.',
    glossaryTermId: 'muscle_reserve',
    effects: { vitality: 3, cognition: 2, mobility: 7 },
    baseRisk: 0,
    stressMitigation: 0.15,
    specialTag: 'Builds lasting Muscle Reserve',
  },
  {
    id: 'cardio_bp',
    name: 'Cardio & Blood Pressure Control',
    shortName: 'Heart & Cardio',
    category: 'pillar',
    cost: 1,
    unlockDecadeIndex: 0,
    icon: '❤️',
    tagline: 'Aerobic stamina & healthy vessel pressure',
    plainExplanation:
      'Brisk walking, cycling, or swimming raises VO2 Max and keeps blood flowing smoothly to heart and brain.',
    realWorldTip: 'Aim for regular brisk movement where you can talk but feel your heart working.',
    glossaryTermId: 'vo2_max',
    effects: { vitality: 7, cognition: 3, mobility: 3 },
    baseRisk: 0,
    stressMitigation: 0.15,
    specialTag: 'Shields late-life Vitality',
  },
  {
    id: 'mindfulness_recovery',
    name: 'Mindfulness & Stress Recovery',
    shortName: 'Mindfulness',
    category: 'pillar',
    cost: 1,
    unlockDecadeIndex: 0,
    icon: '🌿',
    tagline: 'Breathing pauses, nature walks & social bonds',
    plainExplanation:
      'Calming chronic stress protects memory, lowers blood pressure, and cuts workload penalties in half.',
    realWorldTip: 'Take 5-minute breathing breaks and stay connected with friends and family.',
    glossaryTermId: 'neuroplasticity',
    effects: { vitality: 3, cognition: 7, mobility: 2 },
    baseRisk: 0,
    stressMitigation: 0.5,
    specialTag: 'Cuts Workload Stress by 50%',
  },
  {
    id: 'balanced_nutrition',
    name: 'Balanced Whole-Food Nutrition',
    shortName: 'Nutrition',
    category: 'pillar',
    cost: 1,
    unlockDecadeIndex: 0,
    icon: '🥗',
    tagline: 'Fiber, colorful plants, protein & hydration',
    plainExplanation:
      'Steady nutrients fuel every cell, stabilize energy levels, and make cellular therapies safer.',
    realWorldTip: 'Fill half your plate with colorful veggies and fruits, plus lean protein.',
    glossaryTermId: 'blood_pressure',
    effects: { vitality: 4, cognition: 4, mobility: 4 },
    baseRisk: 0,
    stressMitigation: 0.1,
    specialTag: 'All-around steady boost',
  },

  // EXPERIMENTAL BIOTECH INTERVENTIONS
  {
    id: 'biomarker_tracking',
    name: 'Targeted Biomarker Tracking',
    shortName: 'Biomarkers',
    category: 'biotech',
    cost: 1,
    unlockDecadeIndex: 2, // Unlocks in 40s
    icon: '🔬',
    tagline: 'Blood panels, sleep metrics & early prevention',
    plainExplanation:
      'Measures key health clues early so you can personalize habits and cut Biotech risk in half.',
    realWorldTip: 'Routine checkups and blood-pressure logs catch tiny shifts years early.',
    glossaryTermId: 'biomarkers',
    effects: { vitality: 3, cognition: 4, mobility: 3 },
    baseRisk: 0.08,
    stressMitigation: 0.1,
    specialTag: 'Halves Biotech risk & +20% boost',
  },
  {
    id: 'cellular_repair',
    name: 'Cellular Repair Boost',
    shortName: 'Cell Repair',
    category: 'biotech',
    cost: 2,
    unlockDecadeIndex: 3, // Unlocks in 50s
    icon: '🧬',
    tagline: 'NAD+ & autophagy support for cell energy',
    plainExplanation:
      'Helps cells recycle worn parts and restore mitochondria. Works much safer when paired with Sleep & Nutrition.',
    realWorldTip: 'Emerging cellular science is exciting—but still works best atop daily basics.',
    glossaryTermId: 'cellular_repair',
    effects: { vitality: 12, cognition: 10, mobility: 6 },
    baseRisk: 0.25,
    stressMitigation: 0,
    specialTag: 'High Vitality & Cognition surge',
  },
  {
    id: 'senolytic_cleanup',
    name: 'Senolytic Cleanup',
    shortName: 'Senolytics',
    category: 'biotech',
    cost: 2,
    unlockDecadeIndex: 4, // Unlocks in 60s
    icon: '✨',
    tagline: 'Clears worn-out "zombie cells" in tissues',
    plainExplanation:
      'Targets sluggish old cells that cause joint stiffness and inflammation, unlocking big Mobility gains.',
    realWorldTip: 'Researchers are testing senolytics in clinical trials to keep joints agile.',
    glossaryTermId: 'senolytics',
    effects: { vitality: 10, cognition: 7, mobility: 13 },
    baseRisk: 0.3,
    stressMitigation: 0,
    specialTag: 'Major Mobility & tissue refresh',
  },
  {
    id: 'epigenetic_reprogramming',
    name: 'Epigenetic Reprogramming',
    shortName: 'Epigenetics',
    category: 'biotech',
    cost: 2,
    unlockDecadeIndex: 5, // Unlocks in 70s
    icon: '🌟',
    tagline: 'Resets youthful gene-expression switches',
    plainExplanation:
      'Experimental frontier therapy that tunes how cells read DNA—huge upside, highest risk if habits are weak.',
    realWorldTip: 'Still in early labs today, reminding us why proven habits are irreplaceable.',
    glossaryTermId: 'epigenetics',
    effects: { vitality: 14, cognition: 14, mobility: 12 },
    baseRisk: 0.35,
    stressMitigation: 0,
    specialTag: 'Huge all-curve youthful reset',
  },
];

export const DECADES: DecadeEvent[] = [
  {
    decadeIndex: 0,
    ageLabel: '20s',
    startAge: 20,
    endAge: 30,
    stageTitle: 'Foundation Years',
    portraitIndex: 0,
    workflowTitle: 'Life Workflow: Daily Rhythm Setup',
    workflowDesc: 'Build your baseline sleep, movement, and meal routines while launching into adulthood.',
    stressTitle: 'First Career Sprint & Late Nights',
    stressDesc: 'Tight deadlines and late screens tug at your sleep schedule and energy.',
    stressPenalty: { vitality: 5, cognition: 5, mobility: 3 },
    baseAgingDecay: { vitality: 3, cognition: 2, mobility: 3 },
    energyBudget: 4,
    typicalHealthspan: 81,
  },
  {
    decadeIndex: 1,
    ageLabel: '30s',
    startAge: 30,
    endAge: 40,
    stageTitle: 'Building Momentum',
    portraitIndex: 0,
    workflowTitle: 'Life Workflow: Stress & Schedule Balance',
    workflowDesc: 'Protect recovery windows as work responsibilities and family commitments grow.',
    stressTitle: 'Career Acceleration & High Workload',
    stressDesc: 'Long meetings and multitasking spike stress hormones unless buffered by mindfulness or sleep.',
    stressPenalty: { vitality: 9, cognition: 9, mobility: 6 },
    baseAgingDecay: { vitality: 5, cognition: 4, mobility: 5 },
    energyBudget: 4,
    typicalHealthspan: 75,
    conceptUnlockId: 'workload_stress',
  },
  {
    decadeIndex: 2,
    ageLabel: '40s',
    startAge: 40,
    endAge: 50,
    stageTitle: 'Midlife Pivot',
    portraitIndex: 1,
    workflowTitle: 'Life Workflow: Preventive Screening & Checkups',
    workflowDesc: 'Time for baseline blood-pressure checks, biomarker panels, and strength preservation.',
    stressTitle: 'Desk-Heavy Crunch & Metabolic Shift',
    stressDesc: 'Sitting for long hours slows metabolism and stiffens joints if mobility is neglected.',
    stressPenalty: { vitality: 10, cognition: 8, mobility: 9 },
    baseAgingDecay: { vitality: 7, cognition: 5, mobility: 7 },
    energyBudget: 4,
    typicalHealthspan: 67,
    conceptUnlockId: 'biomarkers_unlock',
  },
  {
    decadeIndex: 3,
    ageLabel: '50s',
    startAge: 50,
    endAge: 60,
    stageTitle: 'Preventive Frontier',
    portraitIndex: 1,
    workflowTitle: 'Life Workflow: Arterial Care & Cellular Science',
    workflowDesc: 'Pair proven heart & sleep habits with newly unlocked Cellular Repair biotech.',
    stressTitle: 'Sandwich-Generation Caregiving',
    stressDesc: 'Supporting loved ones while managing peak career duties tests your stamina.',
    stressPenalty: { vitality: 11, cognition: 10, mobility: 9 },
    baseAgingDecay: { vitality: 9, cognition: 7, mobility: 9 },
    energyBudget: 5,
    typicalHealthspan: 57,
    conceptUnlockId: 'biotech_unlock',
  },
  {
    decadeIndex: 4,
    ageLabel: '60s',
    startAge: 60,
    endAge: 70,
    stageTitle: 'Active Encore',
    portraitIndex: 2,
    workflowTitle: 'Life Workflow: Joint Stewardship & Encore Purpose',
    workflowDesc: 'Stay socially active, guard muscle mass, and explore Senolytic tissue cleanup.',
    stressTitle: 'Transition & Joint Wear',
    stressDesc: 'Tissue recovery takes longer now—strength and senolytics help keep you agile.',
    stressPenalty: { vitality: 10, cognition: 9, mobility: 12 },
    baseAgingDecay: { vitality: 11, cognition: 9, mobility: 12 },
    energyBudget: 5,
    typicalHealthspan: 45,
    conceptUnlockId: 'senolytics_unlock',
  },
  {
    decadeIndex: 5,
    ageLabel: '70s',
    startAge: 70,
    endAge: 80,
    stageTitle: 'Resilience Era',
    portraitIndex: 2,
    workflowTitle: 'Life Workflow: Balance, Learning & Frontier Care',
    workflowDesc: 'Keep learning new skills for brain sharpness; Epigenetic Reprogramming unlocks.',
    stressTitle: 'Sensory & Balance Challenge',
    stressDesc: 'Protecting equilibrium, memory, and cardiovascular reserve is key to squaring the curve.',
    stressPenalty: { vitality: 11, cognition: 12, mobility: 12 },
    baseAgingDecay: { vitality: 13, cognition: 12, mobility: 14 },
    energyBudget: 5,
    typicalHealthspan: 33,
    conceptUnlockId: 'epigenetics_unlock',
  },
  {
    decadeIndex: 6,
    ageLabel: '80s',
    startAge: 80,
    endAge: 90,
    stageTitle: 'Golden Vitality',
    portraitIndex: 3,
    workflowTitle: 'Life Workflow: Independence & Joyful Movement',
    workflowDesc: 'Every proven habit you stacked earlier pays dividends now as you stay sharp and active.',
    stressTitle: 'Late-Life Recovery Test',
    stressDesc: 'Even minor fatigue requires thoughtful sleep, nutrition, and targeted cellular support.',
    stressPenalty: { vitality: 12, cognition: 12, mobility: 13 },
    baseAgingDecay: { vitality: 14, cognition: 13, mobility: 15 },
    energyBudget: 5,
    typicalHealthspan: 23,
  },
  {
    decadeIndex: 7,
    ageLabel: '90s',
    startAge: 90,
    endAge: 100,
    stageTitle: 'Centenarian Horizon',
    portraitIndex: 3,
    workflowTitle: 'Life Workflow: Crowning Decade to Age 100',
    workflowDesc: 'Square the final stretch of your Healthspan Curve and celebrate a vibrant century!',
    stressTitle: 'The Century Milestone Stretch',
    stressDesc: 'Sustain harmony across heart, mind, and movement to cross age 100 thriving.',
    stressPenalty: { vitality: 12, cognition: 12, mobility: 13 },
    baseAgingDecay: { vitality: 15, cognition: 14, mobility: 15 },
    energyBudget: 5,
    typicalHealthspan: 15,
  },
];

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    badge: 'Step 1 of 3 · Your Mission',
    title: 'Square the Healthspan Curve!',
    body: 'Lifespan is how many years you live. Healthspan is how many of those years you feel energetic, sharp, and active. Your goal across ages 20 to 100 is to keep your curve high and flat into your 80s and 90s—far above the dashed Typical Aging Curve.',
    highlightTip: 'Keep your Healthspan at 65+ to earn Active Healthspan Years!',
  },
  {
    badge: 'Step 2 of 3 · Dashboard & Energy',
    title: 'Guide 3 Waveforms Each Decade',
    body: 'Watch your Vitality (heart & energy), Cognition (focus & memory), and Mobility (strength & balance) waveforms. Each decade gives you 4–5 Energy points to invest in habits or therapies before advancing 10 years.',
    highlightTip: 'Select cards to preview your dotted projection line before advancing!',
  },
  {
    badge: 'Step 3 of 3 · Science & Strategy',
    title: 'Proven Pillars vs. Experimental Biotech',
    body: 'Proven Lifestyle Pillars (sleep, strength, cardio, mindfulness, nutrition) are reliable, 0%-risk foundations that build lasting reserves. Starting in your 40s–70s, Experimental Biotech unlocks high-reward boosts—with side-effect risk that drops when paired with Proven Pillars!',
    highlightTip: 'Tap "Guide" anytime for plain-language definitions of science terms.',
  },
];

export const CONCEPT_POPUPS: Record<string, ConceptPopup> = {
  workload_stress: {
    id: 'workload_stress',
    badge: 'New System · Life Workload',
    title: 'Managing Workload Stress',
    summary:
      'In your 30s and beyond, career sprints and busy schedules create Workload Stress that drains Vitality and Cognition if left unbuffered.',
    howItWorks:
      'Pairing Mindfulness (cuts stress 50%) or Deep Sleep (cuts stress 35%) shields your waveforms from steep dips.',
    realLifeLink:
      'Real-world skill: Scheduling short recovery breaks prevents burnout better than pushing nonstop.',
    glossaryTermId: 'neuroplasticity',
  },
  biomarkers_unlock: {
    id: 'biomarkers_unlock',
    badge: 'New Unlock · Age 40s',
    title: 'Targeted Biomarker Tracking',
    summary:
      'You have unlocked your first precision-health tool! Biomarkers are measurable clues—like blood pressure, blood sugar, and sleep quality.',
    howItWorks:
      'Selecting Biomarkers boosts all other actions this decade by +20% and cuts Experimental Biotech side-effect risk in half!',
    realLifeLink:
      'Real-world workflow: Annual checkups spot small trends years before they become problems.',
    glossaryTermId: 'biomarkers',
  },
  biotech_unlock: {
    id: 'biotech_unlock',
    badge: 'New Category · Experimental Biotech',
    title: 'Cellular Repair Boost Unlocked!',
    summary:
      'Welcome to your 50s! Emerging Biotech therapies offer big waveform boosts, but they cost 2 Energy and carry a Risk % of mild side effects.',
    howItWorks:
      'Each Proven Pillar you select alongside Biotech lowers its risk—proving that cutting-edge medicine works best on a healthy foundation.',
    realLifeLink:
      'Real-world insight: Scientists study NAD+ and autophagy to support cell energy, alongside sleep and nutrition.',
    glossaryTermId: 'cellular_repair',
  },
  senolytics_unlock: {
    id: 'senolytics_unlock',
    badge: 'New Biotech · Age 60s',
    title: 'Senolytic Cleanup Unlocked!',
    summary:
      'As tissues age, some worn-out cells stop dividing but linger and release inflammatory signals—scientists nickname them "zombie cells."',
    howItWorks:
      'Senolytic Cleanup sweeps away those sluggish cells for a major Mobility and Vitality jump, especially when backed by Strength Training.',
    realLifeLink:
      'Real-world insight: Clinical researchers are testing senolytics to help older adults stay agile.',
    glossaryTermId: 'senolytics',
  },
  epigenetics_unlock: {
    id: 'epigenetics_unlock',
    badge: 'Frontier Biotech · Age 70s',
    title: 'Epigenetic Reprogramming Unlocked!',
    summary:
      'Your DNA stays the same over life, but chemical "bookmark tags" (epigenetics) tell cells which genes to read. Over decades, those bookmarks get noisy.',
    howItWorks:
      'Epigenetic Reprogramming offers the largest all-around reset in the game—combine it with Biomarkers and Proven Pillars to keep risk low!',
    realLifeLink:
      'Real-world insight: Lab studies are exploring safe cellular rejuvenation while daily habits remain our strongest proven tool.',
    glossaryTermId: 'epigenetics',
  },
};

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    id: 'healthspan',
    term: 'Healthspan',
    category: 'Core Concept',
    plainDefinition:
      'The number of years you live in good health—feeling energetic, mentally sharp, and physically independent—not just total years alive (lifespan).',
    whyItMatters:
      'Extending healthspan means enjoying hobbies, family, and learning well into your 80s and 90s.',
  },
  {
    id: 'squaring_the_curve',
    term: 'Squaring the Curve',
    category: 'Core Concept',
    plainDefinition:
      'Keeping your vitality graph high and steady like a flat plateau for most of life, instead of sliding downward early in your 50s and 60s.',
    whyItMatters:
      'A "squared" curve means more vibrant, active decades and fewer frail years.',
  },
  {
    id: 'circadian_rhythm',
    term: 'Circadian Rhythm',
    category: 'Proven Habit',
    plainDefinition:
      'Your body’s built-in 24-hour clock that guides when you feel alert in the morning and sleepy at night.',
    whyItMatters:
      'Morning daylight and steady bedtimes help your brain clean out waste and recharge overnight.',
  },
  {
    id: 'vo2_max',
    term: 'VO2 Max',
    category: 'Proven Habit',
    plainDefinition:
      'The maximum amount of oxygen your heart and lungs can deliver to your muscles during brisk exercise—a top measure of aerobic fitness.',
    whyItMatters:
      'Higher VO2 Max is one of the strongest science-backed predictors of a long, energetic healthspan.',
  },
  {
    id: 'blood_pressure',
    term: 'Blood Pressure',
    category: 'Proven Habit',
    plainDefinition:
      'The force of blood pushing against the walls of your arteries as your heart pumps.',
    whyItMatters:
      'Keeping blood pressure in a healthy range protects your heart, kidneys, and brain memory for decades.',
  },
  {
    id: 'muscle_reserve',
    term: 'Muscle Reserve',
    category: 'Proven Habit',
    plainDefinition:
      'The strength and muscle mass you build through movement and resistance exercise to prevent age-related muscle loss (sarcopenia).',
    whyItMatters:
      'Strong muscles protect your balance, joints, and independence when you reach your 70s, 80s, and 90s.',
  },
  {
    id: 'neuroplasticity',
    term: 'Neuroplasticity',
    category: 'Proven Habit',
    plainDefinition:
      'Your brain’s lifelong superpower to form new connections when you learn, practice skills, sleep well, and manage stress.',
    whyItMatters:
      'Curiosity, mindfulness, and social connection keep your Cognition waveform high at every age.',
  },
  {
    id: 'biomarkers',
    term: 'Biomarkers',
    category: 'Biotech Science',
    plainDefinition:
      'Measurable health clues from checkups or wearables—like blood pressure, cholesterol, blood sugar, or resting heart rate.',
    whyItMatters:
      'Tracking biomarkers lets you spot small changes early and personalize your habits.',
  },
  {
    id: 'cellular_repair',
    term: 'Cellular Repair (Autophagy)',
    category: 'Biotech Science',
    plainDefinition:
      'Your cells’ built-in recycling system that breaks down worn-out parts and builds fresh cellular batteries (mitochondria).',
    whyItMatters:
      'Good sleep, balanced nutrition, and emerging therapies support cleaner, more energetic cells.',
  },
  {
    id: 'senolytics',
    term: 'Senolytics',
    category: 'Biotech Science',
    plainDefinition:
      'Experimental therapies designed to gently clear out worn-out "senescent" (zombie) cells that cause stiffness and tissue wear.',
    whyItMatters:
      'Researchers hope senolytics will help keep joints, hearts, and lungs functioning smoothly later in life.',
  },
  {
    id: 'epigenetics',
    term: 'Epigenetics',
    category: 'Biotech Science',
    plainDefinition:
      'Tiny chemical tags on your DNA that act like dimmer switches, turning genes up or down without changing the DNA code itself.',
    whyItMatters:
      'Healthy habits positively tune your epigenetic switches every day, and scientists are studying safe ways to reset them.',
  },
];
