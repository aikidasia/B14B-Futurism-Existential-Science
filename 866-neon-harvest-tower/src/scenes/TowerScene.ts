import Phaser from 'phaser';
import { CROPS, ROOFTOP_MODULES, SPECTRUMS } from '../data/gameData';
import type { HarvestEventPayload, Simulation } from '../sim/simulation';
import type { FarmSlot, RooftopModuleId, SimStateSnapshot } from '../types';

interface SlotVisual {
  slotId: string;
  rect: Phaser.Geom.Rectangle;
  hitZone: Phaser.GameObjects.Zone;
  cropSprite: Phaser.GameObjects.Image;
  labelText: Phaser.GameObjects.Text;
  statusText: Phaser.GameObjects.Text;
  readyBadge: Phaser.GameObjects.Text;
}

interface MistParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  size: number;
  color: number;
}

export class TowerScene extends Phaser.Scene {
  private sim!: Simulation;
  private bgImage!: Phaser.GameObjects.Image;
  private worldGraphics!: Phaser.GameObjects.Graphics;
  private fxGraphics!: Phaser.GameObjects.Graphics;
  private slotVisuals = new Map<string, SlotVisual>();
  private rooftopSprites = new Map<RooftopModuleId, Phaser.GameObjects.Image>();
  private rooftopLabel!: Phaser.GameObjects.Text;
  private towerTitleText!: Phaser.GameObjects.Text;
  private fieldTitleText!: Phaser.GameObjects.Text;

  private mistParticles: MistParticle[] = [];
  private mistTimer = 0;
  private pulseTime = 0;

  private towerRect = new Phaser.Geom.Rectangle();
  private rooftopRect = new Phaser.Geom.Rectangle();
  private fieldRect = new Phaser.Geom.Rectangle();

  private onStateChangedBound?: (snap: SimStateSnapshot) => void;
  private onHarvestedBound?: (payload: HarvestEventPayload) => void;
  private onSchoolVisitBound?: () => void;

  constructor() {
    super({ key: 'TowerScene' });
  }

  public setSimulation(sim: Simulation): void {
    this.sim = sim;
  }

  preload(): void {
    this.load.image('city_skyline', 'assets/backgrounds/city_skyline.png');
    this.load.image('crop_lettuce', 'assets/sprites/crop_lettuce.png');
    this.load.image('crop_basil', 'assets/sprites/crop_basil.png');
    this.load.image('crop_strawberry', 'assets/sprites/crop_strawberry.png');
    this.load.image('crop_wheat', 'assets/sprites/crop_wheat.png');
    this.load.image('crop_rice', 'assets/sprites/crop_rice.png');
    this.load.image('delivery_drone', 'assets/sprites/delivery_drone.png');
    this.load.image('rooftop_solar', 'assets/sprites/rooftop_solar.png');
    this.load.image('rooftop_rainwater', 'assets/sprites/rooftop_rainwater.png');
    this.load.image('rooftop_classroom', 'assets/sprites/rooftop_classroom.png');
  }

  create(): void {
    this.slotVisuals.clear();
    this.rooftopSprites.clear();
    this.mistParticles = [];
    this.mistTimer = 0;
    this.pulseTime = 0;

    this.bgImage = this.add.image(0, 0, 'city_skyline').setOrigin(0.5, 0.5).setDepth(0);
    this.worldGraphics = this.add.graphics().setDepth(2);
    this.fxGraphics = this.add.graphics().setDepth(6);

    this.towerTitleText = this.add
      .text(0, 0, 'AEROPONIC GLASS TOWER', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#ff7bc0',
        stroke: '#04121c',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 1)
      .setDepth(8);

    this.fieldTitleText = this.add
      .text(0, 0, 'SUNLIT REGENERATIVE FIELD (0 kW)', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#fcd34d',
        stroke: '#04121c',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 1)
      .setDepth(8);

    this.rooftopLabel = this.add
      .text(0, 0, 'ROOFTOP MODULE BAY', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#34d399',
        stroke: '#04121c',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(8);

    // Create rooftop module sprites
    (['solar', 'rainwater', 'classroom'] as RooftopModuleId[]).forEach((modId) => {
      const sprite = this.add
        .image(0, 0, ROOFTOP_MODULES[modId].spriteKey)
        .setOrigin(0.5, 1)
        .setDepth(5)
        .setVisible(false);
      this.rooftopSprites.set(modId, sprite);
    });

    // Create slot visuals for all 5 farm slots
    for (const slot of this.sim.slots) {
      const cropSprite = this.add
        .image(0, 0, 'crop_lettuce')
        .setOrigin(0.5, 1)
        .setDepth(5)
        .setVisible(false);

      const labelText = this.add
        .text(0, 0, slot.label, {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: '12px',
          fontStyle: 'bold',
          color: '#f0fdfa',
          stroke: '#04121c',
          strokeThickness: 3,
        })
        .setOrigin(0, 0)
        .setDepth(8);

      const statusText = this.add
        .text(0, 0, '', {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: '11px',
          color: '#a7f3d0',
          stroke: '#04121c',
          strokeThickness: 3,
        })
        .setOrigin(1, 0)
        .setDepth(8);

      const readyBadge = this.add
        .text(0, 0, 'HARVEST!', {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: '13px',
          fontStyle: 'bold',
          color: '#031510',
          backgroundColor: '#34d399',
          padding: { x: 8, y: 3 },
        })
        .setOrigin(0.5, 0.5)
        .setDepth(9)
        .setVisible(false);

      const hitZone = this.add
        .zone(0, 0, 100, 80)
        .setOrigin(0, 0)
        .setInteractive({ useHandCursor: true })
        .setDepth(10);

      hitZone.on('pointerdown', () => {
        if (this.sim.screen !== 'playing') return;
        const current = this.sim.slots.find((s) => s.id === slot.id);
        if (!current) return;
        if (!current.unlocked) {
          this.sim.selectSlot(slot.id);
          return;
        }
        if (current.cropId && current.growth >= 1) {
          this.sim.harvestSlot(slot.id);
        } else {
          this.sim.selectSlot(slot.id);
          this.sim.emit('sfx', 'click');
        }
      });

      this.slotVisuals.set(slot.id, {
        slotId: slot.id,
        rect: new Phaser.Geom.Rectangle(),
        hitZone,
        cropSprite,
        labelText,
        statusText,
        readyBadge,
      });
    }

    this.onStateChangedBound = (snap) => this.syncFromState(snap);
    this.onHarvestedBound = (payload) => this.spawnDeliveryDrone(payload);
    this.onSchoolVisitBound = () => this.spawnSchoolCelebration();

    this.sim.on('stateChanged', this.onStateChangedBound);
    this.sim.on('harvested', this.onHarvestedBound);
    this.sim.on('schoolVisit', this.onSchoolVisitBound);

    this.scale.on('resize', this.handleResize, this);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.handleResize, this);
      if (this.onStateChangedBound) this.sim.off('stateChanged', this.onStateChangedBound);
      if (this.onHarvestedBound) this.sim.off('harvested', this.onHarvestedBound);
      if (this.onSchoolVisitBound) this.sim.off('schoolVisit', this.onSchoolVisitBound);
    });

    this.layoutWorld(this.scale.width, this.scale.height);
    this.syncFromState(this.sim.getSnapshot());
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    this.layoutWorld(gameSize.width, gameSize.height);
    this.syncFromState(this.sim.getSnapshot());
  }

  private layoutWorld(w: number, h: number): void {
    if (!this.bgImage) return;

    // Cover-scale city skyline
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bgImage.setPosition(w * 0.5, h * 0.5).setScale(bgScale);

    // Safe vertical band between top HUD bar and bottom dock
    const compact = h < 520 || w < 860;
    const topMargin = compact ? 64 : 96;
    const bottomMargin = compact ? 116 : 158;
    const usableH = Math.max(150, h - topMargin - bottomMargin);

    // Glass Tower on left-center (roughly 46% width)
    const towerW = Math.min(440, Math.max(230, w * 0.42));
    const rooftopH = Math.max(46, usableH * 0.17);
    const towerBodyH = Math.max(120, usableH - rooftopH);
    const towerX = Math.max(18, w * 0.06);
    const rooftopY = topMargin;
    const towerY = rooftopY + rooftopH;

    this.rooftopRect.setTo(towerX, rooftopY, towerW, rooftopH);
    this.towerRect.setTo(towerX, towerY, towerW, towerBodyH);

    this.towerTitleText.setPosition(towerX + towerW * 0.5, rooftopY - 4);
    this.rooftopLabel.setPosition(towerX + towerW * 0.5, rooftopY + rooftopH * 0.5);

    // Position rooftop modules across the roof bay
    const modIds: RooftopModuleId[] = ['solar', 'rainwater', 'classroom'];
    modIds.forEach((modId, idx) => {
      const sprite = this.rooftopSprites.get(modId);
      if (!sprite) return;
      const mx = towerX + (towerW / 3) * (idx + 0.5);
      const my = towerY + 4;
      const targetH = Math.min(rooftopH * 1.05, 86);
      const scale = targetH / 256;
      sprite.setPosition(mx, my).setScale(scale);
    });

    // Indoor Floors (3 stacked from top floor-3 down to floor-1)
    const floorGap = compact ? 5 : 8;
    const floorH = (towerBodyH - floorGap * 4) / 3;
    const floorIds = ['floor-3', 'floor-2', 'floor-1']; // top to bottom
    floorIds.forEach((id, idx) => {
      const vis = this.slotVisuals.get(id);
      if (!vis) return;
      const fx = towerX + 16;
      const fw = towerW - 32;
      const fy = towerY + floorGap + idx * (floorH + floorGap);
      vis.rect.setTo(fx, fy, fw, floorH);
      vis.hitZone.setPosition(fx, fy).setSize(fw, floorH);
      vis.labelText.setPosition(fx + 8, fy + 6);
      vis.statusText.setPosition(fx + fw - 8, fy + 6);
      vis.readyBadge.setPosition(fx + fw * 0.5, fy + floorH * 0.45);
    });

    // Sunlit Regenerative Field on the right side
    const fieldX = towerX + towerW + Math.max(20, w * 0.045);
    const fieldW = Math.max(180, w - fieldX - Math.max(18, w * 0.04));
    const fieldH = Math.max(100, towerBodyH * 0.56);
    const fieldY = towerY + towerBodyH - fieldH;
    this.fieldRect.setTo(fieldX, fieldY, fieldW, fieldH);
    this.fieldTitleText.setPosition(fieldX + fieldW * 0.5, fieldY - 8);

    // 2 Outdoor Plots side-by-side
    const plotGap = compact ? 10 : 16;
    const plotW = (fieldW - plotGap) / 2;
    const plotIds = ['plot-1', 'plot-2'];
    plotIds.forEach((id, idx) => {
      const vis = this.slotVisuals.get(id);
      if (!vis) return;
      const px = fieldX + idx * (plotW + plotGap);
      const py = fieldY;
      vis.rect.setTo(px, py, plotW, fieldH);
      vis.hitZone.setPosition(px, py).setSize(plotW, fieldH);
      vis.labelText.setPosition(px + 8, py + 6);
      vis.statusText.setPosition(px + plotW - 8, py + 6);
      vis.readyBadge.setPosition(px + plotW * 0.5, py + fieldH * 0.42);
    });
  }

  private syncFromState(snap: SimStateSnapshot): void {
    if (!this.worldGraphics) return;

    // Show unlocked rooftop modules
    let anyModule = false;
    (['solar', 'rainwater', 'classroom'] as RooftopModuleId[]).forEach((modId) => {
      const sprite = this.rooftopSprites.get(modId);
      const unlocked = snap.unlockedModules.includes(modId);
      if (unlocked) anyModule = true;
      sprite?.setVisible(unlocked);
    });
    this.rooftopLabel.setVisible(!anyModule);

    // Update each slot sprite and text
    for (const slot of snap.slots) {
      const vis = this.slotVisuals.get(slot.id);
      if (!vis) continue;
      const r = vis.rect;

      if (!slot.unlocked) {
        vis.cropSprite.setVisible(false);
        vis.readyBadge.setVisible(false);
        vis.statusText.setText(`LOCKED (${slot.unlockCost}c)`).setColor('#f59e0b');
        continue;
      }

      if (slot.cropId) {
        const crop = CROPS[slot.cropId];
        if (vis.cropSprite.texture.key !== crop.spriteKey) {
          vis.cropSprite.setTexture(crop.spriteKey);
        }
        const maxSpriteH = r.height * (slot.type === 'indoor' ? 0.68 : 0.72);
        const growthScale = 0.42 + 0.58 * slot.growth;
        const baseScale = Math.min(maxSpriteH / 256, (r.width * 0.68) / 256);
        vis.cropSprite
          .setVisible(true)
          .setPosition(r.centerX, r.bottom - (slot.type === 'indoor' ? 8 : 12))
          .setScale(baseScale * growthScale);

        const pct = Math.round(slot.growth * 100);
        if (slot.type === 'indoor') {
          const kw = Math.round(crop.baseKwIndoor * SPECTRUMS[slot.spectrum].kwMult);
          vis.statusText
            .setText(`${crop.shortName} ${pct}% • ${kw}kW`)
            .setColor(slot.isMismatch ? '#fbbf24' : '#a7f3d0');
        } else {
          vis.statusText
            .setText(`${crop.shortName} ${pct}% • 0kW Sun`)
            .setColor(slot.isMismatch ? '#fbbf24' : '#fde68a');
        }
        vis.readyBadge.setVisible(slot.growth >= 1);
      } else {
        vis.cropSprite.setVisible(false);
        vis.readyBadge.setVisible(false);
        vis.statusText
          .setText(slot.type === 'indoor' ? `Empty • Pump ${Math.round(slot.pumpHealth)}%` : 'Empty • Sunlit Soil')
          .setColor('#99cbd4');
      }
    }

    this.drawArchitecture(snap);
  }

  private drawArchitecture(snap: SimStateSnapshot): void {
    const g = this.worldGraphics;
    g.clear();

    const tr = this.towerRect;
    const rr = this.rooftopRect;

    // Warm golden sunlight rays falling onto the right-side outdoor field
    const fr = this.fieldRect;
    g.fillStyle(0xfef08a, 0.08);
    g.beginPath();
    g.moveTo(this.scale.width * 0.96, 0);
    g.lineTo(this.scale.width * 0.72, 0);
    g.lineTo(fr.x - 10, fr.bottom);
    g.lineTo(fr.right + 16, fr.bottom);
    g.closePath();
    g.fillPath();

    // Rooftop bay frame
    g.fillStyle(0x071a26, 0.55);
    g.fillRoundedRect(rr.x, rr.y, rr.width, rr.height, { tl: 12, tr: 12, bl: 0, br: 0 });
    g.lineStyle(2, 0x34d399, 0.6);
    g.strokeRoundedRect(rr.x, rr.y, rr.width, rr.height, { tl: 12, tr: 12, bl: 0, br: 0 });

    // Main Glass Tower outer shell
    g.fillStyle(0x061824, 0.82);
    g.fillRoundedRect(tr.x, tr.y, tr.width, tr.height, { tl: 0, tr: 0, bl: 10, br: 10 });
    g.lineStyle(3, snap.isBrownout ? 0xef4444 : 0x22d3ee, 0.85);
    g.strokeRoundedRect(tr.x, tr.y, tr.width, tr.height, { tl: 0, tr: 0, bl: 10, br: 10 });

    // Vertical Emerald Aeroponic Water Pipes on left & right tower columns
    g.fillStyle(0x10b981, 0.85);
    g.fillRect(tr.x + 5, tr.y + 4, 6, tr.height - 8);
    g.fillRect(tr.right - 11, tr.y + 4, 6, tr.height - 8);

    // Draw each slot interior
    for (const slot of snap.slots) {
      const vis = this.slotVisuals.get(slot.id);
      if (!vis) continue;
      const r = vis.rect;
      const selected = snap.selectedSlotId === slot.id;

      if (slot.type === 'indoor') {
        this.drawIndoorFloor(g, slot, r, selected, snap.isBrownout);
      } else {
        this.drawOutdoorPlot(g, slot, r, selected);
      }
    }
  }

  private drawIndoorFloor(
    g: Phaser.GameObjects.Graphics,
    slot: FarmSlot,
    r: Phaser.Geom.Rectangle,
    selected: boolean,
    isBrownout: boolean
  ): void {
    // Glass interior chamber
    g.fillStyle(slot.unlocked ? 0x0b2535 : 0x05111a, slot.unlocked ? 0.86 : 0.72);
    g.fillRoundedRect(r.x, r.y, r.width, r.height, 8);

    if (slot.unlocked) {
      const spec = SPECTRUMS[slot.spectrum];
      const ledActive = Boolean(slot.cropId);
      const ledAlpha = !ledActive ? 0.22 : slot.spectrum === 'dim' ? 0.2 : isBrownout ? 0.25 : 0.75;

      // Glowing Neon-Magenta / Spectrum LED light bar across ceiling
      g.fillStyle(spec.glowColor, ledAlpha);
      g.fillRect(r.x + 12, r.y + 2, r.width - 24, 5);

      // Soft downward LED glow cone
      if (ledActive) {
        g.fillStyle(spec.glowColor, slot.spectrum === 'dim' ? 0.06 : 0.16);
        g.beginPath();
        g.moveTo(r.x + 14, r.y + 7);
        g.lineTo(r.right - 14, r.y + 7);
        g.lineTo(r.right - 4, r.bottom - 6);
        g.lineTo(r.x + 4, r.bottom - 6);
        g.closePath();
        g.fillPath();
      }

      // Aeroponic floor bench
      g.fillStyle(0x164e63, 0.9);
      g.fillRect(r.x + 8, r.bottom - 9, r.width - 16, 6);

      // Growth progress bar along bottom edge
      if (slot.cropId) {
        const barW = (r.width - 16) * slot.growth;
        g.fillStyle(slot.growth >= 1 ? 0x34d399 : 0xff2e93, 0.95);
        g.fillRect(r.x + 8, r.bottom - 5, barW, 4);
      }

      // Pump health bar on left vertical edge
      const pumpColor = slot.pumpHealth < 40 ? 0xef4444 : slot.pumpHealth < 70 ? 0xf59e0b : 0x10b981;
      const pH = (r.height - 28) * (slot.pumpHealth / 100);
      g.fillStyle(0x0f172a, 0.8);
      g.fillRect(r.x + 3, r.y + 22, 4, r.height - 28);
      g.fillStyle(pumpColor, 0.95);
      g.fillRect(r.x + 3, r.bottom - 6 - pH, 4, pH);
    }

    // Selection border
    g.lineStyle(selected ? 3 : 1.5, selected ? 0x34d399 : slot.unlocked ? 0x22d3ee : 0x475569, selected ? 1 : 0.45);
    g.strokeRoundedRect(r.x, r.y, r.width, r.height, 8);
  }

  private drawOutdoorPlot(
    g: Phaser.GameObjects.Graphics,
    slot: FarmSlot,
    r: Phaser.Geom.Rectangle,
    selected: boolean
  ): void {
    // Translucent outdoor terrace frame
    g.fillStyle(0x1e293b, 0.48);
    g.fillRoundedRect(r.x, r.y, r.width, r.height, 10);

    // Rich regenerative soil bed at bottom
    const soilH = Math.max(24, r.height * 0.25);
    g.fillStyle(0x452719, 0.95);
    g.fillRoundedRect(r.x + 6, r.bottom - soilH - 4, r.width - 12, soilH, 6);
    g.lineStyle(2, 0x10b981, 0.5);
    g.strokeRoundedRect(r.x + 6, r.bottom - soilH - 4, r.width - 12, soilH, 6);

    // Growth progress bar
    if (slot.cropId) {
      const barW = (r.width - 16) * slot.growth;
      g.fillStyle(slot.growth >= 1 ? 0x34d399 : 0xfbbf24, 0.95);
      g.fillRect(r.x + 8, r.bottom - 6, barW, 4);
    }

    g.lineStyle(selected ? 3 : 1.5, selected ? 0xfcd34d : 0xf59e0b, selected ? 1 : 0.55);
    g.strokeRoundedRect(r.x, r.y, r.width, r.height, 10);
  }

  private spawnDeliveryDrone(payload: HarvestEventPayload): void {
    const vis = this.slotVisuals.get(payload.slotId);
    const startX = vis ? vis.rect.centerX : this.towerRect.centerX;
    const startY = vis ? vis.rect.centerY : this.towerRect.centerY;

    const drone = this.add
      .image(startX, startY, 'delivery_drone')
      .setDepth(15)
      .setScale(0.36);

    this.tweens.add({
      targets: drone,
      x: this.scale.width + 90,
      y: Math.max(50, startY - 90),
      duration: 1850,
      ease: 'Sine.easeInOut',
      onComplete: () => drone.destroy(),
    });

    // Floating harvest readout
    const floatText = this.add
      .text(startX, startY - 12, `+${payload.calories} Food  +${payload.credits}c`, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: payload.isMismatch ? '#fcd34d' : '#34d399',
        stroke: '#03121a',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(16);

    this.tweens.add({
      targets: floatText,
      y: startY - 64,
      alpha: 0,
      duration: 1350,
      ease: 'Cubic.easeOut',
      onComplete: () => floatText.destroy(),
    });
  }

  private spawnSchoolCelebration(): void {
    const cx = this.towerRect.centerX;
    const cy = this.towerRect.centerY;
    for (let i = 0; i < 6; i++) {
      const badge = this.add
        .text(cx + Phaser.Math.Between(-90, 90), cy + Phaser.Math.Between(-40, 40), '+Sat', {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: '14px',
          fontStyle: 'bold',
          color: '#f9a8d4',
          stroke: '#04121c',
          strokeThickness: 3,
        })
        .setOrigin(0.5)
        .setDepth(16);

      this.tweens.add({
        targets: badge,
        y: badge.y - 68,
        alpha: 0,
        duration: 1200 + i * 110,
        ease: 'Quad.easeOut',
        onComplete: () => badge.destroy(),
      });
    }
  }

  update(_time: number, delta: number): void {
    const dt = delta / 1000;
    this.pulseTime += dt;

    // Advance simulation smoothly during gameplay
    this.sim.tick(dt);

    // Subtle pulsing on READY harvest badges
    const pulseScale = 1 + Math.sin(this.pulseTime * 6) * 0.07;
    for (const vis of this.slotVisuals.values()) {
      if (vis.readyBadge.visible) {
        vis.readyBadge.setScale(pulseScale);
      }
    }

    // Ambient aeroponic emerald mist particles inside active indoor floors
    this.mistTimer += dt;
    if (this.mistTimer >= 0.14) {
      this.mistTimer = 0;
      for (const slot of this.sim.slots) {
        if (slot.type === 'indoor' && slot.unlocked && slot.cropId && slot.growth < 1) {
          const vis = this.slotVisuals.get(slot.id);
          if (vis && this.mistParticles.length < 48) {
            this.mistParticles.push({
              x: vis.rect.x + 18 + Math.random() * (vis.rect.width - 36),
              y: vis.rect.bottom - 16,
              vx: (Math.random() - 0.5) * 14,
              vy: -16 - Math.random() * 14,
              alpha: 0.72,
              size: 2.5 + Math.random() * 2.5,
              color: 0x34d399,
            });
          }
        }
      }
    }

    this.fxGraphics.clear();
    for (let i = this.mistParticles.length - 1; i >= 0; i--) {
      const p = this.mistParticles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.alpha -= dt * 0.75;
      if (p.alpha <= 0) {
        this.mistParticles.splice(i, 1);
        continue;
      }
      this.fxGraphics.fillStyle(p.color, p.alpha);
      this.fxGraphics.fillCircle(p.x, p.y, p.size);
    }
  }
}
