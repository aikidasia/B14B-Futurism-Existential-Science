import EventEmitter from 'eventemitter3';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import {
  BASE_WATER_POOL,
  CIVIC_BUDGET_MAX,
  COMPACT_POLICIES,
  DIGNITY_GOAL_PCT,
  EXPLANATIONS,
  STAKEHOLDER_ORDER,
  STAKEHOLDERS,
  TRUST_GOAL_PCT,
} from './data/scenario';
import type {
  ExplanationTopic,
  GamePhase,
  GameScreen,
  GameStateSnapshot,
  StakeholderId,
  StakeholderMetrics,
  ValleyMetrics,
} from './types';

interface SavedProgress {
  bestEmpathyScore: number;
  treatiesSigned: number;
}

export interface StateEvents {
  change: (snapshot: GameStateSnapshot) => void;
  sfx: (name: 'chair_switch' | 'slider_tick' | 'ledger_update' | 'popup' | 'treaty_signed' | 'warning') => void;
  chairFocused: (chair: StakeholderId | 'table' | null) => void;
}

export class GameState extends EventEmitter<StateEvents> {
  public screen: GameScreen = 'title';
  public phase: GamePhase = 'tutorial';
  public tutorialStep = 0;
  public tutorialActive = true;
  public activeChair: StakeholderId | 'table' | null = null;
  public completedChairs = new Set<StakeholderId>();
  public decisionsMade: Record<string, string> = {};
  public lastFeedbackByChair: Partial<Record<StakeholderId, string>> = {};
  public unlockedPolicies = new Set<string>(['open_water_ledger']);
  public activePolicies = new Set<string>();
  public allocations: Record<StakeholderId, number> = {
    farmer: 36,
    steward: 32,
    neighbor: 32,
  };
  public empathyScore = 0;
  public baseTrust = 54;
  public treatySigned = false;
  public treatyTab: 'ledger' | 'compact' = 'ledger';

  public seenExplanations = new Set<string>();
  public activeExplanation: ExplanationTopic | null = null;
  public glossaryOpen = false;
  public bestEmpathyScore = 0;
  public treatiesSignedCount = 0;

  private simTime = 0;
  private paused = false;

  constructor() {
    super();
    void this.hydrate();
  }

  private async hydrate(): Promise<void> {
    const saved = await loadState<SavedProgress>('suncrest_progress_v1', {
      bestEmpathyScore: 0,
      treatiesSigned: 0,
    });
    this.bestEmpathyScore = saved.bestEmpathyScore ?? 0;
    this.treatiesSignedCount = saved.treatiesSigned ?? 0;
  }

  public startGame(): void {
    if (this.screen === 'playing') return;
    this.screen = 'playing';
    this.phase = 'tutorial';
    this.tutorialActive = true;
    this.tutorialStep = 0;
    this.activeChair = null;
    this.emit('sfx', 'chair_switch');
    this.emitChange();
  }

  public restart(): void {
    this.screen = 'playing';
    this.phase = 'tutorial';
    this.tutorialActive = true;
    this.tutorialStep = 0;
    this.activeChair = null;
    this.completedChairs.clear();
    this.decisionsMade = {};
    this.lastFeedbackByChair = {};
    this.unlockedPolicies = new Set<string>(['open_water_ledger']);
    this.activePolicies.clear();
    this.allocations = { farmer: 36, steward: 32, neighbor: 32 };
    this.empathyScore = 0;
    this.baseTrust = 54;
    this.treatySigned = false;
    this.treatyTab = 'ledger';
    this.activeExplanation = null;
    this.glossaryOpen = false;
    this.emit('sfx', 'chair_switch');
    this.emit('chairFocused', null);
    this.emitChange();
  }

  public advanceTutorial(): void {
    if (!this.tutorialActive) return;
    if (this.tutorialStep === 0) {
      this.tutorialStep = 1;
      this.emit('sfx', 'popup');
      this.emitChange();
      return;
    }
    if (this.tutorialStep === 1) {
      this.tutorialStep = 2;
      this.selectChair('farmer');
      return;
    }
    if (this.tutorialStep === 2) {
      this.tutorialStep = 3;
      this.emit('sfx', 'popup');
      this.emitChange();
      return;
    }
    this.completeTutorial();
  }

  public completeTutorial(): void {
    this.tutorialActive = false;
    if (this.phase === 'tutorial') {
      this.phase = this.completedChairs.size === 3 ? 'treaty' : 'perspective';
    }
    this.emit('sfx', 'ledger_update');
    this.emitChange();
  }

  public reopenTutorial(): void {
    this.tutorialActive = true;
    this.tutorialStep = 0;
    this.emit('sfx', 'popup');
    this.emitChange();
  }

  public getNextRecommendedChair(): StakeholderId | 'table' {
    for (const id of STAKEHOLDER_ORDER) {
      if (!this.completedChairs.has(id)) return id;
    }
    return 'table';
  }

  public isChairUnlocked(target: StakeholderId | 'table'): boolean {
    if (target === 'table') {
      return this.completedChairs.size === STAKEHOLDER_ORDER.length;
    }
    const idx = STAKEHOLDER_ORDER.indexOf(target);
    if (idx <= 0) return true;
    const prev = STAKEHOLDER_ORDER[idx - 1];
    return this.completedChairs.has(prev) || this.completedChairs.has(target);
  }

  public selectChair(target: StakeholderId | 'table' | null): void {
    if (this.screen !== 'playing') return;
    if (target !== null && !this.isChairUnlocked(target)) {
      this.emit('sfx', 'warning');
      return;
    }

    this.activeChair = target;
    if (target === 'farmer' && this.tutorialActive && this.tutorialStep < 2) {
      this.tutorialStep = 2;
    }

    if (target === 'table') {
      this.phase = this.treatySigned ? 'signed' : 'treaty';
      this.tutorialActive = false;
      this.triggerExplanation('zero_sum_vs_win_win');
    } else if (target !== null) {
      if (!this.tutorialActive) {
        this.phase = 'perspective';
      }
      this.triggerExplanation('perspective_shift');
    }

    this.emit('sfx', 'chair_switch');
    this.emit('chairFocused', target);
    this.emitChange();
  }

  public makeDecision(chairId: StakeholderId, decisionId: string, choiceId: string): void {
    if (this.decisionsMade[decisionId]) return;
    const cfg = STAKEHOLDERS[chairId];
    const dec = cfg.decisions.find((d) => d.id === decisionId);
    if (!dec) return;
    const choice = dec.choices.find((c) => c.id === choiceId);
    if (!choice) return;

    this.decisionsMade[decisionId] = choiceId;
    this.empathyScore += choice.empathyBonus;
    this.baseTrust = Math.min(100, this.baseTrust + choice.trustBonus);
    this.lastFeedbackByChair[chairId] = choice.feedback;

    // Trigger resource constraints explanation after the very first decision
    this.triggerExplanation('resource_constraints');

    // Check if both decisions for this chair are complete
    const allDone = cfg.decisions.every((d) => Boolean(this.decisionsMade[d.id]));
    if (allDone && !this.completedChairs.has(chairId)) {
      this.completedChairs.add(chairId);
      this.unlockedPolicies.add(cfg.unlockedPolicyId);
      this.empathyScore += 20;
      if (this.tutorialActive && this.tutorialStep === 2) {
        this.tutorialStep = 3;
      }
    }

    this.emit('sfx', 'ledger_update');
    this.emitChange();
  }

  public setTreatyTab(tab: 'ledger' | 'compact'): void {
    this.treatyTab = tab;
    if (tab === 'compact') {
      this.triggerExplanation('cooperative_compact');
    }
    this.emit('sfx', 'slider_tick');
    this.emitChange();
  }

  public setAllocation(id: StakeholderId, rawValue: number): void {
    const metrics = this.computeMetrics();
    const clamped = Math.max(15, Math.min(60, Math.round(rawValue)));
    const otherTotal = STAKEHOLDER_ORDER.filter((k) => k !== id).reduce(
      (sum, k) => sum + this.allocations[k],
      0
    );
    const maxForThis = Math.max(15, metrics.effectiveWaterPool - otherTotal);
    const finalVal = Math.min(clamped, maxForThis);
    if (finalVal === this.allocations[id]) {
      if (clamped > maxForThis) {
        this.emit('sfx', 'warning');
      }
      return;
    }
    this.allocations[id] = finalVal;
    this.emit('sfx', 'slider_tick');
    this.emitChange();
  }

  public togglePolicy(policyId: string): void {
    if (!this.unlockedPolicies.has(policyId)) {
      this.emit('sfx', 'warning');
      return;
    }
    const policy = COMPACT_POLICIES.find((p) => p.id === policyId);
    if (!policy) return;

    this.triggerExplanation('cooperative_compact');

    if (this.activePolicies.has(policyId)) {
      this.activePolicies.delete(policyId);
      // Trim allocations gently if effective pool dropped below current sum
      this.rebalanceAllocationsToPool();
      this.emit('sfx', 'slider_tick');
    } else {
      const currentUsed = this.getCivicBudgetUsed();
      if (currentUsed + policy.civicCost > CIVIC_BUDGET_MAX) {
        this.emit('sfx', 'warning');
        return;
      }
      this.activePolicies.add(policyId);
      this.emit('sfx', 'ledger_update');
    }
    this.emitChange();
  }

  private rebalanceAllocationsToPool(): void {
    const pool = this.getEffectiveWaterPool();
    let total =
      this.allocations.farmer + this.allocations.steward + this.allocations.neighbor;
    while (total > pool) {
      let reduced = false;
      for (const id of STAKEHOLDER_ORDER) {
        if (total > pool && this.allocations[id] > 15) {
          this.allocations[id] -= 1;
          total -= 1;
          reduced = true;
        }
      }
      if (!reduced) break;
    }
  }

  public signTreaty(): boolean {
    const m = this.computeMetrics();
    if (!m.canSignTreaty) {
      this.emit('sfx', 'warning');
      return false;
    }
    this.treatySigned = true;
    this.phase = 'signed';
    this.screen = 'gameover';
    this.empathyScore += 50;
    this.treatiesSignedCount += 1;
    if (this.empathyScore > this.bestEmpathyScore) {
      this.bestEmpathyScore = this.empathyScore;
    }
    void saveState<SavedProgress>('suncrest_progress_v1', {
      bestEmpathyScore: this.bestEmpathyScore,
      treatiesSigned: this.treatiesSignedCount,
    });
    this.emit('sfx', 'treaty_signed');
    this.emitChange();
    return true;
  }

  public triggerExplanation(topicId: string): void {
    if (this.seenExplanations.has(topicId)) return;
    const topic = EXPLANATIONS[topicId];
    if (!topic) return;
    this.seenExplanations.add(topicId);
    this.activeExplanation = topic;
    this.emit('sfx', 'popup');
  }

  public dismissExplanation(): void {
    if (!this.activeExplanation) return;
    this.activeExplanation = null;
    this.emit('sfx', 'slider_tick');
    this.emitChange();
  }

  public setGlossaryOpen(open: boolean): void {
    this.glossaryOpen = open;
    this.emit('sfx', open ? 'popup' : 'slider_tick');
    this.emitChange();
  }

  public getCivicBudgetUsed(): number {
    let used = 0;
    for (const p of COMPACT_POLICIES) {
      if (this.activePolicies.has(p.id)) used += p.civicCost;
    }
    return used;
  }

  public getEffectiveWaterPool(): number {
    let bonus = 0;
    for (const p of COMPACT_POLICIES) {
      if (this.activePolicies.has(p.id)) bonus += p.waterBonus;
    }
    return BASE_WATER_POOL + bonus;
  }

  public computeMetrics(): ValleyMetrics {
    const effectiveWaterPool = this.getEffectiveWaterPool();
    const allocatedWater =
      this.allocations.farmer + this.allocations.steward + this.allocations.neighbor;
    const remainingWater = Math.max(0, effectiveWaterPool - allocatedWater);
    const civicBudgetUsed = this.getCivicBudgetUsed();

    let policyTrustBonus = 0;
    const dignityBonuses: Record<StakeholderId, number> = {
      farmer: 0,
      steward: 0,
      neighbor: 0,
    };

    for (const p of COMPACT_POLICIES) {
      if (this.activePolicies.has(p.id)) {
        policyTrustBonus += p.trustBonus;
        for (const id of STAKEHOLDER_ORDER) {
          dignityBonuses[id] += p.dignityBonus[id] ?? 0;
        }
      }
    }

    const stakeholders = {} as Record<StakeholderId, StakeholderMetrics>;
    let sumDignity = 0;
    let allThriving = true;

    for (const id of STAKEHOLDER_ORDER) {
      const cfg = STAKEHOLDERS[id];
      const alloc = this.allocations[id];
      // Ratio around minWaterNeed: meeting minWaterNeed gives 76% base dignity
      const waterRatio = alloc / cfg.minWaterNeed;
      const baseDignity = Math.round(waterRatio * 76 + dignityBonuses[id]);
      const dignityPct = Math.max(15, Math.min(100, baseDignity));
      const status: StakeholderMetrics['status'] =
        dignityPct >= DIGNITY_GOAL_PCT
          ? 'thriving'
          : dignityPct >= 60
          ? 'struggling'
          : 'at_risk';
      if (status !== 'thriving') allThriving = false;
      sumDignity += dignityPct;
      stakeholders[id] = {
        id,
        waterAllocated: alloc,
        dignityPct,
        status,
      };
    }

    const balancePenalty = allThriving ? 0 : -4;
    const communityTrust = Math.max(
      20,
      Math.min(100, Math.round(this.baseTrust + policyTrustBonus + balancePenalty))
    );

    const canSignTreaty =
      this.completedChairs.size === 3 &&
      allThriving &&
      communityTrust >= TRUST_GOAL_PCT &&
      allocatedWater <= effectiveWaterPool &&
      civicBudgetUsed <= CIVIC_BUDGET_MAX;

    const harmonyRatio = Math.max(
      0,
      Math.min(1, (sumDignity / 300) * 0.75 + (communityTrust / 100) * 0.25)
    );

    return {
      baseWaterPool: BASE_WATER_POOL,
      effectiveWaterPool,
      allocatedWater,
      remainingWater,
      civicBudgetMax: CIVIC_BUDGET_MAX,
      civicBudgetUsed,
      communityTrust,
      stakeholders,
      allThriving,
      canSignTreaty,
      harmonyRatio,
    };
  }

  public getSnapshot(): GameStateSnapshot {
    const metrics = this.computeMetrics();
    return {
      screen: this.screen,
      phase: this.phase,
      score: this.empathyScore,
      lives: 3,
      player: {
        activeChair: this.activeChair,
        completedChairs: Array.from(this.completedChairs),
        tutorialStep: this.tutorialStep,
        empathyScore: this.empathyScore,
      },
      metrics,
      treatySigned: this.treatySigned,
    };
  }

  public sim(seconds: number): void {
    if (this.paused) return;
    this.simTime += Math.max(0, seconds);
  }

  public getSimTime(): number {
    return this.simTime;
  }

  public pause(): void {
    this.paused = true;
  }

  public resume(): void {
    this.paused = false;
  }

  public isPaused(): boolean {
    return this.paused;
  }

  private emitChange(): void {
    this.emit('change', this.getSnapshot());
  }
}
