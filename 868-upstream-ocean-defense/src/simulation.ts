import EventEmitter from 'eventemitter3';
import {
  BASE_QUARTER_INCOME,
  createInitialGrants,
  EDU_POPUPS,
  INITIAL_OCEAN_PLASTIC_PCT,
  MAX_QUARTERS,
  QUARTER_DURATION_SEC,
  SEASON_NAMES,
  STARTING_BUDGET,
  STORM_QUARTERS,
  TOOLS,
  VICTORY_TONS_GOAL,
} from './config';
import { createInitialSlots, RIVERS, sampleRiverPoint } from './mapData';
import {
  DebrisParticle,
  EduPopup,
  FloatingText,
  GameScreen,
  GameStateSnapshot,
  GrantMilestone,
  PlacementSlot,
  RippleEffect,
  ToolId,
} from './types';

export interface SimEvents {
  stateChanged: () => void;
  sfx: (name: 'place' | 'collect' | 'click' | 'error' | 'storm' | 'grant' | 'victory') => void;
  eduPopup: (popup: EduPopup) => void;
  grantBanner: (text: string) => void;
  campaignEnd: (won: boolean, stars: number) => void;
}

const MACRO_COLORS = ['#fb7185', '#fbbf24', '#f8fafc', '#38bdf8', '#fb923c'];
const MACRO_SHAPES: Array<'bottle' | 'bag' | 'wrapper'> = ['bottle', 'bag', 'wrapper'];

export class WatershedSimulation extends EventEmitter<SimEvents> {
  screen: GameScreen = 'title';
  budget = STARTING_BUDGET;
  totalSpent = 0;
  upstreamSpent = 0;
  oceanSpent = 0;
  tonsPrevented = 0;
  tonsEscaped = 0;
  oceanPlasticPct = INITIAL_OCEAN_PLASTIC_PCT;
  quarter = 1;
  quarterTimer = QUARTER_DURATION_SEC;
  simTime = 0;
  speedMultiplier = 1;
  paused = false;
  modalPaused = false;

  stormWarning = false;
  stormActive = false;
  stormIntensity = 0; // 0..1 smooth visual ramp

  tutorialStep = 0; // 0 = off, 1 = place interceptor, 2 = place municipal, 3 = ready tip
  selectedTool: ToolId | null = null;

  slots: PlacementSlot[] = createInitialSlots();
  debris: DebrisParticle[] = [];
  floatingTexts: FloatingText[] = [];
  ripples: RippleEffect[] = [];
  grants: GrantMilestone[] = createInitialGrants();

  private shownPopups = new Set<string>();
  private spawnAccum: Record<string, number> = {};
  private nextDebrisId = 1;
  private rngState = 1337;
  private collectSfxCooldown = 0;

  constructor() {
    super();
    this.seedAmbientDebris();
  }

  private rand(): number {
    // Deterministic Lehmer PRNG for reproducible simulation
    this.rngState = (this.rngState * 48271) % 2147483647;
    return (this.rngState - 1) / 2147483646;
  }

  private seedAmbientDebris(): void {
    this.debris = [];
    for (const river of RIVERS) {
      this.spawnAccum[river.id] = 0;
      for (let i = 0; i < 4; i++) {
        const t = 0.1 + i * 0.22;
        const pos = sampleRiverPoint(river, t);
        this.debris.push({
          id: this.nextDebrisId++,
          kind: 'macro',
          riverId: river.id,
          t,
          x: pos.x,
          y: pos.y + (this.rand() - 0.5) * 10,
          vx: 0,
          vy: 0,
          size: 5 + this.rand() * 3,
          color: MACRO_COLORS[Math.floor(this.rand() * MACRO_COLORS.length)],
          shape: MACRO_SHAPES[Math.floor(this.rand() * MACRO_SHAPES.length)],
          rotation: this.rand() * Math.PI * 2,
          vRot: (this.rand() - 0.5) * 2.2,
          tons: 1.6,
          age: 0,
          caught: false,
        });
      }
    }
    // Seed a few dispersed micro-plastics in the open ocean so the contrast is visible right away
    for (let i = 0; i < 22; i++) {
      this.debris.push({
        id: this.nextDebrisId++,
        kind: 'micro',
        riverId: 'ocean',
        t: 1,
        x: 880 + this.rand() * 370,
        y: 85 + this.rand() * 550,
        vx: 5 + this.rand() * 9,
        vy: (this.rand() - 0.5) * 10,
        size: 1.9 + this.rand() * 1.4,
        color: MACRO_COLORS[Math.floor(this.rand() * MACRO_COLORS.length)],
        shape: 'speck',
        rotation: 0,
        vRot: 0,
        tons: 0.35,
        age: this.rand() * 15,
        caught: false,
      });
    }
  }

  startCampaign(showTutorial = true): void {
    this.screen = 'playing';
    this.budget = STARTING_BUDGET;
    this.totalSpent = 0;
    this.upstreamSpent = 0;
    this.oceanSpent = 0;
    this.tonsPrevented = 0;
    this.tonsEscaped = 0;
    this.oceanPlasticPct = INITIAL_OCEAN_PLASTIC_PCT;
    this.quarter = 1;
    this.quarterTimer = QUARTER_DURATION_SEC;
    this.speedMultiplier = 1;
    this.paused = false;
    this.modalPaused = false;
    this.stormWarning = false;
    this.stormActive = false;
    this.stormIntensity = 0;
    this.slots = createInitialSlots();
    this.grants = createInitialGrants();
    this.floatingTexts = [];
    this.ripples = [];
    this.shownPopups.clear();
    this.rngState = 1337;
    this.seedAmbientDebris();

    this.tutorialStep = showTutorial ? 1 : 0;
    this.selectedTool = showTutorial ? 'interceptor' : null;
    this.emit('stateChanged');
  }

  selectTool(tool: ToolId | null): void {
    if (this.screen !== 'playing') return;
    this.selectedTool = this.selectedTool === tool ? null : tool;
    this.emit('sfx', 'click');
    this.emit('stateChanged');
  }

  skipTutorial(): void {
    this.tutorialStep = 0;
    this.emit('sfx', 'click');
    this.emit('stateChanged');
  }

  advanceTutorialFinal(): void {
    if (this.tutorialStep === 3) {
      this.tutorialStep = 0;
      this.emit('sfx', 'click');
      this.emit('stateChanged');
    }
  }

  getUpkeepPerQuarter(): number {
    let total = 0;
    for (const s of this.slots) {
      if (s.builtTool) {
        const cfg = TOOLS[s.builtTool];
        total += cfg.upkeep * (s.level === 2 ? 1.5 : 1);
      }
    }
    return Math.round(total);
  }

  getRoiTonsPer1k(): number {
    if (this.totalSpent <= 0) return 0;
    return (this.tonsPrevented / this.totalSpent) * 1000;
  }

  getNextGrant(): GrantMilestone | null {
    return this.grants.find((g) => !g.claimed) ?? null;
  }

  getPackagingReductionFactor(): number {
    let levelSum = 0;
    for (const s of this.slots) {
      if (s.builtTool === 'packaging') {
        levelSum += s.level;
      }
    }
    // Each level reduces watershed-wide plastic generation by ~18% (capped at 62% total reduction)
    return Math.max(0.38, 1 - levelSum * 0.18);
  }

  getRiverReductionFactor(riverId: string): number {
    const urban = this.slots.find((s) => s.type === 'urban' && s.riverId === riverId);
    let factor = this.getPackagingReductionFactor();
    if (urban && urban.builtTool === 'municipal') {
      factor *= urban.level >= 2 ? 0.30 : 0.55;
    }
    return factor;
  }

  canPlaceAtSlot(slot: PlacementSlot, tool: ToolId): { ok: boolean; cost: number; isUpgrade: boolean; reason?: string } {
    const cfg = TOOLS[tool];
    if (slot.type !== cfg.slotType) {
      return { ok: false, cost: cfg.cost, isUpgrade: false, reason: 'Wrong zone' };
    }
    if (slot.builtTool === null) {
      if (this.budget < cfg.cost) {
        return { ok: false, cost: cfg.cost, isUpgrade: false, reason: 'Need more budget' };
      }
      return { ok: true, cost: cfg.cost, isUpgrade: false };
    }
    if (slot.builtTool === tool && slot.level < 2) {
      if (this.budget < cfg.upgradeCost) {
        return { ok: false, cost: cfg.upgradeCost, isUpgrade: true, reason: 'Need more budget' };
      }
      return { ok: true, cost: cfg.upgradeCost, isUpgrade: true };
    }
    return { ok: false, cost: 0, isUpgrade: false, reason: 'Max level' };
  }

  placeAtSlot(slotId: string, explicitTool?: ToolId): boolean {
    if (this.screen !== 'playing') return false;
    const slot = this.slots.find((s) => s.id === slotId);
    if (!slot) return false;

    const tool = explicitTool ?? this.selectedTool;
    if (!tool) {
      // Auto-select the matching tool for this slot so players can tap directly
      const matching = (Object.keys(TOOLS) as ToolId[]).find((id) => TOOLS[id].slotType === slot.type) ?? null;
      if (matching) {
        this.selectedTool = matching;
        this.emit('sfx', 'click');
        this.emit('stateChanged');
      }
      return false;
    }

    const check = this.canPlaceAtSlot(slot, tool);
    if (!check.ok) {
      this.emit('sfx', 'error');
      this.addFloatingText(slot.x, slot.y - 24, check.reason ?? 'Cannot place', '#fb7185');
      return false;
    }

    const cfg = TOOLS[tool];
    this.budget -= check.cost;
    this.totalSpent += check.cost;
    if (tool === 'ocean_boom') {
      this.oceanSpent += check.cost;
    } else {
      this.upstreamSpent += check.cost;
    }

    slot.builtTool = tool;
    slot.level = check.isUpgrade ? 2 : 1;
    slot.pulseTimer = 1.0;

    this.emit('sfx', 'place');
    this.addFloatingText(
      slot.x,
      slot.y - 26,
      check.isUpgrade ? `Upgraded Lv2! -$${check.cost}` : `${cfg.shortName} -$${check.cost}`,
      cfg.accentColor
    );

    this.ripples.push({
      x: slot.x,
      y: slot.y,
      radius: 12,
      maxRadius: tool === 'packaging' ? 240 : 75,
      color: cfg.accentColor,
      life: 0,
      maxLife: tool === 'packaging' ? 1.1 : 0.65,
    });

    // Advance interactive tutorial steps
    if (this.tutorialStep === 1 && tool === 'interceptor') {
      this.tutorialStep = 2;
      this.selectedTool = 'municipal';
      this.triggerEduPopup('interceptor_first');
    } else if (this.tutorialStep === 2 && tool === 'municipal') {
      this.tutorialStep = 3;
      this.triggerEduPopup('municipal_first');
    } else {
      // Auto-trigger educational pop-ups on first deployment of each system
      if (tool === 'interceptor') this.triggerEduPopup('interceptor_first');
      if (tool === 'municipal') this.triggerEduPopup('municipal_first');
      if (tool === 'packaging') this.triggerEduPopup('packaging_first');
      if (tool === 'ocean_boom') this.triggerEduPopup('ocean_boom_first');
    }

    this.emit('stateChanged');
    return true;
  }

  triggerEduPopup(key: string, force = false): void {
    const popup = EDU_POPUPS[key];
    if (!popup) return;
    if (!force && this.shownPopups.has(key)) return;
    this.shownPopups.add(key);
    this.modalPaused = true;
    this.emit('eduPopup', popup);
    this.emit('stateChanged');
  }

  dismissEduPopup(): void {
    if (this.modalPaused) {
      this.modalPaused = false;
      this.emit('sfx', 'click');
      this.emit('stateChanged');
    }
  }

  private addFloatingText(x: number, y: number, text: string, color: string): void {
    this.floatingTexts.push({ x, y, text, color, life: 0, maxLife: 1.45 });
  }

  update(rawDt: number): void {
    const clampedDt = Math.min(rawDt, 0.05);
    this.simTime += clampedDt;

    if (this.screen === 'title') {
      // Animate ambient water & debris gently on the live title map
      this.updateDebris(clampedDt * 0.65, false);
      return;
    }

    if (this.screen !== 'playing' || this.paused || this.modalPaused) {
      return;
    }

    const dt = clampedDt * this.speedMultiplier;
    if (this.collectSfxCooldown > 0) this.collectSfxCooldown -= clampedDt;

    // Quarter timer & storm surge logic
    this.quarterTimer -= dt;
    const isStormQuarter = STORM_QUARTERS.has(this.quarter);
    const nextIsStorm = STORM_QUARTERS.has(this.quarter + 1);

    // Warning 5 seconds before storm quarter starts
    if (!this.stormWarning && nextIsStorm && this.quarterTimer <= 5.2) {
      this.stormWarning = true;
      this.emit('sfx', 'storm');
      this.triggerEduPopup('storm_surge');
    }

    this.stormActive = isStormQuarter && this.quarterTimer > 2.5;
    if (this.stormActive) {
      this.stormWarning = false;
      this.stormIntensity = Math.min(1, this.stormIntensity + dt * 1.4);
    } else {
      this.stormIntensity = Math.max(0, this.stormIntensity - dt * 1.1);
    }

    // Spawn & update debris
    this.spawnRiverDebris(dt);
    this.updateDebris(dt, true);
    this.updateSlots(dt);
    this.updateEffects(dt);
    this.checkGrants();

    // Quarter rollover
    if (this.quarterTimer <= 0) {
      this.completeQuarter();
    }

    // Check loss condition
    if (this.oceanPlasticPct >= 100) {
      this.oceanPlasticPct = 100;
      this.finishCampaign(false);
    }
  }

  private completeQuarter(): void {
    const upkeep = this.getUpkeepPerQuarter();
    const netIncome = BASE_QUARTER_INCOME - upkeep;
    this.budget = Math.max(0, this.budget + netIncome);
    if (upkeep > 0) {
      this.totalSpent += upkeep;
      // Approximate split of upkeep into ocean vs upstream spend
      for (const s of this.slots) {
        if (!s.builtTool) continue;
        const cost = TOOLS[s.builtTool].upkeep * (s.level === 2 ? 1.5 : 1);
        if (s.builtTool === 'ocean_boom') this.oceanSpent += cost;
        else this.upstreamSpent += cost;
      }
    }

    if (this.quarter >= MAX_QUARTERS) {
      this.finishCampaign(true);
      return;
    }

    this.quarter += 1;
    this.quarterTimer = QUARTER_DURATION_SEC;
    if (STORM_QUARTERS.has(this.quarter)) {
      this.stormActive = true;
      this.stormWarning = false;
      this.emit('sfx', 'storm');
    }
    this.addFloatingText(
      640,
      120,
      `Quarter ${this.quarter}: +$${BASE_QUARTER_INCOME} funding (-$${upkeep} upkeep)`,
      '#4ade80'
    );
    this.emit('stateChanged');
  }

  private checkGrants(): void {
    for (const grant of this.grants) {
      if (!grant.claimed && this.tonsPrevented >= grant.targetTons) {
        grant.claimed = true;
        this.budget += grant.bonus;
        this.emit('sfx', 'grant');
        this.emit('grantBanner', `🏆 ${grant.title} Unlocked! +$${grant.bonus} Funding`);
        this.addFloatingText(640, 220, `GRANT BONUS +$${grant.bonus}!`, '#4ade80');
        this.triggerEduPopup('grant_bonus');
        this.emit('stateChanged');
      }
    }
  }

  private finishCampaign(won: boolean): void {
    this.screen = 'gameover';
    this.stormActive = false;
    this.stormWarning = false;
    let stars = 1;
    if (won) {
      if (this.oceanPlasticPct <= 35 && this.tonsPrevented >= 260) stars = 3;
      else if (this.oceanPlasticPct <= 60) stars = 2;
      this.emit('sfx', 'victory');
    } else {
      stars = 0;
      this.emit('sfx', 'error');
    }
    this.emit('campaignEnd', won, stars);
    this.emit('stateChanged');
  }

  private spawnRiverDebris(dt: number): void {
    const stormMult = this.stormActive ? 2.25 : 1.0;
    for (const river of RIVERS) {
      const reduction = this.getRiverReductionFactor(river.id);
      const rawRate = river.baseRate * stormMult;
      const effectiveRate = rawRate * reduction;

      // Credit upstream prevented tons continuously from municipal + packaging source reduction!
      const preventedRate = rawRate - effectiveRate;
      if (preventedRate > 0) {
        this.tonsPrevented += preventedRate * 1.6 * dt;
      }

      this.spawnAccum[river.id] = (this.spawnAccum[river.id] ?? 0) + effectiveRate * dt;
      while (this.spawnAccum[river.id] >= 1) {
        this.spawnAccum[river.id] -= 1;
        const startPos = sampleRiverPoint(river, 0.04);
        this.debris.push({
          id: this.nextDebrisId++,
          kind: 'macro',
          riverId: river.id,
          t: 0.04,
          x: startPos.x,
          y: startPos.y + (this.rand() - 0.5) * (river.width * 0.45),
          vx: 0,
          vy: 0,
          size: 5 + this.rand() * 3.2,
          color: MACRO_COLORS[Math.floor(this.rand() * MACRO_COLORS.length)],
          shape: MACRO_SHAPES[Math.floor(this.rand() * MACRO_SHAPES.length)],
          rotation: this.rand() * Math.PI * 2,
          vRot: (this.rand() - 0.5) * 2.5,
          tons: 1.6,
          age: 0,
          caught: false,
        });
      }
    }
  }

  private updateDebris(dt: number, gameplayActive: boolean): void {
    const flowSpeed = this.stormActive ? 0.21 : 0.115;
    const spawnedMicros: DebrisParticle[] = [];

    for (const p of this.debris) {
      if (p.caught) continue;
      p.age += dt;
      p.rotation += p.vRot * dt;

      if (p.kind === 'macro') {
        const river = RIVERS.find((r) => r.id === p.riverId);
        if (!river) {
          p.caught = true;
          continue;
        }
        const prevT = p.t;
        p.t += flowSpeed * dt;
        const pos = sampleRiverPoint(river, Math.min(1, p.t));
        const wobble = Math.sin(p.age * 4 + p.id) * (river.width * 0.16);
        p.x = pos.x;
        p.y = pos.y + wobble;

        // Check river-mouth solar interceptor capture near t ~ 0.84
        if (gameplayActive && prevT < 0.84 && p.t >= 0.84) {
          const mouthSlot = this.slots.find((s) => s.id === river.mouthSlotId);
          if (mouthSlot && mouthSlot.builtTool === 'interceptor') {
            const baseCatch = mouthSlot.level >= 2 ? 0.95 : 0.82;
            const stormPenalty = this.stormActive ? (mouthSlot.level >= 2 ? 0.05 : 0.22) : 0;
            const catchProb = baseCatch - stormPenalty;
            if (this.rand() < catchProb) {
              p.caught = true;
              mouthSlot.caughtTons += p.tons;
              this.tonsPrevented += p.tons;
              if (this.collectSfxCooldown <= 0) {
                this.emit('sfx', 'collect');
                this.collectSfxCooldown = 0.22;
              }
              if (this.rand() < 0.28) {
                this.addFloatingText(mouthSlot.x, mouthSlot.y - 24, `+${p.tons.toFixed(1)}t`, '#2dd4bf');
              }
              continue;
            }
          }
        }

        // Escaped past river mouth into open ocean -> fractures into dispersed micro-plastic confetti!
        if (p.t >= 1.0) {
          p.caught = true;
          if (gameplayActive) {
            this.tonsEscaped += p.tons;
            this.oceanPlasticPct = Math.min(100, this.oceanPlasticPct + p.tons * 0.48);
          }
          const shardCount = 4;
          for (let i = 0; i < shardCount; i++) {
            const angle = (this.rand() - 0.5) * 1.4;
            const speed = 12 + this.rand() * 18;
            spawnedMicros.push({
              id: this.nextDebrisId++,
              kind: 'micro',
              riverId: 'ocean',
              t: 1,
              x: p.x + (this.rand() - 0.5) * 14,
              y: p.y + (this.rand() - 0.5) * 18,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed,
              size: 1.8 + this.rand() * 1.3,
              color: p.color,
              shape: 'speck',
              rotation: 0,
              vRot: 0,
              tons: p.tons / shardCount,
              age: 0,
              caught: false,
            });
          }
        }
      } else {
        // Dispersed micro-plastic drifting in open ocean currents toward the Pacific Gyre
        const swirlY = Math.sin(p.age * 0.7 + p.x * 0.015) * 8;
        p.x += p.vx * dt;
        p.y += (p.vy + swirlY) * dt;

        // Check Open-Ocean Booms (intentionally modest sweep radius & low catch rate -> low ROI!)
        if (gameplayActive) {
          for (const slot of this.slots) {
            if (slot.builtTool !== 'ocean_boom') continue;
            const bx = slot.x + Math.sin(slot.patrolPhase) * 32;
            const by = slot.y + Math.cos(slot.patrolPhase * 0.7) * 38;
            const dx = p.x - bx;
            const dy = p.y - by;
            const radius = slot.level >= 2 ? 46 : 36;
            if (dx * dx + dy * dy < radius * radius) {
              const catchChance = slot.level >= 2 ? 0.38 : 0.24;
              if (this.rand() < catchChance) {
                p.caught = true;
                slot.caughtTons += p.tons;
                this.tonsPrevented += p.tons;
                this.oceanPlasticPct = Math.max(0, this.oceanPlasticPct - p.tons * 0.28);
                break;
              }
            }
          }
        }

        // Remove if drifted off-screen or aged out
        if (p.x > 1300 || p.y < 20 || p.y > 700 || p.age > 28) {
          p.caught = true;
        }
      }
    }

    if (spawnedMicros.length > 0) {
      this.debris.push(...spawnedMicros);
    }

    // Cap particle count for smooth 60fps on mobile devices
    if (this.debris.length > 260) {
      this.debris = this.debris.filter((d) => !d.caught).slice(-220);
    } else {
      this.debris = this.debris.filter((d) => !d.caught);
    }
  }

  private updateSlots(dt: number): void {
    const wheelRate = this.stormActive ? 6.5 : 3.2;
    for (const s of this.slots) {
      if (s.builtTool === 'interceptor') {
        s.wheelAngle += wheelRate * dt;
      } else if (s.builtTool === 'ocean_boom') {
        s.patrolPhase += dt * 0.75;
      }
      if (s.pulseTimer > 0) {
        s.pulseTimer = Math.max(0, s.pulseTimer - dt * 1.8);
      }
    }
  }

  private updateEffects(dt: number): void {
    for (const ft of this.floatingTexts) {
      ft.life += dt;
      ft.y -= 26 * dt;
    }
    this.floatingTexts = this.floatingTexts.filter((ft) => ft.life < ft.maxLife);

    for (const rp of this.ripples) {
      rp.life += dt;
      const p = rp.life / rp.maxLife;
      rp.radius = 12 + (rp.maxRadius - 12) * (1 - Math.pow(1 - p, 3));
    }
    this.ripples = this.ripples.filter((rp) => rp.life < rp.maxLife);
  }

  getSeasonLabel(): string {
    const season = SEASON_NAMES[(this.quarter - 1) % SEASON_NAMES.length];
    return `Q${this.quarter} / ${MAX_QUARTERS} • ${season}`;
  }

  getSnapshot(): GameStateSnapshot {
    const deployedCount = this.slots.filter((s) => s.builtTool !== null).length;
    return {
      screen: this.screen,
      score: Math.round(this.tonsPrevented),
      lives: Math.max(0, Math.round(100 - this.oceanPlasticPct)),
      budget: Math.round(this.budget),
      tonsPrevented: Number(this.tonsPrevented.toFixed(1)),
      tonsEscaped: Number(this.tonsEscaped.toFixed(1)),
      roiTonsPer1k: Number(this.getRoiTonsPer1k().toFixed(1)),
      oceanPlasticPct: Math.round(this.oceanPlasticPct),
      quarter: this.quarter,
      maxQuarters: MAX_QUARTERS,
      stormActive: this.stormActive,
      stormWarning: this.stormWarning,
      tutorialStep: this.tutorialStep,
      paused: this.paused || this.modalPaused,
      deployedCount,
      player: {
        selectedTool: this.selectedTool,
        upstreamSpent: Math.round(this.upstreamSpent),
        oceanSpent: Math.round(this.oceanSpent),
      },
    };
  }
}

export { VICTORY_TONS_GOAL };
