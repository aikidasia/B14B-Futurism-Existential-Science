import Phaser from 'phaser';
import { TUTORIAL_STEPS } from '../education';
import { CitySimulation, GRID_SIZE } from '../simulation';
import type { ActionResult, OverlayMode, TileData, ToolId } from '../types';

export const ISO_W = 128;
export const ISO_H = 64;

interface MovingAgent {
  kind: 'tram' | 'car' | 'bike';
  gx: number;
  gy: number;
  targetGx: number;
  targetGy: number;
  progress: number;
  speed: number;
  color: number;
  pauseTimer: number;
  sprite?: Phaser.GameObjects.Image;
}

export interface MetroSceneCallbacks {
  onReady: () => void;
  onAction: (gx: number, gy: number, tool: ToolId, result: ActionResult) => void;
  onSimTick: (info: { incomeEarned: number; gridlockStarted: boolean; newConcept?: string }) => void;
  onTileHover: (tile: TileData | null) => void;
}

export class MetroScene extends Phaser.Scene {
  public sim!: CitySimulation;
  public selectedTool: ToolId = 'tram_station';
  public overlayMode: OverlayMode = 'off';
  public tutorialStep = 0; // 0..3 active, -1 done
  public gameplayActive = false;
  public paused = false;

  private callbacks!: MetroSceneCallbacks;

  private slabGraphics!: Phaser.GameObjects.Graphics;
  private groundGraphics!: Phaser.GameObjects.Graphics;
  private overlayGraphics!: Phaser.GameObjects.Graphics;
  private agentGraphics!: Phaser.GameObjects.Graphics;
  private hoverGraphics!: Phaser.GameObjects.Graphics;

  private buildingSprites = new Map<string, Phaser.GameObjects.Image>();
  private agents: MovingAgent[] = [];

  private hoveredTile: { gx: number; gy: number } | null = null;
  private isDragging = false;
  private dragStartX = 0;
  private dragStartY = 0;
  private camStartX = 0;
  private camStartY = 0;
  private pointerMoved = false;

  private keys?: {
    w: Phaser.Input.Keyboard.Key;
    a: Phaser.Input.Keyboard.Key;
    s: Phaser.Input.Keyboard.Key;
    d: Phaser.Input.Keyboard.Key;
    up: Phaser.Input.Keyboard.Key;
    down: Phaser.Input.Keyboard.Key;
    left: Phaser.Input.Keyboard.Key;
    right: Phaser.Input.Keyboard.Key;
  };

  private pulseTime = 0;
  private resizeHandler?: () => void;

  constructor() {
    super({ key: 'MetroScene' });
  }

  public configure(sim: CitySimulation, callbacks: MetroSceneCallbacks): void {
    this.sim = sim;
    this.callbacks = callbacks;
  }

  public preload(): void {
    this.load.image('sprawl_house', 'assets/sprites/sprawl_house.png');
    this.load.image('mixed_use_1', 'assets/sprites/mixed_use_1.png');
    this.load.image('mixed_use_2', 'assets/sprites/mixed_use_2.png');
    this.load.image('tram_station', 'assets/sprites/tram_station.png');
    this.load.image('pocket_park', 'assets/sprites/pocket_park.png');
    this.load.image('civic_hub', 'assets/sprites/civic_hub.png');
    this.load.image('tram_car', 'assets/sprites/tram_car.png');
  }

  public create(): void {
    this.buildingSprites.clear();
    this.agents = [];
    this.hoveredTile = null;
    this.isDragging = false;
    this.dragStartX = 0;
    this.dragStartY = 0;
    this.camStartX = 0;
    this.camStartY = 0;
    this.pointerMoved = false;
    this.paused = false;
    this.pulseTime = 0;

    // Layer order: isometric earth slab -> ground tiles/roads/rails -> overlay -> buildings & trams (depth sorted) -> hover
    this.slabGraphics = this.add.graphics().setDepth(-20);
    this.groundGraphics = this.add.graphics().setDepth(0);
    this.overlayGraphics = this.add.graphics().setDepth(5);
    this.agentGraphics = this.add.graphics().setDepth(45);
    this.hoverGraphics = this.add.graphics().setDepth(500);

    this.drawIslandSlab();
    this.rebuildAllVisuals();
    this.syncAgents();
    this.fitCameraToCity();

    this.setupInput();

    this.resizeHandler = () => this.fitCameraToCity();
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
    });

    this.callbacks?.onReady();
  }

  public isoToWorld(gx: number, gy: number): { x: number; y: number } {
    return {
      x: (gx - gy) * (ISO_W / 2),
      y: (gx + gy) * (ISO_H / 2),
    };
  }

  public worldToIso(wx: number, wy: number): { gx: number; gy: number } {
    const halfW = ISO_W / 2;
    const halfH = ISO_H / 2;
    const gx = Math.floor((wx / halfW + wy / halfH) / 2);
    const gy = Math.floor((wy / halfH - wx / halfW) / 2);
    return { gx, gy };
  }

  public fitCameraToCity(): void {
    const cam = this.cameras.main;
    if (!cam) return;

    const w = this.scale.width;
    const h = this.scale.height;

    // City spans x in [-GRID_SIZE*ISO_W/2, +GRID_SIZE*ISO_W/2] and y in [0, GRID_SIZE*ISO_H]
    const cityW = GRID_SIZE * ISO_W + 140;
    const cityH = GRID_SIZE * ISO_H + 220;

    const zoomX = w / cityW;
    const zoomY = (h - 140) / cityH;
    const targetZoom = Phaser.Math.Clamp(Math.min(zoomX, zoomY), 0.42, 1.15);

    cam.setZoom(targetZoom);
    const center = this.isoToWorld((GRID_SIZE - 1) / 2, (GRID_SIZE - 1) / 2);
    cam.centerOn(center.x, center.y + 8);
  }

  public focusTile(gx: number, gy: number): void {
    const cam = this.cameras.main;
    if (!cam) return;
    const pos = this.isoToWorld(gx, gy);
    cam.pan(pos.x, pos.y, 420, 'Sine.easeInOut');
  }

  private setupInput(): void {
    if (this.input.keyboard) {
      this.keys = {
        w: this.input.keyboard.addKey('W'),
        a: this.input.keyboard.addKey('A'),
        s: this.input.keyboard.addKey('S'),
        d: this.input.keyboard.addKey('D'),
        up: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.UP),
        down: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN),
        left: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT),
        right: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT),
      };
    }

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (!this.gameplayActive || this.paused) return;
      this.isDragging = true;
      this.pointerMoved = false;
      this.dragStartX = pointer.x;
      this.dragStartY = pointer.y;
      this.camStartX = this.cameras.main.scrollX;
      this.camStartY = this.cameras.main.scrollY;
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.gameplayActive || this.paused) return;

      if (this.isDragging && pointer.isDown) {
        const dx = pointer.x - this.dragStartX;
        const dy = pointer.y - this.dragStartY;
        if (Math.hypot(dx, dy) > 10) {
          this.pointerMoved = true;
          const z = this.cameras.main.zoom;
          this.cameras.main.scrollX = this.camStartX - dx / z;
          this.cameras.main.scrollY = this.camStartY - dy / z;
        }
      }

      const wp = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      const { gx, gy } = this.worldToIso(wp.x, wp.y);
      const tile = this.sim.getTile(gx, gy);
      if (tile) {
        this.hoveredTile = { gx, gy };
        this.callbacks?.onTileHover(tile);
      } else {
        this.hoveredTile = null;
        this.callbacks?.onTileHover(null);
      }
    });

    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (!this.gameplayActive || this.paused) {
        this.isDragging = false;
        return;
      }
      const wasDrag = this.pointerMoved;
      this.isDragging = false;
      if (wasDrag) return;

      const wp = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      const { gx, gy } = this.worldToIso(wp.x, wp.y);
      this.handleTileTap(gx, gy);
    });

    this.input.on('wheel', (_p: Phaser.Input.Pointer, _objs: unknown[], _dx: number, dy: number) => {
      if (!this.gameplayActive || this.paused) return;
      const cam = this.cameras.main;
      const nextZoom = Phaser.Math.Clamp(cam.zoom - dy * 0.0008, 0.45, 1.55);
      cam.setZoom(nextZoom);
    });
  }

  public handleTileTap(gx: number, gy: number, overrideTool?: ToolId): ActionResult {
    const tool = overrideTool ?? this.selectedTool;
    const result = this.sim.applyTool(gx, gy, tool);

    if (result.ok) {
      this.rebuildGroundAndOverlays();
      this.updateBuildingSprite(gx, gy, true);
      this.syncAgents();
      this.spawnFloatingFeedback(gx, gy, result);
    }

    this.callbacks?.onAction(gx, gy, tool, result);
    return result;
  }

  public rebuildAllVisuals(): void {
    // Clear existing building sprites
    for (const sp of this.buildingSprites.values()) {
      sp.destroy();
    }
    this.buildingSprites.clear();

    this.rebuildGroundAndOverlays();

    for (let gy = 0; gy < GRID_SIZE; gy++) {
      for (let gx = 0; gx < GRID_SIZE; gx++) {
        this.updateBuildingSprite(gx, gy, false);
      }
    }
    this.syncAgents();
  }

  private drawIslandSlab(): void {
    const g = this.slabGraphics;
    g.clear();

    const top = this.isoToWorld(0, 0);
    const right = this.isoToWorld(GRID_SIZE, 0);
    const bottom = this.isoToWorld(GRID_SIZE, GRID_SIZE);
    const left = this.isoToWorld(0, GRID_SIZE);
    const depth = 26;

    // Soft drop shadow beneath the floating isometric island
    g.fillStyle(0x13424a, 0.16);
    g.beginPath();
    g.moveTo(top.x, top.y + depth + 16);
    g.lineTo(right.x + 12, right.y + depth + 16);
    g.lineTo(bottom.x, bottom.y + depth + 24);
    g.lineTo(left.x - 12, left.y + depth + 16);
    g.closePath();
    g.fillPath();

    // Left cutaway face (warm sandstone)
    g.fillStyle(0xc5b299, 1);
    g.beginPath();
    g.moveTo(left.x, left.y);
    g.lineTo(bottom.x, bottom.y);
    g.lineTo(bottom.x, bottom.y + depth);
    g.lineTo(left.x, left.y + depth);
    g.closePath();
    g.fillPath();

    // Right cutaway face (slightly deeper shaded terracotta-stone)
    g.fillStyle(0xa89278, 1);
    g.beginPath();
    g.moveTo(bottom.x, bottom.y);
    g.lineTo(right.x, right.y);
    g.lineTo(right.x, right.y + depth);
    g.lineTo(bottom.x, bottom.y + depth);
    g.closePath();
    g.fillPath();

    // Top turf border
    g.fillStyle(0x8ec97e, 1);
    g.beginPath();
    g.moveTo(top.x, top.y);
    g.lineTo(right.x, right.y);
    g.lineTo(bottom.x, bottom.y);
    g.lineTo(left.x, left.y);
    g.closePath();
    g.fillPath();
  }

  public rebuildGroundAndOverlays(): void {
    const g = this.groundGraphics;
    g.clear();

    for (let gy = 0; gy < GRID_SIZE; gy++) {
      for (let gx = 0; gx < GRID_SIZE; gx++) {
        const tile = this.sim.tiles[gy][gx];
        this.drawGroundTile(g, tile);
      }
    }

    this.drawOverlayLayer();
  }

  private drawDiamond(
    g: Phaser.GameObjects.Graphics,
    cx: number,
    cy: number,
    fillColor: number,
    fillAlpha: number,
    strokeColor?: number,
    strokeAlpha = 0.25,
    inset = 0
  ): void {
    const hw = ISO_W / 2 - inset;
    const hh = ISO_H / 2 - inset * 0.5;
    g.fillStyle(fillColor, fillAlpha);
    g.beginPath();
    g.moveTo(cx, cy - hh);
    g.lineTo(cx + hw, cy);
    g.lineTo(cx, cy + hh);
    g.lineTo(cx - hw, cy);
    g.closePath();
    g.fillPath();

    if (strokeColor !== undefined) {
      g.lineStyle(1.5, strokeColor, strokeAlpha);
      g.strokePath();
    }
  }

  private drawGroundTile(g: Phaser.GameObjects.Graphics, tile: TileData): void {
    const { x, y } = this.isoToWorld(tile.gx + 0.5, tile.gy + 0.5);

    if (tile.type === 'road') {
      // Wide asphalt car road
      const asphalt = tile.gridlocked ? 0x6b4747 : 0x5c646d;
      this.drawDiamond(g, x, y, asphalt, 1, 0x454d55, 0.55);

      // Draw lane markings connecting to neighbor roads
      const dirs: Array<[number, number]> = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ];
      g.lineStyle(2.5, tile.gridlocked ? 0xff7766 : 0xf4d35e, 0.85);
      for (const [dx, dy] of dirs) {
        const nb = this.sim.getTile(tile.gx + dx, tile.gy + dy);
        if (nb && (nb.type === 'road' || nb.type === 'bike_lane')) {
          const edgeX = x + (dx - dy) * (ISO_W / 4);
          const edgeY = y + (dx + dy) * (ISO_H / 4);
          g.beginPath();
          g.moveTo(x, y);
          g.lineTo(edgeX, edgeY);
          g.strokePath();
        }
      }
      return;
    }

    if (tile.type === 'bike_lane') {
      // Crisp protected emerald bikeway with warm sandstone sidewalk edge
      this.drawDiamond(g, x, y, 0xdfe4d5, 1, 0x9eb09b, 0.4);
      this.drawDiamond(g, x, y, 0x20a874, 1, 0x168058, 0.6, 8);

      const dirs: Array<[number, number]> = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ];
      g.lineStyle(2.5, 0xe8fff5, 0.9);
      for (const [dx, dy] of dirs) {
        const nb = this.sim.getTile(tile.gx + dx, tile.gy + dy);
        if (nb && (nb.type === 'bike_lane' || nb.type === 'road' || nb.type === 'tram_station')) {
          const edgeX = x + (dx - dy) * (ISO_W / 4);
          const edgeY = y + (dx + dy) * (ISO_H / 4);
          g.beginPath();
          g.moveTo(x, y);
          g.lineTo(edgeX, edgeY);
          g.strokePath();
        }
      }
      return;
    }

    if (tile.type === 'tram_track') {
      // Sleek grassy eco-rail corridor
      this.drawDiamond(g, x, y, 0x89ce7e, 1, 0x62a85a, 0.45);
      this.drawDiamond(g, x, y, 0xb8d9a8, 0.7, undefined, 0, 10);

      const dirs: Array<[number, number]> = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ];
      let hasConn = false;
      for (const [dx, dy] of dirs) {
        const nb = this.sim.getTile(tile.gx + dx, tile.gy + dy);
        if (nb && (nb.type === 'tram_track' || nb.type === 'tram_station')) {
          hasConn = true;
          this.drawRailSegment(g, x, y, dx, dy);
        }
      }
      if (!hasConn) {
        // Default SW-NE rails so standalone track reads clearly
        this.drawRailSegment(g, x, y, 1, 0);
        this.drawRailSegment(g, x, y, -1, 0);
      }
      return;
    }

    if (tile.type === 'tram_station' || tile.type === 'civic_hub' || tile.type === 'mixed_use') {
      // Clean warm stone plaza base
      const plaza = tile.inWalkshed ? 0xeef3e2 : 0xe4e0d0;
      this.drawDiamond(g, x, y, plaza, 1, 0xbdb9a4, 0.5);
      return;
    }

    if (tile.type === 'pocket_park') {
      this.drawDiamond(g, x, y, 0x7bc96f, 1, 0x5aa650, 0.45);
      return;
    }

    // Empty or sprawl grass plot
    const grass = (tile.gx + tile.gy) % 2 === 0 ? 0x9cd483 : 0x93cc7b;
    this.drawDiamond(g, x, y, grass, 1, 0x77b062, 0.32);
  }

  private drawRailSegment(
    g: Phaser.GameObjects.Graphics,
    cx: number,
    cy: number,
    dx: number,
    dy: number
  ): void {
    const edgeX = cx + (dx - dy) * (ISO_W / 4);
    const edgeY = cy + (dx + dy) * (ISO_H / 4);
    // Perpendicular offset for twin rails
    const px = -(edgeY - cy) * 0.22;
    const py = (edgeX - cx) * 0.22;

    g.lineStyle(3.5, 0x3b6e78, 0.85);
    g.beginPath();
    g.moveTo(cx + px, cy + py);
    g.lineTo(edgeX + px, edgeY + py);
    g.moveTo(cx - px, cy - py);
    g.lineTo(edgeX - px, edgeY - py);
    g.strokePath();

    g.lineStyle(1.5, 0xd8f5f2, 0.9);
    g.beginPath();
    g.moveTo(cx + px, cy + py);
    g.lineTo(edgeX + px, edgeY + py);
    g.moveTo(cx - px, cy - py);
    g.lineTo(edgeX - px, edgeY - py);
    g.strokePath();
  }

  public drawOverlayLayer(): void {
    const g = this.overlayGraphics;
    g.clear();

    if (this.overlayMode === 'off') return;

    for (let gy = 0; gy < GRID_SIZE; gy++) {
      for (let gx = 0; gx < GRID_SIZE; gx++) {
        const tile = this.sim.tiles[gy][gx];
        const { x, y } = this.isoToWorld(gx + 0.5, gy + 0.5);

        if (this.overlayMode === 'walkshed') {
          if (tile.inWalkshed) {
            this.drawDiamond(g, x, y, 0x16d692, 0.34, 0x0ea672, 0.75, 2);
          } else {
            this.drawDiamond(g, x, y, 0x263840, 0.14, undefined, 0, 2);
          }
        } else if (this.overlayMode === 'carbon') {
          const h = tile.carbonHeat;
          const color = h > 0.65 ? 0xe84d3d : h > 0.32 ? 0xf2a93b : 0x1fc47c;
          this.drawDiamond(g, x, y, color, 0.42, color, 0.75, 2);
        }
      }
    }
  }

  private updateBuildingSprite(gx: number, gy: number, animatePop: boolean): void {
    const key = `${gx},${gy}`;
    const existing = this.buildingSprites.get(key);
    if (existing) {
      existing.destroy();
      this.buildingSprites.delete(key);
    }

    const tile = this.sim.tiles[gy][gx];
    let texKey: string | null = null;
    let scale = 0.52;
    let yOffset = 18;

    if (tile.type === 'sprawl') {
      texKey = 'sprawl_house';
      scale = 0.48;
      yOffset = 28;
    } else if (tile.type === 'mixed_use') {
      texKey = tile.variant === 0 ? 'mixed_use_1' : 'mixed_use_2';
      scale = 0.50;
      yOffset = 22;
    } else if (tile.type === 'tram_station') {
      texKey = 'tram_station';
      scale = 0.48;
      yOffset = 26;
    } else if (tile.type === 'pocket_park') {
      texKey = 'pocket_park';
      scale = 0.49;
      yOffset = 28;
    } else if (tile.type === 'civic_hub') {
      texKey = 'civic_hub';
      scale = 0.54;
      yOffset = 28;
    }

    if (!texKey) return;

    const { x, y } = this.isoToWorld(gx + 0.5, gy + 0.5);
    const sprite = this.add.image(x, y + yOffset, texKey);
    sprite.setOrigin(0.5, 1.0);
    sprite.setScale(scale);
    // Strict isometric painter's depth order
    sprite.setDepth(10 + (gx + gy) * 10 + (gx * 0.01));

    if (animatePop) {
      sprite.setScale(scale * 0.65);
      this.tweens.add({
        targets: sprite,
        scaleX: scale,
        scaleY: scale,
        duration: 240,
        ease: 'Back.easeOut',
      });
    }

    this.buildingSprites.set(key, sprite);
  }

  private syncAgents(): void {
    // Destroy old tram sprites
    for (const ag of this.agents) {
      if (ag.sprite) ag.sprite.destroy();
    }
    this.agents = [];

    // 1. Spawn electric trams on connected tram corridors
    const transitTiles = this.sim.getTransitTiles();
    if (transitTiles.length >= 2) {
      const desiredTrams = Math.min(4, Math.max(1, Math.floor(transitTiles.length / 3)));
      for (let i = 0; i < desiredTrams; i++) {
        const start = transitTiles[(i * 3) % transitTiles.length];
        const next = this.pickNeighbor(start.gx, start.gy, ['tram_track', 'tram_station']) ?? start;
        const pos = this.isoToWorld(start.gx + 0.5, start.gy + 0.5);
        const sp = this.add.image(pos.x, pos.y + 8, 'tram_car');
        sp.setOrigin(0.5, 0.85);
        sp.setScale(0.28);
        sp.setDepth(25 + (start.gx + start.gy) * 10);
        this.agents.push({
          kind: 'tram',
          gx: start.gx,
          gy: start.gy,
          targetGx: next.gx,
          targetGy: next.gy,
          progress: 0,
          speed: 0.75,
          color: 0x0f9d8c,
          pauseTimer: 0,
          sprite: sp,
        });
      }
    }

    // 2. Spawn tiny cyclists on bike lanes
    const bikeTiles = this.sim.getTilesOfType('bike_lane');
    const desiredBikes = Math.min(10, bikeTiles.length * 2);
    const bikeColors = [0x1fc19a, 0xf2a93b, 0xe8684a, 0x3b82f6];
    for (let i = 0; i < desiredBikes; i++) {
      const start = bikeTiles[i % bikeTiles.length];
      const next = this.pickNeighbor(start.gx, start.gy, ['bike_lane', 'road']) ?? start;
      this.agents.push({
        kind: 'bike',
        gx: start.gx,
        gy: start.gy,
        targetGx: next.gx,
        targetGy: next.gy,
        progress: (i * 0.37) % 1,
        speed: 0.62,
        color: bikeColors[i % bikeColors.length],
        pauseTimer: 0,
      });
    }

    // 3. Spawn cars on remaining car roads (fewer cars as roads shrink!)
    const roadTiles = this.sim.getTilesOfType('road');
    const desiredCars = Math.min(14, Math.floor(roadTiles.length * 0.5));
    const carColors = [0xd94343, 0xe07a5f, 0x5c6b73, 0xf2cc8f, 0x457b9d];
    for (let i = 0; i < desiredCars; i++) {
      const start = roadTiles[(i * 2) % roadTiles.length];
      const next = this.pickNeighbor(start.gx, start.gy, ['road']) ?? start;
      this.agents.push({
        kind: 'car',
        gx: start.gx,
        gy: start.gy,
        targetGx: next.gx,
        targetGy: next.gy,
        progress: (i * 0.29) % 1,
        speed: 0.42,
        color: carColors[i % carColors.length],
        pauseTimer: 0,
      });
    }
  }

  private pickNeighbor(
    gx: number,
    gy: number,
    allowed: string[],
    avoidGx = -1,
    avoidGy = -1
  ): TileData | null {
    const dirs = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ];
    const candidates: TileData[] = [];
    for (const [dx, dy] of dirs) {
      const nb = this.sim.getTile(gx + dx, gy + dy);
      if (nb && allowed.includes(nb.type)) {
        candidates.push(nb);
      }
    }
    if (candidates.length === 0) return null;
    const forward = candidates.filter((c) => !(c.gx === avoidGx && c.gy === avoidGy));
    const pool = forward.length > 0 ? forward : candidates;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  private spawnFloatingFeedback(gx: number, gy: number, result: ActionResult): void {
    const { x, y } = this.isoToWorld(gx + 0.5, gy + 0.5);
    const lines: string[] = [];

    if (result.clearedGridlock) {
      lines.push('JAM CLEARED! +80 CP');
    }
    if (result.carbonDelta < -0.05) {
      lines.push(`${result.carbonDelta.toFixed(1)}t CO₂`);
    }
    if (result.livabilityDelta > 0) {
      lines.push(`+${result.livabilityDelta} Livability`);
    }
    if (result.popDelta > 0) {
      lines.push(`+${result.popDelta} Pop`);
    }
    if (lines.length === 0) {
      lines.push('Updated!');
    }

    const txt = this.add.text(x, y - 34, lines.join('  '), {
      fontFamily: 'LilitaOne, sans-serif',
      fontSize: '18px',
      color: '#ecfff7',
      stroke: '#0b5d4c',
      strokeThickness: 5,
    });
    txt.setOrigin(0.5, 0.5);
    txt.setDepth(600);

    this.tweens.add({
      targets: txt,
      y: y - 92,
      alpha: 0,
      duration: 1450,
      ease: 'Cubic.easeOut',
      onComplete: () => txt.destroy(),
    });
  }

  public stepSimulation(dt: number): void {
    this.pulseTime += dt;

    // Step city simulation when actively playing (not paused on title or modal)
    if (this.gameplayActive && !this.paused) {
      const allowGridlock = this.tutorialStep < 0;
      const tick = this.sim.step(dt, allowGridlock);
      if (tick.incomeEarned > 0 || tick.gridlockStarted || tick.newConcept) {
        if (tick.gridlockStarted) {
          this.rebuildGroundAndOverlays();
        }
        this.callbacks?.onSimTick(tick);
      }
    }

    // Update animated trams, cyclists, and cars (alive even on title screen!)
    this.updateAgents(dt);
    this.drawDynamicHighlights();
  }

  private updateAgents(dt: number): void {
    const g = this.agentGraphics;
    g.clear();

    for (const ag of this.agents) {
      const curTile = this.sim.getTile(ag.gx, ag.gy);
      const isStuck = ag.kind === 'car' && curTile?.gridlocked;

      if (ag.pauseTimer > 0) {
        ag.pauseTimer -= dt;
      } else if (!isStuck) {
        ag.progress += ag.speed * dt;
        if (ag.progress >= 1) {
          ag.progress -= 1;
          const prevGx = ag.gx;
          const prevGy = ag.gy;
          ag.gx = ag.targetGx;
          ag.gy = ag.targetGy;

          const allowed =
            ag.kind === 'tram'
              ? ['tram_track', 'tram_station']
              : ag.kind === 'bike'
              ? ['bike_lane', 'road']
              : ['road'];
          const next = this.pickNeighbor(ag.gx, ag.gy, allowed, prevGx, prevGy);
          if (next) {
            ag.targetGx = next.gx;
            ag.targetGy = next.gy;
          }
          if (ag.kind === 'tram' && this.sim.getTile(ag.gx, ag.gy)?.type === 'tram_station') {
            ag.pauseTimer = 0.7;
          }
        }
      }

      const fx = Phaser.Math.Linear(ag.gx, ag.targetGx, ag.progress) + 0.5;
      const fy = Phaser.Math.Linear(ag.gy, ag.targetGy, ag.progress) + 0.5;
      const pos = this.isoToWorld(fx, fy);

      if (ag.kind === 'tram' && ag.sprite) {
        ag.sprite.setPosition(pos.x, pos.y + 8);
        ag.sprite.setDepth(20 + (fx + fy) * 10);
        // Flip tram horizontally when traveling south-west or north-west
        const dxScreen = ag.targetGx - ag.gx - (ag.targetGy - ag.gy);
        if (dxScreen !== 0) {
          ag.sprite.setFlipX(dxScreen < 0);
        }
      } else if (ag.kind === 'car') {
        // Stylized isometric compact car
        const wobble = isStuck ? Math.sin(this.pulseTime * 16 + ag.gx) * 1.2 : 0;
        g.fillStyle(0x1e2b30, 0.35);
        g.fillEllipse(pos.x, pos.y + 3, 18, 9);
        g.fillStyle(ag.color, 1);
        g.fillRoundedRect(pos.x - 8, pos.y - 6 + wobble, 16, 9, 3);
        g.fillStyle(0xdff6ff, 0.9);
        g.fillRoundedRect(pos.x - 4, pos.y - 5 + wobble, 8, 4, 2);

        if (isStuck) {
          // Red brake light + exhaust puff
          g.fillStyle(0xff3b30, 0.9);
          g.fillCircle(pos.x - 7, pos.y - 1, 2.5);
          const puffY = pos.y - 12 - ((this.pulseTime * 18 + ag.gx * 5) % 14);
          g.fillStyle(0x6e7377, 0.55);
          g.fillCircle(pos.x + 6, puffY, 3.5);
        }
      } else if (ag.kind === 'bike') {
        // Tiny cyclist with colorful helmet
        g.fillStyle(0x164a38, 0.35);
        g.fillEllipse(pos.x, pos.y + 2, 10, 5);
        g.lineStyle(2, 0x1e353d, 1);
        g.beginPath();
        g.moveTo(pos.x - 4, pos.y);
        g.lineTo(pos.x + 4, pos.y);
        g.strokePath();
        g.fillStyle(ag.color, 1);
        g.fillCircle(pos.x, pos.y - 6, 3.2);
      }
    }
  }

  private drawDynamicHighlights(): void {
    const g = this.hoverGraphics;
    g.clear();

    const pulse = 0.5 + 0.5 * Math.sin(this.pulseTime * 5.5);

    // 1. Gridlock pulsing red alerts on jammed road tiles
    if (this.sim.gridlock.active) {
      for (const jt of this.sim.gridlock.tiles) {
        const tile = this.sim.getTile(jt.gx, jt.gy);
        if (!tile || !tile.gridlocked) continue;
        const { x, y } = this.isoToWorld(jt.gx + 0.5, jt.gy + 0.5);
        this.drawDiamond(g, x, y, 0xff3b30, 0.14 + pulse * 0.18, 0xff5a4e, 0.9, 3);
      }
    }

    // 2. Tutorial target tile beacon
    if (this.gameplayActive && this.tutorialStep >= 0 && this.tutorialStep < TUTORIAL_STEPS.length) {
      const step = TUTORIAL_STEPS[this.tutorialStep];
      if (step.targetTile) {
        const { x, y } = this.isoToWorld(step.targetTile.gx + 0.5, step.targetTile.gy + 0.5);
        this.drawDiamond(g, x, y, 0x26f0b2, 0.22 + pulse * 0.22, 0xffffff, 0.95, 2);

        // Bouncing pointer arrow above target tile
        const arrowY = y - 54 - pulse * 10;
        g.fillStyle(0x13c995, 1);
        g.lineStyle(2.5, 0xffffff, 1);
        g.beginPath();
        g.moveTo(x, arrowY + 18);
        g.lineTo(x - 11, arrowY);
        g.lineTo(x + 11, arrowY);
        g.closePath();
        g.fillPath();
        g.strokePath();
      }
    }

    // 3. Hovered tile selection cursor
    if (this.gameplayActive && !this.paused && this.hoveredTile) {
      const { gx, gy } = this.hoveredTile;
      const check = this.sim.canApplyTool(gx, gy, this.selectedTool);
      const { x, y } = this.isoToWorld(gx + 0.5, gy + 0.5);
      const col = check.ok ? 0x1ee3a4 : 0xff6b57;
      this.drawDiamond(g, x, y, col, 0.22, col, 0.95, 1);
    }
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.1);

    // Keyboard camera panning
    if (this.gameplayActive && !this.paused && this.keys) {
      const panSpeed = 380 / this.cameras.main.zoom;
      if (this.keys.a.isDown || this.keys.left.isDown) this.cameras.main.scrollX -= panSpeed * dt;
      if (this.keys.d.isDown || this.keys.right.isDown) this.cameras.main.scrollX += panSpeed * dt;
      if (this.keys.w.isDown || this.keys.up.isDown) this.cameras.main.scrollY -= panSpeed * dt;
      if (this.keys.s.isDown || this.keys.down.isDown) this.cameras.main.scrollY += panSpeed * dt;
    }

    this.stepSimulation(dt);
  }
}
