import Phaser from 'phaser';
import { NETWORK_LINKS, VAULT_CONFIGS } from '../data/content';
import type { Simulation } from '../systems/Simulation';
import type { FloatingCallout, VaultState } from '../types';

interface NodeVisual {
  id: string;
  container: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Image;
  ringGfx: Phaser.GameObjects.Graphics;
  nameText: Phaser.GameObjects.Text;
  statusText: Phaser.GameObjects.Text;
  barGfx: Phaser.GameObjects.Graphics;
  hitZone: Phaser.GameObjects.Zone;
}

interface Packet {
  from: string;
  to: string;
  t: number;
  speed: number;
}

export class MapScene extends Phaser.Scene {
  private sim!: Simulation;
  private mapBg!: Phaser.GameObjects.Image;
  private linkGfx!: Phaser.GameObjects.Graphics;
  private radarGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private nodeVisuals = new Map<string, NodeVisual>();
  private packets: Packet[] = [];
  private radarAngle = 0;
  private mapRect = { x: 0, y: 0, w: 1280, h: 720 };
  private snowSeeds: { x: number; y: number; speed: number; r: number }[] = [];
  private onResizeBound!: () => void;
  private onCalloutBound!: (c: FloatingCallout) => void;

  constructor() {
    super({ key: 'MapScene' });
  }

  public bindSimulation(sim: Simulation): void {
    this.sim = sim;
  }

  public preload(): void {
    this.load.image('world_map', 'assets/backgrounds/world_network_map.png');
    for (const cfg of VAULT_CONFIGS) {
      this.load.image(cfg.spriteKey, `assets/sprites/${cfg.spriteKey}.png`);
    }
  }

  public create(): void {
    this.nodeVisuals.clear();
    this.packets = [];
    this.snowSeeds = Array.from({ length: 48 }, () => ({
      x: Math.random(),
      y: Math.random(),
      speed: 0.08 + Math.random() * 0.14,
      r: 1.5 + Math.random() * 2.2,
    }));

    // Background map image
    this.mapBg = this.add.image(0, 0, 'world_map').setOrigin(0.5, 0.5).setDepth(0);

    // Network links & animated data packets layer
    this.linkGfx = this.add.graphics().setDepth(2);

    // Early Warning Radar sweep layer
    this.radarGfx = this.add.graphics().setDepth(3);

    // Disaster weather/storm FX layer
    this.fxGfx = this.add.graphics().setDepth(12);

    // Create interactive vault nodes
    for (const cfg of VAULT_CONFIGS) {
      const container = this.add.container(0, 0).setDepth(6);
      const ringGfx = this.add.graphics();
      const sprite = this.add.image(0, 0, cfg.spriteKey).setOrigin(0.5, 0.5);
      const barGfx = this.add.graphics();

      const nameText = this.add
        .text(0, 36, cfg.shortName, {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: '13px',
          fontStyle: 'bold',
          color: '#eaf7ff',
          backgroundColor: 'rgba(6, 20, 34, 0.86)',
          padding: { left: 6, right: 6, top: 2, bottom: 2 },
        })
        .setOrigin(0.5, 0);

      const statusText = this.add
        .text(0, 56, 'ONLINE', {
          fontFamily: '"Space Mono", monospace',
          fontSize: '10px',
          color: '#4ee39c',
          backgroundColor: 'rgba(6, 20, 34, 0.82)',
          padding: { left: 4, right: 4, top: 1, bottom: 1 },
        })
        .setOrigin(0.5, 0);

      const hitZone = this.add.zone(0, 8, 96, 96).setInteractive({ useHandCursor: true });
      hitZone.on('pointerdown', () => {
        if (this.sim) {
          this.sim.selectNode(cfg.id);
        }
      });

      container.add([ringGfx, sprite, barGfx, nameText, statusText, hitZone]);
      this.nodeVisuals.set(cfg.id, {
        id: cfg.id,
        container,
        sprite,
        ringGfx,
        nameText,
        statusText,
        barGfx,
        hitZone,
      });
    }

    // Create flowing energy/data packets along network links
    for (const link of NETWORK_LINKS) {
      this.packets.push({ from: link.from, to: link.to, t: Math.random(), speed: 0.22 + Math.random() * 0.14 });
      this.packets.push({ from: link.to, to: link.from, t: Math.random(), speed: 0.2 + Math.random() * 0.14 });
    }

    // Tap empty background to deselect node cleanly
    this.input.on('pointerdown', (_pointer: Phaser.Input.Pointer, currentlyOver: Phaser.GameObjects.GameObject[]) => {
      if (currentlyOver.length === 0 && this.sim && this.sim.screen === 'playing') {
        this.sim.selectNode(null);
      }
    });

    this.onResizeBound = () => this.layoutScene();
    this.scale.on('resize', this.onResizeBound);

    this.onCalloutBound = (c: FloatingCallout) => this.spawnCallout(c);
    if (this.sim) {
      this.sim.on('callout', this.onCalloutBound);
    }

    this.events.once('shutdown', () => {
      this.scale.off('resize', this.onResizeBound);
      if (this.sim) {
        this.sim.off('callout', this.onCalloutBound);
      }
    });

    this.layoutScene();
  }

  private getNodePosition(nx: number, ny: number): { x: number; y: number } {
    return {
      x: this.mapRect.x + nx * this.mapRect.w,
      y: this.mapRect.y + ny * this.mapRect.h,
    };
  }

  private lastInspectorOpen = false;

  private layoutScene(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    const isPortrait = h > w && w < 720;
    const inspectorOpen = Boolean(this.sim && this.sim.selectedNodeId);
    this.lastInspectorOpen = inspectorOpen;

    // Reserve clean safe margins for top HUD, banner, and open inspector
    const topReserve = isPortrait ? 248 : 108;
    const bottomReserve = isPortrait ? (inspectorOpen ? h * 0.45 : 34) : 28;
    const rightReserve = !isPortrait && inspectorOpen ? 356 : 24;
    const leftReserve = 24;
    const availW = Math.max(280, w - leftReserve - rightReserve);
    const availH = Math.max(190, h - topReserve - bottomReserve);

    const mapAspect = isPortrait ? 1.35 : 2.0;
    let nodeW = availW;
    let nodeH = nodeW / mapAspect;
    if (nodeH > availH) {
      nodeH = availH;
      nodeW = nodeH * mapAspect;
    }

    const centerX = leftReserve + availW * 0.5;
    const centerY = topReserve + availH * 0.5;

    // Cover full canvas subtly with world map background
    this.mapBg.setPosition(w * 0.5, h * 0.5);
    const bgScale = Math.max(w / 2048, h / 1024);
    this.mapBg.setScale(bgScale);

    this.mapRect = {
      x: centerX - nodeW * 0.5,
      y: centerY - nodeH * 0.5,
      w: nodeW,
      h: nodeH,
    };

    const nodeScale = isPortrait
      ? Phaser.Math.Clamp(Math.min(availW, availH) / 520, 0.48, 0.72)
      : Phaser.Math.Clamp(Math.min(availW, availH) / 620, 0.58, 1.0);
    for (const cfg of VAULT_CONFIGS) {
      const vis = this.nodeVisuals.get(cfg.id);
      if (!vis) continue;
      const pos = this.getNodePosition(cfg.nx, cfg.ny);
      vis.container.setPosition(pos.x, pos.y);
      vis.sprite.setScale(0.24 * nodeScale);
      vis.nameText.setFontSize(isPortrait ? '10px' : '13px');
      vis.nameText.setPosition(0, 31 * nodeScale);
      vis.statusText.setPosition(0, 48 * nodeScale);
      vis.hitZone.setSize(Math.max(64, 92 * nodeScale), Math.max(64, 92 * nodeScale));
    }
  }

  private spawnCallout(callout: FloatingCallout): void {
    const vis = this.nodeVisuals.get(callout.nodeId);
    if (!vis) return;
    const txt = this.add
      .text(vis.container.x, vis.container.y - 42, callout.text, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: callout.color,
        stroke: '#04101c',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(20);

    this.tweens.add({
      targets: txt,
      y: txt.y - 38,
      alpha: 0,
      duration: 1450,
      ease: 'Cubic.easeOut',
      onComplete: () => txt.destroy(),
    });
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.1);
    if (this.sim) {
      this.sim.step(dt);
      const inspectorOpen = Boolean(this.sim.selectedNodeId);
      if (inspectorOpen !== this.lastInspectorOpen) {
        this.layoutScene();
      }
    }

    this.radarAngle = (this.radarAngle + dt * (this.sim?.phase === 'warning' ? 2.4 : 0.75)) % (Math.PI * 2);

    this.drawLinksAndPackets(dt);
    this.drawRadarSweep();
    this.drawNodes();
    this.drawDisasterFx(dt);
  }

  private drawLinksAndPackets(dt: number): void {
    this.linkGfx.clear();
    if (!this.sim) return;

    const isStorm = this.sim.phase === 'impact' && this.sim.currentDisaster?.type === 'solar_storm';

    for (const link of NETWORK_LINKS) {
      const a = this.sim.getVault(link.from);
      const b = this.sim.getVault(link.to);
      if (!a || !b) continue;
      const pa = this.getNodePosition(a.nx, a.ny);
      const pb = this.getNodePosition(b.nx, b.ny);

      const frozen = a.powerState === 'frozen' || b.powerState === 'frozen';
      const strained = a.powerState === 'battery' || b.powerState === 'battery' || isStorm;

      const color = frozen ? 0xff5c6c : strained ? 0xffbe4f : 0x45d8f5;
      const alpha = frozen ? 0.25 : strained ? 0.55 : 0.42;

      this.linkGfx.lineStyle(2.2, color, alpha);
      this.linkGfx.beginPath();
      this.linkGfx.moveTo(pa.x, pa.y);
      this.linkGfx.lineTo(pb.x, pb.y);
      this.linkGfx.strokePath();
    }

    // Animate packets along active links
    for (const pkt of this.packets) {
      const a = this.sim.getVault(pkt.from);
      const b = this.sim.getVault(pkt.to);
      if (!a || !b) continue;
      if (a.powerState === 'frozen' || b.powerState === 'frozen') continue;

      pkt.t = (pkt.t + pkt.speed * dt) % 1;
      const pa = this.getNodePosition(a.nx, a.ny);
      const pb = this.getNodePosition(b.nx, b.ny);
      const x = Phaser.Math.Linear(pa.x, pb.x, pkt.t);
      const y = Phaser.Math.Linear(pa.y, pb.y, pkt.t);

      this.linkGfx.fillStyle(0x9cf4ff, 0.9);
      this.linkGfx.fillCircle(x, y, 3.2);
    }
  }

  private drawRadarSweep(): void {
    this.radarGfx.clear();
    if (!this.sim) return;

    const cx = this.mapRect.x + this.mapRect.w * 0.525;
    const cy = this.mapRect.y + this.mapRect.h * 0.45;
    const radius = Math.max(this.mapRect.w, this.mapRect.h) * 0.58;

    const isWarning = this.sim.phase === 'warning';
    const isImpact = this.sim.phase === 'impact';
    const sweepColor = isImpact ? 0xff5c6c : isWarning ? 0xffbe4f : 0x5ce6ff;
    const sweepAlpha = isWarning || isImpact ? 0.16 : 0.06;

    // Subtle concentric polar range rings
    this.radarGfx.lineStyle(1, sweepColor, isWarning ? 0.24 : 0.1);
    this.radarGfx.strokeCircle(cx, cy, radius * 0.35);
    this.radarGfx.strokeCircle(cx, cy, radius * 0.7);

    // Sweeping radar cone
    this.radarGfx.fillStyle(sweepColor, sweepAlpha);
    this.radarGfx.slice(cx, cy, radius, this.radarAngle - 0.38, this.radarAngle, false);
    this.radarGfx.fillPath();

    // Leading radar beam line
    this.radarGfx.lineStyle(2, sweepColor, isWarning ? 0.65 : 0.24);
    this.radarGfx.beginPath();
    this.radarGfx.moveTo(cx, cy);
    this.radarGfx.lineTo(cx + Math.cos(this.radarAngle) * radius, cy + Math.sin(this.radarAngle) * radius);
    this.radarGfx.strokePath();

    // Pulsing warning target rings around threatened vaults
    if (isWarning || isImpact) {
      const pulse = (Math.sin(this.sim.elapsedTime * 7) + 1) * 0.5;
      for (const v of this.sim.vaults) {
        if (!v.targeted) continue;
        const pos = this.getNodePosition(v.nx, v.ny);
        const r = 42 + pulse * 18;
        this.radarGfx.lineStyle(2.5, isImpact ? 0xff5c6c : 0xffbe4f, 0.85 - pulse * 0.4);
        this.radarGfx.strokeCircle(pos.x, pos.y, r);
      }
    }
  }

  private drawNodes(): void {
    if (!this.sim) return;
    const pulse = (Math.sin(this.sim.elapsedTime * 5) + 1) * 0.5;

    for (const v of this.sim.vaults) {
      const vis = this.nodeVisuals.get(v.id);
      if (!vis) continue;
      this.drawSingleNode(v, vis, pulse);
    }
  }

  private drawSingleNode(v: VaultState, vis: NodeVisual, pulse: number): void {
    const g = vis.ringGfx;
    g.clear();

    const isSelected = this.sim.selectedNodeId === v.id;
    const isTutHighlight =
      this.sim.screen === 'playing' &&
      this.sim.tutorialEnabled &&
      this.sim.tutorialStep === 0 &&
      v.id === 'arctic';

    // Base backing disc
    g.fillStyle(0x061626, 0.82);
    g.fillCircle(0, 0, 34);

    // Outer integrity ring
    const ringColor =
      v.powerState === 'frozen'
        ? 0xff5c6c
        : v.powerState === 'battery'
          ? 0xffbe4f
          : v.shielded
            ? 0x5ce6ff
            : 0x4ee39c;

    g.lineStyle(isSelected ? 4 : 2.5, ringColor, 0.95);
    g.strokeCircle(0, 0, 35);

    // Faraday Shield hexagonal aura
    if (v.shielded) {
      g.lineStyle(2.5, 0x5ce6ff, 0.85);
      g.fillStyle(0x5ce6ff, 0.14);
      g.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i - Math.PI / 6;
        const hx = Math.cos(a) * 43;
        const hy = Math.sin(a) * 43;
        if (i === 0) g.moveTo(hx, hy);
        else g.lineTo(hx, hy);
      }
      g.closePath();
      g.fillPath();
      g.strokePath();
    }

    // Selection or tutorial pulse ring
    if (isSelected || isTutHighlight) {
      g.lineStyle(2.5, 0xffffff, 0.6 + pulse * 0.4);
      g.strokeCircle(0, 0, 44 + pulse * 6);
    }

    // Tint sprite subtly if frozen or on battery
    if (v.powerState === 'frozen') {
      vis.sprite.setTint(0x7ca6d6).setAlpha(0.75);
    } else if (v.powerState === 'battery') {
      vis.sprite.setTint(0xffdf99).setAlpha(1);
    } else {
      vis.sprite.clearTint().setAlpha(1);
    }

    // Floating Emergency Battery Reserve bar right below the node
    const bg = vis.barGfx;
    bg.clear();
    const barW = 58;
    const barH = 6;
    const barY = -44;

    bg.fillStyle(0x05111d, 0.9);
    bg.fillRoundedRect(-barW / 2 - 1, barY - 1, barW + 2, barH + 2, 3);

    const batPct = Phaser.Math.Clamp(v.battery / 100, 0, 1);
    const batColor =
      v.powerState === 'frozen'
        ? 0xff5c6c
        : v.powerState === 'battery'
          ? batPct < 0.35
            ? 0xff5c6c
            : 0xffbe4f
          : 0x4ee39c;

    bg.fillStyle(batColor, 0.95);
    bg.fillRoundedRect(-barW / 2, barY, Math.max(2, barW * batPct), barH, 2);

    // Upgrade pips above battery bar (3 small dots for total fortification)
    const totalLv = v.upgrades.seeds + v.upgrades.knowledge + v.upgrades.microgrid - 3; // 0..6
    for (let i = 0; i < 6; i++) {
      bg.fillStyle(i < totalLv ? 0x5ce6ff : 0x264863, 0.9);
      bg.fillCircle(-20 + i * 8, barY - 6, 2.3);
    }

    // Status label
    if (v.powerState === 'frozen') {
      vis.statusText.setText('FROZEN!').setColor('#ff5c6c');
    } else if (v.powerState === 'battery') {
      vis.statusText.setText(`BAT ${Math.ceil(v.battery)}%`).setColor(v.battery < 35 ? '#ff5c6c' : '#ffbe4f');
    } else if (v.shielded) {
      vis.statusText.setText('SHIELDED').setColor('#5ce6ff');
    } else {
      vis.statusText.setText(`OK ${Math.round(v.integrity)}%`).setColor('#4ee39c');
    }
  }

  private drawDisasterFx(dt: number): void {
    this.fxGfx.clear();
    if (!this.sim || this.sim.phase !== 'impact' || !this.sim.currentDisaster) return;

    const w = this.scale.width;
    const h = this.scale.height;
    const type = this.sim.currentDisaster.type;

    if (type === 'solar_storm') {
      // Golden-magenta geomagnetic aurora shimmer across top + target arcs
      const flicker = 0.08 + Math.abs(Math.sin(this.sim.elapsedTime * 9)) * 0.08;
      this.fxGfx.fillStyle(0xffaa33, flicker);
      this.fxGfx.fillRect(0, 0, w, h);

      for (const v of this.sim.vaults) {
        if (!v.targeted) continue;
        const pos = this.getNodePosition(v.nx, v.ny);
        this.fxGfx.lineStyle(2, 0xffd266, 0.7);
        this.fxGfx.beginPath();
        this.fxGfx.moveTo(pos.x, 0);
        this.fxGfx.lineTo(pos.x + Math.sin(this.sim.elapsedTime * 22 + pos.x) * 14, pos.y * 0.5);
        this.fxGfx.lineTo(pos.x, pos.y - 36);
        this.fxGfx.strokePath();
      }
    } else if (type === 'volcanic_winter') {
      // Dim slate ash veil + drifting frost/ash flakes
      this.fxGfx.fillStyle(0x1b2d42, 0.24);
      this.fxGfx.fillRect(0, 0, w, h);
      this.fxGfx.fillStyle(0xd9f0ff, 0.55);
      for (const s of this.snowSeeds) {
        s.y = (s.y + s.speed * dt) % 1;
        s.x = (s.x + 0.03 * dt) % 1;
        this.fxGfx.fillCircle(s.x * w, s.y * h, s.r);
      }
    } else if (type === 'regional_drought') {
      // Warm amber heat shimmer over targeted vaults
      this.fxGfx.fillStyle(0xd97a26, 0.12);
      this.fxGfx.fillRect(0, 0, w, h);
      const wave = (this.sim.elapsedTime * 42) % 60;
      for (const v of this.sim.vaults) {
        if (!v.targeted) continue;
        const pos = this.getNodePosition(v.nx, v.ny);
        this.fxGfx.lineStyle(2, 0xff9f43, 0.45 * (1 - wave / 60));
        this.fxGfx.strokeCircle(pos.x, pos.y, 30 + wave);
      }
    }
  }
}
