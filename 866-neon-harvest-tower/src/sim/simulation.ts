import EventEmitter from 'eventemitter3';
import {
  CROPS,
  ROOFTOP_MODULES,
  SCENARIOS,
  SPECTRUMS,
} from '../data/gameData';
import type {
  ConceptId,
  CropId,
  FarmSlot,
  GridSpikeState,
  RooftopModuleId,
  SimStateSnapshot,
  SpectrumId,
} from '../types';

export interface HarvestEventPayload {
  slotId: string;
  cropId: CropId;
  calories: number;
  credits: number;
  isMismatch: boolean;
}

export class Simulation extends EventEmitter {
  public screen: 'title' | 'playing' | 'gameover' = 'title';
  public paused = false;
  public speedMultiplier = 1;
  public elapsedSeconds = 0;

  public scenarioIndex = 0;
  public endlessMode = false;
  public score = 0;
  public lives = 3;

  public foodSecurity = 0;
  public satisfaction = 52;
  public credits = 120;
  public deliveriesCompleted = 0;
  public schoolVisitCooldown = 0;
  public selectedSlotId = 'floor-1';
  public tutorialStep = 0; // 0..3 active, 4 = done

  public slots: FarmSlot[] = [];
  public unlockedModules: RooftopModuleId[] = [];
  public gridSpike: GridSpikeState = {
    active: false,
    timeRemaining: 0,
    capacityDropKw: 20,
    batteryBoostRemaining: 0,
  };

  private seenConcepts = new Set<ConceptId>();
  private nextGridSpikeTimer = 42;
  private waterHistory: number[] = [95];
  private maintConceptTriggered = false;
  private rooftopConceptTriggered = false;

  constructor() {
    super();
    this.resetRun('title');
  }

  public resetRun(initialScreen: 'title' | 'playing' = 'playing'): void {
    this.screen = initialScreen;
    this.paused = false;
    this.speedMultiplier = 1;
    this.elapsedSeconds = 0;
    this.scenarioIndex = 0;
    this.endlessMode = false;
    this.score = 0;
    this.lives = 3;
    this.foodSecurity = 0;
    this.satisfaction = 52;
    this.credits = 120;
    this.deliveriesCompleted = 0;
    this.schoolVisitCooldown = 0;
    this.selectedSlotId = 'floor-1';
    this.tutorialStep = 0;
    this.unlockedModules = [];
    this.waterHistory = [95];
    this.seenConcepts.clear();
    this.maintConceptTriggered = false;
    this.rooftopConceptTriggered = false;
    this.nextGridSpikeTimer = 42;
    this.gridSpike = {
      active: false,
      timeRemaining: 0,
      capacityDropKw: 20,
      batteryBoostRemaining: 0,
    };

    this.slots = [
      {
        id: 'floor-1',
        label: 'Indoor Floor 1',
        type: 'indoor',
        unlocked: true,
        unlockCost: 0,
        cropId: null,
        growth: 0,
        spectrum: 'standard',
        ecoUnlocked: false,
        pumpHealth: 100,
        isMismatch: false,
      },
      {
        id: 'floor-2',
        label: 'Indoor Floor 2',
        type: 'indoor',
        unlocked: true,
        unlockCost: 0,
        cropId: null,
        growth: 0,
        spectrum: 'standard',
        ecoUnlocked: false,
        pumpHealth: 100,
        isMismatch: false,
      },
      {
        id: 'floor-3',
        label: 'Indoor Floor 3',
        type: 'indoor',
        unlocked: false,
        unlockCost: 70,
        cropId: null,
        growth: 0,
        spectrum: 'standard',
        ecoUnlocked: false,
        pumpHealth: 100,
        isMismatch: false,
      },
      {
        id: 'plot-1',
        label: 'Sunlit Plot A',
        type: 'outdoor',
        unlocked: true,
        unlockCost: 0,
        cropId: null,
        growth: 0,
        spectrum: 'standard',
        ecoUnlocked: false,
        pumpHealth: 100,
        isMismatch: false,
      },
      {
        id: 'plot-2',
        label: 'Sunlit Plot B',
        type: 'outdoor',
        unlocked: true,
        unlockCost: 0,
        cropId: null,
        growth: 0,
        spectrum: 'standard',
        ecoUnlocked: false,
        pumpHealth: 100,
        isMismatch: false,
      },
    ];

    this.emitState();
  }

  public startGame(): void {
    if (this.screen === 'playing') return;
    this.resetRun('playing');
    this.emit('toast', { text: 'Welcome to Neon Harvest Tower! Follow Step 1 to begin.', tone: 'emerald' });
    this.emitState();
  }

  public getCurrentScenario() {
    return SCENARIOS[Math.min(this.scenarioIndex, SCENARIOS.length - 1)];
  }

  public getGridCapacityKw(): number {
    let cap = 48;
    if (this.unlockedModules.includes('solar')) {
      cap += 22;
    }
    if (this.gridSpike.active) {
      cap -= this.gridSpike.capacityDropKw;
    }
    if (this.gridSpike.batteryBoostRemaining > 0) {
      cap += 24;
    }
    return Math.max(16, cap);
  }

  public getLedLoadKw(): number {
    let total = 0;
    for (const slot of this.slots) {
      if (slot.type === 'indoor' && slot.unlocked && slot.cropId) {
        const crop = CROPS[slot.cropId];
        const spec = SPECTRUMS[slot.spectrum];
        total += Math.round(crop.baseKwIndoor * spec.kwMult);
      }
    }
    return total;
  }

  public isBrownout(): boolean {
    return this.getLedLoadKw() > this.getGridCapacityKw();
  }

  public getWaterSavedPct(): number {
    let sum = 0;
    let count = 0;
    for (const slot of this.slots) {
      if (slot.cropId) {
        const crop = CROPS[slot.cropId];
        sum += slot.type === 'indoor' ? crop.waterSavedPctIndoor : crop.waterSavedPctOutdoor;
        count++;
      }
    }
    let avg = count > 0
      ? sum / count
      : this.waterHistory.reduce((a, b) => a + b, 0) / Math.max(1, this.waterHistory.length);

    if (this.unlockedModules.includes('rainwater')) {
      avg = Math.min(98, avg + 12);
    }
    return Math.round(Math.max(30, Math.min(98, avg)));
  }

  public selectSlot(slotId: string): void {
    const slot = this.slots.find((s) => s.id === slotId);
    if (!slot) return;
    this.selectedSlotId = slotId;
    this.emitState();
  }

  public unlockSlot(slotId: string): boolean {
    const slot = this.slots.find((s) => s.id === slotId);
    if (!slot || slot.unlocked) return false;
    if (this.credits < slot.unlockCost) {
      this.emit('toast', { text: `Need ${slot.unlockCost} Credits to unlock ${slot.label}.`, tone: 'warn' });
      return false;
    }
    this.credits -= slot.unlockCost;
    slot.unlocked = true;
    this.emit('toast', { text: `${slot.label} unlocked! More vertical growing space!`, tone: 'emerald' });
    this.emit('sfx', 'upgrade');
    this.emitState();
    return true;
  }

  public plantCrop(slotId: string, cropId: CropId): boolean {
    const slot = this.slots.find((s) => s.id === slotId);
    if (!slot || !slot.unlocked) return false;
    if (slot.cropId) {
      this.emit('toast', { text: `${slot.label} already has a crop growing.`, tone: 'warn' });
      return false;
    }
    const crop = CROPS[cropId];
    if (this.credits < crop.plantCost) {
      this.emit('toast', { text: `Not enough Credits (${crop.plantCost}c needed).`, tone: 'warn' });
      return false;
    }

    this.credits -= crop.plantCost;
    slot.cropId = cropId;
    slot.growth = 0;
    slot.isMismatch = crop.idealSystem !== slot.type;

    this.emit('sfx', 'plant');
    this.emit('planted', { slotId, cropId, isMismatch: slot.isMismatch });

    if (slot.isMismatch) {
      this.emit('toast', {
        text:
          slot.type === 'indoor'
            ? `Heads up! ${crop.name} needs huge LED power indoors (${crop.baseKwIndoor} kW). Try it in a Sunlit Plot!`
            : `Heads up! ${crop.name} uses way more water outdoors. Try it inside the Aeroponic Tower!`,
        tone: 'warn',
      });
      this.triggerConceptOnce('wrong_system');
    } else if (slot.type === 'indoor') {
      this.triggerConceptOnce('aeroponics');
    } else {
      this.triggerConceptOnce('grains_sunlight');
    }

    // Advance tutorial steps
    if (this.tutorialStep === 0 && slot.type === 'indoor' && !slot.isMismatch) {
      this.tutorialStep = 1;
    } else if (this.tutorialStep === 1 && slot.type === 'outdoor' && !slot.isMismatch) {
      this.tutorialStep = 2;
    }

    this.emitState();
    return true;
  }

  public setSpectrum(slotId: string, spectrum: SpectrumId): boolean {
    const slot = this.slots.find((s) => s.id === slotId);
    if (!slot || slot.type !== 'indoor' || !slot.unlocked) return false;

    if (spectrum === 'eco' && !slot.ecoUnlocked) {
      const cost = SPECTRUMS.eco.upgradeCost;
      if (this.credits < cost) {
        this.emit('toast', { text: `Need ${cost} Credits to install Eco-Tuned LEDs.`, tone: 'warn' });
        return false;
      }
      this.credits -= cost;
      slot.ecoUnlocked = true;
      this.emit('sfx', 'upgrade');
      this.emit('toast', { text: `Eco-Tuned LEDs installed on ${slot.label}! -28% kW power!`, tone: 'emerald' });
    } else {
      this.emit('sfx', 'click');
    }

    slot.spectrum = spectrum;
    this.triggerConceptOnce('led_spectrum');

    if (this.tutorialStep === 2) {
      this.tutorialStep = 3;
    }

    this.emitState();
    return true;
  }

  public dimAllIndoorFloors(): void {
    let changed = false;
    for (const slot of this.slots) {
      if (slot.type === 'indoor' && slot.unlocked && slot.cropId && slot.spectrum !== 'dim') {
        slot.spectrum = 'dim';
        changed = true;
      }
    }
    if (changed) {
      this.emit('sfx', 'click');
      this.emit('toast', { text: 'Tower LEDs dimmed to protect the city power grid!', tone: 'emerald' });
      this.emitState();
    }
  }

  public activateBatteryBoost(): boolean {
    const cost = 20;
    if (this.credits < cost) {
      this.emit('toast', { text: `Need ${cost} Credits for Emergency Battery Boost.`, tone: 'warn' });
      return false;
    }
    this.credits -= cost;
    this.gridSpike.batteryBoostRemaining = 14;
    this.emit('sfx', 'upgrade');
    this.emit('toast', { text: 'Backup Battery online! +24 kW capacity for 14s.', tone: 'emerald' });
    this.emitState();
    return true;
  }

  public tuneUpSlot(slotId: string): boolean {
    const slot = this.slots.find((s) => s.id === slotId);
    if (!slot || slot.type !== 'indoor' || !slot.unlocked) return false;
    const cost = 12;
    if (slot.pumpHealth >= 98) {
      this.emit('toast', { text: `${slot.label} pumps are already at peak condition.`, tone: 'emerald' });
      return false;
    }
    if (this.credits < cost) {
      this.emit('toast', { text: `Need ${cost} Credits for Pump Tune-Up.`, tone: 'warn' });
      return false;
    }
    const wasPreventative = slot.pumpHealth >= 40;
    this.credits -= cost;
    slot.pumpHealth = 100;
    this.emit('sfx', 'maint');
    if (wasPreventative) {
      this.satisfaction = Math.min(100, this.satisfaction + 2);
      this.score += 15;
      this.emit('toast', { text: `Preventative Tune-Up complete on ${slot.label}! +2% Satisfaction.`, tone: 'emerald' });
    } else {
      this.emit('toast', { text: `${slot.label} misting pumps repaired to 100%!`, tone: 'emerald' });
    }
    this.emitState();
    return true;
  }

  public harvestSlot(slotId: string): boolean {
    const slot = this.slots.find((s) => s.id === slotId);
    if (!slot || !slot.cropId || slot.growth < 1) return false;

    const crop = CROPS[slot.cropId];
    const classroomMult = this.unlockedModules.includes('classroom') ? 1.2 : 1.0;
    const mismatchMult = slot.isMismatch ? 0.5 : 1.0;

    const calories = Math.round(crop.caloriesYield * mismatchMult * classroomMult);
    const creditsEarned = Math.round(crop.creditsYield * mismatchMult * classroomMult);
    const satGain = slot.isMismatch ? 0 : crop.satisfactionBonus;

    this.foodSecurity += calories;
    this.credits += creditsEarned;
    this.satisfaction = Math.min(100, this.satisfaction + satGain);
    this.deliveriesCompleted += 1;
    this.score += calories + creditsEarned;

    const waterPct = slot.type === 'indoor' ? crop.waterSavedPctIndoor : crop.waterSavedPctOutdoor;
    this.waterHistory.push(waterPct);
    if (this.waterHistory.length > 8) this.waterHistory.shift();

    const harvestedCropId = slot.cropId;
    const wasMismatch = slot.isMismatch;
    slot.cropId = null;
    slot.growth = 0;
    slot.isMismatch = false;

    if (this.tutorialStep === 2 || this.tutorialStep === 3) {
      this.tutorialStep = 4;
    }

    this.emit('sfx', 'harvest');
    this.emit('harvested', {
      slotId,
      cropId: harvestedCropId,
      calories,
      credits: creditsEarned,
      isMismatch: wasMismatch,
    } as HarvestEventPayload);

    this.emit('toast', {
      text: `Drone delivered ${crop.shortName}! +${calories} Food • +${creditsEarned} Credits`,
      tone: wasMismatch ? 'warn' : 'emerald',
    });

    this.checkMilestones();
    this.emitState();
    return true;
  }

  public hostSchoolVisit(): boolean {
    if (this.schoolVisitCooldown > 0) {
      this.emit('toast', {
        text: `Next School Visit ready in ${Math.ceil(this.schoolVisitCooldown)}s.`,
        tone: 'warn',
      });
      return false;
    }
    const cost = 20;
    if (this.credits < cost) {
      this.emit('toast', { text: `Need ${cost} Credits to host a School Visit.`, tone: 'warn' });
      return false;
    }

    this.credits -= cost;
    this.satisfaction = Math.min(100, this.satisfaction + 12);
    this.score += 45;
    this.schoolVisitCooldown = this.unlockedModules.includes('classroom') ? 18 : 26;

    this.emit('sfx', 'upgrade');
    this.emit('schoolVisit');
    this.emit('toast', { text: 'Students toured the glass tower! +12% District Satisfaction!', tone: 'magenta' });
    this.triggerConceptOnce('school_visit');
    this.checkMilestones();
    this.emitState();
    return true;
  }

  public installRooftopModule(moduleId: RooftopModuleId): boolean {
    if (this.unlockedModules.includes(moduleId)) return false;
    const def = ROOFTOP_MODULES[moduleId];
    if (this.satisfaction < def.requiredSatisfaction) {
      this.emit('toast', {
        text: `Reach ${def.requiredSatisfaction}% Satisfaction (host School Visits!) to unlock ${def.name}.`,
        tone: 'warn',
      });
      return false;
    }
    if (this.credits < def.cost) {
      this.emit('toast', { text: `Need ${def.cost} Credits to install ${def.name}.`, tone: 'warn' });
      return false;
    }

    this.credits -= def.cost;
    this.unlockedModules.push(moduleId);
    this.score += 120;
    this.emit('sfx', 'upgrade');
    this.emit('toast', { text: `Installed ${def.name} on the Tower Roof!`, tone: 'emerald' });
    this.checkMilestones();
    this.emitState();
    return true;
  }

  public skipTutorial(): void {
    this.tutorialStep = 4;
    this.emitState();
  }

  public triggerGridSpike(): void {
    if (this.gridSpike.active) return;
    this.gridSpike.active = true;
    this.gridSpike.timeRemaining = 16;
    this.gridSpike.capacityDropKw = 20;
    this.emit('sfx', 'alert');
    this.emit('gridSpikeStarted');
    this.emit('toast', { text: 'GRID SPIKE! City power capacity dropped by 20 kW!', tone: 'warn' });
    this.triggerConceptOnce('grid_spike');
    this.emitState();
  }

  public tick(dtSeconds: number): void {
    if (this.screen !== 'playing' || this.paused) return;
    const dt = Math.min(0.25, Math.max(0, dtSeconds)) * this.speedMultiplier;
    if (dt <= 0) return;

    this.elapsedSeconds += dt;

    if (this.schoolVisitCooldown > 0) {
      this.schoolVisitCooldown = Math.max(0, this.schoolVisitCooldown - dt);
    }

    // Grid Spike lifecycle
    if (this.gridSpike.batteryBoostRemaining > 0) {
      this.gridSpike.batteryBoostRemaining = Math.max(0, this.gridSpike.batteryBoostRemaining - dt);
    }

    if (this.gridSpike.active) {
      this.gridSpike.timeRemaining -= dt;
      if (this.gridSpike.timeRemaining <= 0) {
        this.gridSpike.active = false;
        this.gridSpike.timeRemaining = 0;
        this.nextGridSpikeTimer = 38;
        this.emit('toast', { text: 'Grid Spike cleared! Normal power capacity restored.', tone: 'emerald' });
        // Automatically restore dimmed floors to eco or standard
        for (const slot of this.slots) {
          if (slot.type === 'indoor' && slot.spectrum === 'dim') {
            slot.spectrum = slot.ecoUnlocked ? 'eco' : 'standard';
          }
        }
      }
    } else if (this.scenarioIndex >= 1 || this.elapsedSeconds > 40) {
      this.nextGridSpikeTimer -= dt;
      if (this.nextGridSpikeTimer <= 0 && this.getLedLoadKw() > 0) {
        this.triggerGridSpike();
      }
    }

    const brownout = this.isBrownout();
    const rainwaterMult = this.unlockedModules.includes('rainwater') ? 0.65 : 1.0;

    for (const slot of this.slots) {
      if (!slot.unlocked || !slot.cropId) continue;
      const crop = CROPS[slot.cropId];

      let rate = 1 / crop.growSeconds;

      if (slot.type === 'indoor') {
        const spec = SPECTRUMS[slot.spectrum];
        rate *= spec.speedMult;

        // Pump wear during active growth
        if (slot.growth < 1) {
          slot.pumpHealth = Math.max(10, slot.pumpHealth - dt * 1.45 * rainwaterMult);
          if (slot.pumpHealth < 55 && !this.maintConceptTriggered) {
            this.maintConceptTriggered = true;
            this.triggerConceptOnce('maintenance');
          }
        }

        if (slot.pumpHealth < 40) {
          rate *= 0.55;
        }
        if (brownout) {
          rate *= 0.35;
        }
      }

      if (slot.isMismatch) {
        rate *= 0.72;
      }

      const prevGrowth = slot.growth;
      slot.growth = Math.min(1, slot.growth + rate * dt);
      if (prevGrowth < 1 && slot.growth >= 1) {
        this.emit('sfx', 'mist');
      }
    }

    this.emitState();
  }

  private triggerConceptOnce(conceptId: ConceptId): void {
    if (this.seenConcepts.has(conceptId)) return;
    this.seenConcepts.add(conceptId);
    this.emit('conceptTriggered', conceptId);
  }

  private checkMilestones(): void {
    if (!this.rooftopConceptTriggered && this.satisfaction >= 60) {
      this.rooftopConceptTriggered = true;
      this.triggerConceptOnce('rooftop_modules');
    }

    if (this.endlessMode) return;
    const scenario = this.getCurrentScenario();
    const waterOk = this.getWaterSavedPct() >= scenario.minWaterSaved;
    const foodOk = this.foodSecurity >= scenario.targetFood;
    const satOk = this.satisfaction >= scenario.targetSatisfaction;
    const modOk = this.unlockedModules.length >= scenario.requiredModules;

    if (foodOk && satOk && waterOk && modOk) {
      const completed = scenario;
      if (this.scenarioIndex < SCENARIOS.length - 1) {
        this.scenarioIndex += 1;
        this.credits += 45;
        this.emit('sfx', 'upgrade');
        this.emit('scenarioCleared', {
          completed,
          next: this.getCurrentScenario(),
          allDone: false,
        });
      } else {
        this.endlessMode = true;
        this.score += 500;
        this.emit('sfx', 'upgrade');
        this.emit('scenarioCleared', {
          completed,
          next: null,
          allDone: true,
        });
      }
    }
  }

  public getSnapshot(): SimStateSnapshot {
    const scenario = this.getCurrentScenario();
    return {
      screen: this.screen,
      paused: this.paused,
      speedMultiplier: this.speedMultiplier,
      elapsedSeconds: Number(this.elapsedSeconds.toFixed(2)),
      scenarioIndex: this.scenarioIndex,
      scenarioName: this.endlessMode ? 'Endless Sustainable Hub' : scenario.name,
      endlessMode: this.endlessMode,
      score: this.score,
      lives: this.lives,
      waterSavedPct: this.getWaterSavedPct(),
      ledLoadKw: this.getLedLoadKw(),
      gridCapacityKw: this.getGridCapacityKw(),
      isBrownout: this.isBrownout(),
      foodSecurity: this.foodSecurity,
      targetFood: scenario.targetFood,
      satisfaction: Math.round(this.satisfaction),
      credits: this.credits,
      deliveriesCompleted: this.deliveriesCompleted,
      schoolVisitCooldown: Math.ceil(this.schoolVisitCooldown),
      selectedSlotId: this.selectedSlotId,
      tutorialStep: this.tutorialStep,
      slots: this.slots.map((s) => ({ ...s })),
      unlockedModules: [...this.unlockedModules],
      gridSpike: { ...this.gridSpike },
      player: {
        selectedSlotId: this.selectedSlotId,
        deliveries: this.deliveriesCompleted,
        credits: this.credits,
      },
    };
  }

  private emitState(): void {
    this.emit('stateChanged', this.getSnapshot());
  }
}
