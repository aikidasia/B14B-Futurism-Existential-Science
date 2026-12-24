import Phaser from 'phaser';
import type { SimState } from '../types';

interface SunRay {
  xNorm: number; // 0.14..0.88 across viewport
  phase: number; // 0..1 progress
  speed: number;
  reflected: boolean;
}

interface AerosolParticle {
  xNorm: number;
  yOffset: number; // -0.5..0.5 inside stratosphere band
  speed: number;
  size: number;
  alpha: number;
}

interface CloudPuff {
  xNorm: number;
  yNorm: number; // inside troposphere
  scale: number;
  speed: number;
}

interface RainDrop {
  xNorm: number;
  yNorm: number;
  speed: number;
  len: number;
}

interface SmokeWisp {
  xOffset: number;
  yOffset: number;
  phase: number;
  size: number;
}

interface OceanBubble {
  xNorm: number;
  phase: number;
  size: number;
}

export class CutawayScene extends Phaser.Scene {
  private simState: SimState | null = null;
  private isTitleDemo = true;
  private elapsed = 0;

  private bgImage!: Phaser.GameObjects.Image;
  private energyHub!: Phaser.GameObjects.Sprite;
  private coralLeft!: Phaser.GameObjects.Sprite;
  private coralRight!: Phaser.GameObjects.Sprite;
  private jets: Phaser.GameObjects.Image[] = [];

  private oceanOverlayGfx!: Phaser.GameObjects.Graphics;
  private worldGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private shockOverlayGfx!: Phaser.GameObjects.Graphics;

  private layerLabels: Phaser.GameObjects.Text[] = [];

  private sunRays: SunRay[] = [];
  private particles: AerosolParticle[] = [];
  private clouds: CloudPuff[] = [];
  private rainDrops: RainDrop[] = [];
  private smokeWisps: SmokeWisp[] = [];
  private oceanBubbles: OceanBubble[] = [];

  // Cached responsive layout bounds
  private vw = 1280;
  private vh = 720;
  private topInset = 76;
  private bottomInset = 152;
  private spaceBottomY = 180;
  private stratoBottomY = 310;
  private tropoBottomY = 460;
  private surfaceY = 470;
  private oceanBottomY = 568;

  private onReadyCallback?: () => void;

  constructor() {
    super({ key: 'CutawayScene' });
  }

  public setReadyCallback(cb: () => void): void {
    this.onReadyCallback = cb;
  }

  public syncSimState(state: SimState, isTitleDemo: boolean): void {
    this.simState = state;
    this.isTitleDemo = isTitleDemo;
  }

  preload(): void {
    this.load.image('bg_cutaway', 'assets/backgrounds/atmosphere_cutaway.png');
    this.load.image('research_jet', 'assets/sprites/research_jet.png');
    this.load.spritesheet('coral_reef', 'assets/sprites/coral_reef_states_4x1.png', {
      frameWidth: 256,
      frameHeight: 256,
    });
    this.load.spritesheet('energy_hub', 'assets/sprites/energy_hub_states_4x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
  }

  create(): void {
    this.elapsed = 0;
    this.jets = [];
    this.layerLabels = [];

    // 1. Background cutaway image
    this.bgImage = this.add.image(0, 0, 'bg_cutaway').setOrigin(0.5, 0.5).setDepth(0);

    // 2. Dynamic ocean acidification / ice / coast graphics
    this.oceanOverlayGfx = this.add.graphics().setDepth(2);

    // 3. Coastal energy hub & underwater coral reefs
    this.energyHub = this.add.sprite(0, 0, 'energy_hub', 0).setOrigin(0.5, 0.88).setDepth(4);
    this.coralLeft = this.add.sprite(0, 0, 'coral_reef', 0).setOrigin(0.5, 0.9).setDepth(4);
    this.coralRight = this.add.sprite(0, 0, 'coral_reef', 0).setOrigin(0.5, 0.9).setDepth(4);

    // 4. World atmosphere graphics (sun, arrows, clouds, rain, aerosol band, strata lines)
    this.worldGfx = this.add.graphics().setDepth(6);

    // 5. High-altitude stratospheric research jets (up to 3 active based on aerosol level)
    for (let i = 0; i < 3; i++) {
      const jet = this.add.image(-200, 0, 'research_jet').setOrigin(0.5, 0.5).setDepth(8).setVisible(false);
      this.jets.push(jet);
    }

    // 6. Foreground effects (glints, smoke wisps, shock pulse)
    this.fxGfx = this.add.graphics().setDepth(10);
    this.shockOverlayGfx = this.add.graphics().setDepth(12);

    // 7. Diegetic scientific layer labels
    const labelStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: '"Chakra Petch", sans-serif',
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#e0f2fe',
      backgroundColor: 'rgba(8, 19, 36, 0.58)',
      padding: { x: 7, y: 3 },
    };
    const layerNames = [
      'SPACE · INCOMING SUNLIGHT',
      'STRATOSPHERE · ~20 KM',
      'TROPOSPHERE · WEATHER & MONSOONS',
      'OCEAN & COAST',
    ];
    for (const name of layerNames) {
      const txt = this.add.text(14, 0, name, labelStyle).setDepth(14).setAlpha(0.92);
      this.layerLabels.push(txt);
    }

    this.initAmbientEntities();
    this.layout(this.scale.width, this.scale.height);

    this.scale.on('resize', this.handleResize, this);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.handleResize, this);
    });

    this.onReadyCallback?.();
  }

  private initAmbientEntities(): void {
    this.sunRays = [];
    for (let i = 0; i < 9; i++) {
      this.sunRays.push({
        xNorm: 0.14 + (i / 8) * 0.74,
        phase: (i * 0.13) % 1,
        speed: 0.24 + (i % 3) * 0.03,
        reflected: false,
      });
    }

    this.particles = [];
    for (let i = 0; i < 65; i++) {
      this.particles.push({
        xNorm: (i * 0.0173 + 0.05) % 1,
        yOffset: ((i * 37) % 100) / 100 - 0.5,
        speed: 0.035 + (i % 5) * 0.012,
        size: 1.6 + (i % 3) * 0.9,
        alpha: 0.35 + (i % 4) * 0.16,
      });
    }

    this.clouds = [
      { xNorm: 0.18, yNorm: 0.36, scale: 1.0, speed: 0.012 },
      { xNorm: 0.42, yNorm: 0.48, scale: 0.85, speed: 0.009 },
      { xNorm: 0.68, yNorm: 0.32, scale: 1.1, speed: 0.011 },
      { xNorm: 0.86, yNorm: 0.52, scale: 0.75, speed: 0.014 },
    ];

    this.rainDrops = [];
    for (let i = 0; i < 42; i++) {
      this.rainDrops.push({
        xNorm: 0.10 + ((i * 29) % 100) / 100 * 0.46,
        yNorm: ((i * 19) % 100) / 100,
        speed: 0.55 + (i % 4) * 0.14,
        len: 8 + (i % 3) * 4,
      });
    }

    this.smokeWisps = [];
    for (let i = 0; i < 8; i++) {
      this.smokeWisps.push({
        xOffset: (i % 3 - 1) * 14,
        yOffset: 0,
        phase: i / 8,
        size: 5 + (i % 3) * 2.5,
      });
    }

    this.oceanBubbles = [];
    for (let i = 0; i < 16; i++) {
      this.oceanBubbles.push({
        xNorm: 0.50 + ((i * 23) % 100) / 100 * 0.44,
        phase: (i * 0.07) % 1,
        size: 2.2 + (i % 3) * 1.1,
      });
    }
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    this.layout(gameSize.width, gameSize.height);
  }

  private layout(width: number, height: number): void {
    this.vw = Math.max(320, width);
    this.vh = Math.max(320, height);
    const isPortrait = this.vh > this.vw * 1.05;
    const isCompact = this.vw < 720 || this.vh < 500;

    // Leave clean breathing room for Top HUD and Bottom Balance Scale Dock
    this.topInset = isPortrait ? 114 : isCompact ? 64 : 74;
    this.bottomInset = isPortrait ? 202 : isCompact ? 132 : 156;

    const playH = Math.max(180, this.vh - this.topInset - this.bottomInset);

    // Map background cutaway cleanly to fill the full viewport
    const bgScaleX = this.vw / 2048;
    const bgScaleY = this.vh / 1024;
    const bgScale = Math.max(bgScaleX, bgScaleY);
    this.bgImage.setPosition(this.vw * 0.5, this.vh * 0.5).setScale(bgScale);

    const bgH = 1024 * bgScale;
    const bgTop = this.vh * 0.5 - bgH * 0.5;
    const bgY = (norm: number): number => bgTop + bgH * norm;

    // Align atmospheric bands to the artwork's exact strata (space 0-25%, stratosphere 25-50%, troposphere 50-75%, coast/ocean 75-100%)
    this.spaceBottomY = Phaser.Math.Clamp(bgY(0.25), this.topInset + 32, this.vh * 0.34);
    this.stratoBottomY = Phaser.Math.Clamp(bgY(0.50), this.spaceBottomY + 48, this.vh * 0.56);
    this.tropoBottomY = Phaser.Math.Clamp(bgY(0.735), this.stratoBottomY + 52, this.vh - this.bottomInset - 36);
    this.surfaceY = Phaser.Math.Clamp(bgY(0.755), this.tropoBottomY + 4, this.vh - this.bottomInset - 22);
    this.oceanBottomY = Math.min(this.vh - this.bottomInset + 24, bgY(0.93));

    // Position Coastal Energy Hub grounded firmly on the green coastal hillside
    const hubScale = Phaser.Math.Clamp(Math.min(this.vw / 1280, playH / 460) * 0.34, 0.16, 0.36);
    this.energyHub
      .setPosition(this.vw * (isPortrait ? 0.22 : 0.23), bgY(0.745))
      .setScale(hubScale);

    // Position Underwater Coral Reefs nestled inside the turquoise ocean cutaway
    const coralScale = Phaser.Math.Clamp(Math.min(this.vw / 1280, playH / 460) * 0.32, 0.15, 0.33);
    const coralY = Phaser.Math.Clamp(bgY(0.89), this.surfaceY + 34, this.vh - this.bottomInset + 6);
    this.coralLeft
      .setPosition(this.vw * (isPortrait ? 0.62 : 0.58), coralY)
      .setScale(coralScale);
    this.coralRight
      .setPosition(this.vw * (isPortrait ? 0.84 : 0.78), coralY + 4)
      .setScale(coralScale * 0.84)
      .setFlipX(true);

    // Position research jets scale
    const jetScale = Phaser.Math.Clamp(Math.min(this.vw / 1280, playH / 460) * 0.34, 0.18, 0.34);
    for (const jet of this.jets) {
      jet.setScale(jetScale);
    }

    // Position strata labels cleanly along left edge
    const labelFontSize = isCompact ? '10px' : '11px';
    const labelYs = [
      this.topInset + 8,
      this.spaceBottomY + 8,
      this.stratoBottomY + 8,
      this.tropoBottomY + 4,
    ];
    this.layerLabels.forEach((lbl, idx) => {
      lbl.setFontSize(labelFontSize);
      lbl.setPosition(isPortrait ? 10 : 16, labelYs[idx]);
      lbl.setVisible(playH >= 200);
    });
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.elapsed += dt;

    // Derive live visual metrics (gentle demo oscillation on title screen)
    const aerosolLevel = this.isTitleDemo
      ? 28 + Math.sin(this.elapsed * 0.5) * 16
      : (this.simState?.aerosolLevel ?? 0);
    const aerosolCooling = this.isTitleDemo
      ? (aerosolLevel / 100) * 1.4
      : (this.simState?.aerosolCooling ?? 0);
    const emissionsCuts = this.isTitleDemo ? 55 : (this.simState?.emissionsCuts ?? 15);
    const tempAnomaly = this.isTitleDemo ? 1.35 : (this.simState?.tempAnomaly ?? 1.25);
    const oceanPh = this.isTitleDemo ? 8.04 : (this.simState?.oceanPh ?? 8.06);
    const monsoon = this.isTitleDemo ? 88 : (this.simState?.monsoonStability ?? 94);
    const co2Ppm = this.isTitleDemo ? 430 : (this.simState?.co2Ppm ?? 425);
    const shockIntensity = this.isTitleDemo ? 0 : (this.simState?.terminationShockIntensity ?? 0);

    // 1. Update sprite state frames
    const hubFrame = emissionsCuts >= 72 ? 2 : emissionsCuts >= 38 ? 1 : 0;
    if (this.energyHub.frame.name !== String(hubFrame)) {
      this.energyHub.setFrame(hubFrame);
    }

    const coralFrame = oceanPh <= 7.89 ? 2 : oceanPh <= 7.97 ? 1 : 0;
    if (this.coralLeft.frame.name !== String(coralFrame)) {
      this.coralLeft.setFrame(coralFrame);
      this.coralRight.setFrame(coralFrame);
    }

    // Subtle underwater sway on corals
    const sway = Math.sin(this.elapsed * 1.6) * 0.025;
    this.coralLeft.setRotation(sway);
    this.coralRight.setRotation(-sway * 0.9);

    // 2. Draw Ocean Acidification tint, wave shimmer, polar ice shelf & CO2 absorption bubbles
    this.drawOceanAndSurface(dt, tempAnomaly, oceanPh, co2Ppm);

    // 3. Draw Strata dividers, Sun, Sunlight Arrows, Stratospheric Aerosol Band, Clouds & Monsoon Rain
    this.drawAtmosphere(dt, aerosolLevel, aerosolCooling, monsoon, tempAnomaly);

    // 4. Update Research Jets cruising across the Stratosphere
    this.updateJets(dt, aerosolLevel);

    // 5. Draw smokestack CO2 wisps & Termination Shock heatwave pulse
    this.drawForegroundEffects(dt, emissionsCuts, shockIntensity);
  }

  private drawOceanAndSurface(dt: number, tempAnomaly: number, oceanPh: number, co2Ppm: number): void {
    const g = this.oceanOverlayGfx;
    g.clear();

    const oceanLeftX = this.vw * 0.44;
    const oceanW = this.vw - oceanLeftX;
    const oceanH = Math.max(30, this.oceanBottomY - this.surfaceY + 18);

    // Acidification tint overlay over ocean cutaway (shifts turquoise -> murky olive-amber as pH drops)
    const acidSeverity = Phaser.Math.Clamp((8.04 - oceanPh) / 0.22, 0, 1);
    if (acidSeverity > 0.04) {
      g.fillStyle(0x6b7f36, acidSeverity * 0.36);
      g.fillRect(oceanLeftX, this.surfaceY, oceanW, oceanH);
    }

    // Animated ocean surface wave shimmer
    g.lineStyle(2, acidSeverity > 0.5 ? 0xd9f99d : 0x7dd3fc, 0.55);
    g.beginPath();
    for (let x = oceanLeftX; x <= this.vw; x += 18) {
      const waveY = this.surfaceY + Math.sin(x * 0.03 + this.elapsed * 2.4) * 2.2;
      if (x === oceanLeftX) g.moveTo(x, waveY);
      else g.lineTo(x, waveY);
    }
    g.strokePath();

    // Dissolving CO2 bubbles in seawater when CO2 is elevated
    const co2Factor = Phaser.Math.Clamp((co2Ppm - 410) / 220, 0.08, 1);
    g.fillStyle(0xe2e8f0, 0.32 * co2Factor);
    for (const b of this.oceanBubbles) {
      b.phase = (b.phase + dt * (0.18 + co2Factor * 0.16)) % 1;
      const bx = b.xNorm * this.vw + Math.sin(this.elapsed * 2 + b.xNorm * 20) * 4;
      const by = this.surfaceY + 8 + b.phase * (oceanH - 18);
      g.fillCircle(bx, by, b.size * (0.7 + 0.5 * co2Factor));
    }

    // Coastal glacier / polar ice shelf indicator (shrinks as temperature rises!)
    const iceFraction = Phaser.Math.Clamp(1 - (tempAnomaly - 1.1) / 2.0, 0.08, 1);
    const iceMaxW = Math.min(110, this.vw * 0.11);
    const iceW = iceMaxW * iceFraction;
    const iceH = Math.max(6, 14 * iceFraction);
    const iceX = this.vw * 0.455;
    const iceY = this.surfaceY - iceH * 0.45;

    g.fillStyle(0xe0f2fe, 0.92);
    g.fillRoundedRect(iceX, iceY, iceW, iceH, 5);
    g.fillStyle(0xbae6fd, 0.7);
    g.fillRoundedRect(iceX + 4, iceY + iceH * 0.55, Math.max(4, iceW - 8), iceH * 0.45, 3);
  }

  private drawAtmosphere(
    dt: number,
    aerosolLevel: number,
    aerosolCooling: number,
    monsoon: number,
    tempAnomaly: number,
  ): void {
    const g = this.worldGfx;
    g.clear();

    const stratoMidY = (this.spaceBottomY + this.stratoBottomY) * 0.5;
    const stratoH = Math.max(24, this.stratoBottomY - this.spaceBottomY);
    const tropoH = Math.max(30, this.tropoBottomY - this.stratoBottomY);

    // 1. Subtle dashed scientific altitude dividers
    this.drawDashedLine(g, 0, this.spaceBottomY, this.vw, this.spaceBottomY, 0x93c5fd, 0.25);
    this.drawDashedLine(g, 0, this.stratoBottomY, this.vw, this.stratoBottomY, 0xbae6fd, 0.28);

    // 2. Warm Sun orb in upper Space
    const sunX = this.vw * 0.5;
    const sunY = this.topInset + (this.spaceBottomY - this.topInset) * 0.36;
    const pulse = 1 + Math.sin(this.elapsed * 2.1) * 0.06;
    g.fillStyle(0xfef08a, 0.14);
    g.fillCircle(sunX, sunY, 40 * pulse);
    g.fillStyle(0xfde047, 0.3);
    g.fillCircle(sunX, sunY, 24 * pulse);
    g.fillStyle(0xfef9c3, 0.95);
    g.fillCircle(sunX, sunY, 13);

    // 3. Stratospheric Reflective Aerosol Band (scales with aerosolCooling)
    const shieldOpacity = Phaser.Math.Clamp(aerosolCooling / 1.8, 0, 1);
    if (shieldOpacity > 0.02) {
      // Soft reflective haze band
      g.fillStyle(0xe0f2fe, shieldOpacity * 0.24);
      g.fillRect(0, stratoMidY - stratoH * 0.26, this.vw, stratoH * 0.52);
      g.fillStyle(0x67e8f9, shieldOpacity * 0.14);
      g.fillRect(0, stratoMidY - stratoH * 0.12, this.vw, stratoH * 0.24);

      // Shimmering reflective sulfate particle stream
      const activeCount = Math.floor(this.particles.length * Math.max(0.15, shieldOpacity));
      for (let i = 0; i < activeCount; i++) {
        const p = this.particles[i];
        p.xNorm = (p.xNorm + p.speed * dt) % 1;
        const px = p.xNorm * this.vw;
        const py = stratoMidY + p.yOffset * stratoH * 0.56 + Math.sin(this.elapsed * 2 + i) * 2.5;
        g.fillStyle(i % 3 === 0 ? 0xa5f3fc : 0xf8fafc, p.alpha * (0.4 + 0.6 * shieldOpacity));
        g.fillCircle(px, py, p.size);
      }
    }

    // 4. Incoming & Reflected Sunlight Arrows
    const reflectFraction = Phaser.Math.Clamp(aerosolCooling / 2.2, 0, 0.72);
    const numReflected = Math.round(this.sunRays.length * reflectFraction);

    for (let i = 0; i < this.sunRays.length; i++) {
      const ray = this.sunRays[i];
      ray.phase = (ray.phase + ray.speed * dt) % 1;
      // Spread reflected rays evenly across the sky
      const isReflected = i < numReflected;
      const rx = ray.xNorm * this.vw;
      const startY = this.topInset + 8;

      if (isReflected) {
        // Descend from space to stratosphere mid-line, then bounce back up into space!
        if (ray.phase < 0.5) {
          const t = ray.phase / 0.5;
          const yHead = Phaser.Math.Linear(startY, stratoMidY, t);
          const yTail = Math.max(startY, yHead - 36);
          this.drawArrow(g, rx, yTail, rx, yHead, 0xfde047, 0.78);
        } else {
          const t = (ray.phase - 0.5) / 0.5;
          const bounceDx = (i % 2 === 0 ? 1 : -1) * 34 * t;
          const yHead = Phaser.Math.Linear(stratoMidY, startY, t);
          const yTail = Math.min(stratoMidY, yHead + 34);
          const tailDx = (i % 2 === 0 ? 1 : -1) * 34 * Math.max(0, t - 0.25);
          this.drawArrow(g, rx + tailDx, yTail, rx + bounceDx, yHead, 0x67e8f9, 0.85 * (1 - t * 0.4));
          // Sparkle glint at bounce point
          if (t < 0.25) {
            g.fillStyle(0xffffff, (1 - t / 0.25) * 0.9);
            g.fillCircle(rx, stratoMidY, 4.5);
          }
        }
      } else {
        // Passes all the way down into Troposphere & warms Earth
        const yHead = Phaser.Math.Linear(startY, this.surfaceY - 8, ray.phase);
        const yTail = Math.max(startY, yHead - 42);
        const heatTint = tempAnomaly >= 2.2 ? 0xfb923c : 0xfde047;
        this.drawArrow(g, rx, yTail, rx, yHead, heatTint, 0.72 * (1 - Math.abs(ray.phase - 0.5) * 0.5));
      }
    }

    // 5. Troposphere Clouds & Monsoon Rainfall Indicators
    const droughtFactor = Phaser.Math.Clamp((82 - monsoon) / 48, 0, 1);
    const cloudColor = droughtFactor > 0.45 ? 0xd6d3d1 : 0xf8fafc;
    const cloudAlpha = 0.85 - droughtFactor * 0.3;

    for (const c of this.clouds) {
      c.xNorm = (c.xNorm + c.speed * dt) % 1.15;
      const cx = (c.xNorm - 0.08) * this.vw;
      const cy = this.stratoBottomY + c.yNorm * tropoH * 0.65;
      const r = 16 * c.scale * Phaser.Math.Clamp(this.vw / 1100, 0.65, 1.1);
      g.fillStyle(cloudColor, cloudAlpha);
      g.fillCircle(cx, cy, r);
      g.fillCircle(cx - r * 0.85, cy + r * 0.2, r * 0.72);
      g.fillCircle(cx + r * 0.85, cy + r * 0.22, r * 0.76);
    }

    // Monsoon rainfall streaks over coastal land (thin out & shift to amber dust when monsoon stability drops!)
    const activeRain = Math.floor(this.rainDrops.length * Phaser.Math.Clamp(monsoon / 95, 0.12, 1));
    const rainColor = droughtFactor > 0.55 ? 0xf59e0b : 0x38bdf8;
    const windSlant = droughtFactor > 0.35 ? 10 : 3;

    g.lineStyle(1.6, rainColor, droughtFactor > 0.55 ? 0.45 : 0.62);
    for (let i = 0; i < activeRain; i++) {
      const d = this.rainDrops[i];
      d.yNorm = (d.yNorm + d.speed * dt) % 1;
      const rx = d.xNorm * this.vw;
      const ry = this.stratoBottomY + tropoH * 0.35 + d.yNorm * (tropoH * 0.65);
      g.beginPath();
      g.moveTo(rx, ry);
      g.lineTo(rx - windSlant, ry + d.len);
      g.strokePath();
    }

    // Subtle warm drought haze on hills when monsoons are severely disrupted
    if (droughtFactor > 0.35) {
      g.fillStyle(0xf59e0b, (droughtFactor - 0.35) * 0.24);
      g.fillRect(0, this.tropoBottomY - 12, this.vw * 0.44, this.oceanBottomY - this.tropoBottomY + 24);
    }

    // Keep aerosolLevel referenced subtly if jets are active
    if (aerosolLevel > 60) {
      g.lineStyle(1.5, 0xfbbf24, 0.25 + Math.sin(this.elapsed * 4) * 0.1);
      g.strokeRect(2, this.spaceBottomY + 2, this.vw - 4, stratoH - 4);
    }
  }

  private updateJets(dt: number, aerosolLevel: number): void {
    const activeJets = aerosolLevel >= 65 ? 3 : aerosolLevel >= 30 ? 2 : aerosolLevel >= 6 ? 1 : 0;
    const stratoMidY = (this.spaceBottomY + this.stratoBottomY) * 0.5;
    const stratoH = Math.max(24, this.stratoBottomY - this.spaceBottomY);

    for (let i = 0; i < this.jets.length; i++) {
      const jet = this.jets[i];
      if (i < activeJets) {
        if (!jet.visible) {
          jet.setVisible(true);
          jet.x = (i / 3) * this.vw;
        }
        const speed = (68 + i * 16) * (0.75 + (aerosolLevel / 100) * 0.5);
        jet.x += speed * dt;
        if (jet.x > this.vw + 90) {
          jet.x = -90;
        }
        const laneOffset = (i - 1) * stratoH * 0.22;
        jet.y = stratoMidY + laneOffset + Math.sin(this.elapsed * 2.2 + i * 2) * 3;

        // Draw reflective contrail plume behind active jet
        const trailLen = 70 + aerosolLevel * 1.4;
        this.fxGfx.lineStyle(4, 0xe0f2fe, 0.42);
        this.fxGfx.beginPath();
        this.fxGfx.moveTo(jet.x - 24, jet.y + 2);
        this.fxGfx.lineTo(jet.x - 24 - trailLen, jet.y + 4);
        this.fxGfx.strokePath();
      } else {
        jet.setVisible(false);
      }
    }
  }

  private drawForegroundEffects(dt: number, emissionsCuts: number, shockIntensity: number): void {
    this.fxGfx.clear();

    // Re-draw jet contrails cleanly after clearing fxGfx
    const aerosolLevel = this.isTitleDemo
      ? 28 + Math.sin(this.elapsed * 0.5) * 16
      : (this.simState?.aerosolLevel ?? 0);
    for (const jet of this.jets) {
      if (jet.visible) {
        const trailLen = 65 + aerosolLevel * 1.25;
        this.fxGfx.lineStyle(5, 0xbae6fd, 0.28);
        this.fxGfx.beginPath();
        this.fxGfx.moveTo(jet.x - 20, jet.y + 2);
        this.fxGfx.lineTo(jet.x - 20 - trailLen, jet.y + 3);
        this.fxGfx.strokePath();
        this.fxGfx.lineStyle(2, 0xffffff, 0.55);
        this.fxGfx.beginPath();
        this.fxGfx.moveTo(jet.x - 18, jet.y + 2);
        this.fxGfx.lineTo(jet.x - 18 - trailLen * 0.72, jet.y + 2);
        this.fxGfx.strokePath();
      }
    }

    // Smokestack CO2 plumes when emissions cuts are low (< 70%)
    const smokeStrength = Phaser.Math.Clamp((72 - emissionsCuts) / 72, 0, 1);
    if (smokeStrength > 0.05) {
      const baseX = this.energyHub.x;
      const baseY = this.energyHub.y - this.energyHub.displayHeight * 0.42;
      for (const w of this.smokeWisps) {
        w.phase = (w.phase + dt * 0.28) % 1;
        const wx = baseX + w.xOffset + w.phase * 22 + Math.sin(this.elapsed * 2 + w.phase * 6) * 4;
        const wy = baseY - w.phase * 58;
        const alpha = (1 - w.phase) * 0.34 * smokeStrength;
        this.fxGfx.fillStyle(0x64748b, alpha);
        this.fxGfx.fillCircle(wx, wy, w.size * (0.8 + w.phase * 1.4));
      }
    }

    // Termination Shock dramatic red-amber heatwave vignette pulse!
    this.shockOverlayGfx.clear();
    if (shockIntensity > 0.04) {
      const pulse = 0.55 + 0.45 * Math.sin(this.elapsed * 9);
      const a = shockIntensity * 0.28 * pulse;
      this.shockOverlayGfx.fillStyle(0xef4444, a);
      this.shockOverlayGfx.fillRect(0, this.stratoBottomY, this.vw, this.vh - this.stratoBottomY);
      this.shockOverlayGfx.lineStyle(4, 0xf97316, shockIntensity * 0.75 * pulse);
      this.shockOverlayGfx.strokeRect(4, this.topInset + 2, this.vw - 8, this.vh - this.topInset - this.bottomInset - 4);
    }
  }

  private drawDashedLine(
    g: Phaser.GameObjects.Graphics,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    color: number,
    alpha: number,
  ): void {
    g.lineStyle(1, color, alpha);
    const dash = 10;
    const gap = 8;
    for (let x = x1; x < x2; x += dash + gap) {
      g.beginPath();
      g.moveTo(x, y1);
      g.lineTo(Math.min(x + dash, x2), y2);
      g.strokePath();
    }
  }

  private drawArrow(
    g: Phaser.GameObjects.Graphics,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    color: number,
    alpha: number,
  ): void {
    g.lineStyle(2.4, color, alpha);
    g.beginPath();
    g.moveTo(x1, y1);
    g.lineTo(x2, y2);
    g.strokePath();

    const angle = Math.atan2(y2 - y1, x2 - x1);
    const headLen = 7;
    g.fillStyle(color, alpha);
    g.fillTriangle(
      x2,
      y2,
      x2 - headLen * Math.cos(angle - 0.52),
      y2 - headLen * Math.sin(angle - 0.52),
      x2 - headLen * Math.cos(angle + 0.52),
      y2 - headLen * Math.sin(angle + 0.52),
    );
  }
}
