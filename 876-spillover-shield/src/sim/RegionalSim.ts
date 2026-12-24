import { CONCEPTS, MILESTONES, TOOLS } from '../data/education';
import {
  ActionResult,
  ConceptId,
  MilestoneId,
  RegionalMetrics,
  TileCell,
  TileKind,
  ToolId,
} from '../types';

export const GRID_COLS = 9;
export const GRID_ROWS = 7;

const NW_HABITAT_KEYS = new Set(['1,1', '1,2']);
const NE_HABITAT_KEYS = new Set(['7,1', '7,2']);

export class RegionalSim {
  public grid: TileCell[][] = [];
  public budget = 240;
  public selectedTool: ToolId = 'forest_buffer';
  public achievedMilestones = new Set<MilestoneId>();
  public seenConcepts = new Set<ConceptId>();
  public won = false;
  public sandboxContinue = false;
  public incomeTimer = 0;
  public elapsedSeconds = 0;
  public actionsTaken = 0;
  public metrics: RegionalMetrics;

  constructor() {
    this.metrics = this.emptyMetrics();
    this.reset();
  }

  private emptyMetrics(): RegionalMetrics {
    return {
      spilloverRisk: 90,
      foodSupply: 86,
      wildlifeHealth: 32,
      budget: 240,
      incomePerTick: 20,
      corridorConnected: false,
      cleanFarmCount: 0,
      factoryFarmCount: 4,
      forestBufferCount: 0,
      clinicCount: 0,
      sustainableFarmCount: 1,
      hotspotCount: 2,
      score: 0,
    };
  }

  public reset(): void {
    this.grid = [];
    for (let r = 0; r < GRID_ROWS; r++) {
      const row: TileCell[] = [];
      for (let c = 0; c < GRID_COLS; c++) {
        row.push({
          col: c,
          row: r,
          kind: 'empty',
          playerPlaced: false,
          isHotspot: false,
          inCorridor: false,
          monitored: false,
        });
      }
      this.grid.push(row);
    }

    // Fragmented Wildlife Habitats (NW & NE groves)
    this.setInitialTile(1, 1, 'wildlife_habitat');
    this.setInitialTile(1, 2, 'wildlife_habitat');
    this.setInitialTile(7, 1, 'wildlife_habitat');
    this.setInitialTile(7, 2, 'wildlife_habitat');

    // Crowded Antibiotic-Heavy Factory Farms (2 directly bordering wildlife!)
    this.setInitialTile(2, 2, 'factory_farm');
    this.setInitialTile(6, 2, 'factory_farm');
    this.setInitialTile(3, 4, 'factory_farm');
    this.setInitialTile(5, 4, 'factory_farm');

    // Existing small sustainable farmland
    this.setInitialTile(2, 5, 'sustainable_farm');

    // Nearby Regional Town
    this.setInitialTile(4, 6, 'town');

    this.budget = 240;
    this.selectedTool = 'forest_buffer';
    this.achievedMilestones.clear();
    this.seenConcepts.clear();
    this.won = false;
    this.sandboxContinue = false;
    this.incomeTimer = 0;
    this.elapsedSeconds = 0;
    this.actionsTaken = 0;

    this.recomputeMetrics();
  }

  private setInitialTile(col: number, row: number, kind: TileKind): void {
    this.grid[row][col].kind = kind;
    this.grid[row][col].playerPlaced = false;
  }

  public getTile(col: number, row: number): TileCell | null {
    if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) return null;
    return this.grid[row][col];
  }

  public getToolCost(tool: ToolId): number {
    const def = TOOLS.find((t) => t.id === tool);
    return def ? def.cost : 0;
  }

  /** Advance passive regional grant income (every 4 seconds). */
  public tick(dtSeconds: number): { incomeAwarded: number } {
    if (dtSeconds <= 0) return { incomeAwarded: 0 };
    this.elapsedSeconds += dtSeconds;
    this.incomeTimer += dtSeconds;
    let incomeAwarded = 0;
    while (this.incomeTimer >= 4.0) {
      this.incomeTimer -= 4.0;
      const gain = this.metrics.incomePerTick;
      this.budget = Math.min(999, this.budget + gain);
      incomeAwarded += gain;
    }
    if (incomeAwarded > 0) {
      this.metrics.budget = this.budget;
    }
    return { incomeAwarded };
  }

  public canApplyTool(col: number, row: number, tool: ToolId = this.selectedTool): { ok: boolean; reason?: string } {
    const tile = this.getTile(col, row);
    if (!tile) return { ok: false, reason: 'Outside regional map.' };

    if (tool === 'inspect') {
      return { ok: true };
    }

    if (tool === 'clear') {
      if (!tile.playerPlaced) {
        return { ok: false, reason: 'Only tiles you built can be reclaimed.' };
      }
      return { ok: true };
    }

    const cost = this.getToolCost(tool);
    if (this.budget < cost) {
      return { ok: false, reason: `Need $${cost} (wait a moment for regional grant income!).` };
    }

    if (tool === 'clean_upgrade') {
      if (tile.kind !== 'factory_farm') {
        return { ok: false, reason: 'Tap a red Crowded Factory Farm to upgrade it.' };
      }
      return { ok: true };
    }

    if (tool === 'forest_buffer' || tool === 'clinic' || tool === 'sustainable_farm') {
      if (tile.kind !== 'empty') {
        if (tile.kind === 'factory_farm') {
          return { ok: false, reason: 'Use Clean Farm Upgrade to modernize this crowded barn!' };
        }
        return { ok: false, reason: 'Choose an open meadow tile to build here.' };
      }
      return { ok: true };
    }

    return { ok: false, reason: 'Invalid tool.' };
  }

  public applyTool(col: number, row: number, tool: ToolId = this.selectedTool): ActionResult {
    const check = this.canApplyTool(col, row, tool);
    const tile = this.getTile(col, row);
    if (!check.ok || !tile) {
      return { ok: false, reason: check.reason };
    }

    if (tool === 'inspect') {
      return { ok: true, tile };
    }

    const prevRisk = this.metrics.spilloverRisk;
    const prevFood = this.metrics.foodSupply;
    const prevWildlife = this.metrics.wildlifeHealth;

    let costSpent = 0;
    let refunded = 0;
    let conceptTriggered: ConceptId | undefined;

    if (tool === 'clear') {
      const oldKind = tile.kind;
      const refundBase =
        oldKind === 'forest_buffer'
          ? 25
          : oldKind === 'clinic'
            ? 60
            : oldKind === 'sustainable_farm'
              ? 30
              : 20;
      refunded = Math.floor(refundBase * 0.5);
      tile.kind = 'empty';
      tile.playerPlaced = false;
      this.budget = Math.min(999, this.budget + refunded);
    } else if (tool === 'clean_upgrade') {
      costSpent = this.getToolCost(tool);
      this.budget -= costSpent;
      tile.kind = 'clean_farm';
      tile.playerPlaced = false; // upgraded permanent asset
      conceptTriggered = 'antibiotics';
    } else if (tool === 'forest_buffer') {
      costSpent = this.getToolCost(tool);
      this.budget -= costSpent;
      tile.kind = 'forest_buffer';
      tile.playerPlaced = true;
      conceptTriggered = 'corridor';
    } else if (tool === 'clinic') {
      costSpent = this.getToolCost(tool);
      this.budget -= costSpent;
      tile.kind = 'clinic';
      tile.playerPlaced = true;
      conceptTriggered = 'one_health';
    } else if (tool === 'sustainable_farm') {
      costSpent = this.getToolCost(tool);
      this.budget -= costSpent;
      tile.kind = 'sustainable_farm';
      tile.playerPlaced = true;
      conceptTriggered = 'sustainable_farm';
    }

    this.actionsTaken += 1;
    this.recomputeMetrics();

    // Check newly unlocked concept (only show automatically once per run)
    let newConcept: ConceptId | undefined;
    if (conceptTriggered && !this.seenConcepts.has(conceptTriggered)) {
      this.seenConcepts.add(conceptTriggered);
      newConcept = conceptTriggered;
    }

    // Check milestones
    const newMilestones = this.evaluateMilestones();
    let wonNow = false;
    if (newMilestones.includes('spillover_shield') && !this.won) {
      this.won = true;
      wonNow = true;
    }

    return {
      ok: true,
      tile,
      riskDelta: this.metrics.spilloverRisk - prevRisk,
      foodDelta: this.metrics.foodSupply - prevFood,
      wildlifeDelta: this.metrics.wildlifeHealth - prevWildlife,
      costSpent,
      refunded,
      newConcept,
      newMilestones,
      wonNow,
    };
  }

  public describeTile(tile: TileCell): { title: string; summary: string } {
    switch (tile.kind) {
      case 'wildlife_habitat':
        return {
          title: 'Wildlife Habitat',
          summary: tile.inCorridor
            ? 'Healthy forest sanctuary linked to the regional wildlife corridor!'
            : 'Fragmented wildlife sanctuary. Connect it to the other grove with Forest Buffers!',
        };
      case 'forest_buffer':
        return {
          title: 'Forest Buffer',
          summary: tile.inCorridor
            ? 'Active Wildlife Corridor! Separates animals from farms and restores safe migration.'
            : 'Green buffer zone reducing wildlife-livestock contact and boosting Wildlife Health.',
        };
      case 'factory_farm':
        return {
          title: 'Crowded Factory Farm',
          summary: tile.isHotspot
            ? 'HIGH RISK HOTSPOT! Crowded pens + routine antibiotics right next to wildlife. Upgrade to Clean Farm!'
            : 'Uses routine growth antibiotics (+12% Spillover Risk). Upgrade with Sanitation & Vaccines!',
        };
      case 'clean_farm':
        return {
          title: 'Clean Vaccinated Farm',
          summary: 'Sanitized barn & open pasture! Produces strong Food Supply with zero routine antibiotic risk.',
        };
      case 'clinic':
        return {
          title: 'Community One-Health Clinic',
          summary: 'Monitors human, livestock, and wildlife health—cutting regional outbreak risk by 8%!',
        };
      case 'sustainable_farm':
        return {
          title: 'Sustainable Farmland',
          summary: 'Gentle terraced crops feeding the town (+14% Food Supply & +$5 income) with zero spillover risk.',
        };
      case 'town':
        return {
          title: 'Regional Town',
          summary: tile.monitored
            ? 'Protected community! Clinic surveillance & buffers keep residents safe.'
            : 'Home to local families. Keep Spillover Risk <= 10% and Food Supply >= 75%!',
        };
      default:
        return {
          title: 'Open Valley Meadow',
          summary: 'Ready for a Forest Buffer, Community Clinic, or Sustainable Farmland.',
        };
    }
  }

  private getOrthNeighbors(col: number, row: number): TileCell[] {
    const out: TileCell[] = [];
    const dirs = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ];
    for (const [dc, dr] of dirs) {
      const n = this.getTile(col + dc, row + dr);
      if (n) out.push(n);
    }
    return out;
  }

  private getAll8Neighbors(col: number, row: number): TileCell[] {
    const out: TileCell[] = [];
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dc === 0 && dr === 0) continue;
        const n = this.getTile(col + dc, row + dr);
        if (n) out.push(n);
      }
    }
    return out;
  }

  /** BFS to check if NW wildlife habitat is connected to NE wildlife habitat via habitats/buffers. */
  private computeCorridor(): { connected: boolean; corridorKeys: Set<string> } {
    const isGreen = (t: TileCell) => t.kind === 'wildlife_habitat' || t.kind === 'forest_buffer';
    const visited = new Set<string>();
    const queue: TileCell[] = [];

    for (const key of NW_HABITAT_KEYS) {
      const [c, r] = key.split(',').map(Number);
      const t = this.getTile(c, r);
      if (t && isGreen(t)) {
        visited.add(key);
        queue.push(t);
      }
    }

    let reachedNE = false;
    while (queue.length > 0) {
      const curr = queue.shift()!;
      const ck = `${curr.col},${curr.row}`;
      if (NE_HABITAT_KEYS.has(ck)) {
        reachedNE = true;
      }
      for (const n of this.getOrthNeighbors(curr.col, curr.row)) {
        const nk = `${n.col},${n.row}`;
        if (!visited.has(nk) && isGreen(n)) {
          visited.add(nk);
          queue.push(n);
        }
      }
    }

    return {
      connected: reachedNE,
      corridorKeys: reachedNE ? visited : new Set<string>(),
    };
  }

  public recomputeMetrics(): void {
    let factoryFarmCount = 0;
    let cleanFarmCount = 0;
    let forestBufferCount = 0;
    let clinicCount = 0;
    let sustainableFarmCount = 0;
    let hotspotCount = 0;
    let usefulBuffers = 0;

    // Reset per-tile flags
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const t = this.grid[r][c];
        t.isHotspot = false;
        t.inCorridor = false;
        t.monitored = false;
      }
    }

    const { connected, corridorKeys } = this.computeCorridor();

    // Mark clinics & surveillance radius (Chebyshev distance <= 2)
    const clinics: TileCell[] = [];
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const t = this.grid[r][c];
        if (corridorKeys.has(`${c},${r}`)) {
          t.inCorridor = true;
        }
        if (t.kind === 'factory_farm') factoryFarmCount++;
        else if (t.kind === 'clean_farm') cleanFarmCount++;
        else if (t.kind === 'forest_buffer') forestBufferCount++;
        else if (t.kind === 'clinic') {
          clinicCount++;
          clinics.push(t);
        } else if (t.kind === 'sustainable_farm') sustainableFarmCount++;
      }
    }

    for (const cl of clinics) {
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const n = this.getTile(cl.col + dc, cl.row + dr);
          if (n) n.monitored = true;
        }
      }
    }

    // Check hotspots & useful buffers
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const t = this.grid[r][c];
        if (t.kind === 'factory_farm') {
          const nearWildlife = this.getOrthNeighbors(c, r).some(
            (n) => n.kind === 'wildlife_habitat'
          );
          if (nearWildlife) {
            t.isHotspot = true;
            hotspotCount++;
          }
        } else if (t.kind === 'forest_buffer') {
          const adjUseful = this.getAll8Neighbors(c, r).some(
            (n) =>
              n.kind === 'wildlife_habitat' ||
              n.kind === 'forest_buffer' ||
              n.kind === 'factory_farm' ||
              n.kind === 'clean_farm'
          );
          if (adjUseful) usefulBuffers++;
        }
      }
    }

    // Transparent Spillover Risk math:
    // Start: 10 (base) + 4*12 (48) + 2*9 (18) + 14 (fragmented) = 90%
    const baseRisk = 10;
    const antibioticRisk = factoryFarmCount * 12;
    const contactRisk = hotspotCount * 9;
    const fragmentationRisk = connected ? 0 : 14;
    const bufferShield = Math.min(18, usefulBuffers * 3);
    const clinicShield = Math.min(16, clinicCount * 8);

    const rawRisk =
      baseRisk + antibioticRisk + contactRisk + fragmentationRisk - bufferShield - clinicShield;
    const spilloverRisk = Math.max(2, Math.min(100, Math.round(rawRisk)));

    // Food Supply: 4*18 + 1*14 = 86% at start
    const rawFood = factoryFarmCount * 18 + cleanFarmCount * 18 + sustainableFarmCount * 14;
    const foodSupply = Math.max(0, Math.min(100, Math.round(rawFood)));

    // Wildlife Health: 32% at start
    const cleanedNearWildlifeBonus = (2 - hotspotCount) * 6;
    const rawWildlife =
      32 + forestBufferCount * 9 + (connected ? 25 : 0) + cleanedNearWildlifeBonus;
    const wildlifeHealth = Math.max(0, Math.min(100, Math.round(rawWildlife)));

    // Passive income every 4 seconds
    const incomePerTick =
      15 + sustainableFarmCount * 5 + cleanFarmCount * 4 + clinicCount * 3;

    // Score calculation (rewards low risk, high food, high wildlife, milestones)
    const riskReduction = Math.max(0, 90 - spilloverRisk);
    const score =
      riskReduction * 12 +
      Math.round(wildlifeHealth * 2) +
      Math.round(foodSupply * 1.5) +
      this.achievedMilestones.size * 150;

    this.metrics = {
      spilloverRisk,
      foodSupply,
      wildlifeHealth,
      budget: this.budget,
      incomePerTick,
      corridorConnected: connected,
      cleanFarmCount,
      factoryFarmCount,
      forestBufferCount,
      clinicCount,
      sustainableFarmCount,
      hotspotCount,
      score,
    };
  }

  private evaluateMilestones(): MilestoneId[] {
    const unlocked: MilestoneId[] = [];
    const m = this.metrics;

    const tryUnlock = (id: MilestoneId, condition: boolean) => {
      if (condition && !this.achievedMilestones.has(id)) {
        this.achievedMilestones.add(id);
        const def = MILESTONES.find((x) => x.id === id);
        if (def) {
          this.budget = Math.min(999, this.budget + def.reward);
        }
        unlocked.push(id);
      }
    };

    tryUnlock('first_shield', m.spilloverRisk <= 75);
    tryUnlock('stewardship', m.cleanFarmCount >= 2);
    tryUnlock('living_corridor', m.corridorConnected);
    tryUnlock(
      'spillover_shield',
      m.spilloverRisk <= 10 && m.foodSupply >= 75 && m.wildlifeHealth >= 75
    );

    if (unlocked.length > 0) {
      this.recomputeMetrics();
    }
    return unlocked;
  }

  public getConcept(id: ConceptId) {
    return CONCEPTS[id];
  }
}
