import Phaser from 'phaser';
import type { Simulation } from '../simulation';
import type { SimulationSnapshot } from '../types';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  life: number;
  maxLife: number;
  kind: 'bubble' | 'steam' | 'spill';
}

interface LayoutMetrics {
  w: number;
  h: number;
  cx: number;
  cy: number;
  tubW: number;
  tubH: number;
  tubX: number;
  tubY: number;
  fulcrumY: number;
  gaugeRadius: number;
  leftGaugeX: number;
  rightGaugeX: number;
  gaugeY: number;
  compact: boolean;
}

export class BathtubScene extends Phaser.Scene {
  private sim!: Simulation;
  private snapshot!: SimulationSnapshot;

  private bgImage!: Phaser.GameObjects.Image;
  private fulcrumSprite!: Phaser.GameObjects.Image;
  private coalSprite!: Phaser.GameObjects.Image;
  private industrySprite!: Phaser.GameObjects.Image;
  private transportSprite!: Phaser.GameObjects.Image;
  private forestSprite!: Phaser.GameObjects.Image;
  private dacSprite!: Phaser.GameObjects.Image;

  private pipeGfx!: Phaser.GameObjects.Graphics;
  private tubBackGfx!: Phaser.GameObjects.Graphics;
  private waterGfx!: Phaser.GameObjects.Graphics;
  private tubFrontGfx!: Phaser.GameObjects.Graphics;
  private gaugeGfx!: Phaser.GameObjects.Graphics;

  private rimTexts: Phaser.GameObjects.Text[] = [];
  private labelFaucet!: Phaser.GameObjects.Text;
  private labelDrain!: Phaser.GameObjects.Text;
  private labelNetZero!: Phaser.GameObjects.Text;
  private labelLeftGaugeTitle!: Phaser.GameObjects.Text;
  private labelLeftGaugeVal!: Phaser.GameObjects.Text;
  private labelRightGaugeTitle!: Phaser.GameObjects.Text;
  private labelRightGaugeVal!: Phaser.GameObjects.Text;
  private labelOceanDrain!: Phaser.GameObjects.Text;
  private labelFulcrumStatus!: Phaser.GameObjects.Text;

  private layout!: LayoutMetrics;
  private animTime = 0;
  private beamAngle = 0;
  private netNeedleAngle = 0;
  private netNeedleVel = 0;
  private warmNeedleAngle = 0;
  private warmNeedleVel = 0;
  private particles: Particle[] = [];

  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;
  private simUpdateHandler?: (snap: SimulationSnapshot) => void;

  constructor() {
    super({ key: 'BathtubScene' });
  }

  init(data: { sim: Simulation }): void {
    this.sim = data.sim;
    this.snapshot = this.sim.getSnapshot();
    this.animTime = 0;
    this.beamAngle = 0;
    this.netNeedleAngle = 0;
    this.netNeedleVel = 0;
    this.warmNeedleAngle = 0;
    this.warmNeedleVel = 0;
    this.particles = [];
    this.rimTexts = [];
  }

  preload(): void {
    this.load.image('lab_backdrop', 'assets/backgrounds/lab_backdrop.png');
    this.load.image('fulcrum_base', 'assets/sprites/fulcrum_base.png');
    this.load.image('coal_icon', 'assets/sprites/coal_icon.png');
    this.load.image('industry_icon', 'assets/sprites/industry_icon.png');
    this.load.image('transport_icon', 'assets/sprites/transport_icon.png');
    this.load.image('forest_icon', 'assets/sprites/forest_icon.png');
    this.load.image('dac_icon', 'assets/sprites/dac_icon.png');
  }

  create(): void {
    // Backdrop
    this.bgImage = this.add.image(0, 0, 'lab_backdrop').setOrigin(0.5, 0.5).setDepth(0);

    // Graphics layers in clean back-to-front order
    this.pipeGfx = this.add.graphics().setDepth(2);
    this.tubBackGfx = this.add.graphics().setDepth(4);
    this.waterGfx = this.add.graphics().setDepth(5);
    this.tubFrontGfx = this.add.graphics().setDepth(7);
    this.gaugeGfx = this.add.graphics().setDepth(9);

    // Fulcrum pedestal sprite
    this.fulcrumSprite = this.add.image(0, 0, 'fulcrum_base').setOrigin(0.5, 0.08).setDepth(3);

    // Pipe sector/sink icons
    this.coalSprite = this.add.image(0, 0, 'coal_icon').setDepth(6);
    this.industrySprite = this.add.image(0, 0, 'industry_icon').setDepth(6);
    this.transportSprite = this.add.image(0, 0, 'transport_icon').setDepth(6);
    this.forestSprite = this.add.image(0, 0, 'forest_icon').setDepth(6);
    this.dacSprite = this.add.image(0, 0, 'dac_icon').setDepth(6);

    const fontUi = '"Chakra Petch", sans-serif';
    const fontMono = '"Space Mono", monospace';

    // Temperature rim labels
    const rimSpecs = [
      { temp: '2.5°C OVERFLOW', color: '#ff6b6b' },
      { temp: '2.0°C DANGER', color: '#ff9a52' },
      { temp: '1.5°C PARIS RIM', color: '#ffd166' },
      { temp: '1.0°C SAFE BASE', color: '#7ee8fa' },
    ];
    for (const r of rimSpecs) {
      const txt = this.add
        .text(0, 0, r.temp, {
          fontFamily: fontMono,
          fontSize: '12px',
          color: r.color,
          stroke: '#06131f',
          strokeThickness: 3,
        })
        .setOrigin(1, 0.5)
        .setDepth(8);
      this.rimTexts.push(txt);
    }

    this.labelFaucet = this.add
      .text(0, 0, 'FAUCET INFLOW\n+38.0 Gt/yr', {
        fontFamily: fontUi,
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#ffbe6b',
        align: 'center',
        stroke: '#06131f',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 1)
      .setDepth(8);

    this.labelDrain = this.add
      .text(0, 0, 'CARBON DRAIN\n-18.0 Gt/yr', {
        fontFamily: fontUi,
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#69f0ba',
        align: 'center',
        stroke: '#06131f',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0)
      .setDepth(8);

    this.labelOceanDrain = this.add
      .text(0, 0, 'Oceans: 14 Gt/yr', {
        fontFamily: fontMono,
        fontSize: '11px',
        color: '#8de4ff',
        stroke: '#06131f',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(8);

    this.labelNetZero = this.add
      .text(0, 0, 'NET ZERO • LEVEL STABLE', {
        fontFamily: fontUi,
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#69ffbf',
        backgroundColor: 'rgba(6, 36, 28, 0.85)',
        padding: { left: 10, right: 10, top: 4, bottom: 4 },
      })
      .setOrigin(0.5, 0.5)
      .setDepth(10)
      .setVisible(false);

    this.labelFulcrumStatus = this.add
      .text(0, 0, 'FILLING (+20.0 Gt/yr)', {
        fontFamily: fontMono,
        fontSize: '12px',
        color: '#ffbe6b',
        stroke: '#06131f',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(8);

    // Gauge labels
    this.labelLeftGaugeTitle = this.add
      .text(0, 0, 'NET FLOW', {
        fontFamily: fontUi,
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#b8dcf0',
        stroke: '#06131f',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(10);

    this.labelLeftGaugeVal = this.add
      .text(0, 0, '+20.0 Gt/yr', {
        fontFamily: fontMono,
        fontSize: '13px',
        color: '#ffbe6b',
        stroke: '#06131f',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(10);

    this.labelRightGaugeTitle = this.add
      .text(0, 0, 'WARMING', {
        fontFamily: fontUi,
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#b8dcf0',
        stroke: '#06131f',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(10);

    this.labelRightGaugeVal = this.add
      .text(0, 0, '1.15°C', {
        fontFamily: fontMono,
        fontSize: '14px',
        color: '#38d9f5',
        stroke: '#06131f',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(10);

    // Subscribe to simulation updates
    this.simUpdateHandler = (snap: SimulationSnapshot) => {
      this.snapshot = snap;
    };
    this.sim.on('update', this.simUpdateHandler);

    // Initial layout + resize subscription
    this.layoutScene(this.scale.width, this.scale.height);
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.layoutScene(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);

    this.events.once('shutdown', () => {
      if (this.resizeHandler) this.scale.off('resize', this.resizeHandler);
      if (this.simUpdateHandler) this.sim.off('update', this.simUpdateHandler);
    });
  }

  private layoutScene(w: number, h: number): void {
    const compact = h < 460 || w < 860;
    const topSafe = compact ? 52 : 76;
    const bottomSafe = compact ? 104 : 154;
    const availH = Math.max(160, h - topSafe - bottomSafe);

    // Cover-scale backdrop
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bgImage.setPosition(w / 2, h / 2).setScale(bgScale);

    const cx = w / 2;
    const tubW = Math.min(w * (compact ? 0.36 : 0.34), compact ? 310 : 410);
    const tubH = Math.min(availH * (compact ? 0.64 : 0.60), compact ? 165 : 275);
    const cy = topSafe + availH * 0.48;
    const tubX = cx - tubW / 2;
    const tubY = cy - tubH / 2;
    const fulcrumY = tubY + tubH + (compact ? 10 : 16);

    const gaugeRadius = compact ? Math.min(44, availH * 0.21) : Math.min(62, w * 0.056, availH * 0.22);
    const sideOffset = tubW / 2 + gaugeRadius + (compact ? 36 : Math.min(115, w * 0.085));
    const leftGaugeX = Math.max(gaugeRadius + 16, cx - sideOffset);
    const rightGaugeX = Math.min(w - gaugeRadius - 16, cx + sideOffset);
    const gaugeY = tubY + tubH * 0.32;

    this.layout = {
      w,
      h,
      cx,
      cy,
      tubW,
      tubH,
      tubX,
      tubY,
      fulcrumY,
      gaugeRadius,
      leftGaugeX,
      rightGaugeX,
      gaugeY,
      compact,
    };

    // Position fulcrum pedestal
    const fulcH = Math.max(36, Math.min(compact ? 48 : 82, h - bottomSafe - fulcrumY + 6));
    const fulcScale = fulcH / 256;
    this.fulcrumSprite.setPosition(cx, fulcrumY).setScale(fulcScale);

    // Position inflow icons near top-left pipe manifold
    const iconSize = compact ? 24 : 38;
    const iconScale = iconSize / 256;
    const pipeLeftX = tubX - (compact ? 34 : 58);
    this.coalSprite.setPosition(pipeLeftX - iconSize * 1.15, tubY - (compact ? 10 : 18)).setScale(iconScale);
    this.industrySprite.setPosition(pipeLeftX - iconSize * 0.05, tubY - (compact ? 10 : 18)).setScale(iconScale);
    this.transportSprite.setPosition(pipeLeftX + iconSize * 1.05, tubY - (compact ? 10 : 18)).setScale(iconScale);

    // Position outflow icons near bottom-right drain with clear margin from balance beam
    const drainRightX = tubX + tubW + (compact ? 48 : 74);
    const drainY = tubY + tubH - (compact ? 10 : 16);
    this.forestSprite.setPosition(drainRightX + iconSize * 0.15, drainY + (compact ? 10 : 16)).setScale(iconScale);
    this.dacSprite.setPosition(drainRightX + iconSize * 1.35, drainY + (compact ? 10 : 16)).setScale(iconScale);

    // Position labels
    const fontSmall = compact ? '10px' : '12px';
    const fontMed = compact ? '11px' : '13px';

    this.labelFaucet.setFontSize(fontMed).setPosition(pipeLeftX, tubY - (compact ? 28 : 44));
    this.labelDrain.setFontSize(fontMed).setPosition(drainRightX + iconSize * 0.75, drainY + (compact ? 26 : 42));
    this.labelOceanDrain.setFontSize(fontSmall).setPosition(drainRightX + iconSize * 0.75, drainY - (compact ? 14 : 20));
    this.labelFulcrumStatus.setFontSize(fontSmall).setPosition(cx, fulcrumY + fulcH * 0.72);
    this.labelNetZero.setFontSize(compact ? '12px' : '15px');

    this.labelLeftGaugeTitle.setFontSize(fontSmall).setPosition(leftGaugeX, gaugeY + gaugeRadius * 0.56);
    this.labelLeftGaugeVal.setFontSize(fontMed).setPosition(leftGaugeX, gaugeY + gaugeRadius + (compact ? 13 : 18));

    this.labelRightGaugeTitle.setFontSize(fontSmall).setPosition(rightGaugeX, gaugeY + gaugeRadius * 0.56);
    this.labelRightGaugeVal.setFontSize(fontMed).setPosition(rightGaugeX, gaugeY + gaugeRadius + (compact ? 13 : 18));

    // Rim labels neatly inset along inside-right of tub
    const rimTemps = [2.5, 2.0, 1.5, 1.0];
    for (let i = 0; i < this.rimTexts.length; i++) {
      const y = this.tempToY(rimTemps[i]);
      this.rimTexts[i]
        .setFontSize(compact ? '9px' : '11px')
        .setPosition(tubX + tubW - 10, y - (compact ? 7 : 9));
    }
  }

  private tempToY(tempC: number): number {
    // Map 0.85°C (bottom) .. 2.50°C (top rim) into tub interior
    const minT = 0.85;
    const maxT = 2.50;
    const frac = Phaser.Math.Clamp((tempC - minT) / (maxT - minT), 0.02, 1.02);
    const padBottom = 10;
    const padTop = 14;
    const usableH = this.layout.tubH - padBottom - padTop;
    return this.layout.tubY + this.layout.tubH - padBottom - frac * usableH;
  }

  private getWaterColor(warmingC: number): { main: number; highlight: number; hex: string } {
    // Smooth color shift: Clear Blue (<= 1.25) -> Warning Orange (1.55) -> Hot Red (>= 1.95)
    const cBlue = new Phaser.Display.Color(26, 178, 245);
    const cOrange = new Phaser.Display.Color(255, 152, 36);
    const cRed = new Phaser.Display.Color(248, 56, 48);

    let out: Phaser.Display.Color;
    if (warmingC <= 1.55) {
      const t = Phaser.Math.Clamp((warmingC - 1.15) / 0.4, 0, 1);
      const rgb = Phaser.Display.Color.Interpolate.ColorWithColor(cBlue, cOrange, 100, Math.round(t * 100));
      out = new Phaser.Display.Color(rgb.r, rgb.g, rgb.b);
    } else {
      const t = Phaser.Math.Clamp((warmingC - 1.55) / 0.45, 0, 1);
      const rgb = Phaser.Display.Color.Interpolate.ColorWithColor(cOrange, cRed, 100, Math.round(t * 100));
      out = new Phaser.Display.Color(rgb.r, rgb.g, rgb.b);
    }

    const hi = out.clone().lighten(24);
    const hex = '#' + out.color.toString(16).padStart(6, '0');
    return { main: out.color, highlight: hi.color, hex };
  }

  update(_time: number, deltaMs: number): void {
    const dt = Math.min(deltaMs / 1000, 0.05);
    this.animTime += dt;

    // Advance simulation when running
    this.sim.step(dt);
    const snap = this.snapshot;

    // Smoothly tilt balance beam based on netFlowGt
    // Filling (netFlow > 0) tilts left/down slightly; Net Zero = level (0); Draining tilts right
    const targetBeamAngle = Phaser.Math.Clamp(-snap.netFlowGt * 0.0028, -0.075, 0.06);
    this.beamAngle = Phaser.Math.Linear(this.beamAngle, targetBeamAngle, Math.min(1, dt * 6));

    // Spring-damped bouncing needles for the 2 gauges!
    // Left gauge: Net Flow (-15 to +40 Gt/yr) mapped to angle (-2.25 rad to +0.75 rad)
    const netNorm = Phaser.Math.Clamp((snap.netFlowGt + 15) / 55, 0, 1);
    const targetNetAng = -2.25 + netNorm * 3.0 + Math.sin(this.animTime * 7.5) * 0.025;
    this.netNeedleVel += (targetNetAng - this.netNeedleAngle) * 42 * dt;
    this.netNeedleVel *= Math.exp(-5.5 * dt);
    this.netNeedleAngle += this.netNeedleVel * dt;

    // Right gauge: Warming (0.85°C to 2.50°C)
    const warmNorm = Phaser.Math.Clamp((snap.warmingC - 0.85) / 1.65, 0, 1);
    const jitter = snap.warmingC >= 1.5 ? Math.sin(this.animTime * 11.0) * 0.03 : Math.sin(this.animTime * 4.5) * 0.012;
    const targetWarmAng = -2.25 + warmNorm * 3.0 + jitter;
    this.warmNeedleVel += (targetWarmAng - this.warmNeedleAngle) * 45 * dt;
    this.warmNeedleVel *= Math.exp(-5.8 * dt);
    this.warmNeedleAngle += this.warmNeedleVel * dt;

    this.updateParticles(dt, snap);
    this.drawPipes(snap);
    this.drawBathtubAndWater(snap);
    this.drawGauges(snap);
    this.updateDynamicLabels(snap);
  }

  private updateParticles(dt: number, snap: SimulationSnapshot): void {
    const L = this.layout;
    const waterY = this.tempToY(snap.warmingC);

    // Spawn rising carbon bubbles inside water
    if (this.particles.length < 48 && Math.random() < dt * (8 + snap.inflowGt * 0.35)) {
      this.particles.push({
        x: L.tubX + 18 + Math.random() * (L.tubW - 36),
        y: L.tubY + L.tubH - 14,
        vx: (Math.random() - 0.5) * 14,
        vy: -(24 + Math.random() * 34),
        r: 2 + Math.random() * 3.2,
        alpha: 0.65,
        life: 0,
        maxLife: 1.8 + Math.random() * 1.2,
        kind: 'bubble',
      });
    }

    // Spawn steam wisps when hot (> 1.55°C)
    if (snap.warmingC > 1.55 && this.particles.length < 64 && Math.random() < dt * (snap.warmingC - 1.4) * 14) {
      this.particles.push({
        x: L.tubX + 20 + Math.random() * (L.tubW - 40),
        y: waterY - 4,
        vx: (Math.random() - 0.5) * 18,
        vy: -(18 + Math.random() * 22),
        r: 4 + Math.random() * 6,
        alpha: 0.35,
        life: 0,
        maxLife: 1.4 + Math.random() * 0.8,
        kind: 'steam',
      });
    }

    // Overflow spill droplets at >= 2.45°C
    if (snap.warmingC >= 2.45 && this.particles.length < 80 && Math.random() < dt * 26) {
      const side = Math.random() < 0.5 ? L.tubX : L.tubX + L.tubW;
      this.particles.push({
        x: side,
        y: L.tubY + 6,
        vx: (side === L.tubX ? -1 : 1) * (18 + Math.random() * 26),
        vy: 30 + Math.random() * 65,
        r: 3 + Math.random() * 2.5,
        alpha: 0.85,
        life: 0,
        maxLife: 1.1,
        kind: 'spill',
      });
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.kind === 'spill') p.vy += 180 * dt;
      if (p.kind === 'bubble' && p.y < waterY + 4) p.life = p.maxLife;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
      }
    }
  }

  private drawPipes(snap: SimulationSnapshot): void {
    const g = this.pipeGfx;
    const L = this.layout;
    g.clear();

    const waterY = this.tempToY(snap.warmingC);
    const pipeW = L.compact ? 14 : 20;

    // --- TOP-LEFT FAUCET INFLOW PIPE ---
    const faucetStartX = L.tubX - (L.compact ? 64 : 102);
    const faucetY = L.tubY + (L.compact ? 12 : 18);
    const spoutX = L.tubX + (L.compact ? 38 : 54);

    // Pipe metallic casing
    g.lineStyle(pipeW + 6, 0x163147, 1);
    g.beginPath();
    g.moveTo(faucetStartX, faucetY);
    g.lineTo(spoutX, faucetY);
    g.lineTo(spoutX, faucetY + (L.compact ? 16 : 22));
    g.strokePath();

    g.lineStyle(pipeW, 0x3b5c78, 1);
    g.beginPath();
    g.moveTo(faucetStartX, faucetY);
    g.lineTo(spoutX, faucetY);
    g.lineTo(spoutX, faucetY + (L.compact ? 16 : 22));
    g.strokePath();

    // Nozzle collar
    g.fillStyle(0xd9a74a, 1);
    g.fillRoundedRect(spoutX - pipeW * 0.75, faucetY + (L.compact ? 10 : 14), pipeW * 1.5, 10, 4);

    // Animated carbon flow beads inside inflow pipe
    if (snap.inflowGt > 0.2) {
      const speed = 45 + snap.inflowGt * 2.5;
      const spacing = 22;
      const offset = (this.animTime * speed) % spacing;
      g.fillStyle(0xffa940, 0.92);
      for (let x = faucetStartX + offset; x < spoutX - 4; x += spacing) {
        g.fillCircle(x, faucetY, L.compact ? 3.5 : 4.5);
      }

      // Pouring stream from spout into water surface!
      const streamW = Phaser.Math.Clamp(3 + snap.inflowGt * 0.36, 3, L.compact ? 16 : 22);
      const streamTop = faucetY + (L.compact ? 20 : 24);
      const streamBot = Math.max(streamTop + 10, waterY + 6);
      const pulse = Math.sin(this.animTime * 14) * 1.4;

      g.fillStyle(0xffb443, 0.88);
      g.fillRoundedRect(spoutX - (streamW + pulse) / 2, streamTop, streamW + pulse, streamBot - streamTop, 4);
      g.fillStyle(0xffe8b0, 0.72);
      g.fillRoundedRect(spoutX - streamW * 0.22, streamTop, streamW * 0.44, streamBot - streamTop, 2);

      // Animated falling streaks inside the pouring stream
      const fallOffset = (this.animTime * 120) % 18;
      g.fillStyle(0xffffff, 0.75);
      for (let sy = streamTop + fallOffset; sy < streamBot - 6; sy += 18) {
        g.fillRoundedRect(spoutX - 1.5, sy, 3, 7, 1.5);
      }

      // Animated splash ring at water surface
      const splashR = (streamW * 0.9) + Math.abs(Math.sin(this.animTime * 10)) * 7;
      g.lineStyle(2, 0xffd591, 0.7);
      g.strokeEllipse(spoutX, waterY + 2, splashR * 2, 7);
    }

    // --- BOTTOM-RIGHT DRAIN OUTFLOW PIPE ---
    const drainStartX = L.tubX + L.tubW - 4;
    const drainY = L.tubY + L.tubH - (L.compact ? 14 : 20);
    const drainEndX = L.tubX + L.tubW + (L.compact ? 78 : 124);

    g.lineStyle(pipeW + 6, 0x163147, 1);
    g.beginPath();
    g.moveTo(drainStartX, drainY);
    g.lineTo(drainEndX, drainY);
    g.strokePath();

    g.lineStyle(pipeW, 0x2d586b, 1);
    g.beginPath();
    g.moveTo(drainStartX, drainY);
    g.lineTo(drainEndX, drainY);
    g.strokePath();

    // Drain valve flange
    g.fillStyle(0x34e89e, 0.9);
    g.fillRoundedRect(drainStartX + 4, drainY - pipeW * 0.72, 10, pipeW * 1.44, 3);

    // Animated draining emerald/cyan flow stream inside drain pipe
    const drainSpeed = 40 + snap.outflowGt * 2.8;
    const drainSpacing = 20;
    const drainOffset = (this.animTime * drainSpeed) % drainSpacing;
    const drainRadius = Phaser.Math.Clamp(2.5 + snap.outflowGt * 0.12, 2.5, 6.2);
    g.fillStyle(0x4ef2b8, 0.92);
    for (let x = drainStartX + 16 + drainOffset; x < drainEndX - 6; x += drainSpacing) {
      g.fillCircle(x, drainY, drainRadius);
    }
  }

  private drawBathtubAndWater(snap: SimulationSnapshot): void {
    const back = this.tubBackGfx;
    const water = this.waterGfx;
    const front = this.tubFrontGfx;
    const L = this.layout;

    back.clear();
    water.clear();
    front.clear();

    // --- TILTING BALANCE BEAM UNDER THE BATHTUB ---
    const beamHalfW = L.tubW * 0.60;
    const pivotX = L.cx;
    const pivotY = L.fulcrumY + 4;
    const dx = Math.cos(this.beamAngle) * beamHalfW;
    const dy = Math.sin(this.beamAngle) * beamHalfW;

    // Beam glow when at Net Zero!
    if (snap.isNetZero) {
      back.lineStyle(18, 0x34e89e, 0.25);
      back.beginPath();
      back.moveTo(pivotX - dx, pivotY - dy);
      back.lineTo(pivotX + dx, pivotY + dy);
      back.strokePath();
    }

    back.lineStyle(12, 0x243b52, 1);
    back.beginPath();
    back.moveTo(pivotX - dx, pivotY - dy);
    back.lineTo(pivotX + dx, pivotY + dy);
    back.strokePath();

    back.lineStyle(6, snap.isNetZero ? 0x34e89e : 0xd9a74a, 1);
    back.beginPath();
    back.moveTo(pivotX - dx, pivotY - dy);
    back.lineTo(pivotX + dx, pivotY + dy);
    back.strokePath();

    // End-cap weights on balance beam
    back.fillStyle(0xffa940, 1);
    back.fillCircle(pivotX - dx, pivotY - dy, L.compact ? 6 : 8);
    back.fillStyle(0x34e89e, 1);
    back.fillCircle(pivotX + dx, pivotY + dy, L.compact ? 6 : 8);

    // --- TRANSLUCENT GLASS BATHTUB BACK WALL ---
    back.fillStyle(0x091d30, 0.62);
    back.fillRoundedRect(L.tubX, L.tubY, L.tubW, L.tubH, { tl: 6, tr: 6, bl: 22, br: 22 });

    // Subtle interior vertical grid ticks
    back.lineStyle(1, 0x38d9f5, 0.12);
    for (let i = 1; i < 4; i++) {
      const gx = L.tubX + (L.tubW * i) / 4;
      back.beginPath();
      back.moveTo(gx, L.tubY + 10);
      back.lineTo(gx, L.tubY + L.tubH - 12);
      back.strokePath();
    }

    // --- ANIMATED COLOR-SHIFTING WATER ---
    const waterY = this.tempToY(snap.warmingC);
    const wc = this.getWaterColor(snap.warmingC);
    const innerLeft = L.tubX + 5;
    const innerRight = L.tubX + L.tubW - 5;
    const innerBot = L.tubY + L.tubH - 5;

    // Back wave layer
    water.fillStyle(wc.highlight, 0.42);
    water.beginPath();
    water.moveTo(innerLeft, innerBot);
    const waveAmp = 3.2 + Math.min(4.5, Math.abs(snap.netFlowGt) * 0.12);
    const steps = 26;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const wx = innerLeft + t * (innerRight - innerLeft);
      const wy = waterY - 2 + Math.sin(t * Math.PI * 3.5 - this.animTime * 3.4) * waveAmp;
      water.lineTo(wx, wy);
    }
    water.lineTo(innerRight, innerBot);
    water.closePath();
    water.fillPath();

    // Main water body
    water.fillStyle(wc.main, 0.78);
    water.beginPath();
    water.moveTo(innerLeft, innerBot);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const wx = innerLeft + t * (innerRight - innerLeft);
      const wy = waterY + Math.sin(t * Math.PI * 4.0 + this.animTime * 4.2) * waveAmp;
      water.lineTo(wx, wy);
    }
    water.lineTo(innerRight, innerBot);
    water.closePath();
    water.fillPath();

    // Crisp bright meniscus surface line
    water.lineStyle(2.5, 0xffffff, 0.62);
    water.beginPath();
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const wx = innerLeft + t * (innerRight - innerLeft);
      const wy = waterY + Math.sin(t * Math.PI * 4.0 + this.animTime * 4.2) * waveAmp;
      if (i === 0) water.moveTo(wx, wy);
      else water.lineTo(wx, wy);
    }
    water.strokePath();

    // Draw particles (bubbles, steam, overflow spills)
    for (const p of this.particles) {
      const fade = 1 - p.life / p.maxLife;
      if (p.kind === 'bubble') {
        water.lineStyle(1.4, 0xffffff, p.alpha * fade);
        water.strokeCircle(p.x, p.y, p.r);
      } else if (p.kind === 'steam') {
        front.fillStyle(0xffd2b8, p.alpha * fade);
        front.fillCircle(p.x, p.y, p.r * (1 + (1 - fade) * 0.6));
      } else {
        front.fillStyle(0xff4747, p.alpha * fade);
        front.fillCircle(p.x, p.y, p.r);
      }
    }

    // --- ETCHED TEMPERATURE RIM LINES ---
    const rims = [
      { temp: 2.5, color: 0xff5454, alpha: 0.95, dashed: false },
      { temp: 2.0, color: 0xff944d, alpha: 0.85, dashed: true },
      { temp: 1.5, color: 0xffd166, alpha: 0.85, dashed: true },
      { temp: 1.0, color: 0x7ee8fa, alpha: 0.45, dashed: true },
    ];
    for (const rim of rims) {
      const ry = this.tempToY(rim.temp);
      const flash = rim.temp === 2.5 && snap.warmingC >= 2.0 ? 0.55 + 0.45 * Math.sin(this.animTime * 9) : 1;
      front.lineStyle(rim.temp === 2.5 ? 2.5 : 1.5, rim.color, rim.alpha * flash);
      if (rim.dashed) {
        for (let x = L.tubX + 8; x < L.tubX + L.tubW - 8; x += 14) {
          front.beginPath();
          front.moveTo(x, ry);
          front.lineTo(Math.min(x + 8, L.tubX + L.tubW - 8), ry);
          front.strokePath();
        }
      } else {
        front.beginPath();
        front.moveTo(L.tubX + 2, ry);
        front.lineTo(L.tubX + L.tubW - 2, ry);
        front.strokePath();
      }
    }

    // --- TRANSLUCENT GLASS BATHTUB FRONT RIM & REFLECTIONS ---
    front.lineStyle(4, 0x8be9ff, 0.82);
    front.strokeRoundedRect(L.tubX, L.tubY, L.tubW, L.tubH, { tl: 6, tr: 6, bl: 22, br: 22 });

    // Top flared bathtub lip
    front.lineStyle(5, 0xb8f3ff, 0.9);
    front.beginPath();
    front.moveTo(L.tubX - 10, L.tubY);
    front.lineTo(L.tubX + L.tubW + 10, L.tubY);
    front.strokePath();

    // Diagonal glass specular highlight
    front.fillStyle(0xffffff, 0.08);
    front.fillRoundedRect(L.tubX + 12, L.tubY + 12, 14, L.tubH - 36, 7);

    // Position Net Zero pill right over the water line when balanced
    if (snap.isNetZero) {
      this.labelNetZero.setVisible(true);
      this.labelNetZero.setPosition(L.cx, Phaser.Math.Clamp(waterY - 18, L.tubY + 24, L.tubY + L.tubH - 28));
    } else {
      this.labelNetZero.setVisible(false);
    }
  }

  private drawGauges(snap: SimulationSnapshot): void {
    const g = this.gaugeGfx;
    const L = this.layout;
    g.clear();

    const flashFast = 0.5 + 0.5 * Math.sin(this.animTime * 10);
    const flashSlow = 0.5 + 0.5 * Math.sin(this.animTime * 5);

    // --- LEFT GAUGE: NET FLOW ---
    const netDanger = snap.netFlowGt > 12;
    const netWarn = snap.netFlowGt > 1.5 && snap.netFlowGt <= 12;
    const netLedColor = snap.isNetZero || snap.isNetNegative ? 0x34e89e : netDanger ? 0xff4747 : 0xffb238;
    const netLedAlpha = netDanger ? 0.35 + 0.65 * flashFast : netWarn ? 0.65 + 0.35 * flashSlow : 1.0;

    this.drawSingleDial(
      g,
      L.leftGaugeX,
      L.gaugeY,
      L.gaugeRadius,
      this.netNeedleAngle,
      [
        { start: -2.25, end: -1.35, color: 0x34e89e }, // Net Negative / Net Zero zone
        { start: -1.35, end: -0.3, color: 0xffb238 },  // Filling caution
        { start: -0.3, end: 0.75, color: 0xff4747 },   // Rapid filling danger
      ],
      netLedColor,
      netLedAlpha
    );

    // --- RIGHT GAUGE: WARMING LEVEL ---
    const warmDanger = snap.warmingC >= 1.85;
    const warmWarn = snap.warmingC >= 1.45 && snap.warmingC < 1.85;
    const warmLedColor = warmDanger ? 0xff3b30 : warmWarn ? 0xffa62b : 0x38d9f5;
    const warmLedAlpha = warmDanger ? 0.3 + 0.7 * flashFast : warmWarn ? 0.55 + 0.45 * flashSlow : 1.0;

    this.drawSingleDial(
      g,
      L.rightGaugeX,
      L.gaugeY,
      L.gaugeRadius,
      this.warmNeedleAngle,
      [
        { start: -2.25, end: -1.05, color: 0x38d9f5 }, // < 1.5°C safe
        { start: -1.05, end: -0.15, color: 0xffb238 }, // 1.5°C - 2.0°C warn
        { start: -0.15, end: 0.75, color: 0xff3b30 },  // > 2.0°C danger
      ],
      warmLedColor,
      warmLedAlpha
    );
  }

  private drawSingleDial(
    g: Phaser.GameObjects.Graphics,
    x: number,
    y: number,
    r: number,
    needleAngle: number,
    zones: Array<{ start: number; end: number; color: number }>,
    ledColor: number,
    ledAlpha: number
  ): void {
    // Outer bezel
    g.fillStyle(0x0a1c2e, 0.9);
    g.fillCircle(x, y, r);
    g.lineStyle(3, 0x4b7799, 0.9);
    g.strokeCircle(x, y, r);

    // Colored arc zones
    const arcR = r * 0.78;
    for (const z of zones) {
      g.lineStyle(Math.max(4, r * 0.13), z.color, 0.82);
      g.beginPath();
      g.arc(x, y, arcR, z.start - Math.PI / 2, z.end - Math.PI / 2, false);
      g.strokePath();
    }

    // Tick marks
    g.lineStyle(1.5, 0xd8effa, 0.55);
    for (let i = 0; i <= 8; i++) {
      const a = -2.25 + (i / 8) * 3.0 - Math.PI / 2;
      g.beginPath();
      g.moveTo(x + Math.cos(a) * (r * 0.62), y + Math.sin(a) * (r * 0.62));
      g.lineTo(x + Math.cos(a) * (r * 0.86), y + Math.sin(a) * (r * 0.86));
      g.strokePath();
    }

    // Neon indicator LED at top of dial
    const ledY = y - r * 0.42;
    g.fillStyle(ledColor, ledAlpha * 0.35);
    g.fillCircle(x, ledY, r * 0.22);
    g.fillStyle(ledColor, ledAlpha);
    g.fillCircle(x, ledY, r * 0.11);

    // Bouncing needle
    const na = needleAngle - Math.PI / 2;
    const nx = x + Math.cos(na) * (r * 0.72);
    const ny = y + Math.sin(na) * (r * 0.72);
    g.lineStyle(3, 0xffffff, 0.96);
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(nx, ny);
    g.strokePath();

    // Center hub pin
    g.fillStyle(0xd9a74a, 1);
    g.fillCircle(x, y, Math.max(4, r * 0.11));
  }

  private updateDynamicLabels(snap: SimulationSnapshot): void {
    this.labelFaucet.setText(`FAUCET INFLOW\n+${snap.inflowGt.toFixed(1)} Gt/yr`);
    this.labelDrain.setText(`CARBON DRAIN\n-${snap.outflowGt.toFixed(1)} Gt/yr`);
    this.labelOceanDrain.setText(`Oceans: ${snap.oceanDrainGt.toFixed(1)} Gt/yr`);

    const sign = snap.netFlowGt > 0 ? '+' : '';
    this.labelLeftGaugeVal.setText(`${sign}${snap.netFlowGt.toFixed(1)} Gt/yr`);
    this.labelLeftGaugeVal.setColor(
      snap.isNetZero || snap.isNetNegative ? '#34e89e' : snap.netFlowGt > 12 ? '#ff5454' : '#ffb238'
    );

    this.labelRightGaugeVal.setText(`${snap.warmingC.toFixed(2)}°C`);
    this.labelRightGaugeVal.setColor(
      snap.warmingC >= 1.85 ? '#ff5454' : snap.warmingC >= 1.45 ? '#ffb238' : '#38d9f5'
    );

    if (snap.isNetZero) {
      this.labelFulcrumStatus.setText('BALANCED • NET ZERO (LEVEL HELD)');
      this.labelFulcrumStatus.setColor('#34e89e');
    } else if (snap.isNetNegative) {
      this.labelFulcrumStatus.setText(`DRAINING (${snap.netFlowGt.toFixed(1)} Gt/yr)`);
      this.labelFulcrumStatus.setColor('#66f7ff');
    } else {
      this.labelFulcrumStatus.setText(`FILLING (+${snap.netFlowGt.toFixed(1)} Gt/yr)`);
      this.labelFulcrumStatus.setColor(snap.netFlowGt > 12 ? '#ff6b6b' : '#ffbe6b');
    }
  }
}
