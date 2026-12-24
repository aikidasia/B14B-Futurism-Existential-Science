import { ConceptEntry, ConceptId, TutorialStep } from './types';

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    title: '1. Bottle a 150-Million-Degree Star!',
    body: 'Inside this donut-shaped Tokamak, glowing cyan Deuterium and magenta Tritium plasma swirls faster than a rocket. Your goal: push Fusion Gain past Q > 1 (Ignition) without letting plasma touch the metal tungsten walls!',
    hint: 'Watch the glowing ring in the center — magenta & cyan means stable!',
  },
  {
    title: '2. Tune the Superconducting Magnet Coils',
    body: 'No solid jar can hold 150 million °C, so we use magnetic fields! Slide the Toroidal Coils to hold the ring centered, and Poloidal Coils to twist the field lines into a stabilizing helix.',
    hint: 'Tip: Keep each slider thumb inside its glowing green target band.',
    highlightElementId: 'group-toroidal',
  },
  {
    title: '3. Fire the Neutral-Beam Heaters',
    body: 'Slide the Neutral-Beam Heater up to shoot fast atoms into the plasma. Around 120–170 Million °C, Deuterium and Tritium nuclei smash together to make clean energy and golden Helium ash!',
    hint: 'Try nudging the Neutral-Beam Heater above 60% and match the magnet targets.',
    highlightElementId: 'group-heater',
  },
  {
    title: '4. Boronize Walls & Emergency Quench',
    body: 'If the plasma turns bright orange and wobbles, it can scorch the tungsten wall. Click Boronize Walls to spend 35 MJ of energy repairing the armor, or hit Magnetic Quench for an emergency safe shutdown!',
    hint: 'You are ready, Chief Physicist! Click Finish Guide to start live operation.',
    highlightElementId: 'btn-boron',
  },
];

export const CONCEPTS: Record<ConceptId, ConceptEntry> = {
  first_instability: {
    id: 'first_instability',
    kicker: 'Plasma Physics Alert',
    title: 'Plasma Turbulence (MHD Kink Wave)',
    body: 'Notice the plasma pulsing bright orange and wobbling like a jumprope! When super-hot plasma gets out of magnetic balance, electric currents inside it create ripples called instabilities.',
    science:
      'Real-World Science: Fusion physicists use fast feedback computers to adjust Poloidal and Toroidal magnet coils thousands of times per second to keep the plasma centered inside the green target band.',
  },
  wall_contact: {
    id: 'wall_contact',
    kicker: 'Reactor Safety Event',
    title: 'Tungsten Wall Strike & Debris',
    body: 'The plasma grazed the tungsten wall! Even though tungsten is the highest-melting-point metal on Earth (3,422 °C), 150-million-degree plasma knocks tiny tungsten atoms loose into the ring.',
    science:
      'Real-World Science: Heavy tungsten debris acts like cold soot inside a fire — it radiates heat away, cools the plasma, and lowers your Q-factor. Center the magnets or use Boronization to scrub it clean!',
  },
  boronization_ready: {
    id: 'boronization_ready',
    kicker: 'Maintenance System Active',
    title: 'Automated Boronization Coating',
    body: 'Your tungsten wall took some wear! You have enough Energy Reserves (35 MJ) to activate Boronize Walls — a protective emerald-teal mist that recoats the armor and cleans out tungsten impurities.',
    science:
      'Real-World Science: Tokamaks around the world really coat their inner walls with a microscopic layer of boron atoms! It traps stray oxygen and metal dust so the plasma stays ultra-pure.',
  },
  ignition_q1: {
    id: 'ignition_q1',
    kicker: 'Historic Breakthrough • New Tool Unlocked!',
    title: 'Q > 1 Ignition & The Divertor Exhaust',
    body: 'Congratulations! You achieved Q > 1 — your reactor is now producing MORE fusion energy than the heater power you put in! Because fusion creates Helium ash, you just unlocked the Divertor Purge button.',
    science:
      'Real-World Science: Q = Fusion Power Out ÷ Heating Power In. Just like a fireplace fills with wood ash, a fusion star fills with harmless Helium ash. Click Divertor Purge whenever ash climbs to keep the fire burning!',
  },
  unlock_dt_ratio: {
    id: 'unlock_dt_ratio',
    kicker: 'Real-World Tool Unlocked!',
    title: 'D–T Fuel Ratio Mixer',
    body: 'As your reactor generates serious clean power, fuel burns unevenly! You unlocked the D–T Fuel Ratio slider. Keep the mix near 50% Deuterium and 50% Tritium for maximum fusion collisions.',
    science:
      'Real-World Science: Deuterium is heavy hydrogen found naturally in ordinary seawater. Tritium is bred from lithium blankets around the Tokamak. Together they fuse more easily than any other fuel!',
  },
  unlock_lawson: {
    id: 'unlock_lawson',
    kicker: 'Real-World Tool Unlocked!',
    title: 'Lawson Criterion (Triple Product)',
    body: 'You unlocked the live Lawson Triple Product meter! Fusion scientists multiply three numbers — Density (n) × Temperature (T) × Confinement Time (τ) — to measure how close a reactor is to self-sustaining burn.',
    science:
      'Real-World Science: Reaching 3.0 × 10²¹ keV·s/m³ means the plasma heats itself with its own helium nuclei so strongly that you can turn the Neutral-Beam Heaters way down while Q soars!',
  },
};

export const BASE_GLOSSARY: Array<{ title: string; body: string }> = [
  {
    title: 'Tokamak (Magnetic Donut)',
    body: 'A donut-shaped fusion machine that uses giant superconducting magnets to trap 150-million-degree plasma in mid-air so it never touches the solid walls.',
  },
  {
    title: 'Deuterium & Tritium (D–T)',
    body: 'Two heavy forms of hydrogen. When smashed together at extreme heat, they fuse into harmless Helium and release a huge burst of clean energy.',
  },
  {
    title: 'Q-Factor (Energy Gain)',
    body: 'Fusion Power Output divided by Heater Power Input. Q > 1 means net energy gain — you are getting more energy out than you put in!',
  },
  {
    title: 'Emergency Magnetic Quench',
    body: 'A controlled safety shutdown that rapidly cools and dumps the plasma before it can severely damage the tungsten armor walls.',
  },
];
