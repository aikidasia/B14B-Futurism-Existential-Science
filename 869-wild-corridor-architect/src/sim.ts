import EventEmitter from 'eventemitter3';
import { CONCEPTS, TOOLS, TUTORIAL_STEPS } from './education';
import type {
  BaseTerrain,
  ConceptId,
  SimSnapshot,
  TileData,
  ToolId,
  WildlifeAgent,
  WildlifeSpecies,
} from './types';

export const GRID_COLS = 16;
export const GRID_ROWS = 10;

export interface FxEvent {
  type: 'splash' | 'sprout' | 'seed' | 'build' | 'wildlife' | 'pest';
  col: number;
  row: number;
  fromCol?: number;
  fromRow?: number;
}

export class EcosystemSim extends EventEmitter {
  public tiles: TileData[][] = [];
  public wildlife: WildlifeAgent[] = [];
  public screen: 'title' | 'playing' | 'gameover' = 'title';
  public paused = false;
  public ecoPoints = 135;
  public biodiversity = 8;
  public carbon = 5;
  public resilience = 6;
  public score = 0;
  public tutorialStep = 0;
  public selectedTool: ToolId = 'erosion_sill';
  public victoryReached = false;
  public unlockedConcepts = new Set<ConceptId>();
  public autoPopups = true;

  private nextAgentId = 1;
  private simClock = 0;
  private ecoRegenAccum = 0;
  private pestTimer = 14;
  private grazerHintShown = false;
  private carbonConceptTriggered = false;

  constructor() {
    super();
    this.resetWorld();
  }

  public resetWorld(): void {
    this.tiles = [];
    this.wildlife = [];
    this.ecoPoints = 135;
    this.biodiversity = 8;
    this.carbon = 5;
    this.resilience = 6;
    this.score = 0;
    this.tutorialStep = 0;
    this.selectedTool = 'erosion_sill';
    this.victoryReached = false;
    this.simClock = 0;
    this.ecoRegenAccum = 0;
    this.pestTimer = 14;
    this.grazerHintShown = false;
    this.carbonConceptTriggered = false;

    const gullySet = new Set(['1,1', '2,1', '2,2']);
    const riverSet = new Set([
      '2,3', '3,3', '4,3', '4,4', '5,4', '5,5', '6,5', '7,5', '7,6', '8,6', '8,7', '8,8', '8,9',
      // East creek branch
      '12,2', '13,2', '13,3', '13,4', '13,5', '14,5', '14,6',
    ]);
    const westParkSet = new Set(['0,6', '0,7', '0,8', '1,7', '1,8']);
    const eastParkSet = new Set(['14,1', '15,1', '15,2', '14,7', '15,7', '15,8']);

    for (let r = 0; r < GRID_ROWS; r++) {
      const rowArr: TileData[] = [];
      for (let c = 0; c < GRID_COLS; c++) {
        const key = `${c},${r}`;
        let base: BaseTerrain = 'soil';
        if (c === 10) base = 'highway';
        else if (gullySet.has(key)) base = 'gully';
        else if (riverSet.has(key)) base = 'river';
        else if (westParkSet.has(key)) base = 'park_west';
        else if (eastParkSet.has(key)) base = 'park_east';

        const initialHydration =
          base === 'park_west' || base === 'park_east'
            ? 0.55
            : base === 'gully'
              ? 0.28
              : base === 'river'
                ? 0.16
                : 0.05;

        rowArr.push({
          col: c,
          row: r,
          base,
          structure: 'none',
          hydration: initialHydration,
          bloom: base === 'park_west' || base === 'park_east' ? 0.65 : 0,
          stressed: false,
          waterFlow: base === 'gully' ? 0.85 : base === 'river' && c < 10 ? 0.25 : 0.1,
          grazedTimer: 0,
        });
      }
      this.tiles.push(rowArr);
    }

    this.recomputeMetrics();
    this.emit('stateChanged', this.getSnapshot());
  }

  public getTile(col: number, row: number): TileData | null {
    if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) return null;
    return this.tiles[row][col];
  }

  public isAdjacentTo(col: number, row: number, bases: BaseTerrain[]): boolean {
    const dirs = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ];
    for (const [dc, dr] of dirs) {
      const n = this.getTile(col + dc, row + dr);
      if (n && bases.includes(n.base)) return true;
    }
    return false;
  }

  public getCounts(): SimSnapshot['counts'] {
    const counts = {
      sills: 0,
      dams: 0,
      willows: 0,
      polycultures: 0,
      monocultures: 0,
      overpasses: 0,
      beavers: 0,
      songbirds: 0,
      grazers: 0,
      wolves: 0,
    };
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const s = this.tiles[r][c].structure;
        if (s === 'erosion_sill') counts.sills++;
        else if (s === 'beaver_dam') counts.dams++;
        else if (s === 'willow_stakes') counts.willows++;
        else if (s === 'native_polyculture') counts.polycultures++;
        else if (s === 'monoculture_pine') counts.monocultures++;
        else if (s === 'wildlife_overpass') counts.overpasses++;
      }
    }
    for (const a of this.wildlife) {
      if (a.species === 'beaver') counts.beavers++;
      else if (a.species === 'songbird') counts.songbirds++;
      else if (a.species === 'grazer') counts.grazers++;
      else if (a.species === 'wolf') counts.wolves++;
    }
    return counts;
  }

  public canUseTool(toolId: ToolId): { ok: boolean; reason?: string } {
    const spec = TOOLS.find((t) => t.id === toolId);
    if (!spec) return { ok: false, reason: 'Unknown tool' };
    const counts = this.getCounts();

    if (toolId === 'reintro_beaver') {
      if (counts.dams < 1 || counts.willows < 1) {
        return { ok: false, reason: 'Needs 1+ Beaver Dam and 1+ Willow Stakes first.' };
      }
      if (counts.beavers >= 4) {
        return { ok: false, reason: 'Beaver colony is already thriving (max 4).' };
      }
    }
    if (toolId === 'reintro_grazer') {
      if (counts.polycultures < 2 || counts.overpasses < 1) {
        return { ok: false, reason: 'Needs 2+ Native Polycultures and 1+ Wildlife Overpass first.' };
      }
      if (counts.grazers >= 5) {
        return { ok: false, reason: 'Native grazer herd is at healthy capacity (max 5).' };
      }
    }
    if (toolId === 'reintro_wolf') {
      if (counts.grazers < 1 || counts.overpasses < 1) {
        return { ok: false, reason: 'Needs Native Grazers and a Wildlife Overpass first.' };
      }
      if (counts.wolves >= 3) {
        return { ok: false, reason: 'Wolf pack is already balanced (max 3).' };
      }
    }

    if (this.ecoPoints < spec.cost) {
      return { ok: false, reason: `Need ${spec.cost} Eco-Points (regenerates as your valley heals).` };
    }
    return { ok: true };
  }

  public isValidPlacement(toolId: ToolId, col: number, row: number): boolean {
    const tile = this.getTile(col, row);
    if (!tile) return false;

    switch (toolId) {
      case 'erosion_sill':
        return tile.base === 'gully' && tile.structure === 'none';
      case 'beaver_dam':
        return tile.base === 'river' && tile.structure === 'none';
      case 'willow_stakes':
        return (
          (tile.base === 'soil' || tile.base === 'park_west' || tile.base === 'park_east') &&
          tile.structure === 'none' &&
          this.isAdjacentTo(col, row, ['river', 'gully'])
        );
      case 'native_polyculture':
        return (
          (tile.base === 'soil' || tile.base === 'park_west' || tile.base === 'park_east') &&
          tile.structure === 'none' &&
          tile.hydration >= 0.28
        );
      case 'monoculture_pine':
        return (
          (tile.base === 'soil' || tile.base === 'park_west' || tile.base === 'park_east') &&
          tile.structure === 'none'
        );
      case 'wildlife_overpass':
        return tile.base === 'highway' && tile.structure === 'none';
      case 'reintro_beaver':
        return tile.base === 'river' || tile.structure === 'beaver_dam';
      case 'reintro_grazer':
        return tile.base !== 'highway' && tile.hydration >= 0.3;
      case 'reintro_wolf':
        return tile.base !== 'highway';
    }
  }

  public placeTool(toolId: ToolId, col: number, row: number): boolean {
    const toolCheck = this.canUseTool(toolId);
    if (!toolCheck.ok) {
      this.emit('toast', { text: toolCheck.reason || 'Cannot use this tool yet.', warn: true });
      return false;
    }
    if (!this.isValidPlacement(toolId, col, row)) {
      this.emit('toast', { text: this.getPlacementHint(toolId), warn: true });
      return false;
    }

    const spec = TOOLS.find((t) => t.id === toolId)!;
    const tile = this.getTile(col, row)!;
    this.ecoPoints = Math.max(0, this.ecoPoints - spec.cost);

    if (toolId === 'erosion_sill') {
      tile.structure = 'erosion_sill';
      tile.hydration = Math.min(1, tile.hydration + 0.45);
      this.emit('fx', { type: 'build', col, row } satisfies FxEvent);
      this.emit('toast', { text: 'Log & Stone Sill installed! Steep runoff slowed.' });
      this.unlockConcept('erosion_sill');
    } else if (toolId === 'beaver_dam') {
      tile.structure = 'beaver_dam';
      tile.hydration = 1;
      this.applyImmediateHydrationBurst(col, row, 2.7, 0.55);
      this.emit('fx', { type: 'splash', col, row } satisfies FxEvent);
      this.emit('toast', { text: 'Beaver-Dam Wetland formed! Nearby parched soil is hydrating.' });
      this.unlockConcept('hydrology_beaver');
    } else if (toolId === 'willow_stakes') {
      tile.structure = 'willow_stakes';
      tile.bloom = 0.6;
      this.applyImmediateHydrationBurst(col, row, 1.8, 0.28);
      this.emit('fx', { type: 'sprout', col, row } satisfies FxEvent);
      this.emit('toast', { text: 'Deep-Root Willows planted! Riverbanks are anchoring.' });
      this.unlockConcept('willow_roots');
    } else if (toolId === 'native_polyculture') {
      tile.structure = 'native_polyculture';
      tile.bloom = 0.7;
      this.emit('fx', { type: 'sprout', col, row } satisfies FxEvent);
      this.emit('toast', { text: 'Native Polyculture blooming! Wildflowers & shrubs enrich the soil.' });
      this.unlockConcept('polyculture_vs_mono');
    } else if (toolId === 'monoculture_pine') {
      tile.structure = 'monoculture_pine';
      tile.bloom = 0.4;
      this.emit('fx', { type: 'build', col, row } satisfies FxEvent);
      this.emit('toast', {
        text: 'Timber Monoculture planted. Watch how it compares to diverse native polycultures!',
        warn: true,
      });
      this.unlockConcept('polyculture_vs_mono');
    } else if (toolId === 'wildlife_overpass') {
      tile.structure = 'wildlife_overpass';
      tile.hydration = 0.75;
      tile.bloom = 0.8;
      this.emit('fx', { type: 'build', col, row } satisfies FxEvent);
      this.emit('toast', { text: 'Wildlife Highway Overpass built! West & East parks are reconnected!' });
      this.unlockConcept('wildlife_corridor');
    } else if (toolId === 'reintro_beaver') {
      this.spawnWildlife('beaver', col + 0.5, row + 0.5);
      this.emit('fx', { type: 'wildlife', col, row } satisfies FxEvent);
      this.emit('toast', { text: 'Beavers reintroduced! They will maintain ponds and expand wetlands.' });
      this.unlockConcept('hydrology_beaver');
    } else if (toolId === 'reintro_grazer') {
      this.spawnWildlife('grazer', col + 0.5, row + 0.5);
      this.emit('fx', { type: 'wildlife', col, row } satisfies FxEvent);
      this.emit('toast', { text: 'Native Grazers returned! They roam across the green corridor.' });
    } else if (toolId === 'reintro_wolf') {
      this.spawnWildlife('wolf', col + 0.5, row + 0.5);
      this.emit('fx', { type: 'wildlife', col, row } satisfies FxEvent);
      this.emit('toast', { text: 'Timber Wolves reintroduced! Trophic Cascade activated!' });
      this.unlockConcept('trophic_cascade');
    }

    this.checkSongbirdArrival();
    this.recomputeMetrics();
    this.advanceTutorialIfReady();
    this.emit('stateChanged', this.getSnapshot());
    return true;
  }

  private getPlacementHint(toolId: ToolId): string {
    switch (toolId) {
      case 'erosion_sill':
        return 'Place Stone Sills on the steep rocky Gully tiles in the upper-left.';
      case 'beaver_dam':
        return 'Place Beaver Dams directly on dry or flowing Riverbed tiles.';
      case 'willow_stakes':
        return 'Plant Deep-Root Willows on soil tiles directly next to a river or gully.';
      case 'native_polyculture':
        return 'Native Polycultures need moist green soil (hydrate nearby with a Beaver Dam or Willows first!).';
      case 'monoculture_pine':
        return 'Plant on any empty soil or parkland tile.';
      case 'wildlife_overpass':
        return 'Build Wildlife Overpasses directly across a gray Highway tile.';
      case 'reintro_beaver':
        return 'Place Beavers on a Riverbed or Beaver Dam tile.';
      case 'reintro_grazer':
        return 'Place Native Grazers on a hydrated meadow or parkland tile.';
      case 'reintro_wolf':
        return 'Place Wolves on any land tile outside the highway.';
    }
  }

  private applyImmediateHydrationBurst(cx: number, cy: number, radius: number, strength: number): void {
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const t = this.tiles[r][c];
        if (t.base === 'highway') continue;
        const d = Math.hypot(c - cx, r - cy);
        if (d <= radius) {
          const factor = 1 - d / (radius + 0.4);
          t.hydration = Math.min(1, t.hydration + strength * factor);
        }
      }
    }
  }

  public spawnWildlife(species: WildlifeSpecies, x: number, y: number): void {
    this.wildlife.push({
      id: this.nextAgentId++,
      species,
      x,
      y,
      vx: 0,
      vy: 0,
      targetX: x,
      targetY: y,
      timer: 0.4,
      seedCooldown: species === 'songbird' ? 5.5 : 999,
      angle: 0,
    });
  }

  private checkSongbirdArrival(): void {
    const counts = this.getCounts();
    const desiredBirds = counts.polycultures >= 2 ? Math.min(5, 1 + Math.floor(counts.polycultures / 2)) : 0;
    if (counts.songbirds < desiredBirds) {
      const polyTiles = this.findTiles((t) => t.structure === 'native_polyculture');
      const anchor = polyTiles[0] || { col: 4, row: 4 };
      while (this.wildlife.filter((a) => a.species === 'songbird').length < desiredBirds) {
        this.spawnWildlife('songbird', anchor.col + 0.5, anchor.row + 0.5);
      }
      this.emit('toast', { text: 'Migratory Songbird Flocks arrived! They will spread native seeds automatically.' });
      this.unlockConcept('songbird_dispersal');
    }
  }

  public unlockConcept(id: ConceptId): void {
    if (this.unlockedConcepts.has(id)) return;
    this.unlockedConcepts.add(id);
    if (this.autoPopups && this.screen === 'playing') {
      this.emit('concept', CONCEPTS[id]);
    }
  }

  public step(dt: number): void {
    if (this.paused) return;
    const clampedDt = Math.min(dt, 0.25);
    this.simClock += clampedDt;

    // 1. Hydrology & soil hydration diffusion
    this.updateHydrology(clampedDt);

    // 2. Wildlife autonomous steering & ecological effects
    this.updateWildlife(clampedDt);

    // 3. Monoculture pest/drought vulnerability educational event
    this.updateMonocultureStress(clampedDt);

    // 4. Eco-Point gentle regeneration based on ecosystem health
    const counts = this.getCounts();
    const regenPerSec =
      3.5 +
      counts.sills * 0.6 +
      counts.dams * 1.1 +
      counts.polycultures * 0.8 +
      counts.beavers * 0.9 +
      counts.wolves * 1.2;
    this.ecoRegenAccum += regenPerSec * clampedDt;
    if (this.ecoRegenAccum >= 1) {
      const whole = Math.floor(this.ecoRegenAccum);
      this.ecoPoints = Math.min(300, this.ecoPoints + whole);
      this.ecoRegenAccum -= whole;
    }

    // 5. Recompute metrics & check milestones
    this.recomputeMetrics();
    this.advanceTutorialIfReady();

    if (!this.carbonConceptTriggered && this.carbon >= 38 && this.screen === 'playing') {
      this.carbonConceptTriggered = true;
      this.unlockConcept('carbon_storage');
    }

    this.emit('stateChanged', this.getSnapshot());
  }

  private updateHydrology(dt: number): void {
    const counts = this.getCounts();
    const sillBonus = counts.sills > 0 ? 0.22 : 0;
    const beaverBonus = counts.beavers * 0.08;

    // Compute target hydration from water sources, dams, willows, and parks
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const t = this.tiles[r][c];
        if (t.base === 'highway') {
          if (t.structure === 'wildlife_overpass') {
            t.hydration = Math.min(0.85, t.hydration + dt * 0.08);
          }
          continue;
        }

        if (t.grazedTimer > 0) {
          t.grazedTimer = Math.max(0, t.grazedTimer - dt);
        }

        let target = t.base === 'park_west' || t.base === 'park_east' ? 0.58 : 0.08;
        if (t.base === 'gully') target = counts.sills > 0 ? 0.78 : 0.3;
        if (t.base === 'river') {
          const isWest = c < 10;
          target = isWest ? 0.28 + sillBonus : 0.24 + (counts.overpasses > 0 ? 0.14 : 0);
        }

        // Pull moisture from nearby dams, sills, and willows
        for (let rr = Math.max(0, r - 3); rr <= Math.min(GRID_ROWS - 1, r + 3); rr++) {
          for (let cc = Math.max(0, c - 3); cc <= Math.min(GRID_COLS - 1, c + 3); cc++) {
            const src = this.tiles[rr][cc];
            if (src.structure === 'none') continue;
            const dist = Math.hypot(c - cc, r - rr);
            if (src.structure === 'beaver_dam' && dist <= 3.1) {
              target = Math.max(target, (0.98 + beaverBonus) * (1 - dist / 3.6));
            } else if (src.structure === 'erosion_sill' && dist <= 2.4) {
              target = Math.max(target, 0.72 * (1 - dist / 2.8));
            } else if (src.structure === 'willow_stakes' && dist <= 2.0) {
              target = Math.max(target, 0.65 * (1 - dist / 2.5));
            } else if (src.structure === 'native_polyculture' && dist <= 1.5) {
              target = Math.max(target, 0.45 * (1 - dist / 2.0));
            }
          }
        }

        target = Math.min(1, target);
        const rate = target > t.hydration ? 0.16 : 0.03;
        t.hydration += (target - t.hydration) * Math.min(1, dt * rate * 2.2);

        if (t.structure === 'native_polyculture' || t.structure === 'willow_stakes') {
          const penalty = t.grazedTimer > 0 && counts.wolves === 0 ? -0.05 : 0.12;
          t.bloom = Math.max(0.25, Math.min(1, t.bloom + penalty * dt));
        }

        if (t.base === 'river' || t.base === 'gully') {
          t.waterFlow = Math.min(1, 0.25 + t.hydration * 0.75);
        }
      }
    }
  }

  private updateWildlife(dt: number): void {
    const counts = this.getCounts();
    const overpasses = this.findTiles((t) => t.structure === 'wildlife_overpass');
    const dams = this.findTiles((t) => t.structure === 'beaver_dam');
    const polys = this.findTiles((t) => t.structure === 'native_polyculture');

    for (const a of this.wildlife) {
      a.timer -= dt;

      if (a.species === 'songbird') {
        a.seedCooldown -= dt;
        if (a.timer <= 0) {
          const destPool = polys.length > 0 ? polys : this.findTiles((t) => t.hydration > 0.35);
          const pick = destPool[Math.floor(Math.random() * destPool.length)];
          if (pick) {
            a.targetX = pick.col + 0.5 + (Math.random() - 0.5) * 1.4;
            a.targetY = pick.row + 0.5 + (Math.random() - 0.5) * 1.4;
          }
          a.timer = 2.8 + Math.random() * 2.5;
        }
        // Songbirds automatically disperse native seeds to nearby hydrated empty soil!
        if (a.seedCooldown <= 0 && counts.polycultures < 18) {
          a.seedCooldown = 8.5 + Math.random() * 5;
          const candidates = this.findTiles(
            (t) =>
              (t.base === 'soil' || t.base === 'park_west' || t.base === 'park_east') &&
              t.structure === 'none' &&
              t.hydration >= 0.36 &&
              Math.hypot(t.col + 0.5 - a.x, t.row + 0.5 - a.y) <= 3.5,
          );
          if (candidates.length > 0) {
            const chosen = candidates[Math.floor(Math.random() * candidates.length)];
            chosen.structure = 'native_polyculture';
            chosen.bloom = 0.5;
            this.emit('fx', {
              type: 'seed',
              col: chosen.col,
              row: chosen.row,
              fromCol: Math.floor(a.x),
              fromRow: Math.floor(a.y),
            } satisfies FxEvent);
            this.emit('toast', { text: 'Songbirds dropped native seeds—a new polyculture sprouted!' });
            this.checkSongbirdArrival();
          }
        }
      } else if (a.species === 'beaver') {
        if (a.timer <= 0) {
          const riverTiles = this.findTiles((t) => t.base === 'river' || t.structure === 'beaver_dam');
          const pick =
            dams.length > 0 && Math.random() < 0.65
              ? dams[Math.floor(Math.random() * dams.length)]
              : riverTiles[Math.floor(Math.random() * riverTiles.length)];
          if (pick) {
            a.targetX = pick.col + 0.5 + (Math.random() - 0.5) * 0.8;
            a.targetY = pick.row + 0.5 + (Math.random() - 0.5) * 0.8;
          }
          a.timer = 3.0 + Math.random() * 2.5;
        }
      } else if (a.species === 'grazer') {
        if (a.timer <= 0) {
          const crossingSide = a.x < 10 ? overpasses.length > 0 && Math.random() < 0.45 : Math.random() < 0.45;
          if (crossingSide && overpasses.length > 0) {
            const bridge = overpasses[Math.floor(Math.random() * overpasses.length)];
            // Aim for the opposite side via the overpass row
            a.targetX = a.x < 10 ? 12.5 + Math.random() * 2.2 : 3.5 + Math.random() * 4.5;
            a.targetY = bridge.row + 0.5;
          } else {
            const greenTiles = this.findTiles(
              (t) =>
                t.base !== 'highway' &&
                t.hydration >= 0.3 &&
                (overpasses.length > 0 || (a.x < 10 ? t.col < 10 : t.col > 10)),
            );
            const pick = greenTiles[Math.floor(Math.random() * greenTiles.length)];
            if (pick) {
              a.targetX = pick.col + 0.5;
              a.targetY = pick.row + 0.5;
            }
          }
          a.timer = counts.wolves > 0 ? 2.4 + Math.random() * 1.5 : 4.2 + Math.random() * 2.2;
        }

        // Without wolves, grazers linger on riverbanks and lightly nibble willows
        if (counts.wolves === 0) {
          const tile = this.getTile(Math.floor(a.x), Math.floor(a.y));
          if (tile && tile.structure === 'willow_stakes') {
            tile.grazedTimer = 3;
            if (!this.grazerHintShown && this.screen === 'playing') {
              this.grazerHintShown = true;
              this.emit('toast', {
                text: 'Tip: Grazers are lingering on river willows! Reintroduce Wolves to spark a Trophic Cascade.',
                warn: true,
              });
            }
          }
        }
      } else if (a.species === 'wolf') {
        if (a.timer <= 0) {
          const grazers = this.wildlife.filter((w) => w.species === 'grazer');
          if (grazers.length > 0 && Math.random() < 0.65) {
            const g = grazers[Math.floor(Math.random() * grazers.length)];
            a.targetX = g.x + (Math.random() - 0.5) * 1.8;
            a.targetY = g.y + (Math.random() - 0.5) * 1.8;
          } else {
            a.targetX = overpasses.length > 0 ? 1.5 + Math.random() * 13 : 1.5 + Math.random() * 7.5;
            a.targetY = 1.5 + Math.random() * 7;
          }
          a.timer = 2.6 + Math.random() * 2.0;
        }
      }

      // Move smoothly toward target; respect highway barrier unless on overpass (songbirds fly over!)
      const speed =
        a.species === 'songbird'
          ? 2.4
          : a.species === 'wolf'
            ? 1.55
            : a.species === 'grazer'
              ? 1.15
              : 0.85;

      let tx = a.targetX;
      let ty = a.targetY;
      if (a.species !== 'songbird' && Math.sign(tx - 10.5) !== Math.sign(a.x - 10.5)) {
        if (overpasses.length > 0) {
          const bridge = overpasses[0];
          if (Math.abs(a.x - 10.5) > 0.6 && Math.abs(a.y - (bridge.row + 0.5)) > 0.55) {
            tx = a.x < 10.5 ? 9.4 : 11.6;
            ty = bridge.row + 0.5;
          }
        } else {
          tx = a.x < 10 ? Math.min(tx, 9.4) : Math.max(tx, 11.4);
        }
      }

      const dx = tx - a.x;
      const dy = ty - a.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 0.08) {
        const stepDist = Math.min(dist, speed * dt);
        a.vx = (dx / dist) * speed;
        a.vy = (dy / dist) * speed;
        a.x = Math.max(0.4, Math.min(GRID_COLS - 0.4, a.x + (dx / dist) * stepDist));
        a.y = Math.max(0.4, Math.min(GRID_ROWS - 0.4, a.y + (dy / dist) * stepDist));
        a.angle = Math.atan2(dy, dx);
      }
    }
  }

  private updateMonocultureStress(dt: number): void {
    const monos = this.findTiles((t) => t.structure === 'monoculture_pine');
    if (monos.length === 0) return;
    this.pestTimer -= dt;
    if (this.pestTimer <= 0) {
      this.pestTimer = 16;
      const unstressed = monos.filter((m) => !m.stressed);
      if (unstressed.length > 0) {
        const victim = unstressed[Math.floor(Math.random() * unstressed.length)];
        victim.stressed = true;
        this.emit('fx', { type: 'pest', col: victim.col, row: victim.row } satisfies FxEvent);
        this.emit('toast', {
          text: 'Bark beetles stressed a single-species Monoculture! Diverse Native Polycultures resist pests.',
          warn: true,
        });
      }
    }
  }

  public recomputeMetrics(): void {
    const counts = this.getCounts();
    let hydratedTiles = 0;
    let totalLand = 0;
    let healthyMonos = 0;
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const t = this.tiles[r][c];
        if (t.base !== 'highway') {
          totalLand++;
          if (t.hydration >= 0.35) hydratedTiles++;
        }
        if (t.structure === 'monoculture_pine' && !t.stressed) healthyMonos++;
      }
    }

    const hydrationRatio = totalLand > 0 ? hydratedTiles / totalLand : 0;

    // Biodiversity (0..100)
    const bioRaw =
      8 +
      counts.willows * 5 +
      counts.polycultures * 8.5 +
      counts.songbirds * 4.5 +
      counts.beavers * 5 +
      counts.grazers * 5 +
      counts.wolves * 9 +
      counts.overpasses * 7 +
      healthyMonos * 1.5;
    this.biodiversity = Math.round(Math.min(100, bioRaw));

    // Wetland Carbon Storage (0..100)
    const carbonRaw =
      5 +
      hydrationRatio * 34 +
      counts.sills * 7 +
      counts.dams * 13 +
      counts.willows * 4 +
      counts.polycultures * 5.5 +
      counts.beavers * 6 +
      healthyMonos * 2;
    this.carbon = Math.round(Math.min(100, carbonRaw));

    // Biome Resilience (0..100): rewards balanced hydrology + corridor + trophic cascade!
    const corridorBonus = counts.overpasses >= 1 ? 14 : 0;
    const trophicBonus = counts.grazers >= 1 && counts.wolves >= 1 ? 18 : counts.grazers >= 1 ? 5 : 0;
    const monoPenalty = (counts.monocultures - healthyMonos) * 3;
    const resRaw =
      this.biodiversity * 0.42 +
      this.carbon * 0.38 +
      corridorBonus +
      trophicBonus -
      monoPenalty;
    this.resilience = Math.round(Math.max(5, Math.min(100, resRaw)));

    this.score = this.biodiversity * 10 + this.carbon * 10 + this.resilience * 15;

    if (!this.victoryReached && this.resilience >= 85 && counts.overpasses >= 1 && counts.wolves >= 1) {
      this.victoryReached = true;
      this.emit('victory', this.getSnapshot());
    }
  }

  private advanceTutorialIfReady(): void {
    while (this.tutorialStep < TUTORIAL_STEPS.length - 1) {
      const current = TUTORIAL_STEPS[this.tutorialStep];
      if (current.checkComplete(this.getSnapshot())) {
        this.tutorialStep++;
        const next = TUTORIAL_STEPS[this.tutorialStep];
        if (next.focusTool) {
          this.selectedTool = next.focusTool;
        }
      } else {
        break;
      }
    }
  }

  public findTiles(predicate: (t: TileData) => boolean): TileData[] {
    const out: TileData[] = [];
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        if (predicate(this.tiles[r][c])) out.push(this.tiles[r][c]);
      }
    }
    return out;
  }

  public getSnapshot(): SimSnapshot {
    const counts = this.getCounts();
    return {
      screen: this.screen,
      score: this.score,
      lives: 3,
      ecoPoints: Math.floor(this.ecoPoints),
      biodiversity: this.biodiversity,
      carbon: this.carbon,
      resilience: this.resilience,
      tutorialStep: this.tutorialStep,
      selectedTool: this.selectedTool,
      corridorLinked: counts.overpasses >= 1,
      victoryReached: this.victoryReached,
      counts,
      unlockedConcepts: Array.from(this.unlockedConcepts),
      player: { x: 8, y: 5 },
    };
  }
}
