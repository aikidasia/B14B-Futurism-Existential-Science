import EventEmitter from 'eventemitter3';
import {
  CONCEPT_POPUPS,
  ENERGY_SOURCES,
  GRID_SLOTS,
  STARTING_BUDGET_B,
} from '../data/energyData';
import type {
  ConceptPopup,
  EnergySourceId,
  GridMetrics,
  GridSlotState,
  HistorySample,
  ScreenMode,
  SimSpeed,
} from '../types';

export interface SimEvents {
  updated: () => void;
  popup: (popup: ConceptPopup) => void;
  sfx: (key: 'place' | 'remove' | 'click' | 'alert' | 'battery' | 'popup' | 'success') => void;
  screenChanged: (screen: ScreenMode) => void;
}

/** 1 real second = 0.25 sim hours (15 sim minutes) at 1x speed -> 24h day = 96s at 1x, 48s at 2x */
const SIM_HOURS_PER_REAL_SEC = 0.25;

export class GridSim extends EventEmitter<SimEvents> {
  public screen: ScreenMode = 'title';
  public speed: SimSpeed = 1;
  public pausedByModal = false;
  public sandboxContinue = false;

  public slots: GridSlotState[] = [];
  public history: HistorySample[] = [];
  public metrics: GridMetrics;

  public tutorialStep = 0; // 0, 1, 2, or 3 (done)
  public seenPopups = new Set<string>();
  public activePopup: ConceptPopup | null = null;
  public comparatorOpen = false;

  private sampleAccumHours = 0;
  private reliabilityIntegral = 0;
  private reliabilityHours = 0;
  private blackoutSfxCooldown = 0;
  private solarNightTriggered = false;
  private blackoutTriggered = false;
  private coalRetiredTriggered = false;
  private prevCoalCount = 0;

  constructor(initialSeenPopups: string[] = []) {
    super();
    for (const id of initialSeenPopups) {
      this.seenPopups.add(id);
    }
    this.metrics = this.createInitialMetrics();
    this.resetGrid();
  }

  private createInitialMetrics(): GridMetrics {
    return {
      simHour: 0,
      clockHour: 6,
      dayNumber: 1,
      supplyGW: 34,
      generationGW: 34,
      batteryFlowGW: 0,
      demandGW: 30,
      rawDemandGW: 30,
      solarFactor: 0.15,
      windFactor: 0.72,
      reliabilityPct: 100,
      instabilityPct: 0,
      isBlackout: false,
      deathsPerTWh: 18.2,
      co2PerKWh: 720,
      landKm2PerTWh: 12,
      wasteScore: 84,
      totalBatteryStoredGWh: 0,
      totalBatteryCapGWh: 0,
      demandResponseActive: false,
      demandResponseLeftHours: 0,
      demandResponseCooldownHours: 0,
      budgetB: STARTING_BUDGET_B,
      score: 0,
      grade: 'B',
      endReason: null,
    };
  }

  public resetGrid(): void {
    this.slots = GRID_SLOTS.map((def) => ({
      ...def,
      installed: def.initialSource ?? null,
      upgraded: false,
      currentOutputGW: 0,
      storedGWh: 0,
    }));
    this.prevCoalCount = this.countSource('coal');
    this.history = [];
    this.sampleAccumHours = 0;
    this.reliabilityIntegral = 0;
    this.reliabilityHours = 0;
    this.blackoutSfxCooldown = 0;
    this.solarNightTriggered = false;
    this.blackoutTriggered = false;
    this.coalRetiredTriggered = false;
    this.sandboxContinue = false;
    this.activePopup = null;
    this.pausedByModal = false;
    this.speed = 1;
    this.tutorialStep = 0;

    this.metrics = this.createInitialMetrics();
    this.recomputeInstantaneous(0);
    this.recordHistorySample();
    this.emit('updated');
  }

  public startGame(): void {
    this.resetGrid();
    this.screen = 'playing';
    this.emit('screenChanged', 'playing');
    this.emit('updated');
  }

  public continueSandbox(): void {
    this.sandboxContinue = true;
    this.metrics.endReason = null;
    this.screen = 'playing';
    this.speed = 1;
    this.emit('screenChanged', 'playing');
    this.emit('updated');
  }

  public setSpeed(speed: SimSpeed): void {
    this.speed = speed;
    this.emit('updated');
  }

  public advanceTutorial(toStep: number): void {
    if (this.tutorialStep < toStep) {
      this.tutorialStep = toStep;
      this.emit('updated');
    }
  }

  public skipTutorial(): void {
    this.tutorialStep = 3;
    this.emit('updated');
  }

  public setComparatorOpen(open: boolean): void {
    this.comparatorOpen = open;
    this.pausedByModal = open || this.activePopup !== null;
    if (open && this.tutorialStep === 1) {
      this.tutorialStep = 2;
    }
    this.emit('updated');
  }

  public dismissPopup(): void {
    this.activePopup = null;
    this.pausedByModal = this.comparatorOpen;
    this.emit('updated');
  }

  private triggerConceptPopup(id: string): void {
    if (this.seenPopups.has(id) || this.activePopup) return;
    const card = CONCEPT_POPUPS[id];
    if (!card) return;
    this.seenPopups.add(id);
    this.activePopup = card;
    this.pausedByModal = true;
    this.emit('sfx', id === 'blackout_triggered' ? 'alert' : 'popup');
    this.emit('popup', card);
    this.emit('updated');
  }

  public countSource(sourceId: EnergySourceId): number {
    return this.slots.filter((s) => s.installed === sourceId).length;
  }

  public getSlotCost(slot: GridSlotState): number {
    if (!slot.installed) return 0;
    const base = ENERGY_SOURCES[slot.installed].costB;
    return slot.upgraded ? base + Math.ceil(base * 0.6) : base;
  }

  public getUpgradeCost(slot: GridSlotState): number {
    if (!slot.installed || slot.upgraded) return 0;
    return Math.ceil(ENERGY_SOURCES[slot.installed].costB * 0.6);
  }

  public placeSource(slotId: string, sourceId: EnergySourceId): boolean {
    const slot = this.slots.find((s) => s.id === slotId);
    if (!slot) return false;

    const def = ENERGY_SOURCES[sourceId];
    const refund = this.getSlotCost(slot);
    if (this.metrics.budgetB + refund < def.costB) {
      return false;
    }

    const wasCoal = slot.installed === 'coal';
    this.metrics.budgetB = this.metrics.budgetB + refund - def.costB;
    slot.installed = sourceId;
    slot.upgraded = false;
    slot.storedGWh = sourceId === 'battery' ? (def.storageGWh ?? 42) * 0.35 : 0;

    this.recomputeInstantaneous(0);
    this.emit('sfx', sourceId === 'battery' ? 'battery' : 'place');

    if (this.tutorialStep === 0 && sourceId !== 'coal') {
      this.tutorialStep = 1;
    }

    // Trigger K-12 explanation popups for first-time concepts
    if (sourceId === 'nuclear') {
      this.triggerConceptPopup('nuclear_placed');
    } else if (sourceId === 'battery') {
      this.triggerConceptPopup('battery_placed');
    } else if (wasCoal && !this.coalRetiredTriggered) {
      this.coalRetiredTriggered = true;
      this.triggerConceptPopup('coal_retired');
    }

    this.prevCoalCount = this.countSource('coal');
    this.emit('updated');
    return true;
  }

  public upgradeSlot(slotId: string): boolean {
    const slot = this.slots.find((s) => s.id === slotId);
    if (!slot || !slot.installed || slot.upgraded) return false;
    const cost = this.getUpgradeCost(slot);
    if (this.metrics.budgetB < cost) return false;

    this.metrics.budgetB -= cost;
    slot.upgraded = true;
    this.recomputeInstantaneous(0);
    this.emit('sfx', 'place');
    this.emit('updated');
    return true;
  }

  public removeSource(slotId: string): boolean {
    const slot = this.slots.find((s) => s.id === slotId);
    if (!slot || !slot.installed) return false;

    const wasCoal = slot.installed === 'coal';
    const refund = this.getSlotCost(slot);
    this.metrics.budgetB += refund;
    slot.installed = null;
    slot.upgraded = false;
    slot.currentOutputGW = 0;
    slot.storedGWh = 0;

    this.recomputeInstantaneous(0);
    this.emit('sfx', 'remove');

    if (wasCoal && !this.coalRetiredTriggered && this.countSource('coal') < this.prevCoalCount) {
      this.coalRetiredTriggered = true;
      this.triggerConceptPopup('coal_retired');
    }
    this.prevCoalCount = this.countSource('coal');
    this.emit('updated');
    return true;
  }

  public activateDemandResponse(): boolean {
    if (this.metrics.demandResponseActive || this.metrics.demandResponseCooldownHours > 0) {
      return false;
    }
    this.metrics.demandResponseActive = true;
    this.metrics.demandResponseLeftHours = 3.5;
    this.recomputeInstantaneous(0);
    this.emit('sfx', 'battery');
    this.triggerConceptPopup('demand_response_used');
    this.emit('updated');
    return true;
  }

  /** Computes realistic 24h demand curve (GW) given clockHour in [0, 24) */
  public static computeDemandGW(clockHour: number): number {
    // Base 26 GW, morning hump around 09:00 (+12 GW), big evening peak around 19:30 (+28 GW)
    const morning = 12 * Math.exp(-Math.pow((clockHour - 9.5) / 3.4, 2));
    const evening = 28 * Math.exp(-Math.pow((clockHour - 19.5) / 3.2, 2));
    const midday = 8 * Math.exp(-Math.pow((clockHour - 14.0) / 4.0, 2));
    return Math.round((25 + morning + midday + evening) * 10) / 10;
  }

  /** Solar irradiance factor 0..1 given clockHour */
  public static computeSolarFactor(clockHour: number): number {
    if (clockHour < 6 || clockHour > 19.5) return 0;
    const t = (clockHour - 6) / 13.5;
    return Math.max(0, Math.sin(Math.PI * t));
  }

  /** Wind availability factor 0.35..1.0 given clockHour */
  public static computeWindFactor(clockHour: number): number {
    // Gentle breeze all day, slight dip around 18:00-20:00 so baseload + batteries shine
    const wave = 0.68 + 0.25 * Math.cos(((clockHour - 4) / 24) * Math.PI * 2);
    const calmDip = 0.22 * Math.exp(-Math.pow((clockHour - 19.0) / 2.2, 2));
    return Math.max(0.32, Math.min(1.0, wave - calmDip));
  }

  public step(dtRealSeconds: number, forceAdvance = false): void {
    if (this.screen !== 'playing') return;
    if (!forceAdvance && (this.speed === 0 || this.pausedByModal)) return;

    const mult = forceAdvance ? 1 : this.speed;
    const dtHours = dtRealSeconds * SIM_HOURS_PER_REAL_SEC * mult;
    if (dtHours <= 0) return;

    this.metrics.simHour += dtHours;
    this.metrics.clockHour = (6 + this.metrics.simHour) % 24;
    this.metrics.dayNumber = Math.floor(this.metrics.simHour / 24) + 1;

    // Demand response timers
    if (this.metrics.demandResponseActive) {
      this.metrics.demandResponseLeftHours -= dtHours;
      if (this.metrics.demandResponseLeftHours <= 0) {
        this.metrics.demandResponseActive = false;
        this.metrics.demandResponseLeftHours = 0;
        this.metrics.demandResponseCooldownHours = 4.0;
      }
    } else if (this.metrics.demandResponseCooldownHours > 0) {
      this.metrics.demandResponseCooldownHours = Math.max(
        0,
        this.metrics.demandResponseCooldownHours - dtHours
      );
    }

    this.recomputeInstantaneous(dtHours);

    // Track rolling reliability
    const metRatio =
      this.metrics.demandGW > 0
        ? Math.min(1, this.metrics.supplyGW / this.metrics.demandGW)
        : 1;
    this.reliabilityIntegral += metRatio * dtHours;
    this.reliabilityHours += dtHours;
    this.metrics.reliabilityPct =
      this.reliabilityHours > 0
        ? Math.round((this.reliabilityIntegral / this.reliabilityHours) * 1000) / 10
        : 100;

    // Grid instability & rolling blackouts
    if (this.metrics.supplyGW + 0.1 < this.metrics.demandGW) {
      const deficitRatio = (this.metrics.demandGW - this.metrics.supplyGW) / this.metrics.demandGW;
      this.metrics.instabilityPct = Math.min(
        100,
        this.metrics.instabilityPct + (22 + deficitRatio * 90) * dtHours
      );
    } else {
      this.metrics.instabilityPct = Math.max(0, this.metrics.instabilityPct - 35 * dtHours);
    }

    this.metrics.isBlackout = this.metrics.instabilityPct >= 35;

    if (this.blackoutSfxCooldown > 0) {
      this.blackoutSfxCooldown -= dtRealSeconds;
    }

    if (this.metrics.isBlackout) {
      if (!this.blackoutTriggered) {
        this.blackoutTriggered = true;
        this.triggerConceptPopup('blackout_triggered');
      } else if (this.blackoutSfxCooldown <= 0) {
        this.blackoutSfxCooldown = 3.5;
        this.emit('sfx', 'alert');
      }
    }

    // Trigger solar sunset dip explanation if player has solar and clock crosses 19:00
    if (
      !this.solarNightTriggered &&
      this.countSource('solar') > 0 &&
      this.metrics.clockHour >= 19.2 &&
      this.metrics.clockHour < 22
    ) {
      this.solarNightTriggered = true;
      this.triggerConceptPopup('solar_night');
    }

    // Sample history every 0.5 sim hours
    this.sampleAccumHours += dtHours;
    if (this.sampleAccumHours >= 0.5) {
      this.sampleAccumHours -= 0.5;
      this.recordHistorySample();
    }

    this.updateScoreAndGrade();

    // Check Grid Collapse (lose condition)
    if (this.metrics.instabilityPct >= 100 && this.metrics.reliabilityPct < 65 && !this.sandboxContinue) {
      this.metrics.endReason = 'collapse';
      this.screen = 'gameover';
      this.emit('sfx', 'alert');
      this.emit('screenChanged', 'gameover');
      this.emit('updated');
      return;
    }

    // Check 24-hour Forecast Completion (win / certification)
    if (this.metrics.simHour >= 24 && !this.sandboxContinue) {
      this.metrics.simHour = 24;
      this.metrics.endReason = 'certified';
      this.screen = 'gameover';
      this.emit('sfx', 'success');
      this.emit('screenChanged', 'gameover');
      this.emit('updated');
      return;
    }

    this.emit('updated');
  }

  private recomputeInstantaneous(dtHours: number): void {
    const clock = this.metrics.clockHour;
    const solarF = GridSim.computeSolarFactor(clock);
    const windF = GridSim.computeWindFactor(clock);
    const rawDemand = GridSim.computeDemandGW(clock);
    const demand = this.metrics.demandResponseActive ? rawDemand * 0.82 : rawDemand;

    this.metrics.solarFactor = solarF;
    this.metrics.windFactor = windF;
    this.metrics.rawDemandGW = rawDemand;
    this.metrics.demandGW = Math.round(demand * 10) / 10;

    let generationGW = 0;
    let weightedDeaths = 0;
    let weightedCo2 = 0;
    let weightedLand = 0;
    let weightedWaste = 0;

    const batterySlots: GridSlotState[] = [];

    for (const slot of this.slots) {
      if (!slot.installed) {
        slot.currentOutputGW = 0;
        continue;
      }
      if (slot.installed === 'battery') {
        batterySlots.push(slot);
        slot.currentOutputGW = 0;
        continue;
      }

      const def = ENERGY_SOURCES[slot.installed];
      let mult = slot.upgraded ? 1.5 : 1.0;
      if (slot.bonusSource === slot.installed && slot.bonusPct) {
        mult *= 1 + slot.bonusPct / 100;
      }

      let avail = 1.0;
      if (slot.installed === 'solar') avail = solarF;
      if (slot.installed === 'wind') avail = windF;

      const out = Math.round(def.baseOutputGW * mult * avail * 10) / 10;
      slot.currentOutputGW = out;
      generationGW += out;

      // Weight environmental & health metrics by actual power generated (with tiny floor so idle plants still register slightly)
      const w = Math.max(out, 0.2);
      weightedDeaths += def.deathsPerTWh * w;
      weightedCo2 += def.co2PerKWh * w;
      weightedLand += def.landKm2PerTWh * w;
      weightedWaste += def.wasteScore * w;
    }

    // Handle Lithium Battery Storage charge / discharge
    let batteryFlowGW = 0;
    let totalStored = 0;
    let totalCap = 0;

    if (batterySlots.length > 0) {
      const netGW = generationGW - demand; // >0 excess to charge, <0 deficit to discharge
      const batDef = ENERGY_SOURCES.battery;
      for (const bSlot of batterySlots) {
        const cap = (batDef.storageGWh ?? 42) * (bSlot.upgraded ? 1.5 : 1.0);
        const maxRate = (batDef.maxRateGW ?? 12) * (bSlot.upgraded ? 1.5 : 1.0);
        totalCap += cap;

        if (netGW > 0.05 && bSlot.storedGWh < cap) {
          // Charge
          const share = Math.min(maxRate, netGW / batterySlots.length);
          const added = dtHours > 0 ? Math.min(cap - bSlot.storedGWh, share * dtHours) : 0;
          bSlot.storedGWh += added;
          bSlot.currentOutputGW = -Math.round(share * 10) / 10;
          batteryFlowGW -= share;
        } else if (netGW < -0.05 && bSlot.storedGWh > 0.01) {
          // Discharge
          const needed = Math.min(maxRate, -netGW / batterySlots.length);
          const maxPossibleGW = dtHours > 0 ? bSlot.storedGWh / dtHours : needed;
          const actualGW = Math.min(needed, maxPossibleGW);
          if (dtHours > 0) {
            bSlot.storedGWh = Math.max(0, bSlot.storedGWh - actualGW * dtHours);
          }
          bSlot.currentOutputGW = Math.round(actualGW * 10) / 10;
          batteryFlowGW += actualGW;
        } else {
          bSlot.currentOutputGW = 0;
        }
        totalStored += bSlot.storedGWh;
      }
    }

    const totalSupply = Math.max(0, generationGW + Math.max(0, batteryFlowGW));
    const denom = Math.max(generationGW, 0.1);

    this.metrics.generationGW = Math.round(generationGW * 10) / 10;
    this.metrics.batteryFlowGW = Math.round(batteryFlowGW * 10) / 10;
    this.metrics.supplyGW = Math.round(totalSupply * 10) / 10;
    this.metrics.totalBatteryStoredGWh = Math.round(totalStored * 10) / 10;
    this.metrics.totalBatteryCapGWh = Math.round(totalCap * 10) / 10;

    if (generationGW > 0.1) {
      this.metrics.deathsPerTWh = Math.round((weightedDeaths / denom) * 100) / 100;
      this.metrics.co2PerKWh = Math.round(weightedCo2 / denom);
      this.metrics.landKm2PerTWh = Math.round((weightedLand / denom) * 10) / 10;
      this.metrics.wasteScore = Math.round(weightedWaste / denom);
    } else {
      this.metrics.deathsPerTWh = 0;
      this.metrics.co2PerKWh = 0;
      this.metrics.landKm2PerTWh = 0;
      this.metrics.wasteScore = 0;
    }

    this.updateScoreAndGrade();
  }

  private updateScoreAndGrade(): void {
    const relScore = Math.max(0, Math.min(400, (this.metrics.reliabilityPct - 50) * 8));
    // Lower deaths/TWh -> higher score (0.03 -> ~300 pts, 24.6 -> 0 pts)
    const healthScore = Math.max(0, Math.min(300, 300 * Math.exp(-this.metrics.deathsPerTWh * 0.45)));
    // Lower CO2 -> higher score (12 g -> ~200 pts, 820 g -> 0 pts)
    const climateScore = Math.max(0, Math.min(200, 200 * (1 - this.metrics.co2PerKWh / 820)));
    // Compact land use -> up to 100 pts
    const landScore = Math.max(0, Math.min(100, 100 * (1 - Math.min(this.metrics.landKm2PerTWh, 80) / 90)));

    const total = Math.round(relScore + healthScore + climateScore + landScore);
    this.metrics.score = total;

    if (total >= 860 && this.metrics.reliabilityPct >= 95 && this.metrics.deathsPerTWh <= 0.5) {
      this.metrics.grade = 'S';
    } else if (total >= 720 && this.metrics.reliabilityPct >= 90) {
      this.metrics.grade = 'A';
    } else if (total >= 550) {
      this.metrics.grade = 'B';
    } else {
      this.metrics.grade = 'C';
    }
  }

  private recordHistorySample(): void {
    this.history.push({
      hour: Math.round(this.metrics.simHour * 10) / 10,
      supplyGW: this.metrics.supplyGW,
      demandGW: this.metrics.demandGW,
      deathsPerTWh: this.metrics.deathsPerTWh,
    });
    if (this.history.length > 60) {
      this.history.shift();
    }
  }
}
