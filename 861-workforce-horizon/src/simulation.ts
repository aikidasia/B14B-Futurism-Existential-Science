import EventEmitter from 'eventemitter3';
import {
  CONCEPT_DIALOGS,
  createInitialMilestones,
  createInitialSectors,
  HISTORY_LENGTH,
  SCHEDULED_DISRUPTIONS,
  TUTORIAL_STEPS,
} from './data';
import type {
  PolicySettings,
  SectorId,
  SimulationState,
} from './types';

export const QUARTER_DURATION_SEC = 7.5;

export interface SimEvents {
  change: () => void;
  quarter: (quarter: number) => void;
  milestone: (title: string) => void;
  disruption: (title: string) => void;
  grant: () => void;
  gameover: (grade: SimulationState['outcomeGrade']) => void;
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

export class EconomySim extends EventEmitter<SimEvents> {
  public state: SimulationState;
  private historySampleAccum = 0;

  constructor(highScore = 0) {
    super();
    this.state = this.buildInitialState(highScore, 'title');
  }

  private buildInitialState(
    highScore: number,
    screen: SimulationState['screen'],
  ): SimulationState {
    const policies: PolicySettings = {
      dividendTax: 45,
      reskillingFunding: 50,
      skillCredits: 40,
      careCraftIncentives: 45,
    };

    const st: SimulationState = {
      screen,
      quarter: 1,
      maxQuarters: 12,
      quarterProgress: 0,
      elapsedSeconds: 0,
      paused: false,
      speed: 1,
      livingStandards: 62,
      livingStandardsDelta: 0,
      productivityDividend: 72,
      netBudgetPerQuarter: 4,
      workforceReadiness: 50,
      inequalityIndex: 42,
      certificationPoints: 18,
      sectors: createInitialSectors(),
      policies,
      milestones: createInitialMilestones(),
      activeEvent: null,
      eventsHandled: 0,
      grantsUsed: 0,
      emergencyGrantCooldown: 0,
      emergencyGrantCost: 24,
      tutorialStep: 0,
      activeConcept: null,
      seenConcepts: [],
      selectedSectorId: null,
      glossaryOpen: false,
      score: 620,
      highScore,
      outcomeGrade: 'B',
      outcomeHeadline: '',
      outcomeSummary: '',
      outcomeTip: '',
      lastGrantTime: -10,
      lastMilestoneTime: -10,
    };

    this.recomputeBudgetRate(st);
    return st;
  }

  public startNewGame(skipTutorial = false): void {
    const prevHigh = this.state.highScore;
    this.state = this.buildInitialState(prevHigh, 'playing');
    this.state.tutorialStep = skipTutorial ? -1 : 0;
    this.state.paused = !skipTutorial;
    this.historySampleAccum = 0;
    this.emit('change');
  }

  public advanceTutorial(): void {
    if (this.state.tutorialStep < 0) return;
    if (this.state.tutorialStep + 1 >= TUTORIAL_STEPS.length) {
      this.state.tutorialStep = -1;
      this.state.paused = false;
    } else {
      this.state.tutorialStep += 1;
    }
    this.emit('change');
  }

  public skipTutorial(): void {
    this.state.tutorialStep = -1;
    this.state.paused = false;
    this.emit('change');
  }

  public dismissConcept(): void {
    if (!this.state.activeConcept) return;
    this.state.activeConcept = null;
    if (this.state.tutorialStep < 0 && !this.state.glossaryOpen) {
      this.state.paused = false;
    }
    this.emit('change');
  }

  public toggleGlossary(force?: boolean): void {
    const next = force ?? !this.state.glossaryOpen;
    this.state.glossaryOpen = next;
    if (next) {
      this.state.paused = true;
    } else if (this.state.tutorialStep < 0 && !this.state.activeConcept) {
      this.state.paused = false;
    }
    this.emit('change');
  }

  public selectSector(id: SectorId | null): void {
    this.state.selectedSectorId = this.state.selectedSectorId === id ? null : id;
    this.emit('change');
  }

  public togglePause(): void {
    if (this.state.screen !== 'playing') return;
    if (this.state.tutorialStep >= 0 || this.state.activeConcept || this.state.glossaryOpen) {
      return;
    }
    this.state.paused = !this.state.paused;
    this.emit('change');
  }

  public setPaused(paused: boolean): void {
    this.state.paused = paused;
    this.emit('change');
  }

  public toggleSpeed(): void {
    this.state.speed = this.state.speed === 1 ? 2 : 1;
    this.emit('change');
  }

  public setPolicy(key: keyof PolicySettings, value: number): void {
    const clamped = Math.round(clamp(value, 0, 100));
    if (this.state.policies[key] === clamped) return;
    this.state.policies[key] = clamped;
    this.recomputeBudgetRate(this.state);

    // Show educational pop-up on first meaningful adjustment of Universal Skill Credits
    if (
      key === 'skillCredits' &&
      this.state.screen === 'playing' &&
      this.state.tutorialStep < 0 &&
      Math.abs(clamped - 40) >= 15
    ) {
      this.triggerConceptOnce('portable_benefits');
    }
    this.emit('change');
  }

  public canDeployEmergencyGrant(): boolean {
    const s = this.state;
    return (
      s.screen === 'playing' &&
      s.emergencyGrantCooldown <= 0 &&
      s.productivityDividend >= s.emergencyGrantCost
    );
  }

  public triggerEmergencyGrant(): boolean {
    if (!this.canDeployEmergencyGrant()) return false;
    const s = this.state;
    s.productivityDividend = Math.max(0, s.productivityDividend - s.emergencyGrantCost);
    s.emergencyGrantCooldown = 1;
    s.grantsUsed += 1;
    s.lastGrantTime = s.elapsedSeconds;
    s.certificationPoints = Math.min(300, s.certificationPoints + 24);
    s.workforceReadiness = clamp(s.workforceReadiness + 6.5, 0, 100);

    if (s.activeEvent && !s.activeEvent.grantMitigated) {
      s.activeEvent.grantMitigated = true;
      s.activeEvent.severity *= 0.35;
      s.eventsHandled += 1;
    }

    // Immediate visible emerald stability surge across stressed sectors
    for (const sec of s.sectors) {
      if (sec.stability < 70 || (s.activeEvent && s.activeEvent.sectorId === sec.id)) {
        sec.stability = clamp(sec.stability + 14, 0, 100);
        sec.pulseEnergy = 1.0;
      } else {
        sec.stability = clamp(sec.stability + 4, 0, 100);
        sec.pulseEnergy = Math.max(sec.pulseEnergy, 0.55);
      }
    }

    this.checkMilestones();
    this.emit('grant');
    this.emit('change');
    return true;
  }

  private getUnlockedMilestoneCount(): number {
    return this.state.milestones.filter((m) => m.unlocked).length;
  }

  private recomputeBudgetRate(s: SimulationState): void {
    const techShare = s.sectors.find((x) => x.id === 'tech')?.workforceShare ?? 14;
    const aiMaturity = 1 + (s.quarter - 1) * 0.085;
    // Slight dampening only if tax is pushed extreme (>72%)
    const taxDrag = s.policies.dividendTax > 72 ? 1 - (s.policies.dividendTax - 72) * 0.007 : 1;
    const grossDividend = (16 + techShare * 1.15) * aiMaturity * (0.28 + (s.policies.dividendTax / 100) * 1.08) * taxDrag;

    const spending =
      s.policies.reskillingFunding * 0.17 +
      s.policies.skillCredits * 0.16 +
      s.policies.careCraftIncentives * 0.15;

    s.netBudgetPerQuarter = Math.round((grossDividend - spending) * 10) / 10;
  }

  private triggerConceptOnce(id: string): void {
    if (this.state.seenConcepts.includes(id)) return;
    const dialog = CONCEPT_DIALOGS[id];
    if (!dialog) return;
    this.state.seenConcepts.push(id);
    // Only interrupt with a modal if no other dialog is open
    if (!this.state.activeConcept && this.state.tutorialStep < 0) {
      this.state.activeConcept = dialog;
      this.state.paused = true;
    }
  }

  private checkMilestones(): void {
    const s = this.state;
    let newlyUnlocked = false;
    for (const m of s.milestones) {
      if (!m.unlocked && s.certificationPoints >= m.requiredPoints) {
        m.unlocked = true;
        newlyUnlocked = true;
        s.lastMilestoneTime = s.elapsedSeconds;
        this.emit('milestone', m.title);
      }
    }
    if (newlyUnlocked) {
      this.triggerConceptOnce('first_milestone');
    }
  }

  public step(rawDt: number): void {
    const dt = clamp(rawDt, 0, 0.25);
    const s = this.state;

    // Gentle living animation on title screen
    if (s.screen === 'title') {
      s.elapsedSeconds += dt;
      return;
    }

    if (s.screen !== 'playing') {
      s.elapsedSeconds += dt;
      return;
    }

    s.elapsedSeconds += dt;

    if (s.paused) return;

    const simDt = dt * s.speed;
    const qFrac = simDt / QUARTER_DURATION_SEC;

    this.applyContinuousEconomics(qFrac);

    s.quarterProgress += qFrac;
    this.historySampleAccum += qFrac;

    // Push smooth ribbon history twice per quarter
    if (this.historySampleAccum >= 0.45) {
      this.historySampleAccum -= 0.45;
      this.recordRibbonHistory();
    }

    while (s.quarterProgress >= 1 && s.screen === 'playing') {
      s.quarterProgress -= 1;
      this.advanceQuarter();
    }

    this.emit('change');
  }

  /** Deterministic advancement for window.game.sim(seconds) */
  public simSeconds(seconds: number): void {
    const wasPaused = this.state.paused;
    this.state.paused = false;
    const stepSize = 0.1;
    let remaining = Math.max(0, seconds);
    while (remaining > 0.0001) {
      const d = Math.min(stepSize, remaining);
      this.step(d);
      remaining -= d;
    }
    this.state.paused = wasPaused;
    this.emit('change');
  }

  private applyContinuousEconomics(qFrac: number): void {
    const s = this.state;
    const p = s.policies;
    this.recomputeBudgetRate(s);

    // Budget accumulation
    s.productivityDividend = clamp(
      s.productivityDividend + s.netBudgetPerQuarter * qFrac,
      0,
      220,
    );

    // If treasury is depleted, programs operate at reduced efficiency
    const fundingEfficiency = s.productivityDividend <= 1 && s.netBudgetPerQuarter < 0 ? 0.48 : 1.0;

    const milestoneCount = this.getUnlockedMilestoneCount();
    const reskillBonus = 1 + (milestoneCount >= 1 ? 0.25 : 0) + (milestoneCount >= 2 ? 0.2 : 0);
    const disruptionShield = milestoneCount >= 2 ? 0.75 : 1.0;
    const lifelongBonus = milestoneCount >= 3 ? 1.32 : 1.0;

    // Accumulate Skill Certification Points from Reskilling Academies
    const certGain = (p.reskillingFunding * 0.44 * fundingEfficiency + 2) * qFrac;
    s.certificationPoints = clamp(s.certificationPoints + certGain, 0, 300);
    this.checkMilestones();

    // Update sector automation pressure, stability, and workforce share shifts
    const activeEvt = s.activeEvent;
    const reskillPower = (p.reskillingFunding / 100) * fundingEfficiency * reskillBonus;
    const portableBuffer = (p.skillCredits / 100) * fundingEfficiency;
    const careCraftBoost = (p.careCraftIncentives / 100) * fundingEfficiency;

    let displacedPool = 0;

    for (const sec of s.sectors) {
      const isEventTarget = activeEvt !== null && activeEvt.sectorId === sec.id;
      const eventShock = isEventTarget ? activeEvt.severity * disruptionShield : 0;

      // Automation pressure naturally rises over time in cognitive & creative fields
      let targetPressure = 12;
      if (sec.id === 'clerical') {
        targetPressure = 34 + s.quarter * 3.6 + eventShock;
      } else if (sec.id === 'creative') {
        targetPressure = 26 + s.quarter * 2.8 + eventShock;
      } else if (sec.id === 'craft') {
        targetPressure = 14 + s.quarter * 1.1 + eventShock * 0.6;
      } else if (sec.id === 'care') {
        targetPressure = 9 + s.quarter * 0.5;
      } else if (sec.id === 'tech') {
        targetPressure = 11 + s.quarter * 0.8;
      }

      sec.automationPressure += (clamp(targetPressure, 5, 98) - sec.automationPressure) * Math.min(1, qFrac * 2.2);

      // Compute target stability for each sector
      let targetStability = 65;
      if (sec.id === 'clerical' || sec.id === 'creative') {
        const pressureDrag = sec.automationPressure * 0.56;
        const policySupport = reskillPower * 26 + portableBuffer * 28 + (p.dividendTax / 100) * 8;
        targetStability = 74 - pressureDrag + policySupport;
      } else if (sec.id === 'care' || sec.id === 'craft') {
        targetStability = 58 + careCraftBoost * 34 + portableBuffer * 14 - sec.automationPressure * 0.16;
      } else {
        // AI & Tech Infrastructure
        const taxPenalty = p.dividendTax > 70 ? (p.dividendTax - 70) * 0.45 : 0;
        targetStability = 72 + reskillPower * 16 - taxPenalty;
      }

      const prevStability = sec.stability;
      sec.stability = clamp(
        sec.stability + (clamp(targetStability, 15, 98) - sec.stability) * Math.min(1, qFrac * 1.9),
        12,
        99,
      );

      // Pulse energy drives the glowing green upward ripple vs amber/red warning pulse!
      const stabTrend = (sec.stability - prevStability) / Math.max(0.001, qFrac);
      let desiredPulse = 0;
      if (isEventTarget && !activeEvt.grantMitigated) {
        desiredPulse = -0.95;
      } else if (sec.stability < 48) {
        desiredPulse = -clamp((48 - sec.stability) / 26, 0.25, 0.9);
      } else if (sec.stability >= 66 || stabTrend > 1.8) {
        desiredPulse = clamp((sec.stability - 58) / 34 + Math.max(0, stabTrend * 0.04), 0.25, 1.0);
      }
      sec.pulseEnergy += (desiredPulse - sec.pulseEnergy) * Math.min(1, qFrac * 3.5);

      // Workforce flow out of automating sectors
      if (sec.id === 'clerical' || sec.id === 'creative') {
        const outflow = Math.max(0, (sec.automationPressure - 22) * 0.045) * qFrac;
        const actualOut = Math.min(sec.workforceShare - 7, outflow);
        if (actualOut > 0) {
          sec.workforceShare -= actualOut;
          displacedPool += actualOut;
        }
      }
    }

    // Reallocate displaced workers into Care, Craft, and AI/Tech based on player policies!
    if (displacedPool > 0) {
      const careWeight = 0.34 + careCraftBoost * 0.55;
      const craftWeight = 0.34 + careCraftBoost * 0.5;
      const techWeight = 0.24 + reskillPower * 0.45;
      const totalW = careWeight + craftWeight + techWeight;

      const care = s.sectors.find((x) => x.id === 'care')!;
      const craft = s.sectors.find((x) => x.id === 'craft')!;
      const tech = s.sectors.find((x) => x.id === 'tech')!;

      care.workforceShare += displacedPool * (careWeight / totalW);
      craft.workforceShare += displacedPool * (craftWeight / totalW);
      tech.workforceShare += displacedPool * (techWeight / totalW);
    }

    // Normalize shares to exact 100
    const sumShares = s.sectors.reduce((acc, x) => acc + x.workforceShare, 0);
    if (sumShares > 0) {
      for (const sec of s.sectors) {
        sec.workforceShare = (sec.workforceShare / sumShares) * 100;
      }
    }

    // National Metrics
    const weightedStability = s.sectors.reduce(
      (acc, sec) => acc + sec.stability * (sec.workforceShare / 100),
      0,
    );

    const targetReadiness = clamp(
      34 + p.reskillingFunding * 0.42 * fundingEfficiency + milestoneCount * 10 + (p.skillCredits * 0.14 * fundingEfficiency),
      15,
      99,
    );
    s.workforceReadiness += (targetReadiness - s.workforceReadiness) * Math.min(1, qFrac * 1.4);

    // Inequality rises with AI adoption unless balanced by Dividend Sharing, Portable Benefits, and Care/Craft growth
    const aiConcentrationPressure = 42 + s.quarter * 2.7 + (activeEvt && !activeEvt.grantMitigated ? 8 : 0);
    const equalizer =
      (p.dividendTax * 0.32 + p.skillCredits * 0.34 + p.careCraftIncentives * 0.2) * fundingEfficiency +
      milestoneCount * 3.5;
    const targetInequality = clamp(aiConcentrationPressure - equalizer + 14, 12, 92);
    s.inequalityIndex += (targetInequality - s.inequalityIndex) * Math.min(1, qFrac * 1.3);

    // Broad Living Standards = weighted sector stability + readiness + shared equity
    const equityBonus = (50 - s.inequalityIndex) * 0.42;
    const targetLiving = clamp(
      (weightedStability * 0.62 + s.workforceReadiness * 0.3 + equityBonus + 8) * (lifelongBonus > 1 ? 1.07 : 1.0),
      10,
      99,
    );
    const prevLiving = s.livingStandards;
    s.livingStandards += (targetLiving - s.livingStandards) * Math.min(1, qFrac * 1.45);
    s.livingStandardsDelta = (s.livingStandards - prevLiving) / Math.max(0.01, qFrac);

    // Score tracks inclusive progress
    s.score = Math.round(
      s.livingStandards * 10 +
        s.workforceReadiness * 4 +
        (100 - s.inequalityIndex) * 4 +
        milestoneCount * 120 +
        s.eventsHandled * 80,
    );
    if (s.score > s.highScore) {
      s.highScore = s.score;
    }

    // Trigger educational inequality alert if inequality climbs high
    if (s.inequalityIndex >= 58 && s.quarter >= 2) {
      this.triggerConceptOnce('inequality_warning');
    }
  }

  private recordRibbonHistory(): void {
    for (const sec of this.state.sectors) {
      sec.history.push({
        share: sec.workforceShare,
        stability: sec.stability,
      });
      if (sec.history.length > HISTORY_LENGTH) {
        sec.history.shift();
      }
    }
  }

  private advanceQuarter(): void {
    const s = this.state;

    // Tick active event
    if (s.activeEvent) {
      s.activeEvent.remainingQuarters -= 1;
      if (s.activeEvent.remainingQuarters <= 0) {
        s.activeEvent = null;
      }
    }

    if (s.emergencyGrantCooldown > 0) {
      s.emergencyGrantCooldown -= 1;
    }

    // Check early crisis or term completion
    if (s.livingStandards < 20) {
      this.finishTerm(true);
      return;
    }

    if (s.quarter >= s.maxQuarters) {
      this.finishTerm(false);
      return;
    }

    s.quarter += 1;
    this.emit('quarter', s.quarter);

    // Check scheduled AI disruption waves
    const sched = SCHEDULED_DISRUPTIONS.find((d) => d.quarter === s.quarter);
    if (sched) {
      s.activeEvent = {
        id: sched.id,
        quarterTriggered: sched.quarter,
        title: sched.title,
        sectorId: sched.sectorId,
        severity: sched.severity,
        remainingQuarters: sched.durationQuarters,
        totalQuarters: sched.durationQuarters,
        description: sched.description,
        plainTip: sched.plainTip,
        grantMitigated: false,
      };
      this.emit('disruption', sched.title);

      if (sched.quarter === 3) {
        this.triggerConceptOnce('first_surge');
      }
    } else if (s.quarter === 2) {
      this.triggerConceptOnce('portable_benefits');
    }
  }

  private finishTerm(earlyCrisis: boolean): void {
    const s = this.state;
    s.screen = 'gameover';
    s.paused = true;
    s.activeConcept = null;
    s.tutorialStep = -1;

    const unlocked = this.getUnlockedMilestoneCount();
    const composite =
      s.livingStandards * 0.55 +
      s.workforceReadiness * 0.25 +
      (100 - s.inequalityIndex) * 0.2 +
      unlocked * 3;

    if (earlyCrisis || composite < 45) {
      s.outcomeGrade = 'D';
      s.outcomeHeadline = 'Uneven Transition — Communities Left Behind';
      s.outcomeSummary =
        'Rapid AI adoption outpaced reskilling and safety nets, causing living standards to dip sharply.';
      s.outcomeTip =
        'Next Run: Raise Reskilling Academies early to unlock Certification Milestones and save budget for Emergency Grants during AI surges.';
    } else if (composite < 60) {
      s.outcomeGrade = 'C';
      s.outcomeHeadline = 'Bumpy Adaptation — Mixed Results';
      s.outcomeSummary =
        'The economy weathered major automation waves, though inequality and transition stress held back broad prosperity.';
      s.outcomeTip =
        'Next Run: Pair Universal Skill Credits (portable benefits) with Care & Craft Growth so displaced workers land in thriving jobs.';
    } else if (composite < 73) {
      s.outcomeGrade = 'B';
      s.outcomeHeadline = 'Resilient Workforce — Steady Progress';
      s.outcomeSummary =
        'Smart investments in reskilling and human-centered jobs kept most households stable through three years of AI change.';
      s.outcomeTip =
        'Next Run: Unlock all 3 Skill Certification Milestones to push Broad Living Standards above 80!';
    } else if (composite < 84) {
      s.outcomeGrade = 'A';
      s.outcomeHeadline = 'Inclusive Prosperity — Shared AI Dividend!';
      s.outcomeSummary =
        'Workers transitioned smoothly from automated clerical tasks into thriving care, craft, and tech roles while inequality stayed low.';
      s.outcomeTip =
        'Real-World Takeaway: Technology boosts living standards broadly when societies pair innovation with lifelong learning and portable benefits.';
    } else {
      s.outcomeGrade = 'S';
      s.outcomeHeadline = 'Workforce Horizon Visionary!';
      s.outcomeSummary =
        'An exemplary national transition! Broad Living Standards soared, every Certification Milestone unlocked, and AI surges became opportunities.';
      s.outcomeTip =
        'You balanced productivity, reskilling, portable benefits, and human-centered work like a master civic economist!';
    }

    this.emit('gameover', s.outcomeGrade);
    this.emit('change');
  }
}
