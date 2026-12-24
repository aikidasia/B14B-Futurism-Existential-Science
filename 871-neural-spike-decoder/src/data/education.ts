import type { ConceptCard, ConceptId } from '../types';

export const CONCEPT_CARDS: Record<ConceptId, ConceptCard> = {
  signal_filter: {
    id: 'signal_filter',
    tag: 'TUTORIAL 1 • SIGNAL-TO-NOISE FILTERING',
    title: 'Listening to Motor-Cortex Spikes',
    body:
      'Your brain sends tiny electrical "spikes" when you think about moving your hand. On the oscilloscope, these golden spikes are mixed with background static. Slide the LOW-CUT and HIGH-CUT controls into the glowing green target bands to isolate the clean cyan motor signal!',
    realWorld:
      '<strong>Real-World Engineering:</strong> Neuro-engineers use bandpass filters to keep real neuron spikes (around 200–600 Hz) while blocking low-frequency rumble and high-frequency electronic static.',
    glossarySummary:
      'Bandpass filtering removes unwanted low and high frequencies so only clean neuron spikes remain.',
  },
  directional_reach: {
    id: 'directional_reach',
    tag: 'TUTORIAL 2 • PROSTHETIC CONTROL',
    title: 'Mapping Thought to Robotic Motion',
    body:
      'Once Signal Clarity is above 65%, the decoder reads the patient\'s directional intent! Guide the Robotic Hand onto the glowing target object using WASD / Arrow Keys, or by clicking & dragging inside the Prosthetic Arena. Hold steady over the object to grasp it!',
    realWorld:
      '<strong>Real-World Engineering:</strong> Tiny groups of motor-cortex neurons fire fastest for specific directions—left, right, up, or down—allowing a robotic arm to move smoothly just by imagining the reach.',
    glossarySummary:
      'Directional firing patterns translate neuron activity into smooth 2D/3D movement for a robotic arm.',
  },
  muscle_drift: {
    id: 'muscle_drift',
    tag: 'NEW HAZARD • MUSCLE DRIFT ARTIFACTS',
    title: 'Filtering Out Muscle Drift',
    body:
      'Notice the slow, wavy wobble pushing the golden waveform up and down? That is a Muscle Drift Artifact—an involuntary twitch or neck movement near the sensor. Raise the LOW-CUT slider to trim out slow waves and restore a crisp, flat baseline!',
    realWorld:
      '<strong>Real-World Engineering:</strong> Even blinking or shifting posture creates large low-frequency electrical waves that can drown out tiny brain spikes unless filtered out cleanly.',
    glossarySummary:
      'Muscle drift artifacts are slow electrical waves from involuntary movement that a Low-Cut filter removes.',
  },
  biocompatibility: {
    id: 'biocompatibility',
    tag: 'NEW CHALLENGE • BIOCOMPATIBILITY',
    title: 'Stabilizing Flexible Electrode Nodes',
    body:
      'Watch the 3×3 Flexible Electrode Array below the oscilloscope! If a node glows with an AMBER WARNING RING, tissue contact has drifted. Click or tap the glowing amber pad right away to re-seat it. If interference spikes too high, a Recalibration Pause will protect the decoder until you click Recalibrate!',
    realWorld:
      '<strong>Real-World Engineering:</strong> Rigid metal wires can irritate soft brain tissue. Modern arrays use ultra-thin flexible polymers, yet engineers still monitor each micro-electrode for impedance drift.',
    glossarySummary:
      'Biocompatibility means keeping soft, flexible electrodes safe and stable in living tissue over time.',
  },
  neural_privacy: {
    id: 'neural_privacy',
    tag: 'NEW SYSTEM • NEURAL PRIVACY',
    title: 'Locking On-Device Encryption',
    body:
      'Brain signals are the most personal data on Earth! In the bottom-right Privacy Stream, encryption tokens scroll toward the cyan Lock Zone. Tap the matching symbol button (or press keys 1, 2, 3, or 4) when a token enters the cyan box to keep neural data encrypted strictly on-device.',
    realWorld:
      '<strong>Real-World Engineering:</strong> Ethical brain-computer interfaces process and encrypt raw neural spikes locally on the patient\'s own wearable processor so private thoughts are never sent unprotected to the cloud.',
    glossarySummary:
      'On-device encryption scrambles neural data locally so private brain signals stay strictly under the patient\'s control.',
  },
  thought_typing: {
    id: 'thought_typing',
    tag: 'STAGE 2 • RESTORING SPEECH',
    title: 'Thought-Typing by Motor Cortex',
    body:
      'Now help the patient type words by thought! Keep Signal Clarity high and Privacy locked. Watch which direction (UP, RIGHT, DOWN, LEFT) glows in the Thought-Typing ring—tap that direction (or press WASD / Arrow Keys / click the highlighted letter) to lock in each letter!',
    realWorld:
      '<strong>Real-World Engineering:</strong> Patients with paralysis who cannot speak can imagine handwriting or moving a cursor to select letters, typing full sentences to talk with family and doctors again.',
    glossarySummary:
      'Thought-typing decodes imagined hand or cursor movements into letters and sentences to restore communication.',
  },
};

export const CONCEPT_ORDER: ConceptId[] = [
  'signal_filter',
  'directional_reach',
  'muscle_drift',
  'biocompatibility',
  'neural_privacy',
  'thought_typing',
];
