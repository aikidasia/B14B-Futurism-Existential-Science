import Phaser from 'phaser';
import type { ClimateSimulation } from '../systems/simulation';
import type { BuildableId, SimStateSnapshot } from '../types';

interface PadSlot {
  nx: number; // normalized 0..1 on background image
  ny: number;
}

const PAD_SLOTS: Record<BuildableId, PadSlot[]> = {
  prevention: [
    { nx: 0.27, ny: 0.24 },
    { nx: 0.21, ny: 0.26 },
    { nx: 0.33, ny: 0.26 },
    { nx: 0.24, ny: 0.31 },
    { nx: 0.30, ny: 0.31 },
  ],
  scrubber: [
    { nx: 0.73, ny: 0.23 },
    { nx: 0.67, ny: 0.28 },
    { nx: 0.79, ny: 0.28 },
  ],
  weathering: [
    { nx: 0.27, ny: 0.68 },
    { nx: 0.21, ny: 0.74 },
    { nx: 0.33, ny: 0.74 },
  ],
  dac: [
    { nx: 0.73, ny: 0.68 },
    { nx: 0.67, ny: 0.74 },
    { nx: 0.79, ny: 0.74 },
    { nx: 0.73, ny: 0.79 },
  ],
  turbine: [
    { nx: 0.50, ny: 0.14 },
    { nx: 0.44, ny: 0.16 },
    { nx: 0.56, ny: 0.16 },
    { nx: 0.90, ny: 0.43 },
    { nx: 0.90, ny: 0.55 },
    { nx: 0.40, ny: 0.12 },
    { nx: 0.60, ny: 0.12 },
    { nx: 0.94, ny: 0.49 },
  ],
};

const SPRITE_KEYS: Record<BuildableId, string> = {
  turbine: 'clean_turbine',
  prevention: 'prevention_hub',
  scrubber: 'scrubber_tower',
  weathering: 'rock_weathering',
  dac: 'dac_fan_array',
};

interface ParticleDot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: number;
  radius: number;
}

export class LabScene extends Phaser.Scene {
  private sim!: ClimateSimulation;
  private bg!: Phaser.GameObjects.Image;
  private worldLayer!: Phaser.GameObjects.Container;
  private fxGraphics!: Phaser.GameObjects.Graphics;
  private scaleGraphics!: Phaser.GameObjects.Graphics;
  private dirtyPlant!: Phaser.GameObjects.Image;

  private padSprites: Record<BuildableId, Phaser.GameObjects.Image[]> = {
    turbine: [],
    prevention: [],
    scrubber: [],
    weathering: [],
    dac: [],
  };

  private padLabels: Phaser.GameObjects.Text[] = [];
  private scaleLeftText!: Phaser.GameObjects.Text;
  private scaleRightText!: Phaser.GameObjects.Text;
  private scaleStatusText!: Phaser.GameObjects.Text;
  private dirtyBadge!: Phaser.GameObjects.Text;
  private freezeBadge!: Phaser.GameObjects.Text;

  private bgRect = { x: 0, y: 0, w: 1280, h: 720, scale: 1 };
  private currentBeamAngle = -0.26;
  private targetBeamAngle = -0.26;
  private animTime = 0;
  private particles: ParticleDot[] = [];
  private particleEmitTimer = 0;

  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;
  private stateHandler?: (snap: SimStateSnapshot) => void;
  private builtHandler?: (id: BuildableId, count: number) => void;
  private shortCircuitHandler?: () => void;

  constructor() {
    super({ key: 'LabScene' });
  }

  public init(data: { sim?: ClimateSimulation }): void {
    if (data?.sim) {
      this.sim = data.sim;
    }
    this.padSprites = {
      turbine: [],
      prevention: [],
      scrubber: [],
      weathering: [],
      dac: [],
    };
    this.padLabels = [];
    this.particles = [];
    this.currentBeamAngle = -0.26;
    this.targetBeamAngle = -0.26;
    this.animTime = 0;
  }

  public preload(): void {
    this.load.image('lab_bg', 'assets/backgrounds/lab_bg.png');
    this.load.image('dac_fan_array', 'assets/sprites/dac_fan_array.png');
    this.load.image('clean_turbine', 'assets/sprites/clean_turbine.png');
    this.load.image('prevention_hub', 'assets/sprites/prevention_hub.png');
    this.load.image('scrubber_tower', 'assets/sprites/scrubber_tower.png');
    this.load.image('rock_weathering', 'assets/sprites/rock_weathering.png');
    this.load.image('dirty_coal_plant', 'assets/sprites/dirty_coal_plant.png');
  }

  public create(): void {
    if (!this.sim) {
      this.sim = this.registry.get('sim') as ClimateSimulation;
    }

    this.cameras.main.setBackgroundColor('#162c3d');

    this.bg = this.add.image(0, 0, 'lab_bg').setOrigin(0.5, 0.5).setDepth(0);
    this.worldLayer = this.add.container(0, 0).setDepth(5);
    this.fxGraphics = this.add.graphics().setDepth(15);
    this.scaleGraphics = this.add.graphics().setDepth(20);

    // Dirty backup coal plant on the left pathway
    this.dirtyPlant = this.add.image(0, 0, 'dirty_coal_plant').setOrigin(0.5, 0.6).setDepth(8);
    this.dirtyPlant.setAlpha(0.45);

    this.dirtyBadge = this.add
      .text(0, 0, 'DIRTY BACKUP\n+18 Mt CO2!', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '13px',
        color: '#fff1f2',
        backgroundColor: '#be123c',
        padding: { x: 6, y: 3 },
        align: 'center',
      })
      .setOrigin(0.5)
      .setDepth(25)
      .setVisible(false);

    this.freezeBadge = this.add
      .text(0, 0, 'PERMIT FREEZE', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '13px',
        color: '#fef3c7',
        backgroundColor: '#b45309',
        padding: { x: 7, y: 3 },
      })
      .setOrigin(0.5)
      .setDepth(25)
      .setVisible(false);

    // Zone labels on the 4 hexagonal pads
    const zoneNames: Array<{ label: string; nx: number; ny: number; color: string }> = [
      { label: 'PREVENTION HUB', nx: 0.27, ny: 0.16, color: '#86efac' },
      { label: 'SMOKESTACK SCRUBBERS', nx: 0.73, ny: 0.16, color: '#67e8f9' },
      { label: 'ROCK WEATHERING', nx: 0.27, ny: 0.62, color: '#6ee7b7' },
      { label: 'DAC FAN ARRAY (420 ppm)', nx: 0.73, ny: 0.62, color: '#2dd4bf' },
    ];
    for (const z of zoneNames) {
      const txt = this.add
        .text(0, 0, z.label, {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: '12px',
          color: z.color,
          backgroundColor: 'rgba(12, 26, 40, 0.78)',
          padding: { x: 7, y: 3 },
        })
        .setOrigin(0.5)
        .setDepth(18);
      txt.setData('nx', z.nx);
      txt.setData('ny', z.ny);
      this.padLabels.push(txt);
    }

    // Balance Scale Texts
    this.scaleLeftText = this.add
      .text(0, 0, '100 Mt\nEMISSIONS', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '13px',
        color: '#fde68a',
        align: 'center',
        stroke: '#0f172a',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(24);

    this.scaleRightText = this.add
      .text(0, 0, '0 Mt\nCUT / REMOVED', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '13px',
        color: '#5eead4',
        align: 'center',
        stroke: '#0f172a',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(24);

    this.scaleStatusText = this.add
      .text(0, 0, 'NET CO2: +100 Mt/yr', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '14px',
        color: '#ffffff',
        backgroundColor: 'rgba(15, 28, 42, 0.88)',
        padding: { x: 10, y: 4 },
      })
      .setOrigin(0.5)
      .setDepth(24);

    // Bind simulation events
    this.stateHandler = (snap) => this.syncWorldToState(snap);
    this.builtHandler = (id, count) => this.onUnitBuilt(id, count);
    this.shortCircuitHandler = () => this.onShortCircuitFlash();

    this.sim.on('stateChanged', this.stateHandler);
    this.sim.on('built', this.builtHandler);
    this.sim.on('shortCircuit', this.shortCircuitHandler);

    this.resizeHandler = (gameSize) => this.layoutWorld(gameSize.width, gameSize.height);
    this.scale.on('resize', this.resizeHandler);

    this.events.once('shutdown', () => {
      if (this.resizeHandler) this.scale.off('resize', this.resizeHandler);
      if (this.stateHandler) this.sim.off('stateChanged', this.stateHandler);
      if (this.builtHandler) this.sim.off('built', this.builtHandler);
      if (this.shortCircuitHandler) this.sim.off('shortCircuit', this.shortCircuitHandler);
    });

    this.layoutWorld(this.scale.width, this.scale.height);
    this.syncWorldToState(this.sim.getSnapshot());
  }

  private toWorld(nx: number, ny: number): { x: number; y: number } {
    return {
      x: this.bgRect.x + (nx - 0.5) * this.bgRect.w,
      y: this.bgRect.y + (ny - 0.5) * this.bgRect.h,
    };
  }

  private layoutWorld(width: number, height: number): void {
    const isPortrait = height > width;
    const topPad = isPortrait ? 92 : 64;
    const bottomPad = isPortrait ? 186 : 164;
    const availH = Math.max(220, height - topPad - bottomPad);

    const imgW = 2048;
    const imgH = 1024;

    // Position the central courtyard in the middle of the unobstructed play area
    const centerX = width * 0.5;
    const centerY = topPad + availH * 0.5;
    const offsetY = Math.abs(centerY - height * 0.5);

    // Ensure background covers 100% of the viewport with zero dark strips top or bottom
    const minScaleW = width / imgW;
    const minScaleH = (height + offsetY * 2 + 8) / imgH;
    const bgScale = Math.max(minScaleW, minScaleH);

    this.bg.setPosition(centerX, centerY);
    this.bg.setScale(bgScale);

    const dispW = imgW * bgScale;
    const dispH = imgH * bgScale;

    this.bgRect = {
      x: centerX,
      y: centerY,
      w: dispW,
      h: dispH,
      scale: Math.min(width / 1280, height / 720),
    };

    const playScale = Math.max(0.55, Math.min(1.1, this.bgRect.scale));

    // Position dirty backup coal plant on the left pathway
    const dirtyPos = this.toWorld(0.11, 0.50);
    this.dirtyPlant.setPosition(dirtyPos.x, dirtyPos.y);
    this.dirtyPlant.setScale(Math.max(0.24, 0.36 * playScale));
    this.dirtyBadge.setPosition(dirtyPos.x, dirtyPos.y - 46 * playScale);

    const freezePos = this.toWorld(0.50, 0.14);
    this.freezeBadge.setPosition(freezePos.x, freezePos.y);

    // Position zone labels right above/below each hexagonal pad
    for (const lbl of this.padLabels) {
      const p = this.toWorld(lbl.getData('nx'), lbl.getData('ny'));
      lbl.setPosition(p.x, p.y);
      lbl.setFontSize(Math.max(10, Math.round(12 * Math.min(1.05, playScale))));
    }

    this.repositionPadSprites();
  }

  private repositionPadSprites(): void {
    const baseSpriteScale = Math.max(0.2, 0.34 * this.bgRect.scale);
    (Object.keys(this.padSprites) as BuildableId[]).forEach((id) => {
      const list = this.padSprites[id];
      const slots = PAD_SLOTS[id];
      list.forEach((spr, idx) => {
        const slot = slots[idx % slots.length];
        const pos = this.toWorld(slot.nx, slot.ny);
        spr.setPosition(pos.x, pos.y);
        spr.setScale(id === 'turbine' ? baseSpriteScale * 0.95 : baseSpriteScale);
        spr.setDepth(6 + Math.round(slot.ny * 10));
      });
    });
  }

  private syncWorldToState(snap: SimStateSnapshot): void {
    (Object.keys(this.padSprites) as BuildableId[]).forEach((id) => {
      const targetCount = snap.counts[id];
      const list = this.padSprites[id];
      while (list.length < targetCount) {
        const spr = this.add.image(0, 0, SPRITE_KEYS[id]).setOrigin(0.5, 0.62);
        list.push(spr);
      }
      while (list.length > targetCount) {
        const removed = list.pop();
        removed?.destroy();
      }
    });
    this.repositionPadSprites();

    // Update dirty coal plant visual
    const shortActive = snap.shortCircuitTimer > 0;
    this.dirtyPlant.setAlpha(shortActive ? 1.0 : 0.42);
    if (shortActive) {
      this.dirtyPlant.setTint(0xff9966);
    } else {
      this.dirtyPlant.clearTint();
    }
    this.dirtyBadge.setVisible(shortActive);
    this.freezeBadge.setVisible(snap.permitFreezeTimer > 0);

    // Update balance scale target angle
    // Net CO2 = +100 -> -0.28 rad (heavy left); Net CO2 = 0 -> 0 rad (balanced!); Net CO2 < 0 -> +0.12 rad
    const clampedNet = Phaser.Math.Clamp(snap.netCO2, -25, 100);
    this.targetBeamAngle = -(clampedNet / 100) * 0.28;

    const totalCutAndRemoval = Math.max(0, snap.baselineEmissions - snap.netCO2 + snap.dirtyBackupCO2);
    this.scaleLeftText.setText(`${snap.totalEmissions} Mt\nEMISSIONS`);
    this.scaleRightText.setText(`${totalCutAndRemoval} Mt\nCUT / REMOVED`);

    if (snap.netCO2 <= 0 && !shortActive) {
      this.scaleStatusText.setText(
        snap.netCO2 === 0
          ? `NET ZERO! HOLD ${Math.max(0, 5 - snap.netZeroHoldSeconds).toFixed(1)}s`
          : `NET NEGATIVE (${snap.netCO2} Mt)!`,
      );
      this.scaleStatusText.setBackgroundColor('rgba(6, 95, 70, 0.92)');
      this.scaleStatusText.setColor('#a7f3d0');
    } else if (shortActive) {
      this.scaleStatusText.setText(`GRID SHORT-CIRCUIT! +${snap.netCO2} Mt`);
      this.scaleStatusText.setBackgroundColor('rgba(159, 18, 57, 0.92)');
      this.scaleStatusText.setColor('#ffe4e6');
    } else {
      this.scaleStatusText.setText(`NET CO2: +${snap.netCO2} Mt/yr`);
      this.scaleStatusText.setBackgroundColor('rgba(15, 28, 42, 0.88)');
      this.scaleStatusText.setColor('#fde68a');
    }
  }

  private onUnitBuilt(id: BuildableId, count: number): void {
    const slots = PAD_SLOTS[id];
    const slot = slots[(count - 1) % slots.length];
    const pos = this.toWorld(slot.nx, slot.ny);

    const list = this.padSprites[id];
    const spr = list[list.length - 1];
    if (spr) {
      const targetScale = spr.scaleX;
      spr.setScale(targetScale * 0.35);
      this.tweens.add({
        targets: spr,
        scaleX: targetScale,
        scaleY: targetScale,
        duration: 280,
        ease: 'Back.easeOut',
      });
    }

    const labelMap: Record<BuildableId, string> = {
      turbine: '+10 MW CLEAN',
      prevention: '-12 Mt CO2',
      scrubber: '-10 Mt CO2',
      weathering: '-4 Mt +6% TRUST',
      dac: '-5 Mt (10 MW!)',
    };
    this.spawnFloatingText(pos.x, pos.y - 24, labelMap[id], id === 'dac' ? '#2dd4bf' : '#86efac');
  }

  private onShortCircuitFlash(): void {
    this.cameras.main.shake(220, 0.005);
    const pos = this.toWorld(0.09, 0.45);
    this.spawnFloatingText(pos.x, pos.y, 'GRID OVERLOAD!', '#fda4af');
  }

  private spawnFloatingText(x: number, y: number, message: string, color: string): void {
    const t = this.add
      .text(x, y, message, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '15px',
        color,
        stroke: '#0f172a',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(30);

    this.tweens.add({
      targets: t,
      y: y - 42,
      alpha: 0,
      duration: 1100,
      ease: 'Cubic.easeOut',
      onComplete: () => t.destroy(),
    });
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.1);
    this.animTime += dt;

    // Advance simulation during live play
    if (this.sim) {
      this.sim.step(dt);
    }

    // Smoothly spring-damp the balance scale beam
    this.currentBeamAngle += (this.targetBeamAngle - this.currentBeamAngle) * Math.min(1, dt * 6);

    const snap = this.sim.getSnapshot();
    this.drawWorldFX(snap, dt);
    this.drawBalanceScale(snap);
  }

  private drawWorldFX(snap: SimStateSnapshot, dt: number): void {
    const g = this.fxGraphics;
    g.clear();

    const center = this.toWorld(0.5, 0.49);
    const s = this.bgRect.scale;

    // Draw subtle energy conduits from Clean Energy Turbine zone to center & active pads
    const turbineHub = this.toWorld(0.5, 0.16);
    const lineColor = snap.shortCircuitTimer > 0 ? 0xf43f5e : 0x2dd4bf;
    g.lineStyle(Math.max(2, 3 * s), lineColor, snap.shortCircuitTimer > 0 ? 0.65 : 0.35);
    g.beginPath();
    g.moveTo(turbineHub.x, turbineHub.y);
    g.lineTo(center.x, center.y);
    g.strokePath();

    // Animated energy pulse dot traveling down conduit
    const pulseT = (this.animTime * (snap.shortCircuitTimer > 0 ? 2.4 : 0.9)) % 1;
    const px = Phaser.Math.Linear(turbineHub.x, center.x, pulseT);
    const py = Phaser.Math.Linear(turbineHub.y, center.y, pulseT);
    g.fillStyle(snap.shortCircuitTimer > 0 ? 0xfda4af : 0x5eead4, 0.9);
    g.fillCircle(px, py, Math.max(3, 5 * s));

    // Spinning turquoise rotor overlays on each DAC fan array!
    const dacPowered = snap.shortCircuitTimer <= 0;
    const fanSpeed = dacPowered ? 7.5 : 0.6;
    for (const dacSpr of this.padSprites.dac) {
      const r = Math.max(7, 13 * s);
      const offsets = [
        { dx: -14 * s, dy: -6 * s },
        { dx: 14 * s, dy: -6 * s },
      ];
      for (const off of offsets) {
        const fx = dacSpr.x + off.dx;
        const fy = dacSpr.y + off.dy;
        g.lineStyle(2, dacPowered ? 0x5eead4 : 0x64748b, 0.85);
        for (let b = 0; b < 3; b++) {
          const ang = this.animTime * fanSpeed + (b * Math.PI * 2) / 3;
          g.beginPath();
          g.moveTo(fx, fy);
          g.lineTo(fx + Math.cos(ang) * r, fy + Math.sin(ang) * r);
          g.strokePath();
        }
      }
    }

    // Subtle spinning highlight ring on Clean Energy Turbines
    for (const turb of this.padSprites.turbine) {
      const rx = turb.x - 2 * s;
      const ry = turb.y - 26 * s;
      const r = Math.max(8, 14 * s);
      g.lineStyle(2, 0x38bdf8, 0.75);
      for (let b = 0; b < 3; b++) {
        const ang = this.animTime * 4.2 + (b * Math.PI * 2) / 3;
        g.beginPath();
        g.moveTo(rx, ry);
        g.lineTo(rx + Math.cos(ang) * r, ry + Math.sin(ang) * r);
        g.strokePath();
      }
    }

    // Emit ambient particles (CO2 air suction into DAC, clean steam on scrubbers, basalt sparkles, dirty smoke)
    this.particleEmitTimer += dt;
    if (this.particleEmitTimer >= 0.14 && this.particles.length < 48) {
      this.particleEmitTimer = 0;
      if (snap.shortCircuitTimer > 0) {
        const dp = this.toWorld(0.09, 0.44);
        this.particles.push({
          x: dp.x + (Math.random() - 0.5) * 18,
          y: dp.y,
          vx: (Math.random() - 0.5) * 14,
          vy: -26 - Math.random() * 14,
          life: 0,
          maxLife: 1.2,
          color: Math.random() > 0.3 ? 0x64748b : 0xf59e0b,
          radius: Math.max(4, 7 * s),
        });
      }
      if (this.padSprites.dac.length > 0 && dacPowered) {
        const target = this.padSprites.dac[Math.floor(Math.random() * this.padSprites.dac.length)];
        const angle = Math.random() * Math.PI * 2;
        const dist = 36 * s;
        this.particles.push({
          x: target.x + Math.cos(angle) * dist,
          y: target.y + Math.sin(angle) * dist,
          vx: -Math.cos(angle) * 32 * s,
          vy: -Math.sin(angle) * 32 * s,
          life: 0,
          maxLife: 0.9,
          color: 0x2dd4bf,
          radius: Math.max(2.5, 4 * s),
        });
      }
      if (this.padSprites.weathering.length > 0) {
        const w = this.padSprites.weathering[Math.floor(Math.random() * this.padSprites.weathering.length)];
        this.particles.push({
          x: w.x + (Math.random() - 0.5) * 34 * s,
          y: w.y + (Math.random() - 0.5) * 20 * s,
          vx: 0,
          vy: -14 * s,
          life: 0,
          maxLife: 1.0,
          color: 0x6ee7b7,
          radius: Math.max(2, 3.5 * s),
        });
      }
    }

    // Update & render particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const alpha = 1 - p.life / p.maxLife;
      g.fillStyle(p.color, alpha * 0.85);
      g.fillCircle(p.x, p.y, p.radius);
    }
  }

  private drawBalanceScale(snap: SimStateSnapshot): void {
    const g = this.scaleGraphics;
    g.clear();

    const center = this.toWorld(0.5, 0.50);
    const s = Math.max(0.52, Math.min(1.15, this.bgRect.scale));
    const beamHalf = 112 * s;
    const pivotY = center.y - 6 * s;

    // Shadow & central oval glow ring
    const isNetZero = snap.netCO2 <= 0 && snap.shortCircuitTimer <= 0;
    const ringColor = isNetZero ? 0x22c55e : snap.shortCircuitTimer > 0 ? 0xf43f5e : 0x14b8a6;
    g.lineStyle(3 * s, ringColor, 0.55);
    g.strokeEllipse(center.x, center.y + 18 * s, 260 * s, 96 * s);

    // Fulcrum pedestal base
    g.fillStyle(0x0f1c2a, 0.94);
    g.fillRoundedRect(center.x - 42 * s, pivotY + 34 * s, 84 * s, 18 * s, 7 * s);
    g.lineStyle(2, 0x2dd4bf, 0.8);
    g.strokeRoundedRect(center.x - 42 * s, pivotY + 34 * s, 84 * s, 18 * s, 7 * s);

    // Fulcrum triangle pillar
    g.fillStyle(0x1e3a52, 1);
    g.beginPath();
    g.moveTo(center.x, pivotY - 4 * s);
    g.lineTo(center.x - 24 * s, pivotY + 36 * s);
    g.lineTo(center.x + 24 * s, pivotY + 36 * s);
    g.closePath();
    g.fillPath();
    g.lineStyle(2, 0x5eead4, 0.9);
    g.strokePath();

    // Tilting balance beam endpoints
    const cos = Math.cos(this.currentBeamAngle);
    const sin = Math.sin(this.currentBeamAngle);
    const leftX = center.x - cos * beamHalf;
    const leftY = pivotY - sin * beamHalf;
    const rightX = center.x + cos * beamHalf;
    const rightY = pivotY + sin * beamHalf;

    // Beam bar
    g.lineStyle(7 * s, 0x0f1c2a, 0.95);
    g.beginPath();
    g.moveTo(leftX, leftY);
    g.lineTo(rightX, rightY);
    g.strokePath();

    g.lineStyle(4 * s, isNetZero ? 0x4ade80 : 0x2dd4bf, 1);
    g.beginPath();
    g.moveTo(leftX, leftY);
    g.lineTo(rightX, rightY);
    g.strokePath();

    // Pivot hub circle
    g.fillStyle(isNetZero ? 0x22c55e : 0x14b8a6, 1);
    g.fillCircle(center.x, pivotY, 10 * s);
    g.lineStyle(2, 0xffffff, 0.9);
    g.strokeCircle(center.x, pivotY, 10 * s);

    // Hanging chains & pans
    const panDrop = 34 * s;
    const panW = 74 * s;

    // Left Pan (Emissions - Amber/Coral)
    g.lineStyle(2, 0xfbbf24, 0.85);
    g.beginPath();
    g.moveTo(leftX, leftY);
    g.lineTo(leftX - panW * 0.35, leftY + panDrop);
    g.moveTo(leftX, leftY);
    g.lineTo(leftX + panW * 0.35, leftY + panDrop);
    g.strokePath();

    g.fillStyle(snap.shortCircuitTimer > 0 ? 0x9f1239 : 0x78350f, 0.92);
    g.fillRoundedRect(leftX - panW * 0.5, leftY + panDrop, panW, 14 * s, 6 * s);
    g.lineStyle(2, 0xfbbf24, 0.95);
    g.strokeRoundedRect(leftX - panW * 0.5, leftY + panDrop, panW, 14 * s, 6 * s);

    // Visual CO2 bubbles stacked on left pan proportional to emissions
    const emissionBalls = Math.min(6, Math.ceil(snap.totalEmissions / 20));
    for (let i = 0; i < emissionBalls; i++) {
      const bx = leftX + ((i % 3) - 1) * 16 * s;
      const by = leftY + panDrop - 7 * s - Math.floor(i / 3) * 12 * s;
      g.fillStyle(snap.shortCircuitTimer > 0 ? 0xf43f5e : 0xf59e0b, 0.9);
      g.fillCircle(bx, by, 6 * s);
    }

    // Right Pan (Reduction & Removal - Turquoise/Emerald)
    g.lineStyle(2, 0x2dd4bf, 0.85);
    g.beginPath();
    g.moveTo(rightX, rightY);
    g.lineTo(rightX - panW * 0.35, rightY + panDrop);
    g.moveTo(rightX, rightY);
    g.lineTo(rightX + panW * 0.35, rightY + panDrop);
    g.strokePath();

    g.fillStyle(0x064e3b, 0.92);
    g.fillRoundedRect(rightX - panW * 0.5, rightY + panDrop, panW, 14 * s, 6 * s);
    g.lineStyle(2, 0x2dd4bf, 0.95);
    g.strokeRoundedRect(rightX - panW * 0.5, rightY + panDrop, panW, 14 * s, 6 * s);

    const cutTotal = Math.max(0, snap.baselineEmissions - snap.netCO2 + snap.dirtyBackupCO2);
    const cleanBalls = Math.min(6, Math.ceil(cutTotal / 20));
    for (let i = 0; i < cleanBalls; i++) {
      const bx = rightX + ((i % 3) - 1) * 16 * s;
      const by = rightY + panDrop - 7 * s - Math.floor(i / 3) * 12 * s;
      g.fillStyle(0x2dd4bf, 0.92);
      g.fillCircle(bx, by, 6 * s);
    }

    // Position pan labels & status pill cleanly
    this.scaleLeftText.setPosition(leftX, leftY + panDrop + 30 * s);
    this.scaleRightText.setPosition(rightX, rightY + panDrop + 30 * s);
    this.scaleStatusText.setPosition(center.x, pivotY - 38 * s);
  }
}
