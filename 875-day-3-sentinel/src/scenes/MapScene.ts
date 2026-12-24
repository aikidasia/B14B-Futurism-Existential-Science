import Phaser from 'phaser';
import { BiosurveillanceSim } from '../systems/simulation';
import { FloatingCallout, HubState, SimulationSnapshot } from '../types';
import { TUTORIAL_STEPS } from '../data/worldData';

interface FlightEdge {
  fromId: string;
  toId: string;
  phase: number;
  speed: number;
}

interface HubVisual {
  hubId: string;
  hitZone: Phaser.GameObjects.Zone;
  label: Phaser.GameObjects.Text;
  sensorSprite: Phaser.GameObjects.Image;
  vaccineSprite: Phaser.GameObjects.Image;
  genSprite: Phaser.GameObjects.Image;
}

interface ActiveCallout {
  textObj: Phaser.GameObjects.Text;
  life: number;
  maxLife: number;
}

export class MapScene extends Phaser.Scene {
  private sim!: BiosurveillanceSim;
  private snapshot!: SimulationSnapshot;

  private mapImage!: Phaser.GameObjects.Image;
  private arcGfx!: Phaser.GameObjects.Graphics;
  private ringGfx!: Phaser.GameObjects.Graphics;
  private hubVisuals = new Map<string, HubVisual>();
  private flightEdges: FlightEdge[] = [];
  private activeCallouts: ActiveCallout[] = [];

  private mapBounds = { x: 0, y: 0, w: 1280, h: 720 };
  private panX = 0;
  private isDragging = false;
  private dragStartX = 0;
  private panStartX = 0;
  private dragMoved = false;
  private animTime = 0;

  private boundOnResize?: () => void;
  private boundOnState?: (snap: SimulationSnapshot) => void;
  private boundOnCallout?: (callout: FloatingCallout) => void;

  constructor() {
    super({ key: 'MapScene' });
  }

  public bindSimulation(sim: BiosurveillanceSim): void {
    this.sim = sim;
  }

  public preload(): void {
    this.load.image('world_map', 'assets/backgrounds/world_map.png');
    this.load.image('sensor_node', 'assets/sprites/sensor_node.png');
    this.load.image('vaccine_pod', 'assets/sprites/vaccine_pod.png');
    this.load.image('generator_core', 'assets/sprites/generator_core.png');
  }

  public create(): void {
    this.cameras.main.setBackgroundColor('#050b14');
    this.snapshot = this.sim.getSnapshot();
    this.hubVisuals.clear();
    this.flightEdges = [];
    this.activeCallouts = [];
    this.panX = 0;
    this.isDragging = false;
    this.dragStartX = 0;
    this.panStartX = 0;
    this.dragMoved = false;

    // Build unique undirected flight edges
    const seen = new Set<string>();
    for (const h of this.snapshot.hubs) {
      for (const n of h.neighbors) {
        const key = h.id < n ? `${h.id}-${n}` : `${n}-${h.id}`;
        if (!seen.has(key)) {
          seen.add(key);
          this.flightEdges.push({
            fromId: h.id,
            toId: n,
            phase: (seen.size * 0.17) % 1,
            speed: 0.14 + (seen.size % 3) * 0.03,
          });
        }
      }
    }

    this.mapImage = this.add.image(0, 0, 'world_map').setOrigin(0.5, 0.5).setAlpha(0.95);
    this.arcGfx = this.add.graphics().setDepth(2);
    this.ringGfx = this.add.graphics().setDepth(4);

    // Create interactive hub visuals
    for (const hub of this.snapshot.hubs) {
      const hitZone = this.add
        .zone(0, 0, 54, 54)
        .setDepth(10)
        .setInteractive({ useHandCursor: true });

      hitZone.on('pointerup', () => {
        if (this.dragMoved) return;
        if (this.snapshot.screen === 'playing') {
          this.sim.selectHub(hub.id);
        }
      });

      const sensorSprite = this.add
        .image(0, 0, 'sensor_node')
        .setDepth(5)
        .setDisplaySize(22, 22)
        .setVisible(false);

      const vaccineSprite = this.add
        .image(0, 0, 'vaccine_pod')
        .setDepth(6)
        .setDisplaySize(18, 18)
        .setVisible(false);

      const genSprite = this.add
        .image(0, 0, 'generator_core')
        .setDepth(7)
        .setDisplaySize(22, 22)
        .setVisible(false);

      const label = this.add
        .text(0, 0, hub.name.toUpperCase(), {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: '12px',
          fontStyle: 'bold',
          color: '#d9f3ff',
          stroke: '#040b14',
          strokeThickness: 4,
        })
        .setOrigin(0.5, 0)
        .setDepth(8);

      this.hubVisuals.set(hub.id, {
        hubId: hub.id,
        hitZone,
        label,
        sensorSprite,
        vaccineSprite,
        genSprite,
      });
    }

    // Horizontal drag-panning for portrait phone viewports
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.isDragging = true;
      this.dragMoved = false;
      this.dragStartX = pointer.x;
      this.panStartX = this.panX;
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.isDragging) return;
      const dx = pointer.x - this.dragStartX;
      if (Math.abs(dx) > 8) {
        this.dragMoved = true;
      }
      const maxPan = Math.max(0, (this.mapBounds.w - this.scale.width) * 0.5);
      if (maxPan > 4) {
        this.panX = Phaser.Math.Clamp(this.panStartX + dx, -maxPan, maxPan);
        this.updateMapLayout();
      }
    });

    this.input.on('pointerup', () => {
      this.isDragging = false;
    });

    this.boundOnState = (snap: SimulationSnapshot) => {
      this.snapshot = snap;
    };
    this.sim.on('state', this.boundOnState);

    this.boundOnCallout = (callout: FloatingCallout) => {
      this.spawnCallout(callout);
    };
    this.sim.on('callout', this.boundOnCallout);

    this.boundOnResize = () => {
      this.updateMapLayout();
    };
    this.scale.on('resize', this.boundOnResize);

    this.events.once('shutdown', () => {
      if (this.boundOnResize) this.scale.off('resize', this.boundOnResize);
      if (this.boundOnState) this.sim.off('state', this.boundOnState);
      if (this.boundOnCallout) this.sim.off('callout', this.boundOnCallout);
    });

    this.updateMapLayout();
  }

  private updateMapLayout(): void {
    const vw = this.scale.width;
    const vh = this.scale.height;
    const mapAspect = 2.0; // world_map.png is 2048x1024

    let drawW = vw;
    let drawH = drawW / mapAspect;

    if (vw < vh) {
      // Portrait phone: keep map tall enough so hubs stay easy to tap, allow smooth horizontal pan
      drawH = Math.max(vh * 0.58, 420);
      drawW = drawH * mapAspect;
    } else if (drawH < vh * 0.86) {
      drawH = vh * 0.92;
      drawW = drawH * mapAspect;
      if (drawW > vw * 1.04) {
        drawW = vw * 1.02;
        drawH = drawW / mapAspect;
      }
    }

    const maxPan = Math.max(0, (drawW - vw) * 0.5);
    this.panX = Phaser.Math.Clamp(this.panX, -maxPan, maxPan);

    const cx = vw * 0.5 + this.panX;
    const cy = vh * 0.52;

    this.mapImage.setPosition(cx, cy).setDisplaySize(drawW, drawH);
    this.mapBounds = {
      x: cx - drawW * 0.5,
      y: cy - drawH * 0.5,
      w: drawW,
      h: drawH,
    };

    // Position hub hit zones & labels
    for (const hub of this.snapshot.hubs) {
      const pos = this.hubToScreen(hub);
      const vis = this.hubVisuals.get(hub.id);
      if (!vis) continue;
      vis.hitZone.setPosition(pos.x, pos.y);
      vis.label.setPosition(pos.x, pos.y + 22);
      vis.sensorSprite.setPosition(pos.x, pos.y);
      vis.vaccineSprite.setPosition(pos.x + 17, pos.y - 16);
      vis.genSprite.setPosition(pos.x, pos.y - 24);
    }
  }

  private hubToScreen(hub: HubState): { x: number; y: number } {
    return {
      x: this.mapBounds.x + hub.nx * this.mapBounds.w,
      y: this.mapBounds.y + hub.ny * this.mapBounds.h,
    };
  }

  private spawnCallout(callout: FloatingCallout): void {
    const hub = this.snapshot.hubs.find((h) => h.id === callout.hubId);
    if (!hub) return;
    const pos = this.hubToScreen(hub);
    const nearbyCount = this.activeCallouts.filter(
      (c) => Math.abs(c.textObj.x - pos.x) < 40 && c.life < 0.8
    ).length;
    const txt = this.add
      .text(pos.x, pos.y - 26 - nearbyCount * 18, callout.text, {
        fontFamily: '"Space Mono", monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: callout.color,
        stroke: '#040b14',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(20);

    this.activeCallouts.push({ textObj: txt, life: 0, maxLife: 1.8 });
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.animTime += dt;

    // Advance simulation in real time
    this.sim.step(dt);

    this.drawFlightArcs(dt);
    this.drawHubRings();
    this.updateCallouts(dt);
  }

  private drawFlightArcs(dt: number): void {
    this.arcGfx.clear();

    const hubMap = new Map<string, HubState>();
    for (const h of this.snapshot.hubs) hubMap.set(h.id, h);

    for (const edge of this.flightEdges) {
      const a = hubMap.get(edge.fromId);
      const b = hubMap.get(edge.toId);
      if (!a || !b) continue;

      const pa = this.hubToScreen(a);
      const pb = this.hubToScreen(b);
      const dist = Phaser.Math.Distance.Between(pa.x, pa.y, pb.x, pb.y);
      const midX = (pa.x + pb.x) * 0.5;
      const midY = (pa.y + pb.y) * 0.5 - Math.min(48, dist * 0.14);

      const dangerous =
        (a.infected && a.detected && a.severity > 15) ||
        (b.infected && b.detected && b.severity > 15);

      const lineColor = dangerous ? 0xff4d6d : 0x38d9f5;
      const lineAlpha = dangerous ? 0.36 : 0.16;

      this.arcGfx.lineStyle(dangerous ? 2 : 1.2, lineColor, lineAlpha);
      const curve = new Phaser.Curves.QuadraticBezier(
        new Phaser.Math.Vector2(pa.x, pa.y),
        new Phaser.Math.Vector2(midX, midY),
        new Phaser.Math.Vector2(pb.x, pb.y)
      );
      curve.draw(this.arcGfx, 20);

      // Animated transit packet along arc
      edge.phase = (edge.phase + edge.speed * dt) % 1;
      const pt = curve.getPoint(edge.phase);
      this.arcGfx.fillStyle(dangerous ? 0xff708d : 0x7ef2ff, dangerous ? 0.95 : 0.72);
      this.arcGfx.fillCircle(pt.x, pt.y, dangerous ? 3.2 : 2.2);
    }
  }

  private drawHubRings(): void {
    this.ringGfx.clear();
    const tutStep = TUTORIAL_STEPS.find((t) => t.step === this.snapshot.tutorialStep);

    for (const hub of this.snapshot.hubs) {
      const pos = this.hubToScreen(hub);
      const vis = this.hubVisuals.get(hub.id);
      const isSelected = this.snapshot.selectedHubId === hub.id;
      const isTutTarget = tutStep?.targetHubId === hub.id;

      // 1. Wastewater Sensor Ring (glowing cyan/blue; flickers & dims + urgent red warning ring during grid outage!)
      if (hub.hasSensor) {
        if (hub.outageDays > 0) {
          // Flickering dimmed cyan sensor ring
          const flicker = Math.sin(this.animTime * 26 + hub.nx * 20) > 0.15 ? 0.28 : 0.08;
          this.ringGfx.lineStyle(2, 0x38d9f5, flicker);
          this.ringGfx.strokeCircle(pos.x, pos.y, 17);

          // Urgent pulsing red warning ring!
          const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 7.5);
          const warnRadius = 21 + pulse * 8;
          this.ringGfx.lineStyle(3, 0xff3b5c, 0.55 + pulse * 0.45);
          this.ringGfx.strokeCircle(pos.x, pos.y, warnRadius);
          this.ringGfx.fillStyle(0xff3b5c, 0.14 + pulse * 0.12);
          this.ringGfx.fillCircle(pos.x, pos.y, 20);
        } else {
          // Healthy glowing wastewater sensor ring + expanding telemetry sonar pulse
          const sonarPhase = (this.animTime * 0.65 + hub.nx * 3) % 1;
          this.ringGfx.lineStyle(2, 0x38d9f5, (1 - sonarPhase) * 0.65);
          this.ringGfx.strokeCircle(pos.x, pos.y, 14 + sonarPhase * 20);

          this.ringGfx.lineStyle(2.5, 0x38d9f5, 0.9);
          this.ringGfx.strokeCircle(pos.x, pos.y, 16);
          this.ringGfx.fillStyle(0x38d9f5, 0.14);
          this.ringGfx.fillCircle(pos.x, pos.y, 16);
        }
      } else {
        // Unmonitored hub baseline dot
        this.ringGfx.lineStyle(1.5, 0x6b8aa8, 0.6);
        this.ringGfx.strokeCircle(pos.x, pos.y, 9);
        this.ringGfx.fillStyle(0x162c44, 0.9);
        this.ringGfx.fillCircle(pos.x, pos.y, 6);
      }

      // 2. Detected Outbreak Ring (amber for Day 3 early intercept, crimson for severe/late)
      if (hub.infected && hub.detected) {
        const isSevere = hub.severity >= 24 || !hub.detectedEarly;
        const color = isSevere ? 0xff4d6d : 0xffb84d;
        const pulse = (this.animTime * 1.4) % 1;
        this.ringGfx.lineStyle(2.5, color, (1 - pulse) * 0.9);
        this.ringGfx.strokeCircle(pos.x, pos.y, 12 + pulse * 24);
        this.ringGfx.fillStyle(color, 0.28);
        this.ringGfx.fillCircle(pos.x, pos.y, 12 + Math.min(10, hub.severity * 0.1));
      }

      // 3. Regional Immunity Arc (emerald green)
      if (hub.immunity > 0) {
        const startAngle = -Math.PI / 2;
        const endAngle = startAngle + (Math.PI * 2 * hub.immunity) / 100;
        this.ringGfx.lineStyle(3.2, 0x34e0a1, 0.95);
        this.ringGfx.beginPath();
        this.ringGfx.arc(pos.x, pos.y, 21, startAngle, endAngle, false);
        this.ringGfx.strokePath();
      }

      // 4. Selection reticle / Tutorial beacon
      if (isSelected || isTutTarget) {
        const r = isTutTarget ? 27 + Math.sin(this.animTime * 6) * 4 : 26;
        const col = isTutTarget ? 0xffd166 : 0xffffff;
        this.ringGfx.lineStyle(2, col, 0.9);
        this.ringGfx.strokeCircle(pos.x, pos.y, r);
      }

      // 5. Update sprites on the hub
      if (vis) {
        vis.sensorSprite.setVisible(hub.hasSensor);
        vis.sensorSprite.setAlpha(hub.outageDays > 0 ? 0.35 : 0.95);
        vis.vaccineSprite.setVisible(hub.vaccinated);
        vis.genSprite.setVisible(hub.outageDays > 0);
        if (hub.outageDays > 0) {
          vis.genSprite.setScale(0.085 + 0.015 * Math.sin(this.animTime * 9));
        }

        vis.label.setColor(
          hub.outageDays > 0
            ? '#ff8ea3'
            : hub.infected && hub.detected
              ? '#ffd080'
              : hub.hasSensor
                ? '#aef3ff'
                : '#b7cee2'
        );
      }
    }
  }

  private updateCallouts(dt: number): void {
    for (let i = this.activeCallouts.length - 1; i >= 0; i--) {
      const c = this.activeCallouts[i];
      c.life += dt;
      c.textObj.y -= dt * 22;
      c.textObj.setAlpha(Math.max(0, 1 - c.life / c.maxLife));
      if (c.life >= c.maxLife) {
        c.textObj.destroy();
        this.activeCallouts.splice(i, 1);
      }
    }
  }
}
