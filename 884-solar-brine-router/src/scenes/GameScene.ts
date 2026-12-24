import Phaser from 'phaser';
import type { GameAudio } from '../audio';
import type { DesalSimulation } from '../sim';
import type { FlowType, NodeKind, NodeRuntime, PipeConnection } from '../types';
import type { UIController } from '../ui';

interface SeagrassInstance {
  sprite: Phaser.GameObjects.Image;
  baseX: number;
  baseY: number;
  phase: number;
  baseScale: number;
}

interface NodeVisual {
  id: string;
  container: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Image;
  ring: Phaser.GameObjects.Graphics;
  barBg: Phaser.GameObjects.Graphics;
  barFill: Phaser.GameObjects.Graphics;
  label: Phaser.GameObjects.Text;
  readout: Phaser.GameObjects.Text;
}

const VIRTUAL_W = 1280;
const VIRTUAL_H = 720;

const FLOW_COLORS: Record<FlowType, { main: number; glow: number; pulse: number }> = {
  seawater: { main: 0x2563eb, glow: 0x3b82f6, pulse: 0x93c5fd },
  fresh: { main: 0x06b6d4, glow: 0x22d3ee, pulse: 0xe0f2fe },
  power: { main: 0xf59e0b, glow: 0xfbbf24, pulse: 0xfef08a },
  brine: { main: 0x9333ea, glow: 0xc084fc, pulse: 0x34d399 },
  pressure: { main: 0x14b8a6, glow: 0x2dd4bf, pulse: 0x99f6e4 },
};

const SPRITE_BY_KIND: Record<NodeKind, string> = {
  intake: 'node_intake',
  ro: 'node_ro',
  exchanger: 'node_exchanger',
  solar: 'node_solar',
  battery: 'node_battery',
  reservoir: 'node_reservoir',
  city: 'node_city',
  extractor: 'node_extractor',
};

export class GameScene extends Phaser.Scene {
  private sim!: DesalSimulation;
  private ui!: UIController;
  private audio!: GameAudio;

  private worldRoot!: Phaser.GameObjects.Container;
  private bgImage!: Phaser.GameObjects.Image;
  private oceanFxGfx!: Phaser.GameObjects.Graphics;
  private pipeGfx!: Phaser.GameObjects.Graphics;
  private pulseGfx!: Phaser.GameObjects.Graphics;
  private dragGfx!: Phaser.GameObjects.Graphics;
  private skyOverlayGfx!: Phaser.GameObjects.Graphics;
  private seagrassList: SeagrassInstance[] = [];
  private nodeVisuals: Map<string, NodeVisual> = new Map();

  private selectedNodeId: string | null = null;
  private isDraggingFromNode = false;
  private pointerWorld = { x: 0, y: 0 };
  private animTime = 0;

  // World-to-screen transform cache
  private worldScale = 1;
  private worldOffsetX = 0;
  private worldOffsetY = 0;

  constructor() {
    super({ key: 'GameScene' });
  }

  public configure(sim: DesalSimulation, ui: UIController, audio: GameAudio): void {
    this.sim = sim;
    this.ui = ui;
    this.audio = audio;
  }

  preload(): void {
    this.load.image('coastal_map', 'assets/backgrounds/coastal_map.png');
    this.load.image('seagrass_bed', 'assets/sprites/seagrass_bed.png');
    this.load.image('node_intake', 'assets/sprites/node_intake.png');
    this.load.image('node_ro', 'assets/sprites/node_ro.png');
    this.load.image('node_exchanger', 'assets/sprites/node_exchanger.png');
    this.load.image('node_solar', 'assets/sprites/node_solar.png');
    this.load.image('node_battery', 'assets/sprites/node_battery.png');
    this.load.image('node_reservoir', 'assets/sprites/node_reservoir.png');
    this.load.image('node_city', 'assets/sprites/node_city.png');
    this.load.image('node_extractor', 'assets/sprites/node_extractor.png');
  }

  create(): void {
    this.selectedNodeId = null;
    this.isDraggingFromNode = false;
    this.seagrassList = [];
    this.nodeVisuals.clear();

    this.worldRoot = this.add.container(0, 0);

    // 1. Coastal schematic background (2048x1024 -> fitted to 1280x720 virtual board)
    this.bgImage = this.add.image(VIRTUAL_W / 2, VIRTUAL_H / 2, 'coastal_map');
    const bgScale = Math.max(VIRTUAL_W / this.bgImage.width, VIRTUAL_H / this.bgImage.height);
    this.bgImage.setScale(bgScale);
    this.worldRoot.add(this.bgImage);

    // 2. Ocean ripples & seagrass beds along the left turquoise coastal shelf
    this.oceanFxGfx = this.add.graphics();
    this.worldRoot.add(this.oceanFxGfx);

    const grassCoords = [
      { x: 118, y: 215, scale: 0.34, phase: 0.0 },
      { x: 185, y: 315, scale: 0.38, phase: 1.3 },
      { x: 132, y: 445, scale: 0.42, phase: 2.6 },
      { x: 215, y: 535, scale: 0.36, phase: 3.9 },
      { x: 145, y: 610, scale: 0.32, phase: 5.1 },
    ];
    for (const g of grassCoords) {
      const spr = this.add.image(g.x, g.y, 'seagrass_bed').setScale(g.scale);
      this.worldRoot.add(spr);
      this.seagrassList.push({
        sprite: spr,
        baseX: g.x,
        baseY: g.y,
        phase: g.phase,
        baseScale: g.scale,
      });
    }

    // Coastal Seagrass label
    const grassLabel = this.add
      .text(165, 655, 'COASTAL SEAGRASS ZONE', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#6ee7b7',
        stroke: '#041424',
        strokeThickness: 3,
      })
      .setOrigin(0.5);
    this.worldRoot.add(grassLabel);

    // 3. Pipe & flow pulse layers
    this.pipeGfx = this.add.graphics();
    this.pulseGfx = this.add.graphics();
    this.dragGfx = this.add.graphics();
    this.worldRoot.add([this.pipeGfx, this.pulseGfx, this.dragGfx]);

    // 4. Sky / Cloud / Night atmospheric layer (above background, subtle over world)
    this.skyOverlayGfx = this.add.graphics();
    this.worldRoot.add(this.skyOverlayGfx);

    // Build nodes for current shift
    this.rebuildShiftNodes();

    // Listen for shift changes
    const onShiftLoaded = () => {
      this.selectedNodeId = null;
      this.isDraggingFromNode = false;
      this.rebuildShiftNodes();
    };
    this.sim.on('shiftLoaded', onShiftLoaded);

    // Pointer input for click/drag pipe routing & pipe removal
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.audio.unlockAndStartBgm();
      if (this.sim.screen !== 'playing' || this.sim.modalPaused) return;
      this.updatePointerWorld(pointer);
      const hitNode = this.findNodeAt(this.pointerWorld.x, this.pointerWorld.y);

      if (pointer.rightButtonDown() || this.sim.toolMode === 'remove') {
        const hitPipe = this.findPipeAt(this.pointerWorld.x, this.pointerWorld.y);
        if (hitPipe) {
          this.sim.disconnectById(hitPipe.id);
        } else if (hitNode) {
          // Disconnect any pipe attached to this node if clicked in remove mode
          const attached = this.sim.connections.find(
            (c) => c.from === hitNode.id || c.to === hitNode.id
          );
          if (attached) {
            this.sim.disconnectById(attached.id);
          }
        }
        this.selectedNodeId = null;
        this.isDraggingFromNode = false;
        return;
      }

      if (hitNode) {
        if (this.selectedNodeId && this.selectedNodeId !== hitNode.id) {
          // Tap-to-connect second node!
          const ok = this.sim.connect(this.selectedNodeId, hitNode.id);
          if (ok) {
            this.selectedNodeId = null;
            this.isDraggingFromNode = false;
            return;
          }
        }
        this.selectedNodeId = hitNode.id;
        this.isDraggingFromNode = true;
      } else {
        this.selectedNodeId = null;
        this.isDraggingFromNode = false;
      }
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      this.updatePointerWorld(pointer);
    });

    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (!this.isDraggingFromNode || !this.selectedNodeId) return;
      this.updatePointerWorld(pointer);
      const hitNode = this.findNodeAt(this.pointerWorld.x, this.pointerWorld.y);
      if (hitNode && hitNode.id !== this.selectedNodeId) {
        this.sim.connect(this.selectedNodeId, hitNode.id);
        this.selectedNodeId = null;
      }
      this.isDraggingFromNode = false;
    });

    // Responsive resize handler
    const onResize = () => this.layoutWorld();
    this.scale.on('resize', onResize);
    this.layoutWorld();

    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
      this.sim.off('shiftLoaded', onShiftLoaded);
    });

    this.ui.setSceneReady();
  }

  private layoutWorld(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    if (!w || !h || !this.worldRoot) return;

    // Fit the 1280x720 schematic board cleanly while leaving breathing room for top/bottom HUD
    const padX = w < 600 ? 12 : 24;
    const padTop = w < 600 ? 68 : 60;
    const padBottom = w < 600 ? 74 : 62;
    const availW = Math.max(240, w - padX * 2);
    const availH = Math.max(200, h - padTop - padBottom);

    // Use cover-like background fill on full canvas, and fit nodes cleanly inside safe playfield
    const fitScale = Math.min(availW / 1060, availH / 580);
    this.worldScale = Math.max(0.32, Math.min(1.45, fitScale));

    // Center virtual board center (640, 385) inside the safe viewport area
    const centerX = w / 2;
    const centerY = padTop + availH / 2;
    this.worldOffsetX = centerX - 640 * this.worldScale;
    this.worldOffsetY = centerY - 385 * this.worldScale;

    this.worldRoot.setPosition(this.worldOffsetX, this.worldOffsetY);
    this.worldRoot.setScale(this.worldScale);

    // Ensure background always covers entire screen regardless of portrait/landscape aspect
    const reqBgW = w / this.worldScale + 40;
    const reqBgH = h / this.worldScale + 40;
    const bgScale = Math.max(reqBgW / this.bgImage.width, reqBgH / this.bgImage.height);
    this.bgImage.setScale(bgScale);
  }

  private updatePointerWorld(pointer: Phaser.Input.Pointer): void {
    this.pointerWorld.x = (pointer.x - this.worldOffsetX) / this.worldScale;
    this.pointerWorld.y = (pointer.y - this.worldOffsetY) / this.worldScale;
  }

  private rebuildShiftNodes(): void {
    for (const nv of this.nodeVisuals.values()) {
      nv.container.destroy(true);
    }
    this.nodeVisuals.clear();

    for (const node of this.sim.nodes.values()) {
      const container = this.add.container(node.x, node.y);

      const ring = this.add.graphics();
      const sprite = this.add.image(0, 0, SPRITE_BY_KIND[node.kind]).setScale(0.41);

      const barBg = this.add.graphics();
      const barFill = this.add.graphics();

      const label = this.add
        .text(0, 62, node.label, {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: '14px',
          fontStyle: 'bold',
          color: '#edf7ff',
          stroke: '#041424',
          strokeThickness: 4,
        })
        .setOrigin(0.5, 0);

      const readout = this.add
        .text(0, 79, '', {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '11px',
          fontStyle: 'bold',
          color: '#38e8ff',
          stroke: '#041424',
          strokeThickness: 3,
        })
        .setOrigin(0.5, 0);

      container.add([ring, sprite, barBg, barFill, label, readout]);
      this.worldRoot.add(container);

      this.nodeVisuals.set(node.id, {
        id: node.id,
        container,
        sprite,
        ring,
        barBg,
        barFill,
        label,
        readout,
      });
    }
  }

  private findNodeAt(wx: number, wy: number): NodeRuntime | null {
    let best: NodeRuntime | null = null;
    let bestDist = 66;
    for (const node of this.sim.nodes.values()) {
      const d = Math.hypot(wx - node.x, wy - node.y);
      if (d < bestDist) {
        bestDist = d;
        best = node;
      }
    }
    return best;
  }

  private findPipeAt(wx: number, wy: number): PipeConnection | null {
    let best: PipeConnection | null = null;
    let bestDist = 18;
    for (const conn of this.sim.connections) {
      const pts = this.getPipePoints(conn.from, conn.to);
      for (let i = 0; i < pts.length - 1; i++) {
        const d = this.distToSegment(wx, wy, pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y);
        if (d < bestDist) {
          bestDist = d;
          best = conn;
        }
      }
    }
    return best;
  }

  private distToSegment(px: number, py: number, x1: number, y1: number, x2: number, y2: number): number {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return Math.hypot(px - x1, py - y1);
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }

  /**
   * Computes a crisp orthogonal/chamfered blueprint schematic polyline between two nodes.
   */
  private getPipePoints(fromId: string, toId: string): Array<{ x: number; y: number }> {
    const a = this.sim.nodes.get(fromId);
    const b = this.sim.nodes.get(toId);
    if (!a || !b) return [];

    const dx = b.x - a.x;
    const dy = b.y - a.y;
    if (Math.abs(dx) < 24 || Math.abs(dy) < 24) {
      return [
        { x: a.x, y: a.y },
        { x: b.x, y: b.y },
      ];
    }

    // 45-degree chamfered circuit trace!
    const midX = a.x + dx * 0.5;
    const chamfer = Math.min(26, Math.abs(dx) * 0.22, Math.abs(dy) * 0.25);
    const sx = Math.sign(dx);
    const sy = Math.sign(dy);

    return [
      { x: a.x, y: a.y },
      { x: midX - sx * chamfer, y: a.y },
      { x: midX, y: a.y + sy * chamfer },
      { x: midX, y: b.y - sy * chamfer },
      { x: midX + sx * chamfer, y: b.y },
      { x: b.x, y: b.y },
    ];
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.animTime += dt;

    this.sim.step(dt);
    this.ui.updateHud();

    this.renderOceanAndSeagrass();
    this.renderPipesAndPulses();
    this.renderDragPreview();
    this.renderNodes();
    this.renderSkyAtmosphere();
  }

  private renderOceanAndSeagrass(): void {
    const health = this.sim.seagrassHealth / 100;
    const discharging = this.sim.brineDischarging;

    // Gentle animated seagrass sway + vitality tint
    for (const g of this.seagrassList) {
      g.sprite.rotation = Math.sin(this.animTime * 1.4 + g.phase) * 0.09;
      const scalePulse = 1 + Math.sin(this.animTime * 2.0 + g.phase) * 0.03;
      g.sprite.setScale(g.baseScale * scalePulse * (0.75 + 0.25 * health));

      if (health > 0.8) {
        g.sprite.clearTint();
      } else if (health > 0.45) {
        g.sprite.setTint(0xb5b35c); // muted olive
      } else {
        g.sprite.setTint(0x9a6b52); // stressed brown
      }
    }

    // Subtle ocean wave rings & brine outfall warning ripples
    this.oceanFxGfx.clear();
    for (let i = 0; i < 3; i++) {
      const phase = (this.animTime * 0.35 + i * 0.33) % 1;
      const radius = 24 + phase * 70;
      const alpha = (1 - phase) * 0.16;
      this.oceanFxGfx.lineStyle(2, 0x38e8ff, alpha);
      this.oceanFxGfx.strokeCircle(170, 390, radius);
    }

    if (discharging) {
      for (let i = 0; i < 3; i++) {
        const phase = (this.animTime * 0.9 + i * 0.33) % 1;
        const radius = 18 + phase * 95;
        const alpha = (1 - phase) * 0.52;
        this.oceanFxGfx.lineStyle(3.5, 0xfb7185, alpha);
        this.oceanFxGfx.strokeCircle(255, 445, radius);
      }
    }
  }

  private renderPipesAndPulses(): void {
    this.pipeGfx.clear();
    this.pulseGfx.clear();

    for (const conn of this.sim.connections) {
      const pts = this.getPipePoints(conn.from, conn.to);
      if (pts.length < 2) continue;

      const palette = FLOW_COLORS[conn.flowType];
      const active = conn.flowRate > 0.04;

      // Outer schematic glow
      this.pipeGfx.lineStyle(active ? 12 : 8, palette.glow, active ? 0.26 : 0.12);
      this.strokePolyline(this.pipeGfx, pts);

      // Core pipe body
      this.pipeGfx.lineStyle(5, palette.main, active ? 0.96 : 0.48);
      this.strokePolyline(this.pipeGfx, pts);

      // Crisp inner highlight rail
      this.pipeGfx.lineStyle(1.8, 0xffffff, active ? 0.45 : 0.15);
      this.strokePolyline(this.pipeGfx, pts);

      // Animated traveling flow pulses!
      if (active) {
        const segLengths: number[] = [];
        let totalLen = 0;
        for (let i = 0; i < pts.length - 1; i++) {
          const l = Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
          segLengths.push(l);
          totalLen += l;
        }
        if (totalLen > 1) {
          const pulseCount = Math.max(3, Math.floor(totalLen / 58));
          const speed = 75 + conn.flowRate * 115;
          for (let p = 0; p < pulseCount; p++) {
            const dist = ((this.animTime * speed + (p * totalLen) / pulseCount) % totalLen);
            const pos = this.samplePolyline(pts, segLengths, dist);
            this.pulseGfx.fillStyle(palette.pulse, 0.95);
            this.pulseGfx.fillCircle(pos.x, pos.y, conn.flowType === 'power' ? 4.2 : 4.8);
            this.pulseGfx.fillStyle(palette.glow, 0.38);
            this.pulseGfx.fillCircle(pos.x, pos.y, 9.5);
          }
        }
      }
    }
  }

  private renderDragPreview(): void {
    this.dragGfx.clear();

    // Draw guided tutorial pulsing connector line if active
    const tut = this.sim.getActiveTutorialStep();
    if (tut && tut.highlightFrom && tut.highlightTo && !this.sim.modalPaused) {
      const a = this.sim.nodes.get(tut.highlightFrom);
      const b = this.sim.nodes.get(tut.highlightTo);
      if (a && b && !this.sim.hasConnection(a.id, b.id)) {
        const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 5.2);
        this.dragGfx.lineStyle(3, 0x38e8ff, 0.35 + pulse * 0.45);
        this.dragGfx.strokeCircle(a.x, a.y, 60 + pulse * 7);
        this.dragGfx.strokeCircle(b.x, b.y, 60 + pulse * 7);

        // Animated marching dots from A -> B
        for (let i = 0; i < 6; i++) {
          const t = ((this.animTime * 0.6 + i / 6) % 1);
          const x = Phaser.Math.Linear(a.x, b.x, t);
          const y = Phaser.Math.Linear(a.y, b.y, t);
          this.dragGfx.fillStyle(0x38e8ff, 0.85);
          this.dragGfx.fillCircle(x, y, 4);
        }
      }
    }

    // Active drag / selected source preview
    if (!this.selectedNodeId) return;
    const src = this.sim.nodes.get(this.selectedNodeId);
    if (!src) return;

    const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 7);

    // Highlight valid target nodes
    for (const target of this.sim.nodes.values()) {
      if (target.id === src.id) continue;
      const flowType =
        this.sim.canConnect(src.id, target.id) ?? this.sim.canConnect(target.id, src.id);
      if (flowType) {
        const col = FLOW_COLORS[flowType].glow;
        this.dragGfx.lineStyle(3.5, col, 0.55 + pulse * 0.4);
        this.dragGfx.strokeCircle(target.x, target.y, 58 + pulse * 5);
      }
    }

    if (this.isDraggingFromNode) {
      this.dragGfx.lineStyle(4, 0x38e8ff, 0.8);
      this.dragGfx.beginPath();
      this.dragGfx.moveTo(src.x, src.y);
      this.dragGfx.lineTo(this.pointerWorld.x, this.pointerWorld.y);
      this.dragGfx.strokePath();
      this.dragGfx.fillStyle(0xffffff, 0.9);
      this.dragGfx.fillCircle(this.pointerWorld.x, this.pointerWorld.y, 6);
    }
  }

  private renderNodes(): void {
    const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 4.5);

    for (const [id, nv] of this.nodeVisuals.entries()) {
      const node = this.sim.nodes.get(id);
      if (!node) continue;

      nv.ring.clear();
      nv.barBg.clear();
      nv.barFill.clear();

      const isSelected = this.selectedNodeId === id;

      // Subtle animated rotation for intake turbine when active
      if (node.kind === 'intake' && node.activity > 0.05) {
        nv.sprite.rotation += 0.015 * node.activity;
      }

      // Outer node backing halo
      const ringColor = isSelected
        ? 0x38e8ff
        : node.warning
          ? 0xfb7185
          : node.acidWashTimer > 0
            ? 0x34d399
            : node.activity > 0.05
              ? 0x22d3ee
              : 0x335c85;

      nv.ring.fillStyle(0x061930, 0.72);
      nv.ring.fillCircle(0, 0, 54);
      nv.ring.lineStyle(isSelected ? 4 : 2.5, ringColor, isSelected ? 1 : node.warning ? 0.5 + pulse * 0.5 : 0.75);
      nv.ring.strokeCircle(0, 0, 54);

      // Acid wash fizz bubbles around extractor
      if (node.acidWashTimer > 0) {
        for (let i = 0; i < 6; i++) {
          const ang = this.animTime * 3.5 + i * (Math.PI / 3);
          const r = 34 + Math.sin(this.animTime * 6 + i) * 10;
          nv.ring.fillStyle(0x6ee7b7, 0.85);
          nv.ring.fillCircle(Math.cos(ang) * r, Math.sin(ang) * r, 4.5);
        }
      }

      // Mini status gauge bar for battery, reservoir, extractor fouling, city goal
      let barValue: number | null = null;
      let barColor = 0x38e8ff;
      if (node.kind === 'battery') {
        barValue = node.level;
        barColor = 0xfbbf24;
      } else if (node.kind === 'reservoir') {
        barValue = node.level;
        barColor = 0x38e8ff;
      } else if (node.kind === 'extractor') {
        barValue = node.fouling;
        barColor = node.fouling > 0.6 ? 0xfb7185 : 0xc084fc;
      } else if (node.kind === 'city') {
        barValue = node.level;
        barColor = 0x34d399;
      }

      if (barValue !== null) {
        const bw = 66;
        const bh = 6;
        const bx = -bw / 2;
        const by = 52;
        nv.barBg.fillStyle(0x031120, 0.85);
        nv.barBg.fillRoundedRect(bx, by, bw, bh, 3);
        nv.barFill.fillStyle(barColor, 0.95);
        nv.barFill.fillRoundedRect(bx, by, Math.max(0, bw * Math.min(1, barValue)), bh, 3);
      }

      nv.readout.setText(node.readout);
      nv.readout.setColor(node.warning ? '#fb7185' : node.acidWashTimer > 0 ? '#6ee7b7' : '#38e8ff');
    }
  }

  private renderSkyAtmosphere(): void {
    this.skyOverlayGfx.clear();
    if (!this.sim.shift.hasDayNightCycle) return;

    // Gentle night/dusk cobalt tint
    const darkness = Math.max(0, 1 - this.sim.sunlight) * 0.28;
    if (darkness > 0.02) {
      this.skyOverlayGfx.fillStyle(0x030c1c, darkness);
      this.skyOverlayGfx.fillRect(-400, -300, VIRTUAL_W + 800, VIRTUAL_H + 600);
    }

    // Soft drifting cloud shadows when cloudCover > 0.1
    if (this.sim.cloudCover > 0.1) {
      const alpha = this.sim.cloudCover * 0.24;
      this.skyOverlayGfx.fillStyle(0x94a3b8, alpha);
      for (let i = 0; i < 3; i++) {
        const cx = ((this.animTime * 48 + i * 440) % (VIRTUAL_W + 300)) - 150;
        const cy = 150 + i * 165;
        this.skyOverlayGfx.fillEllipse(cx, cy, 320, 120);
        this.skyOverlayGfx.fillEllipse(cx + 85, cy - 22, 220, 95);
      }
    }
  }

  private strokePolyline(gfx: Phaser.GameObjects.Graphics, pts: Array<{ x: number; y: number }>): void {
    gfx.beginPath();
    gfx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) {
      gfx.lineTo(pts[i].x, pts[i].y);
    }
    gfx.strokePath();
  }

  private samplePolyline(
    pts: Array<{ x: number; y: number }>,
    segLengths: number[],
    dist: number
  ): { x: number; y: number } {
    let rem = dist;
    for (let i = 0; i < segLengths.length; i++) {
      const len = segLengths[i];
      if (rem <= len || i === segLengths.length - 1) {
        const t = len > 0 ? Math.max(0, Math.min(1, rem / len)) : 0;
        return {
          x: Phaser.Math.Linear(pts[i].x, pts[i + 1].x, t),
          y: Phaser.Math.Linear(pts[i].y, pts[i + 1].y, t),
        };
      }
      rem -= len;
    }
    return pts[pts.length - 1];
  }
}
