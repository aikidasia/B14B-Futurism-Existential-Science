import type { GlossaryEntry } from './types';

export const GLOSSARY: GlossaryEntry[] = [
  {
    id: 'superposition',
    term: 'Qubit & Superposition (H Gate)',
    badge: 'H',
    shortTag: '50/50 Wave Split',
    summary:
      'A classical computer bit is always strictly 0 or 1. A Qubit can enter Superposition—a blend of 0 and 1 at the same time—using a Hadamard (H) gate.',
    analogy:
      'Think of a spinning coin in mid-air: until you catch it, it is not just heads or tails—it holds the possibility of both!',
    realWorld:
      'Superposition lets quantum computers explore huge numbers of molecular shapes or code combinations in parallel.',
  },
  {
    id: 'interference',
    term: 'Phase & Interference (Z / S Gates)',
    badge: 'Z / S',
    shortTag: 'Wave Amplification',
    summary:
      'Quantum probabilities behave like waves with a direction called Phase (+ or −). A Phase (Z) gate flips a wave upside down without changing its height yet—so when waves recombine at a second H gate, wrong answers cancel out and the right answer grows to 100%!',
    analogy:
      'Like ripples in a pond: two wave peaks meeting make a giant wave (constructive interference), while a peak meeting a trough flattens out (destructive interference).',
    realWorld:
      'Quantum algorithms steer interference so the correct solution gets amplified while incorrect answers cancel away.',
  },
  {
    id: 'entanglement',
    term: 'Entanglement (CNOT Gate)',
    badge: '⊕',
    shortTag: 'Linked Qubits',
    summary:
      'A CNOT (Controlled-NOT) gate connects a Control qubit to a Target qubit. If the Control qubit is 1, it flips the Target. When the Control is in superposition, the two qubits become Entangled!',
    analogy:
      'Imagine two magic dice that always roll the exact same number, even if rolled in separate rooms—their fates are linked as one shared quantum state.',
    realWorld:
      'Entanglement is the engine behind quantum chemistry, quantum cryptography, and error-correcting quantum chips.',
  },
  {
    id: 'decoherence',
    term: '15 mK Cryo-Cooling & Decoherence',
    badge: '15 mK',
    shortTag: 'Thermal Shield',
    summary:
      'Qubits are super delicate! Even tiny vibrations of heat scramble their wave phases—a breakdown called Decoherence. Real quantum chips hang inside golden dilution refrigerators cooled to 15 millikelvin (0.015° above absolute zero)—colder than deep outer space!',
    analogy:
      'Trying to hear a whisper in a quiet library versus a noisy stadium. Triggering the Cryo-Shield Pulse quiets the thermal noise so your quantum waves stay sharp.',
    realWorld:
      'Engineers use multi-stage gold-plated copper chandeliers to shield superconducting qubits from room-temperature radiation.',
  },
  {
    id: 'bitflip',
    term: 'Bit-Flip Inverter (X Gate)',
    badge: 'X',
    shortTag: 'Quantum NOT',
    summary:
      'The X gate is the quantum version of a classical NOT switch: it flips |0⟩ to |1⟩ and |1⟩ to |0⟩ cleanly without changing superposition balance.',
    analogy:
      'Like flipping a light switch—if a qubit is in a 50/50 split of states, X swaps which states are lit up.',
    realWorld:
      'Used in molecular simulations to prepare specific electron orbital patterns before measuring bond energy.',
  },
  {
    id: 'factoring',
    term: 'Quantum Factoring & Drug Discovery',
    badge: 'LAB',
    shortTag: 'Real-World Impact',
    summary:
      'By combining H (Superposition), Z (Phase Interference), and CNOT (Entanglement) inside a 15 mK fridge, quantum circuits can spot hidden repeating patterns to factor huge numbers or simulate real medicines atom-by-atom.',
    analogy:
      'Instead of testing one key at a time in a million locks, a quantum circuit uses wave interference to make the right pattern ring out like a tuned guitar string.',
    realWorld:
      'Researchers use quantum simulators to design better battery materials, fertilizers, and targeted pharmaceuticals.',
  },
];

export function getGlossaryById(id: string): GlossaryEntry | undefined {
  return GLOSSARY.find((g) => g.id === id);
}
