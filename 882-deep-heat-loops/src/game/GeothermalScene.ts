import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import {
  BOTTOM_Y,
  MAX_DEPTH_KM,
  SURFACE_Y,
  STRATA_LAYERS,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  createInitialFaults,
  createInitialSites,
  depthKmToY,
  getTemperatureAt,
  tempToRgba
} from './worldData';
import { MILESTONES, UPGRADES } from '../data/education';
import type { GameAudio } from './audio';
import type {
  ConceptId,
  DrillSite,
  FaultLine,
  GameScreen,
  HudSnapshot,
  ToolMode,
  WellState
} from '../types';

export interface SceneEvents {
  hud: (snapshot: HudSnapshot) => void;
  concept: (id: ConceptId) => void;
  milestone: (level: number, title: string, reward: number) => void;
  victory: (summary: { supplyMw: number; carbonSavedTons: number; wellCount: number }) => void;
  toast: (msg: string) => void;
}

interface Snowflake {
  x: number;
  y: number;
  speedY: number;
  driftX: number;
  radius: number;
  alpha: number;
}

interface SteamPuff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  radius: number;
}

const SCAN_COST = 20;

export class GeothermalScene extends Phaser.Scene {
  public readonly eventsBus = new EventEmitter<SceneEvents>();

  private audio!: GameAudio;
  private screen: GameScreen = 'title';
  private paused = false;

  // Simulation state
  private sites: DrillSite[] = [];
  private faults: FaultLine[] = [];
  private credits = 240;
  private carbonSavedTons = 0;
  private supplyMw = 0;
  private demandMw = 45;
  private milestoneIndex = 0;
  private victoryShown = false;

  private activeTool: ToolMode = 'scan';
  private targetDepthKm = 4.0;
  private ownedUpgrades = new Set<string>();
  private seenConcepts = new Set<ConceptId>();
  private tutorialStep = 0; // 0: scan, 1: drill, 2: reach 45 MW, 3: done
  private tutorialHidden = false;

  private nextWellId = 1;
  private simClock = 0;
  private hudEmitAccum = 0;
  private pressureEventCooldown = 14;
  private faultShiftCooldown = 36;
  private drillSoundAccum = 0;

  // Display objects
  private skyTile!: Phaser.GameObjects.TileSprite;
  private geologyImg!: Phaser.GameObjects.Image;
  private heatmapGraphics!: Phaser.GameObjects.Graphics;
  private faultGraphics!: Phaser.GameObjects.Graphics;
  private loopGraphics!: Phaser.GameObjects.Graphics;
  private fxGraphics!: Phaser.GameObjects.Graphics;
  private citySprites: Phaser.GameObjects.Sprite[] = [];
  private interconnectPylon!: Phaser.GameObjects.Image;
  private siteMarkers: Array<{
    container: Phaser.GameObjects.Container;
    ring: Phaser.GameObjects.Arc;
    label: Phaser.GameObjects.Text;
    badge: Phaser.GameObjects.Text;
    rigSprite: Phaser.GameObjects.Image;
    probeSprite: Phaser.GameObjects.Image;
  }> = [];
  private snowflakes: Snowflake[] = [];
  private steamPuffs: SteamPuff[] = [];

  // Camera drag & keyboard pan
  private isDragging = false;
  private dragMoved = false;
  private dragStartX = 0;
  private dragCamStartX = 0;
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private keyA?: Phaser.Input.Keyboard.Key;
  private keyD?: Phaser.Input.Keyboard.Key;
  private panDir = 0;

  constructor() {
    super({ key: 'GeothermalScene' });
  }

  public bindAudio(audio: GameAudio): void {
    this.audio = audio;
  }

  public init(): void {
    this.screen = 'title';
    this.paused = false;
    this.sites = createInitialSites();
    this.faults = createInitialFaults();
    this.credits = 240;
    this.carbonSavedTons = 0;
    this.supplyMw = 0;
    this.demandMw = MILESTONES[0].targetMw;
    this.milestoneIndex = 0;
    this.victoryShown = false;
    this.activeTool = 'scan';
    this.targetDepthKm = 4.0;
    this.ownedUpgrades.clear();
    this.seenConcepts.clear();
    this.tutorialStep = 0;
    this.tutorialHidden = false;
    this.nextWellId = 1;
    this.simClock = 0;
    this.hudEmitAccum = 0;
    this.pressureEventCooldown = 13;
    this.faultShiftCooldown = 34;
    this.drillSoundAccum = 0;
    this.citySprites = [];
    this.siteMarkers = [];
    this.snowflakes = [];
    this.steamPuffs = [];
    this.isDragging = false;
    this.dragMoved = false;
    this.dragStartX = 0;
    this.dragCamStartX = 0;
    this.panDir = 0;
  }

  public preload(): void {
    this.load.image('sky_winter', 'assets/backgrounds/sky_winter.png');
    this.load.image('drill_rig', 'assets/sprites/drill_rig.png');
    this.load.image('probe_station', 'assets/sprites/probe_station.png');
    this.load.image('interconnect_pylon', 'assets/sprites/interconnect_pylon.png');
    this.load.spritesheet('city_buildings', 'assets/sprites/city_buildings_4x1.png', {
      frameWidth: 512,
      frameHeight: 512
    });
  }

  public create(): void {
    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    // 1. Winter Sky backdrop tiled horizontally
    this.skyTile = this.add
      .tileSprite(0, 0, WORLD_WIDTH, SURFACE_Y + 95, 'sky_winter')
      .setOrigin(0, 0)
      .setTileScale(0.36, 0.36)
      .setDepth(0);

    // 2. Baked Geological Cutaway Texture (strata, rock texture, ambient deep glow, depth ruler)
    this.bakeGeologyTexture();
    this.geologyImg = this.add.image(0, 0, 'geology_cutaway').setOrigin(0, 0).setDepth(2);

    // 3. Surface Eco-City Buildings along the winter horizon
    const buildingLayout = [
      { x: 115, frame: 0, scale: 0.27 },
      { x: 375, frame: 1, scale: 0.25 },
      { x: 645, frame: 2, scale: 0.27 },
      { x: 915, frame: 0, scale: 0.28 },
      { x: 1185, frame: 1, scale: 0.26 },
      { x: 1455, frame: 2, scale: 0.27 },
      { x: 1725, frame: 0, scale: 0.26 },
      { x: 1985, frame: 1, scale: 0.25 }
    ];
    for (const b of buildingLayout) {
      const sp = this.add
        .sprite(b.x, SURFACE_Y + 6, 'city_buildings', b.frame)
        .setOrigin(0.5, 1)
        .setScale(b.scale)
        .setDepth(4);
      this.citySprites.push(sp);
    }

    // Regional interconnect pylon (visible once unlocked)
    this.interconnectPylon = this.add
      .image(1185, SURFACE_Y + 5, 'interconnect_pylon')
      .setOrigin(0.5, 1)
      .setScale(0.52)
      .setDepth(5)
      .setVisible(false);

    // 4. Dynamic Graphics Layers
    this.heatmapGraphics = this.add.graphics().setDepth(3);
    this.faultGraphics = this.add.graphics().setDepth(6);
    this.loopGraphics = this.add.graphics().setDepth(7);
    this.fxGraphics = this.add.graphics().setDepth(12);

    // 5. Interactive Surface Drill Sites (A–G)
    this.createSiteMarkers();

    // 6. Winter Snowflakes
    for (let i = 0; i < 65; i++) {
      this.snowflakes.push({
        x: Math.random() * WORLD_WIDTH,
        y: Math.random() * (SURFACE_Y + 10),
        speedY: 16 + Math.random() * 24,
        driftX: -8 + Math.random() * 16,
        radius: 1.4 + Math.random() * 2.1,
        alpha: 0.35 + Math.random() * 0.55
      });
    }

    // 7. Input: Drag-to-pan & Click/Tap sites or wells
    this.setupInput();

    // 8. Responsive Layout
    this.applyCameraLayout(this.scale.width, this.scale.height);
    this.cameras.main.scrollX = Math.max(0, (WORLD_WIDTH - this.scale.width / this.cameras.main.zoom) * 0.45);
    this.scale.on('resize', this.onScaleResize, this);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.onScaleResize, this);
    });

    // Initial render & HUD sync
    this.redrawWorld();
    this.emitHud();
  }

  private bakeGeologyTexture(): void {
    const key = 'geology_cutaway';
    if (this.textures.exists(key)) return;

    const canvasTex = this.textures.createCanvas(key, WORLD_WIDTH, WORLD_HEIGHT);
    if (!canvasTex) return;
    const ctx = canvasTex.getContext();

    // Clear upper sky region so skyTile shines through
    ctx.clearRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    // Draw snowy ground cap
    ctx.fillStyle = '#e7eff8';
    ctx.fillRect(0, SURFACE_Y - 8, WORLD_WIDTH, 16);

    // Draw each geological stratum with organic wavy boundaries
    for (let i = 0; i < STRATA_LAYERS.length; i++) {
      const layer = STRATA_LAYERS[i];
      const yTop = depthKmToY(layer.startKm);
      const yBot = depthKmToY(layer.endKm);

      const grad = ctx.createLinearGradient(0, yTop, 0, yBot);
      grad.addColorStop(0, layer.baseColor);
      grad.addColorStop(1, layer.accentColor);

      ctx.beginPath();
      ctx.moveTo(0, yTop);
      for (let x = 0; x <= WORLD_WIDTH; x += 35) {
        const wave = i === 0 ? 0 : Math.sin(x * 0.008 + i * 2.1) * 10 + Math.cos(x * 0.019 + i) * 5;
        ctx.lineTo(x, yTop + wave);
      }
      ctx.lineTo(WORLD_WIDTH, yBot + 24);
      ctx.lineTo(0, yBot + 24);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();

      // Crisp geological boundary line
      ctx.beginPath();
      for (let x = 0; x <= WORLD_WIDTH; x += 35) {
        const wave = i === 0 ? 0 : Math.sin(x * 0.008 + i * 2.1) * 10 + Math.cos(x * 0.019 + i) * 5;
        if (x === 0) ctx.moveTo(x, yTop + wave);
        else ctx.lineTo(x, yTop + wave);
      }
      ctx.strokeStyle = i === 0 ? '#9ab3cc' : 'rgba(20, 14, 16, 0.55)';
      ctx.lineWidth = i === 0 ? 3 : 2;
      ctx.stroke();

      // Subtle rock strata streaks
      ctx.strokeStyle = 'rgba(255, 224, 178, 0.06)';
      ctx.lineWidth = 2;
      for (let s = 0; s < 14; s++) {
        const sx = ((s * 173 + i * 97) % (WORLD_WIDTH - 120)) + 40;
        const sy = yTop + 20 + ((s * 59) % Math.max(24, yBot - yTop - 35));
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + 65 + (s % 4) * 22, sy + Math.sin(s) * 4);
        ctx.stroke();
      }
    }

    // Bottom superheated mantle glow
    const mantleGrad = ctx.createLinearGradient(0, BOTTOM_Y - 120, 0, WORLD_HEIGHT);
    mantleGrad.addColorStop(0, 'rgba(245, 130, 42, 0.0)');
    mantleGrad.addColorStop(0.65, 'rgba(245, 130, 42, 0.32)');
    mantleGrad.addColorStop(1, 'rgba(255, 196, 86, 0.65)');
    ctx.fillStyle = mantleGrad;
    ctx.fillRect(0, BOTTOM_Y - 120, WORLD_WIDTH, WORLD_HEIGHT - (BOTTOM_Y - 120));

    // Faint depth guide lines & stratum labels every 2 km
    ctx.font = '700 13px ChakraPetch, sans-serif';
    for (let km = 2; km <= 10; km += 2) {
      const y = depthKmToY(km);
      ctx.strokeStyle = 'rgba(255, 232, 196, 0.14)';
      ctx.setLineDash([6, 8]);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(WORLD_WIDTH, y);
      ctx.stroke();
      ctx.setLineDash([]);

      for (let lx = 55; lx < WORLD_WIDTH; lx += 520) {
        ctx.fillStyle = 'rgba(18, 22, 32, 0.65)';
        ctx.fillRect(lx - 6, y - 16, 56, 20);
        ctx.fillStyle = '#f5d29c';
        ctx.fillText(`${km} km`, lx, y - 2);
      }
    }

    // Stratum name tags along the cutaway
    for (const layer of STRATA_LAYERS) {
      const midY = depthKmToY((layer.startKm + layer.endKm) * 0.5);
      for (let lx = 150; lx < WORLD_WIDTH; lx += 900) {
        ctx.fillStyle = 'rgba(255, 240, 214, 0.34)';
        ctx.fillText(layer.name.toUpperCase(), lx, midY);
      }
    }

    canvasTex.refresh();
  }

  private createSiteMarkers(): void {
    for (const site of this.sites) {
      const container = this.add.container(site.x, SURFACE_Y).setDepth(9);

      const ring = this.add.circle(0, 0, 22, 0xf5a642, 0.22);
      ring.setStrokeStyle(2.5, 0xffd166, 0.9);

      const rigSprite = this.add
        .image(0, 4, 'drill_rig')
        .setOrigin(0.5, 1)
        .setScale(0.42)
        .setVisible(false);

      const probeSprite = this.add
        .image(0, 4, 'probe_station')
        .setOrigin(0.5, 1)
        .setScale(0.26)
        .setVisible(false);

      const label = this.add
        .text(0, -108, site.label, {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: '14px',
          color: '#fff6e5',
          backgroundColor: '#161e2ecc',
          padding: { x: 6, y: 3 }
        })
        .setOrigin(0.5, 1);

      const badge = this.add
        .text(0, 16, 'SCAN', {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: '12px',
          color: '#1b140c',
          backgroundColor: '#ffd166',
          padding: { x: 6, y: 2 }
        })
        .setOrigin(0.5, 0);

      container.add([ring, probeSprite, rigSprite, label, badge]);

      // Generous hit area for easy touch & mouse tapping
      const hitZone = this.add
        .zone(site.x, SURFACE_Y - 20, 92, 140)
        .setDepth(10)
        .setInteractive({ useHandCursor: true });

      hitZone.on('pointerup', () => {
        if (!this.dragMoved && this.screen === 'playing') {
          this.handleSiteInteraction(site.index);
        }
      });

      this.siteMarkers.push({ container, ring, label, badge, rigSprite, probeSprite });
    }
  }

  private setupInput(): void {
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.audio?.unlockAndStartBgm();
      this.isDragging = true;
      this.dragMoved = false;
      this.dragStartX = pointer.x;
      this.dragCamStartX = this.cameras.main.scrollX;
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.isDragging || !pointer.isDown) return;
      const dx = pointer.x - this.dragStartX;
      if (Math.abs(dx) > 8) {
        this.dragMoved = true;
        this.cameras.main.scrollX = this.dragCamStartX - dx / this.cameras.main.zoom;
      }
    });

    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      const wasDrag = this.dragMoved;
      this.isDragging = false;
      if (!wasDrag && this.screen === 'playing') {
        // Also allow clicking directly on a subsurface well shaft to vent or interact!
        const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        if (worldPt.y > SURFACE_Y + 40) {
          for (const site of this.sites) {
            if (site.well && Math.abs(worldPt.x - site.x) < 42) {
              if (site.well.pressureSpiking) {
                this.ventWell(site.well.id);
                return;
              }
              if (this.activeTool === 'valve') {
                this.handleSiteInteraction(site.index);
                return;
              }
            }
          }
        }
      }
    });

    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.keyA = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);
      this.keyD = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);
    }
  }

  private onScaleResize(gameSize: Phaser.Structs.Size): void {
    this.applyCameraLayout(gameSize.width, gameSize.height);
  }

  private applyCameraLayout(width: number, height: number): void {
    const cam = this.cameras.main;
    if (!cam) return;
    // Scale vertically so full 0–10 km cutaway is always visible with room for HUD
    const zoomY = height / WORLD_HEIGHT;
    const zoom = Phaser.Math.Clamp(zoomY, 0.58, 1.25);
    cam.setZoom(zoom);
    cam.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    // Center vertically
    const viewH = height / zoom;
    cam.scrollY = Math.max(0, (WORLD_HEIGHT - viewH) * 0.5);
  }

  // ---- Public API for HUD & window.game ----

  public startMission(): void {
    this.audio?.unlockAndStartBgm();
    this.audio?.play('ui_click');
    this.screen = 'playing';
    this.paused = false;
    this.emitHud();
  }

  public restartMission(): void {
    this.audio?.play('ui_click');
    this.scene.restart();
    this.time.delayedCall(60, () => {
      this.startMission();
    });
  }

  public setPaused(val: boolean): void {
    this.paused = val;
  }

  public setTool(tool: ToolMode): void {
    this.activeTool = tool;
    this.audio?.play('ui_click', { volume: 0.45 });
    this.emitHud();
  }

  public setTargetDepth(km: number): void {
    this.targetDepthKm = Phaser.Math.Clamp(km, 2.0, this.getMaxDepthKm());
    this.emitHud();
  }

  public hideTutorial(): void {
    this.tutorialHidden = true;
    this.emitHud();
  }

  public setPanDirection(dir: number): void {
    this.panDir = dir;
  }

  public focusSite(siteIndex: number): void {
    const site = this.sites[siteIndex];
    if (!site) return;
    const cam = this.cameras.main;
    const targetScrollX = site.x - (this.scale.width / cam.zoom) * 0.5;
    cam.scrollX = Phaser.Math.Clamp(targetScrollX, 0, Math.max(0, WORLD_WIDTH - this.scale.width / cam.zoom));
  }

  public getMaxDepthKm(): number {
    if (this.ownedUpgrades.has('mmwave_drill')) return 10.0;
    if (this.ownedUpgrades.has('alloy_bit')) return 7.5;
    return 4.5;
  }

  public getDrillCost(depthKm: number): number {
    return Math.round(50 + depthKm * 12);
  }

  public handleSiteInteraction(siteIndex: number): boolean {
    const site = this.sites[siteIndex];
    if (!site) return false;

    // Quick-fix: clicking a well with an active pressure spike always vents it immediately!
    if (site.well && site.well.pressureSpiking) {
      return this.ventWell(site.well.id);
    }

    if (this.activeTool === 'scan') {
      if (!site.scanned && !site.scanning) {
        return this.scanSite(siteIndex);
      }
      // If already scanned and no well yet, politely switch to Drill & drill!
      if (site.scanned && !site.well) {
        this.activeTool = 'drill';
        return this.drillSite(siteIndex, this.targetDepthKm);
      }
      this.eventsBus.emit('toast', `${site.label} is already mapped! Select DRILL to build a well.`);
      return false;
    }

    if (this.activeTool === 'drill') {
      if (!site.scanned) {
        this.eventsBus.emit('toast', `Scan ${site.label} first to map its Thermal Gradient!`);
        return false;
      }
      return this.drillSite(siteIndex, this.targetDepthKm);
    }

    if (this.activeTool === 'valve') {
      if (!site.well) {
        this.eventsBus.emit('toast', `No well at ${site.label} yet.`);
        return false;
      }
      if (site.well.pressure > 35) {
        return this.ventWell(site.well.id);
      }
      return this.relocateWell(site.well.id);
    }

    return false;
  }

  public scanSite(siteIndex: number): boolean {
    const site = this.sites[siteIndex];
    if (!site || site.scanned || site.scanning) return false;
    if (this.credits < SCAN_COST) {
      this.eventsBus.emit('toast', `Need $${SCAN_COST} credits to deploy a Thermal Scanner.`);
      return false;
    }
    this.credits -= SCAN_COST;
    site.scanning = true;
    site.scanProgress = 0;
    this.audio?.play('scan_ping');
    this.emitHud();
    return true;
  }

  public drillSite(siteIndex: number, depthKm = this.targetDepthKm): boolean {
    const site = this.sites[siteIndex];
    if (!site) return false;
    const clampedDepth = Phaser.Math.Clamp(depthKm, 2.0, this.getMaxDepthKm());

    // Allow deepening an existing well if new depth is deeper
    if (site.well) {
      if (site.well.drilling) return false;
      if (clampedDepth <= site.well.targetDepthKm + 0.2) {
        this.eventsBus.emit('toast', `Increase Target Depth above ${site.well.targetDepthKm.toFixed(1)} km to deepen ${site.label}.`);
        return false;
      }
      const upgradeCost = Math.round((clampedDepth - site.well.targetDepthKm) * 14);
      if (this.credits < upgradeCost) {
        this.eventsBus.emit('toast', `Need $${upgradeCost} credits to deepen ${site.label}.`);
        return false;
      }
      this.credits -= upgradeCost;
      site.well.targetDepthKm = clampedDepth;
      site.well.drilling = true;
      this.audio?.play('drill_hum');
      this.emitHud();
      return true;
    }

    const cost = this.getDrillCost(clampedDepth);
    if (this.credits < cost) {
      this.eventsBus.emit('toast', `Need $${cost} credits to drill to ${clampedDepth.toFixed(1)} km.`);
      return false;
    }
    this.credits -= cost;
    site.scanned = true;
    site.well = {
      id: this.nextWellId++,
      siteIndex,
      x: site.x,
      currentDepthKm: 0.4,
      targetDepthKm: clampedDepth,
      drilling: true,
      temperatureC: getTemperatureAt(site.x, 0.4),
      outputMw: 0,
      pressure: 20,
      pressureSpiking: false,
      seismicStress: 0,
      nearActiveFault: false,
      active: false,
      valveCooldown: 0
    };
    this.audio?.play('drill_hum');
    this.emitHud();
    return true;
  }

  public ventWell(wellId: number): boolean {
    const site = this.sites.find((s) => s.well?.id === wellId);
    if (!site || !site.well) return false;
    const well = site.well;
    well.pressure = 18;
    well.pressureSpiking = false;
    well.valveCooldown = 14;
    this.credits += 15; // Safety bonus!
    this.audio?.play('valve_hiss');
    this.spawnSteamPuffs(well.x, SURFACE_Y - 12, 12);
    this.eventsBus.emit('toast', `Pressure vented on ${site.label}! +$15 safety bonus.`);
    this.emitHud();
    return true;
  }

  public relocateWell(wellId: number): boolean {
    const site = this.sites.find((s) => s.well?.id === wellId);
    if (!site || !site.well) return false;
    const refund = Math.round(this.getDrillCost(site.well.targetDepthKm) * 0.75);
    this.credits += refund;
    site.well = null;
    this.audio?.play('valve_hiss', { rate: 0.85 });
    this.spawnSteamPuffs(site.x, SURFACE_Y - 10, 8);
    this.eventsBus.emit(
      'toast',
      `Sealed & relocated ${site.label} (+$${refund} salvaged). Drill a calmer site!`
    );
    this.emitHud();
    return true;
  }

  public buyUpgrade(upgradeId: string): boolean {
    if (this.ownedUpgrades.has(upgradeId)) return false;
    const def = UPGRADES.find((u) => u.id === upgradeId);
    if (!def) return false;
    if (def.requires && !this.ownedUpgrades.has(def.requires)) return false;
    if (this.credits < def.cost) {
      this.eventsBus.emit('toast', `Need $${def.cost} credits for ${def.name}.`);
      return false;
    }
    this.credits -= def.cost;
    this.ownedUpgrades.add(upgradeId);

    if (def.maxDepthKm && this.targetDepthKm < def.maxDepthKm) {
      this.targetDepthKm = Math.min(def.maxDepthKm, this.targetDepthKm + 2.5);
    }
    if (upgradeId === 'regional_interconnect') {
      this.interconnectPylon.setVisible(true);
    }

    this.audio?.play('milestone_chime');
    this.recomputeSupply();
    this.emitHud();
    return true;
  }

  private triggerConcept(id: ConceptId): void {
    if (this.seenConcepts.has(id)) return;
    this.seenConcepts.add(id);
    this.eventsBus.emit('concept', id);
  }

  private spawnSteamPuffs(x: number, y: number, count: number): void {
    for (let i = 0; i < count; i++) {
      this.steamPuffs.push({
        x: x + (Math.random() - 0.5) * 16,
        y,
        vx: (Math.random() - 0.5) * 32,
        vy: -35 - Math.random() * 45,
        life: 0,
        maxLife: 0.9 + Math.random() * 0.6,
        radius: 6 + Math.random() * 8
      });
    }
  }

  // ---- Main Phaser Update & Deterministic Simulation ----

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);

    // Camera keyboard / button panning
    let move = this.panDir;
    if (this.cursors?.left.isDown || this.keyA?.isDown) move -= 1;
    if (this.cursors?.right.isDown || this.keyD?.isDown) move += 1;
    if (move !== 0) {
      this.cameras.main.scrollX += move * 420 * dt;
    }

    // Always animate winter snow & title backdrop life
    this.updateAmbientParticles(dt);

    if (this.screen === 'playing' && !this.paused) {
      this.stepSimulation(dt);
    }

    this.redrawWorld();
  }

  public stepSimulation(dt: number): void {
    this.simClock += dt;

    // 1. Progress thermal gradient scans
    let anyDrilling = false;
    for (const site of this.sites) {
      if (site.scanning) {
        site.scanProgress += dt * 0.72;
        if (site.scanProgress >= 1) {
          site.scanProgress = 1;
          site.scanning = false;
          site.scanned = true;
          // Discover fault line at this site if present
          const fault = this.faults.find((f) => f.siteIndex === site.index);
          if (fault) fault.discovered = true;

          this.audio?.play('thermal_pulse', { volume: 0.5 });
          if (this.tutorialStep === 0) {
            this.tutorialStep = 1;
            this.activeTool = 'drill';
            this.triggerConcept('thermal_gradient');
          }
          this.emitHud();
        }
      }

      // 2. Progress well drilling & closed-loop output
      const well = site.well;
      if (!well) continue;

      if (well.drilling) {
        anyDrilling = true;
        const speedMult = this.ownedUpgrades.has('mmwave_drill')
          ? 1.9
          : this.ownedUpgrades.has('alloy_bit')
            ? 1.45
            : 1.0;
        well.currentDepthKm = Math.min(well.targetDepthKm, well.currentDepthKm + dt * 1.15 * speedMult);
        well.temperatureC = getTemperatureAt(well.x, well.currentDepthKm);

        if (well.currentDepthKm >= well.targetDepthKm) {
          well.drilling = false;
          well.active = true;
          this.audio?.play('thermal_pulse');
          if (this.tutorialStep <= 1) {
            this.tutorialStep = 2;
            this.triggerConcept('closed_loop');
          }
          this.emitHud();
        }
      }

      if (well.active) {
        if (well.valveCooldown > 0) {
          well.valveCooldown = Math.max(0, well.valveCooldown - dt);
        }

        // Check active fault proximity
        const fault = this.faults.find((f) => f.siteIndex === site.index && f.active);
        well.nearActiveFault = Boolean(fault && well.currentDepthKm >= fault.depthStartKm);

        if (well.nearActiveFault) {
          const damper = this.ownedUpgrades.has('seismic_dampers') ? 0.5 : 1.0;
          well.seismicStress = Math.min(100, well.seismicStress + dt * 6.5 * damper);
        } else {
          well.seismicStress = Math.max(0, well.seismicStress - dt * 10);
        }

        // Pressure buildup
        if (well.pressureSpiking) {
          const damper = this.ownedUpgrades.has('seismic_dampers') ? 0.65 : 1.0;
          well.pressure = Math.min(100, well.pressure + dt * 4.5 * damper);
        } else {
          well.pressure = Math.max(20, well.pressure - dt * 3);
        }
      }
    }

    if (anyDrilling) {
      this.drillSoundAccum += dt;
      if (this.drillSoundAccum >= 0.45) {
        this.drillSoundAccum = 0;
        this.audio?.play('drill_hum', { volume: 0.35 });
      }
    }

    // 3. Dynamic Pressure Spike Hazard
    const activeWells = this.sites.map((s) => s.well).filter((w): w is WellState => Boolean(w && w.active));
    if (activeWells.length >= 1) {
      this.pressureEventCooldown -= dt;
      const alreadySpiking = activeWells.some((w) => w.pressureSpiking);
      if (this.pressureEventCooldown <= 0 && !alreadySpiking) {
        const eligible = activeWells.filter((w) => w.valveCooldown <= 0);
        if (eligible.length > 0) {
          const pick = eligible[Math.floor(this.simClock * 7) % eligible.length];
          pick.pressureSpiking = true;
          pick.pressure = 76;
          this.pressureEventCooldown = this.ownedUpgrades.has('seismic_dampers') ? 32 : 22;
          this.audio?.play('alert_ping');
          this.triggerConcept('pressure_spike');
          this.emitHud();
        }
      }
    }

    // 4. Shifting Fault Line Hazard (begins once player has 2+ wells or reached Milestone 1)
    if (activeWells.length >= 2 || this.milestoneIndex >= 1) {
      this.faultShiftCooldown -= dt;
      if (this.faultShiftCooldown <= 0) {
        this.faultShiftCooldown = 38;
        // Activate a fault line, preferring one near an active well so the mechanic is meaningful
        for (const f of this.faults) f.active = false;
        const nearWellFault = this.faults.find((f) => this.sites[f.siteIndex]?.well?.active);
        const chosen = nearWellFault ?? this.faults[Math.floor(this.simClock) % this.faults.length];
        chosen.active = true;
        chosen.discovered = true;
        chosen.tremorTimer = 1.6;
        this.cameras.main.shake(550, 0.006);
        this.audio?.play('seismic_rumble');
        this.triggerConcept('fault_line');
        this.emitHud();
      }
    }

    for (const f of this.faults) {
      if (f.tremorTimer > 0) f.tremorTimer = Math.max(0, f.tremorTimer - dt);
    }

    // 5. Compute Total Supply, Credits Income, Carbon Saved & Milestones
    this.recomputeSupply();

    const incomeMult = this.ownedUpgrades.has('regional_interconnect') ? 1.4 : 1.0;
    const creditsPerSec = (2.2 + this.supplyMw * 0.22) * incomeMult;
    this.credits += creditsPerSec * dt;
    this.carbonSavedTons += this.supplyMw * 0.18 * dt;

    this.checkMilestones();

    this.hudEmitAccum += dt;
    if (this.hudEmitAccum >= 0.15) {
      this.hudEmitAccum = 0;
      this.emitHud();
    }
  }

  private recomputeSupply(): void {
    let total = 0;
    const heatMult = this.ownedUpgrades.has('district_pipes') ? 1.25 : 1.0;

    for (const site of this.sites) {
      const well = site.well;
      if (!well || !well.active) continue;
      const baseMw = Math.max(4, (well.temperatureC - 40) * 0.145);
      let penalty = 1.0;
      if (well.pressureSpiking && well.pressure > 85) penalty *= 0.65;
      if (well.nearActiveFault) penalty *= 0.55;
      well.outputMw = Math.round(baseMw * heatMult * penalty);
      total += well.outputMw;
    }

    this.supplyMw = Math.round(total);
  }

  private checkMilestones(): void {
    const current = MILESTONES[this.milestoneIndex];
    if (!current) return;

    this.demandMw = current.targetMw;
    const interconnectOk = !current.requiresInterconnect || this.ownedUpgrades.has('regional_interconnect');

    if (this.supplyMw >= current.targetMw && interconnectOk) {
      this.credits += current.rewardCredits;
      this.audio?.play('milestone_chime');
      if (this.tutorialStep < 3) this.tutorialStep = 3;

      this.eventsBus.emit('milestone', current.level, current.title, current.rewardCredits);
      this.milestoneIndex += 1;

      if (this.milestoneIndex === 1) {
        this.demandMw = MILESTONES[1].targetMw;
        this.triggerConcept('drill_alloys');
      } else if (this.milestoneIndex === 2) {
        this.demandMw = MILESTONES[2].targetMw;
        this.triggerConcept('regional_interconnect');
      } else if (this.milestoneIndex >= MILESTONES.length && !this.victoryShown) {
        this.victoryShown = true;
        this.screen = 'victory';
        this.eventsBus.emit('victory', {
          supplyMw: this.supplyMw,
          carbonSavedTons: Math.round(this.carbonSavedTons),
          wellCount: this.sites.filter((s) => Boolean(s.well)).length
        });
      }
      this.emitHud();
    }
  }

  private updateAmbientParticles(dt: number): void {
    for (const s of this.snowflakes) {
      s.y += s.speedY * dt;
      s.x += s.driftX * dt;
      if (s.y > SURFACE_Y + 4) {
        s.y = -4;
        s.x = Math.random() * WORLD_WIDTH;
      }
      if (s.x < 0) s.x += WORLD_WIDTH;
      if (s.x > WORLD_WIDTH) s.x -= WORLD_WIDTH;
    }

    for (let i = this.steamPuffs.length - 1; i >= 0; i--) {
      const p = this.steamPuffs[i];
      p.life += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.radius += dt * 10;
      if (p.life >= p.maxLife) {
        this.steamPuffs.splice(i, 1);
      }
    }
  }

  // ---- Dynamic Cutaway Rendering ----

  private redrawWorld(): void {
    const hm = this.heatmapGraphics;
    const fg = this.faultGraphics;
    const lg = this.loopGraphics;
    const fx = this.fxGraphics;

    hm.clear();
    fg.clear();
    lg.clear();
    fx.clear();

    // 1. Glowing Thermal Gradient Heatmap overlays for scanned sites (and subtle preview on title screen)
    const isTitle = this.screen === 'title';
    for (const site of this.sites) {
      const revealAlpha = isTitle ? 0.24 : site.scanned ? 0.52 : site.scanning ? site.scanProgress * 0.48 : 0;
      if (revealAlpha > 0.02) {
        const colW = 248;
        const leftX = site.x - colW * 0.5;
        const maxScanKm = site.scanning ? site.scanProgress * MAX_DEPTH_KM : MAX_DEPTH_KM;
        const stepKm = 0.22;
        for (let d = 0.4; d < maxScanKm; d += stepKm) {
          const temp = getTemperatureAt(site.x, d);
          const y0 = depthKmToY(d);
          const y1 = depthKmToY(Math.min(MAX_DEPTH_KM, d + stepKm + 0.05));
          const color = this.parseRgbaToHex(tempToRgba(temp, 1));
          hm.fillStyle(color, revealAlpha * (0.36 + 0.64 * (d / MAX_DEPTH_KM)));
          hm.fillRect(leftX + 14, y0, colW - 28, y1 - y0 + 1);

          // Extra luminous amber-gold pocket highlight for superhot zones
          if (temp >= 230) {
            const glowAlpha = Math.min(0.45, ((temp - 230) / 180) * revealAlpha * 0.85);
            hm.fillStyle(0xffd166, glowAlpha);
            hm.fillEllipse(site.x, (y0 + y1) * 0.5, colW - 60, (y1 - y0) * 2.2);
          }
        }
      }

      // Active scanner sonar sweep beam
      if (site.scanning) {
        const sweepY = depthKmToY(site.scanProgress * MAX_DEPTH_KM);
        fx.lineStyle(3, 0x56cfe1, 0.9);
        fx.beginPath();
        fx.moveTo(site.x - 95, sweepY);
        fx.lineTo(site.x + 95, sweepY);
        fx.strokePath();

        fx.fillStyle(0x56cfe1, 0.16);
        fx.fillTriangle(site.x, SURFACE_Y, site.x - 95, sweepY, site.x + 95, sweepY);
      }
    }

    // 2. Geological Fault Lines
    for (const f of this.faults) {
      if (!f.discovered && !f.active && !isTitle) continue;
      const yStart = depthKmToY(f.depthStartKm);
      const yEnd = depthKmToY(f.depthEndKm);
      const pulse = f.active ? 0.7 + 0.3 * Math.sin(this.simClock * 10) : 0.45;
      const color = f.active ? 0xff4d4d : 0xd9a05b;

      fg.lineStyle(f.active ? 5 : 2.5, color, pulse);
      fg.beginPath();
      const segments = 8;
      for (let i = 0; i <= segments; i++) {
        const t = i / segments;
        const px = Phaser.Math.Linear(f.xTop, f.xBottom, t) + (i % 2 === 0 ? -9 : 9);
        const py = Phaser.Math.Linear(yStart, yEnd, t);
        if (i === 0) fg.moveTo(px, py);
        else fg.lineTo(px, py);
      }
      fg.strokePath();

      if (f.active) {
        fg.lineStyle(12, 0xff4d4d, 0.18 * pulse);
        fg.strokePath();
      }
    }

    // 3. Closed-Loop Wells & Circulating Thermal Fluid
    const tFlow = this.simClock * 1.4;
    for (let i = 0; i < this.sites.length; i++) {
      const site = this.sites[i];
      const marker = this.siteMarkers[i];
      const well = site.well;

      marker.probeSprite.setVisible(site.scanning);
      marker.rigSprite.setVisible(Boolean(well));

      if (well) {
        const yEnd = depthKmToY(well.currentDepthKm);
        const loopHalfW = 14;

        // Borehole casing shadow
        lg.lineStyle(34, 0x131720, 0.72);
        lg.beginPath();
        lg.moveTo(well.x, SURFACE_Y + 4);
        lg.lineTo(well.x, yEnd);
        lg.strokePath();

        // Downward cold-fluid pipe (cool cyan)
        lg.lineStyle(5, 0x56cfe1, 0.92);
        lg.beginPath();
        lg.moveTo(well.x - loopHalfW, SURFACE_Y + 6);
        lg.lineTo(well.x - loopHalfW, yEnd - 12);
        lg.strokePath();

        // Bottom U-bend heat exchanger coil in hot granite
        const heatGlow = well.active ? 0xffc857 : 0xe08e45;
        lg.lineStyle(7, heatGlow, 0.95);
        lg.beginPath();
        lg.arc(well.x, yEnd - 12, loopHalfW, Math.PI, 0, true);
        lg.strokePath();

        // Upward superheated fluid pipe (glowing amber)
        lg.lineStyle(6, heatGlow, 0.95);
        lg.beginPath();
        lg.moveTo(well.x + loopHalfW, yEnd - 12);
        lg.lineTo(well.x + loopHalfW, SURFACE_Y + 6);
        lg.strokePath();

        // Glowing thermal aura at the deep loop base
        if (well.active) {
          const auraR = 26 + Math.sin(this.simClock * 4 + well.id) * 4;
          lg.fillStyle(0xffb703, 0.22);
          lg.fillCircle(well.x, yEnd - 8, auraR);

          // Animated circulating thermal droplets
          const numBeads = Math.max(3, Math.floor(well.currentDepthKm * 1.4));
          for (let b = 0; b < numBeads; b++) {
            const pDown = (tFlow + b / numBeads) % 1;
            const yDown = Phaser.Math.Linear(SURFACE_Y + 12, yEnd - 14, pDown);
            fx.fillStyle(0x90e0ef, 0.95);
            fx.fillCircle(well.x - loopHalfW, yDown, 3.3);

            const pUp = (tFlow + b / numBeads + 0.5) % 1;
            const yUp = Phaser.Math.Linear(yEnd - 14, SURFACE_Y + 12, pUp);
            fx.fillStyle(0xffe082, 0.98);
            fx.fillCircle(well.x + loopHalfW, yUp, 4.0);
          }

          // Surface district heating pipe connecting well to nearest city buildings
          lg.lineStyle(4, 0xf5a642, 0.72);
          lg.beginPath();
          lg.moveTo(well.x - 95, SURFACE_Y + 2);
          lg.lineTo(well.x + 95, SURFACE_Y + 2);
          lg.strokePath();
        } else if (well.drilling) {
          // Animated drill head sparks
          const sparkColor = this.ownedUpgrades.has('mmwave_drill') ? 0x56cfe1 : 0xffd166;
          fx.fillStyle(sparkColor, 0.9);
          fx.fillCircle(well.x, yEnd, 8 + Math.sin(this.simClock * 24) * 3);
        }

        // Update surface badge for well state
        if (well.pressureSpiking) {
          const flash = Math.sin(this.simClock * 12) > 0;
          marker.ring.setFillStyle(0xff4d4d, flash ? 0.55 : 0.22);
          marker.ring.setStrokeStyle(3, 0xffd166, 1);
          marker.badge.setText('VENT VALVE!');
          marker.badge.setStyle({ backgroundColor: '#ff4d4d', color: '#ffffff' });
        } else if (well.nearActiveFault) {
          marker.ring.setFillStyle(0xff7b00, 0.45);
          marker.ring.setStrokeStyle(3, 0xff4d4d, 1);
          marker.badge.setText('FAULT RISK!');
          marker.badge.setStyle({ backgroundColor: '#ff7b00', color: '#1b1108' });
        } else if (well.drilling) {
          marker.ring.setFillStyle(0xf5a642, 0.25);
          marker.ring.setStrokeStyle(2.5, 0xffd166, 0.9);
          marker.badge.setText(`${well.currentDepthKm.toFixed(1)} km`);
          marker.badge.setStyle({ backgroundColor: '#f5a642', color: '#1a120a' });
        } else {
          marker.ring.setFillStyle(0x4ade80, 0.2);
          marker.ring.setStrokeStyle(2.5, 0x4ade80, 0.9);
          marker.badge.setText(`${well.outputMw} MW • ${Math.round(well.temperatureC)}°C`);
          marker.badge.setStyle({ backgroundColor: '#22c55e', color: '#0d1b12' });
        }
      } else if (site.scanning) {
        marker.ring.setFillStyle(0x56cfe1, 0.3);
        marker.ring.setStrokeStyle(2.5, 0x56cfe1, 1);
        marker.badge.setText(`SCAN ${Math.round(site.scanProgress * 100)}%`);
        marker.badge.setStyle({ backgroundColor: '#56cfe1', color: '#0f172a' });
      } else if (site.scanned) {
        marker.ring.setFillStyle(0xf5a642, 0.28);
        marker.ring.setStrokeStyle(2.5, 0xffd166, 0.95);
        const tempAtTarget = Math.round(getTemperatureAt(site.x, this.targetDepthKm));
        marker.badge.setText(`DRILL (${tempAtTarget}°C)`);
        marker.badge.setStyle({ backgroundColor: '#ffd166', color: '#1b140c' });
      } else {
        marker.ring.setFillStyle(0x56cfe1, 0.18);
        marker.ring.setStrokeStyle(2, 0x90e0ef, 0.85);
        marker.badge.setText('SCAN $20');
        marker.badge.setStyle({ backgroundColor: '#1e293b', color: '#e2e8f0' });
      }
    }

    // 4. Winter Snow & Valve Relief Steam Puffs
    for (const s of this.snowflakes) {
      fx.fillStyle(0xf0f6ff, s.alpha);
      fx.fillCircle(s.x, s.y, s.radius);
    }

    for (const p of this.steamPuffs) {
      const a = Math.max(0, 1 - p.life / p.maxLife) * 0.72;
      fx.fillStyle(0xffffff, a);
      fx.fillCircle(p.x, p.y, p.radius);
    }

    // Warm city window glow tint as city heating demand is met
    const warmRatio = Math.min(1, this.supplyMw / Math.max(1, this.demandMw));
    const tintColor = Phaser.Display.Color.Interpolate.ColorWithColor(
      Phaser.Display.Color.ValueToColor(0xaec8e8),
      Phaser.Display.Color.ValueToColor(0xffffff),
      100,
      Math.round(warmRatio * 100)
    );
    const hexTint = Phaser.Display.Color.GetColor(tintColor.r, tintColor.g, tintColor.b);
    for (const sp of this.citySprites) {
      sp.setTint(hexTint);
    }
  }

  private parseRgbaToHex(rgba: string): number {
    const m = rgba.match(/\d+/g);
    if (!m || m.length < 3) return 0xf5a642;
    return ((Number(m[0]) & 0xff) << 16) | ((Number(m[1]) & 0xff) << 8) | (Number(m[2]) & 0xff);
  }

  // ---- HUD Snapshot & Debug State ----

  public getHudSnapshot(): HudSnapshot {
    const milestone = MILESTONES[Math.min(this.milestoneIndex, MILESTONES.length - 1)];
    const spikingSite = this.sites.find((s) => s.well?.pressureSpiking);
    const faultSite = this.sites.find((s) => s.well?.nearActiveFault);

    let activeAlert: HudSnapshot['activeAlert'] = null;
    if (spikingSite?.well) {
      activeAlert = {
        type: 'pressure',
        wellId: spikingSite.well.id,
        siteIndex: spikingSite.index,
        message: `Pressure spike in ${spikingSite.label}! Vent the relief valve now.`,
        actionLabel: 'Vent Valve'
      };
    } else if (faultSite?.well) {
      activeAlert = {
        type: 'seismic',
        wellId: faultSite.well.id,
        siteIndex: faultSite.index,
        message: `Active fault tremor under ${faultSite.label}! Relocate well to calmer rock.`,
        actionLabel: 'Relocate Well'
      };
    }

    return {
      screen: this.screen,
      supplyMw: this.supplyMw,
      demandMw: this.demandMw,
      credits: Math.floor(this.credits),
      carbonSavedTons: Math.floor(this.carbonSavedTons),
      milestoneIndex: this.milestoneIndex,
      milestoneTitle: this.milestoneIndex >= MILESTONES.length ? 'All Milestones Complete!' : milestone.title,
      milestoneDesc:
        this.milestoneIndex >= MILESTONES.length
          ? 'Region powered 24/7 by clean planetary heat loops!'
          : milestone.description,
      activeTool: this.activeTool,
      targetDepthKm: this.targetDepthKm,
      maxDepthKm: this.getMaxDepthKm(),
      drillCost: this.getDrillCost(this.targetDepthKm),
      ownedUpgrades: Array.from(this.ownedUpgrades),
      tutorialStep: this.tutorialStep,
      tutorialHidden: this.tutorialHidden,
      activeAlert,
      muted: this.audio ? this.audio.isMuted() : false,
      wellCount: this.sites.filter((s) => Boolean(s.well)).length,
      scannedCount: this.sites.filter((s) => s.scanned).length
    };
  }

  public emitHud(): void {
    this.eventsBus.emit('hud', this.getHudSnapshot());
  }
}
