import Phaser from 'phaser';
import type { GateType, LevelConfig, PlacedGate, SimulationResult } from './types';
import { simulateRailTelemetry, type RailColumnTelemetry } from './quantum';

export interface CircuitBoardHooks {
  onSlotClick: (qubit: number, col: number) => void;
  onSceneReady: () => void;
}

interface WavePacket {
  qubit: number;
  progress: number; // 0..1 across rail
  speed: number;
  phaseOffset: number;
}

interface ShockwaveRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: number;
  alpha: number;
  lineWidth: number;
}

interface ThermalSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: number;
}

export class CircuitScene extends Phaser.Scene {
  private hooks!: CircuitBoardHooks;
  private bgImage?: Phaser.GameObjects.Image;
  private railGraphics?: Phaser.GameObjects.Graphics;
  private fxGraphics?: Phaser.GameObjects.Graphics;
  private slotContainer?: Phaser.GameObjects.Container;
  private gateContainer?: Phaser.GameObjects.Container;
  private labelContainer?: Phaser.GameObjects.Container;

  private level?: LevelConfig;
  private gates: PlacedGate[] = [];
  private simResult?: SimulationResult;
  private railTelemetry: RailColumnTelemetry[][] = [];
  private temperatureMk = 15.0;
  private selectedGate: GateType = 'H';
  private pendingCnot: { col: number; qubit: number } | null = null;
  private highlightSlot: { qubit: number; col: number } | null = null;
  private hoveredSlot: { qubit: number; col: number } | null = null;

  private wavePackets: WavePacket[] = [];
  private shockwaves: ShockwaveRing[] = [];
  private sparks: ThermalSpark[] = [];
  private animTime = 0;

  // Computed board layout in screen coordinates
  private board = {
    left: 120,
    right: 840,
    top: 150,
    bottom: 540,
    slotSize: 64,
    colXs: [] as number[],
    railYs: [] as number[],
  };

  private resizeHandler?: () => void;

  constructor() {
    super({ key: 'CircuitScene' });
  }

  public setHooks(hooks: CircuitBoardHooks): void {
    this.hooks = hooks;
  }

  public preload(): void {
    this.load.image('bg_fridge', 'assets/backgrounds/dilution_fridge.png');
    this.load.image('gate_H', 'assets/sprites/gate_h.png');
    this.load.image('gate_Z', 'assets/sprites/gate_z.png');
    this.load.image('gate_S', 'assets/sprites/gate_z.png');
    this.load.image('gate_X', 'assets/sprites/gate_x.png');
    this.load.image('gate_CNOT', 'assets/sprites/gate_cnot.png');
  }

  public create(): void {
    this.wavePackets = [];
    this.shockwaves = [];
    this.sparks = [];
    this.animTime = 0;
    this.hoveredSlot = null;

    this.bgImage = this.add.image(0, 0, 'bg_fridge').setOrigin(0.5, 0.5).setDepth(0);
    this.railGraphics = this.add.graphics().setDepth(2);
    this.slotContainer = this.add.container(0, 0).setDepth(4);
    this.gateContainer = this.add.container(0, 0).setDepth(6);
    this.labelContainer = this.add.container(0, 0).setDepth(7);
    this.fxGraphics = this.add.graphics().setDepth(9);

    this.resizeHandler = () => {
      this.layoutBoard();
      this.rebuildStaticBoard();
    };
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
    });

    this.layoutBoard();
    this.initWavePackets();
    this.rebuildStaticBoard();

    if (this.hooks?.onSceneReady) {
      this.hooks.onSceneReady();
    }
  }

  public setCircuitState(
    level: LevelConfig,
    gates: PlacedGate[],
    simResult: SimulationResult,
    temperatureMk: number,
    selectedGate: GateType,
    pendingCnot: { col: number; qubit: number } | null,
    highlightSlot: { qubit: number; col: number } | null,
  ): void {
    const levelChanged = !this.level || this.level.id !== level.id;
    this.level = level;
    this.gates = gates;
    this.simResult = simResult;
    this.temperatureMk = temperatureMk;
    this.selectedGate = selectedGate;
    this.pendingCnot = pendingCnot;
    this.highlightSlot = highlightSlot;
    this.railTelemetry = simulateRailTelemetry(level.numQubits, level.numCols, gates);

    if (this.sys?.isActive()) {
      if (levelChanged) {
        this.layoutBoard();
        this.initWavePackets();
      }
      this.rebuildStaticBoard();
    }
  }

  public updateTemperature(temperatureMk: number): void {
    this.temperatureMk = temperatureMk;
  }

  public triggerCryoShockwave(): void {
    const cx = (this.board.left + this.board.right) * 0.5;
    const cy = (this.board.top + this.board.bottom) * 0.5;
    const maxR = Math.max(this.scale.width, this.scale.height) * 0.65;
    this.shockwaves.push(
      { x: cx, y: cy, radius: 18, maxRadius: maxR, color: 0x00f0ff, alpha: 0.95, lineWidth: 6 },
      { x: cx, y: cy, radius: 4, maxRadius: maxR * 0.78, color: 0x9efaff, alpha: 0.75, lineWidth: 3 },
    );
    // Clear thermal sparks immediately
    this.sparks = [];
  }

  public triggerVictoryShockwave(): void {
    const cx = (this.board.left + this.board.right) * 0.5;
    const cy = (this.board.top + this.board.bottom) * 0.5;
    const maxR = Math.max(this.scale.width, this.scale.height) * 0.75;
    this.shockwaves.push(
      { x: cx, y: cy, radius: 12, maxRadius: maxR, color: 0x00f0ff, alpha: 1.0, lineWidth: 8 },
      { x: cx, y: cy, radius: 6, maxRadius: maxR * 0.85, color: 0xf5d061, alpha: 0.95, lineWidth: 5 },
      { x: cx, y: cy, radius: 2, maxRadius: maxR * 0.62, color: 0xffffff, alpha: 0.85, lineWidth: 3 },
    );
    // Celebratory cyan/gold sparks
    for (let i = 0; i < 36; i++) {
      const ang = (Math.PI * 2 * i) / 36 + Math.random() * 0.15;
      const spd = 110 + Math.random() * 210;
      this.sparks.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0,
        maxLife: 0.7 + Math.random() * 0.55,
        color: i % 2 === 0 ? 0x00f0ff : 0xf5d061,
      });
    }
  }

  public triggerGateBurst(qubit: number, col: number, color = 0x00f0ff): void {
    const x = this.board.colXs[col];
    const y = this.board.railYs[qubit];
    if (x === undefined || y === undefined) return;
    this.shockwaves.push({
      x,
      y,
      radius: 12,
      maxRadius: this.board.slotSize * 1.15,
      color,
      alpha: 0.85,
      lineWidth: 3.5,
    });
  }

  public stepVisuals(dtSec: number): void {
    this.animTime += dtSec;

    // Advance wave packets along qubit rails
    for (const wp of this.wavePackets) {
      wp.progress += wp.speed * dtSec;
      if (wp.progress > 1) {
        wp.progress -= 1;
      }
    }

    // Advance shockwaves
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.radius += (sw.maxRadius - sw.radius) * Math.min(1, dtSec * 4.5) + 120 * dtSec;
      sw.alpha -= dtSec * 1.15;
      if (sw.alpha <= 0.02 || sw.radius >= sw.maxRadius) {
        this.shockwaves.splice(i, 1);
      }
    }

    // Spawn thermal noise sparks when temperature > 28 mK
    if (this.temperatureMk > 28 && this.board.railYs.length > 0) {
      const heatRatio = Math.min(1, (this.temperatureMk - 28) / 62);
      if (Math.random() < heatRatio * 0.55) {
        const q = Math.floor(Math.random() * this.board.railYs.length);
        const rx = this.board.left + Math.random() * (this.board.right - this.board.left);
        const ry = this.board.railYs[q] + (Math.random() - 0.5) * 24;
        this.sparks.push({
          x: rx,
          y: ry,
          vx: (Math.random() - 0.5) * 70,
          vy: -30 - Math.random() * 55,
          life: 0,
          maxLife: 0.35 + Math.random() * 0.35,
          color: this.temperatureMk > 65 ? 0xff4d6d : 0xff9f43,
        });
      }
    }

    // Advance sparks
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const sp = this.sparks[i];
      sp.life += dtSec;
      sp.x += sp.vx * dtSec;
      sp.y += sp.vy * dtSec;
      if (sp.life >= sp.maxLife) {
        this.sparks.splice(i, 1);
      }
    }

    this.drawDynamicLayers();
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.stepVisuals(dt);
  }

  private layoutBoard(): void {
    const w = this.scale.width;
    const h = this.scale.height;

    // Cover-scale background image cleanly
    if (this.bgImage) {
      this.bgImage.setPosition(w * 0.5, h * 0.5);
      const scale = Math.max(w / 2048, h / 1024);
      this.bgImage.setScale(scale);
    }

    // Reserve safe area for HUD: top bar, bottom palette, right state visualizer
    const isCompact = w <= 900 || h <= 460;
    const rightReserve = isCompact ? Math.min(225, w * 0.28) : Math.min(290, w * 0.25);
    const leftMargin = isCompact ? 76 : 96;
    const topMargin = isCompact ? 96 : 122;
    const bottomMargin = isCompact ? 70 : 112;

    const availW = Math.max(220, w - leftMargin - rightReserve - 24);
    const availH = Math.max(150, h - topMargin - bottomMargin);

    const numQubits = this.level?.numQubits ?? 2;
    const numCols = this.level?.numCols ?? 3;

    const boardW = Math.min(availW, isCompact ? 620 : 760);
    const boardH = Math.min(availH, numQubits * (isCompact ? 68 : 108));

    const centerX = leftMargin + availW * 0.5;
    const centerY = topMargin + availH * 0.5 + (isCompact ? 4 : 8);

    this.board.left = centerX - boardW * 0.5;
    this.board.right = centerX + boardW * 0.5;
    this.board.top = centerY - boardH * 0.5;
    this.board.bottom = centerY + boardH * 0.5;

    const colSpan = this.board.right - this.board.left;
    const padX = Math.min(72, colSpan * 0.14);
    const innerW = colSpan - padX * 2;

    this.board.colXs = [];
    for (let c = 0; c < numCols; c++) {
      const t = numCols === 1 ? 0.5 : c / (numCols - 1);
      this.board.colXs.push(this.board.left + padX + innerW * t);
    }

    this.board.railYs = [];
    for (let q = 0; q < numQubits; q++) {
      const t = numQubits === 1 ? 0.5 : q / (numQubits - 1);
      const padY = numQubits <= 2 ? boardH * 0.22 : boardH * 0.12;
      this.board.railYs.push(this.board.top + padY + (boardH - padY * 2) * t);
    }

    const minSpacingX = numCols > 1 ? innerW / (numCols - 1) : 120;
    const minSpacingY =
      numQubits > 1
        ? (this.board.railYs[1] - this.board.railYs[0])
        : 100;
    this.board.slotSize = Math.max(44, Math.min(74, Math.min(minSpacingX * 0.62, minSpacingY * 0.72)));
  }

  private initWavePackets(): void {
    this.wavePackets = [];
    const numQubits = this.level?.numQubits ?? 2;
    for (let q = 0; q < numQubits; q++) {
      for (let k = 0; k < 3; k++) {
        this.wavePackets.push({
          qubit: q,
          progress: (k / 3 + q * 0.13) % 1,
          speed: 0.24 + (q % 2) * 0.03,
          phaseOffset: k * 2.1 + q * 0.9,
        });
      }
    }
  }

  private rebuildStaticBoard(): void {
    if (!this.slotContainer || !this.gateContainer || !this.labelContainer) return;
    this.slotContainer.removeAll(true);
    this.gateContainer.removeAll(true);
    this.labelContainer.removeAll(true);

    const numQubits = this.level?.numQubits ?? 2;
    const numCols = this.level?.numCols ?? 3;
    const slotSize = this.board.slotSize;

    // Column step headers
    for (let c = 0; c < numCols; c++) {
      const x = this.board.colXs[c];
      const y = this.board.railYs[0] - slotSize * 0.78;
      const txt = this.add
        .text(x, y, `STEP ${c + 1}`, {
          fontFamily: 'SpaceMono, monospace',
          fontSize: slotSize < 52 ? '10px' : '11px',
          color: '#f5d061',
          stroke: '#070b14',
          strokeThickness: 3,
        })
        .setOrigin(0.5, 0.5);
      this.labelContainer.add(txt);
    }

    // Qubit rail labels on left (|0⟩ input) and right (measure)
    for (let q = 0; q < numQubits; q++) {
      const y = this.board.railYs[q];
      const leftLabel = this.add
        .text(this.board.left - 12, y, `q${q} |0⟩`, {
          fontFamily: 'SpaceMono, monospace',
          fontSize: slotSize < 52 ? '12px' : '14px',
          color: '#00f0ff',
          stroke: '#070b14',
          strokeThickness: 4,
        })
        .setOrigin(1, 0.5);
      this.labelContainer.add(leftLabel);

      const rightLabel = this.add
        .text(this.board.right + 10, y, '◈', {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '15px',
          color: '#f5d061',
          stroke: '#070b14',
          strokeThickness: 3,
        })
        .setOrigin(0, 0.5);
      this.labelContainer.add(rightLabel);
    }

    // Interactive circuit slots
    for (let q = 0; q < numQubits; q++) {
      for (let c = 0; c < numCols; c++) {
        const x = this.board.colXs[c];
        const y = this.board.railYs[q];
        const hitSize = Math.max(46, slotSize * 1.05);

        const zone = this.add
          .zone(x, y, hitSize, hitSize)
          .setInteractive({ useHandCursor: true });

        zone.on('pointerover', () => {
          this.hoveredSlot = { qubit: q, col: c };
        });
        zone.on('pointerout', () => {
          if (this.hoveredSlot?.qubit === q && this.hoveredSlot?.col === c) {
            this.hoveredSlot = null;
          }
        });
        zone.on('pointerdown', () => {
          if (this.hooks?.onSlotClick) {
            this.hooks.onSlotClick(q, c);
          }
        });

        this.slotContainer.add(zone);
      }
    }

    // Placed gate sprites & labels
    for (const gate of this.gates) {
      const x = this.board.colXs[gate.col];
      const y = this.board.railYs[gate.qubit];
      if (x === undefined || y === undefined) continue;

      if (gate.type === 'CNOT' && gate.targetQubit !== undefined) {
        const ty = this.board.railYs[gate.targetQubit];
        if (ty === undefined) continue;

        // Control node (brushed gold + cyan core)
        const ctrlG = this.add.graphics();
        ctrlG.fillStyle(0xf5d061, 1);
        ctrlG.fillCircle(x, y, slotSize * 0.2);
        ctrlG.lineStyle(3, 0x00f0ff, 1);
        ctrlG.strokeCircle(x, y, slotSize * 0.24);
        this.gateContainer.add(ctrlG);

        // Target coupler sprite
        const targetSprite = this.add
          .image(x, ty, 'gate_CNOT')
          .setDisplaySize(slotSize * 0.96, slotSize * 0.96);
        this.gateContainer.add(targetSprite);

        const badge = this.add
          .text(x, ty, '⊕', {
            fontFamily: 'SpaceMono, monospace',
            fontSize: `${Math.round(slotSize * 0.42)}px`,
            color: '#ffffff',
            stroke: '#070b14',
            strokeThickness: 5,
          })
          .setOrigin(0.5, 0.5);
        this.gateContainer.add(badge);
      } else {
        const texKey = `gate_${gate.type}`;
        const sprite = this.add
          .image(x, y, texKey)
          .setDisplaySize(slotSize * 0.96, slotSize * 0.96);
        if (gate.type === 'S') {
          sprite.setTint(0x74f7ff);
        }
        this.gateContainer.add(sprite);

        const badge = this.add
          .text(x, y, gate.type, {
            fontFamily: 'SpaceMono, monospace',
            fontSize: `${Math.round(slotSize * 0.38)}px`,
            color: '#ffffff',
            stroke: '#070b14',
            strokeThickness: 5,
          })
          .setOrigin(0.5, 0.5);
        this.gateContainer.add(badge);
      }
    }
  }

  private drawDynamicLayers(): void {
    const g = this.railGraphics;
    const fx = this.fxGraphics;
    if (!g || !fx) return;
    g.clear();
    fx.clear();

    const numQubits = this.level?.numQubits ?? 2;
    const numCols = this.level?.numCols ?? 3;
    const slotSize = this.board.slotSize;
    const heatJitter = this.temperatureMk > 28 ? Math.min(1, (this.temperatureMk - 28) / 60) : 0;

    // Subtle dark recessed board plate for crisp rail contrast
    const padPlateX = 28;
    const padPlateY = slotSize * 0.98;
    g.fillStyle(0x050a14, 0.64);
    g.fillRoundedRect(
      this.board.left - padPlateX,
      this.board.railYs[0] - padPlateY,
      this.board.right - this.board.left + padPlateX * 2,
      this.board.railYs[numQubits - 1] - this.board.railYs[0] + padPlateY * 1.7,
      16,
    );
    g.lineStyle(1.5, 0xd4af37, 0.42);
    g.strokeRoundedRect(
      this.board.left - padPlateX,
      this.board.railYs[0] - padPlateY,
      this.board.right - this.board.left + padPlateX * 2,
      this.board.railYs[numQubits - 1] - this.board.railYs[0] + padPlateY * 1.7,
      16,
    );

    // Draw horizontal qubit rails
    for (let q = 0; q < numQubits; q++) {
      const y = this.board.railYs[q];
      const railColor = heatJitter > 0.55 ? 0xff7b61 : 0x00f0ff;

      // Outer glow line
      g.lineStyle(6, railColor, 0.14);
      g.beginPath();
      g.moveTo(this.board.left, y);
      g.lineTo(this.board.right, y);
      g.strokePath();

      // Core neon rail
      g.lineStyle(2.2, railColor, 0.85);
      g.beginPath();
      g.moveTo(this.board.left, y);
      g.lineTo(this.board.right, y);
      g.strokePath();
    }

    // Draw CNOT entanglement vertical beams
    for (const gate of this.gates) {
      if (gate.type === 'CNOT' && gate.targetQubit !== undefined) {
        const x = this.board.colXs[gate.col];
        const y1 = this.board.railYs[gate.qubit];
        const y2 = this.board.railYs[gate.targetQubit];
        if (x !== undefined && y1 !== undefined && y2 !== undefined) {
          const pulse = 0.65 + 0.35 * Math.sin(this.animTime * 6);
          g.lineStyle(8, 0x00f0ff, 0.22 * pulse);
          g.beginPath();
          g.moveTo(x, y1);
          g.lineTo(x, y2);
          g.strokePath();

          g.lineStyle(2.6, 0xf5d061, 0.95);
          g.beginPath();
          g.moveTo(x, y1);
          g.lineTo(x, y2);
          g.strokePath();
        }
      }
    }

    // Draw slot brackets, hover state, CNOT pending targets, and tutorial/hint highlights
    for (let q = 0; q < numQubits; q++) {
      for (let c = 0; c < numCols; c++) {
        const x = this.board.colXs[c];
        const y = this.board.railYs[q];
        const half = slotSize * 0.44;
        const isHovered = this.hoveredSlot?.qubit === q && this.hoveredSlot?.col === c;
        const isHighlighted = this.highlightSlot?.qubit === q && this.highlightSlot?.col === c;
        const isPendingCtrl = this.pendingCnot?.qubit === q && this.pendingCnot?.col === c;
        const isPendingTarget =
          this.pendingCnot !== null &&
          this.pendingCnot.col === c &&
          this.pendingCnot.qubit !== q;

        // Base slot pad
        g.fillStyle(0x0b162b, isHovered ? 0.82 : 0.56);
        g.fillRoundedRect(x - half, y - half, half * 2, half * 2, 10);

        const borderCol = isPendingCtrl
          ? 0xf5d061
          : isPendingTarget
            ? 0x00f0ff
            : isHovered
              ? 0x00f0ff
              : 0xd4af37;
        const borderAlpha = isHovered || isPendingTarget || isPendingCtrl ? 0.95 : 0.36;
        g.lineStyle(isHovered || isPendingTarget ? 2.4 : 1.4, borderCol, borderAlpha);
        g.strokeRoundedRect(x - half, y - half, half * 2, half * 2, 10);

        // Pulsing tutorial / hint ring
        if (isHighlighted || isPendingTarget) {
          const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 6.5);
          const expand = 4 + pulse * 6;
          fx.lineStyle(3, isPendingTarget ? 0x00f0ff : 0xf5d061, 0.55 + pulse * 0.45);
          fx.strokeRoundedRect(
            x - half - expand,
            y - half - expand,
            (half + expand) * 2,
            (half + expand) * 2,
            13,
          );
        }

        // Pending CNOT control dot preview
        if (isPendingCtrl) {
          fx.fillStyle(0xf5d061, 0.95);
          fx.fillCircle(x, y, slotSize * 0.2);
        }
      }
    }

    // Draw animated quantum probability wave packets along each rail
    for (const wp of this.wavePackets) {
      if (wp.qubit >= numQubits) continue;
      const x = this.board.left + wp.progress * (this.board.right - this.board.left);
      const baseY = this.board.railYs[wp.qubit];

      // Find which column segment this packet is in
      let segIdx = 0;
      for (let c = 0; c < numCols; c++) {
        if (x >= this.board.colXs[c]) segIdx = c + 1;
      }
      const tel = this.railTelemetry[segIdx]?.[wp.qubit] ?? {
        probOne: 0,
        superposed: false,
        phaseShifted: false,
      };

      const jitterY = heatJitter > 0 ? Math.sin(this.animTime * 42 + wp.phaseOffset * 7) * heatJitter * 6 : 0;

      if (tel.superposed) {
        // Dual split wave ribbon for superposition!
        const amp = 9;
        const dy = Math.sin(this.animTime * 9 + wp.phaseOffset) * amp;
        const colA = tel.phaseShifted ? 0xc06cff : 0x00f0ff;
        const colB = 0xf5d061;
        fx.fillStyle(colA, 0.9);
        fx.fillCircle(x, baseY + dy + jitterY, 4.5);
        fx.fillStyle(colB, 0.85);
        fx.fillCircle(x, baseY - dy + jitterY, 4.0);
        fx.lineStyle(1.5, colA, 0.4);
        fx.strokeCircle(x, baseY + jitterY, 9);
      } else {
        const col = tel.phaseShifted
          ? 0xc06cff
          : tel.probOne > 0.5
            ? 0xf5d061
            : 0x00f0ff;
        fx.fillStyle(col, 0.92);
        fx.fillCircle(x, baseY + jitterY, 4.8);
        fx.fillStyle(col, 0.25);
        fx.fillCircle(x, baseY + jitterY, 10);
      }
    }

    // Draw shockwaves
    for (const sw of this.shockwaves) {
      fx.lineStyle(sw.lineWidth, sw.color, Math.max(0, sw.alpha));
      fx.strokeCircle(sw.x, sw.y, sw.radius);
    }

    // Draw sparks
    for (const sp of this.sparks) {
      const a = 1 - sp.life / sp.maxLife;
      fx.fillStyle(sp.color, Math.max(0, a));
      fx.fillCircle(sp.x, sp.y, 2.5 + a * 2);
    }
  }
}
