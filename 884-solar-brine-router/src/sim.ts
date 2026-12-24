import EventEmitter from 'eventemitter3';
import { CONCEPT_CARDS, getConnectionFlowType, SHIFTS } from './levels';
import type {
  ConceptCard,
  FlowType,
  GameStateSnapshot,
  NodeRuntime,
  PipeConnection,
  ShiftConfig,
  ToolMode,
} from './types';

export interface SimEvents {
  concept: (card: ConceptCard) => void;
  connected: (conn: PipeConnection) => void;
  disconnected: (conn: PipeConnection) => void;
  acidWash: () => void;
  mineralChime: () => void;
  warning: (reason: string) => void;
  shiftEnd: (won: boolean, reason: string) => void;
  shiftLoaded: (shift: ShiftConfig) => void;
}

export class DesalSimulation extends EventEmitter<SimEvents> {
  public screen: 'title' | 'playing' | 'gameover' = 'title';
  public shiftIndex = 0;
  public shift: ShiftConfig = SHIFTS[0];
  public nodes: Map<string, NodeRuntime> = new Map();
  public connections: PipeConnection[] = [];

  public score = 0;
  public waterDelivered = 0;
  public mineralsMined = 0;
  public seagrassHealth = 100;

  public dayProgress = 0.28; // starts around 09:00 sunny morning
  public sunlight = 1.0;
  public cloudCover = 0.0;
  public skyState: 'sunny' | 'cloudy' | 'dusk' | 'night' = 'sunny';

  public pressureRecovery = 75; // 30..95%
  public brineDischarging = false;
  public speedMultiplier: 1 | 2 = 1;
  public toolMode: ToolMode = 'connect';
  public paused = false;
  public modalPaused = false;

  public tutorialStepIndex = 0;
  public wonShift = false;
  public lostShift = false;
  public failReason = '';

  public unlockedConcepts: Set<string> = new Set(['intro_ro']);
  private seenConcepts: Set<string> = new Set();
  private mineralChimeAccumulator = 0;
  private warningCooldown = 0;
  private foulingWarningSent = false;

  constructor() {
    super();
    this.loadShift(0, false);
  }

  public startFromTitle(): void {
    this.screen = 'playing';
    this.loadShift(0, true);
  }

  public loadShift(index: number, triggerConcepts = true): void {
    const clamped = Math.max(0, Math.min(SHIFTS.length - 1, index));
    this.shiftIndex = clamped;
    this.shift = SHIFTS[clamped];

    this.nodes.clear();
    for (const cfg of this.shift.nodes) {
      this.nodes.set(cfg.id, {
        ...cfg,
        level: cfg.kind === 'battery' ? 0.55 : cfg.kind === 'reservoir' ? 0.25 : 0,
        activity: 0,
        fouling: 0,
        acidWashTimer: 0,
        readout: '',
        warning: false,
      });
    }

    this.connections = [];
    if (this.shift.initialConnections) {
      for (const [fromId, toId] of this.shift.initialConnections) {
        this.connect(fromId, toId, true);
      }
    }

    this.waterDelivered = 0;
    this.mineralsMined = 0;
    this.seagrassHealth = 100;
    this.dayProgress = 0.26;
    this.sunlight = 1.0;
    this.cloudCover = 0.0;
    this.skyState = 'sunny';
    this.brineDischarging = false;
    this.tutorialStepIndex = 0;
    this.wonShift = false;
    this.lostShift = false;
    this.failReason = '';
    this.mineralChimeAccumulator = 0;
    this.warningCooldown = 0;
    this.foulingWarningSent = false;

    if (this.screen === 'gameover') {
      this.screen = 'playing';
    }

    this.emit('shiftLoaded', this.shift);

    if (triggerConcepts && this.screen === 'playing') {
      for (const cid of this.shift.introConcepts) {
        this.unlockAndShowConcept(cid);
      }
    }
  }

  public unlockAndShowConcept(conceptId: string): void {
    this.unlockedConcepts.add(conceptId);
    if (!this.seenConcepts.has(conceptId) && CONCEPT_CARDS[conceptId]) {
      this.seenConcepts.add(conceptId);
      this.emit('concept', CONCEPT_CARDS[conceptId]);
    }
  }

  public canConnect(fromId: string, toId: string): FlowType | null {
    if (fromId === toId) return null;
    const from = this.nodes.get(fromId);
    const to = this.nodes.get(toId);
    if (!from || !to) return null;
    if (this.connections.some((c) => c.from === fromId && c.to === toId)) return null;
    // Prevent reverse duplicate for symmetric pressure exchanger
    if (
      (from.kind === 'ro' && to.kind === 'exchanger') ||
      (from.kind === 'exchanger' && to.kind === 'ro')
    ) {
      if (
        this.connections.some(
          (c) => (c.from === fromId && c.to === toId) || (c.from === toId && c.to === fromId)
        )
      ) {
        return null;
      }
    }
    return getConnectionFlowType(from.kind, to.kind);
  }

  public connect(fromId: string, toId: string, silent = false): boolean {
    const flowType = this.canConnect(fromId, toId);
    if (!flowType) {
      // Also allow dragging in reverse direction if that's the valid engineering direction!
      const revType = this.canConnect(toId, fromId);
      if (revType) {
        return this.connect(toId, fromId, silent);
      }
      return false;
    }

    const conn: PipeConnection = {
      id: `${fromId}->${toId}`,
      from: fromId,
      to: toId,
      flowType,
      flowRate: 0,
    };
    this.connections.push(conn);
    this.checkTutorialProgress();
    if (!silent) {
      this.emit('connected', conn);
    }
    return true;
  }

  public disconnect(fromId: string, toId: string): boolean {
    const idx = this.connections.findIndex(
      (c) => (c.from === fromId && c.to === toId) || (c.from === toId && c.to === fromId)
    );
    if (idx === -1) return false;
    const [removed] = this.connections.splice(idx, 1);
    this.emit('disconnected', removed);
    return true;
  }

  public disconnectById(connId: string): boolean {
    const idx = this.connections.findIndex((c) => c.id === connId);
    if (idx === -1) return false;
    const [removed] = this.connections.splice(idx, 1);
    this.emit('disconnected', removed);
    return true;
  }

  public hasConnection(a: string, b: string): boolean {
    return this.connections.some(
      (c) => (c.from === a && c.to === b) || (c.from === b && c.to === a)
    );
  }

  public setPressureRecovery(pct: number): void {
    this.pressureRecovery = Math.max(30, Math.min(95, Math.round(pct)));
  }

  public triggerAcidWash(): boolean {
    let triggered = false;
    for (const node of this.nodes.values()) {
      if (node.kind === 'extractor' && node.acidWashTimer <= 0 && node.fouling > 0.05) {
        node.acidWashTimer = 3.0;
        triggered = true;
      }
    }
    if (triggered) {
      this.foulingWarningSent = false;
      this.emit('acidWash');
    }
    return triggered;
  }

  public getExtractorFoulingPct(): number {
    for (const node of this.nodes.values()) {
      if (node.kind === 'extractor') {
        return Math.round(node.fouling * 100);
      }
    }
    return 0;
  }

  public isAcidWashing(): boolean {
    for (const node of this.nodes.values()) {
      if (node.kind === 'extractor' && node.acidWashTimer > 0) {
        return true;
      }
    }
    return false;
  }

  public getActiveTutorialStep() {
    const steps = this.shift.tutorialSteps;
    if (!steps || this.tutorialStepIndex >= steps.length) return null;
    return steps[this.tutorialStepIndex];
  }

  private checkTutorialProgress(): void {
    const steps = this.shift.tutorialSteps;
    if (!steps) return;
    while (this.tutorialStepIndex < steps.length) {
      const step = steps[this.tutorialStepIndex];
      if (step.check === 'connect' && step.highlightFrom && step.highlightTo) {
        if (this.hasConnection(step.highlightFrom, step.highlightTo)) {
          this.tutorialStepIndex++;
          continue;
        }
      } else if (step.check === 'water' && step.targetValue !== undefined) {
        if (this.waterDelivered >= step.targetValue) {
          this.tutorialStepIndex++;
          continue;
        }
      }
      break;
    }
  }

  public step(rawDt: number): void {
    if (this.screen !== 'playing' || this.paused || this.modalPaused || this.wonShift || this.lostShift) {
      return;
    }

    const dt = Math.min(rawDt, 0.1) * this.speedMultiplier;
    if (this.warningCooldown > 0) {
      this.warningCooldown = Math.max(0, this.warningCooldown - dt);
    }

    // 1. Day / Cloud / Night Cycle
    if (this.shift.hasDayNightCycle) {
      this.dayProgress = (this.dayProgress + dt / this.shift.dayDurationSeconds) % 1;
      // Daylight peaks at 0.5 (12:00 noon), night at 0.0 / 1.0 (midnight)
      const solarAngle = Math.sin(this.dayProgress * Math.PI * 2 - Math.PI / 2); // -1 at 0, +1 at 0.5
      const baseSun = Math.max(0, Math.min(1, (solarAngle + 0.18) / 1.05));

      // Passing cloud waves during late morning & mid-afternoon
      const cloudWave1 = Math.exp(-Math.pow((this.dayProgress - 0.39) / 0.045, 2));
      const cloudWave2 = Math.exp(-Math.pow((this.dayProgress - 0.62) / 0.05, 2));
      this.cloudCover = Math.min(0.72, (cloudWave1 * 0.68 + cloudWave2 * 0.64) * (baseSun > 0.15 ? 1 : 0));

      this.sunlight = Math.max(0, baseSun * (1 - this.cloudCover));

      if (baseSun < 0.08) {
        this.skyState = 'night';
      } else if (baseSun < 0.38) {
        this.skyState = 'dusk';
      } else if (this.cloudCover > 0.25) {
        this.skyState = 'cloudy';
      } else {
        this.skyState = 'sunny';
      }
    } else {
      this.dayProgress = 0.38;
      this.sunlight = 1.0;
      this.cloudCover = 0.0;
      this.skyState = 'sunny';
    }

    // Reset per-tick pipe flow rates & node warnings
    for (const c of this.connections) {
      c.flowRate = 0;
    }
    for (const n of this.nodes.values()) {
      n.activity = 0;
      n.warning = false;
    }

    // 2. Solar & Battery Power Routing
    const solarNodes = [...this.nodes.values()].filter((n) => n.kind === 'solar');
    const batteryNodes = [...this.nodes.values()].filter((n) => n.kind === 'battery');
    const roNodes = [...this.nodes.values()].filter((n) => n.kind === 'ro');
    const extractorNodes = [...this.nodes.values()].filter((n) => n.kind === 'extractor');
    const exchangerNodes = [...this.nodes.values()].filter((n) => n.kind === 'exchanger');
    const reservoirNodes = [...this.nodes.values()].filter((n) => n.kind === 'reservoir');
    const cityNodes = [...this.nodes.values()].filter((n) => n.kind === 'city');

    // Compute Pressure-Recovery bonus per RO node
    const roPowerFactor = new Map<string, number>();
    for (const ro of roNodes) {
      const exConn = this.connections.find(
        (c) =>
          c.flowType === 'pressure' &&
          ((c.from === ro.id && this.nodes.get(c.to)?.kind === 'exchanger') ||
            (c.to === ro.id && this.nodes.get(c.from)?.kind === 'exchanger'))
      );
      if (exConn) {
        const eff = (this.pressureRecovery / 100) * 0.58; // up to ~55% power reduction
        roPowerFactor.set(ro.id, Math.max(0.42, 1 - eff));
      } else {
        roPowerFactor.set(ro.id, 1.0);
      }
    }

    // Total available solar per solar node (1.25 power units at full sun)
    const solarSupply = new Map<string, number>();
    for (const s of solarNodes) {
      const out = this.sunlight * 1.35;
      solarSupply.set(s.id, out);
      s.activity = this.sunlight;
      s.readout = `${Math.round(this.sunlight * 100)}% SUN`;
    }

    // Compute power delivered to each consumer (RO & Extractor)
    const powerReceived = new Map<string, number>();
    const powerDemand = new Map<string, number>();

    for (const ro of roNodes) {
      const hasIntake = this.connections.some(
        (c) => c.flowType === 'seawater' && c.to === ro.id
      );
      const demand = hasIntake ? 1.0 * (roPowerFactor.get(ro.id) ?? 1.0) : 0.15;
      powerDemand.set(ro.id, demand);
      powerReceived.set(ro.id, 0);
    }

    for (const ext of extractorNodes) {
      const hasBrine = this.connections.some((c) => c.flowType === 'brine' && c.to === ext.id);
      const demand = hasBrine ? 0.45 : 0.08;
      powerDemand.set(ext.id, demand);
      powerReceived.set(ext.id, 0);
    }

    // Route Solar -> consumers first, then excess -> connected batteries
    for (const s of solarNodes) {
      let avail = solarSupply.get(s.id) ?? 0;
      const consumerConns = this.connections.filter(
        (c) =>
          c.from === s.id &&
          c.flowType === 'power' &&
          this.nodes.get(c.to)?.kind !== 'battery'
      );
      for (const c of consumerConns) {
        const needed = Math.max(0, (powerDemand.get(c.to) ?? 0) - (powerReceived.get(c.to) ?? 0));
        const send = Math.min(avail, needed);
        if (send > 0) {
          powerReceived.set(c.to, (powerReceived.get(c.to) ?? 0) + send);
          avail -= send;
          c.flowRate = Math.min(1, send / 0.8);
        }
      }

      // Excess solar charges connected batteries
      const batConns = this.connections.filter(
        (c) =>
          c.from === s.id &&
          c.flowType === 'power' &&
          this.nodes.get(c.to)?.kind === 'battery'
      );
      if (batConns.length > 0 && avail > 0.01) {
        const perBat = avail / batConns.length;
        for (const c of batConns) {
          const bat = this.nodes.get(c.to);
          if (bat && bat.level < 1) {
            const charge = Math.min(1 - bat.level, perBat * 0.24 * dt);
            bat.level = Math.min(1, bat.level + charge);
            c.flowRate = Math.min(1, perBat / 0.6);
            bat.activity = Math.max(bat.activity, c.flowRate);
          }
        }
      }
    }

    // Discharge Batteries to cover unmet power demand (clouds/dusk/night)
    for (const bat of batteryNodes) {
      const outConns = this.connections.filter(
        (c) => c.from === bat.id && c.flowType === 'power'
      );
      for (const c of outConns) {
        const needed = Math.max(0, (powerDemand.get(c.to) ?? 0) - (powerReceived.get(c.to) ?? 0));
        if (needed > 0.01 && bat.level > 0.01) {
          const maxDeliver = Math.min(needed, bat.level / (0.14 * dt));
          const drain = maxDeliver * 0.14 * dt;
          bat.level = Math.max(0, bat.level - drain);
          powerReceived.set(c.to, (powerReceived.get(c.to) ?? 0) + maxDeliver);
          c.flowRate = Math.min(1, maxDeliver / 0.7);
          bat.activity = Math.max(bat.activity, c.flowRate);
        }
      }
      bat.readout = `${Math.round(bat.level * 100)}% CHG`;
      if (bat.level < 0.15) {
        bat.warning = true;
      }
    }

    // 3. Seawater Intake -> RO Membrane -> Fresh Water + Brine
    this.brineDischarging = false;

    for (const ro of roNodes) {
      const intakeConns = this.connections.filter(
        (c) => c.flowType === 'seawater' && c.to === ro.id
      );
      const hasSeawater = intakeConns.length > 0;
      const demand = Math.max(0.01, powerDemand.get(ro.id) ?? 1);
      const recv = powerReceived.get(ro.id) ?? 0;
      const powerRatio = Math.min(1, recv / demand);

      // Update connected pressure exchanger visual flow
      const exConn = this.connections.find(
        (c) =>
          c.flowType === 'pressure' &&
          ((c.from === ro.id && this.nodes.get(c.to)?.kind === 'exchanger') ||
            (c.to === ro.id && this.nodes.get(c.from)?.kind === 'exchanger'))
      );

      let productionRate = 0; // normalized 0..1
      if (hasSeawater && powerRatio > 0.05) {
        productionRate = powerRatio;
        for (const ic of intakeConns) {
          ic.flowRate = productionRate;
          const intakeNode = this.nodes.get(ic.from);
          if (intakeNode) {
            intakeNode.activity = productionRate;
            intakeNode.readout = `${Math.round(productionRate * 100)}% PUMP`;
          }
        }
        if (exConn) {
          exConn.flowRate = productionRate * (this.pressureRecovery / 100);
          const exNode =
            this.nodes.get(exConn.from)?.kind === 'exchanger'
              ? this.nodes.get(exConn.from)
              : this.nodes.get(exConn.to);
          if (exNode) {
            exNode.activity = exConn.flowRate;
            exNode.readout = `${this.pressureRecovery}% REC`;
          }
        }
      } else {
        for (const ic of intakeConns) {
          const intakeNode = this.nodes.get(ic.from);
          if (intakeNode) intakeNode.readout = 'STANDBY';
        }
      }

      ro.activity = productionRate;
      const galPerSec = productionRate * 7.8; // brisk, satisfying K-12 pace
      ro.readout = productionRate > 0.05 ? `${galPerSec.toFixed(1)} gal/s` : 'NO POWER';
      if (hasSeawater && powerRatio < 0.25 && this.sunlight > 0.2) {
        ro.warning = true;
      }

      // Fresh Water Routing: RO -> City & Reservoir
      const freshConns = this.connections.filter(
        (c) => c.from === ro.id && c.flowType === 'fresh'
      );
      const cityConns = freshConns.filter((c) => this.nodes.get(c.to)?.kind === 'city');
      const resConns = freshConns.filter((c) => this.nodes.get(c.to)?.kind === 'reservoir');

      if (galPerSec > 0.01 && freshConns.length > 0) {
        // Send primary fresh flow to city, and excess to hilltop reservoir!
        let remainingGal = galPerSec * dt;
        if (cityConns.length > 0) {
          const toCityRatio = resConns.length > 0 ? 0.62 : 1.0;
          const cityGal = remainingGal * toCityRatio;
          remainingGal -= cityGal;
          this.waterDelivered += cityGal;
          this.score += cityGal * 2;
          for (const cc of cityConns) {
            cc.flowRate = Math.min(1, productionRate * toCityRatio * 1.25);
            const city = this.nodes.get(cc.to);
            if (city) city.activity = Math.max(city.activity, cc.flowRate);
          }
        }
        if (resConns.length > 0 && remainingGal > 0) {
          const perRes = remainingGal / resConns.length;
          for (const rc of resConns) {
            const res = this.nodes.get(rc.to);
            if (res && res.level < 1) {
              res.level = Math.min(1, res.level + perRes / 42); // reservoir holds 42 gal
              rc.flowRate = Math.min(1, productionRate * 0.9);
              res.activity = Math.max(res.activity, rc.flowRate);
            } else if (res && cityConns.length > 0) {
              // Reservoir full -> overflow directly to city!
              this.waterDelivered += perRes;
              this.score += perRes * 2;
            }
          }
        }
      }

      // Brine Routing: RO -> Brine Extractor (or coastal outfall!)
      if (productionRate > 0.08) {
        const brineConns = this.connections.filter(
          (c) => c.from === ro.id && c.flowType === 'brine'
        );
        let brineHandled = 0;

        for (const bc of brineConns) {
          const ext = this.nodes.get(bc.to);
          if (!ext) continue;

          if (ext.acidWashTimer > 0) {
            // Acid wash is running: briefly clears fouling, handles partial brine safely
            ext.acidWashTimer = Math.max(0, ext.acidWashTimer - dt);
            ext.fouling = Math.max(0, ext.fouling - 0.55 * dt);
            ext.activity = 0.5;
            ext.readout = 'ACID WASH';
            bc.flowRate = 0.35;
            brineHandled = 1;
            continue;
          }

          const extDemand = Math.max(0.01, powerDemand.get(ext.id) ?? 0.45);
          const extPower = Math.min(1, (powerReceived.get(ext.id) ?? 0) / extDemand);
          const filterOpen = Math.max(0.15, 1 - ext.fouling * 0.85);
          const efficiency = extPower * filterOpen;

          if (efficiency > 0.1) {
            brineHandled = Math.max(brineHandled, Math.min(1, efficiency * 1.15));
            bc.flowRate = productionRate * efficiency;
            ext.activity = bc.flowRate;

            // Mine Magnesium & Lithium!
            const mined = productionRate * efficiency * 2.6 * dt;
            this.mineralsMined += mined;
            this.score += mined * 6;
            this.mineralChimeAccumulator += mined;
            if (this.mineralChimeAccumulator >= 6.5) {
              this.mineralChimeAccumulator = 0;
              this.emit('mineralChime');
            }

            // Build up mineral scale / fouling slowly (faster if pressure recovery > 88%)
            const highPressurePenalty = this.pressureRecovery > 88 ? 1.55 : 1.0;
            ext.fouling = Math.min(1, ext.fouling + 0.036 * productionRate * highPressurePenalty * dt);
            ext.readout = ext.fouling > 0.6 ? `CLOG ${Math.round(ext.fouling * 100)}%` : `${Math.round(efficiency * 100)}% MINE`;
            if (ext.fouling > 0.6) {
              ext.warning = true;
              if (!this.foulingWarningSent && this.warningCooldown <= 0) {
                this.foulingWarningSent = true;
                this.warningCooldown = 6;
                this.emit('warning', 'Filter scale high! Run Acid Wash.');
              }
            }
          } else {
            ext.readout = 'NO POWER';
            ext.warning = true;
          }
        }

        // Unhandled brine discharges to coastal seagrass!
        if (this.shift.brineDamagesSeagrass && brineHandled < 0.72) {
          this.brineDischarging = true;
          const harm = (1 - brineHandled) * productionRate * 6.5 * dt;
          this.seagrassHealth = Math.max(0, this.seagrassHealth - harm);
          if (this.warningCooldown <= 0) {
            this.warningCooldown = 5.5;
            this.emit('warning', 'Salty brine is harming coastal seagrass!');
          }
        }
      }
    }

    // Update idle acid wash timers even when RO isn't pumping
    for (const ext of extractorNodes) {
      if (ext.acidWashTimer > 0 && ext.activity === 0) {
        ext.acidWashTimer = Math.max(0, ext.acidWashTimer - dt);
        ext.fouling = Math.max(0, ext.fouling - 0.55 * dt);
        ext.readout = 'ACID WASH';
      } else if (!ext.readout) {
        ext.readout = ext.fouling > 0.5 ? `SCALE ${Math.round(ext.fouling * 100)}%` : 'READY';
      }
    }

    for (const ex of exchangerNodes) {
      if (!ex.readout) {
        ex.readout = `${this.pressureRecovery}% SET`;
      }
    }

    // 4. Hilltop Reservoir Gravity Feed -> City Water Hub (shines during clouds & night!)
    for (const res of reservoirNodes) {
      const outConns = this.connections.filter(
        (c) => c.from === res.id && c.flowType === 'fresh' && this.nodes.get(c.to)?.kind === 'city'
      );
      if (outConns.length > 0 && res.level > 0.01) {
        // Gravity feeds faster when sunlight is low (night/clouds), steady trickle during day
        const gravityFactor = this.sunlight < 0.45 ? 1.0 : 0.35;
        const releaseGal = Math.min(res.level * 42, 4.6 * gravityFactor * dt);
        if (releaseGal > 0.001) {
          res.level = Math.max(0, res.level - releaseGal / 42);
          this.waterDelivered += releaseGal;
          this.score += releaseGal * 2.2;
          for (const oc of outConns) {
            oc.flowRate = Math.min(1, gravityFactor * 0.95);
            const city = this.nodes.get(oc.to);
            if (city) city.activity = Math.max(city.activity, oc.flowRate);
          }
          res.activity = Math.max(res.activity, gravityFactor * 0.8);
        }
      }
      res.readout = `${Math.round(res.level * 100)}% FULL`;
    }

    // 5. Seagrass gentle recovery when zero-harm coastal water is maintained!
    if (!this.brineDischarging && this.seagrassHealth < 100) {
      this.seagrassHealth = Math.min(100, this.seagrassHealth + 1.8 * dt);
    }

    // 6. City readout update
    for (const city of cityNodes) {
      const pct = Math.min(100, Math.round((this.waterDelivered / this.shift.waterGoal) * 100));
      city.level = pct / 100;
      city.readout = `${pct}% GOAL`;
    }

    // Update intake idle labels
    for (const n of this.nodes.values()) {
      if (n.kind === 'intake' && !n.readout) {
        n.readout = 'READY';
      }
    }

    // 7. Check Tutorial & Win/Loss Conditions
    this.checkTutorialProgress();

    if (this.seagrassHealth <= 10) {
      this.lostShift = true;
      this.failReason =
        'Too much concentrated brine reached the coastal seagrass beds. Route RO brine into the Brine-Mineral Extractor and run Acid Wash cycles when filters clog!';
      this.screen = 'gameover';
      this.emit('shiftEnd', false, this.failReason);
      return;
    }

    const metWater = this.waterDelivered >= this.shift.waterGoal;
    const metMinerals = this.mineralsMined >= this.shift.mineralGoal;
    const metSeagrass = this.seagrassHealth >= this.shift.minSeagrass;

    if (metWater && metMinerals && metSeagrass) {
      this.wonShift = true;
      this.score += Math.round(this.seagrassHealth * 5);
      this.emit('shiftEnd', true, 'Zero-harm coastal water achieved!');
    }
  }

  public getTimeOfDayLabel(): string {
    const totalHours = (this.dayProgress * 24) % 24;
    const hh = Math.floor(totalHours);
    const mm = Math.floor((totalHours - hh) * 60);
    return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
  }

  public getSnapshot(): GameStateSnapshot {
    const ro = [...this.nodes.values()].find((n) => n.kind === 'ro');
    return {
      screen: this.screen,
      shiftIndex: this.shiftIndex,
      shiftNumber: this.shift.number,
      shiftName: this.shift.name,
      score: Math.round(this.score),
      lives: Math.max(0, Math.ceil(this.seagrassHealth / 25)),
      waterDelivered: Math.round(this.waterDelivered),
      waterGoal: this.shift.waterGoal,
      mineralsMined: Math.round(this.mineralsMined),
      mineralGoal: this.shift.mineralGoal,
      seagrassHealth: Math.round(this.seagrassHealth),
      sunlight: Number(this.sunlight.toFixed(2)),
      cloudCover: Number(this.cloudCover.toFixed(2)),
      dayProgress: Number(this.dayProgress.toFixed(3)),
      timeOfDayLabel: this.getTimeOfDayLabel(),
      skyState: this.skyState,
      pressureRecovery: this.pressureRecovery,
      extractorFouling: this.getExtractorFoulingPct(),
      acidWashing: this.isAcidWashing(),
      brineDischarging: this.brineDischarging,
      speedMultiplier: this.speedMultiplier,
      toolMode: this.toolMode,
      tutorialStepIndex: this.tutorialStepIndex,
      wonShift: this.wonShift,
      lostShift: this.lostShift,
      failReason: this.failReason,
      player: {
        x: ro ? ro.x : 640,
        y: ro ? ro.y : 390,
        connections: this.connections.length,
      },
    };
  }
}
