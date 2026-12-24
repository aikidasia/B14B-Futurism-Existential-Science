import Phaser from 'phaser';
import { GRID_COLS, GRID_ROWS, type EcosystemSim, type FxEvent } from '../sim';
import { sound } from '../audio';
import type { TileData, WildlifeAgent } from '../types';

interface CarVisual {
  y: number;
  lane: number; // -1 (northbound) or +1 (southbound)
  speed: number;
  color: number;
}

interface FloatingParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: number;
  radius: number;
}

function lerpColor(c1: number, c2: number, t: number): number {
  const k = Math.max(0, Math.min(1, t));
  const r1 = (c1 >> 16) & 0xff;
  const g1 = (c1 >> 8) & 0xff;
  const b1 = c1 & 0xff;
  const r2 = (c2 >> 16) & 0xff;
  const g2 = (c2 >> 8) & 0xff;
  const b2 = c2 & 0xff;
  const r = Math.round(r1 + (r2 - r1) * k);
  const g = Math.round(g1 + (g2 - g1) * k);
  const b = Math.round(b1 + (b2 - b1) * k);
  return (r << 16) | (g << 8) | b;
}

export class WorldScene extends Phaser.Scene {
  private sim!: EcosystemSim;
  private tileSize = 56;
  private boardX = 0;
  private boardY = 0;
  private elapsed = 0;

  private terrainGfx!: Phaser.GameObjects.Graphics;
  private highwayGfx!: Phaser.GameObjects.Graphics;
  private highlightGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private labelTexts: Phaser.GameObjects.Text[] = [];

  private structureSprites = new Map<string, Phaser.GameObjects.Image>();
  private wildlifeSprites = new Map<number, Phaser.GameObjects.Image>();
  private cars: CarVisual[] = [];
  private particles: FloatingParticle[] = [];
  private hoverTile: { col: number; row: number } | null = null;
  private onResizeBound!: () => void;
  private onFxBound!: (ev: FxEvent) => void;

  constructor() {
    super({ key: 'WorldScene' });
  }

  public setSim(sim: EcosystemSim): void {
    this.sim = sim;
  }

  public preload(): void {
    this.load.image('beaver_dam', 'assets/sprites/beaver_dam.png');
    this.load.image('erosion_sill', 'assets/sprites/erosion_sill.png');
    this.load.image('willow_stakes', 'assets/sprites/willow_stakes.png');
    this.load.image('native_polyculture', 'assets/sprites/native_polyculture.png');
    this.load.image('monoculture_pine', 'assets/sprites/monoculture_pine.png');
    this.load.image('wildlife_overpass', 'assets/sprites/wildlife_overpass.png');
    this.load.image('beaver', 'assets/sprites/beaver.png');
    this.load.image('songbird', 'assets/sprites/songbird.png');
    this.load.image('grazer', 'assets/sprites/grazer.png');
    this.load.image('wolf', 'assets/sprites/wolf.png');
  }

  public create(): void {
    this.structureSprites.clear();
    this.wildlifeSprites.clear();
    this.labelTexts = [];
    this.particles = [];
    this.cars = [
      { y: 1.2, lane: 1, speed: 1.9, color: 0xd96b52 },
      { y: 6.4, lane: 1, speed: 2.1, color: 0xe6c15a },
      { y: 3.5, lane: -1, speed: 2.0, color: 0x5d8eb8 },
      { y: 8.6, lane: -1, speed: 1.75, color: 0xdad5c7 },
    ];

    this.terrainGfx = this.add.graphics().setDepth(1);
    this.highwayGfx = this.add.graphics().setDepth(4);
    this.highlightGfx = this.add.graphics().setDepth(6);
    this.fxGfx = this.add.graphics().setDepth(30);

    // Subtle map landmark labels
    const labelStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'VarelaRound, sans-serif',
      fontSize: '12px',
      color: '#fdf9ee',
      backgroundColor: 'rgba(26, 40, 30, 0.72)',
      padding: { x: 6, y: 2 },
    };
    this.labelTexts = [
      this.add.text(0, 0, 'Steep Gully', labelStyle).setOrigin(0.5).setDepth(25),
      this.add.text(0, 0, 'West Basin', labelStyle).setOrigin(0.5).setDepth(25),
      this.add.text(0, 0, 'Highway', labelStyle).setOrigin(0.5).setDepth(25),
      this.add.text(0, 0, 'East Parkland', labelStyle).setOrigin(0.5).setDepth(25),
    ];

    this.onResizeBound = () => this.layoutBoard();
    this.scale.on('resize', this.onResizeBound);
    this.layoutBoard();

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      const cell = this.screenToGrid(pointer.x, pointer.y);
      this.hoverTile = cell;
    });

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (!this.sim || this.sim.screen !== 'playing' || this.sim.paused) return;
      sound.unlockAndStartBgm();
      const cell = this.screenToGrid(pointer.x, pointer.y);
      if (!cell) return;
      const ok = this.sim.placeTool(this.sim.selectedTool, cell.col, cell.row);
      if (!ok) {
        sound.play('warning', { volume: 0.45 });
      }
    });

    this.onFxBound = (ev: FxEvent) => this.handleFx(ev);
    if (this.sim) {
      this.sim.on('fx', this.onFxBound);
    }

    this.events.once('shutdown', () => {
      this.scale.off('resize', this.onResizeBound);
      if (this.sim) this.sim.off('fx', this.onFxBound);
    });
  }

  public layoutBoard(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    const isShort = h < 460;
    const topSafe = isShort ? 108 : 124;
    const bottomSafe = isShort ? 76 : 120;
    const sideSafe = 16;

    const availW = Math.max(240, w - sideSafe * 2);
    const availH = Math.max(160, h - topSafe - bottomSafe);
    this.tileSize = Math.floor(Math.min(availW / GRID_COLS, availH / GRID_ROWS));
    const boardW = this.tileSize * GRID_COLS;
    const boardH = this.tileSize * GRID_ROWS;
    this.boardX = Math.floor((w - boardW) / 2);
    this.boardY = Math.floor(topSafe + (availH - boardH) / 2);

    this.repositionAllSprites();
    this.updateLandmarkPositions();
  }

  private updateLandmarkPositions(): void {
    if (this.labelTexts.length < 4) return;
    const ts = this.tileSize;
    const fontSize = ts < 34 ? '10px' : '12px';
    for (const txt of this.labelTexts) {
      txt.setFontSize(fontSize);
    }
    this.labelTexts[0].setPosition(this.boardX + 2.0 * ts, this.boardY + 0.55 * ts);
    this.labelTexts[1].setPosition(this.boardX + 2.4 * ts, this.boardY + 9.45 * ts);
    this.labelTexts[2].setPosition(this.boardX + 10.5 * ts, this.boardY + 0.55 * ts);
    this.labelTexts[3].setPosition(this.boardX + 13.5 * ts, this.boardY + 9.45 * ts);
  }

  private screenToGrid(px: number, py: number): { col: number; row: number } | null {
    const col = Math.floor((px - this.boardX) / this.tileSize);
    const row = Math.floor((py - this.boardY) / this.tileSize);
    if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) return null;
    return { col, row };
  }

  private gridCenter(col: number, row: number): { x: number; y: number } {
    return {
      x: this.boardX + (col + 0.5) * this.tileSize,
      y: this.boardY + (row + 0.5) * this.tileSize,
    };
  }

  private handleFx(ev: FxEvent): void {
    const pos = this.gridCenter(ev.col, ev.row);
    if (ev.type === 'splash') {
      sound.play('water', { volume: 0.7 });
      this.spawnBurst(pos.x, pos.y, 0x5be0eb, 14);
    } else if (ev.type === 'sprout') {
      sound.play('plant', { volume: 0.7 });
      this.spawnBurst(pos.x, pos.y, 0x76e883, 12);
    } else if (ev.type === 'seed') {
      sound.play('bird', { volume: 0.55 });
      this.spawnBurst(pos.x, pos.y, 0xffdc66, 12);
    } else if (ev.type === 'build') {
      sound.play('build', { volume: 0.7 });
      this.spawnBurst(pos.x, pos.y, 0xe8c58b, 10);
    } else if (ev.type === 'wildlife') {
      if (this.sim.selectedTool === 'reintro_wolf') sound.play('wolf', { volume: 0.65 });
      else sound.play('milestone', { volume: 0.6 });
      this.spawnBurst(pos.x, pos.y, 0x9cf0aa, 14);
    } else if (ev.type === 'pest') {
      sound.play('warning', { volume: 0.5 });
      this.spawnBurst(pos.x, pos.y, 0xd46f4d, 10);
    }
  }

  private spawnBurst(x: number, y: number, color: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 28 + Math.random() * 64;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 12,
        life: 0,
        maxLife: 0.55 + Math.random() * 0.35,
        color,
        radius: 2.5 + Math.random() * 2.5,
      });
    }
  }

  public update(_time: number, delta: number): void {
    if (!this.sim) return;
    const dt = Math.min(delta / 1000, 0.1);
    this.elapsed += dt;

    if (this.sim.screen === 'playing' && !this.sim.paused) {
      this.sim.step(dt);
    }

    // Update ambient highway cars
    for (const car of this.cars) {
      car.y += car.lane * car.speed * dt;
      if (car.y > GRID_ROWS + 0.6) car.y = -0.6;
      if (car.y < -0.6) car.y = GRID_ROWS + 0.6;
    }

    this.drawTerrain();
    this.drawHighwayAndCars();
    this.syncStructureSprites();
    this.syncWildlifeSprites();
    this.drawHighlights();
    this.updateAndDrawParticles(dt);
  }

  private drawTerrain(): void {
    const g = this.terrainGfx;
    g.clear();
    const ts = this.tileSize;

    // Outer frame shadow / warm earth border
    g.fillStyle(0x1b261e, 1);
    g.fillRoundedRect(this.boardX - 6, this.boardY - 6, GRID_COLS * ts + 12, GRID_ROWS * ts + 12, 12);

    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const t = this.sim.tiles[r][c];
        const x = this.boardX + c * ts;
        const y = this.boardY + r * ts;

        const baseColor = this.getTileColor(t);
        g.fillStyle(baseColor, 1);
        g.fillRect(x, y, ts, ts);

        // Geometric faceted diagonal shading for the lush geometric-landscape aesthetic
        const facetColor = lerpColor(baseColor, 0xffffff, 0.07);
        const shadowFacet = lerpColor(baseColor, 0x162418, 0.08);
        g.fillStyle((c + r) % 2 === 0 ? facetColor : shadowFacet, 1);
        g.fillTriangle(x, y, x + ts, y, x, y + ts);

        // Dry cracked earth lines when parched
        if (t.base === 'soil' && t.hydration < 0.25) {
          g.lineStyle(1, 0xa88f64, 0.35 * (1 - t.hydration / 0.25));
          g.beginPath();
          g.moveTo(x + ts * 0.2, y + ts * 0.35);
          g.lineTo(x + ts * 0.5, y + ts * 0.55);
          g.lineTo(x + ts * 0.78, y + ts * 0.42);
          g.strokePath();
        }

        // Lush grass/flower geometric dots on hydrated emerald tiles
        if ((t.base === 'soil' || t.base === 'park_west' || t.base === 'park_east') && t.hydration >= 0.4) {
          const alpha = Math.min(0.65, (t.hydration - 0.35) * 1.1);
          g.fillStyle(0xa8e890, alpha);
          g.fillCircle(x + ts * 0.25, y + ts * 0.28, Math.max(1.5, ts * 0.045));
          g.fillCircle(x + ts * 0.72, y + ts * 0.7, Math.max(1.5, ts * 0.04));
        }

        // Flowing water ripples in gully & river
        if (t.base === 'river' || t.base === 'gully') {
          const shimmer = ((this.elapsed * (0.9 + t.waterFlow) + c * 0.35 + r * 0.2) % 1);
          const waveAlpha = t.hydration > 0.4 ? 0.55 : 0.22;
          g.lineStyle(Math.max(1.5, ts * 0.045), t.hydration > 0.45 ? 0xbdf7ff : 0xe3d6b8, waveAlpha);
          const wy = y + ts * (0.2 + shimmer * 0.6);
          g.beginPath();
          g.moveTo(x + ts * 0.22, wy);
          g.lineTo(x + ts * 0.5, wy + ts * 0.08);
          g.lineTo(x + ts * 0.78, wy);
          g.strokePath();
        }

        // Subtle geometric grid seam
        g.lineStyle(1, 0x243326, 0.14);
        g.strokeRect(x, y, ts, ts);
      }
    }
  }

  private getTileColor(t: TileData): number {
    if (t.base === 'highway') {
      return 0x45494e;
    }
    if (t.base === 'gully') {
      // Parched canyon sandstone -> cool cascade teal
      return lerpColor(0xb88b63, 0x3b9aa8, t.hydration);
    }
    if (t.base === 'river') {
      // Dry cracked riverbed clay -> vibrant turquoise wetland pool
      return lerpColor(0xc2a882, 0x269fb3, t.hydration);
    }
    if (t.base === 'park_west' || t.base === 'park_east') {
      return lerpColor(0x6fa168, 0x2f9458, t.hydration);
    }
    // Dusty beige/ochre overgrazed soil -> warm sage -> lush emerald wetland
    if (t.hydration < 0.45) {
      return lerpColor(0xdcc79f, 0x82b874, t.hydration / 0.45);
    }
    return lerpColor(0x82b874, 0x329c5c, (t.hydration - 0.45) / 0.55);
  }

  private drawHighwayAndCars(): void {
    const g = this.highwayGfx;
    g.clear();
    const ts = this.tileSize;
    const hx = this.boardX + 10 * ts;

    // Road shoulders
    g.fillStyle(0x32363b, 1);
    g.fillRect(hx, this.boardY, ts, GRID_ROWS * ts);
    g.fillStyle(0x4b5057, 1);
    g.fillRect(hx + ts * 0.08, this.boardY, ts * 0.84, GRID_ROWS * ts);

    // Dashed yellow center line
    g.fillStyle(0xe8c454, 0.85);
    for (let r = 0; r < GRID_ROWS; r++) {
      const tile = this.sim.tiles[r][10];
      if (tile.structure === 'wildlife_overpass') continue;
      const y = this.boardY + r * ts;
      g.fillRect(hx + ts * 0.47, y + ts * 0.14, Math.max(2, ts * 0.06), ts * 0.28);
      g.fillRect(hx + ts * 0.47, y + ts * 0.58, Math.max(2, ts * 0.06), ts * 0.28);
    }

    // Little geometric cars (rendered below overpass sprites which are at depth 12)
    for (const car of this.cars) {
      const cy = this.boardY + car.y * ts;
      if (cy < this.boardY - ts * 0.3 || cy > this.boardY + GRID_ROWS * ts + ts * 0.3) continue;
      const cx = hx + (car.lane > 0 ? ts * 0.72 : ts * 0.28);
      const cw = ts * 0.24;
      const ch = ts * 0.42;
      g.fillStyle(car.color, 1);
      g.fillRoundedRect(cx - cw / 2, cy - ch / 2, cw, ch, 3);
      g.fillStyle(0x222930, 0.75);
      g.fillRect(cx - cw * 0.35, cy - ch * 0.18, cw * 0.7, ch * 0.32);
    }
  }

  private syncStructureSprites(): void {
    const activeKeys = new Set<string>();
    const ts = this.tileSize;

    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const t = this.sim.tiles[r][c];
        if (t.structure === 'none') continue;
        const key = `${c},${r}`;
        activeKeys.add(key);

        let spr = this.structureSprites.get(key);
        const pos = this.gridCenter(c, r);
        if (!spr) {
          spr = this.add.image(pos.x, pos.y, t.structure);
          spr.setDepth(t.structure === 'wildlife_overpass' ? 12 : 10);
          spr.setScale(0.05);
          this.tweens.add({
            targets: spr,
            scale: this.getStructureScale(t.structure),
            duration: 280,
            ease: 'Back.easeOut',
          });
          this.structureSprites.set(key, spr);
        } else {
          spr.setPosition(pos.x, pos.y);
          if (!this.tweens.isTweening(spr)) {
            const baseScale = this.getStructureScale(t.structure);
            const sway =
              t.structure === 'native_polyculture' || t.structure === 'willow_stakes'
                ? 1 + Math.sin(this.elapsed * 2.2 + c + r) * 0.025
                : 1;
            spr.setScale(baseScale * sway);
          }
        }

        // Visual feedback if monoculture is pest-stressed
        if (t.structure === 'monoculture_pine' && t.stressed) {
          spr.setTint(0xc88a5b);
        } else if (t.grazedTimer > 0) {
          spr.setTint(0xd8c87e);
        } else {
          spr.clearTint();
        }

        if (t.structure === 'wildlife_overpass') {
          spr.setDisplaySize(ts * 1.48, ts * 0.92);
        }
      }
    }

    for (const [key, spr] of this.structureSprites.entries()) {
      if (!activeKeys.has(key)) {
        spr.destroy();
        this.structureSprites.delete(key);
      }
    }
  }

  private getStructureScale(structure: TileData['structure']): number {
    const ts = this.tileSize;
    if (structure === 'beaver_dam') return (ts * 1.02) / 256;
    if (structure === 'wildlife_overpass') return (ts * 1.45) / 256;
    if (structure === 'native_polyculture') return (ts * 0.98) / 256;
    if (structure === 'willow_stakes') return (ts * 0.88) / 256;
    return (ts * 0.94) / 256;
  }

  private syncWildlifeSprites(): void {
    const activeIds = new Set<number>();
    const ts = this.tileSize;

    for (const a of this.sim.wildlife) {
      activeIds.add(a.id);
      let spr = this.wildlifeSprites.get(a.id);
      const px = this.boardX + a.x * ts;
      const py = this.boardY + a.y * ts;

      if (!spr) {
        spr = this.add.image(px, py, a.species);
        spr.setDepth(a.species === 'songbird' ? 22 : 18);
        this.wildlifeSprites.set(a.id, spr);
      }

      const bob =
        a.species === 'songbird'
          ? Math.sin(this.elapsed * 9 + a.id) * 3.5
          : Math.sin(this.elapsed * 4 + a.id) * 1.2;
      spr.setPosition(px, py + bob);
      spr.setRotation(a.angle);

      const baseScale = this.getWildlifeScale(a);
      if (a.species === 'songbird') {
        const flap = 0.86 + Math.sin(this.elapsed * 14 + a.id) * 0.14;
        spr.setScale(baseScale, baseScale * flap);
      } else {
        spr.setScale(baseScale);
      }
    }

    for (const [id, spr] of this.wildlifeSprites.entries()) {
      if (!activeIds.has(id)) {
        spr.destroy();
        this.wildlifeSprites.delete(id);
      }
    }
  }

  private getWildlifeScale(a: WildlifeAgent): number {
    const ts = this.tileSize;
    switch (a.species) {
      case 'beaver':
        return (ts * 0.72) / 256;
      case 'songbird':
        return (ts * 0.62) / 256;
      case 'grazer':
        return (ts * 0.86) / 256;
      case 'wolf':
        return (ts * 0.82) / 256;
    }
  }

  private repositionAllSprites(): void {
    for (const [key, spr] of this.structureSprites.entries()) {
      const [cStr, rStr] = key.split(',');
      const c = Number(cStr);
      const r = Number(rStr);
      const t = this.sim?.getTile(c, r);
      const pos = this.gridCenter(c, r);
      spr.setPosition(pos.x, pos.y);
      if (t) {
        if (t.structure === 'wildlife_overpass') {
          spr.setDisplaySize(this.tileSize * 1.48, this.tileSize * 0.92);
        } else {
          spr.setScale(this.getStructureScale(t.structure));
        }
      }
    }
  }

  private drawHighlights(): void {
    const g = this.highlightGfx;
    g.clear();
    if (this.sim.screen !== 'playing' || this.sim.paused) return;

    const ts = this.tileSize;
    const tool = this.sim.selectedTool;
    const pulse = 0.5 + 0.5 * Math.sin(this.elapsed * 4.5);

    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        if (!this.sim.isValidPlacement(tool, c, r)) continue;
        const x = this.boardX + c * ts;
        const y = this.boardY + r * ts;

        const isHovered = this.hoverTile && this.hoverTile.col === c && this.hoverTile.row === r;
        const alpha = isHovered ? 0.42 : 0.14 + pulse * 0.12;
        const borderColor = isHovered ? 0xffffff : 0xffe07d;

        g.fillStyle(0x96f2a4, alpha);
        g.fillRect(x + 2, y + 2, ts - 4, ts - 4);
        g.lineStyle(isHovered ? 2.5 : 1.5, borderColor, isHovered ? 0.95 : 0.55 + pulse * 0.3);
        g.strokeRect(x + 2, y + 2, ts - 4, ts - 4);
      }
    }
  }

  private updateAndDrawParticles(dt: number): void {
    const g = this.fxGfx;
    g.clear();
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 45 * dt;
      const alpha = 1 - p.life / p.maxLife;
      g.fillStyle(p.color, alpha);
      g.fillCircle(p.x, p.y, p.radius * (0.6 + alpha * 0.5));
    }
  }
}
