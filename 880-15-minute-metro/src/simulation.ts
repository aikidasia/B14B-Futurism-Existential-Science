import { DISTRICT_GOALS, MILESTONES, TOOL_CONFIG } from './education';
import type {
  ActionResult,
  CityMetrics,
  ConceptId,
  GridlockEvent,
  MilestoneDef,
  TileData,
  TileType,
  ToolId,
} from './types';

export const GRID_SIZE = 9;

export class CitySimulation {
  public tiles: TileData[][] = [];
  public metrics: CityMetrics;
  public gridlock: GridlockEvent;
  public seenConcepts = new Set<ConceptId>();
  public unlockedMilestones = new Set<string>();
  public victoryAchieved = false;
  public elapsedTime = 0;

  private incomeTimer = 0;
  private gridlockCooldown = 26;
  private nextVariant = 0;

  constructor() {
    this.metrics = {
      carbonPerCapita: 11.8,
      livability: 34,
      health: 34,
      creativity: 34,
      population: 120,
      walkshedPct: 14,
      civicPoints: 260,
      incomePerCycle: 18,
      tramCount: 0,
      sprawlCount: 0,
      roadCount: 0,
      gridlockCount: 0,
    };
    this.gridlock = {
      active: false,
      tiles: [],
      totalTiles: 0,
      clearedCount: 0,
      requiredClears: 2,
      elapsed: 0,
    };
    this.reset();
  }

  public reset(): void {
    this.tiles = [];
    this.seenConcepts.clear();
    this.unlockedMilestones.clear();
    this.victoryAchieved = false;
    this.elapsedTime = 0;
    this.incomeTimer = 0;
    this.gridlockCooldown = 24;
    this.nextVariant = 0;
    this.gridlock = {
      active: false,
      tiles: [],
      totalTiles: 0,
      clearedCount: 0,
      requiredClears: 2,
      elapsed: 0,
    };

    // Build initial 9x9 congested car-dependent suburban sprawl grid
    for (let gy = 0; gy < GRID_SIZE; gy++) {
      const row: TileData[] = [];
      for (let gx = 0; gx < GRID_SIZE; gx++) {
        let type: TileType = 'sprawl';

        if (gx === 4 && gy === 4) {
          type = 'civic_hub';
        } else if (gy === 2 || gy === 6 || gx === 2 || gx === 6) {
          // Wide car-dependent arterial road grid
          type = 'road';
        } else if (
          (gx === 4 && gy === 3) ||
          (gx === 4 && gy === 5) ||
          (gx === 3 && gy === 4) ||
          (gx === 5 && gy === 4)
        ) {
          // Small inner driveways/lots around the civic hub
          type = gx === 4 && gy === 5 ? 'empty' : 'sprawl';
        } else if ((gx === 0 && gy === 0) || (gx === 8 && gy === 8) || (gx === 0 && gy === 8)) {
          type = 'empty';
        }

        row.push({
          gx,
          gy,
          type,
          variant: (gx + gy) % 2,
          inWalkshed: false,
          nearPark: false,
          nearBike: false,
          carbonHeat: 0.7,
          gridlocked: false,
          placedAt: 0,
        });
      }
      this.tiles.push(row);
    }

    this.metrics.civicPoints = 260;
    this.recomputeMetrics();
  }

  public getTile(gx: number, gy: number): TileData | null {
    if (gx < 0 || gy < 0 || gx >= GRID_SIZE || gy >= GRID_SIZE) return null;
    return this.tiles[gy][gx];
  }

  public canApplyTool(gx: number, gy: number, tool: ToolId): { ok: boolean; reason?: string } {
    const tile = this.getTile(gx, gy);
    if (!tile) return { ok: false, reason: 'Outside city district.' };
    if (tile.type === 'civic_hub') {
      return { ok: false, reason: 'The Civic Library Hub is a protected landmark!' };
    }

    const cost = TOOL_CONFIG[tool].cost;
    if (this.metrics.civicPoints < cost) {
      return { ok: false, reason: `Need ${cost} Civic Points (earned automatically every 5s!).` };
    }

    if (tool === 'demolish') {
      if (tile.type === 'empty') return { ok: false, reason: 'Tile is already open grass.' };
      return { ok: true };
    }

    if (tile.type === tool) {
      return { ok: false, reason: `Already a ${TOOL_CONFIG[tool].name}!` };
    }

    // Friendly direct-upgrade rules so K-12 players don't have to demolish first:
    // - Tram Station & Tram Line can go on road, empty, bike_lane, sprawl, or tram_track
    // - Bike Lane can go on road, empty, or sprawl
    // - Mixed-Use & Pocket Park can go on sprawl, empty, or road
    return { ok: true };
  }

  public applyTool(gx: number, gy: number, tool: ToolId): ActionResult {
    const check = this.canApplyTool(gx, gy, tool);
    if (!check.ok) {
      return {
        ok: false,
        reason: check.reason,
        cost: 0,
        carbonDelta: 0,
        livabilityDelta: 0,
        popDelta: 0,
        clearedGridlock: false,
        newMilestones: [],
        victoryTriggered: false,
      };
    }

    const tile = this.tiles[gy][gx];
    const prevType = tile.type;
    const prevCarbon = this.metrics.carbonPerCapita;
    const prevLivability = this.metrics.livability;
    const prevPop = this.metrics.population;

    const cost = TOOL_CONFIG[tool].cost;
    this.metrics.civicPoints -= cost;

    // 50% refund when clearing a player-built green structure
    if (tool === 'demolish') {
      if (
        prevType === 'tram_station' ||
        prevType === 'tram_track' ||
        prevType === 'mixed_use' ||
        prevType === 'bike_lane' ||
        prevType === 'pocket_park'
      ) {
        this.metrics.civicPoints += Math.round(TOOL_CONFIG[prevType].cost * 0.5);
      }
      tile.type = 'empty';
    } else {
      tile.type = tool;
      if (tool === 'mixed_use') {
        tile.variant = this.nextVariant % 2;
        this.nextVariant++;
      }
    }
    tile.placedAt = this.elapsedTime;

    // Check if this action clears an active Traffic Gridlock
    let clearedGridlock = false;
    if (this.gridlock.active) {
      const wasJammed = tile.gridlocked;
      if (
        wasJammed &&
        (tool === 'bike_lane' ||
          tool === 'tram_track' ||
          tool === 'tram_station' ||
          tool === 'pocket_park')
      ) {
        tile.gridlocked = false;
        this.gridlock.clearedCount++;
      } else if (tool === 'tram_station') {
        // A nearby Tram Station within 2 tiles immediately relieves the corridor!
        const nearJam = this.gridlock.tiles.some(
          (jt) => Math.abs(jt.gx - gx) + Math.abs(jt.gy - gy) <= 2
        );
        if (nearJam) {
          this.gridlock.clearedCount = this.gridlock.requiredClears;
        }
      }

      if (this.gridlock.clearedCount >= this.gridlock.requiredClears) {
        this.resolveGridlock();
        clearedGridlock = true;
        this.metrics.civicPoints += 80;
      }
    }

    this.recomputeMetrics();

    // Check first-time educational concepts
    let newConcept: ConceptId | undefined;
    if (tool === 'tram_station' && !this.seenConcepts.has('walkshed')) {
      newConcept = 'walkshed';
      this.seenConcepts.add('walkshed');
    } else if (tool === 'mixed_use' && !this.seenConcepts.has('density')) {
      newConcept = 'density';
      this.seenConcepts.add('density');
    } else if (tool === 'pocket_park' && !this.seenConcepts.has('shade')) {
      newConcept = 'shade';
      this.seenConcepts.add('shade');
    } else if (tool === 'bike_lane' && !this.seenConcepts.has('bikelane')) {
      newConcept = 'bikelane';
      this.seenConcepts.add('bikelane');
    }

    // Check milestones
    const newMilestones = this.checkMilestones();

    // Check victory condition
    let victoryTriggered = false;
    if (
      !this.victoryAchieved &&
      this.metrics.carbonPerCapita <= DISTRICT_GOALS.maxCarbon &&
      this.metrics.livability >= DISTRICT_GOALS.minLivability &&
      this.metrics.walkshedPct >= DISTRICT_GOALS.minWalkshed &&
      this.metrics.population >= DISTRICT_GOALS.minPopulation
    ) {
      this.victoryAchieved = true;
      victoryTriggered = true;
    }

    return {
      ok: true,
      cost,
      carbonDelta: Number((this.metrics.carbonPerCapita - prevCarbon).toFixed(2)),
      livabilityDelta: Math.round(this.metrics.livability - prevLivability),
      popDelta: Math.round(this.metrics.population - prevPop),
      clearedGridlock,
      newConcept,
      newMilestones,
      victoryTriggered,
    };
  }

  public step(
    dt: number,
    allowGridlock: boolean
  ): { incomeEarned: number; gridlockStarted: boolean; newConcept?: ConceptId } {
    this.elapsedTime += dt;
    let incomeEarned = 0;
    let gridlockStarted = false;
    let newConcept: ConceptId | undefined;

    // Civic Points income every 5 seconds
    this.incomeTimer += dt;
    if (this.incomeTimer >= 5.0) {
      this.incomeTimer -= 5.0;
      incomeEarned = this.metrics.incomePerCycle;
      this.metrics.civicPoints += incomeEarned;
    }

    // Traffic Gridlock surge timer (only after tutorial & when congested roads exist)
    if (allowGridlock) {
      if (this.gridlock.active) {
        this.gridlock.elapsed += dt;
        // Auto-clear if somehow all jammed road tiles were demolished
        const remaining = this.gridlock.tiles.filter((pt) => {
          const t = this.getTile(pt.gx, pt.gy);
          return t && t.type === 'road' && t.gridlocked;
        });
        if (remaining.length === 0) {
          this.resolveGridlock();
        }
      } else {
        this.gridlockCooldown -= dt;
        if (this.gridlockCooldown <= 0) {
          if (this.metrics.roadCount >= 8) {
            gridlockStarted = this.triggerGridlock();
            if (gridlockStarted && !this.seenConcepts.has('gridlock')) {
              this.seenConcepts.add('gridlock');
              newConcept = 'gridlock';
            }
          }
          this.gridlockCooldown = 34;
        }
      }
    }

    return { incomeEarned, gridlockStarted, newConcept };
  }

  public triggerGridlock(): boolean {
    // Find a corridor of 3-4 connected road tiles
    const roadTiles: TileData[] = [];
    for (let gy = 0; gy < GRID_SIZE; gy++) {
      for (let gx = 0; gx < GRID_SIZE; gx++) {
        if (this.tiles[gy][gx].type === 'road') {
          roadTiles.push(this.tiles[gy][gx]);
        }
      }
    }
    if (roadTiles.length < 3) return false;

    // Prefer roads NOT in a tram station walkshed
    const preferred = roadTiles.filter((t) => !t.inWalkshed);
    const seed = preferred.length > 0 ? preferred[Math.floor(Math.random() * preferred.length)] : roadTiles[0];

    const cluster: TileData[] = [seed];
    const dirs = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ];

    for (let i = 0; i < cluster.length && cluster.length < 4; i++) {
      const cur = cluster[i];
      for (const [dx, dy] of dirs) {
        const nb = this.getTile(cur.gx + dx, cur.gy + dy);
        if (nb && nb.type === 'road' && !cluster.includes(nb)) {
          cluster.push(nb);
          if (cluster.length >= 4) break;
        }
      }
    }

    for (const t of cluster) {
      t.gridlocked = true;
    }

    this.gridlock = {
      active: true,
      tiles: cluster.map((t) => ({ gx: t.gx, gy: t.gy })),
      totalTiles: cluster.length,
      clearedCount: 0,
      requiredClears: Math.min(2, cluster.length),
      elapsed: 0,
    };

    this.recomputeMetrics();
    return true;
  }

  private resolveGridlock(): void {
    for (let gy = 0; gy < GRID_SIZE; gy++) {
      for (let gx = 0; gx < GRID_SIZE; gx++) {
        this.tiles[gy][gx].gridlocked = false;
      }
    }
    this.gridlock.active = false;
    this.gridlock.tiles = [];
    this.gridlockCooldown = 36;
    this.recomputeMetrics();
  }

  public recomputeMetrics(): void {
    const stations: TileData[] = [];
    const parks: TileData[] = [];
    const bikes: TileData[] = [];
    const hubs: TileData[] = [];

    let tramTrackCount = 0;
    let sprawlCount = 0;
    let mixedCount = 0;
    let roadCount = 0;
    let gridlockCount = 0;

    for (let gy = 0; gy < GRID_SIZE; gy++) {
      for (let gx = 0; gx < GRID_SIZE; gx++) {
        const t = this.tiles[gy][gx];
        t.inWalkshed = false;
        t.nearPark = false;
        t.nearBike = false;
        if (t.type === 'tram_station') stations.push(t);
        else if (t.type === 'pocket_park') parks.push(t);
        else if (t.type === 'bike_lane') bikes.push(t);
        else if (t.type === 'civic_hub') hubs.push(t);
        else if (t.type === 'tram_track') tramTrackCount++;
        else if (t.type === 'sprawl') sprawlCount++;
        else if (t.type === 'mixed_use') mixedCount++;
        else if (t.type === 'road') roadCount++;

        if (t.gridlocked) gridlockCount++;
      }
    }

    // Compute 15-Minute Walkshed (radius 3 around Tram Stations, radius 1 around Civic Hub)
    let residentialTiles = 0;
    let residentialInWalkshed = 0;
    let totalPop = 20; // Civic Hub base staff/visitors
    let totalCarbon = 60; // Base municipal footprint
    let healthPts = 32;
    let creativityPts = 34;

    for (let gy = 0; gy < GRID_SIZE; gy++) {
      for (let gx = 0; gx < GRID_SIZE; gx++) {
        const t = this.tiles[gy][gx];

        const nearStation = stations.some((s) => Math.abs(s.gx - gx) + Math.abs(s.gy - gy) <= 3);
        const nearHub = hubs.some((h) => Math.abs(h.gx - gx) + Math.abs(h.gy - gy) <= 1);
        t.inWalkshed = nearStation || nearHub;
        t.nearPark = parks.some((p) => Math.abs(p.gx - gx) + Math.abs(p.gy - gy) <= 2);
        t.nearBike = bikes.some((b) => Math.abs(b.gx - gx) + Math.abs(b.gy - gy) <= 2);

        if (t.type === 'sprawl') {
          residentialTiles++;
          if (t.inWalkshed) residentialInWalkshed++;
          const pop = 4;
          totalPop += pop;
          // Car-dependent sprawl emits very high carbon per person
          let perPerson = 12.2;
          if (t.inWalkshed) perPerson -= 3.0;
          if (t.nearBike) perPerson -= 1.2;
          totalCarbon += pop * perPerson;
          t.carbonHeat = Math.min(1, perPerson / 12.5);
        } else if (t.type === 'mixed_use') {
          residentialTiles++;
          if (t.inWalkshed) residentialInWalkshed++;
          const pop = t.inWalkshed ? 38 : 26;
          totalPop += pop;
          // Compact mixed-use dramatically lowers per-capita emissions!
          let perPerson = 4.2;
          if (t.inWalkshed) perPerson -= 1.7;
          if (t.nearBike) perPerson -= 0.7;
          if (t.nearPark) perPerson -= 0.4;
          perPerson = Math.max(1.1, perPerson);
          totalCarbon += pop * perPerson;

          creativityPts += t.inWalkshed ? 4.2 : 2.5;
          healthPts += t.nearPark ? 2.4 : 0.8;
          t.carbonHeat = Math.min(1, perPerson / 12.5);
        } else if (t.type === 'road') {
          totalCarbon += t.gridlocked ? 34 : 11;
          healthPts -= t.gridlocked ? 1.8 : 0.35;
          t.carbonHeat = t.gridlocked ? 1.0 : 0.72;
        } else if (t.type === 'bike_lane') {
          healthPts += 3.2;
          creativityPts += 1.2;
          t.carbonHeat = 0.08;
        } else if (t.type === 'pocket_park') {
          healthPts += 5.5;
          creativityPts += 2.2;
          totalCarbon -= 14; // Shade & urban tree sequestration
          t.carbonHeat = 0.02;
        } else if (t.type === 'tram_station') {
          creativityPts += 4.5;
          healthPts += 2.5;
          t.carbonHeat = 0.06;
        } else if (t.type === 'tram_track') {
          healthPts += 0.9;
          creativityPts += 0.6;
          t.carbonHeat = 0.08;
        } else {
          t.carbonHeat = 0.12;
        }
      }
    }

    // Connected tram bonus: having stations + tracks reduces citywide car commuting
    const transitNetworkFactor = Math.min(0.32, stations.length * 0.06 + tramTrackCount * 0.015);
    totalCarbon = Math.max(totalPop * 1.1, totalCarbon * (1 - transitNetworkFactor));

    const carbonPerCapita = Number(Math.max(1.2, totalCarbon / Math.max(1, totalPop)).toFixed(1));
    const walkshedPct =
      residentialTiles > 0 ? Math.round((residentialInWalkshed / residentialTiles) * 100) : 0;

    // Bonus creativity & health from walkshed coverage
    healthPts += walkshedPct * 0.14;
    creativityPts += walkshedPct * 0.16;
    if (gridlockCount > 0) {
      healthPts -= 6;
    }

    const health = Math.round(Math.max(12, Math.min(100, healthPts)));
    const creativity = Math.round(Math.max(12, Math.min(100, creativityPts)));
    const livability = Math.round((health + creativity) * 0.5);

    // Civic income scales gently with population and livability so players never get stuck
    const incomePerCycle = Math.round(16 + mixedCount * 3 + stations.length * 4 + Math.floor(livability / 15));

    this.metrics = {
      carbonPerCapita,
      livability,
      health,
      creativity,
      population: totalPop,
      walkshedPct,
      civicPoints: this.metrics.civicPoints,
      incomePerCycle,
      tramCount: stations.length + tramTrackCount,
      sprawlCount,
      roadCount,
      gridlockCount,
    };
  }

  private checkMilestones(): MilestoneDef[] {
    const earned: MilestoneDef[] = [];
    let stations = 0;
    let tracks = 0;
    let parks = 0;
    let bikes = 0;

    for (let gy = 0; gy < GRID_SIZE; gy++) {
      for (let gx = 0; gx < GRID_SIZE; gx++) {
        const type = this.tiles[gy][gx].type;
        if (type === 'tram_station') stations++;
        else if (type === 'tram_track') tracks++;
        else if (type === 'pocket_park') parks++;
        else if (type === 'bike_lane') bikes++;
      }
    }

    for (const m of MILESTONES) {
      if (this.unlockedMilestones.has(m.id)) continue;
      let ok = false;
      if (m.id === 'transit_spine' && stations >= 2 && tracks >= 5) ok = true;
      if (m.id === 'leafy_blocks' && parks >= 3 && bikes >= 4) ok = true;
      if (m.id === 'compact_community' && this.metrics.population >= 280 && this.metrics.carbonPerCapita <= 6.5) {
        ok = true;
      }
      if (ok) {
        this.unlockedMilestones.add(m.id);
        this.metrics.civicPoints += m.reward;
        earned.push(m);
      }
    }

    return earned;
  }

  public getTransitTiles(): TileData[] {
    const out: TileData[] = [];
    for (let gy = 0; gy < GRID_SIZE; gy++) {
      for (let gx = 0; gx < GRID_SIZE; gx++) {
        const t = this.tiles[gy][gx];
        if (t.type === 'tram_track' || t.type === 'tram_station') out.push(t);
      }
    }
    return out;
  }

  public getTilesOfType(type: TileType): TileData[] {
    const out: TileData[] = [];
    for (let gy = 0; gy < GRID_SIZE; gy++) {
      for (let gx = 0; gx < GRID_SIZE; gx++) {
        if (this.tiles[gy][gx].type === type) out.push(this.tiles[gy][gx]);
      }
    }
    return out;
  }
}
