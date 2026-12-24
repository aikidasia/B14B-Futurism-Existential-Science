import Phaser from 'phaser';
import type { LabPhase, MissionId, TunnelResult } from '../types';
import { MISSIONS } from '../data/missions';

interface FlowParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
  size: number;
  lane: number;
  heat: number;
}

interface DustSpeck {
  u: number; // 0..1 along panel
  v: number; // offset from panel surface
  active: boolean;
  swept: number;
}

interface RainDrop {
  x: number;
  y: number;
  vx: number;
  vy: number;
  onPanel: boolean;
  u: number;
  radius: number;
}

interface BurstSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: number;
  size: number;
}

export interface SimulationStateView {
  phase: LabPhase;
  missionIndex: number;
  missionId: MissionId;
  param1: number;
  param2: number;
  result: TunnelResult;
}

export class LabScene extends Phaser.Scene {
  private bgImage?: Phaser.GameObjects.Image;
  private titleBioSprite?: Phaser.GameObjects.Image;
  private titleTechSprite?: Phaser.GameObjects.Image;
  private tunnelProtoSprite?: Phaser.GameObjects.Image;
  private tunnelBioRefSprite?: Phaser.GameObjects.Image;
  private fxGraphics?: Phaser.GameObjects.Graphics;
  private overlayGraphics?: Phaser.GameObjects.Graphics;

  private simTime = 0;
  private viewState: SimulationStateView = {
    phase: 'title',
    missionIndex: 0,
    missionId: 'train',
    param1: MISSIONS[0].param1.initial,
    param2: MISSIONS[0].param2.initial,
    result: MISSIONS[0].evaluate(MISSIONS[0].param1.initial, MISSIONS[0].param2.initial),
  };

  private flowParticles: FlowParticle[] = [];
  private dustSpecks: DustSpeck[] = [];
  private rainDrops: RainDrop[] = [];
  private burstSparks: BurstSpark[] = [];
  private shockwavePhase = 0;
  private stageRect = { x: 40, y: 120, w: 800, h: 360 };
  private onReadyCb?: () => void;
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'LabScene' });
  }

  setOnReady(cb: () => void): void {
    this.onReadyCb = cb;
  }

  preload(): void {
    this.load.image('studio_bg', 'assets/backgrounds/studio_bg.png');
    this.load.image('bio_kingfisher', 'assets/sprites/bio_kingfisher.png');
    this.load.image('bio_shark', 'assets/sprites/bio_shark.png');
    this.load.image('bio_termite_mound', 'assets/sprites/bio_termite_mound.png');
    this.load.image('bio_lotus_leaf', 'assets/sprites/bio_lotus_leaf.png');
    this.load.image('tech_train', 'assets/sprites/tech_train.png');
    this.load.image('tech_ship', 'assets/sprites/tech_ship.png');
    this.load.image('tech_tower', 'assets/sprites/tech_tower.png');
    this.load.image('tech_solar', 'assets/sprites/tech_solar.png');
  }

  create(): void {
    this.simTime = 0;
    this.shockwavePhase = 0;
    this.burstSparks = [];

    this.bgImage = this.add.image(0, 0, 'studio_bg').setOrigin(0.5, 0.5).setDepth(0);
    this.fxGraphics = this.add.graphics().setDepth(5);

    this.titleBioSprite = this.add
      .image(0, 0, 'bio_kingfisher')
      .setOrigin(0.5, 0.5)
      .setDepth(8);
    this.titleTechSprite = this.add
      .image(0, 0, 'tech_train')
      .setOrigin(0.5, 0.5)
      .setDepth(8);

    this.tunnelBioRefSprite = this.add
      .image(0, 0, 'bio_kingfisher')
      .setOrigin(0.5, 0.5)
      .setDepth(9)
      .setVisible(false);

    this.tunnelProtoSprite = this.add
      .image(0, 0, 'tech_train')
      .setOrigin(0.5, 0.5)
      .setDepth(10)
      .setVisible(false);

    this.overlayGraphics = this.add.graphics().setDepth(15);

    this.initParticles();
    this.layout(this.scale.width, this.scale.height);

    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      if (!this.scene || !this.scene.isActive()) return;
      this.layout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);

    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = undefined;
      }
    });

    this.syncSpritesToPhase();
    this.onReadyCb?.();
  }

  private initParticles(): void {
    this.flowParticles = [];
    for (let i = 0; i < 64; i++) {
      const lane = (i % 8) / 7;
      this.flowParticles.push({
        x: Math.random(),
        y: lane,
        vx: 0.25 + Math.random() * 0.25,
        vy: 0,
        phase: Math.random() * Math.PI * 2,
        size: 2.2 + (i % 3) * 0.9,
        lane,
        heat: Math.random(),
      });
    }

    this.dustSpecks = [];
    for (let i = 0; i < 28; i++) {
      this.dustSpecks.push({
        u: 0.08 + (i / 28) * 0.84,
        v: (i % 3 - 1) * 4,
        active: true,
        swept: 0,
      });
    }

    this.rainDrops = [];
    for (let i = 0; i < 22; i++) {
      this.rainDrops.push({
        x: 0.15 + Math.random() * 0.7,
        y: -Math.random(),
        vx: 0,
        vy: 0.55 + Math.random() * 0.35,
        onPanel: false,
        u: 0,
        radius: 4 + (i % 3),
      });
    }
  }

  setSimulationState(next: SimulationStateView): void {
    const missionChanged = this.viewState.missionId !== next.missionId;
    this.viewState = next;
    if (missionChanged) {
      this.resetDust();
    }
    this.syncSpritesToPhase();
    this.layout(this.scale.width, this.scale.height);
  }

  private resetDust(): void {
    for (const d of this.dustSpecks) {
      d.active = true;
      d.swept = 0;
    }
  }

  triggerCelebrationBurst(): void {
    const cx = this.scale.width * 0.5;
    const cy = this.scale.height * 0.45;
    const palette = [0x38bdf8, 0x34d399, 0xfbbf24, 0xffffff, 0x60a5fa];
    for (let i = 0; i < 42; i++) {
      const ang = (Math.PI * 2 * i) / 42 + (Math.random() - 0.5) * 0.2;
      const spd = 120 + Math.random() * 240;
      this.burstSparks.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 60,
        life: 0,
        maxLife: 0.9 + Math.random() * 0.6,
        color: palette[i % palette.length],
        size: 3.5 + Math.random() * 4,
      });
    }
  }

  private syncSpritesToPhase(): void {
    if (!this.titleBioSprite || !this.titleTechSprite || !this.tunnelProtoSprite || !this.tunnelBioRefSprite) {
      return;
    }
    const isTitle = this.viewState.phase === 'title';
    const isTunnel = this.viewState.phase === 'tunnel' || this.viewState.phase === 'victory';

    this.titleBioSprite.setVisible(isTitle);
    this.titleTechSprite.setVisible(isTitle);
    this.tunnelProtoSprite.setVisible(isTunnel);
    this.tunnelBioRefSprite.setVisible(isTunnel);

    if (isTunnel) {
      const mission = MISSIONS[this.viewState.missionIndex];
      if (this.textures.exists(mission.techTextureKey)) {
        this.tunnelProtoSprite.setTexture(mission.techTextureKey);
      }
      const bioKey =
        mission.correctBio === 'kingfisher'
          ? 'bio_kingfisher'
          : mission.correctBio === 'shark'
            ? 'bio_shark'
            : mission.correctBio === 'termite'
              ? 'bio_termite_mound'
              : 'bio_lotus_leaf';
      if (this.textures.exists(bioKey)) {
        this.tunnelBioRefSprite.setTexture(bioKey);
      }
    }
  }

  private layout(w: number, h: number): void {
    if (!this.bgImage) return;
    const safeW = Math.max(320, w);
    const safeH = Math.max(240, h);

    // Cover background seamlessly
    const bgScale = Math.max(safeW / 2048, safeH / 1024);
    this.bgImage.setPosition(safeW * 0.5, safeH * 0.5).setScale(bgScale);

    // Title hero sprites framing left & right of center card
    if (this.titleBioSprite && this.titleTechSprite) {
      const compact = safeW < 760;
      const bioScale = compact ? Math.min(safeW * 0.34 / 512, 0.42) : Math.min(safeW * 0.22 / 512, 0.56);
      const techScale = compact ? Math.min(safeW * 0.44 / 512, 0.46) : Math.min(safeW * 0.32 / 512, 0.72);
      this.titleBioSprite
        .setScale(bioScale)
        .setPosition(compact ? safeW * 0.2 : safeW * 0.16, compact ? safeH * 0.16 : safeH * 0.52);
      this.titleTechSprite
        .setScale(techScale)
        .setPosition(compact ? safeW * 0.78 : safeW * 0.83, compact ? safeH * 0.86 : safeH * 0.54);
    }

    // Compute clean safe stage rect for Virtual Tunnel simulation from actual DOM bounds
    const isPortrait = safeH > safeW * 1.05;
    const isShort = safeH < 460;
    let topReserve = isShort ? 128 : isPortrait ? 195 : 178;
    let bottomReserve = isShort ? 105 : isPortrait ? 215 : 124;

    const gaugesEl = document.getElementById('tunnel-top-gauges');
    const controlsEl = document.getElementById('tunnel-controls');
    if (gaugesEl && !gaugesEl.classList.contains('hidden')) {
      const r = gaugesEl.getBoundingClientRect();
      if (r.height > 0) {
        topReserve = Math.ceil(r.bottom + 10);
      }
    }
    if (controlsEl && !controlsEl.classList.contains('hidden')) {
      const r = controlsEl.getBoundingClientRect();
      if (r.height > 0) {
        bottomReserve = Math.ceil(safeH - r.top + 10);
      }
    }

    const sidePad = Math.max(16, Math.min(48, safeW * 0.04));

    const stageW = Math.max(240, safeW - sidePad * 2);
    const stageH = Math.max(130, safeH - topReserve - bottomReserve);
    this.stageRect = {
      x: (safeW - stageW) * 0.5,
      y: topReserve,
      w: stageW,
      h: stageH,
    };

    this.layoutTunnelSprites();
  }

  private layoutTunnelSprites(): void {
    if (!this.tunnelProtoSprite || !this.tunnelBioRefSprite) return;
    const { x, y, w, h } = this.stageRect;
    const cx = x + w * 0.5;
    const cy = y + h * 0.52;
    const id = this.viewState.missionId;

    // Small biological inspiration watermark badge in top-left of chamber
    const refMax = Math.min(w * 0.14, h * 0.28, 92);
    const refTexW = this.tunnelBioRefSprite.width || 256;
    const refTexH = this.tunnelBioRefSprite.height || 256;
    const refScale = Math.min(refMax / refTexW, refMax / refTexH);
    this.tunnelBioRefSprite
      .setScale(refScale)
      .setPosition(x + refMax * 0.65 + 10, y + refMax * 0.55 + 10)
      .setAlpha(0.92);

    this.tunnelProtoSprite.setRotation(0);

    if (id === 'train') {
      const targetW = Math.min(w * 0.52, h * 1.9);
      const sc = targetW / 512;
      this.tunnelProtoSprite.setScale(sc).setPosition(cx - w * 0.06, cy + h * 0.08);
    } else if (id === 'ship') {
      const targetW = Math.min(w * 0.56, h * 1.5);
      const sc = targetW / 512;
      this.tunnelProtoSprite.setScale(sc).setPosition(cx - w * 0.04, cy + h * 0.02);
    } else if (id === 'tower') {
      const targetH = Math.min(h * 0.72, w * 0.42);
      const sc = targetH / 512;
      this.tunnelProtoSprite.setScale(sc).setPosition(cx, y + h - targetH * 0.48 - 10);
    } else if (id === 'solar') {
      const targetW = Math.min(w * 0.44, h * 1.15);
      const sc = targetW / 512;
      const tiltRad = Phaser.Math.DegToRad(this.viewState.param2 - 22);
      this.tunnelProtoSprite
        .setScale(sc)
        .setPosition(cx - w * 0.04, cy + h * 0.04)
        .setRotation(tiltRad);
    }
  }

  public stepSimulation(dtSeconds: number): void {
    const dt = Math.min(0.05, Math.max(0, dtSeconds));
    this.simTime += dt;
    this.shockwavePhase += dt * (2.4 + (1 - this.viewState.result.efficiency) * 3.0);

    // Gentle title float
    if (this.viewState.phase === 'title' && this.titleBioSprite && this.titleTechSprite) {
      this.titleBioSprite.y += Math.sin(this.simTime * 2.1) * 0.18;
      this.titleTechSprite.y += Math.cos(this.simTime * 1.7) * 0.14;
    }

    // Update celebration sparks
    for (let i = this.burstSparks.length - 1; i >= 0; i--) {
      const s = this.burstSparks[i];
      s.life += dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy += 260 * dt;
      if (s.life >= s.maxLife) {
        this.burstSparks.splice(i, 1);
      }
    }

    if (this.viewState.phase === 'tunnel' || this.viewState.phase === 'victory') {
      this.updateTunnelParticles(dt);
    }

    this.renderFrame();
  }

  update(_time: number, delta: number): void {
    this.stepSimulation(delta / 1000);
  }

  private updateTunnelParticles(dt: number): void {
    const eff = this.viewState.result.efficiency;
    const id = this.viewState.missionId;

    if (id === 'train' || id === 'ship') {
      const speedMult = id === 'train' ? 0.65 + eff * 0.55 : 0.35 + eff * 0.45;
      for (const p of this.flowParticles) {
        p.x -= p.vx * speedMult * dt;
        if (p.x < 0) {
          p.x += 1;
          p.phase = Math.random() * Math.PI * 2;
        }
      }
    } else if (id === 'tower') {
      const riseSpeed = 0.16 + eff * 0.55;
      for (const p of this.flowParticles) {
        p.y -= riseSpeed * (0.7 + p.vx) * dt;
        if (p.y < 0) {
          p.y += 1;
          p.x = 0.32 + Math.random() * 0.36;
        }
      }
    } else if (id === 'solar') {
      const tiltNorm = (this.viewState.param2 - 5) / 55;
      for (const drop of this.rainDrops) {
        if (!drop.onPanel) {
          drop.y += drop.vy * dt * 1.25;
          if (drop.y >= 0.42) {
            drop.onPanel = true;
            drop.u = Math.max(0.05, Math.min(0.85, (drop.x - 0.25) / 0.5));
          }
        } else {
          // Rolling speed depends on hydrophobicity (eff) and tilt angle
          const rollSpeed = (0.12 + eff * 0.85) * (0.35 + tiltNorm * 1.2);
          drop.u += rollSpeed * dt;
          // Sweep dust specks if hydrophobic enough
          if (eff > 0.55) {
            for (const d of this.dustSpecks) {
              if (d.active && Math.abs(d.u - drop.u) < 0.06) {
                d.active = false;
              }
            }
          }
          if (drop.u > 1.08) {
            drop.onPanel = false;
            drop.y = -0.1 - Math.random() * 0.4;
            drop.x = 0.26 + Math.random() * 0.44;
          }
        }
      }
      // Slowly re-deposit dust if efficiency is low so students see buildup vs cleaning
      const targetCleanRatio = eff;
      const activeCount = this.dustSpecks.filter((d) => d.active).length;
      const desiredActive = Math.round((1 - targetCleanRatio) * this.dustSpecks.length);
      if (activeCount < desiredActive && Math.random() < dt * 4) {
        const inactive = this.dustSpecks.find((d) => !d.active);
        if (inactive) inactive.active = true;
      } else if (activeCount > desiredActive && Math.random() < dt * 6) {
        const active = this.dustSpecks.find((d) => d.active);
        if (active) active.active = false;
      }
    }
  }

  private renderFrame(): void {
    const fx = this.fxGraphics;
    const ov = this.overlayGraphics;
    if (!fx || !ov) return;

    fx.clear();
    ov.clear();

    const w = this.scale.width;
    const h = this.scale.height;

    if (this.viewState.phase === 'title' || this.viewState.phase === 'match') {
      // Subtle animated blueprint streamlines gliding across the studio background
      fx.lineStyle(2, 0x38bdf8, 0.24);
      for (let i = 0; i < 6; i++) {
        const baseY = h * (0.16 + i * 0.14);
        fx.beginPath();
        for (let sx = 0; sx <= w; sx += 36) {
          const wave = Math.sin(sx * 0.008 - this.simTime * 1.8 + i * 1.1) * 14;
          if (sx === 0) fx.moveTo(sx, baseY + wave);
          else fx.lineTo(sx, baseY + wave);
        }
        fx.strokePath();
      }
    } else if (this.viewState.phase === 'tunnel' || this.viewState.phase === 'victory') {
      this.renderTunnelChamber(fx, ov);
    }

    // Render celebration sparks on top
    for (const s of this.burstSparks) {
      const alpha = Math.max(0, 1 - s.life / s.maxLife);
      ov.fillStyle(s.color, alpha);
      ov.fillCircle(s.x, s.y, s.size * alpha + 1);
    }
  }

  private renderTunnelChamber(
    fx: Phaser.GameObjects.Graphics,
    ov: Phaser.GameObjects.Graphics,
  ): void {
    const { x, y, w, h } = this.stageRect;
    const eff = this.viewState.result.efficiency;
    const inTarget = this.viewState.result.allInTarget;
    const id = this.viewState.missionId;

    // Chamber backdrop plate
    const bgHex =
      id === 'ship' ? 0x082f49 : id === 'tower' ? 0x0f2942 : id === 'solar' ? 0x0c2d48 : 0x0b2447;
    fx.fillStyle(bgHex, 0.86);
    fx.fillRoundedRect(x, y, w, h, 16);

    // Fine blueprint grid inside chamber
    fx.lineStyle(1, 0x38bdf8, 0.13);
    const step = 32;
    for (let gx = x + step; gx < x + w; gx += step) {
      fx.lineBetween(gx, y + 6, gx, y + h - 6);
    }
    for (let gy = y + step; gy < y + h; gy += step) {
      fx.lineBetween(x + 6, gy, x + w - 6, gy);
    }

    // Chamber frame border (glows emerald when in target zone)
    ov.lineStyle(3, inTarget ? 0x34d399 : 0x38bdf8, 0.92);
    ov.strokeRoundedRect(x, y, w, h, 16);

    // Biological reference frame in top-left
    const refBox = Math.min(w * 0.14, h * 0.28, 92) + 14;
    fx.fillStyle(0x15437a, 0.85);
    fx.fillRoundedRect(x + 8, y + 8, refBox, refBox, 10);
    ov.lineStyle(1.5, 0x38bdf8, 0.7);
    ov.strokeRoundedRect(x + 8, y + 8, refBox, refBox, 10);

    if (id === 'train') {
      this.renderWindTunnel(fx, ov, eff);
    } else if (id === 'ship') {
      this.renderWaterTunnel(fx, ov, eff);
    } else if (id === 'tower') {
      this.renderThermalLab(fx, ov, eff);
    } else if (id === 'solar') {
      this.renderRainLab(fx, ov, eff);
    }
  }

  private renderWindTunnel(
    fx: Phaser.GameObjects.Graphics,
    ov: Phaser.GameObjects.Graphics,
    eff: number,
  ): void {
    const { x, y, w, h } = this.stageRect;
    const proto = this.tunnelProtoSprite;
    if (!proto) return;

    // Track rail under bullet train
    const railY = proto.y + proto.displayHeight * 0.47;
    fx.lineStyle(4, 0x64748b, 0.9);
    fx.lineBetween(x + 14, railY, x + w - 14, railY);
    fx.lineStyle(2, 0x38bdf8, 0.55);
    fx.lineBetween(x + 14, railY + 5, x + w - 14, railY + 5);

    // Dynamic blueprint nose cone extending from train front
    const noseBaseX = proto.x + proto.displayWidth * 0.34;
    const noseTopY = proto.y - proto.displayHeight * 0.34;
    const noseBotY = proto.y + proto.displayHeight * 0.38;
    const lenNorm = (this.viewState.param1 - 2) / 14; // 0..1
    const angNorm = (this.viewState.param2 - 10) / 45; // 0 (sharp) .. 1 (blunt)

    const coneLenPx = (24 + lenNorm * Math.min(130, w * 0.22));
    const tipX = Math.min(x + w - 24, noseBaseX + coneLenPx);
    const tipY = noseBotY - (noseBotY - noseTopY) * (0.18 + angNorm * 0.35);

    ov.fillStyle(eff > 0.72 ? 0x34d399 : 0x38bdf8, 0.26);
    ov.lineStyle(2.5, eff > 0.72 ? 0x34d399 : 0x7dd3fc, 0.95);
    ov.beginPath();
    ov.moveTo(noseBaseX, noseTopY);
    ov.lineTo(tipX, tipY);
    ov.lineTo(noseBaseX, noseBotY);
    ov.closePath();
    ov.fillPath();
    ov.strokePath();

    // Shockwave pressure rings ahead of nose when noise/drag is high
    const shockIntensity = Math.max(0, 1 - eff * 1.15);
    if (shockIntensity > 0.06) {
      for (let r = 0; r < 3; r++) {
        const pulse = (this.shockwavePhase + r * 0.9) % 2.7;
        const rad = 14 + pulse * (42 + shockIntensity * 44);
        const alpha = Math.max(0, (1 - pulse / 2.7) * shockIntensity * 0.9);
        ov.lineStyle(3.5, shockIntensity > 0.45 ? 0xef4444 : 0xf59e0b, alpha);
        ov.beginPath();
        ov.arc(tipX + 6, tipY, rad, -Math.PI * 0.42, Math.PI * 0.42, false);
        ov.strokePath();
      }
    }

    // Animated wind-speed streamlines
    const streamColor = eff > 0.74 ? 0x34d399 : eff > 0.48 ? 0x38bdf8 : 0xfbbf24;
    for (const p of this.flowParticles) {
      const px = x + 12 + p.x * (w - 24);
      let py = y + 18 + p.lane * (h - 36);
      // Deflect smoothly around nose/train body
      const dx = px - tipX;
      const dy = py - proto.y;
      if (dx < 50 && dx > -proto.displayWidth * 0.75 && Math.abs(dy) < proto.displayHeight * 0.85) {
        const push = (1 - Math.abs(dy) / (proto.displayHeight * 0.85)) * (proto.displayHeight * 0.55);
        py += dy < 0 ? -push : push * 0.45;
      }
      // Add turbulent flutter when efficiency is low
      const turb = (1 - eff) * 14 * Math.sin(this.simTime * 10 + p.phase + px * 0.05);
      const lineLen = 22 + eff * 38;
      ov.lineStyle(p.size * 0.85, streamColor, 0.65);
      ov.lineBetween(px, py + turb, px + lineLen, py + turb * 0.6);
    }
  }

  private renderWaterTunnel(
    fx: Phaser.GameObjects.Graphics,
    ov: Phaser.GameObjects.Graphics,
    eff: number,
  ): void {
    const { x, y, w, h } = this.stageRect;
    const proto = this.tunnelProtoSprite;
    if (!proto) return;

    // Waterline surface shimmer
    const waterY = proto.y + proto.displayHeight * 0.12;
    fx.fillStyle(0x0284c7, 0.24);
    fx.fillRect(x + 4, waterY, w - 8, y + h - waterY - 4);
    ov.lineStyle(2, 0x38bdf8, 0.65);
    ov.lineBetween(x + 10, waterY, x + w - 10, waterY);

    // Animated laminar vs turbulent water streamlines
    const flowCol = eff > 0.74 ? 0x34d399 : eff > 0.48 ? 0x38bdf8 : 0xf97316;
    for (const p of this.flowParticles) {
      const px = x + 12 + p.x * (w - 24);
      const py = waterY + 10 + p.lane * Math.max(24, y + h - waterY - 22);
      const swirlAmp = (1 - eff) * 18;
      const dy = Math.sin(this.simTime * 8 + p.phase + px * 0.04) * swirlAmp;
      const segLen = 20 + eff * 36;
      ov.lineStyle(2.2, flowCol, 0.72);
      ov.lineBetween(px, py + dy, px + segLen, py - dy * 0.4);

      // Draw turbulent vortex eddies when drag is high
      if (eff < 0.62 && p.lane > 0.25 && p.lane < 0.75 && p.size > 3) {
        ov.lineStyle(1.6, 0xf97316, (0.65 - eff) * 0.9);
        ov.strokeCircle(px, py + dy, 6 + (1 - eff) * 7);
      }
    }

    // Magnified Shark-Skin Riblet Microscope Inset (top-right of chamber)
    const insetR = Math.min(46, h * 0.22);
    const ix = x + w - insetR - 16;
    const iy = y + insetR + 14;
    ov.fillStyle(0x082f49, 0.92);
    ov.fillCircle(ix, iy, insetR);
    ov.lineStyle(2.5, eff > 0.72 ? 0x34d399 : 0x38bdf8, 0.95);
    ov.strokeCircle(ix, iy, insetR);

    // Draw dynamic V-riblet cross-section based on param1 (spacing) & param2 (depth)
    const spNorm = (this.viewState.param1 - 20) / 160; // 0..1
    const dpNorm = (this.viewState.param2 - 10) / 90; // 0..1
    const toothW = 8 + spNorm * 16;
    const toothH = 6 + dpNorm * 20;
    const baseY = iy + insetR * 0.32;
    ov.lineStyle(2.2, eff > 0.72 ? 0x34d399 : 0x7dd3fc, 0.95);
    ov.beginPath();
    let started = false;
    for (let tx = ix - insetR * 0.72; tx <= ix + insetR * 0.72; tx += toothW) {
      if (!started) {
        ov.moveTo(tx, baseY);
        started = true;
      } else {
        ov.lineTo(tx, baseY);
      }
      ov.lineTo(tx + toothW * 0.5, baseY - toothH);
      ov.lineTo(tx + toothW, baseY);
    }
    ov.strokePath();
  }

  private renderThermalLab(
    fx: Phaser.GameObjects.Graphics,
    ov: Phaser.GameObjects.Graphics,
    eff: number,
  ): void {
    const { x, y, w, h } = this.stageRect;
    const proto = this.tunnelProtoSprite;
    if (!proto) return;

    // Ground line
    const groundY = y + h - 10;
    fx.lineStyle(3, 0x64748b, 0.9);
    fx.lineBetween(x + 12, groundY, x + w - 12, groundY);

    // Dynamic Rooftop Chimney Extension based on param2 (4..24 m)
    const chimNorm = (this.viewState.param2 - 4) / 20;
    const chimH = 12 + chimNorm * Math.min(62, h * 0.24);
    const chimW = Math.max(24, proto.displayWidth * 0.34);
    const roofY = proto.y - proto.displayHeight * 0.25;
    ov.fillStyle(0x1e3a5f, 0.9);
    ov.lineStyle(2.5, eff > 0.7 ? 0x34d399 : 0x38bdf8, 0.95);
    ov.fillRect(proto.x - chimW * 0.5, roofY - chimH, chimW, chimH + 6);
    ov.strokeRect(proto.x - chimW * 0.5, roofY - chimH, chimW, chimH + 6);

    // Dynamic Lower Intake Vents based on param1 (10..90%)
    const ventNorm = (this.viewState.param1 - 10) / 80;
    const ventH = 10 + ventNorm * 28;
    const ventY = groundY - ventH - 6;
    const leftVentX = proto.x - proto.displayWidth * 0.54;
    const rightVentX = proto.x + proto.displayWidth * 0.54;
    ov.fillStyle(0x38bdf8, 0.45 + ventNorm * 0.4);
    ov.fillRoundedRect(leftVentX - 10, ventY, 18, ventH, 4);
    ov.fillRoundedRect(rightVentX - 8, ventY, 18, ventH, 4);

    // Rising Convection Airflow Plumes (cool cyan entering bottom, warm amber rising out chimney!)
    for (const p of this.flowParticles) {
      const progress = 1 - p.y; // 0 at bottom, 1 at top
      const px = proto.x + (p.x - 0.5) * proto.displayWidth * (1.2 - progress * 0.75);
      const py = groundY - progress * (proto.displayHeight + chimH + 18);
      if (py < y + 8) continue;

      const isCoolIntake = progress < 0.28;
      const col = isCoolIntake
        ? 0x38bdf8
        : eff > 0.7
          ? 0x34d399
          : eff > 0.45
            ? 0xfbbf24
            : 0xef4444;
      const sway = Math.sin(this.simTime * 4 + p.phase + progress * 6) * 8;
      ov.lineStyle(2.4, col, 0.75);
      ov.lineBetween(px + sway, py + 12, px + sway * 0.5, py - 6);
      ov.fillStyle(col, 0.85);
      ov.fillCircle(px + sway * 0.5, py - 6, 2.4);
    }
  }

  private renderRainLab(
    fx: Phaser.GameObjects.Graphics,
    ov: Phaser.GameObjects.Graphics,
    eff: number,
  ): void {
    const { x, y, w, h } = this.stageRect;
    const proto = this.tunnelProtoSprite;
    if (!proto) return;

    // Live tilt angle
    const tiltRad = Phaser.Math.DegToRad(this.viewState.param2 - 22);
    proto.setRotation(tiltRad);

    // Golden solar beams brightening as panel gets cleaner!
    const sunAlpha = 0.08 + eff * 0.24;
    fx.fillStyle(0xfbbf24, sunAlpha);
    fx.fillTriangle(x + w - 18, y + 10, proto.x - proto.displayWidth * 0.35, proto.y, proto.x + proto.displayWidth * 0.4, proto.y);

    // Compute panel top-surface segment in world coords for dust & rolling beads
    const halfSpan = proto.displayWidth * 0.38;
    const cos = Math.cos(tiltRad);
    const sin = Math.sin(tiltRad);
    const surfOffY = -proto.displayHeight * 0.24;
    const pStartX = proto.x - halfSpan * cos - surfOffY * sin;
    const pStartY = proto.y - halfSpan * sin + surfOffY * cos;
    const pEndX = proto.x + halfSpan * cos - surfOffY * sin;
    const pEndY = proto.y + halfSpan * sin + surfOffY * cos;

    // Dust specks clinging to panel surface
    for (const d of this.dustSpecks) {
      if (!d.active) continue;
      const dx = Phaser.Math.Linear(pStartX, pEndX, d.u);
      const dy = Phaser.Math.Linear(pStartY, pEndY, d.u) + d.v;
      ov.fillStyle(0xd97706, 0.88);
      ov.fillCircle(dx, dy, 3.2);
    }

    // Animated raindrops (flat smudges when not hydrophobic, crisp rolling spheres when hydrophobic!)
    for (const drop of this.rainDrops) {
      if (!drop.onPanel) {
        const rx = x + drop.x * w;
        const ry = y + drop.y * h;
        if (ry > y + 8 && ry < y + h - 8) {
          ov.lineStyle(2, 0x7dd3fc, 0.78);
          ov.lineBetween(rx, ry - 9, rx + 2, ry + 3);
        }
      } else {
        const bx = Phaser.Math.Linear(pStartX, pEndX, drop.u);
        const by = Phaser.Math.Linear(pStartY, pEndY, drop.u) - 5;
        if (eff > 0.55) {
          // Crisp round hydrophobic lotus bead
          ov.fillStyle(0x38bdf8, 0.92);
          ov.fillCircle(bx, by, drop.radius + 1.5);
          ov.fillStyle(0xffffff, 0.85);
          ov.fillCircle(bx - 1.5, by - 1.5, 1.8);
        } else {
          // Flattened wet puddle streak
          ov.fillStyle(0x0ea5e9, 0.55);
          ov.fillEllipse(bx, by + 2, drop.radius * 3.4, drop.radius * 1.1);
        }
      }
    }

    // Magnified Lotus Nano-Bump Surface Inset (top-right of chamber)
    const insetR = Math.min(46, h * 0.22);
    const ix = x + w - insetR - 16;
    const iy = y + insetR + 14;
    ov.fillStyle(0x0c2d48, 0.92);
    ov.fillCircle(ix, iy, insetR);
    ov.lineStyle(2.5, eff > 0.72 ? 0x34d399 : 0x38bdf8, 0.95);
    ov.strokeCircle(ix, iy, insetR);

    const bumpNorm = (this.viewState.param1 - 50) / 450;
    const stepPx = 7 + bumpNorm * 14;
    const floorY = iy + insetR * 0.36;
    ov.fillStyle(0x10b981, 0.9);
    for (let bx = ix - insetR * 0.68; bx <= ix + insetR * 0.68; bx += stepPx) {
      ov.fillCircle(bx, floorY, 3.2);
    }
    // Sample droplet sitting on nano-bumps (rounder at high efficiency!)
    const dropRx = 18 - eff * 6;
    const dropRy = 8 + eff * 6;
    ov.fillStyle(0x38bdf8, 0.85);
    ov.fillEllipse(ix, floorY - dropRy * 0.85, dropRx * 2, dropRy * 2);
  }
}
