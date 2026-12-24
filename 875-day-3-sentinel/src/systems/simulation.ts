import EventEmitter from 'eventemitter3';
import {
  ConceptKey,
  FloatingCallout,
  HubState,
  ScreenMode,
  SimulationSnapshot,
  StrainState,
  TraitId,
} from '../types';
import { GAME_COSTS, HUB_CONFIGS } from '../data/worldData';

export interface SimEvents {
  state: (snap: SimulationSnapshot) => void;
  concept: (key: ConceptKey) => void;
  toast: (payload: { text: string; tone: 'amber' | 'crimson' | 'emerald' }) => void;
  callout: (callout: FloatingCallout) => void;
  sfx: (key: 'click' | 'sensor' | 'diag' | 'vaccine' | 'alert' | 'outage' | 'power_ok' | 'mutation' | 'win' | 'lose') => void;
}

const MAX_DAYS = 90;
/** Real-time seconds per simulated day at 1x speed */
const SECONDS_PER_DAY = 2.0;

export class BiosurveillanceSim extends EventEmitter<SimEvents> {
  private screen: ScreenMode = 'title';
  private victory = false;
  private dayFloat = 1;
  private speed: 0 | 1 | 2 = 1;
  private pausedByModal = false;

  private globalSpread = 0;
  private peakSpread = 0;
  private budget = 140;
  private researchPoints = 20;
  private score = 0;

  private selectedHubId: string | null = null;
  private hubs: HubState[] = [];
  private strains: StrainState[] = [];
  private activeFormula: TraitId[] = ['spike_a', 'capsid_b'];

  private tutorialStep = 1; // 1, 2, 3, or 0 when done
  private seenConcepts = new Set<ConceptKey>();

  private day3Intercepts = 0;
  private lateAlerts = 0;
  private outagesResolved = 0;
  private mutationsAdapted = 0;

  private nextSpilloverDay = 12;
  private nextOutageDay = 15;
  private nextMutationDay = 26;
  private lastIncomeDay = 1;
  private emitAccum = 0;
  private rngState = 1337;

  constructor() {
    super();
    this.resetWorld('title');
  }

  private rand(): number {
    // Deterministic LCG for reproducible playtesting
    this.rngState = (this.rngState * 1664525 + 1013904223) >>> 0;
    return this.rngState / 0xffffffff;
  }

  public resetWorld(targetScreen: ScreenMode): void {
    this.screen = targetScreen;
    this.victory = false;
    this.dayFloat = 1;
    this.speed = 1;
    this.pausedByModal = false;
    this.globalSpread = 0;
    this.peakSpread = 0;
    this.budget = 140;
    this.researchPoints = 20;
    this.score = 0;
    this.selectedHubId = null;
    this.day3Intercepts = 0;
    this.lateAlerts = 0;
    this.outagesResolved = 0;
    this.mutationsAdapted = 0;
    this.nextSpilloverDay = 13;
    this.nextOutageDay = 16;
    this.nextMutationDay = 26;
    this.lastIncomeDay = 1;
    this.rngState = 424242;

    this.hubs = HUB_CONFIGS.map((cfg) => ({
      id: cfg.id,
      name: cfg.name,
      region: cfg.region,
      nx: cfg.nx,
      ny: cfg.ny,
      neighbors: [...cfg.neighbors],
      hasSensor: cfg.id === 'lon' || cfg.id === 'nyc',
      outageDays: 0,
      reroutingPower: false,
      infected: false,
      infectionAgeDays: 0,
      detected: false,
      detectedEarly: false,
      diagnosed: false,
      strainId: null,
      severity: 0,
      immunity: 0,
      vaccinated: false,
    }));

    this.strains = [
      {
        id: 'alpha',
        name: 'Aero-1 (Novel Respiratory)',
        traits: ['spike_a', 'capsid_b'],
        mutatedCount: 0,
        discovered: false,
      },
    ];
    this.activeFormula = ['spike_a', 'capsid_b'];
    this.tutorialStep = 1;
    this.seenConcepts.clear();
    this.emitState();
  }

  public startGame(): void {
    this.resetWorld('playing');
    this.selectedHubId = 'sin';
    this.emit('sfx', 'click');
    this.emitState();
  }

  public skipTutorial(): void {
    if (this.tutorialStep === 0) return;
    this.tutorialStep = 0;
    this.emit('sfx', 'click');
    this.emit('toast', {
      text: 'Tutorial skipped. Deploy wastewater sensors at major transit hubs to intercept outbreaks at Day 3!',
      tone: 'emerald',
    });
    // Ensure Singapore has a sensor or clean state if skipped mid-tutorial
    const sin = this.getHub('sin');
    if (sin && sin.infected && !sin.vaccinated) {
      sin.infected = false;
      sin.detected = false;
      sin.severity = 0;
      sin.strainId = null;
    }
    this.emitState();
  }

  public setSpeed(speed: 0 | 1 | 2): void {
    this.speed = speed;
    this.emit('sfx', 'click');
    this.emitState();
  }

  public setModalPaused(paused: boolean): void {
    this.pausedByModal = paused;
    this.emitState();
  }

  public selectHub(hubId: string | null): void {
    this.selectedHubId = hubId;
    if (hubId) {
      this.emit('sfx', 'click');
    }
    this.emitState();
  }

  private getHub(id: string): HubState | undefined {
    return this.hubs.find((h) => h.id === id);
  }

  private triggerConceptOnce(key: ConceptKey): void {
    if (this.seenConcepts.has(key)) return;
    this.seenConcepts.add(key);
    this.pausedByModal = true;
    this.emit('concept', key);
    this.emitState();
  }

  public getFormulaMatchRatio(strain: StrainState | undefined): number {
    if (!strain || strain.traits.length === 0) return 1;
    let matches = 0;
    for (const t of strain.traits) {
      if (this.activeFormula.includes(t)) matches++;
    }
    return matches / strain.traits.length;
  }

  public hasFormulaMismatch(): boolean {
    for (const strain of this.strains) {
      if (strain.discovered && this.getFormulaMatchRatio(strain) < 1) {
        return true;
      }
    }
    return false;
  }

  public toggleFormulaTrait(trait: TraitId): void {
    const idx = this.activeFormula.indexOf(trait);
    if (idx >= 0) {
      if (this.activeFormula.length > 1) {
        this.activeFormula.splice(idx, 1);
      }
    } else {
      if (this.activeFormula.length >= 3) {
        this.activeFormula.shift();
      }
      this.activeFormula.push(trait);
    }
    this.emit('sfx', 'click');

    // Check if this resolved a mutation mismatch
    if (!this.hasFormulaMismatch() && this.strains.some((s) => s.mutatedCount > 0)) {
      this.mutationsAdapted = Math.max(
        this.mutationsAdapted,
        this.strains.reduce((acc, s) => acc + s.mutatedCount, 0)
      );
      this.score += 75;
    }
    this.emitState();
  }

  public deploySensor(hubId: string): boolean {
    const hub = this.getHub(hubId);
    if (!hub || hub.hasSensor || this.budget < GAME_COSTS.sensor) return false;

    this.budget -= GAME_COSTS.sensor;
    hub.hasSensor = true;
    this.score += 30;
    this.emit('sfx', 'sensor');
    this.emit('callout', { hubId, text: 'SENSOR ONLINE', color: '#38d9f5' });

    // If hub was silently infected, detect immediately!
    if (hub.infected && !hub.detected && hub.outageDays <= 0) {
      hub.detected = true;
      hub.detectedEarly = hub.infectionAgeDays <= 6;
      if (hub.detectedEarly) this.day3Intercepts++;
      this.emit('sfx', 'alert');
      this.emit('callout', { hubId, text: 'DAY 3 DETECTED!', color: '#ffb84d' });
    }

    if (this.tutorialStep === 1 && hubId === 'sin') {
      this.tutorialStep = 2;
      // Trigger a controlled Day 3 spillover at Singapore for tutorial step 2
      this.seedOutbreak('sin', 'alpha', true);
      this.triggerConceptOnce('wastewater');
    } else {
      this.triggerConceptOnce('wastewater');
    }

    this.emitState();
    return true;
  }

  public runDiagnostics(hubId: string): boolean {
    const hub = this.getHub(hubId);
    if (!hub || !hub.infected || !hub.detected || hub.diagnosed) return false;
    if (this.budget < GAME_COSTS.diagnostics) return false;

    this.budget -= GAME_COSTS.diagnostics;
    hub.diagnosed = true;
    this.researchPoints += 25;
    this.score += 60;

    const strain = this.strains.find((s) => s.id === hub.strainId);
    if (strain) strain.discovered = true;

    this.emit('sfx', 'diag');
    this.emit('callout', { hubId, text: 'STRAIN ID +25 RP', color: '#ffb84d' });
    this.triggerConceptOnce('diagnostics');

    if (this.tutorialStep === 2 && hubId === 'sin') {
      this.tutorialStep = 3;
    }

    this.emitState();
    return true;
  }

  public deployVaccine(hubId: string): boolean {
    const hub = this.getHub(hubId);
    if (!hub || this.budget < GAME_COSTS.vaccine) return false;
    // Allow deploying vaccine on any diagnosed hub, or preventatively once any strain is discovered
    const anyDiscovered = this.strains.some((s) => s.discovered);
    if (hub.infected && !hub.diagnosed) return false;
    if (!hub.infected && !anyDiscovered) return false;

    this.budget -= GAME_COSTS.vaccine;
    hub.vaccinated = true;

    const strain = this.strains.find((s) => s.id === hub.strainId) ?? this.strains[0];
    const matchRatio = this.getFormulaMatchRatio(strain);
    const immediateBoost = matchRatio >= 1 ? 55 : 25;
    hub.immunity = Math.min(100, hub.immunity + immediateBoost);
    this.score += 80;

    this.emit('sfx', 'vaccine');
    this.emit('callout', {
      hubId,
      text: matchRatio >= 1 ? 'VACCINE 100% MATCH' : 'PARTIAL MATCH — UPDATE LAB',
      color: matchRatio >= 1 ? '#34e0a1' : '#ffb84d',
    });

    if (this.tutorialStep === 3 && hubId === 'sin') {
      this.tutorialStep = 0;
      this.triggerConceptOnce('modular_vaccine');
      this.emit('toast', {
        text: 'Tutorial Complete! Expand your sensor grid, watch for power outages, and adapt to mutations.',
        tone: 'emerald',
      });
    } else {
      this.triggerConceptOnce('modular_vaccine');
    }

    this.emitState();
    return true;
  }

  public boostRegionalImmunity(hubId?: string): boolean {
    if (this.researchPoints < GAME_COSTS.immunityBoostRP) return false;

    const targets = hubId
      ? this.hubs.filter((h) => h.id === hubId && (h.vaccinated || h.hasSensor))
      : this.hubs.filter((h) => h.vaccinated || h.immunity > 0);

    if (targets.length === 0) return false;

    this.researchPoints -= GAME_COSTS.immunityBoostRP;
    this.score += 90;

    for (const h of targets) {
      h.vaccinated = true;
      h.immunity = Math.min(100, h.immunity + 45);
      if (h.infected) {
        h.severity = Math.max(0, h.severity - 22);
      }
      this.emit('callout', { hubId: h.id, text: 'IMMUNITY +45%', color: '#34e0a1' });
    }

    this.emit('sfx', 'vaccine', );
    this.emit('toast', {
      text: `Spent ${GAME_COSTS.immunityBoostRP} RP to instantly upgrade regional immunity!`,
      tone: 'emerald',
    });
    this.emitState();
    return true;
  }

  public reroutePower(hubId: string): boolean {
    const hub = this.getHub(hubId);
    if (!hub || hub.outageDays <= 0 || hub.reroutingPower) return false;

    hub.reroutingPower = true;
    // Fast emergency generator spin-up: bring sensor online in 1.2 days (or instantly if close)
    hub.outageDays = Math.min(hub.outageDays, 1.2);
    this.outagesResolved++;
    this.score += 70;
    this.emit('sfx', 'power_ok');
    this.emit('callout', { hubId, text: 'RESERVE POWER REROUTED', color: '#ffb84d' });
    this.emit('toast', {
      text: `Emergency generators engaged at ${hub.name}! Wastewater sensor restoring rapidly.`,
      tone: 'emerald',
    });
    this.emitState();
    return true;
  }

  private seedOutbreak(hubId: string, strainId: string, forceDay3Detected = false): void {
    const hub = this.getHub(hubId);
    if (!hub || hub.infected) return;

    hub.infected = true;
    hub.strainId = strainId;
    hub.infectionAgeDays = forceDay3Detected ? 3 : 0.1;
    hub.severity = forceDay3Detected ? 6 : 3;
    hub.diagnosed = false;

    const sensorOnline = hub.hasSensor && hub.outageDays <= 0;
    if (forceDay3Detected || (sensorOnline && hub.infectionAgeDays >= 3)) {
      hub.detected = true;
      hub.detectedEarly = true;
      this.day3Intercepts++;
      this.emit('sfx', 'alert');
      this.emit('callout', { hubId: hub.id, text: 'DAY 3 DETECTED!', color: '#38d9f5' });
      this.emit('toast', {
        text: `Day 3 Wastewater Alert at ${hub.name}! Run rapid diagnostics before it spreads.`,
        tone: 'amber',
      });
    } else {
      hub.detected = false;
      hub.detectedEarly = false;
    }
  }

  private triggerGridFailure(): void {
    const candidates = this.hubs.filter((h) => h.hasSensor && h.outageDays <= 0);
    if (candidates.length === 0) return;

    const hub = candidates[Math.floor(this.rand() * candidates.length)];
    hub.outageDays = 14;
    hub.reroutingPower = false;
    this.emit('sfx', 'outage');
    this.emit('callout', { hubId: hub.id, text: 'GRID FAILURE!', color: '#ff4d6d' });
    this.emit('toast', {
      text: `Grid Failure at ${hub.name}! Sensor blinded — click hub to reroute emergency power!`,
      tone: 'crimson',
    });
    this.triggerConceptOnce('grid_failure');
  }

  private triggerMutationEvent(): void {
    const strain = this.strains[0];
    const newTraits: TraitId[] = ['drift_x', 'thermal_shield', 'envelope_c'];
    const nextTrait = newTraits.find((t) => !strain.traits.includes(t));
    if (!nextTrait) return;

    // Keep strain traits at most 3 by rotating if needed
    if (strain.traits.length >= 3) {
      strain.traits.shift();
    }
    strain.traits.push(nextTrait);
    strain.mutatedCount++;
    strain.discovered = true;
    strain.name =
      strain.mutatedCount === 1
        ? 'Aero-1B (Drift Variant)'
        : 'Aero-1C (Thermal Variant)';

    // Mutation reduces existing immunity slightly to create active adaptation pressure
    for (const h of this.hubs) {
      if (h.immunity > 20) {
        h.immunity = Math.max(20, h.immunity - 25);
      }
    }

    this.emit('sfx', 'mutation');
    this.emit('toast', {
      text: `Mutation Pressure! ${strain.name} evolved a new trait. Open Vaccine Lab to adapt & boost immunity!`,
      tone: 'crimson',
    });
    this.triggerConceptOnce('mutation_pressure');
  }

  /** Fixed-step deterministic simulation tick */
  public step(dtSeconds: number): void {
    if (this.screen !== 'playing' || this.speed === 0 || this.pausedByModal) {
      return;
    }

    // During interactive tutorial steps 1 & 2, pause timeline advancement so kids aren't rushed
    if (this.tutorialStep === 1 || this.tutorialStep === 2) {
      return;
    }

    const dtDays = (dtSeconds / SECONDS_PER_DAY) * this.speed;
    this.dayFloat += dtDays;

    const currentDay = Math.floor(this.dayFloat);

    // Periodic global funding & passive RP from online sensors
    if (currentDay > this.lastIncomeDay) {
      const daysPassed = currentDay - this.lastIncomeDay;
      this.lastIncomeDay = currentDay;
      const onlineSensors = this.hubs.filter((h) => h.hasSensor && h.outageDays <= 0).length;
      this.budget += daysPassed * (5 + Math.min(4, Math.floor(onlineSensors / 3)));
      if (onlineSensors > 0 && currentDay % 3 === 0) {
        this.researchPoints += Math.min(8, 2 + Math.floor(onlineSensors / 2));
      }
    }

    // Scheduled realistic crisis events (only after tutorial finishes)
    if (this.tutorialStep === 0) {
      if (this.dayFloat >= this.nextSpilloverDay) {
        this.nextSpilloverDay += 15 + Math.floor(this.rand() * 7);
        const healthy = this.hubs.filter((h) => !h.infected && h.immunity < 75);
        if (healthy.length > 0) {
          const pick = healthy[Math.floor(this.rand() * healthy.length)];
          this.seedOutbreak(pick.id, 'alpha', false);
        }
      }

      if (this.dayFloat >= this.nextOutageDay) {
        this.nextOutageDay += 17 + Math.floor(this.rand() * 6);
        this.triggerGridFailure();
      }

      if (this.dayFloat >= this.nextMutationDay) {
        this.nextMutationDay += 28;
        this.triggerMutationEvent();
      }
    }

    // Update each hub
    let totalSeverity = 0;
    for (const hub of this.hubs) {
      // Grid outage countdown
      if (hub.outageDays > 0) {
        hub.outageDays = Math.max(0, hub.outageDays - dtDays);
        if (hub.outageDays === 0) {
          hub.reroutingPower = false;
          this.emit('callout', { hubId: hub.id, text: 'SENSOR BACK ONLINE', color: '#38d9f5' });
        }
      }

      const sensorOnline = hub.hasSensor && hub.outageDays <= 0;

      // Vaccinated hub immunity growth
      if (hub.vaccinated) {
        const strain = this.strains.find((s) => s.id === hub.strainId) ?? this.strains[0];
        const matchRatio = this.getFormulaMatchRatio(strain);
        const growthRate = matchRatio >= 1 ? 14 : 3.5;
        hub.immunity = Math.min(100, hub.immunity + growthRate * dtDays);
      }

      // Active outbreak progression
      if (hub.infected) {
        hub.infectionAgeDays += dtDays;

        // Early Day 3 wastewater detection vs late Day 22 hospital alert
        if (!hub.detected) {
          if (sensorOnline && hub.infectionAgeDays >= 3) {
            hub.detected = true;
            hub.detectedEarly = true;
            this.day3Intercepts++;
            this.emit('sfx', 'alert');
            this.emit('callout', { hubId: hub.id, text: 'DAY 3 DETECTED!', color: '#38d9f5' });
            this.emit('toast', {
              text: `Day 3 Wastewater Alert at ${hub.name}! Early detection caught it before spread.`,
              tone: 'amber',
            });
          } else if (hub.infectionAgeDays >= 20) {
            hub.detected = true;
            hub.detectedEarly = false;
            this.lateAlerts++;
            hub.severity = Math.max(hub.severity, 34);
            this.emit('sfx', 'alert');
            this.emit('callout', { hubId: hub.id, text: 'HOSPITAL OVERFLOW!', color: '#ff4d6d' });
            this.emit('toast', {
              text: `Late Hospital Alert at ${hub.name} (Day ${Math.floor(hub.infectionAgeDays)})! Unmonitored outbreak grew unseen.`,
              tone: 'crimson',
            });
          }
        }

        const strain = this.strains.find((s) => s.id === hub.strainId) ?? this.strains[0];
        const matchRatio = this.getFormulaMatchRatio(strain);
        const effectiveImmunity = hub.immunity * (0.45 + 0.55 * matchRatio);

        if (effectiveImmunity >= 55) {
          // Contained and clearing!
          const clearRate = (effectiveImmunity - 40) * 0.32;
          hub.severity = Math.max(0, hub.severity - clearRate * dtDays);
          if (hub.severity <= 0.5) {
            hub.infected = false;
            hub.detected = false;
            hub.diagnosed = false;
            hub.severity = 0;
            hub.strainId = null;
            this.budget += 20;
            this.score += 120;
            this.emit('callout', { hubId: hub.id, text: 'CONTAINED +$20', color: '#34e0a1' });
          }
        } else {
          // Growing outbreak
          const growth = (2.2 - effectiveImmunity * 0.025) * dtDays;
          hub.severity = Math.min(100, hub.severity + Math.max(0.3, growth));

          // Flight transmission to neighbors if severity > 18
          if (hub.severity > 18 && this.tutorialStep === 0) {
            const spreadChance = (hub.severity / 100) * 0.045 * dtDays;
            if (this.rand() < spreadChance) {
              const targetId = hub.neighbors[Math.floor(this.rand() * hub.neighbors.length)];
              const target = this.getHub(targetId);
              if (target && !target.infected && target.immunity < 65) {
                this.seedOutbreak(target.id, hub.strainId ?? 'alpha', false);
              }
            }
          }
        }

        totalSeverity += hub.severity;
      }
    }

    // Global spread percentage scales with total active severity across hubs
    this.globalSpread = Math.min(100, Math.round((totalSeverity / 360) * 100));
    if (this.globalSpread > this.peakSpread) {
      this.peakSpread = this.globalSpread;
    }

    // Check loss / win conditions
    if (this.globalSpread >= 100) {
      this.screen = 'gameover';
      this.victory = false;
      this.emit('sfx', 'lose');
      this.emitState();
      return;
    } else if (this.dayFloat >= MAX_DAYS) {
      this.screen = 'gameover';
      this.victory = true;
      this.score += Math.max(0, (100 - this.peakSpread) * 5) + this.day3Intercepts * 100;
      this.emit('sfx', 'win');
      this.emitState();
      return;
    }

    this.emitAccum += dtSeconds;
    if (this.emitAccum >= 0.18) {
      this.emitAccum = 0;
      this.emitState();
    }
  }

  public getSnapshot(): SimulationSnapshot {
    const monitoredHubs = this.hubs.filter((h) => h.hasSensor).length;
    const outbreakCount = this.hubs.filter((h) => h.infected && h.detected).length;
    const outageCount = this.hubs.filter((h) => h.outageDays > 0).length;

    return {
      screen: this.screen,
      victory: this.victory,
      day: Math.min(MAX_DAYS, Math.floor(this.dayFloat)),
      maxDays: MAX_DAYS,
      speed: this.speed,
      pausedByModal: this.pausedByModal,
      globalSpread: this.globalSpread,
      peakSpread: this.peakSpread,
      budget: Math.floor(this.budget),
      researchPoints: Math.floor(this.researchPoints),
      score: Math.floor(this.score),
      lives: Math.max(0, 100 - this.globalSpread),
      selectedHubId: this.selectedHubId,
      hubs: this.hubs.map((h) => ({ ...h, neighbors: [...h.neighbors] })),
      strains: this.strains.map((s) => ({ ...s, traits: [...s.traits] })),
      activeFormula: [...this.activeFormula],
      formulaMismatch: this.hasFormulaMismatch(),
      tutorialStep: this.tutorialStep,
      day3Intercepts: this.day3Intercepts,
      lateAlerts: this.lateAlerts,
      outagesResolved: this.outagesResolved,
      mutationsAdapted: this.mutationsAdapted,
      monitoredHubs,
      outbreakCount,
      outageCount,
      player: {
        role: 'Global Biosurveillance Coordinator',
        selectedHubId: this.selectedHubId,
      },
    };
  }

  private emitState(): void {
    this.emit('state', this.getSnapshot());
  }
}
