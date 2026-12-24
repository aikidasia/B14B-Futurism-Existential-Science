import type { BarrierGrade, BarrierId, ScenarioConfig, SimulationResult } from './types';

export interface SimTickOutput {
  elapsedYears: number;
  progress: number; // 0..1
  radiationPct: number; // 100 -> ~0.8
  barrierIntegrity: number; // 0..100
  tectonicStressMPa: number; // effective stress on copper cask
  groundwaterActive: boolean;
  seismicPulse: number; // 0..1 current wave intensity
  phaseLabel: string;
  phaseDesc: string;
  justTriggeredSeismic: boolean;
  justTriggeredWater: boolean;
  finished: boolean;
  result: SimulationResult | null;
}

const SIM_DURATION_SEC = 10.0;
const SEISMIC_EVENTS_T = [0.28, 0.56, 0.80];

export class VaultSimulation {
  private scenario!: ScenarioConfig;
  private barriers = new Map<BarrierId, BarrierGrade>();
  private running = false;
  private paused = false;
  private simTime = 0;
  private elapsedYears = 0;
  private integrity = 100;
  private peakStress = 0;
  private triggeredSeismic = new Set<number>();
  private triggeredWater = false;
  private finishedResult: SimulationResult | null = null;

  start(scenario: ScenarioConfig, barriers: Map<BarrierId, BarrierGrade>): void {
    this.scenario = scenario;
    this.barriers = new Map(barriers);
    this.running = true;
    this.paused = false;
    this.simTime = 0;
    this.elapsedYears = 0;
    this.integrity = 100;
    this.peakStress = 0;
    this.triggeredSeismic.clear();
    this.triggeredWater = false;
    this.finishedResult = null;
  }

  stop(): void {
    this.running = false;
    this.paused = false;
  }

  setPaused(p: boolean): void {
    this.paused = p;
  }

  isRunning(): boolean {
    return this.running;
  }

  isPaused(): boolean {
    return this.paused;
  }

  getElapsedYears(): number {
    return this.elapsedYears;
  }

  getIntegrity(): number {
    return this.integrity;
  }

  /** Logarithmic mapping from t in [0,1] to years in [0, 100_000]. */
  static progressToYears(t: number): number {
    const clamped = Math.max(0, Math.min(1, t));
    if (clamped <= 0) return 0;
    // 10^(5 * t) - 1 scaled so t=1 -> 100,000
    const raw = (Math.pow(10, 5 * clamped) - 1) / (100000 - 1);
    return Math.round(raw * 100000);
  }

  /** Normalized visual radiation percentage (100% at year 0 -> ~1% at year 100,000). */
  static radiationAtYear(years: number): number {
    if (years <= 0) return 100;
    // Two-component decay: 72% short-lived (30-yr half-life) + 28% long-lived (24,100-yr half-life)
    const shortLived = 72 * Math.pow(0.5, years / 30);
    const longLived = 28 * Math.pow(0.5, years / 24100);
    return Math.max(0.8, Math.min(100, shortLived + longLived));
  }

  step(dt: number): SimTickOutput {
    if (!this.running || this.finishedResult) {
      return {
        elapsedYears: this.elapsedYears,
        progress: Math.min(1, this.simTime / SIM_DURATION_SEC),
        radiationPct: VaultSimulation.radiationAtYear(this.elapsedYears),
        barrierIntegrity: this.integrity,
        tectonicStressMPa: 0,
        groundwaterActive: false,
        seismicPulse: 0,
        phaseLabel: 'STANDBY',
        phaseDesc: 'Ready to run 100,000-year geological simulation.',
        justTriggeredSeismic: false,
        justTriggeredWater: false,
        finished: Boolean(this.finishedResult),
        result: this.finishedResult,
      };
    }

    if (!this.paused) {
      this.simTime = Math.min(SIM_DURATION_SEC, this.simTime + dt);
    }

    const t = this.simTime / SIM_DURATION_SEC;
    this.elapsedYears = VaultSimulation.progressToYears(t);
    const radiationPct = VaultSimulation.radiationAtYear(this.elapsedYears);

    const hasGlass = this.barriers.has('glass');
    const copperGrade = this.barriers.get('copper') ?? null;
    const bentoniteGrade = this.barriers.get('bentonite') ?? null;
    const graniteGrade = this.barriers.get('granite') ?? null;

    // Immediate check: no vitrified glass waste loaded
    if (!hasGlass && t >= 0.05) {
      return this.fail(
        'missing_glass',
        'No Vitrified Glass Matrix Loaded',
        'The deposition shaft has no vitrified waste form inside! Install the Glass Matrix first so radioactive isotopes are locked into solid borosilicate glass.',
        radiationPct,
        0
      );
    }

    // Groundwater intrusion starts after Year 100 (t >= 0.16)
    const groundwaterActive = t >= 0.16;
    let justTriggeredWater = false;
    if (groundwaterActive && !this.triggeredWater) {
      this.triggeredWater = true;
      justTriggeredWater = true;
    }

    // Compute seismic shockwave pulse envelope
    let seismicPulse = 0;
    let justTriggeredSeismic = false;
    for (let i = 0; i < SEISMIC_EVENTS_T.length; i++) {
      const evT = SEISMIC_EVENTS_T[i];
      const dist = Math.abs(t - evT);
      if (dist < 0.085) {
        const wave = Math.cos((dist / 0.085) * (Math.PI * 0.5));
        seismicPulse = Math.max(seismicPulse, wave * wave);
      }
      if (t >= evT - 0.03 && !this.triggeredSeismic.has(i)) {
        this.triggeredSeismic.add(i);
        justTriggeredSeismic = true;
      }
    }

    // Bentonite clay shock-absorption factor!
    // No bentonite -> 100% tectonic shear hits copper cask
    // Standard bentonite -> absorbs 52% of tectonic shear
    // Reinforced (Hi-Swell) bentonite -> absorbs 76% of tectonic shear
    const shockPassThrough =
      bentoniteGrade === 'reinforced' ? 0.24 : bentoniteGrade === 'standard' ? 0.48 : 1.0;

    const baseStress = this.scenario.seismicPeakMPa * (0.12 + 0.88 * seismicPulse);
    const effectiveStress = Math.round(baseStress * shockPassThrough);
    this.peakStress = Math.max(this.peakStress, effectiveStress);

    // Check failure conditions realistically along the 100,000-year timeline
    // 1. Granite Seal missing -> upper tunnel seal breach around Year 500 (t ~ 0.36)
    if (!graniteGrade && t >= 0.36) {
      this.integrity = Math.max(20, this.integrity - 55);
      return this.fail(
        'seal',
        'Upper Tunnel Seal Unplugged',
        'Without the Granite Backfill & Seal cap, groundwater flooded straight down the open deposition shaft from the tunnel above.',
        radiationPct,
        effectiveStress
      );
    }

    // 2. Seismic shear test failure when shockwave peaks and exceeds tectonic limit
    if (seismicPulse > 0.72 && effectiveStress > this.scenario.tectonicLimitMPa) {
      this.integrity = Math.max(12, this.integrity - 68);
      const reason = !bentoniteGrade
        ? 'Copper Cask Fractured by Seismic Shear!'
        : 'Standard Bentonite Overwhelmed by Fault Shear!';
      const detail = !bentoniteGrade
        ? `At ${this.elapsedYears.toLocaleString()} years, a ${this.scenario.seismicPeakMPa} MPa earthquake hit the rigid copper cask directly (${effectiveStress} MPa > ${this.scenario.tectonicLimitMPa} MPa limit). Add a Bentonite Clay Buffer to cushion the rock movement!`
        : `This active fault zone reached ${this.scenario.seismicPeakMPa} MPa! Standard bentonite let ${effectiveStress} MPa through. Upgrade to Hi-Swell Bentonite Clay to absorb the shear wave.`;
      return this.fail('seismic', reason, detail, radiationPct, effectiveStress);
    }

    // 3. Groundwater & sulfide corrosion test
    if (groundwaterActive && !this.paused) {
      let corrosionRate = 0;
      if (!copperGrade) {
        corrosionRate = 34 * this.scenario.groundwaterFlow;
      } else {
        // Bentonite dramatically slows water contact; copper thickness resists sulfide corrosion
        const waterBlock =
          bentoniteGrade === 'reinforced' ? 0.12 : bentoniteGrade === 'standard' ? 0.42 : 1.0;
        const copperRes = copperGrade === 'reinforced' ? 0.18 : 0.65;
        const effectiveCorrosion = this.scenario.sulfideCorrosion * waterBlock * copperRes;
        // On Site 03 (sulfideCorrosion 0.88), standard copper + standard bentonite = 0.88 * 0.42 * 0.65 = 0.24 -> breaches!
        // Reinforced copper + reinforced bentonite = 0.88 * 0.12 * 0.18 = 0.019 -> safe!
        if (effectiveCorrosion > 0.16) {
          corrosionRate = (effectiveCorrosion - 0.10) * 62;
        } else {
          // Gentle minor wear that stays well above 88% integrity
          corrosionRate = effectiveCorrosion * 6.5;
        }
      }
      this.integrity = Math.max(0, this.integrity - corrosionRate * dt);

      if (this.integrity < 45) {
        const reason = !copperGrade
          ? 'Groundwater Breached Exposed Glass Matrix!'
          : 'Pressurized Brine Corroded the Copper Cask!';
        const detail = !copperGrade
          ? `Without an Oxygen-Free Copper Cask, deep groundwater reached the glass core at ${this.elapsedYears.toLocaleString()} years. Always encapsulate vitrified glass inside copper!`
          : `In this high-groundwater fracture zone, mineral-rich brine penetrated past your barriers at ${this.elapsedYears.toLocaleString()} years. Upgrade to an 8 cm Thick-Wall Copper Cask and Hi-Swell Bentonite Clay!`;
        return this.fail('corrosion', reason, detail, radiationPct, effectiveStress);
      }
    }

    // Determine human-friendly simulation phase description
    let phaseLabel = 'THERMAL & SHORT-LIVED DECAY';
    let phaseDesc = 'Cesium-137 & Strontium-90 heat peaks, then rapidly decays by 99.9% over 300 years.';
    if (t >= 0.72) {
      phaseLabel = '100,000-YEAR LONG-TERM STABILITY';
      phaseDesc = 'Long-lived actinides decay toward natural uranium ore levels inside stable granite.';
    } else if (seismicPulse > 0.25) {
      phaseLabel = 'TECTONIC SEISMIC SHOCKWAVE';
      phaseDesc = bentoniteGrade
        ? 'Bentonite clay buffer flexes like a shock absorber, dampening shear stress!'
        : 'WARNING: Seismic shear wave striking rigid canister directly!';
    } else if (t >= 0.16) {
      phaseLabel = 'GROUNDWATER INTRUSION TEST';
      phaseDesc = bentoniteGrade
        ? 'Bentonite clay swells on contact with groundwater, sealing granite micro-fractures.'
        : 'Groundwater seeping directly into the deposition shaft!';
    }

    // Success at 100,000 years!
    if (t >= 1) {
      this.running = false;
      this.finishedResult = {
        certified: true,
        failedAtYear: null,
        failureReason: null,
        failureCause: null,
        finalIntegrity: Math.round(this.integrity),
        peakStressMPa: this.peakStress,
        finalRadiationPct: Number(radiationPct.toFixed(1)),
      };
      return {
        elapsedYears: 100000,
        progress: 1,
        radiationPct,
        barrierIntegrity: Math.round(this.integrity),
        tectonicStressMPa: effectiveStress,
        groundwaterActive: true,
        seismicPulse: 0,
        phaseLabel: 'CERTIFIED · 100,000 YEARS',
        phaseDesc: 'All barriers held! Radiation has decayed to natural granite ore background levels.',
        justTriggeredSeismic,
        justTriggeredWater,
        finished: true,
        result: this.finishedResult,
      };
    }

    return {
      elapsedYears: this.elapsedYears,
      progress: t,
      radiationPct,
      barrierIntegrity: Math.round(this.integrity),
      tectonicStressMPa: effectiveStress,
      groundwaterActive,
      seismicPulse,
      phaseLabel,
      phaseDesc,
      justTriggeredSeismic,
      justTriggeredWater,
      finished: false,
      result: null,
    };
  }

  private fail(
    cause: 'missing_glass' | 'corrosion' | 'seismic' | 'seal',
    reason: string,
    detail: string,
    radiationPct: number,
    stress: number
  ): SimTickOutput {
    this.running = false;
    this.finishedResult = {
      certified: false,
      failedAtYear: this.elapsedYears,
      failureReason: `${reason} — ${detail}`,
      failureCause: cause,
      finalIntegrity: Math.round(this.integrity),
      peakStressMPa: this.peakStress,
      finalRadiationPct: Number(radiationPct.toFixed(1)),
    };
    return {
      elapsedYears: this.elapsedYears,
      progress: Math.min(1, this.simTime / SIM_DURATION_SEC),
      radiationPct,
      barrierIntegrity: Math.round(this.integrity),
      tectonicStressMPa: stress,
      groundwaterActive: this.triggeredWater,
      seismicPulse: cause === 'seismic' ? 1 : 0,
      phaseLabel: 'BARRIER BREACH DETECTED',
      phaseDesc: reason,
      justTriggeredSeismic: false,
      justTriggeredWater: false,
      finished: true,
      result: this.finishedResult,
    };
  }
}
