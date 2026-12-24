import Phaser from 'phaser';
import { REGIONS } from './data';
import type { GameState } from './state';
import type { RegionId, TreatyDef } from './types';

interface MapTransform {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface RegionVisual {
  id: RegionId;
  u: number;
  v: number;
  sprite: Phaser.GameObjects.Image;
  pulseRing: Phaser.GameObjects.Arc;
  labelBg: Phaser.GameObjects.Rectangle;
  labelText: Phaser.GameObjects.Text;
}

interface TelemetryVisual {
  id: number;
  u: number;
  v: number;
  ring: Phaser.GameObjects.Arc;
  core: Phaser.GameObjects.Arc;
  label: Phaser.GameObjects.Text;
  hitZone: Phaser.GameObjects.Zone;
}

interface SootCloud {
  u: number;
  v: number;
  rx: number;
  ry: number;
  speed: number;
  phase: number;
  ellipse: Phaser.GameObjects.Ellipse;
}

interface HotlineBeam {
  from: RegionId;
  to: RegionId;
  life: number;
  maxLife: number;
}

export class MapScene extends Phaser.Scene {
  private gameState!: GameState;
  private worldMap!: Phaser.GameObjects.Image;
  private sootTint!: Phaser.GameObjects.Rectangle;
  private sootClouds: SootCloud[] = [];
  private regionVisuals: RegionVisual[] = [];
  private telemetryVisuals: TelemetryVisual[] = [];
  private satellites: Array<{ sprite: Phaser.GameObjects.Image; phase: number; speed: number; amp: number }> = [];
  private hotlineGfx!: Phaser.GameObjects.Graphics;
  private hotlineBeams: HotlineBeam[] = [];

  // Diplomatic Treaty Stamp overlay objects
  private stampGroup!: Phaser.GameObjects.Container;
  private stampSeal!: Phaser.GameObjects.Image;
  private stampRing!: Phaser.GameObjects.Arc;
  private stampTitle!: Phaser.GameObjects.Text;
  private stampSub!: Phaser.GameObjects.Text;

  private mapRect: MapTransform = { x: 0, y: 0, w: 1280, h: 720 };
  private elapsed = 0;
  private visualSoot = 0;
  private onResizeBound?: () => void;

  constructor() {
    super({ key: 'MapScene' });
  }

  public setGameState(state: GameState): void {
    this.gameState = state;
  }

  public preload(): void {
    this.load.image('world_map', 'assets/backgrounds/world_map.png');
    this.load.image('treaty_seal', 'assets/sprites/treaty_seal.png');
    this.load.image('satellite', 'assets/sprites/satellite.png');
    this.load.image('radar_node', 'assets/sprites/radar_node.png');
  }

  public create(): void {
    this.cameras.main.setBackgroundColor('#0b1420');
    this.elapsed = 0;
    this.regionVisuals = [];
    this.telemetryVisuals = [];
    this.sootClouds = [];
    this.satellites = [];
    this.hotlineBeams = [];

    // 1. World Map Background
    this.worldMap = this.add.image(0, 0, 'world_map').setOrigin(0.5, 0.5).setDepth(1);

    // 2. Stratospheric Soot / Aerosol Plume Overlay (drifting dark atmospheric bands)
    this.sootTint = this.add.rectangle(0, 0, 100, 100, 0x090d14, 0).setDepth(3);
    const cloudSeeds = [
      { u: 0.25, v: 0.22, rx: 0.26, ry: 0.14, speed: 0.014, phase: 0.2 },
      { u: 0.62, v: 0.30, rx: 0.30, ry: 0.16, speed: 0.011, phase: 1.4 },
      { u: 0.44, v: 0.52, rx: 0.34, ry: 0.18, speed: 0.016, phase: 2.5 },
      { u: 0.80, v: 0.62, rx: 0.28, ry: 0.15, speed: 0.012, phase: 3.7 },
      { u: 0.35, v: 0.78, rx: 0.32, ry: 0.16, speed: 0.013, phase: 4.9 },
      { u: 0.70, v: 0.84, rx: 0.26, ry: 0.14, speed: 0.010, phase: 5.5 },
    ];
    for (const seed of cloudSeeds) {
      const ellipse = this.add.ellipse(0, 0, 200, 100, 0x161c26, 0).setDepth(4);
      this.sootClouds.push({ ...seed, ellipse });
    }

    // 3. Diplomatic Hotline Arc Graphics
    this.hotlineGfx = this.add.graphics().setDepth(6);

    // 4. Regional Nodes (Northern Bloc, Eastern Coalition, Equatorial Belt, Southern Breadbasket)
    for (const reg of REGIONS) {
      const pulseRing = this.add
        .circle(0, 0, 24, 0x38bdf8, 0.14)
        .setStrokeStyle(2, 0x38bdf8, 0.8)
        .setDepth(7);
      const sprite = this.add
        .image(0, 0, 'radar_node')
        .setDisplaySize(38, 38)
        .setDepth(8);
      const labelBg = this.add
        .rectangle(0, 0, 130, 20, 0x0b1624, 0.85)
        .setStrokeStyle(1, 0x4b7896, 0.5)
        .setDepth(9);
      const labelText = this.add
        .text(0, 0, reg.shortName, {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: '11px',
          fontStyle: 'bold',
          color: '#e6f0f8',
          letterSpacing: 1,
        })
        .setOrigin(0.5, 0.5)
        .setDepth(10);

      this.regionVisuals.push({
        id: reg.id,
        u: reg.u,
        v: reg.v,
        sprite,
        pulseRing,
        labelBg,
        labelText,
      });
    }

    // 5. Orbiting Telemetry Satellites
    for (let i = 0; i < 2; i++) {
      const sat = this.add
        .image(0, 0, 'satellite')
        .setDisplaySize(40, 20)
        .setDepth(11)
        .setAlpha(0.92);
      this.satellites.push({
        sprite: sat,
        phase: i * Math.PI,
        speed: 0.085 + i * 0.025,
        amp: 0.22 + i * 0.06,
      });
    }

    // 6. Formal Diplomatic Treaty Stamp Animation Container
    this.stampGroup = this.add.container(0, 0).setDepth(25).setVisible(false).setAlpha(0);
    this.stampRing = this.add
      .circle(0, 0, 108, 0x155e63, 0.18)
      .setStrokeStyle(4, 0xe5b95c, 0.9);
    this.stampSeal = this.add.image(0, 0, 'treaty_seal').setDisplaySize(176, 176);
    const bannerBg = this.add
      .rectangle(0, 118, 310, 48, 0x0d1f2d, 0.94)
      .setStrokeStyle(2, 0xe5b95c, 0.9);
    this.stampTitle = this.add
      .text(0, 108, 'TREATY RATIFIED', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#e5b95c',
      })
      .setOrigin(0.5, 0.5);
    this.stampSub = this.add
      .text(0, 128, '', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '11px',
        color: '#ccfbf1',
      })
      .setOrigin(0.5, 0.5);
    this.stampGroup.add([this.stampRing, this.stampSeal, bannerBg, this.stampTitle, this.stampSub]);

    // Subscribe to GameState events
    this.bindStateEvents();

    // Responsive layout
    this.layoutMap(this.scale.width, this.scale.height);
    this.onResizeBound = () => {
      this.layoutMap(this.scale.width, this.scale.height);
    };
    this.scale.on('resize', this.onResizeBound);

    this.events.once('shutdown', () => {
      if (this.onResizeBound) {
        this.scale.off('resize', this.onResizeBound);
      }
      this.unbindStateEvents();
    });
  }

  private onChanged = (): void => {
    this.syncTelemetryNodes();
  };

  private onHotlinePulse = (from: RegionId, to: RegionId): void => {
    this.hotlineBeams.push({ from, to, life: 2.4, maxLife: 2.4 });
  };

  private onRadarPing = (regionId: RegionId, isAlert: boolean): void => {
    const rv = this.regionVisuals.find((r) => r.id === regionId);
    if (!rv) return;
    const color = isAlert ? 0xf59e0b : 0x2dd4bf;
    const wave = this.add
      .circle(rv.sprite.x, rv.sprite.y, 18, color, 0)
      .setStrokeStyle(3, color, 0.95)
      .setDepth(12);
    this.tweens.add({
      targets: wave,
      scale: 3.4,
      alpha: 0,
      duration: 1100,
      ease: 'Cubic.Out',
      onComplete: () => wave.destroy(),
    });
  };

  private onTreatySigned = (treaty: TreatyDef): void => {
    this.playTreatyStamp(treaty);
  };

  private bindStateEvents(): void {
    if (!this.gameState) return;
    this.gameState.on('changed', this.onChanged);
    this.gameState.on('hotlinePulse', this.onHotlinePulse);
    this.gameState.on('radarPing', this.onRadarPing);
    this.gameState.on('treatySigned', this.onTreatySigned);
  }

  private unbindStateEvents(): void {
    if (!this.gameState) return;
    this.gameState.off('changed', this.onChanged);
    this.gameState.off('hotlinePulse', this.onHotlinePulse);
    this.gameState.off('radarPing', this.onRadarPing);
    this.gameState.off('treatySigned', this.onTreatySigned);
  }

  private playTreatyStamp(treaty: TreatyDef): void {
    const cx = this.scale.width * 0.5;
    const cy = this.scale.height * 0.5;
    this.stampGroup.setPosition(cx, cy);
    this.stampSub.setText(treaty.name);
    this.stampGroup.setVisible(true).setAlpha(1).setScale(2.1).setAngle(-12);
    this.stampRing.setScale(0.8).setAlpha(0.95);

    this.tweens.killTweensOf([this.stampGroup, this.stampRing]);

    // Impact slam onto the map
    this.tweens.add({
      targets: this.stampGroup,
      scale: 1,
      angle: 0,
      duration: 280,
      ease: 'Back.Out',
    });

    // Expanding calm confirmation ring
    this.tweens.add({
      targets: this.stampRing,
      scale: 1.75,
      alpha: 0,
      duration: 1100,
      ease: 'Cubic.Out',
    });

    // Hold briefly then fade gracefully
    this.tweens.add({
      targets: this.stampGroup,
      alpha: 0,
      delay: 1900,
      duration: 500,
      ease: 'Sine.InOut',
      onComplete: () => {
        this.stampGroup.setVisible(false);
      },
    });
  }

  private syncTelemetryNodes(): void {
    if (!this.gameState) return;

    // Clear old visuals if telemetry gap ended
    if (!this.gameState.telemetryGapActive) {
      if (this.telemetryVisuals.length > 0) {
        for (const tv of this.telemetryVisuals) {
          tv.ring.destroy();
          tv.core.destroy();
          tv.label.destroy();
          tv.hitZone.destroy();
        }
        this.telemetryVisuals = [];
      }
      return;
    }

    // Create visuals if needed
    if (this.telemetryVisuals.length === 0) {
      for (const node of this.gameState.telemetryNodes) {
        const ring = this.add
          .circle(0, 0, 28, 0xf59e0b, 0.16)
          .setStrokeStyle(3, 0xf59e0b, 0.95)
          .setDepth(15);
        const core = this.add.circle(0, 0, 9, 0xfbbf24, 1).setDepth(16);
        const label = this.add
          .text(0, 0, 'VERIFY', {
            fontFamily: '"Space Mono", monospace',
            fontSize: '10px',
            fontStyle: 'bold',
            color: '#fef3c7',
            backgroundColor: '#78350f',
            padding: { x: 4, y: 2 },
          })
          .setOrigin(0.5, 0.5)
          .setDepth(17);

        // Generous 56x56 touch target for phone & desktop
        const hitZone = this.add
          .zone(0, 0, 64, 64)
          .setDepth(18)
          .setInteractive({ useHandCursor: true });

        const nodeId = node.id;
        hitZone.on('pointerdown', () => {
          this.gameState.calibrateTelemetryNode(nodeId);
        });

        this.telemetryVisuals.push({
          id: node.id,
          u: node.u,
          v: node.v,
          ring,
          core,
          label,
          hitZone,
        });
      }
      this.positionTelemetryNodes();
    }

    // Update verified styling
    for (const tv of this.telemetryVisuals) {
      const data = this.gameState.telemetryNodes.find((n) => n.id === tv.id);
      if (data?.verified) {
        tv.ring.setFillStyle(0x2dd4bf, 0.15).setStrokeStyle(2, 0x2dd4bf, 0.9);
        tv.core.setFillStyle(0x2dd4bf, 1);
        tv.label.setText('OK').setStyle({ backgroundColor: '#115e59', color: '#ccfbf1' });
        tv.hitZone.disableInteractive();
      }
    }
  }

  private uvToScreen(u: number, v: number): { x: number; y: number } {
    return {
      x: this.mapRect.x + u * this.mapRect.w,
      y: this.mapRect.y + v * this.mapRect.h,
    };
  }

  private layoutMap(viewW: number, viewH: number): void {
    const texW = 2048;
    const texH = 1024;
    const aspect = texW / texH;

    // On desktop, fit map inside the open center zone between left/right panels so all 4 blocs are unobstructed
    const isWide = viewW >= 960 && viewH >= 500;
    const availW = isWide ? Math.max(460, viewW - 580) : viewW * 0.98;
    const availH = viewH - 96;

    let drawW = availW;
    let drawH = drawW / aspect;
    if (drawH > availH) {
      drawH = availH;
      drawW = drawH * aspect;
    }

    const cx = viewW * 0.5;
    const cy = viewH * 0.54;

    this.mapRect = {
      x: cx - drawW * 0.5,
      y: cy - drawH * 0.5,
      w: drawW,
      h: drawH,
    };

    this.worldMap.setPosition(cx, cy).setDisplaySize(drawW, drawH);
    this.sootTint.setPosition(viewW * 0.5, viewH * 0.5).setSize(viewW, viewH);

    // Position regions
    for (const rv of this.regionVisuals) {
      const pos = this.uvToScreen(rv.u, rv.v);
      rv.sprite.setPosition(pos.x, pos.y);
      rv.pulseRing.setPosition(pos.x, pos.y);
      const labelW = rv.labelText.width + 14;
      const clampedX = Phaser.Math.Clamp(pos.x, labelW * 0.5 + 8, viewW - labelW * 0.5 - 8);
      rv.labelBg.setPosition(clampedX, pos.y + 27);
      rv.labelText.setPosition(clampedX, pos.y + 27);
      rv.labelBg.setSize(labelW, 18);
    }

    this.positionTelemetryNodes();
    this.stampGroup.setPosition(viewW * 0.5, viewH * 0.5);
  }

  private positionTelemetryNodes(): void {
    for (const tv of this.telemetryVisuals) {
      const pos = this.uvToScreen(tv.u, tv.v);
      tv.ring.setPosition(pos.x, pos.y);
      tv.core.setPosition(pos.x, pos.y);
      tv.label.setPosition(pos.x, pos.y + 30);
      tv.hitZone.setPosition(pos.x, pos.y);
    }
  }

  public update(_time: number, deltaMs: number): void {
    const dt = Math.min(0.05, deltaMs / 1000);
    this.elapsed += dt;

    if (this.gameState) {
      this.gameState.step(dt);

      // Smoothly interpolate visual stratospheric soot density
      const targetSoot = this.gameState.modeledSootTg;
      this.visualSoot += (targetSoot - this.visualSoot) * Math.min(1, dt * 4.5);
    }

    // 1. Update Stratospheric Soot Plume Overlay
    const sootNorm = Math.min(1, this.visualSoot / 150);
    this.sootTint.setFillStyle(0x06090f, sootNorm * 0.62);

    for (const cloud of this.sootClouds) {
      cloud.u = (cloud.u + cloud.speed * dt) % 1.2;
      const wrappedU = cloud.u - 0.1;
      const pos = this.uvToScreen(
        wrappedU,
        cloud.v + Math.sin(this.elapsed * 0.4 + cloud.phase) * 0.02
      );
      const scaleGrow = 0.6 + sootNorm * 0.9;
      cloud.ellipse
        .setPosition(pos.x, pos.y)
        .setSize(this.mapRect.w * cloud.rx * scaleGrow, this.mapRect.h * cloud.ry * scaleGrow)
        .setFillStyle(0x10151f, sootNorm * 0.58);
    }

    // 2. Pulse Regional Radar Nodes based on active alert & tension
    const activeRegion = this.gameState?.activeEvent?.regionId;
    const isAlertUnresolved = Boolean(
      this.gameState && this.gameState.screen === 'playing' && !this.gameState.eventResolved
    );

    for (const rv of this.regionVisuals) {
      const isFocused = activeRegion === rv.id && isAlertUnresolved;
      const pulse = 1 + Math.sin(this.elapsed * (isFocused ? 5.2 : 2.1)) * (isFocused ? 0.25 : 0.09);
      rv.pulseRing.setScale(pulse);

      if (isFocused) {
        rv.pulseRing.setStrokeStyle(2.5, 0xf59e0b, 0.95).setFillStyle(0xf59e0b, 0.22);
      } else if (this.gameState && this.gameState.tension >= 70) {
        rv.pulseRing.setStrokeStyle(2, 0xef4444, 0.85).setFillStyle(0xef4444, 0.14);
      } else {
        rv.pulseRing.setStrokeStyle(2, 0x38bdf8, 0.75).setFillStyle(0x38bdf8, 0.12);
      }
      rv.sprite.setAngle(this.elapsed * 8);
    }

    // 3. Orbit Telemetry Satellites
    for (const sat of this.satellites) {
      const prog = (this.elapsed * sat.speed + sat.phase / (Math.PI * 2)) % 1;
      const u = prog;
      const v = 0.48 + Math.sin(prog * Math.PI * 2 + sat.phase) * sat.amp;
      const pos = this.uvToScreen(u, v);
      sat.sprite.setPosition(pos.x, pos.y);
      const slope = Math.cos(prog * Math.PI * 2 + sat.phase) * sat.amp * 1.4;
      sat.sprite.setRotation(Math.atan2(slope, 1));
    }

    // 4. Flicker Unverified Telemetry Gap Nodes
    if (this.telemetryVisuals.length > 0 && this.gameState?.telemetryGapActive) {
      for (const tv of this.telemetryVisuals) {
        const data = this.gameState.telemetryNodes.find((n) => n.id === tv.id);
        if (data && !data.verified) {
          const s = 1 + Math.sin(this.elapsed * 7 + tv.id) * 0.16;
          tv.ring.setScale(s);
          tv.core.setAlpha(0.55 + Math.abs(Math.sin(this.elapsed * 9 + tv.id)) * 0.45);
        }
      }
    }

    // 5. Render Diplomatic Hotline Arcs
    this.hotlineGfx.clear();
    for (let i = this.hotlineBeams.length - 1; i >= 0; i--) {
      const beam = this.hotlineBeams[i];
      beam.life -= dt;
      if (beam.life <= 0) {
        this.hotlineBeams.splice(i, 1);
        continue;
      }
      const rA = this.regionVisuals.find((r) => r.id === beam.from);
      const rB = this.regionVisuals.find((r) => r.id === beam.to);
      if (!rA || !rB) continue;

      const alpha = Math.min(1, beam.life / 0.6);
      const midX = (rA.sprite.x + rB.sprite.x) * 0.5;
      const midY = Math.min(rA.sprite.y, rB.sprite.y) - 55;
      const curve = new Phaser.Curves.QuadraticBezier(
        new Phaser.Math.Vector2(rA.sprite.x, rA.sprite.y),
        new Phaser.Math.Vector2(midX, midY),
        new Phaser.Math.Vector2(rB.sprite.x, rB.sprite.y)
      );
      this.hotlineGfx.lineStyle(3, 0x2dd4bf, alpha * 0.85);
      curve.draw(this.hotlineGfx, 24);
    }
  }
}
