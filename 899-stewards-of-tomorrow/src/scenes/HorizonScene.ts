import Phaser from 'phaser';
import type { PillarId, SimState } from '../types';

interface LandmarkSlot {
  key: string;
  pillarId: PillarId;
  label: string;
  relX: number; // 0..1 across horizon
  relY: number; // 0..1 down screen
  baseScale: number;
  sprite?: Phaser.GameObjects.Image;
  glow?: Phaser.GameObjects.Arc;
  bobPhase: number;
}

interface LightMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  color: number;
}

export class HorizonScene extends Phaser.Scene {
  private bg?: Phaser.GameObjects.Image;
  private arcGraphics?: Phaser.GameObjects.Graphics;
  private moteGraphics?: Phaser.GameObjects.Graphics;
  private hazeOverlay?: Phaser.GameObjects.Rectangle;
  private pulseCircle?: Phaser.GameObjects.Arc;

  private landmarks: LandmarkSlot[] = [
    {
      key: 'clean_energy',
      pillarId: 'cleanEnergy',
      label: 'Clean Energy Grid',
      relX: 0.31,
      relY: 0.68,
      baseScale: 0.44,
      bobPhase: 0.2,
    },
    {
      key: 'bio_dome',
      pillarId: 'bioDomes',
      label: 'Bio-Dome Agriculture',
      relX: 0.405,
      relY: 0.71,
      baseScale: 0.46,
      bobPhase: 1.4,
    },
    {
      key: 'community_hub',
      pillarId: 'poverty',
      label: 'Community & Healthcare Hub',
      relX: 0.5,
      relY: 0.73,
      baseScale: 0.48,
      bobPhase: 2.3,
    },
    {
      key: 'research_lab',
      pillarId: 'pandemicReadiness',
      label: 'Pandemic Bio-Research Lab',
      relX: 0.595,
      relY: 0.7,
      baseScale: 0.45,
      bobPhase: 3.1,
    },
    {
      key: 'planetary_defense',
      pillarId: 'planetaryDefense',
      label: 'Planetary Defense Array',
      relX: 0.69,
      relY: 0.67,
      baseScale: 0.44,
      bobPhase: 4.5,
    },
  ];

  private motes: LightMote[] = [];
  private simSnapshot: SimState | null = null;
  private elapsed = 0;
  private pulseProgress = 1;
  private onLandmarkClick?: (pillarId: PillarId) => void;
  private onReady?: () => void;

  constructor() {
    super({ key: 'HorizonScene' });
  }

  setCallbacks(callbacks: {
    onLandmarkClick?: (pillarId: PillarId) => void;
    onReady?: () => void;
  }): void {
    this.onLandmarkClick = callbacks.onLandmarkClick;
    this.onReady = callbacks.onReady;
  }

  preload(): void {
    this.load.image('sunrise_horizon', 'assets/backgrounds/sunrise_horizon.png');
    this.load.image('clean_energy', 'assets/sprites/clean_energy.png');
    this.load.image('bio_dome', 'assets/sprites/bio_dome.png');
    this.load.image('community_hub', 'assets/sprites/community_hub.png');
    this.load.image('research_lab', 'assets/sprites/research_lab.png');
    this.load.image('planetary_defense', 'assets/sprites/planetary_defense.png');
  }

  create(): void {
    this.elapsed = 0;
    this.pulseProgress = 1;

    this.bg = this.add.image(0, 0, 'sunrise_horizon').setOrigin(0.5, 0.5).setDepth(0);
    this.arcGraphics = this.add.graphics().setDepth(2);
    this.moteGraphics = this.add.graphics().setDepth(4);
    this.hazeOverlay = this.add
      .rectangle(0, 0, 100, 100, 0xff6b4a, 0)
      .setOrigin(0, 0)
      .setDepth(5);

    this.pulseCircle = this.add
      .arc(0, 0, 40, 0, 360, false, 0xf6c453, 0)
      .setStrokeStyle(4, 0xfde6a8, 0)
      .setDepth(3);

    // Create landmark sprites
    for (const slot of this.landmarks) {
      slot.glow = this.add
        .arc(0, 0, 38, 0, 360, false, 0xf6c453, 0.16)
        .setDepth(5);
      slot.sprite = this.add
        .image(0, 0, slot.key)
        .setOrigin(0.5, 0.85)
        .setDepth(6)
        .setInteractive({ useHandCursor: true });

      slot.sprite.on('pointerdown', () => {
        this.onLandmarkClick?.(slot.pillarId);
      });
    }

    // Seed floating sunrise light motes
    this.motes = [];
    for (let i = 0; i < 36; i++) {
      this.motes.push({
        x: Math.random(),
        y: Math.random() * 0.85,
        vx: (Math.random() - 0.5) * 0.012,
        vy: -0.008 - Math.random() * 0.014,
        radius: 1.5 + Math.random() * 2.8,
        alpha: 0.2 + Math.random() * 0.55,
        color: i % 3 === 0 ? 0xfde6a8 : i % 3 === 1 ? 0x2dd4bf : 0xff9f87,
      });
    }

    this.layout(this.scale.width, this.scale.height);
    this.scale.on('resize', this.handleResize, this);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.handleResize, this);
    });

    if (this.simSnapshot) {
      this.syncState(this.simSnapshot);
    }
    this.onReady?.();
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    this.layout(gameSize.width, gameSize.height);
  }

  private layout(w: number, h: number): void {
    if (!this.bg || !this.hazeOverlay) return;

    // Cover-scale the 2048x1024 sunrise horizon cleanly
    const scaleX = w / 2048;
    const scaleY = h / 1024;
    const cover = Math.max(scaleX, scaleY);
    this.bg.setPosition(w * 0.5, h * 0.5).setScale(cover);
    this.hazeOverlay.setPosition(0, 0).setSize(w, h);

    const minDim = Math.min(w, h);
    const isNarrow = w < 720;
    const responsiveFactor = Math.max(0.42, Math.min(1.05, minDim / 720));

    for (let i = 0; i < this.landmarks.length; i++) {
      const slot = this.landmarks[i];
      // On narrow portrait screens, spread landmarks nicely across the upper-mid horizon
      const rx = isNarrow ? 0.14 + i * 0.18 : slot.relX;
      const ry = isNarrow ? 0.52 + (i % 2) * 0.06 : slot.relY;
      const sx = w * rx;
      const sy = h * ry;

      const investLevel = this.getSlotInvestment(slot);
      const growthScale = 0.72 + Math.min(0.48, investLevel * 0.032);
      const finalScale = slot.baseScale * responsiveFactor * growthScale;

      slot.sprite?.setPosition(sx, sy).setScale(finalScale);
      slot.glow?.setPosition(sx, sy - 14 * responsiveFactor).setScale(finalScale * 1.45);
    }
  }

  private getSlotInvestment(slot: LandmarkSlot): number {
    if (!this.simSnapshot) return 2;
    if (slot.pillarId === 'poverty') {
      return (
        this.simSnapshot.cumulativeInvest.poverty +
        this.simSnapshot.cumulativeInvest.healthcare +
        this.simSnapshot.allocations.poverty +
        this.simSnapshot.allocations.healthcare
      ) * 0.5;
    }
    return (
      this.simSnapshot.cumulativeInvest[slot.pillarId] +
      this.simSnapshot.allocations[slot.pillarId]
    );
  }

  syncState(state: SimState): void {
    this.simSnapshot = state;
    if (!this.sys || !this.scene?.isActive()) return;
    this.layout(this.scale.width, this.scale.height);

    // Update landmark brightness based on active funding
    for (const slot of this.landmarks) {
      if (!slot.sprite || !slot.glow) continue;
      const activeAlloc =
        slot.pillarId === 'poverty'
          ? state.allocations.poverty + state.allocations.healthcare
          : state.allocations[slot.pillarId];
      const alpha = activeAlloc > 0 ? 1 : 0.72;
      slot.sprite.setAlpha(alpha);
      slot.glow.setFillStyle(activeAlloc > 0 ? 0xf6c453 : 0x7dd3fc, activeAlloc > 0 ? 0.24 : 0.08);
    }

    // Environmental haze reflects slow-moving threats or active Mega Drought
    if (this.hazeOverlay) {
      const avgThreat =
        (state.threats.soilDepletion +
          state.threats.antibioticResistance +
          state.threats.climateTipping) /
        3;
      const droughtBoost = state.activeCrisisId === 'mega_drought' ? 0.16 : 0;
      const hazeAlpha = Math.max(0, ((avgThreat - 38) / 100) * 0.32) + droughtBoost;
      const hazeColor =
        state.activeCrisisId === 'mega_drought' || state.threats.soilDepletion > 55
          ? 0xd97706
          : 0xe11d48;
      this.hazeOverlay.setFillStyle(hazeColor, Math.min(0.32, hazeAlpha));
    }
  }

  triggerDecadeSweep(): void {
    this.pulseProgress = 0;
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta, 50) / 1000;
    this.elapsed += dt;

    const w = this.scale.width;
    const h = this.scale.height;

    this.drawCenturyBands(w, h);
    this.updateMotes(w, h, dt);
    this.updatePulse(w, h, dt);

    // Gentle living float on landmark glows
    for (const slot of this.landmarks) {
      if (slot.glow) {
        const pulse = 1 + Math.sin(this.elapsed * 2.1 + slot.bobPhase) * 0.08;
        slot.glow.setAlpha(0.14 + Math.sin(this.elapsed * 2.1 + slot.bobPhase) * 0.06);
        slot.glow.setScale(slot.glow.scaleX * 0.96 + pulse * 0.04);
      }
    }
  }

  private drawCenturyBands(w: number, h: number): void {
    if (!this.arcGraphics) return;
    const g = this.arcGraphics;
    g.clear();

    const cx = w * 0.5;
    const cy = h * 0.68;
    const baseRadius = Math.min(w, h) * 0.26;
    const progress = this.simSnapshot ? this.simSnapshot.year / 500 : 0.15;

    const bandColors = [0x3b4cc0, 0x2dd4bf, 0xf6c453, 0xff8c42, 0xff6b4a];
    for (let i = 0; i < 5; i++) {
      const r = baseRadius + i * (Math.min(w, h) * 0.085);
      const eraStart = i * 0.2;
      const eraFill = Math.max(0, Math.min(1, (progress - eraStart) / 0.2));

      // Subtle background arc
      g.lineStyle(3, bandColors[i], 0.14);
      g.beginPath();
      g.arc(cx, cy, r, Math.PI, Math.PI * 2, false);
      g.strokePath();

      // Lit progress arc for completed/active century
      if (eraFill > 0) {
        const glowAlpha = 0.38 + Math.sin(this.elapsed * 1.8 + i) * 0.1;
        g.lineStyle(5, bandColors[i], glowAlpha);
        g.beginPath();
        g.arc(cx, cy, r, Math.PI, Math.PI + Math.PI * eraFill, false);
        g.strokePath();
      }
    }
  }

  private updateMotes(w: number, h: number, dt: number): void {
    if (!this.moteGraphics) return;
    const g = this.moteGraphics;
    g.clear();

    for (const m of this.motes) {
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      if (m.y < -0.02) {
        m.y = 0.85;
        m.x = Math.random();
      }
      if (m.x < 0) m.x = 1;
      if (m.x > 1) m.x = 0;

      const twinkle = m.alpha * (0.65 + 0.35 * Math.sin(this.elapsed * 2.4 + m.x * 18));
      g.fillStyle(m.color, twinkle);
      g.fillCircle(m.x * w, m.y * h, m.radius);
    }
  }

  private updatePulse(w: number, h: number, dt: number): void {
    if (!this.pulseCircle) return;
    if (this.pulseProgress < 1) {
      this.pulseProgress = Math.min(1, this.pulseProgress + dt * 1.35);
      const maxR = Math.hypot(w, h) * 0.6;
      const r = 30 + this.pulseProgress * maxR;
      const alpha = (1 - this.pulseProgress) * 0.65;
      this.pulseCircle
        .setPosition(w * 0.5, h * 0.66)
        .setRadius(r)
        .setStrokeStyle(5, 0xfde6a8, alpha);
    } else {
      this.pulseCircle.setStrokeStyle(0, 0xfde6a8, 0);
    }
  }
}
