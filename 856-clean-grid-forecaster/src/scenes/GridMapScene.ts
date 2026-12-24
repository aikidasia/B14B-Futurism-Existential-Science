import Phaser from 'phaser';
import { CITY_HUBS, ENERGY_SOURCES } from '../data/energyData';
import type { GridSim } from '../sim/gridSim';
import type { EnergySourceId, GridSlotState } from '../types';

interface SlotVisual {
  slotId: string;
  container: Phaser.GameObjects.Container;
  ring: Phaser.GameObjects.Graphics;
  sprite: Phaser.GameObjects.Image;
  badgeBg: Phaser.GameObjects.Graphics;
  badgeText: Phaser.GameObjects.Text;
  bonusText: Phaser.GameObjects.Text;
  chargeBar: Phaser.GameObjects.Graphics;
  hitZone: Phaser.GameObjects.Zone;
}

interface CityVisual {
  id: string;
  container: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Image;
  labelBg: Phaser.GameObjects.Graphics;
  labelText: Phaser.GameObjects.Text;
  warnText: Phaser.GameObjects.Text;
}

interface LinePulse {
  slotId: string;
  cityIdx: number;
  t: number;
  speed: number;
}

export class GridMapScene extends Phaser.Scene {
  private sim!: GridSim;
  private onSlotClicked!: (slotId: string) => void;
  private getSelectedBuildSource!: () => EnergySourceId | null;

  private mapImage!: Phaser.GameObjects.Image;
  private nightOverlay!: Phaser.GameObjects.Rectangle;
  private linesGraphics!: Phaser.GameObjects.Graphics;
  private pulseGraphics!: Phaser.GameObjects.Graphics;

  private slotVisuals: Map<string, SlotVisual> = new Map();
  private cityVisuals: CityVisual[] = [];
  private pulses: LinePulse[] = [];

  private hoveredSlotId: string | null = null;
  private selectedSlotId: string | null = null;

  // Map transform bounds in screen pixels
  private mapX = 0;
  private mapY = 0;
  private mapW = 1280;
  private mapH = 640;
  private spriteScale = 0.34;
  private pulsePhase = 0;

  constructor() {
    super({ key: 'GridMapScene' });
  }

  public bindExternal(
    sim: GridSim,
    onSlotClicked: (slotId: string) => void,
    getSelectedBuildSource: () => EnergySourceId | null
  ): void {
    this.sim = sim;
    this.onSlotClicked = onSlotClicked;
    this.getSelectedBuildSource = getSelectedBuildSource;
  }

  public setSelectedSlot(slotId: string | null): void {
    this.selectedSlotId = slotId;
    this.syncSlots();
  }

  public setDragHoverScreenPos(clientX: number | null, clientY: number | null): string | null {
    if (clientX === null || clientY === null) {
      if (this.hoveredSlotId !== null) {
        this.hoveredSlotId = null;
        this.syncSlots();
      }
      return null;
    }

    const canvas = this.game.canvas;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    let closestId: string | null = null;
    let closestDist = Math.max(54, this.mapW * 0.068);

    for (const slot of this.sim.slots) {
      const sx = this.mapX + slot.nx * this.mapW;
      const sy = this.mapY + slot.ny * this.mapH;
      const d = Math.hypot(x - sx, y - sy);
      if (d < closestDist) {
        closestDist = d;
        closestId = slot.id;
      }
    }

    if (closestId !== this.hoveredSlotId) {
      this.hoveredSlotId = closestId;
      this.syncSlots();
    }
    return closestId;
  }

  public preload(): void {
    this.load.image('national_map', 'assets/backgrounds/national_map.png');
    this.load.image('city', 'assets/sprites/city.png');
    for (const def of Object.values(ENERGY_SOURCES)) {
      this.load.image(def.spriteKey, def.spritePath);
    }
  }

  public create(): void {
    this.slotVisuals.clear();
    this.cityVisuals = [];
    this.pulses = [];
    this.hoveredSlotId = null;
    this.selectedSlotId = null;

    this.cameras.main.setBackgroundColor('#86bac8');

    this.mapImage = this.add.image(0, 0, 'national_map').setOrigin(0, 0).setDepth(0);

    // Transmission lines & animated power flow pulses
    this.linesGraphics = this.add.graphics().setDepth(2);
    this.pulseGraphics = this.add.graphics().setDepth(3);

    // Create City Hubs
    for (const city of CITY_HUBS) {
      const container = this.add.container(0, 0).setDepth(5);
      const sprite = this.add.image(0, 0, 'city').setOrigin(0.5, 0.56);
      const labelBg = this.add.graphics();
      const labelText = this.add
        .text(0, 32, city.name, {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: '12px',
          color: '#ffffff',
        })
        .setOrigin(0.5, 0.5);
      const warnText = this.add
        .text(0, -34, '⚡ BLACKOUT', {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: '11px',
          color: '#ffffff',
          backgroundColor: '#e11d48',
          padding: { x: 5, y: 2 },
        })
        .setOrigin(0.5, 0.5)
        .setVisible(false);

      container.add([sprite, labelBg, labelText, warnText]);
      this.cityVisuals.push({ id: city.id, container, sprite, labelBg, labelText, warnText });
    }

    // Create Grid Slots
    for (const slot of this.sim.slots) {
      const container = this.add.container(0, 0).setDepth(6);
      const ring = this.add.graphics();
      const sprite = this.add.image(0, 0, 'nuclear').setOrigin(0.5, 0.58).setVisible(false);
      const chargeBar = this.add.graphics();
      const badgeBg = this.add.graphics();
      const badgeText = this.add
        .text(0, 30, '', {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: '11px',
          color: '#ffffff',
        })
        .setOrigin(0.5, 0.5);
      const bonusText = this.add
        .text(0, -24, slot.bonusLabel ?? '', {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: '10px',
          color: '#0f172a',
          backgroundColor: 'rgba(248, 250, 252, 0.9)',
          padding: { x: 5, y: 2 },
        })
        .setOrigin(0.5, 0.5);

      const hitZone = this.add
        .zone(0, 0, 74, 74)
        .setOrigin(0.5, 0.5)
        .setInteractive({ useHandCursor: true });

      hitZone.on('pointerover', () => {
        this.hoveredSlotId = slot.id;
        this.syncSlots();
      });
      hitZone.on('pointerout', () => {
        if (this.hoveredSlotId === slot.id) {
          this.hoveredSlotId = null;
          this.syncSlots();
        }
      });
      hitZone.on('pointerdown', () => {
        this.onSlotClicked(slot.id);
      });

      container.add([ring, sprite, chargeBar, badgeBg, badgeText, bonusText, hitZone]);
      this.slotVisuals.set(slot.id, {
        slotId: slot.id,
        container,
        ring,
        sprite,
        badgeBg,
        badgeText,
        bonusText,
        chargeBar,
        hitZone,
      });

      // Seed 2 flowing energy pulses per slot toward nearest city
      const nearestCityIdx = this.findNearestCityIndex(slot.nx, slot.ny);
      this.pulses.push(
        { slotId: slot.id, cityIdx: nearestCityIdx, t: Math.random(), speed: 0.45 },
        { slotId: slot.id, cityIdx: nearestCityIdx, t: (Math.random() + 0.5) % 1, speed: 0.45 }
      );
    }

    // Subtle day/night tint overlay above map & buildings
    this.nightOverlay = this.add
      .rectangle(0, 0, this.scale.width, this.scale.height, 0x0f172a, 0)
      .setOrigin(0, 0)
      .setDepth(8);

    this.layoutMap(this.scale.width, this.scale.height);
    this.syncSlots();

    const onResize = (gameSize: Phaser.Structs.Size) => {
      this.layoutMap(gameSize.width, gameSize.height);
      this.syncSlots();
    };
    this.scale.on('resize', onResize);

    const onSimUpdated = () => {
      this.syncSlots();
    };
    this.sim.on('updated', onSimUpdated);

    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
      this.sim.off('updated', onSimUpdated);
    });
  }

  private findNearestCityIndex(nx: number, ny: number): number {
    let bestIdx = 0;
    let bestD = Infinity;
    CITY_HUBS.forEach((c, i) => {
      const d = Math.hypot(c.nx - nx, c.ny - ny);
      if (d < bestD) {
        bestD = d;
        bestIdx = i;
      }
    });
    return bestIdx;
  }

  private layoutMap(vw: number, vh: number): void {
    // Reserve breathing room for top HUD and bottom dock
    const isPortrait = vh > vw;
    const isShortLandscape = vh <= 460;
    const topPad = isPortrait ? 205 : isShortLandscape ? 86 : 108;
    const bottomPad = isPortrait ? 132 : isShortLandscape ? 88 : 112;
    const availW = Math.max(300, vw);
    const availH = Math.max(200, vh - topPad - bottomPad);

    const texW = 2048;
    const texH = 1024;
    const aspect = texW / texH;

    // Fit map cleanly inside available viewport with generous framing
    let targetW = availW * (isPortrait ? 1.16 : 0.96);
    let targetH = targetW / aspect;

    if (targetH > availH * 1.06) {
      targetH = availH * 1.06;
      targetW = targetH * aspect;
    }

    this.mapW = targetW;
    this.mapH = targetH;
    this.mapX = (vw - targetW) * 0.5;
    this.mapY = topPad + (availH - targetH) * 0.5;

    this.mapImage.setPosition(this.mapX, this.mapY).setDisplaySize(this.mapW, this.mapH);
    this.nightOverlay.setSize(vw, vh);

    this.spriteScale = Phaser.Math.Clamp(this.mapW / 3200, 0.16, 0.38);
    const labelFontSize = this.mapW < 600 ? '9px' : '11px';

    // Position cities
    CITY_HUBS.forEach((city, idx) => {
      const vis = this.cityVisuals[idx];
      if (!vis) return;
      const cx = this.mapX + city.nx * this.mapW;
      const cy = this.mapY + city.ny * this.mapH;
      vis.container.setPosition(cx, cy);
      vis.sprite.setScale(this.spriteScale * 1.12);
      vis.labelText.setFontSize(this.mapW < 600 ? '10px' : '12px');

      const labelY = Math.round(this.spriteScale * 110);
      vis.labelText.setPosition(0, labelY);
      vis.warnText.setPosition(0, -labelY);

      vis.labelBg.clear();
      const tw = vis.labelText.width + 10;
      vis.labelBg.fillStyle(0x0f172a, 0.85);
      vis.labelBg.fillRoundedRect(-tw / 2, labelY - 8, tw, 16, 5);
    });

    // Position grid slots
    for (const slot of this.sim.slots) {
      const vis = this.slotVisuals.get(slot.id);
      if (!vis) continue;
      const sx = this.mapX + slot.nx * this.mapW;
      const sy = this.mapY + slot.ny * this.mapH;
      vis.container.setPosition(sx, sy);
      vis.sprite.setScale(this.spriteScale);
      vis.badgeText.setFontSize(labelFontSize);
      vis.bonusText.setFontSize(this.mapW < 600 ? '8px' : '10px');

      const badgeY = Math.round(this.spriteScale * 105);
      vis.badgeText.setPosition(0, badgeY);
      vis.bonusText.setPosition(0, -Math.round(this.spriteScale * 92));
      const hitSize = Math.max(54, Math.round(this.spriteScale * 230));
      vis.hitZone.setSize(hitSize, hitSize);
    }

    this.drawTransmissionLines();
  }

  private drawTransmissionLines(): void {
    this.linesGraphics.clear();
    for (const slot of this.sim.slots) {
      const sx = this.mapX + slot.nx * this.mapW;
      const sy = this.mapY + slot.ny * this.mapH;
      const city = CITY_HUBS[this.findNearestCityIndex(slot.nx, slot.ny)];
      const cx = this.mapX + city.nx * this.mapW;
      const cy = this.mapY + city.ny * this.mapH;

      const active = slot.installed !== null;
      const color = active
        ? Phaser.Display.Color.HexStringToColor(ENERGY_SOURCES[slot.installed!].color).color
        : 0x334155;

      this.linesGraphics.lineStyle(active ? 3 : 2, color, active ? 0.55 : 0.25);
      this.linesGraphics.beginPath();
      this.linesGraphics.moveTo(sx, sy);
      this.linesGraphics.lineTo(cx, cy);
      this.linesGraphics.strokePath();
    }
  }

  public syncSlots(): void {
    if (!this.sim || !this.scene.isActive()) return;
    this.drawTransmissionLines();

    const buildSelected = this.getSelectedBuildSource();

    for (const slot of this.sim.slots) {
      const vis = this.slotVisuals.get(slot.id);
      if (!vis) continue;

      const isHovered = this.hoveredSlotId === slot.id;
      const isSelected = this.selectedSlotId === slot.id;
      const r = Math.max(22, Math.round(this.spriteScale * 98));

      vis.ring.clear();
      vis.chargeBar.clear();
      vis.badgeBg.clear();

      if (slot.installed) {
        const def = ENERGY_SOURCES[slot.installed];
        vis.sprite.setTexture(def.spriteKey).setVisible(true);
        vis.bonusText.setVisible(false);

        const ringColor = isSelected ? 0x38bdf8 : isHovered ? 0xfef08a : Phaser.Display.Color.HexStringToColor(def.color).color;
        vis.ring.lineStyle(isSelected || isHovered ? 3.5 : 2, ringColor, isSelected || isHovered ? 0.95 : 0.65);
        vis.ring.strokeEllipse(0, 6, r * 2.15, r * 1.22);

        let label = `${slot.currentOutputGW.toFixed(1)} GW`;
        if (slot.installed === 'battery') {
          const cap = (def.storageGWh ?? 42) * (slot.upgraded ? 1.5 : 1.0);
          const pct = Math.round((slot.storedGWh / cap) * 100);
          label = `⚡ ${pct}%`;
          // Draw battery charge bar above sprite
          const bw = 44;
          const by = -Math.round(this.spriteScale * 105);
          vis.chargeBar.fillStyle(0x0f172a, 0.85);
          vis.chargeBar.fillRoundedRect(-bw / 2, by, bw, 7, 3);
          vis.chargeBar.fillStyle(0x10b981, 1);
          vis.chargeBar.fillRoundedRect(-bw / 2 + 1, by + 1, Math.max(2, (bw - 2) * (pct / 100)), 5, 2);
        } else if (slot.upgraded) {
          label = `★ ${label}`;
        }

        vis.badgeText.setText(label).setVisible(true);
        const tw = vis.badgeText.width + 12;
        const by = vis.badgeText.y;
        vis.badgeBg.fillStyle(0x0f172a, 0.88);
        vis.badgeBg.fillRoundedRect(-tw / 2, by - 9, tw, 18, 6);
        vis.badgeBg.lineStyle(1.2, Phaser.Display.Color.HexStringToColor(def.color).color, 0.9);
        vis.badgeBg.strokeRoundedRect(-tw / 2, by - 9, tw, 18, 6);
      } else {
        vis.sprite.setVisible(false);
        vis.badgeText.setText('+ Slot').setVisible(true);

        const highlight = isHovered || buildSelected !== null;
        vis.ring.fillStyle(highlight ? 0x38bdf8 : 0x0f172a, highlight ? 0.32 : 0.22);
        vis.ring.fillEllipse(0, 4, r * 1.85, r * 1.1);
        vis.ring.lineStyle(highlight ? 3 : 2, highlight ? 0x38bdf8 : 0xf8fafc, highlight ? 0.95 : 0.75);
        vis.ring.strokeEllipse(0, 4, r * 1.85, r * 1.1);

        vis.bonusText.setVisible(Boolean(slot.bonusLabel));

        const tw = vis.badgeText.width + 10;
        const by = vis.badgeText.y;
        vis.badgeBg.fillStyle(0x0f172a, 0.75);
        vis.badgeBg.fillRoundedRect(-tw / 2, by - 8, tw, 16, 6);
      }
    }

    // Update city blackout warnings
    const isBlackout = this.sim.metrics.isBlackout;
    for (const c of this.cityVisuals) {
      c.warnText.setVisible(isBlackout);
      if (isBlackout) {
        c.sprite.setTint(0x94a3b8);
      } else {
        c.sprite.clearTint();
      }
    }
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.1);
    this.pulsePhase += dt;

    // Step simulation on live play
    this.sim.step(dt);

    // Day/Night ambient lighting tint
    const clock = this.sim.metrics.clockHour;
    let nightAlpha = 0;
    let tintColor = 0x0f172a;
    if (clock >= 19.5 || clock < 5.5) {
      nightAlpha = 0.28;
      tintColor = 0x0b1530;
    } else if (clock >= 17.5 && clock < 19.5) {
      // Sunset warm amber-indigo transition
      const t = (clock - 17.5) / 2.0;
      nightAlpha = t * 0.26;
      tintColor = t < 0.5 ? 0x9a3412 : 0x1e1b4b;
    } else if (clock >= 5.5 && clock < 7.5) {
      const t = 1 - (clock - 5.5) / 2.0;
      nightAlpha = t * 0.24;
      tintColor = 0x1e293b;
    }
    this.nightOverlay.setFillStyle(tintColor, nightAlpha);

    // Animate energy pulses along transmission lines
    this.pulseGraphics.clear();
    const slotById = new Map<string, GridSlotState>();
    for (const s of this.sim.slots) slotById.set(s.id, s);

    for (const p of this.pulses) {
      const slot = slotById.get(p.slotId);
      if (!slot || !slot.installed) continue;

      const output = slot.currentOutputGW;
      if (Math.abs(output) < 0.1) continue;

      const dir = output >= 0 ? 1 : -1;
      const spd = 0.35 + Math.min(1.0, Math.abs(output) / 16) * 0.45;
      p.t = (p.t + dir * spd * dt + 1) % 1;

      const sx = this.mapX + slot.nx * this.mapW;
      const sy = this.mapY + slot.ny * this.mapH;
      const city = CITY_HUBS[p.cityIdx];
      const cx = this.mapX + city.nx * this.mapW;
      const cy = this.mapY + city.ny * this.mapH;

      const px = Phaser.Math.Linear(sx, cx, p.t);
      const py = Phaser.Math.Linear(sy, cy, p.t);

      const hex = ENERGY_SOURCES[slot.installed].color;
      const col = Phaser.Display.Color.HexStringToColor(hex).color;

      this.pulseGraphics.fillStyle(col, 0.95);
      this.pulseGraphics.fillCircle(px, py, 4.5);
      this.pulseGraphics.fillStyle(0xffffff, 0.85);
      this.pulseGraphics.fillCircle(px, py, 2);
    }

    // Flicker blackout warning badge
    if (this.sim.metrics.isBlackout) {
      const show = Math.sin(this.pulsePhase * 10) > -0.2;
      for (const c of this.cityVisuals) {
        c.warnText.setAlpha(show ? 1 : 0.35);
      }
    }
  }
}
