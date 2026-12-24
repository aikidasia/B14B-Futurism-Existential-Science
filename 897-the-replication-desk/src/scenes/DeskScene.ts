import Phaser from 'phaser';
import { deskEvents } from '../systems/events';
import type { PaperSubmission, PressureEventType, VerdictId } from '../types';

export class DeskScene extends Phaser.Scene {
  private bg!: Phaser.GameObjects.Image;
  private powerMeter!: Phaser.GameObjects.Image;
  private powerGlow!: Phaser.GameObjects.Arc;
  private powerNeedle!: Phaser.GameObjects.Graphics;
  private powerLabel!: Phaser.GameObjects.Text;

  private goldSeal!: Phaser.GameObjects.Image;
  private redStamp!: Phaser.GameObjects.Image;
  private scannerUnit!: Phaser.GameObjects.Image;
  private consultantBadge!: Phaser.GameObjects.Image;
  private scanBeam!: Phaser.GameObjects.Rectangle;
  private pressureVignette!: Phaser.GameObjects.Graphics;

  private dustMotes: Array<{
    dot: Phaser.GameObjects.Arc;
    vx: number;
    vy: number;
    baseAlpha: number;
    phase: number;
  }> = [];

  private currentPower = 50;
  private displayedPower = 50;
  private pressureMode: PressureEventType = 'none';
  private elapsed = 0;

  private meterOrigin = { x: 110, y: 260, radius: 52 };
  private goldHome = { x: 1160, y: 240 };
  private redHome = { x: 1160, y: 420 };
  private scannerHome = { x: 115, y: 120 };
  private consultantHome = { x: 115, y: 440 };

  constructor() {
    super({ key: 'DeskScene' });
  }

  public preload(): void {
    this.load.image('desk_surface', 'assets/backgrounds/desk_surface.png');
    this.load.image('gold_seal', 'assets/sprites/gold_seal.png');
    this.load.image('red_stamp', 'assets/sprites/red_stamp.png');
    this.load.image('scanner_unit', 'assets/sprites/scanner_unit.png');
    this.load.image('consultant_badge', 'assets/sprites/consultant_badge.png');
    this.load.image('power_meter', 'assets/sprites/power_meter.png');
  }

  public create(): void {
    this.currentPower = 50;
    this.displayedPower = 50;
    this.pressureMode = 'none';
    this.elapsed = 0;
    this.dustMotes = [];

    this.bg = this.add.image(0, 0, 'desk_surface').setOrigin(0.5, 0.5).setDepth(0);

    // Subtle warm lamp dust motes
    for (let i = 0; i < 20; i++) {
      const dot = this.add
        .circle(
          Phaser.Math.Between(40, Math.max(200, this.scale.width - 40)),
          Phaser.Math.Between(40, Math.max(200, this.scale.height - 40)),
          Phaser.Math.FloatBetween(1.4, 3.0),
          0xffe9b5,
          0.18,
        )
        .setDepth(1);
      this.dustMotes.push({
        dot,
        vx: Phaser.Math.FloatBetween(-6, 6),
        vy: Phaser.Math.FloatBetween(-4, 4),
        baseAlpha: Phaser.Math.FloatBetween(0.08, 0.24),
        phase: Phaser.Math.FloatBetween(0, Math.PI * 2),
      });
    }

    // Glowing Statistical Power Meter assembly
    this.powerGlow = this.add.circle(0, 0, 74, 0x38e2be, 0.22).setDepth(2);
    this.powerMeter = this.add.image(0, 0, 'power_meter').setOrigin(0.5, 0.5).setDepth(3);
    this.powerNeedle = this.add.graphics().setDepth(4);
    this.powerLabel = this.add
      .text(0, 0, 'POWER\n50%', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '13px',
        color: '#f8f2e4',
        align: 'center',
        stroke: '#101824',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(5);

    // Desk tools & stamps
    this.scannerUnit = this.add
      .image(0, 0, 'scanner_unit')
      .setOrigin(0.5, 0.5)
      .setDepth(3)
      .setAlpha(0.5);
    this.consultantBadge = this.add
      .image(0, 0, 'consultant_badge')
      .setOrigin(0.5, 0.5)
      .setDepth(3)
      .setAlpha(0.95);
    this.goldSeal = this.add.image(0, 0, 'gold_seal').setOrigin(0.5, 0.5).setDepth(6);
    this.redStamp = this.add.image(0, 0, 'red_stamp').setOrigin(0.5, 0.5).setDepth(6);

    // Scanner laser beam
    this.scanBeam = this.add
      .rectangle(0, 0, 560, 8, 0x38e2be, 0)
      .setOrigin(0.5, 0.5)
      .setDepth(8);

    // Pressure event vignette border
    this.pressureVignette = this.add.graphics().setDepth(9);

    this.layout(this.scale.width, this.scale.height);

    // Event bindings
    const onResize = (gameSize: Phaser.Structs.Size) => {
      this.layout(gameSize.width, gameSize.height);
    };
    const onPaperLoaded = (paper: PaperSubmission, scannerLevel: number) => {
      this.currentPower = paper.statisticalPower;
      if (scannerLevel > 0) {
        this.scannerUnit.setAlpha(1);
        this.triggerScannerSweep();
      }
    };
    const onPowerUpdate = (power: number) => {
      this.currentPower = power;
    };
    const onVerdictStamped = (payload: { verdict: VerdictId; correct: boolean }) => {
      this.animateVerdictStamp(payload.verdict, payload.correct);
    };
    const onPressureChanged = (ev: PressureEventType) => {
      this.pressureMode = ev;
      if (ev === 'none') {
        this.pressureVignette.clear();
      }
    };
    const onScannerPulse = () => {
      this.scannerUnit.setAlpha(1);
      this.triggerScannerSweep();
    };
    const onConsultantUsed = () => {
      this.consultantBadge.setAlpha(1);
      this.tweens.add({
        targets: this.consultantBadge,
        scaleX: this.consultantBadge.scaleX * 1.24,
        scaleY: this.consultantBadge.scaleY * 1.24,
        duration: 180,
        yoyo: true,
        ease: 'Back.easeOut',
      });
      this.spawnBurst(this.consultantBadge.x, this.consultantBadge.y, 0x6ec6ff, 12);
    };

    this.scale.on('resize', onResize);
    deskEvents.on('paper:loaded', onPaperLoaded);
    deskEvents.on('power:update', onPowerUpdate);
    deskEvents.on('verdict:stamped', onVerdictStamped);
    deskEvents.on('pressure:changed', onPressureChanged);
    deskEvents.on('scanner:pulse', onScannerPulse);
    deskEvents.on('consultant:used', onConsultantUsed);

    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
      deskEvents.off('paper:loaded', onPaperLoaded);
      deskEvents.off('power:update', onPowerUpdate);
      deskEvents.off('verdict:stamped', onVerdictStamped);
      deskEvents.off('pressure:changed', onPressureChanged);
      deskEvents.off('scanner:pulse', onScannerPulse);
      deskEvents.off('consultant:used', onConsultantUsed);
    });
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.1);
    this.elapsed += dt;

    // Smoothly interpolate statistical power needle
    this.displayedPower += (this.currentPower - this.displayedPower) * Math.min(1, dt * 6);
    this.drawPowerMeterOverlay();

    // Gentle dust motes drift
    const w = this.scale.width;
    const h = this.scale.height;
    for (const m of this.dustMotes) {
      m.dot.x += m.vx * dt;
      m.dot.y += m.vy * dt;
      if (m.dot.x < 0) m.dot.x = w;
      if (m.dot.x > w) m.dot.x = 0;
      if (m.dot.y < 0) m.dot.y = h;
      if (m.dot.y > h) m.dot.y = 0;
      m.dot.alpha = m.baseAlpha + Math.sin(this.elapsed * 1.8 + m.phase) * 0.06;
    }

    // Dynamic pressure vignette pulse
    if (this.pressureMode !== 'none') {
      const pulse = 0.2 + Math.sin(this.elapsed * 5.2) * 0.12;
      const color = this.pressureMode === 'viral_hype' ? 0xe8483c : 0xe59624;
      this.pressureVignette.clear();
      this.pressureVignette.lineStyle(12, color, pulse);
      this.pressureVignette.strokeRect(6, 6, Math.max(10, w - 12), Math.max(10, h - 12));
    }
  }

  private layout(w: number, h: number): void {
    if (!this.bg) return;

    // Cover background seamlessly
    const scaleX = w / this.bg.width;
    const scaleY = h / this.bg.height;
    const cover = Math.max(scaleX, scaleY);
    this.bg.setPosition(w / 2, h / 2).setScale(cover);

    const wideDesk = w >= 940 && h >= 520;
    const propScale = wideDesk ? Math.min(0.56, w / 2250) : Math.min(0.36, w / 1600);

    if (wideDesk) {
      this.meterOrigin = { x: Math.max(92, w * 0.1), y: h * 0.44, radius: 74 * (propScale / 0.5) };
      this.scannerHome = { x: Math.max(96, w * 0.1), y: h * 0.21 };
      this.consultantHome = { x: Math.max(96, w * 0.1), y: h * 0.72 };
      this.goldHome = { x: Math.min(w - 94, w * 0.9), y: h * 0.36 };
      this.redHome = { x: Math.min(w - 94, w * 0.9), y: h * 0.64 };
      this.powerMeter.setVisible(true);
      this.powerGlow.setVisible(true);
      this.powerNeedle.setVisible(true);
      this.powerLabel.setVisible(true);
      this.scannerUnit.setVisible(true);
      this.consultantBadge.setVisible(true);
      this.goldSeal.setVisible(true);
      this.redStamp.setVisible(true);
    } else {
      // Compact/mobile layout: keep props subtle in corners so manuscript card stays clear
      this.meterOrigin = { x: 56, y: h - 120, radius: 34 };
      this.scannerHome = { x: w * 0.25, y: 84 };
      this.consultantHome = { x: w * 0.75, y: 84 };
      this.goldHome = { x: w - 52, y: h - 120 };
      this.redHome = { x: w - 52, y: h - 190 };
      const showCompactProps = w >= 520;
      this.powerMeter.setVisible(showCompactProps);
      this.powerGlow.setVisible(showCompactProps);
      this.powerNeedle.setVisible(showCompactProps);
      this.powerLabel.setVisible(showCompactProps);
      this.scannerUnit.setVisible(false);
      this.consultantBadge.setVisible(false);
      this.goldSeal.setVisible(showCompactProps);
      this.redStamp.setVisible(showCompactProps);
    }

    this.powerMeter.setPosition(this.meterOrigin.x, this.meterOrigin.y).setScale(propScale);
    this.powerGlow.setPosition(this.meterOrigin.x, this.meterOrigin.y).setScale(propScale / 0.52);
    this.powerLabel.setPosition(this.meterOrigin.x, this.meterOrigin.y + 84 * propScale * 1.7);

    this.scannerUnit.setPosition(this.scannerHome.x, this.scannerHome.y).setScale(propScale * 0.95);
    this.consultantBadge.setPosition(this.consultantHome.x, this.consultantHome.y).setScale(propScale * 0.85);
    this.goldSeal.setPosition(this.goldHome.x, this.goldHome.y).setScale(propScale * 0.92);
    this.redStamp.setPosition(this.redHome.x, this.redHome.y).setScale(propScale * 0.92);
    this.scanBeam.setPosition(w / 2, h * 0.25).setDisplaySize(Math.min(640, w * 0.78), 10);

    this.drawPowerMeterOverlay();
  }

  private drawPowerMeterOverlay(): void {
    if (!this.powerNeedle || !this.powerMeter.visible) return;

    const p = Phaser.Math.Clamp(this.displayedPower, 0, 100);
    const color = p >= 80 ? 0x38e2be : p >= 50 ? 0xf4c85b : 0xe8483c;
    const pulse = 0.16 + Math.sin(this.elapsed * 3.4) * 0.08;
    this.powerGlow.setFillStyle(color, pulse);

    // Semicircle needle from PI (left, 0%) to 0 (right, 100%)
    const angle = Math.PI - (p / 100) * Math.PI;
    const cx = this.meterOrigin.x;
    const cy = this.meterOrigin.y + 8 * (this.powerMeter.scaleX / 0.5);
    const len = 64 * this.powerMeter.scaleX;

    this.powerNeedle.clear();
    this.powerNeedle.lineStyle(4, 0x162436, 0.95);
    this.powerNeedle.beginPath();
    this.powerNeedle.moveTo(cx, cy);
    this.powerNeedle.lineTo(cx + Math.cos(angle) * len, cy - Math.sin(angle) * len);
    this.powerNeedle.strokePath();

    this.powerNeedle.fillStyle(0xd9a438, 1);
    this.powerNeedle.fillCircle(cx, cy, 6 * (this.powerMeter.scaleX / 0.5));

    this.powerLabel.setText(`POWER ${Math.round(p)}%`);
    this.powerLabel.setColor(p >= 80 ? '#5cf2d2' : p >= 50 ? '#ffd77a' : '#ff8c85');
  }

  private triggerScannerSweep(): void {
    const h = this.scale.height;
    this.scanBeam.setY(h * 0.22).setAlpha(0.75);
    this.tweens.killTweensOf(this.scanBeam);
    this.tweens.add({
      targets: this.scanBeam,
      y: h * 0.76,
      alpha: 0,
      duration: 620,
      ease: 'Sine.easeInOut',
    });
  }

  private animateVerdictStamp(verdict: VerdictId, correct: boolean): void {
    const cx = this.scale.width / 2;
    const cy = this.scale.height / 2;
    const isGold = verdict === 'gold_seal';
    const isReject = verdict.startsWith('reject');
    const sprite = isGold ? this.goldSeal : this.redStamp;
    const home = isGold ? this.goldHome : this.redHome;

    const burstColor = !correct ? 0xff5a52 : isGold ? 0xf4c85b : isReject ? 0xe04642 : 0x5ab7e6;
    this.spawnBurst(cx, cy, burstColor, correct ? 18 : 10);

    if (sprite.visible) {
      this.tweens.killTweensOf(sprite);
      const baseScale = sprite.scaleX;
      this.tweens.add({
        targets: sprite,
        x: cx,
        y: cy,
        scaleX: baseScale * 1.15,
        scaleY: baseScale * 1.15,
        duration: 160,
        ease: 'Cubic.easeOut',
        onComplete: () => {
          this.cameras.main.shake(120, correct ? 0.004 : 0.007);
          this.tweens.add({
            targets: sprite,
            x: home.x,
            y: home.y,
            scaleX: baseScale,
            scaleY: baseScale,
            duration: 280,
            delay: 110,
            ease: 'Back.easeOut',
          });
        },
      });
    }
  }

  private spawnBurst(x: number, y: number, color: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Phaser.Math.FloatBetween(-0.2, 0.2);
      const dist = Phaser.Math.FloatBetween(38, 120);
      const p = this.add.circle(x, y, Phaser.Math.FloatBetween(3, 6), color, 0.95).setDepth(10);
      this.tweens.add({
        targets: p,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist,
        alpha: 0,
        scale: 0.2,
        duration: Phaser.Math.Between(360, 620),
        ease: 'Cubic.easeOut',
        onComplete: () => p.destroy(),
      });
    }
  }
}
