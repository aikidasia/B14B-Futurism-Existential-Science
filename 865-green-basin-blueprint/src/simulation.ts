import { CRISIS_TEMPLATES, SCENARIOS } from './data';
import {
  ActiveCrisis,
  AuditReport,
  ConceptId,
  DredgerUnit,
  EngineeringParams,
  GameScreen,
  MetricsState,
  SaltPatch,
  ScenarioConfig,
  ScenarioId,
} from './types';

export interface SimCallbacks {
  onConceptTriggered: (conceptId: ConceptId) => void;
  onCrisisSpawned: (crisis: ActiveCrisis) => void;
  onCrisisExpired: (crisis: ActiveCrisis) => void;
  onDredgerScrub: (dredger: DredgerUnit, patch: SaltPatch) => void;
  onSaltCleared: (patch: SaltPatch) => void;
  onAuditComplete: (report: AuditReport) => void;
  onStatusToast: (headline: string, detail: string) => void;
}

const AUDIT_DURATION_YEARS = 10;
const YEARS_PER_SECOND = 1 / 6.5; // ~65 seconds for a full 10-year audit at 1x

export class BlueprintSimulation {
  public screen: GameScreen = 'title';
  public scenario: ScenarioConfig = SCENARIOS.qattara;
  public params: EngineeringParams = { ...SCENARIOS.qattara.initialParams };
  public metrics: MetricsState = {
    energyMW: 0,
    hydroMW: 0,
    solarMW: 0,
    ecoHealth: 88,
    saltControl: 94,
    costPerMWh: 54,
    basinFill: 0.28,
    evaporationRate: 0.35,
    totalGWh: 0,
  };

  public auditYear = 0;
  public paused = false;
  public speed = 1;
  public elapsedSec = 0;

  public saltPatches: SaltPatch[] = [];
  public dredgers: DredgerUnit[] = [];
  public activeCrises: ActiveCrisis[] = [];

  private nextPatchId = 1;
  private nextCrisisUid = 1;
  private saltSpawnTimer = 2.4;
  private crisisSpawnTimer = 11.0;
  private crisisDeckIndex = 0;

  // Permanent/temporary offsets from crisis choices
  private ecoBonus = 0;
  private costBonus = 0;
  private energyBonus = 0;
  private saltBonus = 0;

  // Running cumulative sums for final feasibility audit report
  private sampleCount = 0;
  private sumEnergy = 0;
  private sumEco = 0;
  private sumSalt = 0;
  private sumCost = 0;
  public crisesResolved = 0;
  public saltPatchesCleared = 0;

  // Educational auto-explanations shown this session
  private explainedConcepts = new Set<ConceptId>();
  private callbacks: SimCallbacks;

  constructor(callbacks: SimCallbacks) {
    this.callbacks = callbacks;
    this.setupPreviewState();
  }

  private setupPreviewState(): void {
    this.scenario = SCENARIOS.qattara;
    this.params = { ...this.scenario.initialParams };
    this.saltPatches = [
      { id: this.nextPatchId++, nx: -0.22, ny: 0.12, radius: 0.085, thickness: 0.55, targetedById: null },
      { id: this.nextPatchId++, nx: 0.28, ny: -0.15, radius: 0.095, thickness: 0.62, targetedById: null },
    ];
    this.syncDredgerFleet();
  }

  public startScenario(id: ScenarioId): void {
    this.scenario = SCENARIOS[id];
    this.params = { ...this.scenario.initialParams };
    this.screen = 'playing';
    this.auditYear = 0;
    this.paused = false;
    this.speed = 1;
    this.elapsedSec = 0;

    this.ecoBonus = 0;
    this.costBonus = 0;
    this.energyBonus = 0;
    this.saltBonus = 0;

    this.sampleCount = 0;
    this.sumEnergy = 0;
    this.sumEco = 0;
    this.sumSalt = 0;
    this.sumCost = 0;
    this.crisesResolved = 0;
    this.saltPatchesCleared = 0;

    this.saltPatches = [];
    this.dredgers = [];
    this.activeCrises = [];
    this.saltSpawnTimer = 2.8;
    this.crisisSpawnTimer = 11.5;
    this.crisisDeckIndex = id === 'qattara' ? 0 : 1;

    this.metrics = {
      energyMW: 1950,
      hydroMW: 1200,
      solarMW: 750,
      ecoHealth: 86,
      saltControl: 92,
      costPerMWh: 56,
      basinFill: 0.34,
      evaporationRate: 0.42,
      totalGWh: 0,
    };

    // Seed two starter salt patches so the player sees dredgers working right away
    this.spawnSaltPatch(-0.18, 0.14, 0.075, 0.48);
    this.spawnSaltPatch(0.24, -0.1, 0.08, 0.52);
    this.syncDredgerFleet();
    this.recomputeMetrics(0.016);
  }

  public setParam<K extends keyof EngineeringParams>(key: K, value: EngineeringParams[K]): void {
    this.params[key] = value;
    if (key === 'dredgerCount') {
      this.syncDredgerFleet();
      this.maybeTriggerConcept('dredger');
    } else if (key === 'solarGrid') {
      this.maybeTriggerConcept('hvdc_solar');
    } else if (key === 'ecoBuffer') {
      this.maybeTriggerConcept('eco_disruption');
    } else if (key === 'intakeFlow') {
      this.maybeTriggerConcept('hydro_evaporation');
    }
  }

  public maybeTriggerConcept(id: ConceptId): void {
    if (this.screen !== 'playing') return;
    if (this.explainedConcepts.has(id)) return;
    this.explainedConcepts.add(id);
    this.callbacks.onConceptTriggered(id);
  }

  public syncDredgerFleet(): void {
    const desired = Math.max(1, Math.min(4, Math.round(this.params.dredgerCount)));
    while (this.dredgers.length < desired) {
      const idx = this.dredgers.length;
      const angle = (idx / 4) * Math.PI * 2 + 0.4;
      this.dredgers.push({
        id: idx + 1,
        nx: Math.cos(angle) * 0.35,
        ny: Math.sin(angle) * 0.25,
        angle: 0,
        targetPatchId: null,
        manualTargetId: null,
        scrubbing: false,
        scrubTimer: 0,
      });
    }
    while (this.dredgers.length > desired) {
      const removed = this.dredgers.pop();
      if (removed) {
        for (const p of this.saltPatches) {
          if (p.targetedById === removed.id) p.targetedById = null;
        }
      }
    }
  }

  public dispatchDredgerToPatch(patchId: number): boolean {
    const patch = this.saltPatches.find((p) => p.id === patchId);
    if (!patch || this.dredgers.length === 0) return false;

    // Pick closest available dredger (or closest overall)
    let best: DredgerUnit | null = null;
    let bestDist = Infinity;
    for (const d of this.dredgers) {
      const dist = Math.hypot(d.nx - patch.nx, d.ny - patch.ny) + (d.manualTargetId ? 0.35 : 0);
      if (dist < bestDist) {
        bestDist = dist;
        best = d;
      }
    }
    if (!best) return false;

    best.manualTargetId = patch.id;
    best.targetPatchId = patch.id;
    patch.targetedById = best.id;
    this.maybeTriggerConcept('dredger');
    this.callbacks.onStatusToast(
      `DREDGER #${best.id} DISPATCHED`,
      'Mechanical rotary scrubbers moving to clear salt crust.'
    );
    return true;
  }

  public spawnSaltPatch(nx?: number, ny?: number, radius?: number, thickness?: number): SaltPatch {
    let px = nx;
    let py = ny;
    if (px === undefined || py === undefined) {
      // Deterministic-ish organic placement inside ellipse
      const a = ((this.nextPatchId * 2.39996) % (Math.PI * 2));
      const r = 0.22 + ((this.nextPatchId * 0.37) % 0.56);
      px = Math.cos(a) * r;
      py = Math.sin(a) * r * 0.72;
    }
    const patch: SaltPatch = {
      id: this.nextPatchId++,
      nx: Math.max(-0.78, Math.min(0.78, px)),
      ny: Math.max(-0.56, Math.min(0.56, py)),
      radius: radius ?? 0.068,
      thickness: thickness ?? 0.42,
      targetedById: null,
    };
    this.saltPatches.push(patch);
    return patch;
  }

  public triggerNextCrisis(): ActiveCrisis | null {
    if (this.activeCrises.length >= 2) return null;
    const tpl = CRISIS_TEMPLATES[this.crisisDeckIndex % CRISIS_TEMPLATES.length];
    this.crisisDeckIndex++;
    const crisis: ActiveCrisis = {
      uid: this.nextCrisisUid++,
      template: tpl,
      timeRemaining: 18,
      maxTime: 18,
      x: tpl.zonePos.x,
      y: tpl.zonePos.y,
    };
    this.activeCrises.push(crisis);
    this.callbacks.onCrisisSpawned(crisis);
    this.callbacks.onStatusToast(
      `ALERT: ${tpl.zoneLabel}`,
      `${tpl.title} — Click the flashing red beacon!`
    );
    return crisis;
  }

  public resolveCrisis(uid: number, choiceIndex: number): boolean {
    const idx = this.activeCrises.findIndex((c) => c.uid === uid);
    if (idx === -1) return false;
    const crisis = this.activeCrises[idx];
    const choice = crisis.template.choices[choiceIndex] ?? crisis.template.choices[0];

    if (choice.ecoDelta) this.ecoBonus += choice.ecoDelta;
    if (choice.costDelta) this.costBonus += choice.costDelta;
    if (choice.energyDelta) this.energyBonus += choice.energyDelta;
    if (choice.saltDelta) {
      this.saltBonus += choice.saltDelta;
      if (choice.saltDelta > 0 && this.saltPatches.length > 0) {
        // Emergency flush reduces thickest salt patch
        const sorted = [...this.saltPatches].sort((a, b) => b.thickness - a.thickness);
        sorted[0].thickness = Math.max(0.05, sorted[0].thickness - 0.45);
      }
    }
    if (choice.intakeAdjust) {
      this.params.intakeFlow = Math.max(10, Math.min(100, this.params.intakeFlow + choice.intakeAdjust));
    }
    if (choice.ecoBufferAdjust) {
      this.params.ecoBuffer = Math.max(0, Math.min(100, this.params.ecoBuffer + choice.ecoBufferAdjust));
    }

    this.activeCrises.splice(idx, 1);
    this.crisesResolved++;
    this.callbacks.onStatusToast('CRISIS MITIGATED', `${choice.label} (${choice.impactText})`);
    return true;
  }

  public step(rawDt: number): void {
    const dt = Math.min(rawDt, 0.1);
    this.elapsedSec += dt;

    if (this.screen === 'title') {
      // Gentle living preview animation on title screen
      this.updateDredgers(dt * 0.6, false);
      return;
    }

    if (this.screen !== 'playing' || this.paused) return;

    const simDt = dt * this.speed;

    // Advance audit timeline
    this.auditYear = Math.min(AUDIT_DURATION_YEARS, this.auditYear + simDt * YEARS_PER_SECOND);

    // First-time educational popups spaced naturally
    if (this.auditYear >= 0.45) this.maybeTriggerConcept('hydro_evaporation');
    if (this.auditYear >= 2.2 && this.saltPatches.length >= 3) this.maybeTriggerConcept('salt_crust');
    if (this.auditYear >= 4.2) this.maybeTriggerConcept('cost_mwh');

    // Decay temporary crisis bonuses slowly so player choices stay meaningful but dynamic
    this.energyBonus *= Math.pow(0.95, simDt);
    this.saltBonus *= Math.pow(0.94, simDt);

    // Update salt spawning & growth
    this.updateSaltCrusts(simDt);

    // Update desalination dredgers
    this.updateDredgers(simDt, true);

    // Update crisis timers
    this.updateCrises(simDt);

    // Compute live 4 engineering metrics
    this.recomputeMetrics(simDt);

    // Accumulate audit samples
    this.sampleCount++;
    this.sumEnergy += this.metrics.energyMW;
    this.sumEco += this.metrics.ecoHealth;
    this.sumSalt += this.metrics.saltControl;
    this.sumCost += this.metrics.costPerMWh;

    if (this.auditYear >= AUDIT_DURATION_YEARS) {
      this.finishAudit();
    }
  }

  private updateSaltCrusts(dt: number): void {
    const flowNorm = this.params.intakeFlow / 100;
    const evapFactor = (0.4 + flowNorm * 0.95) * this.scenario.evapSaltRate;

    // Existing salt crusts slowly thicken and widen
    for (const p of this.saltPatches) {
      p.thickness = Math.min(1.0, p.thickness + dt * 0.024 * evapFactor);
      p.radius = Math.min(0.18, p.radius + dt * 0.0028 * evapFactor);
    }

    // Spawn new crusts periodically
    this.saltSpawnTimer -= dt * evapFactor;
    if (this.saltSpawnTimer <= 0 && this.saltPatches.length < 9) {
      this.spawnSaltPatch();
      this.saltSpawnTimer = Math.max(2.6, 5.4 - flowNorm * 2.1);
    }
  }

  private updateDredgers(dt: number, allowAudio: boolean): void {
    for (const d of this.dredgers) {
      // Resolve target patch
      let target: SaltPatch | undefined;
      if (d.manualTargetId !== null) {
        target = this.saltPatches.find((p) => p.id === d.manualTargetId);
        if (!target) d.manualTargetId = null;
      }
      if (!target && d.targetPatchId !== null) {
        target = this.saltPatches.find((p) => p.id === d.targetPatchId);
        if (!target) d.targetPatchId = null;
      }
      if (!target && this.saltPatches.length > 0) {
        // Auto-pick nearest untargeted patch (or thickest patch)
        let best: SaltPatch | null = null;
        let bestScore = Infinity;
        for (const p of this.saltPatches) {
          const dist = Math.hypot(p.nx - d.nx, p.ny - d.ny);
          const takenPenalty = p.targetedById && p.targetedById !== d.id ? 0.65 : 0;
          const score = dist + takenPenalty - p.thickness * 0.25;
          if (score < bestScore) {
            bestScore = score;
            best = p;
          }
        }
        if (best) {
          target = best;
          d.targetPatchId = best.id;
          best.targetedById = d.id;
        }
      }

      if (target) {
        const dx = target.nx - d.nx;
        const dy = target.ny - d.ny;
        const dist = Math.hypot(dx, dy);
        const desiredAngle = Math.atan2(dy, dx);

        // Smooth heading turn
        let diff = desiredAngle - d.angle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        d.angle += diff * Math.min(1, dt * 6.5);

        const speed = 0.28;
        if (dist > 0.065) {
          d.scrubbing = false;
          d.nx += (dx / dist) * speed * dt;
          d.ny += (dy / dist) * speed * dt;
        } else {
          // Actively scrubbing salt crust!
          d.scrubbing = true;
          d.scrubTimer += dt;
          const scrubRate = 0.29;
          target.thickness -= dt * scrubRate;
          target.radius = Math.max(0.03, target.radius - dt * 0.022);

          if (allowAudio && d.scrubTimer >= 0.36) {
            d.scrubTimer = 0;
            this.callbacks.onDredgerScrub(d, target);
          }

          if (target.thickness <= 0.04) {
            const idx = this.saltPatches.findIndex((p) => p.id === target!.id);
            if (idx !== -1) {
              const cleared = this.saltPatches[idx];
              this.saltPatches.splice(idx, 1);
              this.saltPatchesCleared++;
              if (allowAudio) this.callbacks.onSaltCleared(cleared);
            }
            d.targetPatchId = null;
            d.manualTargetId = null;
            d.scrubbing = false;
          }
        }
      } else {
        // Gentle patrol orbit when basin is clean
        d.scrubbing = false;
        const orbitAngle = this.elapsedSec * 0.35 + d.id * 1.57;
        const tx = Math.cos(orbitAngle) * 0.36;
        const ty = Math.sin(orbitAngle) * 0.24;
        const dx = tx - d.nx;
        const dy = ty - d.ny;
        const dist = Math.hypot(dx, dy);
        if (dist > 0.02) {
          d.angle = Math.atan2(dy, dx);
          d.nx += (dx / dist) * 0.12 * dt;
          d.ny += (dy / dist) * 0.12 * dt;
        }
      }
    }
  }

  private updateCrises(dt: number): void {
    // Decrement active crisis countdowns
    for (let i = this.activeCrises.length - 1; i >= 0; i--) {
      const c = this.activeCrises[i];
      c.timeRemaining -= dt;
      if (c.timeRemaining <= 0) {
        // Unresolved crisis hurts eco & cost
        this.ecoBonus -= 9;
        this.costBonus += 5;
        this.activeCrises.splice(i, 1);
        this.callbacks.onCrisisExpired(c);
        this.callbacks.onStatusToast(
          'UNRESOLVED CRISIS PENALTY',
          `${c.template.title} escalated! Eco -9%, Cost +$5/MWh.`
        );
      }
    }

    // Spawn new crises based on eco buffer & audit progression
    const ecoShield = 1 - (this.params.ecoBuffer / 100) * 0.35;
    this.crisisSpawnTimer -= dt * (0.85 + (1 - this.metrics.ecoHealth / 100) * 0.5) * ecoShield;
    if (this.crisisSpawnTimer <= 0 && this.auditYear < 9.1) {
      this.triggerNextCrisis();
      this.crisisSpawnTimer = 14.5 + (this.params.ecoBuffer / 100) * 5.0;
    }
  }

  private recomputeMetrics(dt: number): void {
    const flow = this.params.intakeFlow / 100;
    const solar = this.params.solarGrid / 100;
    const dredgers = this.params.dredgerCount;
    const ecoBuf = this.params.ecoBuffer / 100;

    // 1. Basin Fill & Evaporation
    const targetFill = Math.max(0.18, Math.min(0.95, 0.24 + flow * 0.68));
    this.metrics.basinFill += (targetFill - this.metrics.basinFill) * Math.min(1, dt * 0.7);
    this.metrics.evaporationRate = 0.25 + this.metrics.basinFill * 0.75;

    // 2. Salt Control (100 = pristine, penalized by total salt crust volume)
    let saltLoad = 0;
    for (const p of this.saltPatches) {
      saltLoad += p.thickness * (p.radius / 0.08) * 9.5;
    }
    const targetSaltControl = Math.max(
      5,
      Math.min(100, 100 - saltLoad + this.saltBonus)
    );
    this.metrics.saltControl += (targetSaltControl - this.metrics.saltControl) * Math.min(1, dt * 2.5);

    // 3. Energy Output (MW): Hydro-Evaporation + HVDC Solar, penalized if salt clogs basin
    const saltEfficiency = 0.62 + 0.38 * (this.metrics.saltControl / 100);
    const hydroMW = this.scenario.hydroPotentialMW * (0.2 + flow * 0.85) * saltEfficiency;
    const solarMW = this.scenario.solarPotentialMW * solar;
    const targetEnergy = Math.max(300, hydroMW + solarMW + this.energyBonus);

    this.metrics.hydroMW += (hydroMW - this.metrics.hydroMW) * Math.min(1, dt * 3.0);
    this.metrics.solarMW += (solarMW - this.metrics.solarMW) * Math.min(1, dt * 3.0);
    this.metrics.energyMW += (targetEnergy - this.metrics.energyMW) * Math.min(1, dt * 3.0);
    this.metrics.totalGWh += (this.metrics.energyMW * dt * YEARS_PER_SECOND * 8.76);

    // 4. Ecological Health (0..100)
    const flowStress = Math.max(0, (flow - 0.35) * 46) * this.scenario.ecoSensitivity;
    const saltStress = Math.max(0, (72 - this.metrics.saltControl) * 0.42);
    const solarFootprint = solar * 10 * this.scenario.ecoSensitivity;
    const bufferMitigation = ecoBuf * 42;
    const crisisDrag = this.activeCrises.length * 6;
    const targetEco = Math.max(
      5,
      Math.min(100, 74 - flowStress - saltStress - solarFootprint + bufferMitigation + this.ecoBonus - crisisDrag)
    );
    this.metrics.ecoHealth += (targetEco - this.metrics.ecoHealth) * Math.min(1, dt * 1.8);

    // 5. Cost-per-MWh ($/MWh): Fixed CapEx + OpEx divided by MW output
    const baseAnnualizedCost = 52000 * this.scenario.baseCapExFactor;
    const canalCost = flow * 24000;
    const solarCapEx = solar * 68000 * this.scenario.baseCapExFactor;
    const dredgerOpEx = dredgers * 12500;
    const ecoOpEx = ecoBuf * 21000;
    const totalCostUnits = baseAnnualizedCost + canalCost + solarCapEx + dredgerOpEx + ecoOpEx;
    const rawCostPerMWh = totalCostUnits / Math.max(600, this.metrics.energyMW);
    const targetCost = Math.max(24, Math.min(145, rawCostPerMWh + this.costBonus));
    this.metrics.costPerMWh += (targetCost - this.metrics.costPerMWh) * Math.min(1, dt * 2.2);
  }

  private finishAudit(): void {
    this.screen = 'gameover';
    this.paused = true;
    const n = Math.max(1, this.sampleCount);
    const avgEnergyMW = Math.round(this.sumEnergy / n);
    const avgEcoHealth = Math.round(this.sumEco / n);
    const avgSaltControl = Math.round(this.sumSalt / n);
    const avgCostPerMWh = Math.round(this.sumCost / n);

    const t = this.scenario.targets;
    const passedEnergy = avgEnergyMW >= t.minEnergyMW;
    const passedEco = avgEcoHealth >= t.minEcoHealth;
    const passedSalt = avgSaltControl >= t.minSaltControl;
    const passedCost = avgCostPerMWh <= t.maxCostPerMWh;

    // Score out of 100 (25 pts per metric)
    const sEnergy = Math.min(25, Math.max(0, (avgEnergyMW / t.minEnergyMW) * 23));
    const sEco = Math.min(25, Math.max(0, (avgEcoHealth / t.minEcoHealth) * 23));
    const sSalt = Math.min(25, Math.max(0, (avgSaltControl / t.minSaltControl) * 23));
    const sCost = Math.min(25, Math.max(0, (t.maxCostPerMWh / Math.max(20, avgCostPerMWh)) * 23));
    const passBonus = (passedEnergy ? 2 : 0) + (passedEco ? 2 : 0) + (passedSalt ? 2 : 0) + (passedCost ? 2 : 0);
    const score = Math.min(100, Math.round(sEnergy + sEco + sSalt + sCost + passBonus));

    const passCount = [passedEnergy, passedEco, passedSalt, passedCost].filter(Boolean).length;

    let verdict: AuditReport['verdict'];
    let verdictClass: AuditReport['verdictClass'];
    let summary: string;

    if (passCount === 4 && score >= 82) {
      verdict = 'VIABLE CIVIL TRIUMPH';
      verdictClass = 'verdict-triumph';
      summary = `Outstanding engineering audit! Your ${this.scenario.name} blueprint hit all 4 feasibility benchmarks, delivering abundant clean power while protecting desert ecology and keeping salt and costs under control.`;
    } else if (passCount >= 3 || score >= 68) {
      verdict = 'CONDITIONAL APPROVAL';
      verdictClass = 'verdict-conditional';
      summary = `Promising blueprint with room to optimize. You cleared ${passCount} of 4 targets—re-balance your sliders and active dredger dispatch to turn this into a full Civil Triumph.`;
    } else {
      verdict = 'WHITE ELEPHANT';
      verdictClass = 'verdict-elephant';
      summary = `Feasibility audit failed (${passCount}/4 targets met). High costs, salt buildup, or ecological harm make this blueprint a "White Elephant"—a flashy megaproject that drains resources instead of helping communities.`;
    }

    const report: AuditReport = {
      scenarioId: this.scenario.id,
      scenarioName: this.scenario.name,
      score,
      verdict,
      verdictClass,
      summary,
      takeaway: this.scenario.realWorldNote,
      avgEnergyMW,
      avgEcoHealth,
      avgSaltControl,
      avgCostPerMWh,
      passedEnergy,
      passedEco,
      passedSalt,
      passedCost,
      crisesResolved: this.crisesResolved,
      saltPatchesCleared: this.saltPatchesCleared,
    };

    this.callbacks.onAuditComplete(report);
  }
}
