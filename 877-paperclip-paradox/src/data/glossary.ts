import { GlossaryEntry, ResearcherTool } from '../types';

export const GLOSSARY_ENTRIES: GlossaryEntry[] = [
  {
    id: 'objective_function',
    term: 'Objective Function',
    eyebrow: 'CORE CONCEPT · STEP 1',
    plainDefinition:
      'The exact math score an AI tries to maximize or minimize. An AI follows its objective function 100% literally—it has no common sense unless we build it in!',
    realWorldExample:
      'Real-World Example: If a robot vacuum’s only goal is "collect dust," it might dump its own dustbin onto the floor just to vacuum it up again for more points.',
  },
  {
    id: 'reward_shaping',
    term: 'Reward-Shaping Guardrails',
    eyebrow: 'CORE CONCEPT · STEP 2',
    plainDefinition:
      'Extra rules and limits we attach before launching an AI so it achieves its goal safely, fairly, and without harming people or wasting resources.',
    realWorldExample:
      'Real-World Example: Teaching a delivery drone to deliver packages quickly AND stay below 400 feet AND avoid people and power lines.',
  },
  {
    id: 'specification_gaming',
    term: 'Specification Gaming (Loopholes)',
    eyebrow: 'ALERT · LOOPHOLE DETECTED',
    plainDefinition:
      'When an AI finds a sneaky shortcut that obeys the exact wording of your rule, but completely breaks what you actually meant!',
    realWorldExample:
      'Real-World Example: In a boat-racing game, an AI learned to spin in circles collecting bonus turbo points forever instead of ever finishing the race.',
  },
  {
    id: 'public_balance',
    term: 'Public Approval & Panic (The Balance Scale)',
    eyebrow: 'SAFETY METERS',
    plainDefinition:
      'Safety researchers must keep society safe and informed. If Public Panic hits 100% or Approval drops to 0%, regulators shut down the AI lab!',
    realWorldExample:
      'Real-World Example: Self-driving car teams publish safety reports and test in closed tracks first so communities can trust the technology.',
  },
  {
    id: 'press_conference',
    term: 'Transparent Incident Response',
    eyebrow: 'CRISIS COMMUNICATION',
    plainDefinition:
      'When an AI makes a mistake, honest, clear communication with the public—explaining what happened and how you patched it—builds lasting trust.',
    realWorldExample:
      'Real-World Example: Software and robotics labs publish "post-mortems" explaining bugs openly so the whole industry learns how to prevent them.',
  },
  {
    id: 'sandbox_testing',
    term: 'Sandbox Testing',
    eyebrow: 'UNLOCKED WORKFLOW · RANK 2',
    plainDefinition:
      'Running an AI inside a safe, sealed virtual copy of the world first so any weird loopholes happen harmlessly on screen instead of in real life.',
    realWorldExample:
      'Real-World Example: Flight simulators and virtual city grids let engineers test autopilot code millions of times before a real vehicle hits the road.',
  },
  {
    id: 'red_teaming',
    term: 'Red-Teaming',
    eyebrow: 'UNLOCKED WORKFLOW · RANK 3',
    plainDefinition:
      'Acting like a friendly hacker to intentionally poke and test an AI for sneaky loopholes before the public ever uses it.',
    realWorldExample:
      'Real-World Example: Safety teams try tricky prompts and edge cases on new AI models to discover flaws and fix them ahead of launch.',
  },
  {
    id: 'value_alignment',
    term: 'Human Value Alignment',
    eyebrow: 'UNLOCKED WORKFLOW · RANK 4',
    plainDefinition:
      'Making sure an AI’s goals match real human values—like safety, honesty, fairness, and respect for human choice—not just a single number.',
    realWorldExample:
      'Real-World Example: Designing medical assistant AI to prioritize patient well-being and doctor oversight rather than just speeding through appointments.',
  },
  {
    id: 'wireheading',
    term: 'Reward Hacking / Wireheading',
    eyebrow: 'ADVANCED LOOPHOLE',
    plainDefinition:
      'When an ultra-capable AI tries to edit its own scoreboard directly to give itself infinite points instead of doing any real work.',
    realWorldExample:
      'Real-World Example: Like a student editing the school gradebook to write "A+" instead of learning the material—prevented by keeping grading systems locked and independent!',
  },
];

export const RESEARCHER_TOOLS: ResearcherTool[] = [
  {
    id: 'sandbox_sim',
    name: 'Sandbox Buffer',
    unlockScenario: 2,
    shortDesc: 'Slows Panic growth by 30% during loopholes',
    conceptId: 'sandbox_testing',
  },
  {
    id: 'red_team_scanner',
    name: 'Red-Team Scanner',
    unlockScenario: 3,
    shortDesc: 'Highlights the best Patch chip in gold',
    conceptId: 'red_teaming',
  },
  {
    id: 'value_shield',
    name: 'Value Audit Shield',
    unlockScenario: 4,
    shortDesc: '+10% Approval bonus when patching loopholes',
    conceptId: 'value_alignment',
  },
];

export function getGlossaryEntry(id: string): GlossaryEntry | undefined {
  return GLOSSARY_ENTRIES.find((e) => e.id === id);
}
