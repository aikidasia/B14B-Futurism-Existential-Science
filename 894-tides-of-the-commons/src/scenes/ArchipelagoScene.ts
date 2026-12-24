import Phaser from 'phaser';
import { AudioManager } from '@pillowfort/web-kit/audio';
import {
  COIN_PER_FISH,
  getWaterHealthRatio,
} from '../simulation';
import { PlayerFleetState, SimulationState } from '../types';

interface FishSchoolEntity {
  x: number;
  y: number;
  vx: number;
  vy: number;
  fishCount: number;
  phase: number;
  radius: number;
  depletedCooldown: number;
}

interface JubileeBoatEntity {
  sprite: Phaser.GameObjects.Image;
  x: number;
  y: number;
  vx: number;
  vy: number;
  ringTimer: number;
}

interface FestivalRing {
  x: number;
  y: number;
  life: number;
  maxLife: number;
}

interface FloatingText {
  text: Phaser.GameObjects.Text;
  vy: number;
  life: number;
}

interface RippleFx {
  x: number;
  y: number;
  r: number;
  maxR: number;
  color: number;
  alpha: number;
}

interface IslandObstacle {
  sprite: Phaser.GameObjects.Image;
  relX: number;
  relY: number;
  radius: number;
}

export class ArchipelagoScene extends Phaser.Scene {
  private simState!: SimulationState;
  private audio!: AudioManager;
  private onSeasonFinish!: () => void;
  private onLiveViolation!: (playerId: 1 | 2) => void;
  private onLowStockWarning!: () => void;
  private onStateTick!: () => void;

  private waterTile!: Phaser.GameObjects.TileSprite;
  private murkOverlay!: Phaser.GameObjects.Rectangle;
  private gfxUnder!: Phaser.GameObjects.Graphics;
  private gfxOver!: Phaser.GameObjects.Graphics;

  private islands: IslandObstacle[] = [];
  private sanctuarySprites: Phaser.GameObjects.Image[] = [];
  private boatSprites!: [Phaser.GameObjects.Image, Phaser.GameObjects.Image];
  private boatLabels!: [Phaser.GameObjects.Text, Phaser.GameObjects.Text];

  private fishSchools: FishSchoolEntity[] = [];
  private jubileeBoats: JubileeBoatEntity[] = [];
  private festivalRings: FestivalRing[] = [];
  private ripples: RippleFx[] = [];
  private floatingTexts: FloatingText[] = [];

  private keysP1!: {
    up: Phaser.Input.Keyboard.Key;
    down: Phaser.Input.Keyboard.Key;
    left: Phaser.Input.Keyboard.Key;
    right: Phaser.Input.Keyboard.Key;
    cast: Phaser.Input.Keyboard.Key;
  };
  private keysP2!: {
    up: Phaser.Input.Keyboard.Key;
    down: Phaser.Input.Keyboard.Key;
    left: Phaser.Input.Keyboard.Key;
    right: Phaser.Input.Keyboard.Key;
    cast: Phaser.Input.Keyboard.Key;
  };

  private touchTarget: { x: number; y: number; active: boolean } = {
    x: 0,
    y: 0,
    active: false,
  };

  private boatCooldowns: [number, number] = [0, 0];
  private autoHarvestTimer: [number, number] = [0, 0];
  private wakeTimer = 0;
  private fireworkTimer = 0;
  private elapsed = 0;
  private worldW = 1280;
  private worldH = 720;
  private lowStockTriggered = false;
  private isPaused = false;
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super('ArchipelagoScene');
  }

  public configure(opts: {
    simState: SimulationState;
    audio: AudioManager;
    onSeasonFinish: () => void;
    onLiveViolation: (playerId: 1 | 2) => void;
    onLowStockWarning: () => void;
    onStateTick: () => void;
  }): void {
    this.simState = opts.simState;
    this.audio = opts.audio;
    this.onSeasonFinish = opts.onSeasonFinish;
    this.onLiveViolation = opts.onLiveViolation;
    this.onLowStockWarning = opts.onLowStockWarning;
    this.onStateTick = opts.onStateTick;
  }

  preload(): void {
    this.load.image('water_tile', 'assets/backgrounds/water_tile.png');
    this.load.image('boat_teal', 'assets/sprites/boat_teal.png');
    this.load.image('boat_coral', 'assets/sprites/boat_coral.png');
    this.load.image('boat_jubilee', 'assets/sprites/boat_jubilee.png');
    this.load.image('island_lush', 'assets/sprites/island_lush.png');
    this.load.image('island_rocky', 'assets/sprites/island_rocky.png');
    this.load.image('sanctuary_buoy', 'assets/sprites/sanctuary_buoy.png');
  }

  create(): void {
    this.worldW = this.scale.width;
    this.worldH = this.scale.height;
    this.islands = [];
    this.sanctuarySprites = [];
    this.fishSchools = [];
    this.jubileeBoats = [];
    this.festivalRings = [];
    this.ripples = [];
    this.floatingTexts = [];
    this.lowStockTriggered = false;
    this.isPaused = false;

    // Seamless tiled turquoise water
    this.waterTile = this.add
      .tileSprite(0, 0, this.worldW, this.worldH, 'water_tile')
      .setOrigin(0, 0)
      .setTileScale(0.55, 0.55)
      .setDepth(0);

    // Dynamic murky overlay that darkens/browns water when stock drops
    this.murkOverlay = this.add
      .rectangle(0, 0, this.worldW, this.worldH, 0x5c4f35, 0)
      .setOrigin(0, 0)
      .setDepth(1);

    // Graphics layers for underwater fish schools, sanctuary rings, wakes, and fireworks
    this.gfxUnder = this.add.graphics().setDepth(3);
    this.gfxOver = this.add.graphics().setDepth(12);

    // Place archipelago islands around the edges/corners so center bay stays open for sailing
    const islandSpecs: Array<{
      key: string;
      relX: number;
      relY: number;
      scale: number;
      radius: number;
    }> = [
      { key: 'island_lush', relX: 0.12, relY: 0.24, scale: 0.34, radius: 52 },
      { key: 'island_lush', relX: 0.88, relY: 0.74, scale: 0.32, radius: 50 },
      { key: 'island_rocky', relX: 0.86, relY: 0.22, scale: 0.36, radius: 34 },
      { key: 'island_rocky', relX: 0.14, relY: 0.77, scale: 0.34, radius: 32 },
    ];

    for (const spec of islandSpecs) {
      const sprite = this.add
        .image(spec.relX * this.worldW, spec.relY * this.worldH, spec.key)
        .setScale(spec.scale)
        .setDepth(5);
      this.islands.push({
        sprite,
        relX: spec.relX,
        relY: spec.relY,
        radius: spec.radius,
      });
    }

    // Sanctuary buoy sprites (up to 3, toggled visible based on treaty.sanctuaries)
    const buoyCoords = [
      { relX: 0.5, relY: 0.23 },
      { relX: 0.28, relY: 0.54 },
      { relX: 0.72, relY: 0.54 },
    ];
    for (const bc of buoyCoords) {
      const b = this.add
        .image(bc.relX * this.worldW, bc.relY * this.worldH, 'sanctuary_buoy')
        .setScale(0.22)
        .setDepth(6)
        .setVisible(false);
      b.setData('relX', bc.relX);
      b.setData('relY', bc.relY);
      this.sanctuarySprites.push(b);
    }

    // Player boats
    const p1Sprite = this.add
      .image(this.worldW * 0.36, this.worldH * 0.52, 'boat_teal')
      .setScale(0.32)
      .setDepth(9);
    const p2Sprite = this.add
      .image(this.worldW * 0.64, this.worldH * 0.52, 'boat_coral')
      .setScale(0.32)
      .setDepth(9);
    this.boatSprites = [p1Sprite, p2Sprite];

    const p1Label = this.add
      .text(p1Sprite.x, p1Sprite.y - 38, 'P1 Teal', {
        fontFamily: 'LilitaOne, VarelaRound, sans-serif',
        fontSize: '14px',
        color: '#ffffff',
        stroke: '#0a4c54',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(11);
    const p2Label = this.add
      .text(p2Sprite.x, p2Sprite.y - 38, 'P2 Coral', {
        fontFamily: 'LilitaOne, VarelaRound, sans-serif',
        fontSize: '14px',
        color: '#ffffff',
        stroke: '#8a2b14',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(11);
    this.boatLabels = [p1Label, p2Label];

    this.resetBoatPositions();
    this.spawnFishSchools();

    // Keyboard bindings (WASD+Space for P1, Arrows+Enter for P2)
    if (this.input.keyboard) {
      this.keysP1 = {
        up: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        down: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        left: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        right: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
        cast: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
      };
      this.keysP2 = {
        up: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.UP),
        down: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN),
        left: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT),
        right: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT),
        cast: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER),
      };
    }

    // Mouse / Touch steering on the ocean canvas
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.simState.screen !== 'playing' || this.isPaused) return;
      this.touchTarget = { x: pointer.x, y: pointer.y, active: true };
      // If clicking near a fish school, also trigger a net cast for active touch fleet
      this.tryCastNet(this.simState.activeTouchFleet);
    });
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (pointer.isDown && this.simState.screen === 'playing' && !this.isPaused) {
        this.touchTarget = { x: pointer.x, y: pointer.y, active: true };
      }
    });
    this.input.on('pointerup', () => {
      this.touchTarget.active = false;
    });

    // Responsive resize
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.handleResize(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
    });

    this.handleResize(this.worldW, this.worldH);
  }

  private handleResize(w: number, h: number): void {
    this.worldW = Math.max(320, w);
    this.worldH = Math.max(240, h);
    if (this.waterTile) {
      this.waterTile.setSize(this.worldW, this.worldH);
    }
    if (this.murkOverlay) {
      this.murkOverlay.setSize(this.worldW, this.worldH);
    }

    const scaleBoost = Math.min(1, Math.min(this.worldW / 960, this.worldH / 620));
    const boatScale = Phaser.Math.Clamp(0.32 * Math.max(0.72, scaleBoost), 0.22, 0.34);

    for (const isl of this.islands) {
      isl.sprite.setPosition(isl.relX * this.worldW, isl.relY * this.worldH);
      isl.sprite.setScale(
        (isl.sprite.texture.key === 'island_lush' ? 0.34 : 0.35) * Math.max(0.65, scaleBoost)
      );
    }

    for (const buoy of this.sanctuarySprites) {
      const rx = buoy.getData('relX') as number;
      const ry = buoy.getData('relY') as number;
      buoy.setPosition(rx * this.worldW, ry * this.worldH);
      buoy.setScale(0.22 * Math.max(0.72, scaleBoost));
    }

    if (this.boatSprites) {
      this.boatSprites[0].setScale(boatScale);
      this.boatSprites[1].setScale(boatScale);
      // Keep boats in bounds
      for (const p of this.simState.players) {
        p.x = Phaser.Math.Clamp(p.x, 48, this.worldW - 48);
        p.y = Phaser.Math.Clamp(p.y, 92, this.worldH - 84);
      }
    }
  }

  public resetBoatPositions(): void {
    const [p1, p2] = this.simState.players;
    p1.x = this.worldW * 0.36;
    p1.y = this.worldH * 0.52;
    p1.angle = 0;
    p2.x = this.worldW * 0.64;
    p2.y = this.worldH * 0.52;
    p2.angle = 0;
    this.touchTarget.active = false;
  }

  public startFishingSeason(): void {
    this.resetBoatPositions();
    this.syncSanctuaries();
    this.spawnFishSchools();
    this.clearJubileeBoats();
    if (this.simState.jubileeActive) {
      this.spawnJubileeBoats();
    }
    this.audio.playSfx('horn', { volume: 0.65 });
  }

  public syncSanctuaries(): void {
    const count = this.simState.treaty.sanctuaries;
    for (let i = 0; i < this.sanctuarySprites.length; i++) {
      this.sanctuarySprites[i].setVisible(i < count);
    }
  }

  public setPaused(paused: boolean): void {
    this.isPaused = paused;
  }

  public triggerCastForActiveTouchFleet(): void {
    if (this.simState.screen === 'playing' && !this.isPaused) {
      this.tryCastNet(this.simState.activeTouchFleet);
    }
  }

  private spawnFishSchools(): void {
    this.fishSchools = [];
    const targetCount = Math.max(3, Math.min(11, Math.round(this.simState.stock / 85) + 2));
    for (let i = 0; i < targetCount; i++) {
      const marginX = Math.max(90, this.worldW * 0.16);
      const marginY = Math.max(110, this.worldH * 0.22);
      this.fishSchools.push({
        x: Phaser.Math.Between(marginX, Math.max(marginX + 20, this.worldW - marginX)),
        y: Phaser.Math.Between(marginY, Math.max(marginY + 20, this.worldH - marginY)),
        vx: Phaser.Math.FloatBetween(-36, 36),
        vy: Phaser.Math.FloatBetween(-26, 26),
        fishCount: Phaser.Math.Between(28, 48),
        phase: Math.random() * Math.PI * 2,
        radius: 34,
        depletedCooldown: 0,
      });
    }
  }

  private clearJubileeBoats(): void {
    for (const jb of this.jubileeBoats) {
      jb.sprite.destroy();
    }
    this.jubileeBoats = [];
    this.festivalRings = [];
  }

  private spawnJubileeBoats(): void {
    this.clearJubileeBoats();
    for (let i = 0; i < 2; i++) {
      const fromLeft = i === 0;
      const startX = fromLeft ? 70 : this.worldW - 70;
      const startY = this.worldH * (fromLeft ? 0.34 : 0.66);
      const sprite = this.add
        .image(startX, startY, 'boat_jubilee')
        .setScale(0.28)
        .setDepth(8);
      this.jubileeBoats.push({
        sprite,
        x: startX,
        y: startY,
        vx: fromLeft ? 58 : -58,
        vy: fromLeft ? 10 : -10,
        ringTimer: 1.8 + i * 1.4,
      });
    }
  }

  public stepSimulation(dt: number): void {
    if (this.isPaused) return;
    this.elapsed += dt;

    // Gentle scrolling ocean waves
    if (this.waterTile) {
      this.waterTile.tilePositionX += dt * 11;
      this.waterTile.tilePositionY += dt * 5;
    }

    // Dynamic water clarity shift (vibrant turquoise -> murky olive/brown)
    const health = getWaterHealthRatio(this.simState);
    if (this.murkOverlay) {
      const murkAlpha = Phaser.Math.Clamp((1 - health) * 0.62, 0, 0.62);
      this.murkOverlay.setAlpha(murkAlpha);
    }
    if (this.waterTile) {
      const r = Math.round(Phaser.Math.Linear(175, 255, health));
      const g = Math.round(Phaser.Math.Linear(168, 255, health));
      const b = Math.round(Phaser.Math.Linear(135, 255, health));
      this.waterTile.setTint(Phaser.Display.Color.GetColor(r, g, b));
    }

    this.syncSanctuaries();
    this.updateFishSchools(dt);
    this.updateRipplesAndTexts(dt);

    if (this.simState.screen === 'playing') {
      this.updatePlayerMovement(dt);
      this.updateJubileeFestivities(dt);

      this.simState.seasonTimeLeft = Math.max(0, this.simState.seasonTimeLeft - dt);

      if (this.simState.stock <= 0 || this.simState.seasonTimeLeft <= 0) {
        this.onSeasonFinish();
      }
      this.onStateTick();
    } else {
      // Gentle idle bobbing on title/treaty/summary screens
      const [p1, p2] = this.simState.players;
      p1.y = this.worldH * 0.52 + Math.sin(this.elapsed * 2.1) * 6;
      p2.y = this.worldH * 0.52 + Math.cos(this.elapsed * 1.9) * 6;
      if (this.simState.jubileeActive) {
        this.updateJubileeFestivities(dt);
      }
    }

    this.syncBoatDisplayObjects();
    this.renderVectorOverlays();
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSimulation(dt);
  }

  private updatePlayerMovement(dt: number): void {
    const [p1, p2] = this.simState.players;

    // P1 keyboard vector
    let dx1 = 0;
    let dy1 = 0;
    if (this.keysP1) {
      if (this.keysP1.left.isDown) dx1 -= 1;
      if (this.keysP1.right.isDown) dx1 += 1;
      if (this.keysP1.up.isDown) dy1 -= 1;
      if (this.keysP1.down.isDown) dy1 += 1;
      if (Phaser.Input.Keyboard.JustDown(this.keysP1.cast)) {
        this.tryCastNet(1);
      }
    }

    // P2 keyboard vector
    let dx2 = 0;
    let dy2 = 0;
    if (this.keysP2) {
      if (this.keysP2.left.isDown) dx2 -= 1;
      if (this.keysP2.right.isDown) dx2 += 1;
      if (this.keysP2.up.isDown) dy2 -= 1;
      if (this.keysP2.down.isDown) dy2 += 1;
      if (Phaser.Input.Keyboard.JustDown(this.keysP2.cast)) {
        this.tryCastNet(2);
      }
    }

    // Touch / Mouse target steering for the activeTouchFleet
    if (this.touchTarget.active) {
      const targetPlayer = this.simState.activeTouchFleet === 1 ? p1 : p2;
      const vx = this.touchTarget.x - targetPlayer.x;
      const vy = this.touchTarget.y - targetPlayer.y;
      const dist = Math.hypot(vx, vy);
      if (dist > 14) {
        if (this.simState.activeTouchFleet === 1 && dx1 === 0 && dy1 === 0) {
          dx1 = vx / dist;
          dy1 = vy / dist;
        } else if (this.simState.activeTouchFleet === 2 && dx2 === 0 && dy2 === 0) {
          dx2 = vx / dist;
          dy2 = vy / dist;
        }
      }
    }

    this.moveBoat(p1, dx1, dy1, dt, 0);
    this.moveBoat(p2, dx2, dy2, dt, 1);

    // Passive gentle auto-harvest when hovering directly over a fish school
    for (let idx = 0; idx < 2; idx++) {
      this.boatCooldowns[idx] = Math.max(0, this.boatCooldowns[idx] - dt);
      this.autoHarvestTimer[idx] = Math.max(0, this.autoHarvestTimer[idx] - dt);
      if (this.autoHarvestTimer[idx] <= 0) {
        const p = this.simState.players[idx];
        const nearSchool = this.findNearestSchool(p.x, p.y, 46);
        if (nearSchool && !this.isInsideSanctuary(p.x, p.y)) {
          this.harvestFromSchool(p, nearSchool, p.restricted ? 3 : 6, false);
          this.autoHarvestTimer[idx] = 0.65;
        }
      }
    }

    // Wake ripples
    this.wakeTimer -= dt;
    if (this.wakeTimer <= 0) {
      this.wakeTimer = 0.22;
      if (dx1 !== 0 || dy1 !== 0) {
        this.ripples.push({ x: p1.x, y: p1.y, r: 10, maxR: 32, color: 0xffffff, alpha: 0.45 });
      }
      if (dx2 !== 0 || dy2 !== 0) {
        this.ripples.push({ x: p2.x, y: p2.y, r: 10, maxR: 32, color: 0xffffff, alpha: 0.45 });
      }
    }
  }

  private moveBoat(
    player: PlayerFleetState,
    dx: number,
    dy: number,
    dt: number,
    _idx: number
  ): void {
    const len = Math.hypot(dx, dy);
    if (len > 0.01) {
      const nx = dx / len;
      const ny = dy / len;
      const baseSpeed = player.restricted ? 135 : 215;
      player.x += nx * baseSpeed * dt;
      player.y += ny * baseSpeed * dt;
      // Boats face upward in sprite texture, so add PI/2
      const targetAngle = Math.atan2(ny, nx) + Math.PI / 2;
      player.angle = Phaser.Math.Angle.RotateTo(player.angle, targetAngle, dt * 8);
    }

    // Clamp inside safe bay bounds
    player.x = Phaser.Math.Clamp(player.x, 42, this.worldW - 42);
    player.y = Phaser.Math.Clamp(player.y, 90, this.worldH - 86);

    // Gentle push-out from islands
    for (const isl of this.islands) {
      const ix = isl.sprite.x;
      const iy = isl.sprite.y;
      const dist = Math.hypot(player.x - ix, player.y - iy);
      const minDist = isl.radius + 22;
      if (dist < minDist && dist > 0.1) {
        player.x = ix + ((player.x - ix) / dist) * minDist;
        player.y = iy + ((player.y - iy) / dist) * minDist;
      }
    }
  }

  private isInsideSanctuary(x: number, y: number): boolean {
    const count = this.simState.treaty.sanctuaries;
    for (let i = 0; i < count; i++) {
      const b = this.sanctuarySprites[i];
      if (Math.hypot(x - b.x, y - b.y) < 62) {
        return true;
      }
    }
    return false;
  }

  private findNearestSchool(x: number, y: number, maxRange: number): FishSchoolEntity | null {
    let best: FishSchoolEntity | null = null;
    let bestD = maxRange;
    for (const s of this.fishSchools) {
      if (s.depletedCooldown > 0 || s.fishCount <= 0) continue;
      const d = Math.hypot(x - s.x, y - s.y);
      if (d < bestD) {
        bestD = d;
        best = s;
      }
    }
    return best;
  }

  public tryCastNet(playerId: 1 | 2): void {
    const idx = playerId - 1;
    if (this.boatCooldowns[idx] > 0) return;
    const p = this.simState.players[idx];
    this.boatCooldowns[idx] = 0.55;

    // Visual net-cast splash ripple
    const color = playerId === 1 ? 0x5ee8f5 : 0xff9e85;
    this.ripples.push({ x: p.x, y: p.y, r: 14, maxR: 72, color, alpha: 0.85 });
    this.audio.playSfx('splash', { volume: 0.6, jitter: 0.08 });

    if (this.isInsideSanctuary(p.x, p.y)) {
      this.spawnFloatText(p.x, p.y - 26, 'No-Take Sanctuary!', '#5ef2ad');
      return;
    }

    const school = this.findNearestSchool(p.x, p.y, 82);
    if (school) {
      const burst = p.restricted ? 8 : 16;
      this.harvestFromSchool(p, school, burst, true);
    }
  }

  private harvestFromSchool(
    player: PlayerFleetState,
    school: FishSchoolEntity,
    amount: number,
    playChime: boolean
  ): void {
    if (this.simState.stock <= 0) return;
    const actual = Math.min(amount, school.fishCount, Math.floor(this.simState.stock));
    if (actual <= 0) return;

    school.fishCount -= actual;
    this.simState.stock = Math.max(0, this.simState.stock - actual);
    player.seasonCatch += actual;
    player.totalCatch += actual;
    player.coins += actual * COIN_PER_FISH;

    if (playChime) {
      this.audio.playSfx('catch', { volume: 0.55, jitter: 0.06 });
    }

    const colorHex = player.id === 1 ? '#7cf6ff' : '#ffb49e';
    this.spawnFloatText(player.x, player.y - 28, `+${actual} fish`, colorHex);

    // Check live quota violation
    const limit = this.simState.treaty.quotaLimitPerFleet;
    if (
      this.simState.treaty.activeQuota !== 'open' &&
      player.seasonCatch > limit &&
      !player.violatedThisSeason
    ) {
      player.violatedThisSeason = true;
      this.audio.playSfx('warning', { volume: 0.7 });
      this.spawnFloatText(player.x, player.y - 48, 'OVER QUOTA!', '#ff6b6b');
      if (this.simState.treaty.monitoringEnabled) {
        this.onLiveViolation(player.id);
      }
    }

    // Trigger murky water educational warning once when stock drops under 32%
    if (!this.lowStockTriggered && this.simState.stock > 0 && this.simState.stock < 320) {
      this.lowStockTriggered = true;
      this.onLowStockWarning();
    }

    // Respawn school elsewhere if emptied
    if (school.fishCount <= 0) {
      school.depletedCooldown = 2.5;
    }
  }

  private updateFishSchools(dt: number): void {
    const stockFactor = Math.max(0.15, Math.min(1, this.simState.stock / 600));
    for (const s of this.fishSchools) {
      s.phase += dt * 3.2;
      if (s.depletedCooldown > 0) {
        s.depletedCooldown -= dt;
        if (s.depletedCooldown <= 0 && this.simState.stock > 10) {
          s.x = Phaser.Math.Between(110, Math.max(130, this.worldW - 110));
          s.y = Phaser.Math.Between(120, Math.max(140, this.worldH - 120));
          s.fishCount = Math.max(14, Math.round(36 * stockFactor));
        }
        continue;
      }

      s.x += s.vx * dt;
      s.y += s.vy * dt;

      // Gentle bounce off bay bounds
      if (s.x < 70 || s.x > this.worldW - 70) s.vx *= -1;
      if (s.y < 105 || s.y > this.worldH - 98) s.vy *= -1;
      s.x = Phaser.Math.Clamp(s.x, 70, this.worldW - 70);
      s.y = Phaser.Math.Clamp(s.y, 105, this.worldH - 98);
    }
  }

  private updateJubileeFestivities(dt: number): void {
    // Move bonus mini-game Jubilee Parade Boats & drop golden festival rings
    for (const jb of this.jubileeBoats) {
      jb.x += jb.vx * dt;
      jb.y += jb.vy * dt + Math.sin(this.elapsed * 2.5) * 14 * dt;

      if (jb.x < 55 || jb.x > this.worldW - 55) jb.vx *= -1;
      if (jb.y < 110 || jb.y > this.worldH - 110) jb.vy *= -1;

      jb.sprite.setPosition(jb.x, jb.y);
      jb.sprite.setRotation(Math.atan2(jb.vy, jb.vx) + Math.PI / 2);

      jb.ringTimer -= dt;
      if (jb.ringTimer <= 0 && this.simState.screen === 'playing') {
        jb.ringTimer = 2.6;
        this.festivalRings.push({
          x: jb.x,
          y: jb.y,
          life: 6.5,
          maxLife: 6.5,
        });
      }
    }

    // Check players collecting golden festival rings
    for (let i = this.festivalRings.length - 1; i >= 0; i--) {
      const ring = this.festivalRings[i];
      ring.life -= dt;
      if (ring.life <= 0) {
        this.festivalRings.splice(i, 1);
        continue;
      }
      for (const p of this.simState.players) {
        if (Math.hypot(p.x - ring.x, p.y - ring.y) < 42) {
          p.festivalPoints += 25;
          p.coins += 15;
          this.audio.playSfx('jubilee', { volume: 0.45 });
          this.spawnFloatText(ring.x, ring.y - 18, '+25 Jubilee!', '#ffe169');
          this.ripples.push({
            x: ring.x,
            y: ring.y,
            r: 12,
            maxR: 65,
            color: 0xf4b942,
            alpha: 0.9,
          });
          this.festivalRings.splice(i, 1);
          break;
        }
      }
    }

    // Celebratory harbor fireworks sparkles
    this.fireworkTimer -= dt;
    if (this.fireworkTimer <= 0) {
      this.fireworkTimer = 1.6;
      const fx = Phaser.Math.Between(120, Math.max(140, this.worldW - 120));
      const fy = Phaser.Math.Between(110, Math.max(130, this.worldH - 130));
      const colors = [0xf4b942, 0xee6c4d, 0x5ef2ad, 0x4be3f0];
      const col = colors[Math.floor(Math.random() * colors.length)];
      this.ripples.push({ x: fx, y: fy, r: 8, maxR: 54, color: col, alpha: 0.85 });
    }
  }

  private updateRipplesAndTexts(dt: number): void {
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const r = this.ripples[i];
      r.r += (r.maxR - r.r) * Math.min(1, dt * 5.2);
      r.alpha -= dt * 1.1;
      if (r.alpha <= 0) {
        this.ripples.splice(i, 1);
      }
    }

    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.text.y += ft.vy * dt;
      ft.life -= dt;
      ft.text.setAlpha(Math.max(0, ft.life));
      if (ft.life <= 0) {
        ft.text.destroy();
        this.floatingTexts.splice(i, 1);
      }
    }
  }

  private spawnFloatText(x: number, y: number, msg: string, color: string): void {
    const text = this.add
      .text(x, y, msg, {
        fontFamily: 'LilitaOne, VarelaRound, sans-serif',
        fontSize: '18px',
        color,
        stroke: '#091d2b',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(15);
    this.floatingTexts.push({ text, vy: -36, life: 1.1 });
  }

  private syncBoatDisplayObjects(): void {
    if (!this.boatSprites) return;
    for (let i = 0; i < 2; i++) {
      const p = this.simState.players[i];
      const sp = this.boatSprites[i];
      const lbl = this.boatLabels[i];
      sp.setPosition(p.x, p.y);
      sp.setRotation(p.angle);
      lbl.setPosition(p.x, p.y - 36);
      lbl.setText(
        p.restricted ? `P${p.id} (Restricted)` : i === 0 ? 'P1 Teal' : 'P2 Coral'
      );
    }
  }

  private renderVectorOverlays(): void {
    this.gfxUnder.clear();
    this.gfxOver.clear();

    // 1. Sanctuary protected glowing rings
    const sanctCount = this.simState.treaty.sanctuaries;
    for (let i = 0; i < sanctCount; i++) {
      const b = this.sanctuarySprites[i];
      const pulse = 58 + Math.sin(this.elapsed * 2.5 + i) * 5;
      this.gfxUnder.fillStyle(0x20a36a, 0.18);
      this.gfxUnder.fillCircle(b.x, b.y, pulse);
      this.gfxUnder.lineStyle(3, 0x5ef2ad, 0.72);
      this.gfxUnder.strokeCircle(b.x, b.y, pulse);
    }

    // 2. Underwater Fish Schools
    const health = getWaterHealthRatio(this.simState);
    const fishColor = health > 0.35 ? 0xd9faff : 0xb8c2a8;
    for (const s of this.fishSchools) {
      if (s.depletedCooldown > 0 || s.fishCount <= 0) continue;
      // Soft shadow pool
      this.gfxUnder.fillStyle(0x093545, 0.24);
      this.gfxUnder.fillCircle(s.x, s.y, s.radius);
      // Individual darting fish silhouettes in the pod
      const count = Math.max(3, Math.min(8, Math.ceil(s.fishCount / 6)));
      this.gfxUnder.fillStyle(fishColor, 0.88);
      for (let f = 0; f < count; f++) {
        const ang = s.phase + (f * Math.PI * 2) / count;
        const dist = 8 + (f % 3) * 8;
        const fx = s.x + Math.cos(ang) * dist;
        const fy = s.y + Math.sin(ang) * dist * 0.75;
        this.gfxUnder.fillEllipse(fx, fy, 11, 5);
      }
    }

    // 3. Jubilee golden festival bonus rings
    for (const ring of this.festivalRings) {
      const pulse = 20 + Math.sin(this.elapsed * 6) * 4;
      this.gfxOver.lineStyle(4, 0xffe169, Math.min(1, ring.life));
      this.gfxOver.strokeCircle(ring.x, ring.y, pulse);
      this.gfxOver.fillStyle(0xf4b942, 0.28 * Math.min(1, ring.life));
      this.gfxOver.fillCircle(ring.x, ring.y, pulse - 4);
    }

    // 4. Water ripples & net splashes
    for (const r of this.ripples) {
      this.gfxOver.lineStyle(3, r.color, Math.max(0, r.alpha));
      this.gfxOver.strokeCircle(r.x, r.y, r.r);
    }

    // 5. Monitoring patrol perimeter shimmer when active
    if (this.simState.treaty.monitoringEnabled && this.simState.screen === 'playing') {
      this.gfxOver.lineStyle(2, 0xf4b942, 0.35);
      this.gfxOver.strokeRoundedRect(24, 82, this.worldW - 48, this.worldH - 160, 18);
    }
  }
}
