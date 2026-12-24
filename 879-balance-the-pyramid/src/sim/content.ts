import type { NationProfile, WizardEvent } from '../types';

export const NATION_PROFILES: NationProfile[] = [
  {
    id: 'savanna',
    name: 'Savanna Republic',
    subtitle: 'Stage 1 — Full 4-Stage Journey',
    difficulty: 'Guided',
    startYear: 1950,
    startStage: 1,
    initialPopulationM: 42,
    globalScaleFactor: 0.098, // Peaks and levels off near ~10.1B global equivalent
    initialFertility: 6.1,
    initialLifeExpectancy: 48,
    initialHealthIndex: 22,
    initialEduIndex: 18,
    initialPensionIndex: 45,
    initialEconIndex: 24,
    initialBudget: { healthcare: 30, education: 25, pensions: 15, economy: 30 },
    cohortShape: 'triangle',
    description:
      'Start in 1950 with ~6 kids per family and a classic wide-base triangle. Guide the full transition all the way to Stage 4 stability!',
  },
  {
    id: 'monsoon',
    name: 'Monsoon Delta',
    subtitle: 'Stage 2 — Youth Boom Challenge',
    difficulty: 'Balanced',
    startYear: 1975,
    startStage: 2,
    initialPopulationM: 96,
    globalScaleFactor: 0.068, // Climbs through youth boom and peaks near ~10.2B
    initialFertility: 4.9,
    initialLifeExpectancy: 61,
    initialHealthIndex: 52,
    initialEduIndex: 34,
    initialPensionIndex: 42,
    initialEconIndex: 38,
    initialBudget: { healthcare: 26, education: 34, pensions: 12, economy: 28 },
    cohortShape: 'youth_boom',
    description:
      'Child survival has jumped! A massive wave of young students is filling classrooms. Balance school funding to unlock the Demographic Dividend.',
  },
  {
    id: 'harbor',
    name: 'Northern Harbor',
    subtitle: 'Stage 3 — Aging Crunch Challenge',
    difficulty: 'Challenge',
    startYear: 2005,
    startStage: 3,
    initialPopulationM: 68,
    globalScaleFactor: 0.132, // Stabilizes right around ~10.0B global equivalent
    initialFertility: 2.5,
    initialLifeExpectancy: 74,
    initialHealthIndex: 76,
    initialEduIndex: 72,
    initialPensionIndex: 54,
    initialEconIndex: 66,
    initialBudget: { healthcare: 24, education: 24, pensions: 26, economy: 26 },
    cohortShape: 'maturing',
    description:
      'Families now average ~2.5 kids and seniors are living much longer. Prepare pensions and healthcare before the aging crunch arrives!',
  },
];

export interface TutorialStep {
  step: number;
  title: string;
  body: string;
  highlight: 'pyramid' | 'controls' | 'toolkit';
}

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    step: 1,
    title: 'Welcome, Global Demographer!',
    body: 'Look at the Population Pyramid on the left. Each bar shows an age group: Youth (0–14) in amber, Working Adults (15–64) in teal, and Seniors (65+) in indigo. Right now it is a wide triangle — your mission is to guide it smoothly into a stable Stage 4 rectangle!',
    highlight: 'pyramid',
  },
  {
    step: 2,
    title: 'Steer With Your National Budget',
    body: 'Use the 4 budget sliders to invest in Healthcare (saves children & extends life), Education (empowers women & lowers family size from ~6 to ~2 kids), Pensions (supports seniors), and Economy (funds your budget). Press Play or Step +10 Years to watch time flow!',
    highlight: 'controls',
  },
  {
    step: 3,
    title: 'Handle Squeezes & Stabilize at ~10 Billion',
    body: 'Big youth booms can strain schools, and aging societies can squeeze pensions. Use Prioritize Core Schools, Catch-Up Grants, and Intensive Student Support to stay on track. Reach Stage 4 and hold steady for 10 years to prove why global population peaks near 10 billion!',
    highlight: 'toolkit',
  },
];

export const WIZARD_EVENTS: Record<string, WizardEvent> = {
  stage_2: {
    id: 'stage_2',
    badge: 'STAGE 2 REACHED',
    title: 'Early Expanding: The Youth Boom!',
    summary:
      'Great work on Healthcare! Better medicine, vaccines, and clean water mean far more children survive to adulthood. Because families still have ~4–5 kids at first, the bottom of your pyramid grows wide and tall.',
    keyTakeaway:
      'Population grows fastest in Stage 2—not because people have MORE kids, but because more children survive and live longer!',
    actionTip:
      'Boost Education & Women’s Empowerment now so classrooms keep up with the Youth Boom and families can choose smaller sizes.',
    accent: 'amber',
  },
  stage_3: {
    id: 'stage_3',
    badge: 'STAGE 3 REACHED',
    title: 'Late Expanding: The Demographic Dividend!',
    summary:
      'As women’s education and family planning rise, average family size is falling rapidly toward ~2 kids! Meanwhile, that earlier Youth Boom has grown into a huge, educated Working-Age (15–64) generation.',
    keyTakeaway:
      'When most citizens are working-age adults with fewer dependents, nations enjoy a "Demographic Dividend"—a golden window of rapid economic growth!',
    actionTip:
      'Keep Education strong, invest in Economy for jobs, and start building up Senior Pensions before this large workforce retires.',
    accent: 'teal',
  },
  stage_4: {
    id: 'stage_4',
    badge: 'STAGE 4 REACHED',
    title: 'Low Stationary: Replacement Fertility (~2.1) & Aging Society',
    summary:
      'Your nation has reached ~2 kids per family ("Replacement Fertility")! Notice how your pyramid has transformed from a triangle into a steady rectangle, and the S-curve is leveling off instead of growing forever.',
    keyTakeaway:
      'Every region on Earth follows this 4-stage transition—which is why global population is projected to peak and level off around 10 billion!',
    actionTip:
      'Keep Pensions & Healthcare well-funded for your growing 65+ cohort and hold steady for 10 years to complete the Stabilization Milestone!',
    accent: 'indigo',
  },
  school_squeeze: {
    id: 'school_squeeze',
    badge: 'BUDGET SQUEEZE',
    title: 'Youth Boom School Strain!',
    summary:
      'So many children are entering school age at once that classrooms and teachers are stretched thin. If Education falls behind, literacy slows down and the transition stalls.',
    keyTakeaway:
      'During a Youth Boom, smart demographers protect core school resources instead of cutting education.',
    actionTip:
      'Try toggling "Prioritize Core Schools" or activating "Intensive Student Support" / "Catch-Up Grants" to recover momentum!',
    accent: 'coral',
  },
  pension_squeeze: {
    id: 'pension_squeeze',
    badge: 'AGING CRUNCH',
    title: 'Senior Pension Crunch!',
    summary:
      'More citizens are living happily past 65, while fewer young workers enter the job market each year. Your Senior Dependency Ratio is climbing and pension funds are under pressure.',
    keyTakeaway:
      'An aging society is a sign of success (longer lives!), but it requires shifting budget share toward Senior Pensions and Healthcare.',
    actionTip:
      'Shift more budget into Senior Pensions & Care and use a Catch-Up Grant if your reserve runs low.',
    accent: 'indigo',
  },
};

export const GLOSSARY_TOOLTIPS: Record<string, { title: string; text: string }> = {
  pyramid: {
    title: 'Population Pyramid',
    text: 'A snapshot of a nation’s ages! Wide bottom = lots of kids (fast growth). Rectangular shape = balanced ages (stable population).',
  },
  scurve: {
    title: 'The S-Curve & 10B Peak',
    text: 'Population doesn’t grow forever. It curves up during Stage 2–3, then flattens into an "S" shape in Stage 4—leveling off globally around ~10 billion.',
  },
  fertility: {
    title: 'Fertility Rate (Kids / Family)',
    text: 'The average number of children per woman. At ~2.1 kids ("Replacement Rate"), each generation simply replaces itself and population stabilizes.',
  },
  vital_rates: {
    title: 'Birth & Death Rates',
    text: 'Measured per 1,000 people each year. Population grows when Births are higher than Deaths, and stabilizes when both become low and equal.',
  },
  healthcare: {
    title: 'Healthcare & Child Survival',
    text: 'Funds vaccines, clinics, and clean water. Cuts child mortality fast (Stage 1 → 2) and raises life expectancy for all ages.',
  },
  education: {
    title: 'Education & Women’s Empowerment',
    text: 'Funds schools, girls’ education, and family planning. The #1 driver that shifts family size from ~6 kids down to ~2 kids (Stage 2 → 3 → 4).',
  },
  pensions: {
    title: 'Senior Pensions & Care',
    text: 'Supports retired citizens aged 65+. Essential in Stage 3–4 as people live longer and the pyramid becomes a rectangle.',
  },
  economy: {
    title: 'Economy & Infrastructure',
    text: 'Builds jobs, transit, and clean energy. Turns a large Working-Age cohort (15–64) into stronger tax revenue and higher fiscal reserves.',
  },
  core_schools: {
    title: 'Prioritize Core Schools',
    text: 'Focuses school funding on essential classrooms & literacy during tight budgets—cutting School Strain by 35% with minimal side effects.',
  },
  catch_up: {
    title: 'Catch-Up Grants',
    text: 'Targeted emergency investment that rapidly boosts Healthcare & Education momentum and relieves national strain.',
  },
  student_support: {
    title: 'Intensive Student Support',
    text: 'Tutoring, scholarships, and teacher coaching that accelerates literacy, cuts School Strain, and boosts future workforce readiness.',
  },
  dependency: {
    title: 'Dependency Ratio',
    text: 'How many Youth (0–14) or Seniors (65+) rely on every 100 Working-Age adults (15–64). Helps governments plan schools and pensions!',
  },
  dividend: {
    title: 'Demographic Dividend',
    text: 'A boost to economic growth when a large, educated Working-Age generation outnumbers dependents during Stage 3.',
  },
  solvency: {
    title: 'Pension Sustainability Forecast',
    text: 'Estimates how many years current pension funding and working-age tax payers can comfortably support the 65+ cohort.',
  },
};
