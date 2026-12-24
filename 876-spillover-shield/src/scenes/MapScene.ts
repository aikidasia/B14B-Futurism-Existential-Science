import Phaser from 'phaser';
import { TUTORIAL_STEPS } from '../data/education';
import { GRID_COLS, GRID_ROWS, RegionalSim } from '../sim/RegionalSim';
import { ActionResult, TileKind } from '../types';

export interface MapSceneCallbacks {
  onTileTap: (col: number, row: number) => void;
  onTick: (dtSeconds: number) => void;
  getTutorialStep: () => number;
  isGameplayActive: () => boolean;
  isModalOpen: () => boolean;
}

const SPRITE_KEYS: Record<Exclude<TileKind, 'empty'>, string> = {
  wildlife_habitat: 'wildlife_habitat',
  forest_buffer: 'forest_buffer',
  factory_farm: 'factory_farm',
  clean_farm: 'clean_farm',
  clinic: 'clinic',
  sustainable_farm: 'sustainable_farm',
  town: 'town',
};

interface WildlifeDot {
  t: number;
  speed: number;
  pathIndex: number;
}

export class MapScene extends Phaser.Scene {
  private sim!: RegionalSim;
  private cb!: MapSceneCallbacks;

  private bgTile!: Phaser.GameObjects.TileSprite;
  private boardShadow!: Phaser.GameObjects.Graphics;
  private gridGraphics!: Phaser.GameObjects.Graphics;
  private overlayGraphics!: Phaser.GameObjects.Graphics;
  private tileSprites: (Phaser.GameObjects.Image | null)[][] = [];
  private ghostSprite!: Phaser.GameObjects.Image;

  private tileSize = 68;
  private gridOriginX = 0;
  private gridOriginY = 0;

  private hoverCol = -1;
  private hoverRow = -1;
  private gamepadCol = 4;
  private gamepadRow = 3;
  private gamepadCooldown = 0;
  private animTime = 0;
  private wildlifeDots: WildlifeDot[] = [];

  constructor() {
    super('MapScene');
  }

  public configure(sim: RegionalSim, cb: MapSceneCallbacks): void {
    this.sim = sim;
    this.cb = cb;
  }

  public preload(): void {
    this.load.image('valley_ground', 'assets/backgrounds/valley_ground.png');
    this.load.image('wildlife_habitat', 'assets/sprites/wildlife_habitat.png');
    this.load.image('forest_buffer', 'assets/sprites/forest_buffer.png');
    this.load.image('factory_farm', 'assets/sprites/factory_farm.png');
    this.load.image('clean_farm', 'assets/sprites/clean_farm.png');
    this.load.image('clinic', 'assets/sprites/clinic.png');
    this.load.image('sustainable_farm', 'assets/sprites/sustainable_farm.png');
    this.load.image('town', 'assets/sprites/town.png');
  }

  public create(): void {
    const w = this.scale.width;
    const h = this.scale.height;

    this.hoverCol = -1;
    this.hoverRow = -1;
    this.gamepadCol = 4;
    this.gamepadRow = 3;
    this.gamepadCooldown = 0;

    this.bgTile = this.add.tileSprite(0, 0, w, h, 'valley_ground').setOrigin(0, 0).setDepth(0);
    this.boardShadow = this.add.graphics().setDepth(2);
    this.gridGraphics = this.add.graphics().setDepth(3);

    this.tileSprites = [];
    for (let r = 0; r < GRID_ROWS; r++) {
      const rowArr: (Phaser.GameObjects.Image | null)[] = [];
      for (let c = 0; c < GRID_COLS; c++) {
        rowArr.push(null);
      }
      this.tileSprites.push(rowArr);
    }

    this.overlayGraphics = this.add.graphics().setDepth(12);

    this.ghostSprite = this.add
      .image(0, 0, 'forest_buffer')
      .setAlpha(0.55)
      .setVisible(false)
      .setDepth(14);

    // Subtle animated wildlife markers along connected corridors
    this.wildlifeDots = [
      { t: 0.0, speed: 0.22, pathIndex: 0 },
      { t: 0.35, speed: 0.22, pathIndex: 0 },
      { t: 0.7, speed: 0.22, pathIndex: 0 },
    ];

    this.layoutBoard(w, h);
    this.rebuildTileSprites();

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      const cell = this.screenToCell(pointer.x, pointer.y);
      this.hoverCol = cell ? cell.col : -1;
      this.hoverRow = cell ? cell.row : -1;
    });

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (!this.cb.isGameplayActive() || this.cb.isModalOpen()) return;
      const cell = this.screenToCell(pointer.x, pointer.y);
      if (cell) {
        this.hoverCol = cell.col;
        this.hoverRow = cell.row;
        this.cb.onTileTap(cell.col, cell.row);
      }
    });

    const onResize = (gameSize: Phaser.Structs.Size) => {
      if (!this.scene || !this.bgTile) return;
      this.layoutBoard(gameSize.width, gameSize.height);
      this.rebuildTileSprites();
    };
    this.scale.on('resize', onResize);
    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
    });
  }

  public layoutBoard(viewW: number, viewH: number): void {
    if (this.bgTile) {
      this.bgTile.setSize(viewW, viewH);
    }

    // Reserve safe vertical margins for top metrics bar, tutorial banner, and bottom tool dock
    const isNarrow = viewW < 760;
    const topSafe = isNarrow ? 156 : viewH >= 620 ? 136 : 92;
    const bottomSafe = isNarrow ? 94 : 122;
    const sideSafe = isNarrow ? 14 : 32;

    const availW = Math.max(200, viewW - sideSafe * 2);
    const availH = Math.max(180, viewH - topSafe - bottomSafe);

    this.tileSize = Math.floor(Math.min(availW / GRID_COLS, availH / GRID_ROWS, 92));
    this.tileSize = Math.max(34, this.tileSize);

    const boardW = this.tileSize * GRID_COLS;
    const boardH = this.tileSize * GRID_ROWS;

    this.gridOriginX = Math.floor((viewW - boardW) * 0.5);
    this.gridOriginY = Math.floor(topSafe + (availH - boardH) * 0.5);

    this.drawStaticBoardFrame();
  }

  private drawStaticBoardFrame(): void {
    const boardW = this.tileSize * GRID_COLS;
    const boardH = this.tileSize * GRID_ROWS;
    const pad = 10;

    this.boardShadow.clear();
    // Crisp dark forest cartographic frame behind the 9x7 regional valley
    this.boardShadow.fillStyle(0x102420, 0.34);
    this.boardShadow.fillRoundedRect(
      this.gridOriginX - pad + 4,
      this.gridOriginY - pad + 6,
      boardW + pad * 2,
      boardH + pad * 2,
      16
    );
    this.boardShadow.fillStyle(0xeef5e8, 0.52);
    this.boardShadow.fillRoundedRect(
      this.gridOriginX - pad,
      this.gridOriginY - pad,
      boardW + pad * 2,
      boardH + pad * 2,
      14
    );
    this.boardShadow.lineStyle(2, 0x264b42, 0.55);
    this.boardShadow.strokeRoundedRect(
      this.gridOriginX - pad,
      this.gridOriginY - pad,
      boardW + pad * 2,
      boardH + pad * 2,
      14
    );

    this.gridGraphics.clear();
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const x = this.gridOriginX + c * this.tileSize;
        const y = this.gridOriginY + r * this.tileSize;
        const checker = (r + c) % 2 === 0;
        this.gridGraphics.fillStyle(checker ? 0xd9ead3 : 0xcfe3c8, 0.52);
        this.gridGraphics.fillRoundedRect(x + 2, y + 2, this.tileSize - 4, this.tileSize - 4, 6);
        this.gridGraphics.lineStyle(1, 0x456b5d, 0.22);
        this.gridGraphics.strokeRoundedRect(x + 2, y + 2, this.tileSize - 4, this.tileSize - 4, 6);
      }
    }
  }

  public rebuildTileSprites(): void {
    if (!this.sim || !this.tileSprites.length) return;

    const targetSize = this.tileSize * 0.9;
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const cell = this.sim.grid[r][c];
        const existing = this.tileSprites[r][c];
        const cx = this.gridOriginX + (c + 0.5) * this.tileSize;
        const cy = this.gridOriginY + (r + 0.5) * this.tileSize;

        if (cell.kind === 'empty') {
          if (existing) {
            existing.destroy();
            this.tileSprites[r][c] = null;
          }
          continue;
        }

        const texKey = SPRITE_KEYS[cell.kind];
        if (!existing) {
          const img = this.add.image(cx, cy, texKey).setDepth(6);
          img.setDisplaySize(targetSize, targetSize);
          this.tileSprites[r][c] = img;
        } else {
          if (existing.texture.key !== texKey) {
            existing.setTexture(texKey);
          }
          existing.setPosition(cx, cy);
          existing.setDisplaySize(targetSize, targetSize);
        }
      }
    }
  }

  public playTileFeedback(col: number, row: number, result: ActionResult): void {
    const cx = this.gridOriginX + (col + 0.5) * this.tileSize;
    const cy = this.gridOriginY + (row + 0.5) * this.tileSize;

    // Pop tween on placed/upgraded tile
    const spr = this.tileSprites[row]?.[col];
    if (spr) {
      const targetScaleX = spr.scaleX;
      const targetScaleY = spr.scaleY;
      spr.setScale(targetScaleX * 0.65, targetScaleY * 0.65);
      this.tweens.add({
        targets: spr,
        scaleX: targetScaleX,
        scaleY: targetScaleY,
        duration: 240,
        ease: 'Back.Out',
      });
    }

    // Crisp geometric particle burst
    const burstColor =
      result.tile?.kind === 'clean_farm'
        ? 0x26c6da
        : result.tile?.kind === 'clinic'
          ? 0x4fc3f7
          : result.tile?.kind === 'sustainable_farm'
            ? 0xffd54f
            : 0x3ddc84;

    for (let i = 0; i < 10; i++) {
      const angle = (Math.PI * 2 * i) / 10 + Math.random() * 0.2;
      const dist = this.tileSize * (0.45 + Math.random() * 0.35);
      const dot = this.add.circle(cx, cy, 4, burstColor, 0.95).setDepth(18);
      this.tweens.add({
        targets: dot,
        x: cx + Math.cos(angle) * dist,
        y: cy + Math.sin(angle) * dist,
        alpha: 0,
        scale: 0.2,
        duration: 420,
        ease: 'Cubic.Out',
        onComplete: () => dot.destroy(),
      });
    }

    // Floating delta label
    const parts: string[] = [];
    if (result.riskDelta && result.riskDelta < 0) {
      parts.push(`${result.riskDelta}% Risk`);
    } else if (result.riskDelta && result.riskDelta > 0) {
      parts.push(`+${result.riskDelta}% Risk`);
    }
    if (result.wildlifeDelta && result.wildlifeDelta > 0) {
      parts.push(`+${result.wildlifeDelta}% Wild`);
    }
    if (result.foodDelta && result.foodDelta > 0) {
      parts.push(`+${result.foodDelta}% Food`);
    }
    if (result.refunded && result.refunded > 0) {
      parts.push(`+$${result.refunded}`);
    }

    if (parts.length > 0) {
      const txt = this.add
        .text(cx, cy - this.tileSize * 0.28, parts.join('  '), {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: '16px',
          color: '#ffffff',
          stroke: '#0e241f',
          strokeThickness: 4,
        })
        .setOrigin(0.5)
        .setDepth(20);

      this.tweens.add({
        targets: txt,
        y: cy - this.tileSize * 0.95,
        alpha: 0,
        duration: 1050,
        ease: 'Cubic.Out',
        onComplete: () => txt.destroy(),
      });
    }
  }

  public screenToCell(x: number, y: number): { col: number; row: number } | null {
    const col = Math.floor((x - this.gridOriginX) / this.tileSize);
    const row = Math.floor((y - this.gridOriginY) / this.tileSize);
    if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) return null;
    return { col, row };
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(0.1, delta / 1000);
    this.animTime += dt;

    if (this.cb.isGameplayActive() && !this.cb.isModalOpen()) {
      this.cb.onTick(dt);
      this.pollGamepad(dt);
    }

    this.drawDynamicOverlays(dt);
  }

  private pollGamepad(dt: number): void {
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    const pad = pads[0];
    if (!pad) return;

    this.gamepadCooldown = Math.max(0, this.gamepadCooldown - dt);
    const axX = pad.axes[0] || 0;
    const axY = pad.axes[1] || 0;
    const dLeft = pad.buttons[14]?.pressed || axX < -0.5;
    const dRight = pad.buttons[15]?.pressed || axX > 0.5;
    const dUp = pad.buttons[12]?.pressed || axY < -0.5;
    const dDown = pad.buttons[13]?.pressed || axY > 0.5;

    if (this.gamepadCooldown <= 0 && (dLeft || dRight || dUp || dDown)) {
      if (dLeft) this.gamepadCol = Math.max(0, this.gamepadCol - 1);
      if (dRight) this.gamepadCol = Math.min(GRID_COLS - 1, this.gamepadCol + 1);
      if (dUp) this.gamepadRow = Math.max(0, this.gamepadRow - 1);
      if (dDown) this.gamepadRow = Math.min(GRID_ROWS - 1, this.gamepadRow + 1);
      this.hoverCol = this.gamepadCol;
      this.hoverRow = this.gamepadRow;
      this.gamepadCooldown = 0.18;
    }

    if (this.gamepadCooldown <= 0 && pad.buttons[0]?.pressed) {
      this.cb.onTileTap(this.gamepadCol, this.gamepadRow);
      this.gamepadCooldown = 0.25;
    }
  }

  private drawDynamicOverlays(dt: number): void {
    this.overlayGraphics.clear();
    if (!this.sim) return;

    const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 4.2);

    // 1. Clinic surveillance auras + Factory Farm hotspot rings + Connected corridor glow
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const cell = this.sim.grid[r][c];
        const x = this.gridOriginX + c * this.tileSize;
        const y = this.gridOriginY + r * this.tileSize;
        const cx = x + this.tileSize * 0.5;
        const cy = y + this.tileSize * 0.5;

        if (cell.kind === 'clinic') {
          this.overlayGraphics.lineStyle(2, 0x26c6da, 0.32 + pulse * 0.2);
          this.overlayGraphics.strokeCircle(cx, cy, this.tileSize * (1.85 + pulse * 0.12));
        }

        if (cell.kind === 'factory_farm') {
          const ringColor = cell.isHotspot ? 0xff3d3d : 0xff9800;
          const alpha = cell.isHotspot ? 0.5 + pulse * 0.45 : 0.32 + pulse * 0.22;
          this.overlayGraphics.lineStyle(cell.isHotspot ? 3 : 2, ringColor, alpha);
          this.overlayGraphics.strokeRoundedRect(
            x + 4,
            y + 4,
            this.tileSize - 8,
            this.tileSize - 8,
            8
          );
        }

        if (cell.inCorridor) {
          this.overlayGraphics.lineStyle(2.5, 0x3ddc84, 0.55 + pulse * 0.35);
          this.overlayGraphics.strokeRoundedRect(
            x + 3,
            y + 3,
            this.tileSize - 6,
            this.tileSize - 6,
            8
          );
        }
      }
    }

    // 2. Animated wildlife migration dots when NW and NE habitats are connected!
    if (this.sim.metrics.corridorConnected) {
      const corridorNodes: { x: number; y: number }[] = [];
      for (let c = 0; c < GRID_COLS; c++) {
        for (let r = 0; r < GRID_ROWS; r++) {
          if (this.sim.grid[r][c].inCorridor) {
            corridorNodes.push({
              x: this.gridOriginX + (c + 0.5) * this.tileSize,
              y: this.gridOriginY + (r + 0.5) * this.tileSize,
            });
            break;
          }
        }
      }

      if (corridorNodes.length >= 2) {
        this.overlayGraphics.lineStyle(3, 0x76ff9e, 0.45);
        this.overlayGraphics.beginPath();
        this.overlayGraphics.moveTo(corridorNodes[0].x, corridorNodes[0].y);
        for (let i = 1; i < corridorNodes.length; i++) {
          this.overlayGraphics.lineTo(corridorNodes[i].x, corridorNodes[i].y);
        }
        this.overlayGraphics.strokePath();

        for (const dot of this.wildlifeDots) {
          dot.t = (dot.t + dt * dot.speed) % 1;
          const segFloat = dot.t * (corridorNodes.length - 1);
          const idx = Math.min(corridorNodes.length - 2, Math.floor(segFloat));
          const frac = segFloat - idx;
          const px = Phaser.Math.Linear(corridorNodes[idx].x, corridorNodes[idx + 1].x, frac);
          const py = Phaser.Math.Linear(corridorNodes[idx].y, corridorNodes[idx + 1].y, frac);
          this.overlayGraphics.fillStyle(0xfff59d, 0.95);
          this.overlayGraphics.fillCircle(px, py, 4.5);
        }
      }
    }

    // 3. Tutorial spotlight highlight
    const tutStep = this.cb.getTutorialStep();
    if (this.cb.isGameplayActive() && tutStep >= 0 && tutStep < TUTORIAL_STEPS.length) {
      const step = TUTORIAL_STEPS[tutStep];
      if (step.targetCol !== undefined && step.targetRow !== undefined) {
        const tx = this.gridOriginX + step.targetCol * this.tileSize;
        const ty = this.gridOriginY + step.targetRow * this.tileSize;
        this.overlayGraphics.lineStyle(4, 0x26c6da, 0.65 + pulse * 0.35);
        this.overlayGraphics.strokeRoundedRect(
          tx + 2 - pulse * 2,
          ty + 2 - pulse * 2,
          this.tileSize - 4 + pulse * 4,
          this.tileSize - 4 + pulse * 4,
          10
        );
      }
    }

    // 4. Hover / Placement ghost preview
    if (
      this.cb.isGameplayActive() &&
      !this.cb.isModalOpen() &&
      this.hoverCol >= 0 &&
      this.hoverRow >= 0
    ) {
      const check = this.sim.canApplyTool(this.hoverCol, this.hoverRow);
      const hx = this.gridOriginX + this.hoverCol * this.tileSize;
      const hy = this.gridOriginY + this.hoverRow * this.tileSize;
      const hcx = hx + this.tileSize * 0.5;
      const hcy = hy + this.tileSize * 0.5;

      this.overlayGraphics.lineStyle(2.5, check.ok ? 0x5ef09e : 0xff5252, 0.9);
      this.overlayGraphics.strokeRoundedRect(hx + 2, hy + 2, this.tileSize - 4, this.tileSize - 4, 8);

      const tool = this.sim.selectedTool;
      const previewKey =
        tool === 'forest_buffer'
          ? 'forest_buffer'
          : tool === 'clean_upgrade'
            ? 'clean_farm'
            : tool === 'clinic'
              ? 'clinic'
              : tool === 'sustainable_farm'
                ? 'sustainable_farm'
                : null;

      if (previewKey && check.ok) {
        this.ghostSprite.setTexture(previewKey);
        this.ghostSprite.setPosition(hcx, hcy);
        this.ghostSprite.setDisplaySize(this.tileSize * 0.88, this.tileSize * 0.88);
        this.ghostSprite.setVisible(true);
      } else {
        this.ghostSprite.setVisible(false);
      }
    } else {
      this.ghostSprite.setVisible(false);
    }
  }
}
