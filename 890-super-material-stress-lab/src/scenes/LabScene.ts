import Phaser from 'phaser';
import { LabState, MaterialId } from '../types';
import { getMaterialById, MISSIONS } from '../data/labData';

interface ShardParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vrot: number;
  size: number;
  life: number;
  maxLife: number;
  color: number;
}

interface AmbientMote {
  x: number;
  y: number;
  vy: number;
  r: number;
  alpha: number;
  phase: number;
}

export class LabScene extends Phaser.Scene {
  private bg!: Phaser.GameObjects.Image;
  private fulcrum!: Phaser.GameObjects.Image;
  private blowtorch!: Phaser.GameObjects.Image;
  private payloadSprite!: Phaser.GameObjects.Image;
  private materialSprite!: Phaser.GameObjects.Image;

  private beamContainer!: Phaser.GameObjects.Container;
  private beamGfx!: Phaser.GameObjects.Graphics;
  private leftPanContainer!: Phaser.GameObjects.Container;
  private rightPanContainer!: Phaser.GameObjects.Container;
  private leftPanGfx!: Phaser.GameObjects.Graphics;
  private rightPanGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private hexGfx!: Phaser.GameObjects.Graphics;

  private leftLabel!: Phaser.GameObjects.Text;
  private rightLabel!: Phaser.GameObjects.Text;

  private currentState: LabState | null = null;
  private currentMatId: MaterialId | null = null;

  private elapsed = 0;
  private beamAngleRad = 0;
  private targetBeamAngleRad = 0;
  private beamAngularVel = 0;

  private stageScale = 1;
  private pivotX = 640;
  private pivotY = 300;
  private beamHalfLen = 170;

  private shards: ShardParticle[] = [];
  private cryoBursts: ShardParticle[] = [];
  private energyRings: { r: number; maxR: number; alpha: number }[] = [];
  private motes: AmbientMote[] = [];
  private shatterActive = false;
  private glowIntensity = 0;
  private flameIntensity = 0;

  private onReadyCallback?: () => void;
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'LabScene' });
  }

  public setOnReady(cb: () => void): void {
    this.onReadyCallback = cb;
  }

  public preload(): void {
    this.load.image('lab_bg', 'assets/backgrounds/lab_bg.png');
    this.load.image('fulcrum_rig', 'assets/sprites/fulcrum_rig.png');
    this.load.image('blowtorch', 'assets/sprites/blowtorch.png');
    this.load.image('payload_flower', 'assets/sprites/payload_flower.png');
    this.load.image('mat_aerogel', 'assets/sprites/mat_aerogel.png');
    this.load.image('mat_graphene', 'assets/sprites/mat_graphene.png');
    this.load.image('mat_spider_silk', 'assets/sprites/mat_spider_silk.png');
    this.load.image('mat_diamond', 'assets/sprites/mat_diamond.png');
    this.load.image('mat_carbon_fiber', 'assets/sprites/mat_carbon_fiber.png');
  }

  public create(): void {
    // Reset per-run state for clean restarts
    this.elapsed = 0;
    this.beamAngleRad = 0;
    this.targetBeamAngleRad = 0;
    this.beamAngularVel = 0;
    this.shards = [];
    this.cryoBursts = [];
    this.energyRings = [];
    this.shatterActive = false;
    this.glowIntensity = 0;
    this.flameIntensity = 0;
    this.currentMatId = null;

    // 1. Background
    this.bg = this.add.image(0, 0, 'lab_bg').setOrigin(0.5, 0.5).setDepth(0);

    // 2. Subtle animated graphene hex grid & ambient particles layer
    this.hexGfx = this.add.graphics().setDepth(1);
    this.motes = [];
    for (let i = 0; i < 24; i++) {
      this.motes.push({
        x: Math.random(),
        y: Math.random(),
        vy: 0.012 + Math.random() * 0.02,
        r: 1.5 + Math.random() * 2.5,
        alpha: 0.15 + Math.random() * 0.35,
        phase: Math.random() * Math.PI * 2
      });
    }

    // 3. Fulcrum base stand
    this.fulcrum = this.add.image(0, 0, 'fulcrum_rig').setOrigin(0.5, 0.88).setDepth(5);

    // 4. Blowtorch rig on the left side of the bench
    this.blowtorch = this.add.image(0, 0, 'blowtorch').setOrigin(0.5, 0.85).setDepth(7);

    // 5. Rotating balance beam container
    this.beamContainer = this.add.container(0, 0).setDepth(6);
    this.beamGfx = this.add.graphics();
    this.beamContainer.add(this.beamGfx);

    // 6. Left pan (Material Specimen) - stays upright as beam tilts
    this.leftPanContainer = this.add.container(0, 0).setDepth(8);
    this.leftPanGfx = this.add.graphics();
    this.materialSprite = this.add.image(0, -48, 'mat_aerogel').setOrigin(0.5, 0.5).setVisible(false);
    this.leftLabel = this.add
      .text(0, 26, 'SELECT MATERIAL', {
        fontFamily: 'Chakra Petch, sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#8fe8ff',
        backgroundColor: 'rgba(7,18,30,0.82)',
        padding: { x: 7, y: 3 }
      })
      .setOrigin(0.5, 0.5);
    this.leftPanContainer.add([this.leftPanGfx, this.materialSprite, this.leftLabel]);

    // 7. Right pan (Protected Payload: Flower / Mission Target)
    this.rightPanContainer = this.add.container(0, 0).setDepth(8);
    this.rightPanGfx = this.add.graphics();
    this.payloadSprite = this.add.image(0, -46, 'payload_flower').setOrigin(0.5, 0.5);
    this.rightLabel = this.add
      .text(0, 26, 'LAB FLOWER', {
        fontFamily: 'Chakra Petch, sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#ffd79a',
        backgroundColor: 'rgba(7,18,30,0.82)',
        padding: { x: 7, y: 3 }
      })
      .setOrigin(0.5, 0.5);
    this.rightPanContainer.add([this.rightPanGfx, this.payloadSprite, this.rightLabel]);

    // 8. Dynamic VFX layer (blowtorch flame, flare surge, shatter shards, blue energy glow, cryo mist)
    this.fxGfx = this.add.graphics().setDepth(12);

    this.layoutStage(this.scale.width, this.scale.height);

    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.layoutStage(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);

    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = undefined;
      }
    });

    if (this.onReadyCallback) {
      this.onReadyCallback();
    }
  }

  public syncState(state: LabState): void {
    this.currentState = state;

    const mission = MISSIONS[state.missionIndex] || MISSIONS[0];
    if (this.rightLabel) {
      this.rightLabel.setText(mission.payloadName.toUpperCase());
    }

    if (state.selectedMaterial !== this.currentMatId) {
      this.currentMatId = state.selectedMaterial;
      this.shatterActive = false;
      if (this.materialSprite) {
        if (state.selectedMaterial) {
          const def = getMaterialById(state.selectedMaterial);
          if (def) {
            this.materialSprite.setTexture(def.spriteKey).setVisible(true).setAlpha(1);
            this.leftLabel.setText(def.shortName.toUpperCase());
            this.applySpecimenScale();
            // Small bounce impulse when mounting
            this.beamAngularVel -= 0.7;
          }
        } else {
          this.materialSprite.setVisible(false);
          this.leftLabel.setText('SELECT MATERIAL');
        }
      }
    }

    // Reset shatter if returning to idle
    if (state.testPhase === 'idle') {
      this.shatterActive = false;
      if (this.materialSprite && state.selectedMaterial) {
        this.materialSprite.setVisible(true).setAlpha(1);
      }
    }

    this.targetBeamAngleRad = Phaser.Math.DegToRad(state.balanceAngleDeg);
  }

  public triggerShatterFX(): void {
    this.shatterActive = true;
    if (this.materialSprite) {
      this.materialSprite.setVisible(false);
    }
    const worldX = this.leftPanContainer.x;
    const worldY = this.leftPanContainer.y - 42 * this.stageScale;
    this.shards = [];
    for (let i = 0; i < 28; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 90 + Math.random() * 240;
      this.shards.push({
        x: worldX + (Math.random() - 0.5) * 30 * this.stageScale,
        y: worldY + (Math.random() - 0.5) * 30 * this.stageScale,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 120,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 14,
        size: (6 + Math.random() * 11) * this.stageScale,
        life: 0,
        maxLife: 1.2 + Math.random() * 0.6,
        color: i % 3 === 0 ? 0xffffff : 0xbceeff
      });
    }
    this.cameras.main.shake(220, 0.008);
  }

  public triggerCryoVentFX(): void {
    const startX = this.leftPanContainer.x;
    const startY = this.leftPanContainer.y - 44 * this.stageScale;
    for (let i = 0; i < 26; i++) {
      const ang = -Math.PI * 0.4 + Math.random() * Math.PI * 0.8;
      const spd = 110 + Math.random() * 200;
      this.cryoBursts.push({
        x: startX + (Math.random() - 0.5) * 60 * this.stageScale,
        y: startY + (Math.random() - 0.5) * 40 * this.stageScale,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 40,
        rot: 0,
        vrot: 0,
        size: (8 + Math.random() * 16) * this.stageScale,
        life: 0,
        maxLife: 0.65 + Math.random() * 0.35,
        color: i % 2 === 0 ? 0x7ef2ff : 0xffffff
      });
    }
  }

  public triggerSuccessGlowFX(): void {
    this.energyRings.push({ r: 16 * this.stageScale, maxR: 180 * this.stageScale, alpha: 0.95 });
    this.energyRings.push({ r: 6 * this.stageScale, maxR: 130 * this.stageScale, alpha: 0.85 });
  }

  private applySpecimenScale(): void {
    if (!this.materialSprite || !this.currentMatId) return;
    // Uniform scale so diamond (128x256) and cube specimens (256x256) match visual height
    const s = 0.34 * this.stageScale;
    this.materialSprite.setScale(s, s);
    this.materialSprite.setPosition(0, -44 * this.stageScale);
  }

  private layoutStage(w: number, h: number): void {
    if (!this.bg) return;

    // Cover background proportionally
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bg.setPosition(w * 0.5, h * 0.5).setScale(bgScale);

    // Reserve space for top HUD (~68px) and bottom lab console (~210px desktop, ~185px mobile)
    const isCompact = w <= 680 || h <= 460;
    const topSafe = isCompact ? 56 : 74;
    const bottomConsoleH = isCompact ? 178 : w <= 960 ? 235 : 225;
    const usableH = Math.max(150, h - topSafe - bottomConsoleH);
    const stageCenterY = topSafe + usableH * 0.56;

    // Scale rig cleanly to fit both width and usable height
    this.stageScale = Phaser.Math.Clamp(Math.min(w / 820, usableH / 320), 0.52, 1.15);

    const benchY = stageCenterY + 96 * this.stageScale;
    this.pivotX = w * 0.54;
    this.pivotY = benchY - 102 * this.stageScale;
    this.beamHalfLen = 148 * this.stageScale;

    this.fulcrum.setPosition(this.pivotX, benchY).setScale(0.52 * this.stageScale);

    // Position blowtorch on the left side raised so its brass emitter aims straight at the specimen center
    const torchX = this.pivotX - this.beamHalfLen - 122 * this.stageScale;
    const torchY = this.pivotY - 2 * this.stageScale;
    this.blowtorch.setPosition(Math.max(54 * this.stageScale, torchX), torchY).setScale(0.46 * this.stageScale);

    this.beamContainer.setPosition(this.pivotX, this.pivotY);
    this.redrawBeamAndPans();

    this.payloadSprite.setScale(0.35 * this.stageScale);
    this.payloadSprite.setPosition(0, -44 * this.stageScale);
    this.applySpecimenScale();

    this.leftLabel.setPosition(0, 24 * this.stageScale).setScale(Math.max(0.75, this.stageScale));
    this.rightLabel.setPosition(0, 24 * this.stageScale).setScale(Math.max(0.75, this.stageScale));
  }

  private redrawBeamAndPans(): void {
    const s = this.stageScale;
    const half = this.beamHalfLen;

    // Metallic titanium & cyan beam
    this.beamGfx.clear();
    this.beamGfx.fillStyle(0x16293d, 0.96);
    this.beamGfx.lineStyle(2.5 * s, 0x5edbff, 0.9);
    this.beamGfx.fillRoundedRect(-half - 10 * s, -7 * s, (half + 10 * s) * 2, 14 * s, 6 * s);
    this.beamGfx.strokeRoundedRect(-half - 10 * s, -7 * s, (half + 10 * s) * 2, 14 * s, 6 * s);

    // Center pivot ring
    this.beamGfx.fillStyle(0x38d9ff, 1);
    this.beamGfx.fillCircle(0, 0, 7 * s);
    this.beamGfx.fillStyle(0x0a1c2e, 1);
    this.beamGfx.fillCircle(0, 0, 3.5 * s);

    // End pins
    this.beamGfx.fillStyle(0x8fe8ff, 1);
    this.beamGfx.fillCircle(-half, 0, 4.5 * s);
    this.beamGfx.fillCircle(half, 0, 4.5 * s);

    // Draw Left & Right Pans
    const drawPan = (g: Phaser.GameObjects.Graphics, accent: number) => {
      g.clear();
      // Support rod up to beam pin
      g.lineStyle(2.5 * s, 0x9ec8e0, 0.9);
      g.lineBetween(0, 0, 0, -4 * s);
      // Pan tray
      g.fillStyle(0x12263a, 0.94);
      g.lineStyle(2.2 * s, accent, 0.95);
      g.fillRoundedRect(-52 * s, -6 * s, 104 * s, 12 * s, 5 * s);
      g.strokeRoundedRect(-52 * s, -6 * s, 104 * s, 12 * s, 5 * s);
    };

    drawPan(this.leftPanGfx, 0x5edbff);
    drawPan(this.rightPanGfx, 0xffc470);
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.stepVisuals(dt);
  }

  public stepVisuals(dt: number): void {
    this.elapsed += dt;
    const s = this.stageScale;
    const state = this.currentState;

    // Gentle idle breathing on title screen
    let targetAngle = this.targetBeamAngleRad;
    if (!state || state.screen === 'title') {
      targetAngle = Math.sin(this.elapsed * 1.1) * 0.07;
    } else if (state.testPhase === 'testing' || state.testPhase === 'flare') {
      // Dynamic vibration & load oscillation during active stress test
      targetAngle += Math.sin(this.elapsed * 16) * (state.flareActive ? 0.035 : 0.014);
    }

    // Spring-damper physics on the balance beam fulcrum
    const k = 38;
    const damping = 7.2;
    const acc = (targetAngle - this.beamAngleRad) * k - this.beamAngularVel * damping;
    this.beamAngularVel += acc * dt;
    this.beamAngleRad += this.beamAngularVel * dt;
    this.beamAngleRad = Phaser.Math.Clamp(this.beamAngleRad, -0.34, 0.34);

    this.beamContainer.setRotation(this.beamAngleRad);

    // Keep pans upright at the beam endpoints
    const cosA = Math.cos(this.beamAngleRad);
    const sinA = Math.sin(this.beamAngleRad);
    const leftX = this.pivotX - cosA * this.beamHalfLen;
    const leftY = this.pivotY - sinA * this.beamHalfLen - 4 * s;
    const rightX = this.pivotX + cosA * this.beamHalfLen;
    const rightY = this.pivotY + sinA * this.beamHalfLen - 4 * s;

    this.leftPanContainer.setPosition(leftX, leftY);
    this.rightPanContainer.setPosition(rightX, rightY);

    // Specimen real-time physical deformation (stretching/flexing)
    if (this.materialSprite && this.materialSprite.visible && state) {
      const baseS = 0.34 * s;
      if (state.testPhase === 'testing' || state.testPhase === 'flare') {
        const stretchAmt =
          state.selectedMaterial === 'spider_silk'
            ? 0.14
            : state.selectedMaterial === 'diamond'
              ? 0.015
              : 0.06;
        const osc = Math.sin(this.elapsed * 18) * stretchAmt;
        this.materialSprite.setScale(baseS * (1 + osc), baseS * (1 - osc * 0.7));
      } else {
        this.materialSprite.setScale(baseS, baseS);
      }
    }

    // Target glow & flame intensities
    const wantGlow = state?.testPhase === 'passed' ? 1 : state && Math.abs(state.balanceAngleDeg) < 3 && state.selectedMaterial ? 0.38 : 0;
    this.glowIntensity += (wantGlow - this.glowIntensity) * Math.min(1, dt * 6);

    const wantFlame = state && (state.testPhase === 'testing' || state.testPhase === 'flare') ? (state.flareActive ? 1.65 : 1.0) : 0;
    this.flameIntensity += (wantFlame - this.flameIntensity) * Math.min(1, dt * 10);

    this.drawAmbientLayer(dt);
    this.drawVfxLayer(dt, leftX, leftY, rightX, rightY);
  }

  private drawAmbientLayer(dt: number): void {
    const w = this.scale.width;
    const h = this.scale.height;
    this.hexGfx.clear();

    // Subtle floating laboratory motes
    for (const m of this.motes) {
      m.y -= m.vy * dt;
      if (m.y < -0.05) {
        m.y = 1.05;
        m.x = Math.random();
      }
      const px = m.x * w + Math.sin(this.elapsed * 1.3 + m.phase) * 14;
      const py = m.y * h;
      this.hexGfx.fillStyle(0x5edbff, m.alpha);
      this.hexGfx.fillCircle(px, py, m.r);
    }
  }

  private drawVfxLayer(dt: number, leftX: number, leftY: number, rightX: number, rightY: number): void {
    const s = this.stageScale;
    this.fxGfx.clear();

    // 1. Vibrant blue energy glow around specimen & fulcrum when balanced/passed
    if (this.glowIntensity > 0.02) {
      const pulse = 0.85 + 0.15 * Math.sin(this.elapsed * 6);
      const specY = leftY - 44 * s;
      this.fxGfx.fillStyle(0x1e90ff, 0.18 * this.glowIntensity * pulse);
      this.fxGfx.fillCircle(leftX, specY, 72 * s);
      this.fxGfx.fillStyle(0x5edbff, 0.22 * this.glowIntensity * pulse);
      this.fxGfx.fillCircle(leftX, specY, 46 * s);
      this.fxGfx.lineStyle(2.5 * s, 0x7ef2ff, 0.65 * this.glowIntensity * pulse);
      this.fxGfx.strokeCircle(leftX, specY, 54 * s + Math.sin(this.elapsed * 4) * 5 * s);

      // Fulcrum prism electric blue halo
      this.fxGfx.fillStyle(0x38d9ff, 0.25 * this.glowIntensity * pulse);
      this.fxGfx.fillCircle(this.pivotX, this.pivotY, 26 * s);
    }

    // Expanding blue energy resonance rings on test pass
    for (let i = this.energyRings.length - 1; i >= 0; i--) {
      const ring = this.energyRings[i];
      ring.r += 160 * s * dt;
      ring.alpha -= 0.9 * dt;
      if (ring.alpha <= 0 || ring.r >= ring.maxR) {
        this.energyRings.splice(i, 1);
        continue;
      }
      this.fxGfx.lineStyle(3.5 * s, 0x38d9ff, ring.alpha);
      this.fxGfx.strokeCircle(leftX, leftY - 44 * s, ring.r);
    }

    // 2. Blowtorch Riser Post & Plasma Flame Jet / Thermal Flare Surge
    const postX = this.blowtorch.x - 16 * s;
    const postTopY = this.blowtorch.y - 6 * s;
    const postBotY = this.fulcrum.y + 8 * s;
    this.fxGfx.fillStyle(0x283e54, 0.95);
    this.fxGfx.lineStyle(2 * s, 0x6ea6c9, 0.8);
    this.fxGfx.fillRoundedRect(postX - 7 * s, postTopY, 14 * s, Math.max(10, postBotY - postTopY), 3 * s);
    this.fxGfx.strokeRoundedRect(postX - 7 * s, postTopY, 14 * s, Math.max(10, postBotY - postTopY), 3 * s);
    this.fxGfx.fillRoundedRect(postX - 24 * s, postBotY - 10 * s, 48 * s, 10 * s, 3 * s);

    if (this.flameIntensity > 0.04) {
      const nozzleX = this.blowtorch.x + 56 * s;
      const nozzleY = this.blowtorch.y - 54 * s;
      const targetX = leftX - 26 * s;
      const jetLen = Math.max(46 * s, targetX - nozzleX);
      const isFlare = this.currentState?.flareActive ?? false;
      const flicker = 0.88 + 0.24 * Math.sin(this.elapsed * 42);
      const halfH = (isFlare ? 32 : 18) * s * this.flameIntensity * flicker;

      // Outer amber/red flare plume
      this.fxGfx.fillStyle(isFlare ? 0xff3b30 : 0xff7b24, isFlare ? 0.78 : 0.62);
      this.fxGfx.fillTriangle(
        nozzleX,
        nozzleY,
        nozzleX + jetLen * (isFlare ? 1.15 : 1.02),
        nozzleY - halfH,
        nozzleX + jetLen * (isFlare ? 1.15 : 1.02),
        nozzleY + halfH
      );

      // Mid orange-gold flame
      this.fxGfx.fillStyle(0xffc947, 0.85);
      this.fxGfx.fillTriangle(
        nozzleX,
        nozzleY,
        nozzleX + jetLen * 0.86,
        nozzleY - halfH * 0.56,
        nozzleX + jetLen * 0.86,
        nozzleY + halfH * 0.56
      );

      // Inner blue-white plasma core
      this.fxGfx.fillStyle(0xd8f8ff, 0.94);
      this.fxGfx.fillTriangle(
        nozzleX,
        nozzleY,
        nozzleX + jetLen * 0.54,
        nozzleY - halfH * 0.26,
        nozzleX + jetLen * 0.54,
        nozzleY + halfH * 0.26
      );

      // Thermal barrier shield arc on the right edge of high-insulation material!
      const thermalVal = this.currentState?.sliders.thermal ?? 0;
      if (thermalVal >= 70 && !this.shatterActive) {
        this.fxGfx.lineStyle(3 * s, 0x5edbff, 0.85);
        this.fxGfx.beginPath();
        this.fxGfx.arc(leftX - 18 * s, leftY - 44 * s, 38 * s, Math.PI * 0.65, Math.PI * 1.35, false);
        this.fxGfx.strokePath();
      }

      // Heat warning glow around right payload if overheating
      const temp = this.currentState?.chamberTempC ?? 22;
      if (temp > 95) {
        const heatAlpha = Phaser.Math.Clamp((temp - 95) / 140, 0, 0.55);
        this.fxGfx.fillStyle(0xff4433, heatAlpha);
        this.fxGfx.fillCircle(rightX, rightY - 46 * s, 54 * s);
      }
    }

    // 3. Shatter Crystalline Shards (e.g. Diamond brittle fracture)
    for (let i = this.shards.length - 1; i >= 0; i--) {
      const p = this.shards[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.shards.splice(i, 1);
        continue;
      }
      p.vy += 460 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vrot * dt;
      const alpha = 1 - p.life / p.maxLife;
      this.fxGfx.fillStyle(p.color, alpha);
      const r = p.size;
      const x1 = p.x + Math.cos(p.rot) * r;
      const y1 = p.y + Math.sin(p.rot) * r;
      const x2 = p.x + Math.cos(p.rot + 2.2) * r * 0.7;
      const y2 = p.y + Math.sin(p.rot + 2.2) * r * 0.7;
      const x3 = p.x + Math.cos(p.rot + 4.3) * r * 0.85;
      const y3 = p.y + Math.sin(p.rot + 4.3) * r * 0.85;
      this.fxGfx.fillTriangle(x1, y1, x2, y2, x3, y3);
    }

    // 4. Cryo-Vent Icy Cooling Mist
    for (let i = this.cryoBursts.length - 1; i >= 0; i--) {
      const p = this.cryoBursts[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.cryoBursts.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const alpha = (1 - p.life / p.maxLife) * 0.75;
      this.fxGfx.fillStyle(p.color, alpha);
      this.fxGfx.fillCircle(p.x, p.y, p.size * (1 + p.life * 0.8));
    }
  }
}
