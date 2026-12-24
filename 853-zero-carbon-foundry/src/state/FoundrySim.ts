import EventEmitter from 'eventemitter3';
import { BAY_ORDER, BAYS, LOAN_OFFERS, SECURITY_TIERS } from '../data/bays';
import { CONCEPT_POPUPS, TUTORIAL_STEPS } from '../data/education';
import type {
  BayId,
  BayRuntimeState,
  ConceptId,
  ConceptPopup,
  FoundrySnapshot,
  MarketPhase,
  PayoutEvent,
  QualityMode,
  ScreenMode,
} from '../types';

export interface FoundryEvents {
  stateChange: (snap: FoundrySnapshot) => void;
  batchStart: (bayId: BayId, tier: number) => void;
  batchComplete: (evt: PayoutEvent) => void;
  bayUpgraded: (bayId: BayId, newTier: number) => void;
  h2Purchased: (kg: number, cost: number) => void;
  loanTaken: (principal: number, totalOwed: number) => void;
  loanRepaid: (amount: number, remaining: number) => void;
  securityUpgraded: (level: number) => void;
  sabotageStart: () => void;
  sabotageBlocked: () => void;
  sabotageCleared: () => void;
  toast: (message: string, tone: 'info' | 'good' | 'warn' | 'alert') => void;
  victory: (snap: FoundrySnapshot) => void;
  gameover: (snap: FoundrySnapshot) => void;
}

export class FoundrySim extends EventEmitter<FoundryEvents> {
  private screen: ScreenMode = 'title';
  private paused = false;
  private capital = 440;
  private h2Stock = 45;
  private h2TankLevel = 0;
  private h2Capacity = 120;
  private h2Price = 7;
  private marketPhase: MarketPhase = 'normal';
  private marketHistory: number[] = [8, 7, 6, 7, 8, 7];
  private marketTimer = 9.0;
  private marketTickIndex = 0;

  private loanBalance = 0;
  private loansTaken = 0;
  private securityLevel: 0 | 1 | 2 = 0;
  private valveSabotaged = false;
  private valveSabotageTimer = 0;
  private nextSabotageCooldown = 26;

  private totalCo2Emitted = 0;
  private qualitySum = 0;
  private batchesCompleted = 0;
  private cycleTime = 0;
  private score = 0;
  private selectedBay: BayId = 'cement';

  private tutorialActive = false;
  private tutorialStep = 0;
  private seenConcepts = new Set<ConceptId>();
  private activePopup: ConceptPopup | null = null;
  private sandboxAfterVictory = false;

  private bays: Record<BayId, BayRuntimeState>;

  constructor() {
    super();
    this.bays = this.createInitialBays();
  }

  private createInitialBays(): Record<BayId, BayRuntimeState> {
    const out = {} as Record<BayId, BayRuntimeState>;
    for (const id of BAY_ORDER) {
      out[id] = {
        id,
        tier: 0,
        qualityMode: 'standard',
        running: false,
        progress: 0,
        elapsed: 0,
        duration: BAYS[id].tiers[0].batchDuration,
        lastQuality: BAYS[id].tiers[0].baseQuality,
        lastPayout: 0,
        lastSubpar: false,
        batchesCompleted: 0,
        activeH2Shortage: false,
        activeSabotageHit: false,
      };
    }
    return out;
  }

  public reset(toScreen: ScreenMode = 'playing', showTutorial = true): void {
    this.screen = toScreen;
    this.paused = false;
    this.capital = 440;
    this.h2Stock = 45;
    this.h2TankLevel = 0;
    this.h2Capacity = 120;
    this.h2Price = 7;
    this.marketPhase = 'normal';
    this.marketHistory = [8, 7, 6, 7, 8, 7];
    this.marketTimer = 9.0;
    this.marketTickIndex = 0;
    this.loanBalance = 0;
    this.loansTaken = 0;
    this.securityLevel = 0;
    this.valveSabotaged = false;
    this.valveSabotageTimer = 0;
    this.nextSabotageCooldown = 26;
    this.totalCo2Emitted = 0;
    this.qualitySum = 0;
    this.batchesCompleted = 0;
    this.cycleTime = 0;
    this.score = 0;
    this.selectedBay = 'cement';
    this.bays = this.createInitialBays();
    this.seenConcepts.clear();
    this.activePopup = null;
    this.sandboxAfterVictory = false;
    this.tutorialActive = toScreen === 'playing' && showTutorial;
    this.tutorialStep = 0;
    this.emitState();
  }

  public startGame(showTutorial = true): void {
    this.reset('playing', showTutorial);
  }

  public continueSandbox(): void {
    if (this.screen === 'victory') {
      this.sandboxAfterVictory = true;
      this.screen = 'playing';
      this.emitState();
    }
  }

  public setPaused(p: boolean): void {
    this.paused = p;
  }

  public isPaused(): boolean {
    return this.paused || this.tutorialActive || this.activePopup !== null || this.screen !== 'playing';
  }

  public getInitialCo2PerCycle(): number {
    return BAY_ORDER.reduce((sum, id) => sum + BAYS[id].tiers[0].co2PerBatch, 0);
  }

  public getTotalCo2PerCycle(): number {
    return BAY_ORDER.reduce((sum, id) => sum + BAYS[id].tiers[this.bays[id].tier].co2PerBatch, 0);
  }

  public getSnapshot(): FoundrySnapshot {
    const initialCo2 = this.getInitialCo2PerCycle();
    const currentCo2 = this.getTotalCo2PerCycle();
    const reductionPct = Math.round(((initialCo2 - currentCo2) / initialCo2) * 100);
    const avgQuality =
      this.batchesCompleted > 0 ? Math.round(this.qualitySum / this.batchesCompleted) : 85;
    const bayCopy = {} as Record<BayId, BayRuntimeState>;
    for (const id of BAY_ORDER) {
      bayCopy[id] = { ...this.bays[id] };
    }
    const bayIdx = BAY_ORDER.indexOf(this.selectedBay);
    return {
      screen: this.screen,
      score: this.score,
      lives: this.screen === 'gameover' ? 0 : 1,
      capital: Math.round(this.capital),
      h2Stock: Math.round(this.h2Stock),
      h2Capacity: this.h2Capacity,
      h2TankLevel: this.h2TankLevel,
      h2Price: this.h2Price,
      marketPhase: this.marketPhase,
      marketHistory: [...this.marketHistory],
      loanBalance: Math.round(this.loanBalance),
      loansTaken: this.loansTaken,
      securityLevel: this.securityLevel,
      valveSabotaged: this.valveSabotaged,
      valveSabotageTimer: Math.round(this.valveSabotageTimer),
      totalCo2PerCycle: currentCo2,
      initialCo2PerCycle: initialCo2,
      co2ReductionPct: reductionPct,
      totalCo2Emitted: Math.round(this.totalCo2Emitted),
      avgQuality,
      batchesCompleted: this.batchesCompleted,
      cycleTime: Number(this.cycleTime.toFixed(2)),
      selectedBay: this.selectedBay,
      bays: bayCopy,
      tutorialActive: this.tutorialActive,
      tutorialStep: this.tutorialStep,
      activePopup: this.activePopup,
      player: {
        x: bayIdx * 220 + 180,
        y: 420,
        selectedBay: this.selectedBay,
        capital: Math.round(this.capital),
        h2Stock: Math.round(this.h2Stock),
      },
    };
  }

  private emitState(): void {
    this.emit('stateChange', this.getSnapshot());
  }

  public triggerConcept(id: ConceptId): void {
    if (this.seenConcepts.has(id) || this.screen !== 'playing') return;
    this.seenConcepts.add(id);
    this.activePopup = CONCEPT_POPUPS[id];
    this.emitState();
  }

  public dismissPopup(): void {
    if (this.activePopup) {
      this.activePopup = null;
      this.emitState();
    }
  }

  public nextTutorialStep(): void {
    if (!this.tutorialActive) return;
    if (this.tutorialStep < TUTORIAL_STEPS.length - 1) {
      this.tutorialStep += 1;
    } else {
      this.tutorialActive = false;
    }
    this.emitState();
  }

  public skipTutorial(): void {
    if (this.tutorialActive) {
      this.tutorialActive = false;
      this.emitState();
    }
  }

  public selectBay(bayId: BayId): void {
    this.selectedBay = bayId;
    this.emitState();
  }

  public setQualityMode(bayId: BayId, mode: QualityMode): void {
    const bay = this.bays[bayId];
    if (bay.running) return;
    bay.qualityMode = mode;
    this.emitState();
  }

  public getEffectiveH2UnitPrice(): number {
    const discount = SECURITY_TIERS[this.securityLevel].h2Discount;
    const sabotageSurcharge = this.valveSabotaged ? 1.25 : 1.0;
    return Math.max(3, Math.round(this.h2Price * (1 - discount) * sabotageSurcharge));
  }

  public runBatch(bayId: BayId = this.selectedBay): boolean {
    if (this.screen !== 'playing') return false;
    const bay = this.bays[bayId];
    if (bay.running) return false;

    const spec = BAYS[bayId].tiers[bay.tier];
    const catalystCost = bay.qualityMode === 'precision' ? 30 : 0;
    if (catalystCost > 0 && this.capital < catalystCost) {
      this.emit('toast', `Need $${catalystCost} for Precision Spec catalyst!`, 'warn');
      return false;
    }
    this.capital -= catalystCost;

    let h2Shortage = false;
    if (spec.h2Required > 0) {
      if (this.h2Stock >= spec.h2Required) {
        this.h2Stock -= spec.h2Required;
      } else {
        this.h2Stock = 0;
        h2Shortage = true;
        this.emit('toast', `${BAYS[bayId].title}: Low H2! Batch quality will suffer.`, 'warn');
      }
    }

    const durationMult =
      bay.qualityMode === 'rush' ? 0.78 : bay.qualityMode === 'precision' ? 1.15 : 1.0;
    bay.running = true;
    bay.elapsed = 0;
    bay.progress = 0;
    bay.duration = Number((spec.batchDuration * durationMult).toFixed(2));
    bay.activeH2Shortage = h2Shortage;
    bay.activeSabotageHit = this.valveSabotaged && spec.h2Required > 0;

    this.emit('batchStart', bayId, bay.tier);
    this.emitState();
    return true;
  }

  public runAllReadyBatches(): number {
    let count = 0;
    for (const id of BAY_ORDER) {
      if (!this.bays[id].running && this.runBatch(id)) {
        count += 1;
      }
    }
    return count;
  }

  public upgradeBay(bayId: BayId = this.selectedBay): boolean {
    if (this.screen !== 'playing') return false;
    const bay = this.bays[bayId];
    if (bay.tier >= 2) return false;
    const nextTier = (bay.tier + 1) as 1 | 2;
    const nextSpec = BAYS[bayId].tiers[nextTier];
    if (this.capital < nextSpec.upgradeCost) {
      this.emit('toast', `Need $${nextSpec.upgradeCost} to install ${nextSpec.shortName}.`, 'warn');
      return false;
    }

    this.capital -= nextSpec.upgradeCost;
    bay.tier = nextTier;
    this.score += nextTier === 2 ? 600 : 300;

    this.emit('bayUpgraded', bayId, nextTier);
    this.emit(
      'toast',
      `${BAYS[bayId].title} upgraded to ${nextSpec.name}!`,
      'good',
    );

    if (!this.seenConcepts.has('clean_upgrade')) {
      this.triggerConcept('clean_upgrade');
    }

    this.checkVictory();
    this.emitState();
    return true;
  }

  public buyH2(kg: number): boolean {
    if (this.screen !== 'playing' || kg <= 0) return false;
    const space = this.h2Capacity - this.h2Stock;
    const actualKg = Math.min(kg, space);
    if (actualKg <= 0) {
      this.emit('toast', 'Green H2 tank is already full! Upgrade tank capacity.', 'info');
      return false;
    }
    const unitPrice = this.getEffectiveH2UnitPrice();
    const cost = actualKg * unitPrice;
    if (this.capital < cost) {
      this.emit('toast', `Need $${cost} for ${actualKg} kg H2. Consider a short-term loan.`, 'warn');
      return false;
    }
    this.capital -= cost;
    this.h2Stock += actualKg;
    this.emit('h2Purchased', actualKg, cost);
    this.emit('toast', `Purchased +${actualKg} kg Green H2 for $${cost}.`, 'good');
    this.emitState();
    return true;
  }

  public upgradeH2Tank(): boolean {
    if (this.screen !== 'playing' || this.h2TankLevel >= 2) return false;
    const cost = this.h2TankLevel === 0 ? 220 : 360;
    if (this.capital < cost) {
      this.emit('toast', `Need $${cost} to expand H2 storage tank.`, 'warn');
      return false;
    }
    this.capital -= cost;
    this.h2TankLevel += 1;
    this.h2Capacity += 120;
    this.score += 150;
    this.emit('toast', `H2 Storage Tank expanded to ${this.h2Capacity} kg!`, 'good');
    this.emitState();
    return true;
  }

  public takeLoan(principal: number): boolean {
    if (this.screen !== 'playing') return false;
    if (this.loanBalance >= 1400) {
      this.emit('toast', 'Maximum bank credit limit reached! Repay debt first.', 'alert');
      return false;
    }
    const offer = LOAN_OFFERS.find((l) => l.principal === principal) ?? LOAN_OFFERS[0];
    const totalOwed = Math.round(offer.principal * (1 + offer.interestRate));
    this.capital += offer.principal;
    this.loanBalance += totalOwed;
    this.loansTaken += 1;
    this.emit('loanTaken', offer.principal, totalOwed);
    this.emit(
      'toast',
      `+$${offer.principal} Loan received! $${totalOwed} owed (with interest).`,
      'info',
    );
    this.triggerConcept('bank_loan');
    this.emitState();
    return true;
  }

  public repayLoan(amount: number): boolean {
    if (this.screen !== 'playing' || this.loanBalance <= 0) return false;
    const pay = Math.min(amount, this.loanBalance, this.capital);
    if (pay <= 0) return false;
    this.capital -= pay;
    this.loanBalance -= pay;
    this.emit('loanRepaid', pay, this.loanBalance);
    this.emit(
      'toast',
      this.loanBalance === 0
        ? `Loan fully repaid! Future payouts restored to 100%.`
        : `Repaid $${pay} toward loan ($${this.loanBalance} remaining).`,
      'good',
    );
    this.emitState();
    return true;
  }

  public upgradeSecurity(): boolean {
    if (this.screen !== 'playing' || this.securityLevel >= 2) return false;
    const nextLevel = (this.securityLevel + 1) as 1 | 2;
    const spec = SECURITY_TIERS[nextLevel];
    if (this.capital < spec.cost) {
      this.emit('toast', `Need $${spec.cost} for ${spec.name}.`, 'warn');
      return false;
    }
    this.capital -= spec.cost;
    this.securityLevel = nextLevel;
    this.score += 250;
    if (this.valveSabotaged) {
      this.valveSabotaged = false;
      this.valveSabotageTimer = 0;
    }
    this.emit('securityUpgraded', nextLevel);
    this.emit('toast', `Installed ${spec.name}! Pipeline protected.`, 'good');
    this.emitState();
    return true;
  }

  public clearSabotage(): boolean {
    if (!this.valveSabotaged) return false;
    this.valveSabotaged = false;
    this.valveSabotageTimer = 0;
    this.score += 80;
    this.emit('sabotageCleared');
    this.emit('toast', 'Pipeline intake valve purged and pressure restored!', 'good');
    this.emitState();
    return true;
  }

  public triggerSabotageEvent(force = false): void {
    if (this.screen !== 'playing' || this.valveSabotaged) return;
    const blockChance = SECURITY_TIERS[this.securityLevel].blockChance;
    if (!force && Math.random() < blockChance) {
      this.score += 100;
      this.emit('sabotageBlocked');
      this.emit('toast', 'Security Shield blocked a rival valve tampering attempt!', 'good');
      this.emitState();
      return;
    }
    this.valveSabotaged = true;
    this.valveSabotageTimer = 0;
    for (const id of BAY_ORDER) {
      const bay = this.bays[id];
      if (bay.running && BAYS[id].tiers[bay.tier].h2Required > 0) {
        bay.activeSabotageHit = true;
      }
    }
    this.emit('sabotageStart');
    this.emit('toast', 'ALERT: Rival tampering detected on H2 Pipeline Valve!', 'alert');
    this.triggerConcept('rival_valve');
    this.emitState();
  }

  public step(dtSeconds: number, forceDuringOverlay = false): void {
    if (this.screen !== 'playing') return;
    if (!forceDuringOverlay && this.isPaused()) return;
    const dt = Math.min(Math.max(dtSeconds, 0), 0.25);
    this.cycleTime += dt;

    let dirty = false;

    // 1. Update running batches
    for (const id of BAY_ORDER) {
      const bay = this.bays[id];
      if (!bay.running) continue;
      bay.elapsed += dt;
      bay.progress = Math.min(1, bay.elapsed / bay.duration);
      dirty = true;
      if (bay.elapsed >= bay.duration) {
        this.completeBatch(id);
      }
    }

    // 2. Market price cycle
    this.marketTimer -= dt;
    if (this.marketTimer <= 0) {
      this.marketTimer = 9.5;
      this.advanceMarket();
      dirty = true;
    }

    // 3. Rival interference timer (starts after 2 batches or any clean upgrade)
    const hasCleanTech = BAY_ORDER.some((id) => this.bays[id].tier > 0);
    if (this.valveSabotaged) {
      this.valveSabotageTimer += dt;
      dirty = true;
    } else if (this.batchesCompleted >= 2 || hasCleanTech) {
      this.nextSabotageCooldown -= dt;
      if (this.nextSabotageCooldown <= 0) {
        this.nextSabotageCooldown = 28 + (this.marketTickIndex % 3) * 5;
        this.triggerSabotageEvent(false);
        dirty = true;
      }
    }

    if (dirty) {
      this.emitState();
    }
  }

  private completeBatch(bayId: BayId): void {
    const bay = this.bays[bayId];
    const spec = BAYS[bayId].tiers[bay.tier];

    bay.running = false;
    bay.progress = 0;
    bay.elapsed = 0;

    // Compute structural strength / batch quality
    const modeDelta =
      bay.qualityMode === 'precision' ? 10 : bay.qualityMode === 'rush' ? -11 : 0;
    const h2Penalty = bay.activeH2Shortage ? -18 : 0;
    const sabotagePenalty = bay.activeSabotageHit ? -16 : 0;
    // Slight deterministic engineering jitter (-2..+2)
    const jitter = ((this.batchesCompleted + BAY_ORDER.indexOf(bayId)) % 5) - 2;

    const quality = Math.max(
      35,
      Math.min(100, Math.round(spec.baseQuality + modeDelta + h2Penalty + sabotagePenalty + jitter)),
    );
    const subpar = quality < spec.minQualitySpec;

    let grossPayout = spec.basePayout;
    if (subpar) {
      grossPayout = Math.round(spec.basePayout * 0.52);
    } else if (quality >= spec.minQualitySpec + 12) {
      grossPayout = Math.round(spec.basePayout * 1.15);
    }

    let loanWithheld = 0;
    if (this.loanBalance > 0) {
      const rate = this.loanBalance > 500 ? 0.35 : 0.30;
      loanWithheld = Math.min(this.loanBalance, Math.round(grossPayout * rate));
      this.loanBalance -= loanWithheld;
    }
    const netPayout = grossPayout - loanWithheld;

    this.capital += netPayout;
    this.totalCo2Emitted += spec.co2PerBatch;
    this.qualitySum += quality;
    this.batchesCompleted += 1;
    bay.batchesCompleted += 1;
    bay.lastQuality = quality;
    bay.lastPayout = netPayout;
    bay.lastSubpar = subpar;
    bay.activeH2Shortage = false;
    bay.activeSabotageHit = false;

    const cleanBonus = spec.co2PerBatch === 0 ? 220 : spec.co2PerBatch <= 14 ? 110 : 40;
    this.score += cleanBonus + (subpar ? 0 : Math.round(quality));

    const evt: PayoutEvent = {
      bayId,
      grossPayout,
      loanWithheld,
      netPayout,
      quality,
      minSpec: spec.minQualitySpec,
      subpar,
      co2Emitted: spec.co2PerBatch,
    };
    this.emit('batchComplete', evt);

    if (subpar) {
      this.emit(
        'toast',
        `${BAYS[bayId].shortLabel}: SUBPAR ${quality}% (<${spec.minQualitySpec}% spec)! Reduced payout $${netPayout}.`,
        'warn',
      );
      this.triggerConcept('subpar_quality');
    } else if (loanWithheld > 0) {
      this.emit(
        'toast',
        `${BAYS[bayId].shortLabel}: ${quality}% Spec! +$${netPayout} (-$${loanWithheld} loan repayment).`,
        'good',
      );
    } else {
      this.emit(
        'toast',
        `${BAYS[bayId].shortLabel}: ${quality}% Spec! Earned +$${netPayout}.`,
        'good',
      );
    }

    if (spec.co2PerBatch > 0 && !this.seenConcepts.has('chemical_co2')) {
      this.triggerConcept('chemical_co2');
    }
  }

  private advanceMarket(): void {
    this.marketTickIndex += 1;
    // Predictable-feeling wave with variation: normal -> surplus -> normal -> spike -> surplus ...
    const pattern: MarketPhase[] = ['surplus', 'normal', 'spike', 'normal', 'surplus', 'spike'];
    const nextPhase = pattern[this.marketTickIndex % pattern.length];
    this.marketPhase = nextPhase;

    if (nextPhase === 'surplus') {
      this.h2Price = 4 + (this.marketTickIndex % 3); // $4-$6
      this.emit('toast', `Solar/Wind Surplus! Green H2 dropped to $${this.h2Price}/kg.`, 'good');
    } else if (nextPhase === 'spike') {
      this.h2Price = 12 + (this.marketTickIndex % 4); // $12-$15
      this.emit('toast', `Grid Price Spike! Green H2 surged to $${this.h2Price}/kg.`, 'warn');
      this.triggerConcept('h2_market');
    } else {
      this.h2Price = 7 + (this.marketTickIndex % 3); // $7-$9
    }

    this.marketHistory.push(this.h2Price);
    if (this.marketHistory.length > 12) {
      this.marketHistory.shift();
    }
  }

  private checkVictory(): void {
    if (this.sandboxAfterVictory) return;
    const allZeroCarbon = BAY_ORDER.every((id) => this.bays[id].tier === 2);
    if (allZeroCarbon) {
      this.score += 2500;
      if (this.loanBalance === 0) {
        this.score += 500;
      }
      this.screen = 'victory';
      this.activePopup = null;
      this.emit('victory', this.getSnapshot());
    }
  }
}
