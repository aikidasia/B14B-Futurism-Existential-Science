import Phaser from 'phaser';
import { TANK_CONFIGS } from '../education';
import type { LabSimulation } from '../sim';

interface TankVisual {
  id: number;
  container: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Image;
  ringGfx: Phaser.GameObjects.Graphics;
  labelBg: Phaser.GameObjects.Rectangle;
  labelText: Phaser.GameObjects.Text;
  statusText: Phaser.GameObjects.Text;
  lockBadge: Phaser.GameObjects.Text;
  bubbleTimer: number;
}

interface MicrobeVisual {
  id: number;
  sprite: Phaser.GameObjects.Image;
  halo: Phaser.GameObjects.Arc;
}

export class LabScene extends Phaser.Scene {
  private sim!: LabSimulation;
  private floorTile!: Phaser.GameObjects.TileSprite;
  private pipeGfx!: Phaser.GameObjects.Graphics;
  private hepaWaveGfx!: Phaser.GameObjects.Graphics;

  private algaeStation!: Phaser.GameObjects.Image;
  private scaffoldStation!: Phaser.GameObjects.Image;
  private hepaStation!: Phaser.GameObjects.Image;
  private stationLabels: Phaser.GameObjects.Text[] = [];

  private tankVisuals: TankVisual[] = [];
  private microbeVisuals: Map<number, MicrobeVisual> = new Map();
  private flowDots: { t: number; speed: number; tankId: number; kind: 'algae' | 'scaffold' }[] = [];
  private bubbles: { x: number; y: number; r: number; life: number; maxLife: number; color: number }[] = [];
  private bubbleGfx!: Phaser.GameObjects.Graphics;

  private hepaWaveProgress = -1;
  private labRect = { x: 0, y: 0, w: 800, h: 600 };
  private onReadyCallback?: () => void;

  constructor() {
    super({ key: 'LabScene' });
  }

  init(data: { sim: LabSimulation; onReady?: () => void }): void {
    this.sim = data.sim;
    this.onReadyCallback = data.onReady;
    this.tankVisuals = [];
    this.microbeVisuals.clear();
    this.stationLabels = [];
    this.flowDots = [];
    this.bubbles = [];
    this.hepaWaveProgress = -1;
  }

  preload(): void {
    this.load.image('lab_floor', 'assets/backgrounds/lab_floor.png');
    this.load.image('tank_pilot', 'assets/sprites/tank_pilot.png');
    this.load.image('tank_industrial', 'assets/sprites/tank_industrial.png');
    this.load.image('algae_module', 'assets/sprites/algae_module.png');
    this.load.image('scaffold_station', 'assets/sprites/scaffold_station.png');
    this.load.image('hepa_unit', 'assets/sprites/hepa_unit.png');
    this.load.image('microbe_threat', 'assets/sprites/microbe_threat.png');
  }

  create(): void {
    const { width, height } = this.scale;

    // Seamless gleaming cleanroom floor
    this.floorTile = this.add.tileSprite(0, 0, width, height, 'lab_floor').setOrigin(0, 0);
    this.floorTile.setTint(0xdcebf5);

    // Pipelines & glowing flow graphics
    this.pipeGfx = this.add.graphics();
    this.bubbleGfx = this.add.graphics().setDepth(12);
    this.hepaWaveGfx = this.add.graphics().setDepth(30);

    // Support Lab Equipment Stations (Left / Top perimeter)
    this.algaeStation = this.add
      .image(0, 0, 'algae_module')
      .setInteractive({ useHandCursor: true })
      .setDepth(6);
    this.algaeStation.on('pointerdown', () => {
      if (this.sim.screen !== 'playing' || this.sim.paused) return;
      const t = this.sim.tanks[this.sim.selectedTankId];
      if (t && t.unlocked && !t.algaeConnected) {
        this.sim.installAlgae(t.id);
      } else {
        this.sim.fireMicroSparger(this.sim.selectedTankId);
      }
    });

    this.scaffoldStation = this.add
      .image(0, 0, 'scaffold_station')
      .setInteractive({ useHandCursor: true })
      .setDepth(6);
    this.scaffoldStation.on('pointerdown', () => {
      if (this.sim.screen !== 'playing' || this.sim.paused) return;
      const t = this.sim.tanks[this.sim.selectedTankId];
      if (t && t.unlocked) {
        if (t.scaffold === 'none') this.sim.applyScaffold(t.id, 'soy');
        else if (t.scaffold === 'soy') this.sim.applyScaffold(t.id, 'cellulose');
      }
    });

    this.hepaStation = this.add
      .image(0, 0, 'hepa_unit')
      .setInteractive({ useHandCursor: true })
      .setDepth(6);
    this.hepaStation.on('pointerdown', () => {
      if (this.sim.screen !== 'playing' || this.sim.paused) return;
      this.sim.triggerHepaCurtain();
    });

    const labelStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'ChakraPetch, sans-serif',
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#eaf7ff',
      backgroundColor: '#0b1826cc',
      padding: { x: 6, y: 2 },
    };

    this.stationLabels = [
      this.add.text(0, 0, 'ALGAE O₂ UNIT', labelStyle).setOrigin(0.5, 0).setDepth(8),
      this.add.text(0, 0, 'SCAFFOLD BENCH', labelStyle).setOrigin(0.5, 0).setDepth(8),
      this.add.text(0, 0, 'HEPA AIR CURTAIN', labelStyle).setOrigin(0.5, 0).setDepth(8),
    ];

    // Create 4 interactive bioreactor bay stations
    for (const cfg of TANK_CONFIGS) {
      const container = this.add.container(0, 0).setDepth(10);
      const ringGfx = this.add.graphics();
      const texKey = cfg.tier === 'industrial' ? 'tank_industrial' : 'tank_pilot';
      const sprite = this.add.image(0, 0, texKey).setInteractive({ useHandCursor: true });

      sprite.on('pointerdown', () => {
        if (this.sim.screen !== 'playing' || this.sim.paused) return;
        const tank = this.sim.tanks[cfg.id];
        if (tank.unlocked && tank.biomass >= 99.5 && this.sim.selectedTankId === cfg.id) {
          this.sim.harvestTank(cfg.id);
        } else {
          this.sim.selectTank(cfg.id);
        }
      });

      const labelBg = this.add.rectangle(0, 0, 128, 36, 0x0a1624, 0.88).setStrokeStyle(1, 0x38e0f0, 0.55);
      const labelText = this.add
        .text(0, -8, `BAY ${cfg.id + 1} · ${cfg.volumeLiters}L`, {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: '12px',
          fontStyle: 'bold',
          color: '#ffffff',
        })
        .setOrigin(0.5);

      const statusText = this.add
        .text(0, 8, '0% Biomass', {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '11px',
          fontStyle: 'bold',
          color: '#2de2a0',
        })
        .setOrigin(0.5);

      const lockBadge = this.add
        .text(0, 0, `LOCKED\n$${cfg.unlockCost}`, {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: '14px',
          fontStyle: 'bold',
          color: '#eaf7ff',
          align: 'center',
          backgroundColor: '#0c1b2ae0',
          padding: { x: 10, y: 6 },
        })
        .setOrigin(0.5);

      container.add([ringGfx, sprite, labelBg, labelText, statusText, lockBadge]);
      this.tankVisuals.push({
        id: cfg.id,
        container,
        sprite,
        ringGfx,
        labelBg,
        labelText,
        statusText,
        lockBadge,
        bubbleTimer: Math.random() * 0.4,
      });

      // Seed glowing pipeline dots
      for (let d = 0; d < 3; d++) {
        this.flowDots.push({ t: d / 3, speed: 0.35, tankId: cfg.id, kind: 'algae' });
        this.flowDots.push({ t: (d + 0.5) / 3, speed: 0.28, tankId: cfg.id, kind: 'scaffold' });
      }
    }

    // Subscribe to simulation visual events
    const onHepaWave = (): void => {
      this.hepaWaveProgress = 0;
    };
    const onFloatingText = (tankId: number, text: string, color: string): void => {
      this.spawnFloatingText(tankId, text, color);
    };

    this.sim.on('hepaWave', onHepaWave);
    this.sim.on('floatingText', onFloatingText);

    const onResize = (gameSize: Phaser.Structs.Size): void => {
      this.layoutScene(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', onResize);

    this.events.once('shutdown', () => {
      this.sim.off('hepaWave', onHepaWave);
      this.sim.off('floatingText', onFloatingText);
      this.scale.off('resize', onResize);
    });

    this.layoutScene(width, height);
    this.onReadyCallback?.();
  }

  private layoutScene(w: number, h: number): void {
    this.floorTile.setSize(w, h);
    this.floorTile.setTileScale(0.38, 0.38);

    // Reserve right side for Inspector Panel, top for HUD bar, and bottom for tabs/tutorial
    const rightReserve = w > 900 ? 330 : 262;
    const topReserve = h < 460 ? 48 : 68;
    const leftPad = 14;
    const bottomPad = h < 460 ? 104 : 158;

    this.labRect = {
      x: leftPad,
      y: topReserve,
      w: Math.max(240, w - rightReserve - leftPad),
      h: Math.max(160, h - topReserve - bottomPad),
    };

    const unitScale = Math.max(0.18, Math.min(0.32, Math.min(this.labRect.w / 1080, this.labRect.h / 540)));

    // Position peripheral equipment along the left side of the cleanroom (clear of bottom banner)
    const eqX = this.labRect.x + this.labRect.w * 0.11;
    const eqY1 = this.labRect.y + this.labRect.h * 0.16;
    const eqY2 = this.labRect.y + this.labRect.h * 0.49;
    const eqY3 = this.labRect.y + this.labRect.h * 0.82;

    this.algaeStation.setPosition(eqX, eqY1).setScale(unitScale * 0.90);
    this.scaffoldStation.setPosition(eqX, eqY2).setScale(unitScale * 0.90);
    this.hepaStation.setPosition(eqX, eqY3).setScale(unitScale * 0.90);

    const labelOffset = 128 * unitScale * 0.90 + 3;
    this.stationLabels[0].setPosition(eqX, eqY1 + labelOffset);
    this.stationLabels[1].setPosition(eqX, eqY2 + labelOffset);
    this.stationLabels[2].setPosition(eqX, eqY3 + labelOffset);

    // Position the 4 bioreactors cleanly in a 2x2 grid in the main floor area
    const tankBaseScale = Math.max(0.16, Math.min(0.30, Math.min(this.labRect.w / 1220, this.labRect.h / 640)));

    for (const tv of this.tankVisuals) {
      const cfg = TANK_CONFIGS[tv.id];
      const tx = this.labRect.x + this.labRect.w * (0.22 + cfg.normX * 0.78);
      const rowNormY = cfg.id < 2 ? 0.24 : 0.75;
      const ty = this.labRect.y + this.labRect.h * rowNormY;
      tv.container.setPosition(tx, ty);

      const scale = cfg.tier === 'industrial' ? tankBaseScale * 1.04 : tankBaseScale * 0.94;
      tv.sprite.setScale(scale);

      const badgeY = Math.round(176 * scale) + 18;
      tv.labelBg.setPosition(0, badgeY);
      tv.labelText.setPosition(0, badgeY - 8);
      tv.statusText.setPosition(0, badgeY + 8);
    }
  }

  private getTankScreenPos(tankId: number): { x: number; y: number } {
    const tv = this.tankVisuals[tankId];
    return tv ? { x: tv.container.x, y: tv.container.y } : { x: this.labRect.x + 200, y: this.labRect.y + 200 };
  }

  private spawnFloatingText(tankId: number, text: string, color: string): void {
    const pos = this.getTankScreenPos(tankId);
    const label = this.add
      .text(pos.x, pos.y - 38, text, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '16px',
        fontStyle: 'bold',
        color,
        stroke: '#06121d',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(28);

    this.tweens.add({
      targets: label,
      y: pos.y - 92,
      alpha: 0,
      duration: 1150,
      ease: 'Cubic.easeOut',
      onComplete: () => label.destroy(),
    });
  }

  update(_time: number, deltaMs: number): void {
    const dt = Math.min(0.05, deltaMs / 1000);
    this.sim.step(dt);

    // Subtle animated floor shimmer
    this.drawPipelinesAndFlow(dt);
    this.updateTankVisuals(dt);
    this.updateMicrobeVisuals(dt);
    this.updateBubbles(dt);
    this.updateHepaWave(dt);
  }

  private drawPipelinesAndFlow(dt: number): void {
    const g = this.pipeGfx;
    g.clear();

    const algaePos = { x: this.algaeStation.x, y: this.algaeStation.y };
    const scafPos = { x: this.scaffoldStation.x, y: this.scaffoldStation.y };

    for (const tv of this.tankVisuals) {
      const tank = this.sim.tanks[tv.id];
      const tx = tv.container.x;
      const ty = tv.container.y;

      // Base stainless pipe from Algae O2 Unit to tank
      g.lineStyle(5, tank.algaeConnected ? 0x165e52 : 0x3b4e60, tank.unlocked ? 0.85 : 0.3);
      g.beginPath();
      g.moveTo(algaePos.x + 24, algaePos.y);
      g.lineTo(tx, algaePos.y);
      g.lineTo(tx, ty);
      g.strokePath();

      // Inner glowing line if Algae Co-Culture connected
      if (tank.unlocked && tank.algaeConnected) {
        g.lineStyle(2, 0x2de2a0, 0.9);
        g.beginPath();
        g.moveTo(algaePos.x + 24, algaePos.y);
        g.lineTo(tx, algaePos.y);
        g.lineTo(tx, ty);
        g.strokePath();
      }

      // Scaffold delivery rail
      if (tank.unlocked && tank.scaffold !== 'none') {
        g.lineStyle(2, tank.scaffold === 'cellulose' ? 0x7de4ff : 0xf5b942, 0.75);
        g.beginPath();
        g.moveTo(scafPos.x + 24, scafPos.y);
        g.lineTo(tx - 18, scafPos.y);
        g.lineTo(tx - 18, ty);
        g.strokePath();
      }
    }

    // Animated glowing nutrient/O2 flow pulses along connected pipes
    for (const dot of this.flowDots) {
      const tank = this.sim.tanks[dot.tankId];
      if (!tank || !tank.unlocked) continue;
      if (dot.kind === 'algae' && !tank.algaeConnected) continue;
      if (dot.kind === 'scaffold' && tank.scaffold === 'none') continue;

      dot.t = (dot.t + dot.speed * dt) % 1;
      const start = dot.kind === 'algae' ? algaePos : scafPos;
      const end = this.getTankScreenPos(dot.tankId);
      const midX = dot.kind === 'algae' ? end.x : end.x - 18;
      const midY = start.y;

      let px = start.x;
      let py = start.y;
      if (dot.t < 0.5) {
        const u = dot.t * 2;
        px = Phaser.Math.Linear(start.x + 24, midX, u);
        py = midY;
      } else {
        const u = (dot.t - 0.5) * 2;
        px = midX;
        py = Phaser.Math.Linear(midY, end.y, u);
      }

      const color = dot.kind === 'algae' ? 0x5cf7bf : tank.scaffold === 'cellulose' ? 0xa3e9ff : 0xffcf66;
      g.fillStyle(color, 0.95);
      g.fillCircle(px, py, 3.6);
    }
  }

  private updateTankVisuals(dt: number): void {
    const tNow = this.time.now * 0.004;

    for (const tv of this.tankVisuals) {
      const tank = this.sim.tanks[tv.id];
      const isSelected = this.sim.selectedTankId === tv.id;
      const r = 175 * tv.sprite.scaleX;

      tv.ringGfx.clear();

      if (!tank.unlocked) {
        tv.sprite.setAlpha(0.36);
        tv.lockBadge.setVisible(true);
        tv.statusText.setText('Locked Bay').setColor('#94b0c7');
        if (isSelected) {
          tv.ringGfx.lineStyle(3, 0x38e0f0, 0.7);
          tv.ringGfx.strokeCircle(0, 0, r + 10);
        }
        continue;
      }

      tv.sprite.setAlpha(1);
      tv.lockBadge.setVisible(false);

      // Gentle agitation spin on the viewport feel via subtle breathing pulse
      const ready = tank.biomass >= 99.5;
      if (ready) {
        const pulse = 1 + Math.sin(tNow * 2.2) * 0.03;
        tv.ringGfx.lineStyle(5, 0xffe45e, 0.95);
        tv.ringGfx.strokeCircle(0, 0, (r + 12) * pulse);
        tv.statusText.setText('HARVEST READY!').setColor('#ffe45e');
      } else {
        // Outer Biomass Progress Arc
        tv.ringGfx.lineStyle(6, 0x0b1826, 0.85);
        tv.ringGfx.strokeCircle(0, 0, r + 10);

        const endAngle = -Math.PI / 2 + (Math.PI * 2 * tank.biomass) / 100;
        tv.ringGfx.lineStyle(5, tank.contaminated ? 0xff5c77 : 0x2de2a0, 0.95);
        tv.ringGfx.beginPath();
        tv.ringGfx.arc(0, 0, r + 10, -Math.PI / 2, endAngle, false);
        tv.ringGfx.strokePath();

        // Inner Broth & Oxygen mini side-arcs
        const o2Angle = -Math.PI / 2 + (Math.PI * 2 * tank.oxygen) / 100;
        tv.ringGfx.lineStyle(3, tank.oxygen < 25 ? 0xf59c2f : 0x38e0f0, 0.85);
        tv.ringGfx.beginPath();
        tv.ringGfx.arc(0, 0, r + 2, -Math.PI / 2, o2Angle, false);
        tv.ringGfx.strokePath();

        tv.statusText
          .setText(`${Math.floor(tank.biomass)}% | O2 ${Math.floor(tank.oxygen)}%`)
          .setColor(tank.contaminated ? '#ff5c77' : tank.broth < 25 || tank.oxygen < 25 ? '#f5b942' : '#2de2a0');
      }

      if (isSelected) {
        tv.ringGfx.lineStyle(2.5, 0xffffff, 0.9);
        tv.ringGfx.strokeCircle(0, 0, r + 17);
      }

      // Bubbling oxygen perfusion particles inside viewport
      tv.bubbleTimer -= dt;
      if (tv.bubbleTimer <= 0 && !this.sim.paused) {
        const fast = tank.spargerFlash > 0 || tank.algaeConnected;
        tv.bubbleTimer = fast ? 0.14 : 0.34;
        const spread = r * 0.42;
        this.bubbles.push({
          x: tv.container.x + (Math.random() - 0.5) * spread,
          y: tv.container.y + (Math.random() - 0.5) * spread,
          r: fast ? 2.5 + Math.random() * 3.5 : 2 + Math.random() * 2.5,
          life: 0,
          maxLife: 0.9 + Math.random() * 0.5,
          color: tank.spargerFlash > 0 ? 0xa3f7ff : tank.algaeConnected ? 0x5cf7bf : 0x38e0f0,
        });
      }
    }
  }

  private updateMicrobeVisuals(dt: number): void {
    const activeIds = new Set<number>();

    for (const m of this.sim.microbes) {
      activeIds.add(m.id);
      const px = this.labRect.x + this.labRect.w * (0.20 + m.x * 0.82);
      const py = this.labRect.y + this.labRect.h * (0.04 + m.y * 0.92);

      let mv = this.microbeVisuals.get(m.id);
      if (!mv) {
        const halo = this.add.circle(px, py, 26, 0xff5c77, 0.28).setDepth(18);
        const sprite = this.add
          .image(px, py, 'microbe_threat')
          .setScale(0.22)
          .setDepth(19)
          .setInteractive({ useHandCursor: true });

        sprite.on('pointerdown', () => {
          if (this.sim.screen !== 'playing' || this.sim.paused) return;
          this.sim.tapMicrobe(m.id);
        });

        mv = { id: m.id, sprite, halo };
        this.microbeVisuals.set(m.id, mv);
      }

      mv.sprite.setPosition(px, py);
      mv.sprite.rotation += dt * 1.4;
      mv.halo.setPosition(px, py);
      const pulse = 1 + Math.sin(this.time.now * 0.01) * 0.18;
      mv.halo.setScale(pulse);
    }

    // Cleanup removed microbes
    for (const [id, mv] of this.microbeVisuals.entries()) {
      if (!activeIds.has(id)) {
        mv.sprite.destroy();
        mv.halo.destroy();
        this.microbeVisuals.delete(id);
      }
    }
  }

  private updateBubbles(dt: number): void {
    const g = this.bubbleGfx;
    g.clear();
    for (let i = this.bubbles.length - 1; i >= 0; i--) {
      const b = this.bubbles[i];
      b.life += dt;
      b.y -= 14 * dt;
      if (b.life >= b.maxLife) {
        this.bubbles.splice(i, 1);
        continue;
      }
      const alpha = (1 - b.life / b.maxLife) * 0.78;
      g.lineStyle(1.4, b.color, alpha);
      g.strokeCircle(b.x, b.y, b.r);
    }
  }

  private updateHepaWave(dt: number): void {
    const g = this.hepaWaveGfx;
    g.clear();
    if (this.hepaWaveProgress < 0) return;

    this.hepaWaveProgress += dt * 1.65;
    if (this.hepaWaveProgress >= 1) {
      this.hepaWaveProgress = -1;
      return;
    }

    const sweepX = this.labRect.x + this.labRect.w * this.hepaWaveProgress;
    const alpha = Math.sin(this.hepaWaveProgress * Math.PI) * 0.55;
    g.fillStyle(0x7de4ff, alpha * 0.45);
    g.fillRect(sweepX - 38, this.labRect.y, 76, this.labRect.h);
    g.lineStyle(4, 0xd9fbff, alpha);
    g.lineBetween(sweepX, this.labRect.y, sweepX, this.labRect.y + this.labRect.h);
  }
}
