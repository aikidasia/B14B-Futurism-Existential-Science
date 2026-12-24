import type { ConceptId, MissionConfig, MissionId } from './types';

export const MISSIONS: Record<MissionId, MissionConfig> = {
  telescope: {
    id: 'telescope',
    code: 'MISSION 01 • HELIOS-65',
    name: '6.5m Space Telescope Mirror',
    shortName: '6.5m Mirror',
    unfoldedSpanMeters: 6.5,
    studioSpanUnits: 4.8,
    fairingBayDiameterM: 4.6,
    fairingBayHeightM: 5.2,
    defaultCols: 2,
    defaultRows: 2,
    defaultAlphaDeg: 68,
    defaultKawasakiOffsetDeg: 6,
    defaultFoldProgress: 0.25,
    description:
      'Pack a 6.5-meter gold-coated segmented space telescope mirror inside a 5-meter rocket fairing (4.6m usable bay).',
  },
  sail: {
    id: 'sail',
    code: 'MISSION 02 • AETHER-100',
    name: '100m Deep-Space Solar Sail',
    shortName: '100m Solar Sail',
    unfoldedSpanMeters: 100.0,
    studioSpanUnits: 5.6,
    fairingBayDiameterM: 4.6,
    fairingBayHeightM: 5.2,
    defaultCols: 4,
    defaultRows: 4,
    defaultAlphaDeg: 64,
    defaultKawasakiOffsetDeg: -8,
    defaultFoldProgress: 0.2,
    description:
      'Compress a massive 100-meter reflective solar sail into the same 5-meter rocket fairing using high-density Miura-Ori creases.',
  },
};

export interface ConceptDialog {
  id: ConceptId;
  tag: string;
  title: string;
  body: string;
  tip: string;
}

export const CONCEPTS: Record<ConceptId, ConceptDialog> = {
  welcome: {
    id: 'welcome',
    tag: 'STEP 1 • THE ENGINEERING CHALLENGE',
    title: 'How Do You Fit a Giant Spacecraft in a Rocket?',
    body: 'A giant space telescope mirror is 6.5 meters wide—bigger than a school bus! Yet the nose cone of our rocket (called a fairing) only has 4.6 meters of usable space inside. Aerospace engineers borrow ancient Japanese origami math to fold rigid gold panels flat without breaking them.',
    tip: 'Your Goal: Fix the crease math, fold the spacecraft compactly, pass the 5m Fairing Fit Test, and unfurl it in orbit!',
  },
  miura_ori: {
    id: 'miura_ori',
    tag: 'STEP 2 • MIURA-ORI FOLDING',
    title: 'What Is Miura-Ori?',
    body: 'Invented by astrophysicist Koryo Miura, Miura-Ori divides a flat surface into a zig-zag grid of identical parallelograms. Unlike an ordinary map that folds one direction at a time, Miura-Ori shrinks in length AND width simultaneously when you push two opposite corners together.',
    tip: 'Try dragging the Fold Compression slider and choosing a denser Crease Grid (like 4×4 or 6×6) to pack the panels smaller!',
  },
  kawasaki: {
    id: 'kawasaki',
    tag: 'STEP 3 • KAWASAKI’S THEOREM',
    title: 'The 180° Rule for Flat Folding',
    body: 'For a folded sheet to lie completely flat without tearing or jamming, every interior crease intersection must obey Kawasaki’s Theorem: the alternating angles around the corner must add up to exactly 180° (θ₁ + θ₃ = 180°).',
    tip: 'Right now your Vertex Balance is slightly skewed! Slide Vertex Balance until θ₁ + θ₃ = 180.0° and watch the red stress vanish.',
  },
  xray_stress: {
    id: 'xray_stress',
    tag: 'STEP 4 • X-RAY STRESS SCAN',
    title: 'Spotting Hidden Structural Strain',
    body: 'Real deployable-structures engineers run stress simulations before launching. Turn on X-Ray mode anytime to see through the gold panels: cool cyan and green creases mean smooth, safe motion; glowing RED lines warn you where panels are binding or colliding.',
    tip: 'You can also tap lines on the 2D Crease Blueprint to flip Mountain and Valley folds—see what happens when you break the pattern!',
  },
  fairing_envelope: {
    id: 'fairing_envelope',
    tag: 'LAUNCH SAFETY • ROCKET FAIRING',
    title: 'Avoiding a Fairing Crunch',
    body: 'The rocket fairing protects delicate gold mirrors from supersonic air during liftoff. If your folded spacecraft is even a few centimeters too wide, tall, or stressed, the fairing walls will crush it during integration—a catastrophic Fairing Crunch!',
    tip: 'Keep Packed Diameter under 4.60m, Height under 5.20m, and Kawasaki Stress at LOW before launching.',
  },
  single_dof: {
    id: 'single_dof',
    tag: 'ORBITAL MECHANICS • 1-DOF DEPLOYMENT',
    title: 'One Motor Pull to Unfurl Everything',
    body: 'Motors are heavy and can freeze in deep space. Because Miura-Ori has a Single Degree of Freedom (1-DOF), every hinge is mechanically linked—pulling just ONE actuator motor smoothly unfolds the entire mirror array in perfect synchronization!',
    tip: 'Hold the Actuator Motor button (or Spacebar) until deployment reaches 100% and locks into orbit.',
  },
  solar_sail: {
    id: 'solar_sail',
    tag: 'MISSION 02 • 100m SOLAR SAIL',
    title: 'Sailing on Pure Sunlight',
    body: 'A solar sail uses ultra-thin reflective gold film to catch gentle pressure from photons of sunlight—no rocket fuel needed! Packing a 100-meter sail (longer than a football field) into a 5-meter fairing requires a high-density 6×6 Miura-Ori crease pattern and perfect 180° Kawasaki balance.',
    tip: 'Switch to a 6×6 crease grid, align Kawasaki to 180°, and compress tightly to fit the 4.60m bay!',
  },
};

export const ONBOARDING_SEQUENCE: ConceptId[] = [
  'welcome',
  'miura_ori',
  'kawasaki',
  'xray_stress',
];
