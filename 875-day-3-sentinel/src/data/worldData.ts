import { ConceptKey, GlossaryEntry, HubConfig, TraitInfo, TutorialStepInfo } from '../types';

export const HUB_CONFIGS: HubConfig[] = [
  {
    id: 'nyc',
    name: 'New York',
    region: 'North America',
    nx: 0.275,
    ny: 0.355,
    neighbors: ['mex', 'lon', 'sao'],
  },
  {
    id: 'mex',
    name: 'Mexico City',
    region: 'Central America',
    nx: 0.205,
    ny: 0.455,
    neighbors: ['nyc', 'sao'],
  },
  {
    id: 'sao',
    name: 'São Paulo',
    region: 'South America',
    nx: 0.365,
    ny: 0.665,
    neighbors: ['nyc', 'mex', 'lag', 'lon'],
  },
  {
    id: 'lon',
    name: 'London',
    region: 'Western Europe',
    nx: 0.485,
    ny: 0.285,
    neighbors: ['nyc', 'fra', 'lag', 'sao'],
  },
  {
    id: 'fra',
    name: 'Frankfurt',
    region: 'Central Europe',
    nx: 0.542,
    ny: 0.322,
    neighbors: ['lon', 'cai', 'mum'],
  },
  {
    id: 'lag',
    name: 'Lagos',
    region: 'West Africa',
    nx: 0.505,
    ny: 0.525,
    neighbors: ['lon', 'sao', 'cai', 'nai'],
  },
  {
    id: 'cai',
    name: 'Cairo',
    region: 'MENA',
    nx: 0.575,
    ny: 0.41,
    neighbors: ['fra', 'lag', 'nai', 'mum'],
  },
  {
    id: 'nai',
    name: 'Nairobi',
    region: 'East Africa',
    nx: 0.595,
    ny: 0.565,
    neighbors: ['lag', 'cai', 'mum'],
  },
  {
    id: 'mum',
    name: 'Mumbai',
    region: 'South Asia',
    nx: 0.695,
    ny: 0.455,
    neighbors: ['fra', 'cai', 'nai', 'sin'],
  },
  {
    id: 'sin',
    name: 'Singapore',
    region: 'SE Asia',
    nx: 0.78,
    ny: 0.55,
    neighbors: ['mum', 'tok', 'syd'],
  },
  {
    id: 'tok',
    name: 'Tokyo',
    region: 'East Asia',
    nx: 0.885,
    ny: 0.375,
    neighbors: ['sin', 'syd', 'nyc'],
  },
  {
    id: 'syd',
    name: 'Sydney',
    region: 'Oceania',
    nx: 0.905,
    ny: 0.715,
    neighbors: ['sin', 'tok'],
  },
];

export const TRAITS: TraitInfo[] = [
  {
    id: 'spike_a',
    name: 'Spike-A',
    shortDesc: 'Targets outer surface proteins used to enter cells.',
  },
  {
    id: 'capsid_b',
    name: 'Capsid-B',
    shortDesc: 'Recognizes the protective inner protein shell.',
  },
  {
    id: 'envelope_c',
    name: 'Envelope-C',
    shortDesc: 'Blocks the lipid coat around respiratory viruses.',
  },
  {
    id: 'drift_x',
    name: 'Drift-X',
    shortDesc: 'Counters rapid surface mutations that dodge older shots.',
  },
  {
    id: 'thermal_shield',
    name: 'Thermal-Shield',
    shortDesc: 'Stabilizes protection against heat-tolerant strains.',
  },
];

export const GLOSSARY: Record<ConceptKey, GlossaryEntry> = {
  wastewater: {
    key: 'wastewater',
    title: 'Wastewater Monitoring',
    plainExplanation:
      'People shed tiny traces of viruses in bathroom water days before they feel sick or visit a clinic. Testing city wastewater at major travel hubs acts like an early-warning radar—spotting a brand-new outbreak at Day 3 instead of Day 45!',
    realWorldLink:
      'Real-World Connection: Public health teams around the world sample airport and city wastewater to catch outbreaks weeks before hospital emergency rooms fill up.',
  },
  metagenomics: {
    key: 'metagenomics',
    title: 'Metagenomics',
    plainExplanation:
      'Instead of testing for only one known germ at a time, metagenomics reads all the genetic blueprints in a water sample at once. That lets scientists spot brand-new viruses they have never seen before.',
    realWorldLink:
      'Real-World Connection: Automated DNA/RNA sequencers scan millions of genetic fragments in hours to flag unusual biological signals.',
  },
  diagnostics: {
    key: 'diagnostics',
    title: 'Point-of-Care Diagnostics',
    plainExplanation:
      'Fast, portable tests run right at clinics or transit hubs give answers in minutes instead of waiting weeks for a distant lab. Running diagnostics identifies the strain and earns Research Points (RP).',
    realWorldLink:
      'Real-World Connection: Rapid molecular swabs and CRISPR-based test strips let doctors isolate cases and pick the right medicine on the spot.',
  },
  modular_vaccine: {
    key: 'modular_vaccine',
    title: 'Modular Platform Vaccine',
    plainExplanation:
      'Think of a modular vaccine like a snap-together blueprint! Scientists keep a safe, pre-tested delivery shell ready in advance, and simply swap in the matching genetic piece for a new virus to build regional immunity fast.',
    realWorldLink:
      'Real-World Connection: mRNA and viral-vector platforms can be updated in days once a new virus sequence is read—turning years of work into rapid response.',
  },
  mutation_pressure: {
    key: 'mutation_pressure',
    title: 'Mutation Pressure',
    plainExplanation:
      'When a virus multiplies across many people, tiny random copying mistakes ("mutations") can help it slip past older vaccines. Open the Vaccine Lab to snap in the new matching trait, and spend banked Research Points (RP) to instantly upgrade regional immunity!',
    realWorldLink:
      'Real-World Connection: Genomic surveillance tracks new variants in real time so updated boosters stay one step ahead of viral evolution.',
  },
  grid_failure: {
    key: 'grid_failure',
    title: 'Grid Failure & Power Rerouting',
    plainExplanation:
      'Severe storms or power grid failures can knock out a transit hub’s wastewater monitors, making the cyan sensor ring flicker and flash red. Click the affected hub and Reroute Reserve Power through emergency generators to bring sensors back online fast!',
    realWorldLink:
      'Real-World Connection: Critical public-health labs and airport telemetry relays rely on backup generators and microgrids so early warning never goes blind.',
  },
};

export const TUTORIAL_STEPS: TutorialStepInfo[] = [
  {
    step: 1,
    targetHubId: 'sin',
    tag: 'TUTORIAL 1 / 3 · EARLY WARNING',
    text: 'Tap Singapore (highlighted) and click "Deploy Sensor ($25)" to install a wastewater genomic monitor.',
  },
  {
    step: 2,
    targetHubId: 'sin',
    tag: 'TUTORIAL 2 / 3 · DAY 3 INTERCEPT',
    text: 'Day 3 alert at Singapore! Click "Run Diagnostics ($15)" to read the strain’s genetic traits before it spreads.',
  },
  {
    step: 3,
    targetHubId: 'sin',
    tag: 'TUTORIAL 3 / 3 · MODULAR VACCINE',
    text: 'Strain identified! Click "Deploy Vaccine ($30)" at Singapore to build regional immunity and stop the outbreak.',
  },
];

export const GAME_COSTS = {
  sensor: 25,
  diagnostics: 15,
  vaccine: 30,
  immunityBoostRP: 20,
};
