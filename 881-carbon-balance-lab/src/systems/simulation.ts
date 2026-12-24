import EventEmitter from 'eventemitter3';
import { BUILDABLE_MAP, CONCEPT_POPUPS, TUTORIAL_STEPS } from '../config/climateData';
import type { BuildableId, ConceptPopup, ScreenState, SimStateSnapshot } from '../types';

export interface SimEvents {
  stateChanged: (snapshot: SimStateSnapshot) => void;
  built: (id: BuildableId, count: number) => void;
  refunded: (id: BuildableId, count: number) => void;
  shortCircuit: () => void;
  permitFreeze: () => void;
  popup: (popup: ConceptPopup) => void;
  netZeroReached: () => void;
  ended: (won: boolean, snapshot: SimStateSnapshot) => void;
}

const START_YEAR = 2026;
const END_YEAR = 2050;
const SECONDS_PER_YEAR = 7.5; // 24 years * 7.5s = 180s full run
const GRANT_INTERVAL_S = 10.0;
const BASE_GRANT_M = 45;
const BASELINE_EMISSIONS = 100; // 90 Mt preventable/point-source + 10 Mt residual floor
const RESIDUAL_FLOOR = 10;
const BASE_CLEAN_SUPPLY_MW = 18;
const NET_ZERO_HOLD_TARGET = 5.0;

export class ClimateSimulation extends EventEmitter<SimEvents> {
  public screen: ScreenState = 'title';
  public won = false;
  public paused = false;

  private elapsedSeconds = 0;
  private budget = 320;
  private grantTimer = 0;
  private shortCircuitTimer = 0;
  private shortCircuitCount = 0;
  private permitFreezeTimer = 0;
  private permitFreezeCount = 0;
  private communityTrust = 75;
  private netZeroHoldSeconds = 0;
  private wasNetZero = false;
  private weatheringUnlocked = false;
  private greenwashWarning = false;

  private counts: Record<BuildableId, number> = {
    turbine: 1,
    prevention: 0,
    scrubber: 0,
    weathering: 0,
    dac: 0,
  };

  private tutorialActive = false;
  private tutorialStep = 0;
  private activePopupId: string | null = null;
  private seenPopups = new Set<string>();
  private totalSpendOnCarbon = 0;
  private totalTonsAddressed = 0;

  public startNewGame(skipTutorial = false): void {
    this.screen = 'playing';
    this.won = false;
    this.paused = false;
    this.elapsedSeconds = 0;
    this.budget = 320;
    this.grantTimer = 0;
    this.shortCircuitTimer = 0;
    this.shortCircuitCount = 0;
    this.permitFreezeTimer = 0;
    this.permitFreezeCount = 0;
    this.communityTrust = 75;
    this.netZeroHoldSeconds = 0;
    this.wasNetZero = false;
    this.weatheringUnlocked = false;
    this.greenwashWarning = false;
    this.counts = {
      turbine: 1,
      prevention: 0,
      scrubber: 0,
      weathering: 0,
      dac: 0,
    };
    this.tutorialActive = !skipTutorial;
    this.tutorialStep = 0;
    this.activePopupId = null;
    this.seenPopups.clear();
    this.totalSpendOnCarbon = 0;
    this.totalTonsAddressed = 0;
    this.emitState();
  }

  public setPaused(p: boolean): void {
    this.paused = p;
    this.emitState();
  }

  public advanceTutorial(): void {
    if (!this.tutorialActive) return;
    if (this.tutorialStep < TUTORIAL_STEPS.length - 1) {
      this.tutorialStep++;
    } else {
      this.tutorialActive = false;
    }
    this.emitState();
  }

  public skipTutorial(): void {
    this.tutorialActive = false;
    this.emitState();
  }

  public dismissPopup(): void {
    if (this.activePopupId) {
      this.activePopupId = null;
      this.emitState();
    }
  }

  private triggerPopup(id: string): void {
    if (this.seenPopups.has(id)) return;
    const popup = CONCEPT_POPUPS[id];
    if (!popup) return;
    this.seenPopups.add(id);
    this.activePopupId = id;
    this.emit('popup', popup);
    this.emitState();
  }

  public canBuild(id: BuildableId): { ok: boolean; reason?: string } {
    if (this.screen !== 'playing') return { ok: false, reason: 'Not playing' };
    const cfg = BUILDABLE_MAP[id];
    if (!cfg) return { ok: false, reason: 'Unknown' };
    if (id === 'weathering' && !this.weatheringUnlocked) {
      return { ok: false, reason: 'Locked' };
    }
    if (id === 'turbine' && this.permitFreezeTimer > 0) {
      return { ok: false, reason: 'Permit Freeze' };
    }
    if (this.counts[id] >= cfg.maxUnits) {
      return { ok: false, reason: 'Max Built' };
    }
    if (this.budget < cfg.buildCost) {
      return { ok: false, reason: 'Need $' + cfg.buildCost + 'M' };
    }
    return { ok: true };
  }

  public build(id: BuildableId): boolean {
    const check = this.canBuild(id);
    if (!check.ok) return false;

    const cfg = BUILDABLE_MAP[id];
    this.budget -= cfg.buildCost;
    this.counts[id] += 1;

    if (cfg.trustBonusOnBuild > 0) {
      this.communityTrust = Math.min(100, this.communityTrust + cfg.trustBonusOnBuild);
    }

    if (cfg.co2Reduction > 0) {
      this.totalSpendOnCarbon += cfg.costPerTon * cfg.co2Reduction;
      this.totalTonsAddressed += cfg.co2Reduction;
    }

    this.emit('built', id, this.counts[id]);

    // Check tutorial interactive build step
    if (this.tutorialActive) {
      const step = TUTORIAL_STEPS[this.tutorialStep];
      if (step?.waitForBuild === id) {
        this.advanceTutorial();
      }
    }

    // Unlock Enhanced Rock Weathering after 2 Prevention or Scrubber builds
    if (!this.weatheringUnlocked && this.counts.prevention + this.counts.scrubber >= 2) {
      this.weatheringUnlocked = true;
      this.triggerPopup('unlock_weathering');
    }

    // First point-source scrubber explanation
    if (id === 'scrubber' && this.counts.scrubber === 1) {
      this.triggerPopup('first_scrubber');
    }

    // Early DAC warning if preventable emissions are still high (>40 Mt left)
    const preventableLeft = this.getPreventableRemaining();
    if (id === 'dac' && preventableLeft > 40) {
      this.communityTrust = Math.max(0, this.communityTrust - 12);
      this.triggerPopup('early_dac_warning');
    }

    // Residual zone milestone when preventable & scrubber emissions are cleared
    if (preventableLeft <= 0 && !this.seenPopups.has('residual_zone')) {
      this.triggerPopup('residual_zone');
    }

    // Check immediate grid overload -> short circuit
    this.checkGridOverload();
    this.checkTrustPermitFreeze();

    this.emitState();
    return true;
  }

  public refund(id: BuildableId): boolean {
    if (this.screen !== 'playing') return false;
    if (id === 'turbine' && this.counts.turbine <= 0) return false;
    if (this.counts[id] <= 0) return false;

    const cfg = BUILDABLE_MAP[id];
    this.counts[id] -= 1;
    this.budget += Math.round(cfg.buildCost * 0.5);
    this.emit('refunded', id, this.counts[id]);
    this.checkGridOverload();
    this.emitState();
    return true;
  }

  private getCleanSupplyMW(): number {
    const base = BASE_CLEAN_SUPPLY_MW + (this.counts.turbine - 1) * 10;
    // During short circuit, effective clean grid capacity temporarily dips by 25%
    return this.shortCircuitTimer > 0 ? Math.round(base * 0.75) : base;
  }

  private getPowerDemandMW(): number {
    return (
      this.counts.prevention * BUILDABLE_MAP.prevention.energyMW +
      this.counts.scrubber * BUILDABLE_MAP.scrubber.energyMW +
      this.counts.weathering * BUILDABLE_MAP.weathering.energyMW +
      this.counts.dac * BUILDABLE_MAP.dac.energyMW
    );
  }

  private getPreventableRemaining(): number {
    const prevented =
      this.counts.prevention * BUILDABLE_MAP.prevention.co2Reduction +
      this.counts.scrubber * BUILDABLE_MAP.scrubber.co2Reduction;
    return Math.max(0, BASELINE_EMISSIONS - RESIDUAL_FLOOR - prevented);
  }

  private checkGridOverload(): void {
    const rawSupply = BASE_CLEAN_SUPPLY_MW + (this.counts.turbine - 1) * 10;
    const demand = this.getPowerDemandMW();
    if (demand > rawSupply && this.shortCircuitTimer <= 0) {
      this.shortCircuitTimer = 8.0;
      this.shortCircuitCount += 1;
      this.communityTrust = Math.max(0, this.communityTrust - 16);
      this.emit('shortCircuit');
      this.triggerPopup('first_short_circuit');
    }
  }

  private checkTrustPermitFreeze(): void {
    if (this.communityTrust < 35 && this.permitFreezeTimer <= 0) {
      this.permitFreezeTimer = 10.0;
      this.permitFreezeCount += 1;
      this.emit('permitFreeze');
      this.triggerPopup('first_permit_freeze');
    }
  }

  public step(dtSeconds: number): void {
    if (this.screen !== 'playing' || this.paused) return;
    // Pause simulation clock while an educational concept modal is open
    if (this.activePopupId !== null) return;

    const dt = Math.min(Math.max(dtSeconds, 0), 0.25);
    this.elapsedSeconds += dt;

    // Grant income cycle
    this.grantTimer += dt;
    if (this.grantTimer >= GRANT_INTERVAL_S) {
      this.grantTimer -= GRANT_INTERVAL_S;
      const trustMultiplier = 0.75 + (this.communityTrust / 100) * 0.5;
      this.budget += Math.round(BASE_GRANT_M * trustMultiplier);
    }

    // Short-circuit timer & continuous overload check
    if (this.shortCircuitTimer > 0) {
      this.shortCircuitTimer = Math.max(0, this.shortCircuitTimer - dt);
      if (this.shortCircuitTimer === 0) {
        this.checkGridOverload();
      }
    } else {
      this.checkGridOverload();
    }

    // Greenwashing trust drain if DAC is running while preventable emissions > 40 Mt
    const preventableLeft = this.getPreventableRemaining();
    this.greenwashWarning = this.counts.dac > 0 && preventableLeft > 40;
    if (this.greenwashWarning) {
      this.communityTrust = Math.max(0, this.communityTrust - 2.2 * dt);
    } else if (this.shortCircuitTimer <= 0) {
      // Steady trust recovery when operating cleanly
      this.communityTrust = Math.min(100, this.communityTrust + 1.4 * dt);
    }

    // Permit freeze timer
    if (this.permitFreezeTimer > 0) {
      this.permitFreezeTimer = Math.max(0, this.permitFreezeTimer - dt);
      if (this.communityTrust >= 48) {
        this.permitFreezeTimer = 0;
      }
    } else {
      this.checkTrustPermitFreeze();
    }

    // Net Zero tracking
    const snap = this.getSnapshot();
    if (snap.netCO2 <= 0 && this.shortCircuitTimer <= 0) {
      if (!this.wasNetZero) {
        this.wasNetZero = true;
        this.emit('netZeroReached');
      }
      this.netZeroHoldSeconds += dt;
      if (this.netZeroHoldSeconds >= NET_ZERO_HOLD_TARGET) {
        this.screen = 'gameover';
        this.won = true;
        const finalSnap = this.getSnapshot();
        this.emit('stateChanged', finalSnap);
        this.emit('ended', true, finalSnap);
        return;
      }
    } else {
      this.netZeroHoldSeconds = Math.max(0, this.netZeroHoldSeconds - dt * 1.5);
      if (snap.netCO2 > 0) this.wasNetZero = false;
    }

    // 2050 Deadline check
    if (snap.year >= END_YEAR) {
      this.screen = 'gameover';
      this.won = snap.netCO2 <= 0 && this.shortCircuitTimer <= 0;
      const finalSnap = this.getSnapshot();
      this.emit('stateChanged', finalSnap);
      this.emit('ended', this.won, finalSnap);
      return;
    }

    this.emitState();
  }

  public getSnapshot(): SimStateSnapshot {
    const preventableRemaining = this.getPreventableRemaining();
    const dirtyBackupCO2 = this.shortCircuitTimer > 0 ? 18 : 0;
    const totalEmissions = preventableRemaining + RESIDUAL_FLOOR + dirtyBackupCO2;

    const totalRemoval =
      this.counts.weathering * BUILDABLE_MAP.weathering.co2Reduction +
      this.counts.dac * BUILDABLE_MAP.dac.co2Reduction;

    const netCO2 = totalEmissions - totalRemoval;
    const cleanSupplyMW = this.getCleanSupplyMW();
    const powerDemandMW = Math.round(this.getPowerDemandMW() * 10) / 10;
    const year = Math.min(END_YEAR, START_YEAR + Math.floor(this.elapsedSeconds / SECONDS_PER_YEAR));
    const avgCostPerTon =
      this.totalTonsAddressed > 0
        ? Math.round(this.totalSpendOnCarbon / this.totalTonsAddressed)
        : 0;

    // Score rewards CO2 reduction, high trust, low $/ton, and zero short-circuits
    const reducedTons = Math.max(0, BASELINE_EMISSIONS - netCO2);
    const efficiencyBonus = avgCostPerTon > 0 ? Math.max(0, 260 - avgCostPerTon) * 2 : 0;
    const score = Math.max(
      0,
      Math.round(
        reducedTons * 10 +
          this.communityTrust * 3 +
          efficiencyBonus -
          this.shortCircuitCount * 80 -
          this.permitFreezeCount * 60 +
          (this.won ? 500 : 0),
      ),
    );

    return {
      screen: this.screen,
      won: this.won,
      score,
      lives: Math.max(0, Math.round(this.communityTrust)),
      year,
      elapsedSeconds: Math.round(this.elapsedSeconds * 10) / 10,
      budget: this.budget,
      grantProgress: this.grantTimer / GRANT_INTERVAL_S,
      cleanSupplyMW,
      powerDemandMW,
      shortCircuitTimer: Math.round(this.shortCircuitTimer * 10) / 10,
      dirtyBackupCO2,
      communityTrust: Math.round(this.communityTrust),
      permitFreezeTimer: Math.round(this.permitFreezeTimer * 10) / 10,
      greenwashWarning: this.greenwashWarning,
      baselineEmissions: BASELINE_EMISSIONS,
      residualFloor: RESIDUAL_FLOOR,
      totalEmissions,
      totalRemoval,
      netCO2,
      netZeroHoldSeconds: Math.round(this.netZeroHoldSeconds * 10) / 10,
      weatheringUnlocked: this.weatheringUnlocked,
      counts: { ...this.counts },
      avgCostPerTon,
      shortCircuitCount: this.shortCircuitCount,
      permitFreezeCount: this.permitFreezeCount,
      tutorialActive: this.tutorialActive,
      tutorialStep: this.tutorialStep,
      activePopupId: this.activePopupId,
      paused: this.paused,
      player: {
        budget: this.budget,
        trust: Math.round(this.communityTrust),
        netCO2,
      },
    };
  }

  private emitState(): void {
    this.emit('stateChanged', this.getSnapshot());
  }
}
