import EventEmitter from 'eventemitter3';
import {
  CONCEPT_EXPLANATIONS,
  CRISIS_EVENTS,
  REGIONS,
  TREATIES,
} from './data';
import { computeAtmosphere } from './model';
import type {
  AtmosphereReport,
  ConceptExplanation,
  ConceptId,
  CrisisEventDef,
  GameSnapshot,
  RegionId,
  ScreenMode,
  TelemetryNode,
  TreatyDef,
} from './types';

export interface GameEvents {
  changed: () => void;
  concept: (explanation: ConceptExplanation) => void;
  treatySigned: (treaty: TreatyDef) => void;
  hotlinePulse: (from: RegionId, to: RegionId) => void;
  radarPing: (regionId: RegionId, isAlert: boolean) => void;
  telemetryCalibrated: (nodeId: number, allDone: boolean) => void;
  sfx: (name: 'click' | 'radar' | 'telemetry' | 'treaty' | 'alert' | 'tick') => void;
}

export class GameState extends EventEmitter<GameEvents> {
  public screen: ScreenMode = 'title';
  public paused = false;

  // Core simulation state
  public score = 100;
  public lives = 3; // Deterrence Safeguards remaining
  public cycle = 0; // 0 = guided tutorial, 1..10 = crisis timeline cycles
  public readonly maxCycles = CRISIS_EVENTS.length;

  public tension = 28; // 0..100
  public trust = 35; // 0..100
  public decisionWindowMin = 14; // widens with de-escalation & treaties

  // Atmospheric model state
  public modeledSootTg = 0;
  public scenarioRiskSootTg = 55;
  public atmosphere: AtmosphereReport = computeAtmosphere(0);

  // Tutorial state: 1..4 during guided walkthrough, 0 when complete
  public tutorialStep = 0;
  public tutorialComplete = false;

  // Active crisis event
  public activeEvent: CrisisEventDef | null = null;
  public eventResolved = false;
  public eventTimerSec = 0;
  public channelUsedThisCycle = false;
  public deescalateUsedThisCycle = false;

  // Telemetry gap mini-challenge
  public telemetryNodes: TelemetryNode[] = [];
  public telemetryGapActive = false;

  // Treaties
  public signedTreatyIds: string[] = [];

  // Concepts already explained (auto-popup once per concept)
  private seenConcepts = new Set<ConceptId>();
  private conceptQueue: ConceptId[] = [];
  public activeConcept: ConceptExplanation | null = null;

  // Outcome summary
  public gameOverWon = true;
  public gameOverHeadline = '';
  public gameOverSummary = '';

  constructor() {
    super();
    this.atmosphere = computeAtmosphere(this.modeledSootTg);
  }

  public startNewGame(): void {
    this.screen = 'playing';
    this.paused = false;
    this.score = 100;
    this.lives = 3;
    this.cycle = 0;
    this.tension = 36;
    this.trust = 38;
    this.decisionWindowMin = 12;
    this.modeledSootTg = 0;
    this.scenarioRiskSootTg = 55;
    this.atmosphere = computeAtmosphere(0);
    this.signedTreatyIds = [];
    this.telemetryNodes = [];
    this.telemetryGapActive = false;
    this.channelUsedThisCycle = false;
    this.deescalateUsedThisCycle = false;
    this.seenConcepts.clear();
    this.conceptQueue = [];
    this.activeConcept = null;

    // Begin guided false-alarm walkthrough (Tutorial Steps 1..4)
    this.tutorialComplete = false;
    this.tutorialStep = 1;
    this.activeEvent = {
      id: 'tut_false_alarm',
      tag: 'GUIDED WALKTHROUGH',
      title: 'Unverified Radar Echo — Northern Corridor',
      description:
        'An early-warning radar in the Northern Bloc detected a sudden high-altitude reflection. First, explore the Atmospheric Model to see what is at stake.',
      regionId: 'northern',
      isFalsePositive: true,
      tensionDelta: 0,
      timeLimitSec: 0,
    };
    this.eventResolved = false;
    this.eventTimerSec = 0;

    this.emit('sfx', 'radar');
    this.emit('radarPing', 'northern', true);
    this.emit('changed');
  }

  public skipTutorial(): void {
    if (this.tutorialComplete) return;
    this.tutorialComplete = true;
    this.tutorialStep = 0;
    this.tension = 32;
    this.trust = 40;
    this.modeledSootTg = 15;
    this.atmosphere = computeAtmosphere(15);
    this.startCycle(1);
  }

  public setModeledSoot(tg: number): void {
    const clamped = Math.max(0, Math.min(150, Math.round(tg)));
    if (clamped === this.modeledSootTg) return;
    this.modeledSootTg = clamped;
    this.atmosphere = computeAtmosphere(clamped);
    this.emit('sfx', 'tick');

    // Trigger educational concepts when first exploring high soot
    if (clamped >= 10 && !this.seenConcepts.has('stratospheric_soot')) {
      this.queueConcept('stratospheric_soot');
    } else if (clamped >= 45 && !this.seenConcepts.has('sunlight_blocking')) {
      this.queueConcept('sunlight_blocking');
    }

    // Advance Tutorial Step 1 -> Step 2 once player drags slider >= 15 Tg
    if (this.tutorialStep === 1 && clamped >= 15) {
      this.tutorialStep = 2;
      this.tension = 48;
      this.activeEvent = {
        id: 'tut_false_alarm',
        tag: 'FALSE ALARM DRILL',
        title: 'Northern Radar Alert — Verify Before Escalating!',
        description:
          'Sensors show a bright flash over the Northern Bloc. It could be sunlight reflecting off high clouds. Click "Verify Radar Alert" on the Diplomatic Hotline to check!',
        regionId: 'northern',
        isFalsePositive: true,
        tensionDelta: 0,
        timeLimitSec: 0,
      };
      this.emit('sfx', 'alert');
      this.emit('radarPing', 'northern', true);
    }

    this.emit('changed');
  }

  public verifyRadarAlert(): void {
    if (this.screen !== 'playing' || !this.activeEvent || this.eventResolved) return;

    this.emit('sfx', 'radar');
    this.emit('radarPing', this.activeEvent.regionId, false);
    this.emit('hotlinePulse', this.activeEvent.regionId, 'eastern');

    if (this.tutorialStep === 2) {
      this.eventResolved = true;
      this.tension = Math.max(15, this.tension - 16);
      this.trust = Math.min(100, this.trust + 12);
      this.score += 50;
      this.tutorialStep = 3;
      this.activeEvent = {
        id: 'tut_direct_channel',
        tag: 'FALSE POSITIVE CONFIRMED',
        title: 'Harmless Sun-Glint Confirmed',
        description:
          'Cross-checking independent satellites confirmed it was sunlight reflecting off high-altitude ice clouds! Now click "Open Direct Channel" to reassure the Eastern Coalition.',
        regionId: 'eastern',
        isFalsePositive: false,
        tensionDelta: 0,
        timeLimitSec: 0,
      };
      this.queueConcept('diplomatic_hotline');
      this.emit('changed');
      return;
    }

    if (this.activeEvent.isFalsePositive) {
      this.eventResolved = true;
      this.tension = Math.max(5, this.tension - 14);
      this.trust = Math.min(100, this.trust + 10);
      this.score += 75;
      this.activeEvent = {
        ...this.activeEvent,
        tag: 'VERIFIED SAFE',
        description:
          'Cross-check complete: confirmed false positive! Calm verification prevented accidental escalation.',
      };
    } else {
      // Useful cross-check even on non-false-alarm events
      this.tension = Math.max(5, this.tension - 5);
      this.trust = Math.min(100, this.trust + 4);
      this.score += 20;
    }
    this.emit('changed');
  }

  public openDirectChannel(): void {
    if (this.screen !== 'playing') return;

    this.emit('sfx', 'click');
    this.emit('hotlinePulse', 'northern', 'eastern');
    this.emit('hotlinePulse', 'equatorial', 'southern');

    if (this.tutorialStep === 3) {
      this.tension = Math.max(15, this.tension - 10);
      this.trust = Math.min(100, this.trust + 10);
      this.score += 40;
      this.tutorialStep = 4;
      this.activeEvent = {
        id: 'tut_treaty',
        tag: 'TREATY READY',
        title: 'Sign the Direct Hotline Accord',
        description:
          'With tension calm and trust rising, both blocs are ready to sign a permanent crisis hotline treaty. Click "Negotiate & Sign Treaty" below!',
        regionId: 'southern',
        isFalsePositive: false,
        tensionDelta: 0,
        timeLimitSec: 0,
      };
      this.emit('changed');
      return;
    }

    if (this.channelUsedThisCycle) return;
    this.channelUsedThisCycle = true;
    this.tension = Math.max(5, this.tension - 11);
    this.trust = Math.min(100, this.trust + 9);
    this.score += 35;

    if (this.activeEvent && !this.activeEvent.isFalsePositive && !this.telemetryGapActive) {
      this.eventResolved = true;
    }
    this.emit('changed');
  }

  public deescalatePosture(): void {
    if (this.screen !== 'playing' || this.deescalateUsedThisCycle) return;
    this.deescalateUsedThisCycle = true;
    this.emit('sfx', 'click');
    this.tension = Math.max(5, this.tension - 12);
    this.trust = Math.min(100, this.trust + 7);
    this.decisionWindowMin = Math.min(120, this.decisionWindowMin + 8);
    this.score += 35;
    this.emit('hotlinePulse', 'northern', 'southern');
    this.emit('changed');
  }

  public getNextTreaty(): TreatyDef | null {
    return TREATIES.find((t) => !this.signedTreatyIds.includes(t.id)) ?? null;
  }

  public canNegotiateTreaty(): boolean {
    const next = this.getNextTreaty();
    if (!next) return false;
    if (this.telemetryGapActive) return false;
    if (this.tutorialStep === 4) return true;
    if (this.tutorialStep > 0 && this.tutorialStep < 4) return false;
    return this.tension <= next.maxTension && this.trust >= next.minTrust;
  }

  public negotiateTreaty(): boolean {
    const next = this.getNextTreaty();
    if (!next || !this.canNegotiateTreaty()) return false;

    this.signedTreatyIds.push(next.id);
    this.tension = Math.max(5, this.tension - next.tensionBonus);
    this.trust = Math.min(100, this.trust + 12);
    this.scenarioRiskSootTg = Math.max(5, this.scenarioRiskSootTg - next.sootRiskReductionTg);
    this.decisionWindowMin = Math.min(180, this.decisionWindowMin + 15);
    this.score += next.scoreBonus;

    this.emit('sfx', 'treaty');
    this.emit('treatySigned', next);
    this.emit('hotlinePulse', 'northern', 'eastern');
    this.emit('hotlinePulse', 'equatorial', 'southern');

    if (this.tutorialStep === 4) {
      this.tutorialStep = 0;
      this.tutorialComplete = true;
      this.modeledSootTg = 0;
      this.atmosphere = computeAtmosphere(0);
      this.startCycle(1);
      setTimeout(() => {
        if (this.screen === 'playing') {
          this.queueConcept('arms_treaty');
          this.emit('changed');
        }
      }, 2200);
      return true;
    }

    this.emit('changed');
    return true;
  }

  public triggerTelemetryGap(): void {
    this.telemetryGapActive = true;
    // Place 3 interactive sensor nodes over distinct ocean/continental relay points
    this.telemetryNodes = [
      { id: 1, u: 0.36, v: 0.28, verified: false },
      { id: 2, u: 0.64, v: 0.45, verified: false },
      { id: 3, u: 0.50, v: 0.74, verified: false },
    ];
    this.emit('sfx', 'alert');
    this.queueConcept('telemetry_gap');
    this.emit('changed');
  }

  public calibrateTelemetryNode(nodeId: number): boolean {
    if (!this.telemetryGapActive) return false;
    const node = this.telemetryNodes.find((n) => n.id === nodeId && !n.verified);
    if (!node) return false;

    node.verified = true;
    const allDone = this.telemetryNodes.every((n) => n.verified);
    this.emit('sfx', 'telemetry');
    this.emit('telemetryCalibrated', nodeId, allDone);

    if (allDone) {
      this.telemetryGapActive = false;
      this.eventResolved = true;
      this.tension = Math.max(5, this.tension - 12);
      this.trust = Math.min(100, this.trust + 10);
      this.score += 90;
      if (this.activeEvent) {
        this.activeEvent = {
          ...this.activeEvent,
          tag: 'TELEMETRY RESTORED',
          description:
            'All 3 orbital sensor relays cross-checked and calibrated! Accurate atmospheric & radar telemetry is back online.',
        };
      }
    }
    this.emit('changed');
    return true;
  }

  public calibrateNextUnverifiedNode(): boolean {
    const next = this.telemetryNodes.find((n) => !n.verified);
    if (!next) return false;
    return this.calibrateTelemetryNode(next.id);
  }

  public startCycle(cycleNum: number): void {
    if (cycleNum > this.maxCycles) {
      this.finishGame(true);
      return;
    }

    this.cycle = cycleNum;
    this.channelUsedThisCycle = false;
    this.deescalateUsedThisCycle = false;
    this.telemetryGapActive = false;
    this.telemetryNodes = [];

    const evt = CRISIS_EVENTS[cycleNum - 1];
    this.activeEvent = { ...evt };
    this.eventResolved = false;
    this.eventTimerSec = evt.timeLimitSec;

    // Escalation impact scaled down if treaties are signed
    const treatyShield = this.signedTreatyIds.length * 3;
    const delta = Math.max(3, evt.tensionDelta - treatyShield);
    this.tension = Math.min(100, this.tension + delta);

    if (evt.triggerTelemetryGap) {
      this.triggerTelemetryGap();
    } else {
      this.emit('sfx', 'radar');
      this.emit('radarPing', evt.regionId, true);
    }

    if (evt.conceptId) {
      this.queueConcept(evt.conceptId);
    }

    this.checkTensionBounds();
    this.emit('changed');
  }

  public advanceCycle(): void {
    if (this.screen !== 'playing') return;
    if (this.tutorialStep > 0) {
      this.skipTutorial();
      return;
    }

    // If current event was unresolved, tension rises slightly
    if (!this.eventResolved || this.telemetryGapActive) {
      this.tension = Math.min(100, this.tension + 10);
      this.trust = Math.max(5, this.trust - 6);
    } else {
      this.score += 40;
    }

    if (this.checkTensionBounds()) return;
    this.startCycle(this.cycle + 1);
  }

  public step(dt: number): void {
    if (this.screen !== 'playing' || this.paused || this.activeConcept) return;
    if (this.tutorialStep > 0) return;

    if (this.activeEvent && !this.eventResolved && this.eventTimerSec > 0) {
      this.eventTimerSec = Math.max(0, this.eventTimerSec - dt);

      // Slow tension creep during unresolved telemetry gap or radar alert
      const creepRate = this.telemetryGapActive ? 0.55 : 0.25;
      this.tension = Math.min(100, this.tension + creepRate * dt);

      if (this.eventTimerSec <= 0) {
        // Timer expired: deterrence safeguard absorbs an escalation spike
        this.lives = Math.max(0, this.lives - 1);
        this.tension = Math.min(100, this.tension + 14);
        this.eventResolved = true;
        this.telemetryGapActive = false;
        this.emit('sfx', 'alert');
        if (this.activeEvent) {
          this.activeEvent = {
            ...this.activeEvent,
            tag: 'WINDOW MISSED',
            description:
              'Verification window lapsed—diplomatic safeguards absorbed the spike, but tension climbed. Use hotlines to restore calm.',
          };
        }
      }

      if (this.checkTensionBounds()) return;
      this.emit('changed');
    }
  }

  private checkTensionBounds(): boolean {
    if (this.tension >= 100 || this.lives <= 0) {
      this.finishGame(false);
      return true;
    }
    return false;
  }

  private finishGame(won: boolean): void {
    this.screen = 'gameover';
    this.gameOverWon = won;

    if (won) {
      const treatyCount = this.signedTreatyIds.length;
      const harvestSafe = computeAtmosphere(0).cropYieldPct;
      this.score += treatyCount * 100 + Math.round((100 - this.tension) * 2);
      this.gameOverHeadline =
        treatyCount >= 3
          ? 'Global Deterrence & Harvest Security Achieved'
          : 'Crisis Decade Navigated Safely';
      this.gameOverSummary = `You guided all four blocs through ${this.maxCycles} critical incidents with ${treatyCount}/3 arms-reduction treaties ratified, keeping stratospheric soot at 0 Tg and protecting ${harvestSafe}% of global grain harvests.`;
    } else {
      // Show the atmospheric consequences in the model so students connect failure to climate impact
      this.modeledSootTg = Math.max(25, this.scenarioRiskSootTg);
      this.atmosphere = computeAtmosphere(this.modeledSootTg);
      this.gameOverHeadline = 'Deterrence Breakdown — Atmospheric Crisis';
      this.gameOverSummary = `Unverified alerts and rising tension pushed escalation past the threshold. The modeled ${this.modeledSootTg} Tg stratospheric soot plume would cut global sunlight by ${this.atmosphere.sunlightReductionPct}% and drop grain harvests to ${this.atmosphere.cropYieldPct}%. Run a new simulation to test stronger verification and treaties.`;
    }

    this.emit('changed');
  }

  public queueConcept(id: ConceptId): void {
    if (this.seenConcepts.has(id)) return;
    this.seenConcepts.add(id);
    if (!this.activeConcept) {
      this.activeConcept = CONCEPT_EXPLANATIONS[id];
      this.emit('concept', this.activeConcept);
    } else {
      this.conceptQueue.push(id);
    }
  }

  public forceShowConcept(id: ConceptId): void {
    this.activeConcept = CONCEPT_EXPLANATIONS[id];
    this.emit('concept', this.activeConcept);
    this.emit('changed');
  }

  public dismissConcept(): void {
    const nextId = this.conceptQueue.shift();
    if (nextId) {
      this.activeConcept = CONCEPT_EXPLANATIONS[nextId];
      this.emit('concept', this.activeConcept);
    } else {
      this.activeConcept = null;
    }
    this.emit('changed');
  }

  public getSnapshot(): GameSnapshot {
    return {
      screen: this.screen,
      score: this.score,
      lives: this.lives,
      player: { x: REGIONS[0].u, y: REGIONS[0].v },
      cycle: this.cycle,
      maxCycles: this.maxCycles,
      tension: Math.round(this.tension),
      trust: Math.round(this.trust),
      modeledSootTg: this.modeledSootTg,
      scenarioRiskSootTg: this.scenarioRiskSootTg,
      treatiesSigned: this.signedTreatyIds.length,
      tutorialStep: this.tutorialStep,
      telemetryGapActive: this.telemetryGapActive,
      paused: this.paused,
    };
  }
}
