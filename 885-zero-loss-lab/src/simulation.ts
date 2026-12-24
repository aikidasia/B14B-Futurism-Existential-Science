import { getMaterialById, getRigByTier } from './data/materials';
import type { ChecklistState, CoolantType, LabSimState, MaterialSpec, RigSpec } from './types';

export interface SimCallbacks {
  onEnterSuperconducting?: (mat: MaterialSpec) => void;
  onQuench?: (reason: string, mat: MaterialSpec) => void;
  onChecklistItemPassed?: (item: 'resist' | 'meissner' | 'stability') => void;
  onChecklistReady?: (mat: MaterialSpec) => void;
}

function createEmptyChecklist(): ChecklistState {
  return {
    zeroResistanceTimer: 0,
    zeroResistancePassed: false,
    meissnerTimer: 0,
    meissnerPassed: false,
    stabilityTimer: 0,
    stabilityPassed: false,
    testedColdEnough: false,
    testedHighField: false,
    readyToSubmit: false,
  };
}

export class LabSimulation {
  public state: LabSimState;
  public resistanceHistory: Array<{ t: number; r: number }> = [];
  private historyTimer = 0;
  private callbacks: SimCallbacks;

  constructor(initialRigTier = 1, callbacks: SimCallbacks = {}) {
    this.callbacks = callbacks;
    this.state = {
      screen: 'title',
      materialId: 'ybco',
      rigTier: initialRigTier,
      coolant: 'LN2',
      coolingValve: 0,
      targetFieldT: 0,
      temperatureK: 295,
      magneticFieldT: 0,
      currentHcT: 0,
      resistanceOhm: 48,
      thermalStability: 100,
      isSuperconducting: false,
      levitationHeight: 0,
      carriageXOffset: 0,
      carriageVelocity: 0.42,
      quenchFlash: 0,
      quenchCount: 0,
      stabilizePulse: 0,
      activeDragTool: 'none',
      dragToolIntensity: 0,
      checklist: createEmptyChecklist(),
    };
  }

  getMaterial(): MaterialSpec {
    return getMaterialById(this.state.materialId);
  }

  getRig(): RigSpec {
    return getRigByTier(this.state.rigTier);
  }

  setRigTier(tier: number): void {
    this.state.rigTier = tier;
    const rig = this.getRig();
    if (this.state.targetFieldT > rig.maxFieldT) {
      this.state.targetFieldT = rig.maxFieldT;
    }
  }

  selectMaterial(materialId: string): void {
    this.state.materialId = materialId;
    this.resetChamber(false);
  }

  setCoolant(coolant: CoolantType): void {
    this.state.coolant = coolant;
  }

  setCoolingValve(value: number): void {
    this.state.coolingValve = Math.max(0, Math.min(100, value));
  }

  setTargetField(tesla: number): void {
    const rig = this.getRig();
    this.state.targetFieldT = Math.max(0, Math.min(rig.maxFieldT, tesla));
  }

  setDragTool(tool: 'none' | 'cryo' | 'flux' | 'stabilizer', intensity: number): void {
    this.state.activeDragTool = tool;
    this.state.dragToolIntensity = Math.max(0, Math.min(1, intensity));
  }

  triggerStabilizePulse(): void {
    const rig = this.getRig();
    this.state.thermalStability = Math.min(100, this.state.thermalStability + 26 * rig.stabilityBonus);
    this.state.stabilizePulse = 1.0;
  }

  resetChamber(isQuench = false): void {
    const mat = this.getMaterial();
    this.state.temperatureK = 295;
    this.state.magneticFieldT = 0;
    this.state.targetFieldT = 0;
    this.state.coolingValve = 0;
    this.state.currentHcT = 0;
    this.state.resistanceOhm = mat.baseResistanceOhm;
    this.state.thermalStability = 100;
    this.state.isSuperconducting = false;
    this.state.levitationHeight = 0;
    this.state.carriageXOffset = 0;
    this.state.checklist = createEmptyChecklist();
    this.resistanceHistory = [{ t: 295, r: mat.baseResistanceOhm }];
    if (isQuench) {
      this.state.quenchFlash = 1.0;
      this.state.quenchCount += 1;
    }
  }

  step(dt: number): void {
    const clampedDt = Math.min(0.1, Math.max(0, dt));
    if (clampedDt <= 0) return;

    const s = this.state;
    const mat = this.getMaterial();
    const rig = this.getRig();

    // Decay transient visual effects
    if (s.quenchFlash > 0) s.quenchFlash = Math.max(0, s.quenchFlash - clampedDt * 1.6);
    if (s.stabilizePulse > 0) s.stabilizePulse = Math.max(0, s.stabilizePulse - clampedDt * 2.2);

    // Effective cooling valve (slider + active cryo drag tool)
    const dragCryoBoost = s.activeDragTool === 'cryo' ? s.dragToolIntensity * 85 : 0;
    const effectiveValve = Math.min(115, s.coolingValve + dragCryoBoost);
    const coolantFloor = s.coolant === 'LN2' ? 77 : 4;

    // Effective target magnetic field (slider or flux drag tool)
    let desiredField = s.targetFieldT;
    if (s.activeDragTool === 'flux') {
      desiredField = Math.min(rig.maxFieldT, Math.max(desiredField, s.dragToolIntensity * rig.maxFieldT * 0.85));
    }

    // Smoothly ramp magnetic field
    const fieldDiff = desiredField - s.magneticFieldT;
    s.magneticFieldT += fieldDiff * Math.min(1, clampedDt * 4.5);
    if (Math.abs(fieldDiff) < 0.01) s.magneticFieldT = desiredField;

    // Temperature dynamics
    const ambientHeatLeak = (295 - s.temperatureK) * 0.045; // Gentle warming back toward room temp
    const eddyHeating = !s.isSuperconducting ? s.magneticFieldT * 0.75 : 0;
    let coolingDelta = 0;
    if (effectiveValve > 0 && s.temperatureK > coolantFloor) {
      const tempSpan = Math.max(6, s.temperatureK - coolantFloor);
      coolingDelta = (effectiveValve / 100) * 58 * rig.coolingPower * Math.min(1.25, tempSpan / 40 + 0.35);
    }

    s.temperatureK += (ambientHeatLeak + eddyHeating - coolingDelta) * clampedDt;
    s.temperatureK = Math.max(coolantFloor, Math.min(295, s.temperatureK));

    // Calculate critical magnetic field Hc(T) = Hc0 * (1 - (T/Tc)^2)
    let hcT = 0;
    if (mat.isTrueSuperconductor && s.temperatureK < mat.tcK) {
      const ratio = s.temperatureK / mat.tcK;
      hcT = mat.hcT * Math.max(0, 1 - ratio * ratio);
    }
    s.currentHcT = hcT;

    const wasSuper = s.isSuperconducting;

    // Thermal stability dynamics
    let stabilityChange = 4.5 * rig.stabilityBonus; // Natural recovery when calm

    // Thermal shock if blasting cryo valve > 85%
    if (effectiveValve > 85) {
      const shock = ((effectiveValve - 85) / 15) * 14 * mat.coolingSensitivity / rig.stabilityBonus;
      stabilityChange -= shock;
    }

    // Magnetic stress when approaching Hc(T) or applying strong field while warm
    if (mat.isTrueSuperconductor && s.temperatureK < mat.tcK) {
      if (hcT > 0.2 && s.magneticFieldT > hcT * 0.82) {
        const margin = (s.magneticFieldT - hcT * 0.82) / Math.max(0.5, hcT * 0.18);
        stabilityChange -= Math.min(35, margin * 24) / rig.stabilityBonus;
      }
    } else if (s.magneticFieldT > 5.0) {
      stabilityChange -= (s.magneticFieldT - 5.0) * 2.2 / rig.stabilityBonus;
    }

    // Active thermal stabilizer drag tool boosts stability quickly
    if (s.activeDragTool === 'stabilizer') {
      stabilityChange += 38 * s.dragToolIntensity * rig.stabilityBonus;
    }

    s.thermalStability = Math.max(0, Math.min(100, s.thermalStability + stabilityChange * clampedDt));

    // Check for Thermal Overload (Quench!)
    if (s.screen === 'playing') {
      if (s.thermalStability <= 0.1) {
        this.resetChamber(true);
        this.callbacks.onQuench?.(
          'Thermal stability collapsed! Try lowering Cryo Valve Flow below 80% or using the Thermal Stabilizer tool so the sample cools smoothly.',
          mat,
        );
        return;
      }

      if (wasSuper && s.magneticFieldT >= 2.0 && (s.temperatureK >= mat.tcK || s.magneticFieldT > hcT * 1.03)) {
        const reason =
          s.temperatureK >= mat.tcK
            ? `Temperature warmed past Tc (${mat.tcK} K) while carrying ${s.magneticFieldT.toFixed(1)} T! Keep steady cryo flow so heat leak never breaks the superconducting state.`
            : `Magnetic field exceeded the critical boundary Hc (${hcT.toFixed(1)} T) at ${s.temperatureK.toFixed(0)} K! Cool further below Tc before pushing higher Tesla fields.`;
        this.resetChamber(true);
        this.callbacks.onQuench?.(reason, mat);
        return;
      }
    }

    // Determine Superconducting state & Electrical Resistance
    if (mat.isTrueSuperconductor && s.temperatureK < mat.tcK && s.magneticFieldT <= hcT) {
      s.isSuperconducting = true;
      s.resistanceOhm = 0;
    } else {
      s.isSuperconducting = false;
      if (mat.isTrueSuperconductor) {
        // Metallic/ceramic linear drop down toward Tc
        const norm = Math.max(0, (s.temperatureK - mat.tcK) / Math.max(1, 295 - mat.tcK));
        s.resistanceOhm = Math.max(1.2, mat.baseResistanceOhm * (0.25 + 0.75 * norm));
      } else {
        // Hyped non-superconductor: resistance dips slightly but NEVER hits zero!
        const minR = mat.minFakeResistanceOhm ?? 14.2;
        const norm = Math.max(0, (s.temperatureK - 4) / 291);
        s.resistanceOhm = minR + (mat.baseResistanceOhm - minR) * Math.pow(norm, 0.85);
      }
    }

    if (!wasSuper && s.isSuperconducting && s.screen === 'playing') {
      this.callbacks.onEnterSuperconducting?.(mat);
    }

    // Maglev carriage levitation & frictionless glide
    let targetLev = 0;
    if (s.isSuperconducting && s.magneticFieldT >= 0.8) {
      targetLev = Math.min(1, 0.45 + (s.magneticFieldT / Math.max(3.5, mat.hcT * 0.6)) * 0.55);
    } else if (!mat.isTrueSuperconductor && s.magneticFieldT >= 1.5) {
      // Weak diamagnetic partial tilt on the viral room-temp claim
      targetLev = 0.16;
    }

    s.levitationHeight += (targetLev - s.levitationHeight) * Math.min(1, clampedDt * 5.0);

    if (s.isSuperconducting && s.levitationHeight > 0.4) {
      // Smooth frictionless glide back and forth along the maglev rail
      s.carriageXOffset += s.carriageVelocity * clampedDt;
      if (s.carriageXOffset > 1) {
        s.carriageXOffset = 1;
        s.carriageVelocity = -Math.abs(s.carriageVelocity);
      } else if (s.carriageXOffset < -1) {
        s.carriageXOffset = -1;
        s.carriageVelocity = Math.abs(s.carriageVelocity);
      }
    } else {
      // Friction slows carriage back to center
      s.carriageXOffset += (0 - s.carriageXOffset) * Math.min(1, clampedDt * 3.5);
    }

    // Record oscilloscope resistance-vs-temperature trace
    this.historyTimer += clampedDt;
    if (this.historyTimer >= 0.12) {
      this.historyTimer = 0;
      const last = this.resistanceHistory[this.resistanceHistory.length - 1];
      if (!last || Math.abs(last.t - s.temperatureK) > 1.5 || Math.abs(last.r - s.resistanceOhm) > 0.8) {
        this.resistanceHistory.push({ t: s.temperatureK, r: s.resistanceOhm });
        if (this.resistanceHistory.length > 90) {
          this.resistanceHistory.shift();
        }
      }
    }

    // Update Scientific Replication Checklist during active play
    if (s.screen === 'playing') {
      this.updateChecklist(clampedDt, mat);
    }
  }

  private updateChecklist(dt: number, mat: MaterialSpec): void {
    const s = this.state;
    const c = s.checklist;
    const wasReady = c.readyToSubmit;

    if (mat.isTrueSuperconductor) {
      if (!c.zeroResistancePassed) {
        if (s.isSuperconducting && s.resistanceOhm < 0.001) {
          c.zeroResistanceTimer += dt;
          if (c.zeroResistanceTimer >= 1.4) {
            c.zeroResistancePassed = true;
            this.callbacks.onChecklistItemPassed?.('resist');
          }
        } else {
          c.zeroResistanceTimer = Math.max(0, c.zeroResistanceTimer - dt * 0.5);
        }
      }

      if (!c.meissnerPassed) {
        if (s.isSuperconducting && s.magneticFieldT >= 1.5 && s.levitationHeight >= 0.6) {
          c.meissnerTimer += dt;
          if (c.meissnerTimer >= 1.4) {
            c.meissnerPassed = true;
            this.callbacks.onChecklistItemPassed?.('meissner');
          }
        } else {
          c.meissnerTimer = Math.max(0, c.meissnerTimer - dt * 0.5);
        }
      }

      if (!c.stabilityPassed) {
        if (s.isSuperconducting && s.thermalStability >= 70) {
          c.stabilityTimer += dt;
          if (c.stabilityTimer >= 1.4) {
            c.stabilityPassed = true;
            this.callbacks.onChecklistItemPassed?.('stability');
          }
        } else {
          c.stabilityTimer = Math.max(0, c.stabilityTimer - dt * 0.5);
        }
      }

      c.readyToSubmit = c.zeroResistancePassed && c.meissnerPassed && c.stabilityPassed;
    } else {
      // Hyped claim skepticism replication: gather evidence that R never hits 0 & levitation fails
      if (!c.testedColdEnough) {
        if (s.temperatureK <= 82) {
          c.zeroResistanceTimer += dt;
          if (c.zeroResistanceTimer >= 1.1) {
            c.testedColdEnough = true;
            this.callbacks.onChecklistItemPassed?.('resist');
          }
        }
      }

      if (!c.testedHighField) {
        if (s.magneticFieldT >= 2.0 && s.temperatureK <= 140) {
          c.meissnerTimer += dt;
          if (c.meissnerTimer >= 1.1) {
            c.testedHighField = true;
            this.callbacks.onChecklistItemPassed?.('meissner');
          }
        }
      }

      if (!c.stabilityPassed && c.testedColdEnough && c.testedHighField && s.thermalStability >= 70) {
        c.stabilityPassed = true;
        this.callbacks.onChecklistItemPassed?.('stability');
      }

      c.readyToSubmit = c.testedColdEnough && c.testedHighField;
    }

    if (!wasReady && c.readyToSubmit) {
      this.callbacks.onChecklistReady?.(mat);
    }
  }
}
