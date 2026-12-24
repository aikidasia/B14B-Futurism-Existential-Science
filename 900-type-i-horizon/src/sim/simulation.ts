import EventEmitter from 'eventemitter3';
import { CONCEPTS, CRISES, POLICIES } from './content';
import type { CrisisChoice, CrisisDef, OutcomeType, PolicyDef, SimSnapshot, SimState } from '../types';

export interface SimEvents {
  stateChanged: () => void;
  policyEnacted: (policy: PolicyDef, newLevel: number) => void;
  conceptUnlocked: (conceptId: string) => void;
  crisisTriggered: (crisis: CrisisDef) => void;
  spaceUnlocked: () => void;
  outcomeReached: (outcome: OutcomeType) => void;
}

const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));

export class HorizonSimulation extends EventEmitter<SimEvents> {
  public state: SimState;
  private crisisCooldown = 26;
  private checkpointTimer = 0;
  private checkpoints: SimSnapshot[] = [];

  constructor() {
    super();
    this.state = this.createInitialState('title', ['kardashev']);
  }

  private createInitialState(screen: SimState['screen'], unlocked: string[]): SimState {
    const policyLevels: Record<string, number> = {};
    for (const p of POLICIES) {
      policyLevels[p.id] = 0;
    }
    const base: SimState = {
      screen,
      outcome: 'none',
      paused: screen !== 'playing',
      speed: 1,
      year: 2026,
      elapsedSimSeconds: 0,
      kardashev: 0.73,
      energy: 30,
      innovation: 20,
      carbon: 48,
      bio: 64,
      trust: 62,
      ai: 65,
      spaceUnlocked: false,
      policyLevels,
      resolvedCrises: [],
      energyRate: 2.2,
      innovationRate: 1.4,
      cleanPowerShare: 22,
      kardashevRate: 0.0005,
      activeCrisis: null,
      pendingConceptQueue: [],
      unlockedConcepts: Array.from(new Set(['kardashev', ...unlocked])),
      tutorialActive: false,
      tutorialStep: 0,
      tickerText: 'Stewardship initialized. Balance all four pillars to reach Type I.',
      crisesHandled: 0,
      score: 0,
    };
    this.recomputeRates(base);
    return base;
  }

  public hydrateUnlockedConcepts(ids: string[]): void {
    const merged = new Set(['kardashev', ...this.state.unlockedConcepts, ...ids]);
    this.state.unlockedConcepts = Array.from(merged).filter((id) => Boolean(CONCEPTS[id]));
  }

  public startNewMission(showTutorial: boolean): void {
    const preserved = [...this.state.unlockedConcepts];
    this.state = this.createInitialState('playing', preserved);
    this.state.tutorialActive = showTutorial;
    this.state.tutorialStep = 0;
    this.state.paused = showTutorial;
    this.crisisCooldown = 24;
    this.checkpointTimer = 0;
    this.checkpoints = [this.captureSnapshot()];
    this.emit('stateChanged');
  }

  public advanceTutorial(): void {
    if (!this.state.tutorialActive) return;
    if (this.state.tutorialStep < 3) {
      this.state.tutorialStep += 1;
    } else {
      this.finishTutorial();
      return;
    }
    this.emit('stateChanged');
  }

  public finishTutorial(): void {
    this.state.tutorialActive = false;
    this.state.paused = false;
    this.state.tickerText = 'Clock running! Upgrade policies across all 4 pillars to reach Type 1.00.';
    this.emit('stateChanged');
  }

  public togglePause(): void {
    if (this.state.screen !== 'playing' || this.state.activeCrisis || this.state.pendingConceptQueue.length > 0) {
      return;
    }
    this.state.paused = !this.state.paused;
    this.emit('stateChanged');
  }

  public setPaused(p: boolean): void {
    this.state.paused = p;
    this.emit('stateChanged');
  }

  public toggleSpeed(): void {
    this.state.speed = this.state.speed === 1 ? 2 : 1;
    this.emit('stateChanged');
  }

  public getPolicyCost(policy: PolicyDef): { energy: number; innovation: number } {
    const lvl = this.state.policyLevels[policy.id] ?? 0;
    const mult = Math.pow(1.48, lvl);
    return {
      energy: Math.round(policy.baseEnergyCost * mult),
      innovation: Math.round(policy.baseInnovationCost * mult),
    };
  }

  public canAffordPolicy(policy: PolicyDef): boolean {
    if (policy.pillar === 'space' && !this.state.spaceUnlocked) return false;
    const lvl = this.state.policyLevels[policy.id] ?? 0;
    if (lvl >= policy.maxLevel) return false;
    const cost = this.getPolicyCost(policy);
    return this.state.energy >= cost.energy && this.state.innovation >= cost.innovation;
  }

  public enactPolicy(policyId: string): boolean {
    const policy = POLICIES.find((p) => p.id === policyId);
    if (!policy || !this.canAffordPolicy(policy)) return false;

    const cost = this.getPolicyCost(policy);
    this.state.energy = Math.max(0, this.state.energy - cost.energy);
    this.state.innovation = Math.max(0, this.state.innovation - cost.innovation);
    const newLevel = (this.state.policyLevels[policy.id] ?? 0) + 1;
    this.state.policyLevels[policy.id] = newLevel;

    // Immediate tangible impact so player feels each decision right away
    switch (policy.id) {
      case 'solar_grid':
        this.state.carbon = clamp(this.state.carbon - 5, 0, 100);
        this.state.kardashev = clamp(this.state.kardashev + 0.012, 0.73, 1.0);
        this.state.tickerText = `Solar & Grid Storage Lv.${newLevel}: Clean electricity surges across cities!`;
        break;
      case 'thorium_reactor':
        this.state.carbon = clamp(this.state.carbon - 8, 0, 100);
        this.state.kardashev = clamp(this.state.kardashev + 0.018, 0.73, 1.0);
        this.state.tickerText = `Modular Thorium Reactor Lv.${newLevel}: 24/7 zero-carbon power online!`;
        break;
      case 'fusion_tokamak':
        this.state.carbon = clamp(this.state.carbon - 10, 0, 100);
        this.state.kardashev = clamp(this.state.kardashev + 0.032, 0.73, 1.0);
        this.state.tickerText = `Stellar Fusion Tokamak Lv.${newLevel}: Star power harnessed cleanly on Earth!`;
        break;
      case 'reforestation':
        this.state.bio = clamp(this.state.bio + 9, 0, 100);
        this.state.carbon = clamp(this.state.carbon - 7, 0, 100);
        this.state.tickerText = `Global Reforestation Lv.${newLevel}: Emerald forest corridors expand!`;
        break;
      case 'ocean_reefs':
        this.state.bio = clamp(this.state.bio + 10, 0, 100);
        this.state.trust = clamp(this.state.trust + 5, 0, 100);
        this.state.tickerText = `Ocean Health & Kelp Lv.${newLevel}: Marine sanctuaries thriving!`;
        break;
      case 'bio_surveillance':
        this.state.bio = clamp(this.state.bio + 10, 0, 100);
        this.state.trust = clamp(this.state.trust + 4, 0, 100);
        this.state.tickerText = `Bio-Watch Network Lv.${newLevel}: Rapid pandemic shield strengthened.`;
        break;
      case 'media_literacy':
        this.state.trust = clamp(this.state.trust + 11, 0, 100);
        this.state.innovation += 4;
        this.state.tickerText = `Media Literacy Hubs Lv.${newLevel}: Citizens verify facts with ease!`;
        break;
      case 'ai_safety_audit':
        this.state.ai = clamp(this.state.ai + 13, 0, 100);
        this.state.trust = clamp(this.state.trust + 5, 0, 100);
        this.state.tickerText = `AI Safety Audits Lv.${newLevel}: Autonomous systems pass alignment tests.`;
        break;
      case 'open_science':
        this.state.innovation += 10;
        this.state.trust = clamp(this.state.trust + 6, 0, 100);
        this.state.kardashev = clamp(this.state.kardashev + 0.01, 0.73, 1.0);
        this.state.tickerText = `Open Global Science Grid Lv.${newLevel}: Breakthroughs shared worldwide!`;
        break;
      case 'orbital_skyhook':
        this.state.kardashev = clamp(this.state.kardashev + 0.036, 0.73, 1.0);
        this.state.trust = clamp(this.state.trust + 5, 0, 100);
        this.state.tickerText = `Orbital Skyhook Tether Lv.${newLevel}: Clean orbital highway spinning!`;
        break;
      case 'asteroid_mining':
        this.state.carbon = clamp(this.state.carbon - 8, 0, 100);
        this.state.energy += 14;
        this.state.kardashev = clamp(this.state.kardashev + 0.034, 0.73, 1.0);
        this.state.tickerText = `Lunar & Asteroid Mining Lv.${newLevel}: Space minerals relieve Earth's biosphere!`;
        break;
      case 'dyson_seed':
        this.state.kardashev = clamp(this.state.kardashev + 0.055, 0.73, 1.0);
        this.state.energy += 18;
        this.state.tickerText = `Dyson-Swarm Seed Lv.${newLevel}: Solar collector ring shines around the Sun!`;
        break;
    }

    if (this.state.tutorialActive && this.state.tutorialStep === 3) {
      this.finishTutorial();
    }

    if (policy.conceptId) {
      this.queueConceptIfNew(policy.conceptId);
    }

    this.recomputeRates(this.state);
    this.checkSpaceUnlock();
    this.checkOutcome();
    this.updateScore();
    this.emit('policyEnacted', policy, newLevel);
    this.emit('stateChanged');
    return true;
  }

  public dismissCurrentConcept(): void {
    if (this.state.pendingConceptQueue.length === 0) return;
    this.state.pendingConceptQueue.shift();
    if (this.state.pendingConceptQueue.length === 0 && !this.state.activeCrisis && !this.state.tutorialActive) {
      this.state.paused = false;
    }
    this.emit('stateChanged');
  }

  public resolveCrisisChoice(choiceId: string): boolean {
    const crisis = this.state.activeCrisis;
    if (!crisis) return false;
    const choice = crisis.choices.find((c) => c.id === choiceId);
    if (!choice || !this.canAffordChoice(choice)) return false;

    const e = choice.effects;
    if (e.energy) this.state.energy = Math.max(0, this.state.energy + e.energy);
    if (e.innovation) this.state.innovation = Math.max(0, this.state.innovation + e.innovation);
    if (e.carbon) this.state.carbon = clamp(this.state.carbon + e.carbon, 0, 100);
    if (e.bio) this.state.bio = clamp(this.state.bio + e.bio, 0, 100);
    if (e.trust) this.state.trust = clamp(this.state.trust + e.trust, 0, 100);
    if (e.ai) this.state.ai = clamp(this.state.ai + e.ai, 0, 100);
    if (e.kardashev) this.state.kardashev = clamp(this.state.kardashev + e.kardashev, 0.73, 1.0);

    this.state.resolvedCrises.push(crisis.id);
    this.state.crisesHandled += 1;
    this.state.tickerText = choice.tickerResult;
    this.state.activeCrisis = null;

    if (crisis.conceptId) {
      this.queueConceptIfNew(crisis.conceptId, false);
    }

    if (this.state.pendingConceptQueue.length === 0) {
      this.state.paused = false;
    }

    this.recomputeRates(this.state);
    this.checkOutcome();
    this.updateScore();
    this.emit('stateChanged');
    return true;
  }

  public canAffordChoice(choice: CrisisChoice): boolean {
    if (choice.energyCost && this.state.energy < choice.energyCost) return false;
    if (choice.innovationCost && this.state.innovation < choice.innovationCost) return false;
    return true;
  }

  public triggerCrisisNow(crisisId?: string): boolean {
    if (this.state.screen !== 'playing' || this.state.activeCrisis) return false;
    const pool = CRISES.filter((c) => {
      if (crisisId) return c.id === crisisId;
      if (c.pillar === 'space' && !this.state.spaceUnlocked) return false;
      return !this.state.resolvedCrises.includes(c.id);
    });
    const chosen = pool[0] ?? CRISES[0];
    if (!chosen) return false;

    this.state.activeCrisis = chosen;
    this.state.paused = true;
    this.crisisCooldown = 34;
    if (chosen.conceptId && !this.state.unlockedConcepts.includes(chosen.conceptId)) {
      this.state.unlockedConcepts.push(chosen.conceptId);
    }
    this.emit('crisisTriggered', chosen);
    this.emit('stateChanged');
    return true;
  }

  public rewindCheckpoint(): boolean {
    if (this.checkpoints.length === 0) return false;
    const snap = this.checkpoints[Math.max(0, this.checkpoints.length - 2)] ?? this.checkpoints[0];
    Object.assign(this.state, structuredClone(snap));
    // Give a small recovery cushion so player can immediately pivot strategy
    this.state.carbon = Math.min(this.state.carbon, 76);
    this.state.bio = Math.max(this.state.bio, 30);
    this.state.trust = Math.max(this.state.trust, 30);
    this.state.ai = Math.max(this.state.ai, 30);
    this.state.screen = 'playing';
    this.state.outcome = 'none';
    this.state.activeCrisis = null;
    this.state.paused = false;
    this.state.tickerText = 'Timeline rewound! Adjust your policies to steer past the Great Filter.';
    this.recomputeRates(this.state);
    this.emit('stateChanged');
    return true;
  }

  public continueSandbox(): void {
    if (this.state.outcome !== 'win') return;
    this.state.screen = 'playing';
    this.state.outcome = 'none';
    this.state.paused = false;
    this.state.tickerText = 'Type I Civilization flourishing! Continue optimizing Earth and the Solar System.';
    this.emit('stateChanged');
  }

  public step(dtSeconds: number): void {
    if (this.state.screen !== 'playing' || this.state.paused || this.state.outcome !== 'none') {
      return;
    }

    const dt = dtSeconds * this.state.speed;
    this.state.elapsedSimSeconds += dt;
    this.state.year = 2026 + Math.floor(this.state.elapsedSimSeconds / 6);

    this.recomputeRates(this.state);

    const lv = this.state.policyLevels;
    const trustFactor = 0.65 + (this.state.trust / 100) * 0.55;

    // Resource accumulation
    this.state.energy = clamp(this.state.energy + this.state.energyRate * dt, 0, 999);
    this.state.innovation = clamp(this.state.innovation + this.state.innovationRate * dt, 0, 999);

    // Carbon drift: baseline fossil pressure offset by clean power & forests
    const cleanMitigation =
      (lv.solar_grid ?? 0) * 0.42 +
      (lv.thorium_reactor ?? 0) * 0.65 +
      (lv.fusion_tokamak ?? 0) * 0.9 +
      (lv.reforestation ?? 0) * 0.55 +
      (lv.ocean_reefs ?? 0) * 0.35 +
      (lv.asteroid_mining ?? 0) * 0.4;
    const carbonDrift = (1.35 - cleanMitigation) * dt;
    this.state.carbon = clamp(this.state.carbon + carbonDrift, 5, 100);

    // Biosphere drift: harmed by high carbon, healed by bio policies
    const heatStress = this.state.carbon > 52 ? (this.state.carbon - 52) * 0.045 : -0.15;
    const bioCare =
      (lv.reforestation ?? 0) * 0.45 +
      (lv.ocean_reefs ?? 0) * 0.5 +
      (lv.bio_surveillance ?? 0) * 0.45;
    this.state.bio = clamp(this.state.bio + (bioCare - heatStress - 0.35) * dt, 0, 100);

    // Public Trust drift: boosted by media literacy & healthy biosphere
    const trustBoost =
      (lv.media_literacy ?? 0) * 0.52 +
      (lv.open_science ?? 0) * 0.25 +
      (this.state.bio > 60 ? 0.18 : -0.25);
    this.state.trust = clamp(this.state.trust + (trustBoost - 0.35) * dt, 0, 100);

    // AI Alignment drift: faster innovation without audits puts pressure on AI safety
    const aiPressure = 0.38 + (lv.open_science ?? 0) * 0.18 + (lv.fusion_tokamak ?? 0) * 0.1;
    const aiCare = (lv.ai_safety_audit ?? 0) * 0.72 + (lv.media_literacy ?? 0) * 0.18;
    this.state.ai = clamp(this.state.ai + (aiCare - aiPressure) * dt, 0, 100);

    // Kardashev progression
    const stabilityBonus =
      this.state.bio >= 50 && this.state.trust >= 45 && this.state.ai >= 45 && this.state.carbon <= 65
        ? 1.15
        : 0.45;
    this.state.kardashev = clamp(
      this.state.kardashev + this.state.kardashevRate * trustFactor * stabilityBonus * dt,
      0.73,
      1.0
    );

    // Educational concept auto-triggers on meaningful gameplay thresholds
    if (this.state.carbon >= 64) {
      this.queueConceptIfNew('carbon_budget');
    }
    if (this.state.ai <= 44) {
      this.queueConceptIfNew('ai_alignment');
    }
    if (this.state.bio <= 35 || this.state.carbon >= 80 || this.state.trust <= 32) {
      this.queueConceptIfNew('great_filter');
    }

    this.checkSpaceUnlock();

    // Rolling checkpoints every 12 sim seconds
    this.checkpointTimer += dt;
    if (this.checkpointTimer >= 12) {
      this.checkpointTimer = 0;
      this.checkpoints.push(this.captureSnapshot());
      if (this.checkpoints.length > 6) this.checkpoints.shift();
    }

    // Periodic crisis events
    this.crisisCooldown -= dt;
    if (
      this.crisisCooldown <= 0 &&
      !this.state.activeCrisis &&
      this.state.pendingConceptQueue.length === 0 &&
      this.state.kardashev < 0.985
    ) {
      const available = CRISES.filter((c) => {
        if (c.pillar === 'space' && !this.state.spaceUnlocked) return false;
        return !this.state.resolvedCrises.includes(c.id);
      });
      if (available.length > 0) {
        this.triggerCrisisNow(available[0].id);
      } else {
        this.crisisCooldown = 45;
      }
    }

    this.checkOutcome();
    this.updateScore();
    this.emit('stateChanged');
  }

  private recomputeRates(s: SimState): void {
    const lv = s.policyLevels;
    const trustMult = 0.7 + (s.trust / 100) * 0.5;

    const powerLvls =
      (lv.solar_grid ?? 0) * 1.1 +
      (lv.thorium_reactor ?? 0) * 1.9 +
      (lv.fusion_tokamak ?? 0) * 3.1 +
      (lv.asteroid_mining ?? 0) * 1.6 +
      (lv.dyson_seed ?? 0) * 2.8;
    s.energyRate = Number(((2.0 + powerLvls) * trustMult).toFixed(1));

    const researchLvls =
      (lv.media_literacy ?? 0) * 0.45 +
      (lv.ai_safety_audit ?? 0) * 0.5 +
      (lv.open_science ?? 0) * 1.55 +
      (lv.bio_surveillance ?? 0) * 0.45 +
      (lv.asteroid_mining ?? 0) * 1.1;
    s.innovationRate = Number(((1.2 + researchLvls) * trustMult).toFixed(1));

    const cleanPoints =
      (lv.solar_grid ?? 0) * 10 +
      (lv.thorium_reactor ?? 0) * 14 +
      (lv.fusion_tokamak ?? 0) * 18 +
      (lv.dyson_seed ?? 0) * 14;
    s.cleanPowerShare = clamp(22 + cleanPoints, 22, 100);

    const kBase =
      0.00045 +
      (lv.solar_grid ?? 0) * 0.0004 +
      (lv.thorium_reactor ?? 0) * 0.00075 +
      (lv.fusion_tokamak ?? 0) * 0.0014 +
      (lv.open_science ?? 0) * 0.00045 +
      (lv.orbital_skyhook ?? 0) * 0.0018 +
      (lv.asteroid_mining ?? 0) * 0.0015 +
      (lv.dyson_seed ?? 0) * 0.0032;
    s.kardashevRate = kBase;
  }

  private checkSpaceUnlock(): void {
    if (this.state.spaceUnlocked) return;
    const totalTechLevels = Object.values(this.state.policyLevels).reduce((a, b) => a + b, 0);
    if ((this.state.cleanPowerShare >= 42 && this.state.innovation >= 26) || totalTechLevels >= 4) {
      this.state.spaceUnlocked = true;
      this.state.tickerText = 'DEEP-SPACE HORIZON UNLOCKED! Launch the Orbital Skyhook & Dyson Seed!';
      this.queueConceptIfNew('skyhook');
      this.emit('spaceUnlocked');
    }
  }

  private queueConceptIfNew(conceptId: string, showPopup = true): void {
    if (!CONCEPTS[conceptId]) return;
    if (this.state.unlockedConcepts.includes(conceptId)) return;
    this.state.unlockedConcepts.push(conceptId);
    if (showPopup && !this.state.tutorialActive) {
      this.state.pendingConceptQueue.push(conceptId);
      this.state.paused = true;
    }
    this.emit('conceptUnlocked', conceptId);
  }

  private checkOutcome(): void {
    if (this.state.outcome !== 'none') return;

    if (this.state.carbon >= 100) {
      this.triggerOutcome('filter_climate');
    } else if (this.state.bio <= 0) {
      this.triggerOutcome('filter_bio');
    } else if (this.state.ai <= 0 || this.state.trust <= 0) {
      this.triggerOutcome('filter_ai');
    } else if (
      this.state.kardashev >= 1.0 &&
      this.state.bio >= 45 &&
      this.state.trust >= 40 &&
      this.state.ai >= 40 &&
      this.state.carbon <= 70
    ) {
      this.triggerOutcome('win');
    }
  }

  private triggerOutcome(outcome: OutcomeType): void {
    this.state.outcome = outcome;
    this.state.screen = 'gameover';
    this.state.paused = true;
    this.state.activeCrisis = null;
    if (outcome !== 'win' && !this.state.unlockedConcepts.includes('great_filter')) {
      this.state.unlockedConcepts.push('great_filter');
    }
    this.emit('outcomeReached', outcome);
  }

  private updateScore(): void {
    const kProgress = Math.round((this.state.kardashev - 0.73) * 10000);
    const healthBonus = Math.round(
      (this.state.bio + this.state.trust + this.state.ai + (100 - this.state.carbon)) * 2
    );
    this.state.score = Math.max(0, kProgress + healthBonus + this.state.crisesHandled * 150);
  }

  private captureSnapshot(): SimSnapshot {
    return {
      year: this.state.year,
      elapsedSimSeconds: this.state.elapsedSimSeconds,
      kardashev: this.state.kardashev,
      energy: this.state.energy,
      innovation: this.state.innovation,
      carbon: this.state.carbon,
      bio: this.state.bio,
      trust: this.state.trust,
      ai: this.state.ai,
      spaceUnlocked: this.state.spaceUnlocked,
      policyLevels: { ...this.state.policyLevels },
      resolvedCrises: [...this.state.resolvedCrises],
    };
  }
}
