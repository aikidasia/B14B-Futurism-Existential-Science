import Phaser from 'phaser';
import { GRID_COLS, GRID_ROWS, LAND_CONFIGS } from '../data';
import type { FeedRewildSim } from '../simulation';
import type { LandType, TileData } from '../types';
import type { GameAudio } from '../audio';

interface TileVisual {
  tile: TileData;
  container: Phaser.GameObjects.Container;
  shadow: Phaser.GameObjects.Graphics;
  sprite: Phaser.GameObjects.Image;
  badge: Phaser.GameObjects.Graphics;
  baseScale: number;
}

export class WorldScene extends Phaser.Scene {
  private sim!: FeedRewildSim;
  private audio!: GameAudio;
  private onReadyCallback?: () => void;

  private bgTile!: Phaser.GameObjects.TileSprite;
  private boardFrame!: Phaser.GameObjects.Graphics;
  private hoverRing!: Phaser.GameObjects.Graphics;
  private tileVisuals: TileVisual[] = [];
  private clouds: Phaser.GameObjects.Ellipse[] = [];

  private hoveredTileId = -1;
  private tileDisplaySize = 112;
  private tileGap = 10;
  private boardOriginX = 0;
  private boardOriginY = 0;
  private footprintDockOpen = true;

  private boundOnResize?: (gameSize: Phaser.Structs.Size) => void;
  private boundOnTileUpdated?: (
    tile: TileData,
    prevType: LandType,
    feedbackText: string,
    feedbackColor: string,
  ) => void;

  constructor(sim: FeedRewildSim, audio: GameAudio, onReady?: () => void) {
    super('WorldScene');
    this.sim = sim;
    this.audio = audio;
    this.onReadyCallback = onReady;
  }

  public init(): void {
    this.tileVisuals = [];
    this.clouds = [];
    this.hoveredTileId = -1;
  }

  public preload(): void {
    this.load.image('bg_meadow', 'assets/backgrounds/world_meadow.png');
    for (const cfg of Object.values(LAND_CONFIGS)) {
      this.load.image(cfg.spriteKey, cfg.spritePath);
    }
  }

  public create(): void {
    const { width, height } = this.scale;

    // Seamless meadow backdrop with hardware repeat
    this.bgTile = this.add.tileSprite(0, 0, width, height, 'bg_meadow').setOrigin(0, 0).setDepth(0);

    // Subtle soft warm board mat behind the 6x4 mosaic
    this.boardFrame = this.add.graphics().setDepth(2);

    // Build interactive mosaic tiles
    for (const tile of this.sim.tiles) {
      const container = this.add.container(0, 0).setDepth(5);
      const shadow = this.add.graphics();
      const sprite = this.add.image(0, 0, LAND_CONFIGS[tile.type].spriteKey);
      const badge = this.add.graphics();
      container.add([shadow, sprite, badge]);

      sprite.setInteractive({ useHandCursor: true });
      sprite.on('pointerover', () => {
        this.hoveredTileId = tile.id;
        this.drawHoverRing();
      });
      sprite.on('pointerout', () => {
        if (this.hoveredTileId === tile.id) {
          this.hoveredTileId = -1;
          this.hoverRing.clear();
        }
      });
      sprite.on('pointerdown', () => {
        this.audio.unlockAndStartBgm();
        this.sim.applyToolAt(tile.col, tile.row);
      });

      this.tileVisuals.push({
        tile,
        container,
        shadow,
        sprite,
        badge,
        baseScale: 1,
      });
    }

    // Hover highlight ring
    this.hoverRing = this.add.graphics().setDepth(15);

    // Soft drifting sunlit cloud shadows for cozy atmosphere
    for (let i = 0; i < 4; i++) {
      const cloud = this.add
        .ellipse(
          Phaser.Math.Between(0, Math.max(width, 800)),
          Phaser.Math.Between(60, Math.max(height - 60, 400)),
          Phaser.Math.Between(160, 280),
          Phaser.Math.Between(60, 110),
          0xffffff,
          0.11,
        )
        .setDepth(18);
      this.clouds.push(cloud);
    }

    // Listen to simulation tile changes
    this.boundOnTileUpdated = (tile, _prevType, feedbackText, feedbackColor) => {
      this.refreshTileVisual(tile.id, true, feedbackText, feedbackColor);
    };
    this.sim.on('tileUpdated', this.boundOnTileUpdated);

    // Responsive layout
    this.boundOnResize = (gameSize: Phaser.Structs.Size) => {
      this.layoutScene(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.boundOnResize);
    this.layoutScene(width, height);

    this.events.once('shutdown', () => {
      if (this.boundOnResize) {
        this.scale.off('resize', this.boundOnResize);
      }
      if (this.boundOnTileUpdated) {
        this.sim.off('tileUpdated', this.boundOnTileUpdated);
      }
    });

    this.onReadyCallback?.();
  }

  public setFootprintDockOpen(open: boolean): void {
    this.footprintDockOpen = open;
    if (this.sys?.isActive()) {
      this.layoutScene(this.scale.width, this.scale.height);
    }
  }

  public syncAllTiles(): void {
    for (const tv of this.tileVisuals) {
      const tile = this.sim.tiles[tv.tile.id];
      if (!tile) continue;
      tv.tile = tile;
      const key = LAND_CONFIGS[tile.type].spriteKey;
      if (tv.sprite.texture.key !== key) {
        tv.sprite.setTexture(key);
      }
      this.drawTileBadge(tv);
    }
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.1);

    // Step simulation
    this.sim.step(dt);

    // Gentle cloud drift
    const w = this.scale.width;
    for (let i = 0; i < this.clouds.length; i++) {
      const c = this.clouds[i];
      c.x += (10 + i * 4) * dt;
      if (c.x - c.width / 2 > w + 40) {
        c.x = -c.width / 2 - 40;
      }
    }

    // Subtle organic breathing on Wild Forest tiles
    const pulse = Math.sin(this.time.now * 0.0022) * 0.012;
    for (const tv of this.tileVisuals) {
      if (tv.tile.type === 'forest' && !this.tweens.isTweening(tv.sprite)) {
        tv.sprite.setScale(tv.baseScale * (1 + pulse));
      }
    }
  }

  private layoutScene(width: number, height: number): void {
    if (!this.bgTile) return;
    this.bgTile.setSize(width, height);

    const compact = width < 860 || height < 460;
    const topMargin = compact ? 62 : 96;
    const bottomMargin = compact ? 74 : 114;
    const rightReserve =
      this.sim.screen === 'playing' && !compact && this.footprintDockOpen && width >= 1040 ? 296 : 16;
    const leftReserve = 16;

    const availW = Math.max(240, width - leftReserve - rightReserve);
    const availH = Math.max(180, height - topMargin - bottomMargin);

    this.tileGap = compact ? 6 : 10;
    const maxTileW = (availW - this.tileGap * (GRID_COLS - 1) - 24) / GRID_COLS;
    const maxTileH = (availH - this.tileGap * (GRID_ROWS - 1) - 24) / GRID_ROWS;
    this.tileDisplaySize = Math.max(46, Math.min(136, Math.floor(Math.min(maxTileW, maxTileH))));

    const boardW = GRID_COLS * this.tileDisplaySize + (GRID_COLS - 1) * this.tileGap;
    const boardH = GRID_ROWS * this.tileDisplaySize + (GRID_ROWS - 1) * this.tileGap;

    this.boardOriginX = Math.round(leftReserve + (availW - boardW) / 2);
    this.boardOriginY = Math.round(topMargin + (availH - boardH) / 2);

    // Draw warm framed mosaic board backdrop
    this.boardFrame.clear();
    const pad = compact ? 8 : 14;
    this.boardFrame.fillStyle(0x283a24, 0.24);
    this.boardFrame.fillRoundedRect(
      this.boardOriginX - pad + 4,
      this.boardOriginY - pad + 6,
      boardW + pad * 2,
      boardH + pad * 2,
      20,
    );
    this.boardFrame.fillStyle(0xf6edd8, 0.86);
    this.boardFrame.fillRoundedRect(
      this.boardOriginX - pad,
      this.boardOriginY - pad,
      boardW + pad * 2,
      boardH + pad * 2,
      18,
    );
    this.boardFrame.lineStyle(3, 0xd4c29c, 1);
    this.boardFrame.strokeRoundedRect(
      this.boardOriginX - pad,
      this.boardOriginY - pad,
      boardW + pad * 2,
      boardH + pad * 2,
      18,
    );

    const spriteScale = this.tileDisplaySize / 256;
    for (const tv of this.tileVisuals) {
      const cx = this.boardOriginX + tv.tile.col * (this.tileDisplaySize + this.tileGap) + this.tileDisplaySize / 2;
      const cy = this.boardOriginY + tv.tile.row * (this.tileDisplaySize + this.tileGap) + this.tileDisplaySize / 2;
      tv.container.setPosition(cx, cy);
      tv.baseScale = spriteScale;
      tv.sprite.setScale(spriteScale);

      tv.shadow.clear();
      tv.shadow.fillStyle(0x2c3b25, 0.2);
      const half = this.tileDisplaySize * 0.47;
      tv.shadow.fillRoundedRect(-half + 2, -half + 4, half * 2, half * 2, Math.max(8, this.tileDisplaySize * 0.12));

      this.drawTileBadge(tv);
    }

    this.drawHoverRing();
  }

  private drawTileBadge(tv: TileVisual): void {
    tv.badge.clear();
    if (tv.tile.type === 'cattle_seaweed') {
      // Crisp eco-teal corner pip showing Seaweed Feed upgrade
      const r = Math.max(5, this.tileDisplaySize * 0.085);
      const bx = this.tileDisplaySize * 0.34;
      const by = -this.tileDisplaySize * 0.34;
      tv.badge.fillStyle(0x279a78, 1);
      tv.badge.fillCircle(bx, by, r);
      tv.badge.lineStyle(2, 0xffffff, 1);
      tv.badge.strokeCircle(bx, by, r);
    }
  }

  private drawHoverRing(): void {
    this.hoverRing.clear();
    if (this.hoveredTileId < 0 || this.sim.screen !== 'playing') return;
    const tv = this.tileVisuals[this.hoveredTileId];
    if (!tv) return;

    const half = this.tileDisplaySize * 0.5;
    this.hoverRing.lineStyle(3.5, 0x2f7d4e, 0.95);
    this.hoverRing.strokeRoundedRect(
      tv.container.x - half - 2,
      tv.container.y - half - 2,
      this.tileDisplaySize + 4,
      this.tileDisplaySize + 4,
      Math.max(10, this.tileDisplaySize * 0.14),
    );
  }

  private refreshTileVisual(
    tileId: number,
    animate: boolean,
    feedbackText?: string,
    feedbackColor?: string,
  ): void {
    const tv = this.tileVisuals[tileId];
    const tile = this.sim.tiles[tileId];
    if (!tv || !tile) return;

    tv.tile = tile;
    tv.sprite.setTexture(LAND_CONFIGS[tile.type].spriteKey);
    this.drawTileBadge(tv);

    if (animate) {
      // Springy pop-in transition
      this.tweens.killTweensOf(tv.sprite);
      tv.sprite.setScale(tv.baseScale * 0.72);
      this.tweens.add({
        targets: tv.sprite,
        scale: tv.baseScale,
        duration: 240,
        ease: 'Back.easeOut',
      });

      this.spawnTileParticles(tv.container.x, tv.container.y, tile.type);

      if (feedbackText) {
        this.spawnFloatingText(tv.container.x, tv.container.y - this.tileDisplaySize * 0.2, feedbackText, feedbackColor ?? '#2f7d4e');
      }
    }
  }

  private spawnTileParticles(x: number, y: number, type: LandType): void {
    const color =
      type === 'forest'
        ? 0x3ba85d
        : type === 'cattle_seaweed'
          ? 0x2eb395
          : type === 'aquaculture'
            ? 0x45b4d1
            : type === 'vertical'
              ? 0x52c493
              : 0xe3b14b;

    for (let i = 0; i < 8; i++) {
      const angle = (Math.PI * 2 * i) / 8 + Phaser.Math.FloatBetween(-0.2, 0.2);
      const dist = Phaser.Math.Between(24, Math.max(36, Math.floor(this.tileDisplaySize * 0.55)));
      const dot = this.add.circle(x, y, Phaser.Math.Between(3, 6), color, 0.92).setDepth(20);
      this.tweens.add({
        targets: dot,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist - 8,
        alpha: 0,
        scale: 0.3,
        duration: 460,
        ease: 'Quad.easeOut',
        onComplete: () => dot.destroy(),
      });
    }
  }

  private spawnFloatingText(x: number, y: number, message: string, color: string): void {
    const label = this.add
      .text(x, y, message, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '18px',
        color: '#ffffff',
        stroke: color,
        strokeThickness: 5,
      })
      .setOrigin(0.5)
      .setDepth(24);

    this.tweens.add({
      targets: label,
      y: y - 34,
      alpha: 0,
      duration: 950,
      ease: 'Cubic.easeOut',
      onComplete: () => label.destroy(),
    });
  }
}
