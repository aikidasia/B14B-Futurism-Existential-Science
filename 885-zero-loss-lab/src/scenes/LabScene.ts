import Phaser from 'phaser';
import type { LabAudio } from '../audio';
import type { LabSimulation } from '../simulation';

interface ElectronParticle {
  x: number; // -1..1 normalized inside particle chamber
  y: number; // -1..1
  vx: number;
  vy: number;
  lane: number;
}

interface FrostParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: number;
}

interface DragToolEntry {
  kind: 'cryo' | 'flux' | 'stabilizer';
  sprite: Phaser.GameObjects.Image;
  label: Phaser.GameObjects.Text;
  dockX: number;
  dockY: number;
  dragging: boolean;
}

export class LabScene extends Phaser.Scene {
  private sim!: LabSimulation;
  private audio!: LabAudio;
  private onSceneReady?: () => void;

  private bgImage!: Phaser.GameObjects.Image;
  private rigGraphics!: Phaser.GameObjects.Graphics;
  private fluxGraphics!: Phaser.GameObjects.Graphics;
  private particleGraphics!: Phaser.GameObjects.Graphics;
  private fxGraphics!: Phaser.GameObjects.Graphics;

  private puckSprite!: Phaser.GameObjects.Image;
  private carriageSprite!: Phaser.GameObjects.Image;
  private rigLabelText!: Phaser.GameObjects.Text;
  private chamberHintText!: Phaser.GameObjects.Text;

  private tools: DragToolEntry[] = [];
  private electrons: ElectronParticle[] = [];
  private fxParticles: FrostParticle[] = [];

  // Cached layout geometry
  private cx = 640;
  private cy = 360;
  private rigW = 360;
  private rigH = 260;
  private chamberY = 360;
  private puckBaseY = 395;
  private railY = 315;
  private unitScale = 1;
  private elapsed = 0;
  private hissCooldown = 0;

  constructor() {
    super({ key: 'LabScene' });
  }

  public bindSystems(sim: LabSimulation, audio: LabAudio, onSceneReady?: () => void): void {
    this.sim = sim;
    this.audio = audio;
    this.onSceneReady = onSceneReady;
  }

  preload(): void {
    this.load.image('lab_bg', 'assets/backgrounds/lab_bg.png');
    this.load.image('maglev_carriage', 'assets/sprites/maglev_carriage.png');
    this.load.image('superconductor_puck', 'assets/sprites/superconductor_puck.png');
    this.load.image('cryo_nozzle', 'assets/sprites/cryo_nozzle.png');
    this.load.image('flux_probe', 'assets/sprites/flux_probe.png');
    this.load.image('thermal_stabilizer', 'assets/sprites/thermal_stabilizer.png');
  }

  create(): void {
    this.elapsed = 0;
    this.fxParticles = [];
    this.tools = [];

    // Initialize 16 electrons inside the microscopic particle chamber
    this.electrons = [];
    for (let i = 0; i < 16; i++) {
      const lane = (i % 4) * 0.52 - 0.78;
      this.electrons.push({
        x: (i / 16) * 2 - 1,
        y: lane,
        vx: 0.45 + (i % 3) * 0.14,
        vy: ((i % 2 === 0 ? 1 : -1) * 0.3),
        lane,
      });
    }

    // Background image
    this.bgImage = this.add.image(0, 0, 'lab_bg').setOrigin(0.5, 0.5).setDepth(0);

    // Layered vector graphics
    this.rigGraphics = this.add.graphics().setDepth(2);
    this.fluxGraphics = this.add.graphics().setDepth(4);
    this.particleGraphics = this.add.graphics().setDepth(5);

    // Superconductor puck & maglev carriage sprites
    this.puckSprite = this.add.image(0, 0, 'superconductor_puck').setOrigin(0.5, 0.5).setDepth(3);
    this.carriageSprite = this.add.image(0, 0, 'maglev_carriage').setOrigin(0.5, 0.5).setDepth(6);

    // Foreground FX graphics (cryo mist, sparks, quench flash)
    this.fxGraphics = this.add.graphics().setDepth(9);

    // Subtle in-world labels
    this.rigLabelText = this.add
      .text(0, 0, 'CRYOGENIC MEISSNER CHAMBER', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#88e8ff',
        letterSpacing: 1.5,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(7);

    this.chamberHintText = this.add
      .text(0, 0, 'DRAG TOOLS HERE OR USE SLIDERS', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '11px',
        color: '#6fb5d9',
      })
      .setOrigin(0.5, 0.5)
      .setDepth(7);

    // Create 3 interactive drag-and-drop tools
    this.createDragTool('cryo', 'cryo_nozzle', 'CRYO NOZZLE');
    this.createDragTool('flux', 'flux_probe', 'FLUX PROBE');
    this.createDragTool('stabilizer', 'thermal_stabilizer', 'STABILIZER');

    // Drag events
    this.input.on('dragstart', (_pointer: Phaser.Input.Pointer, obj: Phaser.GameObjects.GameObject) => {
      const entry = this.tools.find((t) => t.sprite === obj);
      if (!entry) return;
      entry.dragging = true;
      entry.sprite.setDepth(12);
      this.audio?.unlockAndStartBgm();
      this.audio?.playSfx('ui_click', { volume: 0.45 });
    });

    this.input.on('drag', (_pointer: Phaser.Input.Pointer, obj: Phaser.GameObjects.GameObject, dragX: number, dragY: number) => {
      const entry = this.tools.find((t) => t.sprite === obj);
      if (!entry) return;
      entry.sprite.setPosition(dragX, dragY);
      entry.label.setPosition(dragX, dragY + 42 * this.unitScale);
    });

    this.input.on('dragend', (_pointer: Phaser.Input.Pointer, obj: Phaser.GameObjects.GameObject) => {
      const entry = this.tools.find((t) => t.sprite === obj);
      if (!entry) return;
      entry.dragging = false;
      entry.sprite.setDepth(8);
      this.sim?.setDragTool('none', 0);
      this.tweens.add({
        targets: entry.sprite,
        x: entry.dockX,
        y: entry.dockY,
        duration: 240,
        ease: 'Back.easeOut',
      });
      this.tweens.add({
        targets: entry.label,
        x: entry.dockX,
        y: entry.dockY + 40 * this.unitScale,
        duration: 240,
        ease: 'Back.easeOut',
      });
    });

    // Responsive layout
    this.layoutScene(this.scale.width, this.scale.height);
    const onResize = (gameSize: Phaser.Structs.Size) => {
      this.layoutScene(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', onResize);
    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
    });

    this.onSceneReady?.();
  }

  private createDragTool(kind: 'cryo' | 'flux' | 'stabilizer', texture: string, caption: string): void {
    const sprite = this.add.image(0, 0, texture).setOrigin(0.5, 0.5).setDepth(8);
    sprite.setInteractive({ useHandCursor: true, draggable: true });
    const label = this.add
      .text(0, 0, caption, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#c9f4ff',
        stroke: '#041024',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(8);

    this.tools.push({
      kind,
      sprite,
      label,
      dockX: 0,
      dockY: 0,
      dragging: false,
    });
  }

  private layoutScene(width: number, height: number): void {
    const w = Math.max(320, width);
    const h = Math.max(320, height);
    const isPortrait = h > w * 1.05;
    const isCompact = w < 720;

    // Cover background cleanly
    if (this.bgImage) {
      const scaleX = w / 2048;
      const scaleY = h / 1024;
      const bgScale = Math.max(scaleX, scaleY);
      this.bgImage.setPosition(w * 0.5, h * 0.5).setScale(bgScale);
    }

    // Center the cryogenic rig in the clear visual window between HUD panels
    this.cx = w * 0.5;
    this.cy = isPortrait ? h * 0.56 : h * 0.47;

    const availW = isCompact ? w * 0.88 : Math.max(300, w - 540);
    const availH = isPortrait ? h * 0.34 : Math.max(220, h - 245);
    this.unitScale = Math.min(1.15, Math.max(0.58, Math.min(availW / 440, availH / 310)));

    this.rigW = 360 * this.unitScale;
    this.rigH = 230 * this.unitScale;
    this.chamberY = this.cy - 10 * this.unitScale;
    this.puckBaseY = this.chamberY + 34 * this.unitScale;
    this.railY = this.chamberY - 36 * this.unitScale;

    this.puckSprite.setPosition(this.cx, this.puckBaseY).setScale(0.36 * this.unitScale);
    this.carriageSprite.setPosition(this.cx, this.railY).setScale(0.32 * this.unitScale);

    this.rigLabelText
      .setPosition(this.cx, this.chamberY - this.rigH * 0.5 - 14 * this.unitScale)
      .setFontSize(`${Math.max(10, Math.round(12 * this.unitScale))}px`);

    this.chamberHintText
      .setPosition(this.cx, this.chamberY + this.rigH * 0.5 + 16 * this.unitScale)
      .setFontSize(`${Math.max(9, Math.round(11 * this.unitScale))}px`);

    // Dock the 3 drag-and-drop tools cleanly around the chamber
    const toolScale = 0.25 * this.unitScale;
    const dockPositions = isCompact
      ? [
          { x: this.cx - 112 * this.unitScale, y: this.chamberY + this.rigH * 0.5 + 52 * this.unitScale },
          { x: this.cx, y: this.chamberY + this.rigH * 0.5 + 52 * this.unitScale },
          { x: this.cx + 112 * this.unitScale, y: this.chamberY + this.rigH * 0.5 + 52 * this.unitScale },
        ]
      : [
          { x: this.cx - this.rigW * 0.5 - 64 * this.unitScale, y: this.chamberY - 40 * this.unitScale },
          { x: this.cx - this.rigW * 0.5 - 64 * this.unitScale, y: this.chamberY + 58 * this.unitScale },
          { x: this.cx + this.rigW * 0.5 + 64 * this.unitScale, y: this.chamberY + 10 * this.unitScale },
        ];

    this.tools.forEach((t, idx) => {
      const pos = dockPositions[idx];
      t.dockX = pos.x;
      t.dockY = pos.y;
      const scaleMul = t.kind === 'cryo' ? 0.85 : 1.0;
      t.sprite.setScale(toolScale * scaleMul);
      if (!t.dragging) {
        t.sprite.setPosition(pos.x, pos.y);
        t.label.setPosition(pos.x, pos.y + 40 * this.unitScale);
      }
      t.label.setFontSize(`${Math.max(9, Math.round(11 * this.unitScale))}px`);
    });
  }

  public spawnQuenchBurst(): void {
    for (let i = 0; i < 36; i++) {
      const angle = (Math.PI * 2 * i) / 36 + Math.random() * 0.3;
      const speed = 70 + Math.random() * 190;
      this.fxParticles.push({
        x: this.cx + (Math.random() - 0.5) * 40,
        y: this.puckBaseY - 10,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 40,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.4,
        size: 3 + Math.random() * 4,
        color: i % 2 === 0 ? 0xff5a7a : 0xffbe4f,
      });
    }
  }

  update(_time: number, delta: number): void {
    if (!this.sim) return;
    const dt = Math.min(0.05, delta / 1000);
    this.elapsed += dt;
    if (this.hissCooldown > 0) this.hissCooldown -= dt;

    // Evaluate active drag tool proximity to cryogenic chamber
    this.updateDraggedTools(dt);

    // Step physics simulation
    this.sim.step(dt);

    // Update sprites & procedural visuals
    this.updatePuckAndCarriage();
    this.drawRigFrame();
    this.drawMagneticFluxLines();
    this.drawParticleChamber(dt);
    this.drawFxParticles(dt);
  }

  private updateDraggedTools(dt: number): void {
    const active = this.tools.find((t) => t.dragging);
    if (!active) {
      if (this.sim.state.activeDragTool !== 'none') {
        this.sim.setDragTool('none', 0);
      }
      return;
    }

    const dx = active.sprite.x - this.cx;
    const dy = active.sprite.y - this.chamberY;
    const dist = Math.hypot(dx, dy);
    const maxRadius = this.rigW * 0.65;

    if (dist < maxRadius) {
      const intensity = Math.max(0.15, Math.min(1, 1 - dist / maxRadius + 0.2));
      this.sim.setDragTool(active.kind, intensity);

      // Spawn tactile tool FX particles
      if (Math.random() < dt * 28) {
        const color =
          active.kind === 'cryo' ? 0x8af8ff : active.kind === 'flux' ? 0x3b8bff : 0x34f5a8;
        this.fxParticles.push({
          x: active.sprite.x + (Math.random() - 0.5) * 18,
          y: active.sprite.y + (Math.random() - 0.5) * 18,
          vx: (this.cx - active.sprite.x) * 1.4 + (Math.random() - 0.5) * 40,
          vy: (this.puckBaseY - active.sprite.y) * 1.4 + (Math.random() - 0.5) * 40,
          life: 0,
          maxLife: 0.35 + Math.random() * 0.2,
          size: 3 + Math.random() * 3,
          color,
        });
      }

      if (this.hissCooldown <= 0) {
        this.hissCooldown = 0.42;
        if (active.kind === 'cryo') this.audio?.playSfx('cryo_hiss', { volume: 0.35 });
        else if (active.kind === 'flux') this.audio?.playSfx('mag_hum', { volume: 0.32 });
      }
    } else {
      this.sim.setDragTool('none', 0);
    }
  }

  private updatePuckAndCarriage(): void {
    const s = this.sim.state;
    const mat = this.sim.getMaterial();

    // Superconductor puck glow tint when cold or superconducting
    if (s.isSuperconducting) {
      this.puckSprite.setTint(0x9bfaff);
    } else if (s.temperatureK < 150) {
      this.puckSprite.setTint(0xcceeff);
    } else {
      this.puckSprite.clearTint();
    }

    // Maglev carriage elevation & frictionless glide
    const maxLift = 44 * this.unitScale;
    const hoverBob = s.isSuperconducting ? Math.sin(this.elapsed * 4.2) * 3.5 * this.unitScale : 0;
    const liftY = s.levitationHeight * maxLift + hoverBob;
    const glideRange = 54 * this.unitScale;
    const carriageX = this.cx + s.carriageXOffset * glideRange;
    const carriageY = this.railY - liftY;

    this.carriageSprite.setPosition(carriageX, carriageY);

    // Subtle tilt for hyped non-superconductor (partial diamagnetism) vs level superconducting lock
    if (!mat.isTrueSuperconductor && s.levitationHeight > 0.05) {
      this.carriageSprite.setRotation(0.11 + Math.sin(this.elapsed * 7) * 0.03);
    } else if (s.isSuperconducting) {
      this.carriageSprite.setRotation(Math.sin(this.elapsed * 2.4) * 0.015);
    } else {
      this.carriageSprite.setRotation(0);
    }
  }

  private drawRigFrame(): void {
    const g = this.rigGraphics;
    g.clear();

    const s = this.sim.state;
    const left = this.cx - this.rigW * 0.5;
    const top = this.chamberY - this.rigH * 0.5;
    const r = 14 * this.unitScale;

    // Outer ambient glow based on rig tier
    const tierColor = s.rigTier === 3 ? 0x38f2ff : s.rigTier === 2 ? 0x4da6ff : 0x2b7cff;
    const chamberGlowAlpha = s.isSuperconducting ? 0.24 : 0.1;

    // Glass cryostat backing
    g.fillStyle(0x061329, 0.86);
    g.fillRoundedRect(left, top, this.rigW, this.rigH, r);

    // Inner luminous chamber tint
    g.fillStyle(s.isSuperconducting ? 0x1ee8ff : tierColor, chamberGlowAlpha);
    g.fillRoundedRect(left + 6, top + 6, this.rigW - 12, this.rigH - 12, r * 0.75);

    // Frost buildup along top/bottom glass rim as temperature drops below 160 K
    const frostAmount = Math.max(0, Math.min(1, (165 - s.temperatureK) / 110));
    if (frostAmount > 0.05) {
      g.fillStyle(0xbcf9ff, frostAmount * 0.22);
      g.fillRoundedRect(left + 8, top + 8, this.rigW - 16, 18 * this.unitScale, 6);
      g.fillRoundedRect(left + 8, top + this.rigH - 26 * this.unitScale, this.rigW - 16, 18 * this.unitScale, 6);
    }

    // Metallic cobalt structural frame
    g.lineStyle(2.5, s.isSuperconducting ? 0x38f2ff : 0x3c8dff, 0.9);
    g.strokeRoundedRect(left, top, this.rigW, this.rigH, r);

    // Side electromagnet coils (left & right pillars)
    const coilW = 16 * this.unitScale;
    const coilH = this.rigH * 0.62;
    const coilY = this.chamberY - coilH * 0.5;
    g.fillStyle(0x122b57, 1);
    g.fillRoundedRect(left - coilW * 0.6, coilY, coilW, coilH, 4);
    g.fillRoundedRect(left + this.rigW - coilW * 0.4, coilY, coilW, coilH, 4);
    g.lineStyle(1.5, 0x38f2ff, 0.75);
    g.strokeRoundedRect(left - coilW * 0.6, coilY, coilW, coilH, 4);
    g.strokeRoundedRect(left + this.rigW - coilW * 0.4, coilY, coilW, coilH, 4);

    // Maglev guideway track rail
    const trackY = this.railY + 18 * this.unitScale;
    g.lineStyle(3, 0x2b7cff, 0.7);
    g.lineBetween(left + 20 * this.unitScale, trackY, left + this.rigW - 20 * this.unitScale, trackY);

    // Glowing cyan levitation cushion directly under carriage when levitating
    if (s.levitationHeight > 0.25) {
      const cushionAlpha = s.isSuperconducting ? 0.55 * s.levitationHeight : 0.18;
      g.fillStyle(0x38f2ff, cushionAlpha);
      g.fillEllipse(
        this.carriageSprite.x,
        this.carriageSprite.y + 24 * this.unitScale,
        118 * this.unitScale * s.levitationHeight,
        14 * this.unitScale,
      );
    }

    // Active drag tool target highlight ring
    if (s.activeDragTool !== 'none') {
      const ringColor =
        s.activeDragTool === 'cryo' ? 0x38f2ff : s.activeDragTool === 'flux' ? 0x4da6ff : 0x34f5a8;
      g.lineStyle(2, ringColor, 0.45 + 0.3 * Math.sin(this.elapsed * 8));
      g.strokeCircle(this.cx, this.chamberY, 82 * this.unitScale);
    }

    // Stabilize pulse ring
    if (s.stabilizePulse > 0) {
      const rad = (45 + (1 - s.stabilizePulse) * 85) * this.unitScale;
      g.lineStyle(3, 0x34f5a8, s.stabilizePulse * 0.85);
      g.strokeCircle(this.cx, this.puckBaseY, rad);
    }

    // Cryo valve mist stream from ceiling vent when coolingValve > 5
    if (s.coolingValve > 5 && Math.random() < (s.coolingValve / 100) * 0.7) {
      this.fxParticles.push({
        x: this.cx + (Math.random() - 0.5) * 48 * this.unitScale,
        y: top + 12 * this.unitScale,
        vx: (Math.random() - 0.5) * 26,
        vy: 55 + Math.random() * 55,
        life: 0,
        maxLife: 0.55 + Math.random() * 0.3,
        size: 3 + Math.random() * 4,
        color: s.coolant === 'LHe' ? 0xb3f6ff : 0x5ae8ff,
      });
    }

    // Draw Oscilloscope Mini-Graph (Resistance vs Temperature) in upper-right corner of chamber
    this.drawOscilloscope(g, left + this.rigW - 104 * this.unitScale, top + 12 * this.unitScale, 92 * this.unitScale, 46 * this.unitScale);

    // Tool dock pads
    this.tools.forEach((t) => {
      g.fillStyle(0x091936, 0.82);
      g.fillCircle(t.dockX, t.dockY, 32 * this.unitScale);
      g.lineStyle(1.5, t.dragging ? 0x38f2ff : 0x2b7cff, t.dragging ? 0.95 : 0.45);
      g.strokeCircle(t.dockX, t.dockY, 32 * this.unitScale);
    });
  }

  private drawOscilloscope(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number): void {
    g.fillStyle(0x030c1c, 0.86);
    g.fillRoundedRect(x, y, w, h, 5);
    g.lineStyle(1, 0x38f2ff, 0.45);
    g.strokeRoundedRect(x, y, w, h, 5);

    // Subtle oscilloscope gridlines
    g.lineStyle(1, 0x2b7cff, 0.22);
    g.lineBetween(x + 4, y + h * 0.5, x + w - 4, y + h * 0.5);
    g.lineBetween(x + w * 0.5, y + 3, x + w * 0.5, y + h - 3);

    const mat = this.sim.getMaterial();
    const s = this.sim.state;

    // Tc vertical marker
    if (mat.isTrueSuperconductor) {
      const tcX = x + 4 + ((mat.tcK - 4) / 291) * (w - 8);
      g.lineStyle(1.2, 0x34f5a8, 0.55);
      g.lineBetween(tcX, y + 3, tcX, y + h - 3);
    }

    const hist = this.sim.resistanceHistory;
    if (hist.length >= 2) {
      g.lineStyle(1.8, s.isSuperconducting ? 0x34f5a8 : 0x38f2ff, 0.95);
      g.beginPath();
      for (let i = 0; i < hist.length; i++) {
        const pt = hist[i];
        const px = x + 4 + ((pt.t - 4) / 291) * (w - 8);
        const py = y + h - 4 - Math.min(1, pt.r / Math.max(1, mat.baseResistanceOhm)) * (h - 8);
        if (i === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
      g.strokePath();
    }

    // Live current-point glowing dot
    const curX = x + 4 + ((s.temperatureK - 4) / 291) * (w - 8);
    const curY = y + h - 4 - Math.min(1, s.resistanceOhm / Math.max(1, mat.baseResistanceOhm)) * (h - 8);
    g.fillStyle(s.isSuperconducting ? 0x34f5a8 : 0x38f2ff, 1);
    g.fillCircle(curX, curY, 2.8);
  }

  private drawMagneticFluxLines(): void {
    const g = this.fluxGraphics;
    g.clear();

    const s = this.sim.state;
    if (s.magneticFieldT < 0.15) return;

    const rig = this.sim.getRig();
    const fieldNorm = Math.min(1, s.magneticFieldT / Math.max(4, rig.maxFieldT * 0.7));
    const lineCount = 9;
    const spanX = this.rigW * 0.72;
    const topY = this.chamberY - this.rigH * 0.44;
    const botY = this.chamberY + this.rigH * 0.34;
    const puckR = 52 * this.unitScale;

    // Meissner expulsion strength (0 = passes straight through, 1 = fully bent around puck!)
    const expulsion = s.isSuperconducting ? 1.0 : 0.0;
    const lineColor = s.isSuperconducting ? 0x38f2ff : 0x4b8eff;
    const alpha = 0.25 + fieldNorm * 0.65;

    g.lineStyle(1.8 + fieldNorm * 1.1, lineColor, alpha);

    for (let i = 0; i < lineCount; i++) {
      const frac = i / (lineCount - 1) - 0.5; // -0.5 .. +0.5
      const baseX = this.cx + frac * spanX;
      const steps = 16;

      g.beginPath();
      for (let st = 0; st <= steps; st++) {
        const u = st / steps;
        const py = topY + u * (botY - topY);
        const dy = py - this.puckBaseY;
        const dx0 = baseX - this.cx;
        const dist = Math.hypot(dx0, dy);

        let px = baseX;
        if (expulsion > 0.01 && dist < puckR * 2.1) {
          // Smooth dipole-style expulsion pushing magnetic field lines outside the puck
          const push = Math.exp(-(dy * dy) / (puckR * puckR * 0.9)) * expulsion;
          const sign = dx0 >= 0 ? 1 : -1;
          const targetOut = Math.max(Math.abs(dx0), puckR * 1.12);
          px = this.cx + sign * (Math.abs(dx0) + (targetOut - Math.abs(dx0)) * push);
        }

        // Subtle traveling wave pulse along flux lines
        px += Math.sin(u * Math.PI * 2 - this.elapsed * 4.5 + i) * 1.8 * fieldNorm;

        if (st === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
      g.strokePath();
    }
  }

  private drawParticleChamber(dt: number): void {
    const g = this.particleGraphics;
    g.clear();

    const s = this.sim.state;
    const boxW = this.rigW * 0.54;
    const boxH = 38 * this.unitScale;
    const boxX = this.cx - boxW * 0.5;
    const boxY = this.chamberY + this.rigH * 0.5 - boxH - 8 * this.unitScale;

    // Microscopic electron lattice window
    g.fillStyle(0x030b1a, 0.9);
    g.fillRoundedRect(boxX, boxY, boxW, boxH, 6);
    g.lineStyle(1, s.isSuperconducting ? 0x34f5a8 : 0x2b7cff, 0.7);
    g.strokeRoundedRect(boxX, boxY, boxW, boxH, 6);

    // Lattice ion dots
    const cols = 7;
    const rows = 2;
    const tempJitter = (s.temperatureK / 295) * 2.2 * this.unitScale;
    g.fillStyle(0x28568f, 0.65);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const ix = boxX + ((c + 0.5) / cols) * boxW + Math.sin(this.elapsed * 18 + c * 3 + r) * tempJitter;
        const iy = boxY + ((r + 0.5) / rows) * boxH + Math.cos(this.elapsed * 15 + c + r * 5) * tempJitter;
        g.fillCircle(ix, iy, 2.2 * this.unitScale);
      }
    }

    // Electrons / Cooper Pairs
    for (let i = 0; i < this.electrons.length; i++) {
      const e = this.electrons[i];
      if (s.isSuperconducting) {
        // Pair up smoothly in straight zero-resistance lanes!
        const pairIdx = Math.floor(i / 2);
        const isSecond = i % 2 === 1;
        const lead = this.electrons[pairIdx * 2];
        if (!isSecond) {
          e.x += 0.95 * dt;
          if (e.x > 1) e.x = -1;
          e.y += (e.lane - e.y) * Math.min(1, dt * 8);
        } else {
          e.x = lead.x - 0.12;
          if (e.x < -1) e.x += 2;
          e.y = lead.y;
        }
        const px = boxX + ((e.x + 1) * 0.5) * boxW;
        const py = boxY + ((e.y + 1) * 0.5) * boxH;
        g.fillStyle(0x38f2ff, 0.95);
        g.fillCircle(px, py, 2.8 * this.unitScale);
        if (isSecond && Math.abs(lead.x - e.x) < 0.3) {
          const lx = boxX + ((lead.x + 1) * 0.5) * boxW;
          const ly = boxY + ((lead.y + 1) * 0.5) * boxH;
          g.lineStyle(1.4, 0x34f5a8, 0.85);
          g.lineBetween(px, py, lx, ly);
        }
      } else {
        // Normal resistive state: chaotic thermal scattering off lattice ions!
        const speedMul = 0.4 + (s.temperatureK / 295) * 1.1;
        e.x += e.vx * speedMul * dt;
        e.y += e.vy * speedMul * dt;
        if (Math.random() < dt * 3.5 * speedMul) {
          e.vy = (Math.random() - 0.5) * 1.6;
          e.vx = 0.25 + Math.random() * 0.7;
        }
        if (e.x > 1) e.x = -1;
        if (e.y > 0.88) {
          e.y = 0.88;
          e.vy = -Math.abs(e.vy);
        } else if (e.y < -0.88) {
          e.y = -0.88;
          e.vy = Math.abs(e.vy);
        }
        const px = boxX + ((e.x + 1) * 0.5) * boxW;
        const py = boxY + ((e.y + 1) * 0.5) * boxH;
        g.fillStyle(0xff9f43, 0.9);
        g.fillCircle(px, py, 2.4 * this.unitScale);
      }
    }
  }

  private drawFxParticles(dt: number): void {
    const g = this.fxGraphics;
    g.clear();

    for (let i = this.fxParticles.length - 1; i >= 0; i--) {
      const p = this.fxParticles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.fxParticles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const alpha = 1 - p.life / p.maxLife;
      g.fillStyle(p.color, alpha * 0.85);
      g.fillCircle(p.x, p.y, p.size * (0.5 + 0.5 * alpha));
    }

    // Quench screen flash overlay
    if (this.sim.state.quenchFlash > 0.01) {
      g.fillStyle(0xff3b5c, this.sim.state.quenchFlash * 0.36);
      g.fillRect(0, 0, this.scale.width, this.scale.height);
    }
  }
}
