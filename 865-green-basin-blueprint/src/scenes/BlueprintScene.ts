import Phaser from 'phaser';
import { BlueprintSimulation } from '../simulation';
import { ActiveCrisis, SaltPatch } from '../types';

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: number;
  size: number;
}

interface MistPuff {
  nx: number;
  ny: number;
  phase: number;
  speed: number;
  radius: number;
}

export interface SceneCallbacks {
  onSelectSaltPatch: (patch: SaltPatch) => void;
  onSelectCrisis: (crisis: ActiveCrisis) => void;
  onFirstPointer: () => void;
}

export class BlueprintScene extends Phaser.Scene {
  private sim!: BlueprintSimulation;
  private cb!: SceneCallbacks;

  private gridGfx!: Phaser.GameObjects.Graphics;
  private topoGfx!: Phaser.GameObjects.Graphics;
  private hydroGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private beaconGfx!: Phaser.GameObjects.Graphics;

  private hydroSprite!: Phaser.GameObjects.Image;
  private solarSprite!: Phaser.GameObjects.Image;
  private ecoSprite!: Phaser.GameObjects.Image;
  private dredgerSprites = new Map<number, Phaser.GameObjects.Image>();

  private mapLabels: Phaser.GameObjects.Text[] = [];
  private crisisLabels = new Map<number, Phaser.GameObjects.Text>();

  private sparks: SparkParticle[] = [];
  private mistPuffs: MistPuff[] = [];

  // Computed map layout rect inside viewport (clears top HUD & bottom controls)
  private mapX = 0;
  private mapY = 0;
  private mapW = 960;
  private mapH = 540;
  private basinCx = 480;
  private basinCy = 270;
  private basinRx = 260;
  private basinRy = 155;

  private resizeHandler?: () => void;

  constructor() {
    super({ key: 'BlueprintScene' });
  }

  public bind(sim: BlueprintSimulation, cb: SceneCallbacks): void {
    this.sim = sim;
    this.cb = cb;
  }

  public preload(): void {
    this.load.image('dredger', 'assets/sprites/dredger.png');
    this.load.image('hydro_intake', 'assets/sprites/hydro_intake.png');
    this.load.image('solar_substation', 'assets/sprites/solar_substation.png');
    this.load.image('eco_station', 'assets/sprites/eco_station.png');
  }

  public create(): void {
    this.cameras.main.setBackgroundColor('#061529');
    this.dredgerSprites.clear();
    this.crisisLabels.clear();
    this.mapLabels = [];
    this.sparks = [];

    // Seed gentle evaporation mist puffs
    this.mistPuffs = [];
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2 + (i % 3) * 0.4;
      const r = 0.15 + ((i * 0.23) % 0.65);
      this.mistPuffs.push({
        nx: Math.cos(a) * r,
        ny: Math.sin(a) * r * 0.72,
        phase: (i * 0.37) % 1,
        speed: 0.18 + (i % 4) * 0.04,
        radius: 10 + (i % 5) * 4,
      });
    }

    // Graphics layers back-to-front
    this.gridGfx = this.add.graphics().setDepth(1);
    this.topoGfx = this.add.graphics().setDepth(2);
    this.hydroGfx = this.add.graphics().setDepth(3);
    this.fxGfx = this.add.graphics().setDepth(12);
    this.beaconGfx = this.add.graphics().setDepth(18);

    // Core infrastructure raster sprites
    this.hydroSprite = this.add.image(0, 0, 'hydro_intake').setDepth(8).setOrigin(0.5, 0.5);
    this.solarSprite = this.add.image(0, 0, 'solar_substation').setDepth(8).setOrigin(0.5, 0.5);
    this.ecoSprite = this.add.image(0, 0, 'eco_station').setDepth(8).setOrigin(0.5, 0.5);

    // Topographic blueprint map labels
    const labelStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: '"Space Mono", monospace',
      fontSize: '11px',
      color: '#7dd3fc',
      backgroundColor: 'rgba(6, 21, 41, 0.72)',
      padding: { x: 5, y: 2 },
    };
    this.mapLabels = [
      this.add.text(0, 0, 'SEA-LEVEL INTAKE CANAL', labelStyle).setDepth(14).setOrigin(0.5, 0),
      this.add.text(0, 0, 'HVDC SOLAR ARRAY', labelStyle).setDepth(14).setOrigin(0.5, 0),
      this.add.text(0, 0, 'ECO BUFFER SANCTUARY', labelStyle).setDepth(14).setOrigin(0.5, 0),
      this.add.text(0, 0, '-133m DEPRESSION BASIN', {
        ...labelStyle,
        color: '#bae6fd',
        fontSize: '12px',
      }).setDepth(14).setOrigin(0.5, 0.5),
    ];

    // Pointer interaction on map (click salt crusts or crisis beacons)
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.cb?.onFirstPointer();
      if (!this.sim || this.sim.screen !== 'playing') return;
      this.handleMapClick(pointer.x, pointer.y);
    });

    this.updateLayout();
    this.resizeHandler = () => this.updateLayout();
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) this.scale.off('resize', this.resizeHandler);
    });
  }

  public spawnScrubBurst(nx: number, ny: number): void {
    const pos = this.basinToScreen(nx, ny);
    for (let i = 0; i < 9; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 25 + Math.random() * 55;
      this.sparks.push({
        x: pos.x + (Math.random() - 0.5) * 10,
        y: pos.y + (Math.random() - 0.5) * 10,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 0.35 + Math.random() * 0.25,
        maxLife: 0.6,
        color: i % 3 === 0 ? 0xfbbf24 : 0xe0f2fe,
        size: i % 3 === 0 ? 2.6 : 2.1,
      });
    }
  }

  private updateLayout(): void {
    const w = this.scale.width;
    const h = this.scale.height;

    const compactPhone = w <= 860 && h <= 460;
    const topReserve = compactPhone ? 58 : w <= 960 ? 116 : 86;
    const bottomReserve = compactPhone ? 54 : w <= 960 ? 124 : 104;
    const sidePad = compactPhone ? 12 : 24;

    this.mapX = sidePad;
    this.mapY = topReserve;
    this.mapW = Math.max(300, w - sidePad * 2);
    this.mapH = Math.max(180, h - topReserve - bottomReserve);

    this.basinCx = this.mapX + this.mapW * 0.52;
    this.basinCy = this.mapY + this.mapH * 0.52;
    this.basinRx = Math.min(this.mapW * 0.31, this.mapH * 0.62);
    this.basinRy = Math.min(this.mapH * 0.38, this.basinRx * 0.62);

    // Position infrastructure sprites
    const spriteScale = Math.max(0.22, Math.min(0.42, this.mapH / 1280));
    this.hydroSprite
      .setPosition(this.mapX + this.mapW * 0.14, this.basinCy)
      .setScale(spriteScale);
    this.solarSprite
      .setPosition(this.mapX + this.mapW * 0.82, this.mapY + this.mapH * 0.28)
      .setScale(spriteScale * 1.05);
    this.ecoSprite
      .setPosition(this.mapX + this.mapW * 0.80, this.mapY + this.mapH * 0.76)
      .setScale(spriteScale * 0.92);

    // Position blueprint map labels cleanly under each facility
    const labelOffset = 128 * spriteScale + 6;
    if (this.mapLabels.length >= 4) {
      this.mapLabels[0].setPosition(this.hydroSprite.x, this.hydroSprite.y + labelOffset);
      this.mapLabels[1].setPosition(this.solarSprite.x, this.solarSprite.y + labelOffset);
      this.mapLabels[2].setPosition(this.ecoSprite.x, this.ecoSprite.y + labelOffset * 0.85);
      this.mapLabels[3].setPosition(this.basinCx, this.basinCy - this.basinRy - 14);
      const depthStr = this.sim
        ? `-${this.sim.scenario.basinDepthMeters}m ${this.sim.scenario.name.toUpperCase()}`
        : '-133m DEPRESSION BASIN';
      this.mapLabels[3].setText(depthStr);
    }

    this.drawStaticBlueprintGrid();
  }

  private basinToScreen(nx: number, ny: number): { x: number; y: number } {
    return {
      x: this.basinCx + nx * this.basinRx,
      y: this.basinCy + ny * this.basinRy,
    };
  }

  private handleMapClick(px: number, py: number): void {
    // 1. Check flashing red crisis beacons first (high priority, generous 42px hit radius)
    for (const c of this.sim.activeCrises) {
      const cx = this.mapX + c.x * this.mapW;
      const cy = this.mapY + c.y * this.mapH;
      if (Math.hypot(px - cx, py - cy) <= 44) {
        this.cb.onSelectCrisis(c);
        return;
      }
    }

    // 2. Check salt crust patches inside the basin
    let closest: SaltPatch | null = null;
    let bestDist = Infinity;
    for (const p of this.sim.saltPatches) {
      const pos = this.basinToScreen(p.nx, p.ny);
      const hitR = Math.max(30, p.radius * this.basinRx + 16);
      const d = Math.hypot(px - pos.x, py - pos.y);
      if (d <= hitR && d < bestDist) {
        bestDist = d;
        closest = p;
      }
    }
    if (closest) {
      this.cb.onSelectSaltPatch(closest);
    }
  }

  private drawStaticBlueprintGrid(): void {
    const g = this.gridGfx;
    g.clear();
    const w = this.scale.width;
    const h = this.scale.height;

    // Subtle minor grid
    const minorStep = 32;
    g.lineStyle(1, 0x1e4b7a, 0.24);
    for (let x = 0; x <= w; x += minorStep) {
      g.lineBetween(x, 0, x, h);
    }
    for (let y = 0; y <= h; y += minorStep) {
      g.lineBetween(0, y, w, y);
    }

    // Crisp major blueprint grid
    const majorStep = 128;
    g.lineStyle(1, 0x38bdf8, 0.22);
    for (let x = 0; x <= w; x += majorStep) {
      g.lineBetween(x, 0, x, h);
    }
    for (let y = 0; y <= h; y += majorStep) {
      g.lineBetween(0, y, w, y);
    }

    // Outer blueprint drafting border with corner registration ticks
    g.lineStyle(1.5, 0x38bdf8, 0.35);
    g.strokeRect(this.mapX, this.mapY, this.mapW, this.mapH);

    // Compass rose in top-left of drafting frame
    const crX = this.mapX + 34;
    const crY = this.mapY + 34;
    g.lineStyle(1.2, 0x7dd3fc, 0.55);
    g.strokeCircle(crX, crY, 16);
    g.lineBetween(crX, crY - 21, crX, crY + 21);
    g.lineBetween(crX - 21, crY, crX + 21, crY);
    g.fillStyle(0x38bdf8, 0.85);
    g.fillTriangle(crX, crY - 20, crX - 4, crY - 6, crX + 4, crY - 6);

    // Blueprint scale bar in bottom-left of drafting frame
    const sbX = this.mapX + 18;
    const sbY = this.mapY + this.mapH - 18;
    g.lineStyle(1.5, 0x7dd3fc, 0.65);
    g.lineBetween(sbX, sbY, sbX + 96, sbY);
    g.lineBetween(sbX, sbY - 5, sbX, sbY + 2);
    g.lineBetween(sbX + 48, sbY - 4, sbX + 48, sbY + 2);
    g.lineBetween(sbX + 96, sbY - 5, sbX + 96, sbY + 2);
  }

  public update(_time: number, delta: number): void {
    if (!this.sim) return;
    const dt = Math.min(delta / 1000, 0.1);
    this.sim.step(dt);

    // Keep basin depth label synced if scenario changed
    if (this.mapLabels[3]) {
      this.mapLabels[3].setText(
        `-${this.sim.scenario.basinDepthMeters}m ${this.sim.scenario.name.toUpperCase()}`
      );
    }

    this.drawTopographyAndHydrology(dt);
    this.syncAndDrawDredgers();
    this.drawEffectsAndSparks(dt);
    this.drawCrisisBeacons();
  }

  private drawTopographyAndHydrology(dt: number): void {
    const t = this.sim.elapsedSec;
    const topo = this.topoGfx;
    const hydro = this.hydroGfx;
    topo.clear();
    hydro.clear();

    const cx = this.basinCx;
    const cy = this.basinCy;
    const rx = this.basinRx;
    const ry = this.basinRy;

    // 1. Concentric topographic elevation contour rings (desert plateau -> deep depression)
    const rings = [
      { scale: 1.32, fill: 0x0c2440, stroke: 0x38bdf8, alpha: 0.26 },
      { scale: 1.18, fill: 0x0e2a4a, stroke: 0x38bdf8, alpha: 0.34 },
      { scale: 1.04, fill: 0x103156, stroke: 0x7dd3fc, alpha: 0.45 },
      { scale: 0.88, fill: 0x0c2847, stroke: 0x38bdf8, alpha: 0.38 },
      { scale: 0.68, fill: 0x09203a, stroke: 0x38bdf8, alpha: 0.32 },
      { scale: 0.44, fill: 0x07192f, stroke: 0x38bdf8, alpha: 0.28 },
    ];

    for (const r of rings) {
      topo.fillStyle(r.fill, 0.72);
      topo.lineStyle(1.2, r.stroke, r.alpha);
      this.strokeOrganicEllipse(topo, cx, cy, rx * r.scale, ry * r.scale, true);
    }

    // 2. Eco Buffer Zone emerald halo around basin rim (scales with ecoBuffer slider)
    const ecoNorm = this.sim.params.ecoBuffer / 100;
    if (ecoNorm > 0.05) {
      const pulse = 0.75 + 0.25 * Math.sin(t * 2.2);
      topo.lineStyle(2.5 + ecoNorm * 4, 0x34d399, (0.18 + ecoNorm * 0.32) * pulse);
      this.strokeOrganicEllipse(topo, cx, cy, rx * 1.11, ry * 1.11, false);
    }

    // 3. Sea-Level Intake Canal channel from left edge -> Hydro Intake -> Basin
    const canalY = cy;
    const canalH = Math.max(18, ry * 0.17);
    const canalStartX = this.mapX;
    const canalEndX = cx - rx * 0.82;

    hydro.fillStyle(0x0b3b66, 0.92);
    hydro.fillRect(canalStartX, canalY - canalH / 2, canalEndX - canalStartX, canalH);
    hydro.lineStyle(2, 0x38bdf8, 0.85);
    hydro.lineBetween(canalStartX, canalY - canalH / 2, canalEndX, canalY - canalH / 2);
    hydro.lineBetween(canalStartX, canalY + canalH / 2, canalEndX, canalY + canalH / 2);

    // Animated flowing water chevrons inside the intake canal
    const flowSpeed = 35 + this.sim.params.intakeFlow * 1.25;
    const chevronSpacing = 34;
    const offset = (t * flowSpeed) % chevronSpacing;
    hydro.lineStyle(2, 0x7dd3fc, 0.8);
    for (let x = canalStartX + offset; x < canalEndX - 10; x += chevronSpacing) {
      hydro.beginPath();
      hydro.moveTo(x - 6, canalY - canalH * 0.28);
      hydro.lineTo(x + 4, canalY);
      hydro.lineTo(x - 6, canalY + canalH * 0.28);
      hydro.strokePath();
    }

    // 4. Flooded Basin Hydrology Water Fill (expands with basinFill)
    const fillScale = 0.45 + this.sim.metrics.basinFill * 0.54;
    hydro.fillStyle(0x0284c7, 0.44);
    hydro.lineStyle(2, 0x2dd4bf, 0.82);
    this.strokeOrganicEllipse(hydro, cx, cy, rx * fillScale, ry * fillScale, true);

    // Inner deep hydro core
    hydro.fillStyle(0x0369a1, 0.42);
    this.strokeOrganicEllipse(hydro, cx, cy, rx * fillScale * 0.72, ry * fillScale * 0.72, true);

    // Live water ripple contour rings pulsing outward
    const ripplePhase = (t * 0.45) % 1;
    hydro.lineStyle(1.2, 0x67e8f9, (1 - ripplePhase) * 0.42);
    this.strokeOrganicEllipse(
      hydro,
      cx,
      cy,
      rx * (0.2 + ripplePhase * fillScale * 0.75),
      ry * (0.2 + ripplePhase * fillScale * 0.75),
      false
    );

    // 5. Transcontinental HVDC Transmission Lines (Solar Substation -> Grid Corridors & Hydro Dam)
    const solarNorm = this.sim.params.solarGrid / 100;
    const sx = this.solarSprite.x;
    const sy = this.solarSprite.y;
    const hx = this.hydroSprite.x;
    const hy = this.hydroSprite.y;
    const topRightX = this.mapX + this.mapW;
    const topRightY = this.mapY + this.mapH * 0.12;
    const midRightY = this.mapY + this.mapH * 0.48;

    const lines = [
      { x1: hx, y1: hy - 22, x2: sx, y2: sy },
      { x1: sx, y1: sy, x2: topRightX, y2: topRightY },
      { x1: sx, y1: sy, x2: topRightX, y2: midRightY },
    ];
    for (const ln of lines) {
      hydro.lineStyle(1.8, 0xfbbf24, 0.25 + solarNorm * 0.55);
      hydro.lineBetween(ln.x1, ln.y1, ln.x2, ln.y2);

      // Animated golden HVDC energy pulses
      const pulseCount = Math.max(1, Math.round(1 + solarNorm * 3));
      for (let i = 0; i < pulseCount; i++) {
        const p = (t * (0.35 + solarNorm * 0.45) + i / pulseCount) % 1;
        const px = Phaser.Math.Linear(ln.x1, ln.x2, p);
        const py = Phaser.Math.Linear(ln.y1, ln.y2, p);
        hydro.fillStyle(0xfde68a, 0.85);
        hydro.fillCircle(px, py, 2.5 + solarNorm * 1.5);
      }
    }

    // 6. Salt Crust Patches inside the basin (clickable crystalline polygons)
    for (const patch of this.sim.saltPatches) {
      const pos = this.basinToScreen(patch.nx, patch.ny);
      const pr = Math.max(10, patch.radius * rx);
      const alpha = 0.42 + patch.thickness * 0.52;

      // Subtle warning outline if thick
      if (patch.thickness > 0.7) {
        hydro.lineStyle(1.8, 0xfbbf24, 0.65);
        hydro.strokeCircle(pos.x, pos.y, pr + 4);
      }

      // Crystalline salt crust polygon
      hydro.fillStyle(0xe0f2fe, alpha);
      hydro.lineStyle(1.5, 0xffffff, 0.85);
      hydro.beginPath();
      const verts = 7;
      for (let i = 0; i <= verts; i++) {
        const a = (i / verts) * Math.PI * 2 + patch.id * 0.7;
        const jag = 0.76 + 0.34 * Math.sin(i * 2.5 + patch.id);
        const vx = pos.x + Math.cos(a) * pr * jag;
        const vy = pos.y + Math.sin(a) * pr * 0.74 * jag;
        if (i === 0) hydro.moveTo(vx, vy);
        else hydro.lineTo(vx, vy);
      }
      hydro.closePath();
      hydro.fillPath();
      hydro.strokePath();

      // Inner bright crystal core
      hydro.fillStyle(0xffffff, alpha * 0.7);
      hydro.fillCircle(pos.x, pos.y, pr * 0.34);
    }

    // 7. Gentle rising evaporation mist puffs
    for (const m of this.mistPuffs) {
      m.phase = (m.phase + dt * m.speed * this.sim.metrics.evaporationRate) % 1;
      const base = this.basinToScreen(m.nx, m.ny);
      const liftY = base.y - m.phase * 26;
      const a = Math.sin(m.phase * Math.PI) * 0.16 * this.sim.metrics.evaporationRate;
      hydro.fillStyle(0xbae6fd, a);
      hydro.fillCircle(base.x, liftY, m.radius * (0.7 + m.phase * 0.6));
    }
  }

  private strokeOrganicEllipse(
    g: Phaser.GameObjects.Graphics,
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    fill: boolean
  ): void {
    const steps = 40;
    g.beginPath();
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      // Subtle topographic contour undulation
      const wobble = 1 + 0.045 * Math.sin(a * 3 + 0.6) + 0.025 * Math.cos(a * 5 - 0.4);
      const x = cx + Math.cos(a) * rx * wobble;
      const y = cy + Math.sin(a) * ry * wobble;
      if (i === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.closePath();
    if (fill) g.fillPath();
    g.strokePath();
  }

  private syncAndDrawDredgers(): void {
    const activeIds = new Set<number>();
    const dredgerScale = Math.max(0.16, Math.min(0.28, this.mapH / 2000));

    for (const d of this.sim.dredgers) {
      activeIds.add(d.id);
      let sp = this.dredgerSprites.get(d.id);
      if (!sp) {
        sp = this.add.image(0, 0, 'dredger').setDepth(10).setOrigin(0.5, 0.5);
        this.dredgerSprites.set(d.id, sp);
      }
      const pos = this.basinToScreen(d.nx, d.ny);
      sp.setPosition(pos.x, pos.y);
      sp.setRotation(d.angle);
      sp.setScale(dredgerScale);

      // Draw wake & target line on fxGfx
      if (d.targetPatchId !== null) {
        const target = this.sim.saltPatches.find((p) => p.id === d.targetPatchId);
        if (target) {
          const tpos = this.basinToScreen(target.nx, target.ny);
          this.fxGfx.lineStyle(1.2, 0x38bdf8, d.manualTargetId ? 0.65 : 0.25);
          this.fxGfx.lineBetween(pos.x, pos.y, tpos.x, tpos.y);
        }
      }

      // Active scrubbing ring glow at bow
      if (d.scrubbing) {
        const bowX = pos.x + Math.cos(d.angle) * (110 * dredgerScale);
        const bowY = pos.y + Math.sin(d.angle) * (110 * dredgerScale);
        this.fxGfx.lineStyle(2, 0xfbbf24, 0.85);
        this.fxGfx.strokeCircle(bowX, bowY, 7 + Math.sin(this.sim.elapsedSec * 24) * 2.5);
      }
    }

    // Remove retired dredger sprites
    for (const [id, sp] of this.dredgerSprites.entries()) {
      if (!activeIds.has(id)) {
        sp.destroy();
        this.dredgerSprites.delete(id);
      }
    }
  }

  private drawEffectsAndSparks(dt: number): void {
    const g = this.fxGfx;
    g.clear();

    // Redraw dredger lines & bow arcs cleanly after clear
    const dredgerScale = Math.max(0.16, Math.min(0.28, this.mapH / 2000));
    for (const d of this.sim.dredgers) {
      const pos = this.basinToScreen(d.nx, d.ny);
      if (d.targetPatchId !== null) {
        const target = this.sim.saltPatches.find((p) => p.id === d.targetPatchId);
        if (target) {
          const tpos = this.basinToScreen(target.nx, target.ny);
          g.lineStyle(1.3, d.manualTargetId ? 0xfbbf24 : 0x38bdf8, d.manualTargetId ? 0.72 : 0.28);
          g.lineBetween(pos.x, pos.y, tpos.x, tpos.y);
        }
      }
      if (d.scrubbing) {
        const bowX = pos.x + Math.cos(d.angle) * (108 * dredgerScale);
        const bowY = pos.y + Math.sin(d.angle) * (108 * dredgerScale);
        g.lineStyle(2, 0xfbbf24, 0.88);
        g.strokeCircle(bowX, bowY, 6 + Math.sin(this.sim.elapsedSec * 28) * 2.5);
      }
    }

    // Update & render scrubbing sparks/spray
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.life -= dt;
      if (s.life <= 0) {
        this.sparks.splice(i, 1);
        continue;
      }
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      const a = Math.max(0, s.life / s.maxLife);
      g.fillStyle(s.color, a);
      g.fillCircle(s.x, s.y, s.size);
    }
  }

  private drawCrisisBeacons(): void {
    const g = this.beaconGfx;
    g.clear();

    const activeUids = new Set<number>();
    const t = this.sim.elapsedSec;

    for (const c of this.sim.activeCrises) {
      activeUids.add(c.uid);
      const x = this.mapX + c.x * this.mapW;
      const y = this.mapY + c.y * this.mapH;

      // Pulsing radar rings
      const pulse1 = (t * 1.4) % 1;
      const pulse2 = (t * 1.4 + 0.5) % 1;
      g.lineStyle(2.5, 0xef4444, (1 - pulse1) * 0.9);
      g.strokeCircle(x, y, 16 + pulse1 * 34);
      g.lineStyle(2, 0xf87171, (1 - pulse2) * 0.75);
      g.strokeCircle(x, y, 16 + pulse2 * 34);

      // Solid flashing red warning badge
      const flash = 0.78 + 0.22 * Math.sin(t * 10);
      g.fillStyle(0xdc2626, flash);
      g.lineStyle(2.5, 0xfecaca, 1);
      g.fillCircle(x, y, 18);
      g.strokeCircle(x, y, 18);

      // Exclamation mark inside beacon
      g.fillStyle(0xffffff, 1);
      g.fillRect(x - 2, y - 9, 4, 11);
      g.fillCircle(x, y + 7, 2.3);

      // Countdown ring
      const ratio = Math.max(0, c.timeRemaining / c.maxTime);
      g.lineStyle(3, 0xfbbf24, 0.95);
      g.beginPath();
      g.arc(x, y, 23, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio, false);
      g.strokePath();

      // Label pill below beacon
      let lbl = this.crisisLabels.get(c.uid);
      if (!lbl) {
        lbl = this.add.text(x, y + 28, `ALERT: ${c.template.zoneLabel}`, {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: '12px',
          fontStyle: 'bold',
          color: '#fef2f2',
          backgroundColor: 'rgba(185, 28, 28, 0.92)',
          padding: { x: 6, y: 3 },
        }).setDepth(19).setOrigin(0.5, 0);
        this.crisisLabels.set(c.uid, lbl);
      }
      lbl.setPosition(x, y + 28);
    }

    // Cleanup resolved crisis labels
    for (const [uid, lbl] of this.crisisLabels.entries()) {
      if (!activeUids.has(uid)) {
        lbl.destroy();
        this.crisisLabels.delete(uid);
      }
    }
  }
}
