import {
  ConceptId,
  ControlsState,
  FusionBurst,
  SimParticle,
  TokamakState,
} from './types';

export interface SimEventCallbacks {
  onConceptTrigger?: (id: ConceptId) => void;
  onFusionBurst?: (intensity: number) => void;
  onWallStrike?: () => void;
  onBoronize?: () => void;
  onQuench?: () => void;
  onDivertor?: () => void;
  onGameOver?: () => void;
}

const MAX_PARTICLES = 140;
const MAX_BURSTS = 24;

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export class TokamakSimulation {
  public state: TokamakState;
  public particles: SimParticle[] = [];
  public bursts: FusionBurst[] = [];
  private callbacks: SimEventCallbacks;
  private ignitionHoldTimer = 0;
  private wallStrikeSfxCooldown = 0;
  private fusionSpawnAccum = 0;
  private rngState = 133742;

  constructor(callbacks: SimEventCallbacks = {}) {
    this.callbacks = callbacks;
    this.state = this.createInitialState('title');
    this.seedParticles();
  }

  private nextRand(): number {
    // Deterministic LCG so window.game.sim() is reproducible
    this.rngState = (this.rngState * 1664525 + 1013904223) >>> 0;
    return this.rngState / 4294967296;
  }

  public createInitialState(screen: TokamakState['screen']): TokamakState {
    return {
      screen,
      paused: false,
      elapsed: 0,
      score: 0,
      lives: 3,

      temperatureMC: 48,
      stability: 92,
      qFactor: 0.08,
      peakQ: 0.08,
      ignitionSeconds: 0,
      energyReserves: 80,
      wallIntegrity: 100,
      tungstenDebris: 0,
      heliumAsh: 0,
      lawsonProduct: 0.35,

      idealToroidal: 52,
      idealPoloidal: 50,
      plasmaRadialOffset: 0,
      instabilityWave: 0.06,
      wallTouching: false,
      touchSide: 'none',

      boronizationTimer: 0,
      quenchTimer: 0,
      quenchFlash: 0,
      divertorPulse: 0,

      controls: {
        toroidalField: 52,
        poloidalField: 50,
        neutralBeam: 30,
        dtRatio: 50,
      },
      unlocked: {
        divertor: false,
        dtMixer: false,
        lawsonReadout: false,
      },
      seenConcepts: [],
      pendingConcept: null,

      tutorialActive: true,
      tutorialStep: 0,

      gameOverReason: '',
    };
  }

  public startNewRun(skipTutorial = false): void {
    this.rngState = 133742;
    this.ignitionHoldTimer = 0;
    this.wallStrikeSfxCooldown = 0;
    this.fusionSpawnAccum = 0;
    this.state = this.createInitialState('playing');
    this.state.tutorialActive = !skipTutorial;
    this.state.tutorialStep = 0;
    this.bursts = [];
    this.seedParticles();
  }

  private seedParticles(): void {
    this.particles = [];
    for (let i = 0; i < 84; i++) {
      const kind = i % 2 === 0 ? 'deuterium' : 'tritium';
      this.particles.push({
        kind,
        angle: this.nextRand() * Math.PI * 2,
        radialOffset: (this.nextRand() - 0.5) * 0.55,
        angularVel: 0.9 + this.nextRand() * 1.1,
        radialVel: 0,
        life: 10,
        maxLife: 10,
        size: 2.2 + this.nextRand() * 1.8,
      });
    }
  }

  public setControl(key: keyof ControlsState, value: number): void {
    if (key === 'neutralBeam') {
      this.state.controls[key] = clamp(value, 0, 100);
    } else if (key === 'dtRatio') {
      this.state.controls[key] = clamp(value, 15, 85);
    } else {
      this.state.controls[key] = clamp(value, 10, 100);
    }
  }

  public triggerBoronization(): boolean {
    const s = this.state;
    if (s.screen !== 'playing' || s.boronizationTimer > 0 || s.energyReserves < 35) {
      return false;
    }
    s.energyReserves = Math.max(0, s.energyReserves - 35);
    s.boronizationTimer = 5.0;
    this.callbacks.onBoronize?.();
    return true;
  }

  public triggerQuench(): boolean {
    const s = this.state;
    if (s.screen !== 'playing' || s.quenchTimer > 0) {
      return false;
    }
    s.quenchTimer = 3.5;
    s.quenchFlash = 1.0;
    s.temperatureMC = Math.min(s.temperatureMC, 22);
    s.instabilityWave = 0.04;
    s.plasmaRadialOffset = 0;
    s.wallTouching = false;
    s.touchSide = 'none';
    s.controls.neutralBeam = Math.min(s.controls.neutralBeam, 20);
    s.tungstenDebris = Math.max(0, s.tungstenDebris - 15);
    this.callbacks.onQuench?.();
    return true;
  }

  public triggerDivertor(): boolean {
    const s = this.state;
    if (s.screen !== 'playing' || !s.unlocked.divertor || s.heliumAsh < 5) {
      return false;
    }
    s.heliumAsh = Math.max(0, s.heliumAsh - 45);
    s.divertorPulse = 1.0;
    // Remove excess helium ash particles visually
    this.particles = this.particles.filter(
      (p) => p.kind !== 'helium' || this.nextRand() > 0.65
    );
    this.callbacks.onDivertor?.();
    return true;
  }

  private triggerConcept(id: ConceptId): void {
    const s = this.state;
    if (s.tutorialActive || s.seenConcepts.includes(id) || s.pendingConcept !== null) {
      return;
    }
    s.seenConcepts.push(id);
    s.pendingConcept = id;
    s.paused = true;
    this.callbacks.onConceptTrigger?.(id);
  }

  public dismissConcept(): void {
    if (this.state.pendingConcept !== null) {
      this.state.pendingConcept = null;
      this.state.paused = false;
    }
  }

  public step(dt: number): void {
    const clampedDt = Math.min(dt, 0.05);
    const s = this.state;

    // Gentle live backdrop animation on title screen
    if (s.screen === 'title') {
      s.elapsed += clampedDt;
      s.temperatureMC = 115 + Math.sin(s.elapsed * 0.7) * 14;
      s.instabilityWave = 0.07 + Math.sin(s.elapsed * 1.1) * 0.03;
      s.plasmaRadialOffset = Math.sin(s.elapsed * 0.5) * 0.08;
      this.stepParticles(clampedDt, 0.55);
      return;
    }

    if (s.screen !== 'playing' || s.paused) {
      return;
    }

    s.elapsed += clampedDt;
    if (this.wallStrikeSfxCooldown > 0) {
      this.wallStrikeSfxCooldown -= clampedDt;
    }
    if (s.quenchFlash > 0) {
      s.quenchFlash = Math.max(0, s.quenchFlash - clampedDt * 1.4);
    }
    if (s.divertorPulse > 0) {
      s.divertorPulse = Math.max(0, s.divertorPulse - clampedDt * 1.3);
    }

    // Active Boronization coating
    if (s.boronizationTimer > 0) {
      s.boronizationTimer = Math.max(0, s.boronizationTimer - clampedDt);
      s.wallIntegrity = Math.min(100, s.wallIntegrity + 5.6 * clampedDt);
      s.tungstenDebris = Math.max(0, s.tungstenDebris - 14 * clampedDt);
      if (this.particles.length < MAX_PARTICLES && this.nextRand() < 0.7) {
        this.particles.push({
          kind: 'boron',
          angle: this.nextRand() * Math.PI * 2,
          radialOffset: this.nextRand() > 0.5 ? 0.92 : -0.92,
          angularVel: 1.8 + this.nextRand() * 1.2,
          radialVel: (this.nextRand() - 0.5) * 0.25,
          life: 0,
          maxLife: 1.2 + this.nextRand() * 0.8,
          size: 3.2,
        });
      }
    }

    // Quench recovery cooldown
    if (s.quenchTimer > 0) {
      s.quenchTimer = Math.max(0, s.quenchTimer - clampedDt);
      s.temperatureMC += (20 - s.temperatureMC) * Math.min(1, clampedDt * 3.0);
      s.qFactor = Math.max(0, s.qFactor * (1 - clampedDt * 4));
      s.instabilityWave = Math.max(0.03, s.instabilityWave * (1 - clampedDt * 3));
      s.plasmaRadialOffset *= 1 - clampedDt * 3;
      this.stepParticles(clampedDt, 0.02);
      return;
    }

    // 1. Dynamic equilibrium targets
    const driftScale = s.tutorialActive ? 0.35 : 1.0;
    const tempPressure = clamp((s.temperatureMC - 20) / 160, 0, 1.15);
    const toroidalDrift =
      (Math.sin(s.elapsed * 0.29) * 5.5 + Math.cos(s.elapsed * 0.67) * 3.0) * driftScale;
    s.idealToroidal = clamp(32 + tempPressure * 52 + toroidalDrift, 22, 90);

    const poloidalDrift =
      (Math.sin(s.elapsed * 0.23 + 1.1) * 16 + Math.cos(s.elapsed * 0.53) * 8) * driftScale;
    s.idealPoloidal = clamp(52 + poloidalDrift, 20, 86);

    // 2. Magnetic balance -> radial offset & MHD instability wave
    const torErr = s.idealToroidal - s.controls.toroidalField; // positive => under-pinched => drifts outward
    const polErr = Math.abs(s.idealPoloidal - s.controls.poloidalField);

    const targetOffset = clamp(torErr / 34, -1.08, 1.08);
    s.plasmaRadialOffset += (targetOffset - s.plasmaRadialOffset) * Math.min(1, clampedDt * 2.8);

    const heatStress = Math.max(0, (s.temperatureMC - 135) / 85) * 0.22;
    const debrisStress = (s.tungstenDebris / 100) * 0.24;
    const targetWave = clamp(
      0.04 + (polErr / 42) * 0.72 + Math.abs(s.plasmaRadialOffset) * 0.25 + heatStress + debrisStress,
      0.03,
      1.0
    );
    s.instabilityWave += (targetWave - s.instabilityWave) * Math.min(1, clampedDt * 3.0);

    // Stability percentage (0..100)
    const rawStability =
      100 -
      Math.abs(torErr) * 1.15 -
      polErr * 1.15 -
      s.tungstenDebris * 0.32 -
      (s.wallTouching ? 16 : 0);
    s.stability += (clamp(rawStability, 0, 100) - s.stability) * Math.min(1, clampedDt * 4.0);

    // 3. Wall contact detection
    const outerReach = s.plasmaRadialOffset + s.instabilityWave * 0.48;
    const innerReach = -s.plasmaRadialOffset + s.instabilityWave * 0.48;
    const contactThreshold = 0.78;
    if (outerReach > contactThreshold) {
      s.wallTouching = true;
      s.touchSide = 'outer';
    } else if (innerReach > contactThreshold) {
      s.wallTouching = true;
      s.touchSide = 'inner';
    } else {
      s.wallTouching = false;
      s.touchSide = 'none';
    }

    if (s.wallTouching) {
      const penetration = Math.max(outerReach, innerReach) - contactThreshold;
      const tempFactor = clamp(s.temperatureMC / 100, 0.35, 2.0);
      const dmgRate = (s.tutorialActive ? 2.0 : 8.5) * (0.45 + penetration * 2.2) * tempFactor;
      s.wallIntegrity = Math.max(0, s.wallIntegrity - dmgRate * clampedDt);
      s.tungstenDebris = Math.min(100, s.tungstenDebris + (14 + penetration * 24) * clampedDt);

      // Emit tungsten debris sparks
      if (this.particles.length < MAX_PARTICLES && this.nextRand() < 0.8) {
        this.particles.push({
          kind: 'debris',
          angle: this.nextRand() * Math.PI * 2,
          radialOffset: s.touchSide === 'outer' ? 0.92 : -0.92,
          angularVel: (this.nextRand() - 0.5) * 1.5,
          radialVel: (s.touchSide === 'outer' ? -1 : 1) * (0.35 + this.nextRand() * 0.5),
          life: 0,
          maxLife: 1.0 + this.nextRand() * 0.7,
          size: 3.0 + this.nextRand() * 1.8,
        });
      }

      if (this.wallStrikeSfxCooldown <= 0) {
        this.wallStrikeSfxCooldown = 0.45;
        this.callbacks.onWallStrike?.();
      }
    } else {
      // Slow natural debris clearance when confined
      s.tungstenDebris = Math.max(0, s.tungstenDebris - 2.4 * clampedDt);
    }

    // 4. D-T Fuel Ratio drift (once unlocked)
    if (s.unlocked.dtMixer && s.qFactor > 0.4) {
      const driftDir = Math.sin(s.elapsed * 0.19) >= 0 ? 1 : -1;
      s.controls.dtRatio = clamp(s.controls.dtRatio + driftDir * 1.45 * clampedDt, 15, 85);
    }

    // 5. Fusion Reactivity, Alpha Heating, Temperature & Q-Factor
    // D-T reactivity curve peaking around 152 M °C
    const tDiff = (s.temperatureMC - 152) / 56;
    const tempCurve =
      s.temperatureMC < 35
        ? 0
        : clamp(Math.exp(-0.5 * tDiff * tDiff) * clamp((s.temperatureMC - 35) / 55, 0, 1), 0, 1);

    const fT = s.controls.dtRatio / 100;
    const fD = 1 - fT;
    const dtMixFactor = clamp(4 * fD * fT, 0.25, 1.0); // 1.0 at 50/50

    const confinementFactor = Math.pow(clamp(s.stability / 100, 0.05, 1), 1.25);
    const purityFactor = clamp(1 - s.tungstenDebris * 0.0065 - s.heliumAsh * 0.0055, 0.15, 1.0);

    const fusionPowerMW = tempCurve * dtMixFactor * confinementFactor * purityFactor * 195;
    const beamPowerMW = s.controls.neutralBeam * 1.15;
    const alphaSelfHeatMW = fusionPowerMW * 0.24;

    // Temperature evolution
    const coolingLoss =
      (s.temperatureMC - 18) * (0.22 + (1 - s.stability / 100) * 0.45 + s.tungstenDebris * 0.0075);
    const heatingGain = beamPowerMW * 0.52 + alphaSelfHeatMW * 0.42;
    s.temperatureMC = clamp(s.temperatureMC + (heatingGain - coolingLoss) * clampedDt * 0.55, 15, 220);

    // Q = Fusion Power Out / Heating Power In
    const denomMW = Math.max(18, beamPowerMW);
    const rawQ = fusionPowerMW / denomMW;
    s.qFactor += (rawQ - s.qFactor) * Math.min(1, clampedDt * 3.5);
    if (s.qFactor > s.peakQ) {
      s.peakQ = s.qFactor;
    }

    // Lawson Triple Product (n * T * tau_E) in 10^21 keV*s/m^3
    const tauE = 0.4 + confinementFactor * purityFactor * 2.2;
    const tempKeV = s.temperatureMC / 11.6;
    const density = 0.8 + (s.controls.toroidalField / 100) * 0.65;
    const rawLawson = (density * tempKeV * tauE) / 10.5;
    s.lawsonProduct += (rawLawson - s.lawsonProduct) * Math.min(1, clampedDt * 3.0);

    // 6. Energy Reserves, Clean Power Score & Helium Ash
    if (s.qFactor >= 1.0) {
      s.ignitionSeconds += clampedDt;
      this.ignitionHoldTimer += clampedDt;
      const netMW = Math.max(8, fusionPowerMW - beamPowerMW * 0.5);
      s.energyReserves = Math.min(200, s.energyReserves + netMW * 0.085 * clampedDt);
      s.score += netMW * 0.18 * clampedDt;
    } else if (fusionPowerMW > 10) {
      this.ignitionHoldTimer = Math.max(0, this.ignitionHoldTimer - clampedDt * 0.5);
      s.energyReserves = Math.min(200, s.energyReserves + fusionPowerMW * 0.025 * clampedDt);
      s.score += fusionPowerMW * 0.05 * clampedDt;
    }

    // Helium ash buildup once divertor is unlocked
    if (s.unlocked.divertor && fusionPowerMW > 20) {
      s.heliumAsh = Math.min(100, s.heliumAsh + (fusionPowerMW / 195) * 4.2 * clampedDt);
    }

    // Lives derived from wall integrity tiers
    s.lives = s.wallIntegrity > 66 ? 3 : s.wallIntegrity > 33 ? 2 : s.wallIntegrity > 0 ? 1 : 0;

    // 7. Educational Concept Triggers & Tool Unlocks
    if (!s.tutorialActive) {
      if (s.instabilityWave > 0.42 && !s.seenConcepts.includes('first_instability')) {
        this.triggerConcept('first_instability');
      } else if (s.wallTouching && !s.seenConcepts.includes('wall_contact')) {
        this.triggerConcept('wall_contact');
      } else if (
        s.wallIntegrity < 82 &&
        s.energyReserves >= 35 &&
        !s.seenConcepts.includes('boronization_ready')
      ) {
        this.triggerConcept('boronization_ready');
      } else if (this.ignitionHoldTimer >= 0.8 && !s.unlocked.divertor) {
        s.unlocked.divertor = true;
        this.triggerConcept('ignition_q1');
      } else if (s.score >= 120 && !s.unlocked.dtMixer) {
        s.unlocked.dtMixer = true;
        this.triggerConcept('unlock_dt_ratio');
      } else if (s.score >= 320 && !s.unlocked.lawsonReadout) {
        s.unlocked.lawsonReadout = true;
        this.triggerConcept('unlock_lawson');
      }
    }

    // 8. Check Game Over (Tungsten wall breach)
    if (s.wallIntegrity <= 0) {
      s.wallIntegrity = 0;
      s.screen = 'gameover';
      s.gameOverReason =
        'Uncontrolled plasma contact eroded the tungsten armor to 0%. An automatic Emergency Magnetic Quench shut down the reactor to protect the facility.';
      this.callbacks.onQuench?.();
      this.callbacks.onGameOver?.();
      return;
    }

    // 9. Update particles & fusion collision bursts
    const fusionIntensity = clamp(fusionPowerMW / 140, 0, 1.3);
    this.stepParticles(clampedDt, fusionIntensity);
  }

  private stepParticles(dt: number, fusionIntensity: number): void {
    const s = this.state;
    const speedMult = 0.65 + (s.temperatureMC / 150) * 1.45;

    // Spawn fusion bursts & helium ash proportionally to fusion intensity
    this.fusionSpawnAccum += fusionIntensity * dt * 7.5;
    while (this.fusionSpawnAccum >= 1) {
      this.fusionSpawnAccum -= 1;
      const angle = this.nextRand() * Math.PI * 2;
      const radial = s.plasmaRadialOffset * 0.6 + (this.nextRand() - 0.5) * 0.35;
      if (this.bursts.length < MAX_BURSTS) {
        this.bursts.push({
          angle,
          radialOffset: clamp(radial, -0.85, 0.85),
          age: 0,
          maxAge: 0.45 + this.nextRand() * 0.25,
          radius: 8 + fusionIntensity * 12,
        });
      }
      if (this.particles.length < MAX_PARTICLES && this.nextRand() < 0.65) {
        this.particles.push({
          kind: 'helium',
          angle,
          radialOffset: clamp(radial, -0.85, 0.85),
          angularVel: 0.45 + this.nextRand() * 0.5,
          radialVel: (this.nextRand() > 0.5 ? 1 : -1) * 0.12,
          life: 0,
          maxLife: 2.6 + this.nextRand() * 1.4,
          size: 3.1 + this.nextRand() * 1.4,
        });
      }
      if (s.screen === 'playing') {
        this.callbacks.onFusionBurst?.(fusionIntensity);
      }
    }

    // Advance bursts
    for (let i = this.bursts.length - 1; i >= 0; i--) {
      this.bursts[i].age += dt;
      if (this.bursts[i].age >= this.bursts[i].maxAge) {
        this.bursts.splice(i, 1);
      }
    }

    // Advance particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      if (p.kind === 'deuterium' || p.kind === 'tritium') {
        p.angle = (p.angle + p.angularVel * speedMult * dt) % (Math.PI * 2);
        // Pull gently toward plasma center + wave
        const wave = Math.sin(p.angle * 3 - s.elapsed * 5) * s.instabilityWave * 0.32;
        const targetR = clamp(s.plasmaRadialOffset * 0.65 + wave, -0.88, 0.88);
        p.radialOffset += (targetR - p.radialOffset) * dt * 1.6 + (this.nextRand() - 0.5) * 0.04;
        p.radialOffset = clamp(p.radialOffset, -0.92, 0.92);
      } else {
        p.life += dt;
        p.angle = (p.angle + p.angularVel * dt) % (Math.PI * 2);
        p.radialOffset = clamp(p.radialOffset + p.radialVel * dt, -0.96, 0.96);
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
        }
      }
    }
  }
}
