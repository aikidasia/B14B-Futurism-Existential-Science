import type {
  BudgetAllocation,
  CohortSlice,
  DemographicStage,
  HistoryPoint,
  NationProfile,
  PolicyState,
  SimMetrics,
  WizardEvent,
} from '../types';
import { NATION_PROFILES, WIZARD_EVENTS } from './content';

const COHORT_LABELS = [
  '0–4', '5–9', '10–14', '15–19', '20–24', '25–29',
  '30–34', '35–39', '40–44', '45–49', '50–54', '55–59',
  '60–64', '65–69', '70–74', '75–79', '80–84', '85+',
];

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function buildInitialCohorts(profile: NationProfile): CohortSlice[] {
  // Base relative weights across 18 five-year age bins
  const weights: number[] = [];
  for (let i = 0; i < 18; i++) {
    let w = 1;
    if (profile.cohortShape === 'triangle') {
      // Classic Stage 1 wide triangle
      w = Math.pow(0.81, i) * (i === 0 ? 1.16 : 1);
    } else if (profile.cohortShape === 'youth_boom') {
      // Stage 2 tall steep pyramid with strong youth base
      w = Math.pow(0.86, i) * (i <= 3 ? 1.18 : 1);
    } else {
      // Stage 3 maturing beehive transitioning to rectangle
      w = i < 3 ? 0.72 + i * 0.06 : i < 11 ? 1.0 - (i - 3) * 0.035 : Math.pow(0.84, i - 10) * 0.72;
    }
    weights.push(w);
  }
  const sumW = weights.reduce((a, b) => a + b, 0);
  return COHORT_LABELS.map((label, i) => {
    const total = (weights[i] / sumW) * profile.initialPopulationM;
    // Slight realistic female longevity advantage in older brackets
    const femaleShare = i < 10 ? 0.495 : 0.505 + (i - 10) * 0.008;
    const group: 'youth' | 'working' | 'senior' =
      i < 3 ? 'youth' : i < 13 ? 'working' : 'senior';
    return {
      label,
      ageStart: i * 5,
      male: total * (1 - femaleShare),
      female: total * femaleShare,
      group,
    };
  });
}

export class DemographicSimulation {
  public profile: NationProfile;
  public cohorts: CohortSlice[] = [];
  public budget: BudgetAllocation = { healthcare: 25, education: 25, pensions: 25, economy: 25 };
  public policy: PolicyState = {
    coreSchoolsActive: false,
    catchUpCooldownYears: 0,
    studentSupportCooldownYears: 0,
    catchUpActiveYears: 0,
    studentSupportActiveYears: 0,
  };
  public history: HistoryPoint[] = [];
  public triggeredWizards: Set<string> = new Set();
  public pendingWizard: WizardEvent | null = null;
  public metrics: SimMetrics;

  private yearFloat = 1950;
  private lastRecordedYear = 1950;
  private healthIndex = 22;
  private eduIndex = 18;
  private pensionIndex = 45;
  private econIndex = 24;
  private fiscalReserve = 68;
  private stability = 82;
  private fertilityRate = 6.1;
  private lifeExpectancy = 48;
  private birthRate = 43;
  private deathRate = 25;
  private growthRatePct = 1.8;
  private annualBalance = 0.5;
  private schoolStrain = 10;
  private pensionStrain = 8;
  private stage: DemographicStage = 1;
  private stage4StableYears = 0;
  private peakGlobalEquivB = 2.6;
  private workforceReadiness = 25;
  private score = 0;
  private simTimeAccum = 0;

  constructor(profileId = 'savanna') {
    this.profile = NATION_PROFILES.find((p) => p.id === profileId) ?? NATION_PROFILES[0];
    this.metrics = this.createEmptyMetrics();
    this.reset(this.profile.id);
  }

  private createEmptyMetrics(): SimMetrics {
    return {
      year: 1950,
      stage: 1,
      stageName: 'Stage 1: High Stationary',
      pyramidShapeName: 'Wide Triangle',
      populationM: 42,
      globalEquivB: 2.6,
      peakGlobalEquivB: 2.6,
      birthRate: 43,
      deathRate: 25,
      growthRatePct: 1.8,
      fertilityRate: 6.1,
      lifeExpectancy: 48,
      youthPct: 44,
      workingPct: 52,
      seniorPct: 4,
      youthDependencyRatio: 84,
      seniorDependencyRatio: 8,
      workersPerSenior: 12,
      healthIndex: 22,
      eduIndex: 18,
      pensionIndex: 45,
      econIndex: 24,
      fiscalReserve: 68,
      annualBalance: 0.5,
      schoolStrain: 10,
      pensionStrain: 8,
      stability: 82,
      stage4StableYears: 0,
      score: 0,
      pensionSolvencyYears: 30,
      workforceReadiness: 25,
    };
  }

  public reset(profileId?: string): void {
    if (profileId) {
      this.profile = NATION_PROFILES.find((p) => p.id === profileId) ?? NATION_PROFILES[0];
    }
    this.cohorts = buildInitialCohorts(this.profile);
    this.budget = { ...this.profile.initialBudget };
    this.policy = {
      coreSchoolsActive: false,
      catchUpCooldownYears: 0,
      studentSupportCooldownYears: 0,
      catchUpActiveYears: 0,
      studentSupportActiveYears: 0,
    };
    this.yearFloat = this.profile.startYear;
    this.lastRecordedYear = this.profile.startYear;
    this.healthIndex = this.profile.initialHealthIndex;
    this.eduIndex = this.profile.initialEduIndex;
    this.pensionIndex = this.profile.initialPensionIndex;
    this.econIndex = this.profile.initialEconIndex;
    this.fiscalReserve = 68;
    this.stability = 84;
    this.fertilityRate = this.profile.initialFertility;
    this.lifeExpectancy = this.profile.initialLifeExpectancy;
    this.stage = this.profile.startStage;
    this.stage4StableYears = 0;
    this.schoolStrain = this.profile.startStage === 2 ? 32 : 10;
    this.pensionStrain = this.profile.startStage === 3 ? 28 : 8;
    this.workforceReadiness = clamp(this.eduIndex * 0.9 + 10, 15, 98);
    this.score = 0;
    this.simTimeAccum = 0;
    this.triggeredWizards.clear();
    if (this.profile.startStage >= 2) this.triggeredWizards.add('stage_2');
    if (this.profile.startStage >= 3) this.triggeredWizards.add('stage_3');
    this.pendingWizard = null;

    const pop = this.totalPopulationM();
    this.peakGlobalEquivB = pop * this.profile.globalScaleFactor;
    this.birthRate = this.computeInitialBirthRate();
    this.deathRate = this.computeInitialDeathRate();
    this.growthRatePct = (this.birthRate - this.deathRate) / 10;
    this.history = [
      {
        year: this.profile.startYear,
        populationM: pop,
        globalEquivB: pop * this.profile.globalScaleFactor,
        birthRate: this.birthRate,
        deathRate: this.deathRate,
        fertilityRate: this.fertilityRate,
        stage: this.stage,
      },
    ];
    this.syncMetrics();
  }

  private computeInitialBirthRate(): number {
    return clamp(this.fertilityRate * 7.2, 8, 50);
  }

  private computeInitialDeathRate(): number {
    return clamp(34 - this.healthIndex * 0.28, 7, 32);
  }

  public totalPopulationM(): number {
    let sum = 0;
    for (const c of this.cohorts) sum += c.male + c.female;
    return sum;
  }

  /**
   * Adjust one budget slider to targetVal (5..70) and proportionally rebalance the other three
   * so the total always sums cleanly to 100%.
   */
  public setBudgetKey(key: keyof BudgetAllocation, targetVal: number): void {
    const clamped = clamp(Math.round(targetVal), 5, 70);
    const others = (['healthcare', 'education', 'pensions', 'economy'] as (keyof BudgetAllocation)[])
      .filter((k) => k !== key);
    const remainingTarget = 100 - clamped;
    const currentOthersSum = others.reduce((acc, k) => acc + this.budget[k], 0);

    this.budget[key] = clamped;
    if (currentOthersSum <= 0) {
      const each = Math.floor(remainingTarget / 3);
      others.forEach((k, idx) => {
        this.budget[k] = idx === 2 ? remainingTarget - each * 2 : each;
      });
      return;
    }

    let assigned = 0;
    others.forEach((k, idx) => {
      if (idx === others.length - 1) {
        this.budget[k] = clamp(remainingTarget - assigned, 5, 85);
      } else {
        const share = Math.max(5, Math.round((this.budget[k] / currentOthersSum) * remainingTarget));
        this.budget[k] = share;
        assigned += share;
      }
    });

    // Final exact-100 correction
    const total = this.budget.healthcare + this.budget.education + this.budget.pensions + this.budget.economy;
    if (total !== 100) {
      const diff = 100 - total;
      this.budget[others[0]] = clamp(this.budget[others[0]] + diff, 5, 85);
    }
  }

  public setBudgetPartial(partial: Partial<BudgetAllocation>): void {
    const keys = Object.keys(partial) as (keyof BudgetAllocation)[];
    for (const k of keys) {
      const val = partial[k];
      if (typeof val === 'number') this.setBudgetKey(k, val);
    }
  }

  public toggleCoreSchools(): boolean {
    this.policy.coreSchoolsActive = !this.policy.coreSchoolsActive;
    this.syncMetrics();
    return this.policy.coreSchoolsActive;
  }

  public activateCatchUpGrants(): boolean {
    if (this.policy.catchUpCooldownYears > 0) return false;
    this.policy.catchUpCooldownYears = 10;
    this.policy.catchUpActiveYears = 5;
    this.healthIndex = clamp(this.healthIndex + 6.5, 0, 100);
    this.eduIndex = clamp(this.eduIndex + 7.5, 0, 100);
    this.pensionIndex = clamp(this.pensionIndex + 5, 0, 100);
    this.schoolStrain = clamp(this.schoolStrain - 18, 0, 100);
    this.pensionStrain = clamp(this.pensionStrain - 16, 0, 100);
    this.stability = clamp(this.stability + 8, 0, 100);
    this.fiscalReserve = clamp(this.fiscalReserve - 10, 5, 100);
    this.syncMetrics();
    return true;
  }

  public activateStudentSupport(): boolean {
    if (this.policy.studentSupportCooldownYears > 0) return false;
    this.policy.studentSupportCooldownYears = 8;
    this.policy.studentSupportActiveYears = 6;
    this.eduIndex = clamp(this.eduIndex + 6, 0, 100);
    this.schoolStrain = clamp(this.schoolStrain - 24, 0, 100);
    this.workforceReadiness = clamp(this.workforceReadiness + 12, 0, 100);
    this.stability = clamp(this.stability + 5, 0, 100);
    this.syncMetrics();
    return true;
  }

  /**
   * Advance the simulation by dtYears (typically 0.05..0.25 years per frame, or 10 years for a decade step).
   * Returns any newly triggered milestone status: 'victory' | 'gameover' | null.
   */
  public stepYears(dtYears: number, allowWizards = true): 'victory' | 'gameover' | null {
    // Break large steps (e.g. +10 years) into 0.5-year sub-steps for smooth demographic accuracy
    const subSteps = Math.max(1, Math.ceil(dtYears / 0.5));
    const h = dtYears / subSteps;

    for (let s = 0; s < subSteps; s++) {
      this.stepSingle(h, allowWizards);
      const outcome = this.checkOutcome();
      if (outcome) return outcome;
    }
    return null;
  }

  private stepSingle(dt: number, allowWizards: boolean): void {
    this.yearFloat += dt;
    this.simTimeAccum += dt;

    // Cooldowns & active policy durations
    this.policy.catchUpCooldownYears = Math.max(0, this.policy.catchUpCooldownYears - dt);
    this.policy.studentSupportCooldownYears = Math.max(0, this.policy.studentSupportCooldownYears - dt);
    this.policy.catchUpActiveYears = Math.max(0, this.policy.catchUpActiveYears - dt);
    this.policy.studentSupportActiveYears = Math.max(0, this.policy.studentSupportActiveYears - dt);

    // Compute current demographic shares
    let youthPop = 0;
    let workingPop = 0;
    let seniorPop = 0;
    for (const c of this.cohorts) {
      const t = c.male + c.female;
      if (c.group === 'youth') youthPop += t;
      else if (c.group === 'working') workingPop += t;
      else seniorPop += t;
    }
    const totalPop = Math.max(1, youthPop + workingPop + seniorPop);
    const youthShare = youthPop / totalPop;
    const workingShare = workingPop / totalPop;
    const seniorShare = seniorPop / totalPop;

    // Effective funding power scales modestly with Economy & Fiscal Reserve
    const fiscalMultiplier = 0.72 + (this.econIndex / 100) * 0.42 + (this.fiscalReserve / 100) * 0.16;
    const grantBoost = this.policy.catchUpActiveYears > 0 ? 1.25 : 1.0;
    const studentBoost = this.policy.studentSupportActiveYears > 0 ? 1.32 : 1.0;

    // 1. Update pillar indices (0..100)
    // Healthcare grows strongly with budget >= 20
    const healthTarget = clamp(this.budget.healthcare * 3.1 * fiscalMultiplier * grantBoost, 15, 98);
    this.healthIndex += (healthTarget - this.healthIndex) * 0.085 * dt;

    // Education faces extra demand when youthShare is high (Youth Boom)
    const youthDemand = 0.65 + youthShare * 1.45; // Higher during Stage 2
    const coreSchoolRelief = this.policy.coreSchoolsActive ? 0.74 : 1.0;
    const effectiveEduBudget = (this.budget.education * fiscalMultiplier * grantBoost * studentBoost) / (youthDemand * coreSchoolRelief);
    const eduTarget = clamp(effectiveEduBudget * 3.05, 12, 98);
    this.eduIndex += (eduTarget - this.eduIndex) * 0.075 * dt;

    // Pensions face extra demand when seniorShare climbs (Stage 4 Aging Crunch)
    const seniorDemand = 0.48 + seniorShare * 3.2;
    const effectivePensionBudget = (this.budget.pensions * fiscalMultiplier * grantBoost) / seniorDemand;
    const pensionTarget = clamp(effectivePensionBudget * 3.25, 10, 98);
    this.pensionIndex += (pensionTarget - this.pensionIndex) * 0.09 * dt;

    // Economy benefits from working-age share (Demographic Dividend!) and workforce readiness
    const dividendBonus = workingShare > 0.58 ? 1 + (workingShare - 0.58) * 1.8 : 1.0;
    const coreSchoolEconPenalty = this.policy.coreSchoolsActive ? 0.96 : 1.0;
    const econTarget = clamp(
      this.budget.economy * 2.9 * dividendBonus * (0.75 + this.workforceReadiness / 260) * coreSchoolEconPenalty,
      15,
      98
    );
    this.econIndex += (econTarget - this.econIndex) * 0.07 * dt;

    // Workforce readiness tracks Education + Student Support
    const readyTarget = clamp(this.eduIndex * 0.85 + this.healthIndex * 0.18 + (this.policy.studentSupportActiveYears > 0 ? 10 : 0), 15, 99);
    this.workforceReadiness += (readyTarget - this.workforceReadiness) * 0.09 * dt;

    // 2. Strain meters (School Strain & Pension Strain)
    const schoolGap = Math.max(0, youthShare * 92 - this.budget.education * (this.policy.coreSchoolsActive ? 1.38 : 1.0) * studentBoost);
    const targetSchoolStrain = clamp(schoolGap * 2.5 - (this.eduIndex > 65 ? 10 : 0), 0, 95);
    this.schoolStrain += (targetSchoolStrain - this.schoolStrain) * 0.16 * dt;

    const pensionGap = Math.max(0, seniorShare * 155 - this.budget.pensions * 1.12 * grantBoost);
    const targetPensionStrain = clamp(pensionGap * 2.6 - (this.pensionIndex > 68 ? 12 : 0), 0, 95);
    this.pensionStrain += (targetPensionStrain - this.pensionStrain) * 0.16 * dt;

    // 3. Fiscal Reserve & National Stability
    const taxRevenue = workingShare * 48 + this.econIndex * 0.34;
    const socialCost = youthShare * 24 + seniorShare * 46 + (this.schoolStrain + this.pensionStrain) * 0.12;
    this.annualBalance = clamp((taxRevenue - socialCost) * 0.22, -6, 6);
    this.fiscalReserve = clamp(this.fiscalReserve + this.annualBalance * dt * 0.85, 0, 100);

    const strainPenalty =
      (this.schoolStrain > 55 ? (this.schoolStrain - 55) * 0.09 : 0) +
      (this.pensionStrain > 55 ? (this.pensionStrain - 55) * 0.1 : 0) +
      (this.fiscalReserve < 15 ? (15 - this.fiscalReserve) * 0.14 : 0);
    const healthRecovery = (this.healthIndex + this.eduIndex + this.pensionIndex) / 300;
    this.stability = clamp(this.stability + (healthRecovery * 2.6 - strainPenalty) * dt, 0, 100);

    // 4. Vital Rates: Life Expectancy & Total Fertility Rate (TFR)
    const targetLifeExp = clamp(46 + this.healthIndex * 0.39, 45, 85);
    this.lifeExpectancy += (targetLifeExp - this.lifeExpectancy) * 0.09 * dt;

    // Fertility drops as Education (women's empowerment) AND Child Survival (health) rise!
    // Models the real demographic transition: ~6.1 kids/family -> ~2.05 kids/family
    const transitionProgress = clamp((this.eduIndex * 0.68 + this.healthIndex * 0.32 - 14) / 68, 0, 1);
    const strainDrag = this.schoolStrain > 65 ? 0.45 : 0;
    const targetFertility = clamp(6.15 - transitionProgress * 4.18 + strainDrag, 1.82, 6.4);
    this.fertilityRate += (targetFertility - this.fertilityRate) * 0.11 * dt;

    // 5. Advance 18 five-year cohorts continuously!
    // Each 5-year bracket ages into the next at rate dt / 5
    const agingRate = dt / 5;
    const childMortPerYear = clamp(0.032 - (this.healthIndex / 100) * 0.0308, 0.001, 0.035);
    const adultMortBase = clamp(0.011 - (this.healthIndex / 100) * 0.0092, 0.001, 0.014);
    const seniorMortBase = clamp(0.078 - (this.lifeExpectancy - 48) * 0.00145, 0.022, 0.09);

    // Reproductive women (ages 15–44 => cohort indices 3..8)
    let fertileWomen = 0;
    for (let i = 3; i <= 8; i++) {
      fertileWomen += this.cohorts[i].female;
    }
    // Annual births = fertileWomen * (TFR / 30 years of fertile window)
    const annualBirths = fertileWomen * (this.fertilityRate / 30) * dt;
    let totalDeaths = 0;

    const nextMale = new Array<number>(18).fill(0);
    const nextFemale = new Array<number>(18).fill(0);

    for (let i = 0; i < 18; i++) {
      const c = this.cohorts[i];
      let mortRate = adultMortBase;
      if (i === 0) mortRate = childMortPerYear;
      else if (i < 3) mortRate = childMortPerYear * 0.3;
      else if (i >= 13) mortRate = seniorMortBase * (1 + (i - 13) * 0.42);
      else if (i >= 10) mortRate = adultMortBase * (1.4 + (i - 10) * 0.45);

      const maleSurv = Math.max(0, 1 - mortRate * 1.06 * dt);
      const femaleSurv = Math.max(0, 1 - mortRate * 0.94 * dt);

      const mAfterDeath = c.male * maleSurv;
      const fAfterDeath = c.female * femaleSurv;
      totalDeaths += (c.male - mAfterDeath) + (c.female - fAfterDeath);

      if (i < 17) {
        const mAgeOut = mAfterDeath * agingRate;
        const fAgeOut = fAfterDeath * agingRate;
        nextMale[i] += mAfterDeath - mAgeOut;
        nextFemale[i] += fAfterDeath - fAgeOut;
        nextMale[i + 1] += mAgeOut;
        nextFemale[i + 1] += fAgeOut;
      } else {
        // 85+ open-ended cohort
        nextMale[i] += mAfterDeath * Math.max(0, 1 - 0.16 * dt);
        nextFemale[i] += fAfterDeath * Math.max(0, 1 - 0.13 * dt);
      }
    }

    // Add newborns into 0–4 cohort
    nextMale[0] += annualBirths * 0.508;
    nextFemale[0] += annualBirths * 0.492;

    for (let i = 0; i < 18; i++) {
      this.cohorts[i].male = Math.max(0.01, nextMale[i]);
      this.cohorts[i].female = Math.max(0.01, nextFemale[i]);
    }

    const newPop = this.totalPopulationM();
    this.birthRate = clamp((annualBirths / dt / Math.max(1, totalPop)) * 1000, 6, 52);
    this.deathRate = clamp((totalDeaths / dt / Math.max(1, totalPop)) * 1000, 5, 36);
    this.growthRatePct = (this.birthRate - this.deathRate) / 10;

    // 6. Stage Progression (1 -> 2 -> 3 -> 4)
    const prevStage = this.stage;
    if (this.stage === 1 && (this.deathRate < 17.5 || this.healthIndex >= 46)) {
      this.stage = 2;
    }
    if (this.stage === 2 && (this.fertilityRate <= 3.65 || this.eduIndex >= 54)) {
      this.stage = 3;
    }
    if (this.stage === 3 && this.fertilityRate <= 2.38 && this.deathRate <= 13.5) {
      this.stage = 4;
    }

    // Stage 4 stabilization progress (needs fertility near replacement & healthy stability)
    if (this.stage === 4) {
      const isBalanced =
        this.fertilityRate <= 2.38 &&
        this.growthRatePct >= -0.6 &&
        this.growthRatePct <= 0.75 &&
        this.stability >= 45 &&
        this.pensionStrain <= 65;
      if (isBalanced) {
        this.stage4StableYears += dt;
      } else {
        this.stage4StableYears = Math.max(0, this.stage4StableYears - dt * 0.35);
      }
    }

    // Track peak global equivalent
    const globalB = newPop * this.profile.globalScaleFactor;
    if (globalB > this.peakGlobalEquivB) this.peakGlobalEquivB = globalB;

    // Score accumulates based on stage progress, literacy/health/pension balance, and stability
    this.score = Math.round(
      (this.stage - 1) * 250 +
      this.stage4StableYears * 35 +
      (this.healthIndex + this.eduIndex + this.pensionIndex + this.stability) * 1.5
    );

    // Record history every integer year
    const intYear = Math.floor(this.yearFloat);
    if (intYear > this.lastRecordedYear) {
      this.lastRecordedYear = intYear;
      this.history.push({
        year: intYear,
        populationM: newPop,
        globalEquivB: globalB,
        birthRate: this.birthRate,
        deathRate: this.deathRate,
        fertilityRate: this.fertilityRate,
        stage: this.stage,
      });
      if (this.history.length > 220) {
        this.history.shift();
      }
    }

    // Check auto-triggered educational wizards
    if (allowWizards && !this.pendingWizard) {
      if (this.stage === 2 && prevStage === 1 && !this.triggeredWizards.has('stage_2')) {
        this.triggeredWizards.add('stage_2');
        this.pendingWizard = WIZARD_EVENTS.stage_2;
      } else if (this.stage === 3 && prevStage === 2 && !this.triggeredWizards.has('stage_3')) {
        this.triggeredWizards.add('stage_3');
        this.pendingWizard = WIZARD_EVENTS.stage_3;
      } else if (this.stage === 4 && prevStage === 3 && !this.triggeredWizards.has('stage_4')) {
        this.triggeredWizards.add('stage_4');
        this.pendingWizard = WIZARD_EVENTS.stage_4;
      } else if (this.schoolStrain >= 58 && !this.triggeredWizards.has('school_squeeze')) {
        this.triggeredWizards.add('school_squeeze');
        this.pendingWizard = WIZARD_EVENTS.school_squeeze;
      } else if (this.pensionStrain >= 54 && !this.triggeredWizards.has('pension_squeeze')) {
        this.triggeredWizards.add('pension_squeeze');
        this.pendingWizard = WIZARD_EVENTS.pension_squeeze;
      }
    }

    this.syncMetrics();
  }

  private checkOutcome(): 'victory' | 'gameover' | null {
    if (this.stage === 4 && this.stage4StableYears >= 10) {
      return 'victory';
    }
    if (this.stability <= 0) {
      return 'gameover';
    }
    return null;
  }

  public syncMetrics(): void {
    let youthPop = 0;
    let workingPop = 0;
    let seniorPop = 0;
    for (const c of this.cohorts) {
      const t = c.male + c.female;
      if (c.group === 'youth') youthPop += t;
      else if (c.group === 'working') workingPop += t;
      else seniorPop += t;
    }
    const total = Math.max(1, youthPop + workingPop + seniorPop);
    const youthPct = (youthPop / total) * 100;
    const workingPct = (workingPop / total) * 100;
    const seniorPct = (seniorPop / total) * 100;

    const stageNames: Record<DemographicStage, string> = {
      1: 'Stage 1: High Stationary',
      2: 'Stage 2: Youth Boom',
      3: 'Stage 3: Demographic Dividend',
      4: 'Stage 4: Stabilized Society',
    };
    const shapeNames: Record<DemographicStage, string> = {
      1: 'Wide Triangle',
      2: 'Steep Pyramid',
      3: 'Narrowing Beehive',
      4: 'Stable Rectangle',
    };

    const workersPerSenior = seniorPop > 0.01 ? workingPop / seniorPop : 20;
    const solvency = clamp(
      Math.round(8 + (this.pensionIndex / 100) * 26 + (this.fiscalReserve / 100) * 12 - this.pensionStrain * 0.28),
      2,
      45
    );

    this.metrics = {
      year: Math.floor(this.yearFloat),
      stage: this.stage,
      stageName: stageNames[this.stage],
      pyramidShapeName: shapeNames[this.stage],
      populationM: total,
      globalEquivB: total * this.profile.globalScaleFactor,
      peakGlobalEquivB: this.peakGlobalEquivB,
      birthRate: this.birthRate,
      deathRate: this.deathRate,
      growthRatePct: this.growthRatePct,
      fertilityRate: this.fertilityRate,
      lifeExpectancy: this.lifeExpectancy,
      youthPct,
      workingPct,
      seniorPct,
      youthDependencyRatio: Math.round((youthPop / Math.max(0.1, workingPop)) * 100),
      seniorDependencyRatio: Math.round((seniorPop / Math.max(0.1, workingPop)) * 100),
      workersPerSenior: Number(workersPerSenior.toFixed(1)),
      healthIndex: Math.round(this.healthIndex),
      eduIndex: Math.round(this.eduIndex),
      pensionIndex: Math.round(this.pensionIndex),
      econIndex: Math.round(this.econIndex),
      fiscalReserve: Math.round(this.fiscalReserve),
      annualBalance: Number(this.annualBalance.toFixed(1)),
      schoolStrain: Math.round(this.schoolStrain),
      pensionStrain: Math.round(this.pensionStrain),
      stability: Math.round(this.stability),
      stage4StableYears: Number(this.stage4StableYears.toFixed(1)),
      score: this.score,
      pensionSolvencyYears: solvency,
      workforceReadiness: Math.round(this.workforceReadiness),
    };
  }
}
