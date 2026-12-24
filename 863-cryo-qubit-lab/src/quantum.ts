import type { BasisStateResult, Complex, PlacedGate, SimulationResult } from './types';

const INV_SQRT2 = Math.SQRT1_2;

export function formatKet(index: number, numQubits: number): string {
  return `|${index.toString(2).padStart(numQubits, '0')}⟩`;
}

export function formatBitstring(index: number, numQubits: number): string {
  return index.toString(2).padStart(numQubits, '0');
}

/**
 * Computes decoherence factor (0 = pure quantum coherence near 15 mK, 1 = fully scrambled).
 */
export function computeDecoherence(temperatureMk: number): number {
  if (temperatureMk <= 22) return 0;
  return Math.min(1, Math.max(0, (temperatureMk - 22) / 68));
}

/**
 * Exact statevector simulator for 2-4 qubits with H, Z, S, X, and CNOT gates.
 * Qubit 0 is the most significant bit (leftmost in |q0 q1 ...⟩).
 */
export function simulateCircuit(
  numQubits: number,
  numCols: number,
  gates: PlacedGate[],
  targetProbs: Record<string, number>,
  temperatureMk: number,
): SimulationResult {
  const dim = 1 << numQubits;
  const amps: Complex[] = new Array(dim);
  for (let i = 0; i < dim; i++) {
    amps[i] = { re: i === 0 ? 1 : 0, im: 0 };
  }

  // Apply column by column from left to right
  for (let col = 0; col < numCols; col++) {
    const colGates = gates.filter((g) => g.col === col);
    for (const gate of colGates) {
      if (gate.type === 'CNOT') {
        if (gate.targetQubit === undefined || gate.targetQubit === gate.qubit) continue;
        const ctrlMask = 1 << (numQubits - 1 - gate.qubit);
        const targMask = 1 << (numQubits - 1 - gate.targetQubit);
        for (let i = 0; i < dim; i++) {
          if ((i & ctrlMask) !== 0 && (i & targMask) === 0) {
            const j = i | targMask;
            const tmp = amps[i];
            amps[i] = amps[j];
            amps[j] = tmp;
          }
        }
      } else {
        const mask = 1 << (numQubits - 1 - gate.qubit);
        for (let i = 0; i < dim; i++) {
          if ((i & mask) !== 0) continue;
          const j = i | mask;
          const a = amps[i];
          const b = amps[j];

          if (gate.type === 'H') {
            amps[i] = {
              re: (a.re + b.re) * INV_SQRT2,
              im: (a.im + b.im) * INV_SQRT2,
            };
            amps[j] = {
              re: (a.re - b.re) * INV_SQRT2,
              im: (a.im - b.im) * INV_SQRT2,
            };
          } else if (gate.type === 'X') {
            amps[i] = { re: b.re, im: b.im };
            amps[j] = { re: a.re, im: a.im };
          } else if (gate.type === 'Z') {
            amps[j] = { re: -b.re, im: -b.im };
          } else if (gate.type === 'S') {
            // Multiply |1⟩ amplitude by i: (re + i*im) * i = -im + i*re
            amps[j] = { re: -b.im, im: b.re };
          }
        }
      }
    }
  }

  const decoherence = computeDecoherence(temperatureMk);
  const uniform = 1 / dim;
  const states: BasisStateResult[] = [];

  // Bhattacharyya / total-variation fidelity against target probability distribution
  let l1Pure = 0;
  let l1Noisy = 0;

  for (let i = 0; i < dim; i++) {
    const a = amps[i];
    const pureProb = a.re * a.re + a.im * a.im;
    const prob = (1 - decoherence) * pureProb + decoherence * uniform;
    const phaseRad = pureProb > 1e-6 ? Math.atan2(a.im, a.re) : 0;
    const bits = formatBitstring(i, numQubits);
    const targetProb = targetProbs[bits] ?? 0;

    l1Pure += Math.abs(pureProb - targetProb);
    l1Noisy += Math.abs(prob - targetProb);

    states.push({
      index: i,
      label: formatKet(i, numQubits),
      amplitude: a,
      pureProb,
      prob,
      phaseRad,
      targetProb,
    });
  }

  const pureFidelity = Math.max(0, Math.min(1, 1 - 0.5 * l1Pure));
  const fidelity = Math.max(0, Math.min(1, 1 - 0.5 * l1Noisy));
  const isAligned = pureFidelity >= 0.96 && fidelity >= 0.90;

  return {
    numQubits,
    states,
    fidelity,
    pureFidelity,
    decoherence,
    isAligned,
  };
}

/**
 * Returns per-qubit marginal probability of being |1⟩ and whether it has superposition/phase
 * after each column, so the Phaser circuit canvas can animate wave pulses accurately.
 */
export interface RailColumnTelemetry {
  probOne: number;
  superposed: boolean;
  phaseShifted: boolean;
}

export function simulateRailTelemetry(
  numQubits: number,
  numCols: number,
  gates: PlacedGate[],
): RailColumnTelemetry[][] {
  // result[col + 1][qubit] represents state after column `col` (index 0 = initial |0⟩)
  const dim = 1 << numQubits;
  const amps: Complex[] = new Array(dim);
  for (let i = 0; i < dim; i++) {
    amps[i] = { re: i === 0 ? 1 : 0, im: 0 };
  }

  const telemetry: RailColumnTelemetry[][] = [];

  const capture = (): RailColumnTelemetry[] => {
    const row: RailColumnTelemetry[] = [];
    for (let q = 0; q < numQubits; q++) {
      const mask = 1 << (numQubits - 1 - q);
      let p1 = 0;
      let hasNegOrImag = false;
      for (let i = 0; i < dim; i++) {
        const p = amps[i].re * amps[i].re + amps[i].im * amps[i].im;
        if ((i & mask) !== 0) {
          p1 += p;
          if (p > 0.01 && (amps[i].re < -0.05 || Math.abs(amps[i].im) > 0.05)) {
            hasNegOrImag = true;
          }
        }
      }
      row.push({
        probOne: p1,
        superposed: p1 > 0.05 && p1 < 0.95,
        phaseShifted: hasNegOrImag,
      });
    }
    return row;
  };

  telemetry.push(capture());

  for (let col = 0; col < numCols; col++) {
    const colGates = gates.filter((g) => g.col === col);
    for (const gate of colGates) {
      if (gate.type === 'CNOT') {
        if (gate.targetQubit === undefined || gate.targetQubit === gate.qubit) continue;
        const ctrlMask = 1 << (numQubits - 1 - gate.qubit);
        const targMask = 1 << (numQubits - 1 - gate.targetQubit);
        for (let i = 0; i < dim; i++) {
          if ((i & ctrlMask) !== 0 && (i & targMask) === 0) {
            const j = i | targMask;
            const tmp = amps[i];
            amps[i] = amps[j];
            amps[j] = tmp;
          }
        }
      } else {
        const mask = 1 << (numQubits - 1 - gate.qubit);
        for (let i = 0; i < dim; i++) {
          if ((i & mask) !== 0) continue;
          const j = i | mask;
          const a = amps[i];
          const b = amps[j];
          if (gate.type === 'H') {
            amps[i] = { re: (a.re + b.re) * INV_SQRT2, im: (a.im + b.im) * INV_SQRT2 };
            amps[j] = { re: (a.re - b.re) * INV_SQRT2, im: (a.im - b.im) * INV_SQRT2 };
          } else if (gate.type === 'X') {
            amps[i] = { re: b.re, im: b.im };
            amps[j] = { re: a.re, im: a.im };
          } else if (gate.type === 'Z') {
            amps[j] = { re: -b.re, im: -b.im };
          } else if (gate.type === 'S') {
            amps[j] = { re: -b.im, im: b.re };
          }
        }
      }
    }
    telemetry.push(capture());
  }

  return telemetry;
}
