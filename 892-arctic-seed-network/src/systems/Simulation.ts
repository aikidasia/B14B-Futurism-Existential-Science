import EventEmitter from 'eventemitter3';
import {
  CONCEPT_CARDS,
  DISASTER_SCHEDULE,
  IMPACT_DURATION,
  MAX_CYCLES,
  POWER_ROUTE_COST_ENERGY,
  PREP_DURATION,
  REBOOT_COST_ENERGY,
  SHIELD_COST_ENERGY,
  UPGRADE_SPECS,
  VAULT_CONFIGS,
  WARNING_DURATION,
} from '../data/content';
import type {
  ConceptCard,
  CyclePhase,
  DisasterEvent,
  FloatingCallout,
  ResourcePool,
  ScreenState,
  UpgradeKey,
  VaultState,
} from '../types';
import type { SfxKey } from './AudioSystem';

export interface SimEvents {
  stateChanged: () => void;
  conceptTriggered: (card: ConceptCard) => void;
  sfx: (key: SfxKey) => void;
  callout: (callout: FloatingCallout) => void;
  gameOver: (victory: boolean) => void;
}

export class Simulation extends EventEmitter<SimEvents> {
  public screen: ScreenState = 'title';
  public cycle = 1;
  public phase: CyclePhase = 'prep';
  public phaseTimer = PREP_DURATION;
  public score = 0;
  public highScore = 0;
  public victory = false;
  public paused = false;
  public modalPaused = false;
  public tutorialEnabled = true;
  public tutorialStep = 0; // 0..3 active, 4 = complete
  public selectedNodeId: string | null = null;
  public resources: ResourcePool = { energy: 48, water: 36, archive: 32 };
  public vaults: VaultState[] = [];
  public currentDisaster: DisasterEvent | null = null;
  public elapsedTime = 0;

  private seenConcepts = new Set<string>();
  private radarPingAccum = 0;
  private shockTickAccum = 0;
  private disasterTriggeredPowerLoss = false;

  constructor() {
    super();
    this.resetVaults();
  }

  private resetVaults(): void {
    this.vaults = VAULT_CONFIGS.map((cfg) => ({
      ...cfg,
      integrity: 100,
      battery: 100,
      powerState: 'online',
      shielded: false,
      targeted: false,
      upgrades: { seeds: 1, knowledge: 1, microgrid: 1 },
    }));
  }

  public startNewRun(withTutorial = true): void {
    this.screen = 'playing';
    this.cycle = 1;
    this.phase = 'prep';
    this.phaseTimer = PREP_DURATION;
    this.score = 0;
    this.victory = false;
    this.paused = false;
    this.modalPaused = false;
    this.tutorialEnabled = withTutorial;
    this.tutorialStep = withTutorial ? 0 : 4;
    this.selectedNodeId = null;
    this.resources = { energy: 50, water: 38, archive: 34 };
    this.currentDisaster = DISASTER_SCHEDULE[0];
    this.seenConcepts.clear();
    this.radarPingAccum = 0;
    this.shockTickAccum = 0;
    this.disasterTriggeredPowerLoss = false;
    this.resetVaults();
    this.emit('stateChanged');
  }

  public setHighScore(val: number): void {
    if (Number.isFinite(val) && val > this.highScore) {
      this.highScore = Math.floor(val);
    }
  }

  public getVault(id: string | null): VaultState | undefined {
    if (!id) return undefined;
    return this.vaults.find((v) => v.id === id);
  }

  public selectNode(id: string | null): void {
    if (this.screen !== 'playing') return;
    this.selectedNodeId = id;
    if (id) {
      this.emit('sfx', 'click');
      if (this.tutorialEnabled && this.tutorialStep === 0 && id === 'arctic') {
        this.tutorialStep = 1;
      }
    }
    this.emit('stateChanged');
  }

  public skipTutorial(): void {
    this.tutorialEnabled = false;
    this.tutorialStep = 4;
    this.emit('stateChanged');
  }

  public setPaused(val: boolean): void {
    this.paused = val;
    this.emit('stateChanged');
  }

  public setModalPaused(val: boolean): void {
    this.modalPaused = val;
    this.emit('stateChanged');
  }

  public triggerConceptOnce(id: string): void {
    if (this.seenConcepts.has(id)) return;
    const card = CONCEPT_CARDS[id];
    if (!card) return;
    this.seenConcepts.add(id);
    this.modalPaused = true;
    this.emit('conceptTriggered', card);
    this.emit('stateChanged');
  }

  public advancePrep(): void {
    if (this.screen !== 'playing' || this.phase !== 'prep') return;
    this.phaseTimer = 0;
    this.beginWarningPhase();
  }

  public canAfford(cost: ResourcePool): boolean {
    return (
      this.resources.energy >= cost.energy &&
      this.resources.water >= cost.water &&
      this.resources.archive >= cost.archive
    );
  }

  private spend(cost: ResourcePool): void {
    this.resources.energy = Math.max(0, this.resources.energy - cost.energy);
    this.resources.water = Math.max(0, this.resources.water - cost.water);
    this.resources.archive = Math.max(0, this.resources.archive - cost.archive);
  }

  public upgradeVault(nodeId: string, key: UpgradeKey): boolean {
    if (this.screen !== 'playing') return false;
    const vault = this.getVault(nodeId);
    if (!vault || vault.powerState === 'frozen') return false;
    const currentLv = vault.upgrades[key];
    if (currentLv >= 3) return false;
    const spec = UPGRADE_SPECS.find((u) => u.key === key);
    if (!spec) return false;
    const cost = spec.costs[currentLv - 1];
    if (!this.canAfford(cost)) return false;

    this.spend(cost);
    vault.upgrades[key] = currentLv + 1;
    vault.integrity = Math.min(100, vault.integrity + 8);
    if (key === 'microgrid') {
      vault.battery = Math.min(100, vault.battery + 20);
    }
    this.score += 120;
    this.emit('sfx', 'upgrade');
    this.emit('callout', {
      nodeId: vault.id,
      text: `${spec.workflowTag} Lv.${vault.upgrades[key]}!`,
      color: '#4ee39c',
    });

    if (this.tutorialEnabled && this.tutorialStep === 1 && vault.id === 'arctic') {
      this.tutorialStep = 2;
    }

    this.emit('stateChanged');
    return true;
  }

  public activateShield(nodeId: string): boolean {
    if (this.screen !== 'playing') return false;
    const vault = this.getVault(nodeId);
    if (!vault || vault.powerState === 'frozen' || vault.shielded) return false;
    if (this.resources.energy < SHIELD_COST_ENERGY) return false;

    this.resources.energy -= SHIELD_COST_ENERGY;
    vault.shielded = true;
    this.score += 75;
    this.emit('sfx', 'shield');
    this.emit('callout', {
      nodeId: vault.id,
      text: 'FARADAY SHIELD ON',
      color: '#5ce6ff',
    });

    if (this.tutorialEnabled && this.tutorialStep === 1 && vault.id === 'arctic') {
      this.tutorialStep = 2;
    }

    this.emit('stateChanged');
    return true;
  }

  public routeEmergencyPower(nodeId: string): boolean {
    if (this.screen !== 'playing') return false;
    const vault = this.getVault(nodeId);
    if (!vault) return false;

    if (vault.powerState === 'frozen') {
      if (this.resources.energy < REBOOT_COST_ENERGY) return false;
      this.resources.energy -= REBOOT_COST_ENERGY;
      vault.powerState = 'online';
      vault.battery = 65;
      vault.integrity = Math.max(45, vault.integrity);
      this.score += 150;
      this.emit('sfx', 'power');
      this.emit('callout', {
        nodeId: vault.id,
        text: 'VAULT REBOOTED!',
        color: '#4ee39c',
      });
      this.emit('stateChanged');
      return true;
    }

    if (this.resources.energy < POWER_ROUTE_COST_ENERGY) return false;
    if (vault.powerState === 'online' && vault.battery >= 98) return false;

    this.resources.energy -= POWER_ROUTE_COST_ENERGY;
    vault.battery = Math.min(100, vault.battery + 48);
    vault.powerState = 'online';
    vault.integrity = Math.min(100, vault.integrity + 6);
    this.score += 90;
    this.emit('sfx', 'power');
    this.emit('callout', {
      nodeId: vault.id,
      text: '+48% BATTERY / ONLINE',
      color: '#ffbe4f',
    });
    this.emit('stateChanged');
    return true;
  }

  public getMetrics(): {
    seedsPct: number;
    knowledgePct: number;
    survivalPct: number;
    activeVaults: number;
    frozenVaults: number;
  } {
    let seedSum = 0;
    let knowSum = 0;
    let activeVaults = 0;
    let frozenVaults = 0;

    for (const v of this.vaults) {
      const aliveFactor = v.powerState === 'frozen' ? 0.15 : 1.0;
      const integ = v.integrity / 100;
      const seedBonus = 1.0 + (v.upgrades.seeds - 1) * 0.08;
      const knowBonus = 1.0 + (v.upgrades.knowledge - 1) * 0.08;
      seedSum += Math.min(100, integ * 100 * seedBonus * aliveFactor);
      knowSum += Math.min(100, integ * 100 * knowBonus * aliveFactor);
      if (v.powerState === 'frozen') frozenVaults++;
      else activeVaults++;
    }

    const seedsPct = Math.round(seedSum / this.vaults.length);
    const knowledgePct = Math.round(knowSum / this.vaults.length);
    const survivalPct = Math.round((seedsPct + knowledgePct) / 2);
    return { seedsPct, knowledgePct, survivalPct, activeVaults, frozenVaults };
  }

  public step(dt: number): void {
    const clampedDt = Math.min(Math.max(dt, 0), 0.25);
    this.elapsedTime += clampedDt;

    if (this.screen !== 'playing' || this.paused || this.modalPaused) {
      return;
    }

    // Passive gentle battery trickle recharge when online during prep
    for (const v of this.vaults) {
      if (v.powerState === 'online' && v.battery < 100) {
        const rate = this.phase === 'prep' ? 6.5 : 2.5;
        v.battery = Math.min(100, v.battery + rate * clampedDt);
      } else if (v.powerState === 'battery') {
        // Emergency battery reserve draining!
        const microgridResist = 1 - (v.upgrades.microgrid - 1) * 0.24;
        const arcticBonus = v.id === 'arctic' ? 0.85 : 1.0;
        const drainRate = 8.2 * microgridResist * arcticBonus;
        v.battery = Math.max(0, v.battery - drainRate * clampedDt);
        if (v.battery <= 0) {
          v.powerState = 'frozen';
          v.integrity = Math.max(12, v.integrity - 22);
          this.emit('sfx', 'freeze');
          this.emit('callout', {
            nodeId: v.id,
            text: 'VAULT FROZEN!',
            color: '#ff5c6c',
          });
        }
      }
    }

    this.phaseTimer -= clampedDt;

    if (this.phase === 'prep') {
      if (this.phaseTimer <= 0) {
        this.beginWarningPhase();
      }
    } else if (this.phase === 'warning') {
      this.radarPingAccum += clampedDt;
      if (this.radarPingAccum >= 2.2) {
        this.radarPingAccum = 0;
        this.emit('sfx', 'radar');
      }
      if (this.phaseTimer <= 0) {
        this.beginImpactPhase();
      }
    } else if (this.phase === 'impact') {
      this.applyImpactTick(clampedDt);
      if (this.phaseTimer <= 0) {
        this.finishCycle();
      }
    }

    this.checkLossCondition();
    this.emit('stateChanged');
  }

  private beginWarningPhase(): void {
    this.phase = 'warning';
    this.phaseTimer = WARNING_DURATION;
    this.radarPingAccum = 0;
    const ev = DISASTER_SCHEDULE[Math.min(this.cycle - 1, DISASTER_SCHEDULE.length - 1)];
    this.currentDisaster = ev;

    for (const v of this.vaults) {
      v.targeted = ev.targetIds.includes(v.id);
    }

    this.emit('sfx', 'alarm');

    if (this.tutorialEnabled && this.tutorialStep < 3) {
      this.tutorialStep = 2;
    }

    // Trigger first-time concept card for each disaster type
    if (ev.type === 'solar_storm') {
      this.triggerConceptOnce('solar_storm');
    } else if (ev.type === 'volcanic_winter') {
      this.triggerConceptOnce('volcanic_winter');
    } else if (ev.type === 'regional_drought') {
      this.triggerConceptOnce('regional_drought');
    }

    this.emit('stateChanged');
  }

  private beginImpactPhase(): void {
    this.phase = 'impact';
    this.phaseTimer = IMPACT_DURATION;
    this.shockTickAccum = 0;
    this.disasterTriggeredPowerLoss = false;
    this.emit('sfx', 'storm');

    if (this.tutorialEnabled && this.tutorialStep === 2) {
      this.tutorialStep = 3;
    }

    const ev = this.currentDisaster;
    if (ev) {
      for (const v of this.vaults) {
        if (!v.targeted || v.powerState === 'frozen') continue;

        if (v.shielded) {
          this.score += 110;
          this.emit('callout', {
            nodeId: v.id,
            text: 'SHIELD BLOCKED SURGE!',
            color: '#5ce6ff',
          });
          continue;
        }

        // Unshielded node loses main power on Solar Storm or heavy shock!
        if (ev.type === 'solar_storm' || (ev.type === 'regional_drought' && v.upgrades.microgrid < 2)) {
          v.powerState = 'battery';
          this.disasterTriggeredPowerLoss = true;
          this.emit('callout', {
            nodeId: v.id,
            text: 'MAIN POWER LOST! ON BATTERY',
            color: '#ffbe4f',
          });
        }
      }
    }

    if (this.disasterTriggeredPowerLoss) {
      this.triggerConceptOnce('battery_reserve');
    }

    this.emit('stateChanged');
  }

  private applyImpactTick(dt: number): void {
    const ev = this.currentDisaster;
    if (!ev) return;

    this.shockTickAccum += dt;
    const sev = ev.severity;

    for (const v of this.vaults) {
      if (!v.targeted || v.powerState === 'frozen') continue;
      if (v.shielded) continue;

      let dmgRate = 0;
      if (ev.type === 'solar_storm') {
        const knowMit = 1 - (v.upgrades.knowledge - 1) * 0.25;
        dmgRate = 1.6 * sev * knowMit;
      } else if (ev.type === 'volcanic_winter') {
        const seedMit = 1 - (v.upgrades.seeds - 1) * 0.28;
        dmgRate = 2.4 * sev * seedMit;
        if (v.upgrades.microgrid === 1 && v.powerState === 'online' && this.shockTickAccum > 4.5) {
          v.powerState = 'battery';
          this.triggerConceptOnce('battery_reserve');
        }
      } else if (ev.type === 'regional_drought') {
        const microMit = 1 - (v.upgrades.microgrid - 1) * 0.28;
        dmgRate = 2.2 * sev * microMit;
      }

      v.integrity = Math.max(10, v.integrity - dmgRate * dt);
    }
  }

  private finishCycle(): void {
    // Clear shields and targets, award cycle income & resilience bonus
    let incomeE = 0;
    let incomeW = 0;
    let incomeA = 0;

    for (const v of this.vaults) {
      v.shielded = false;
      v.targeted = false;
      if (v.powerState !== 'frozen') {
        // Restore main grid between cycles if battery survived!
        v.powerState = 'online';
        v.integrity = Math.min(100, v.integrity + 6);
        incomeE += v.baseIncome.energy + (v.upgrades.microgrid - 1) * 4;
        incomeW += v.baseIncome.water + (v.upgrades.seeds - 1) * 3;
        incomeA += v.baseIncome.archive + (v.upgrades.knowledge - 1) * 4;
      }
    }

    this.resources.energy = Math.min(250, this.resources.energy + incomeE);
    this.resources.water = Math.min(250, this.resources.water + incomeW);
    this.resources.archive = Math.min(250, this.resources.archive + incomeA);

    const metrics = this.getMetrics();
    this.score += Math.round(metrics.survivalPct * 4 + metrics.activeVaults * 60);
    if (this.score > this.highScore) {
      this.highScore = this.score;
    }

    if (this.tutorialEnabled && this.cycle === 1) {
      this.tutorialStep = 4;
      this.tutorialEnabled = false;
    }

    this.emit('sfx', 'clear');

    if (this.cycle >= MAX_CYCLES) {
      this.endRun(true);
      return;
    }

    this.cycle += 1;
    this.phase = 'prep';
    this.phaseTimer = PREP_DURATION;
    this.currentDisaster = DISASTER_SCHEDULE[Math.min(this.cycle - 1, DISASTER_SCHEDULE.length - 1)];
    this.emit('stateChanged');
  }

  private checkLossCondition(): void {
    if (this.screen !== 'playing') return;
    const { survivalPct, activeVaults } = this.getMetrics();
    if (activeVaults < 3 || survivalPct < 50) {
      this.endRun(false);
    }
  }

  private endRun(victory: boolean): void {
    this.screen = 'gameover';
    this.victory = victory;
    this.paused = false;
    this.modalPaused = false;
    if (this.score > this.highScore) {
      this.highScore = this.score;
    }
    this.emit('gameOver', victory);
    this.emit('stateChanged');
  }
}
