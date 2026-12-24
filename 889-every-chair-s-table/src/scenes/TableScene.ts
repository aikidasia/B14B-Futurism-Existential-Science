import Phaser from 'phaser';
import { STAKEHOLDER_ORDER, STAKEHOLDERS } from '../data/scenario';
import type { GameState } from '../state';
import type { StakeholderId } from '../types';

interface ChairNode {
  id: StakeholderId;
  container: Phaser.GameObjects.Container;
  chairSprite: Phaser.GameObjects.Image;
  auraRing: Phaser.GameObjects.Graphics;
  portraitRing: Phaser.GameObjects.Graphics;
  portrait: Phaser.GameObjects.Image;
  labelBg: Phaser.GameObjects.Graphics;
  labelText: Phaser.GameObjects.Text;
  statusBadge: Phaser.GameObjects.Text;
  baseX: number;
  baseY: number;
}

interface WaterDrop {
  t: number;
  speed: number;
  offset: number;
  size: number;
}

interface StarMote {
  x: number;
  y: number;
  r: number;
  alpha: number;
  phase: number;
  speed: number;
}

export class TableScene extends Phaser.Scene {
  private gameState!: GameState;
  private bgImage!: Phaser.GameObjects.Image;
  private starGraphics!: Phaser.GameObjects.Graphics;
  private orbitGraphics!: Phaser.GameObjects.Graphics;
  private threadGraphics!: Phaser.GameObjects.Graphics;
  private tableContainer!: Phaser.GameObjects.Container;
  private tableSprite!: Phaser.GameObjects.Image;
  private tableGlow!: Phaser.GameObjects.Graphics;
  private waterGraphics!: Phaser.GameObjects.Graphics;
  private tableBadge!: Phaser.GameObjects.Container;
  private tableBadgeText!: Phaser.GameObjects.Text;

  private chairs: Partial<Record<StakeholderId, ChairNode>> = {};
  private waterDrops: WaterDrop[] = [];
  private starMotes: StarMote[] = [];

  private elapsed = 0;
  private tableCenterX = 640;
  private tableCenterY = 360;
  private tableDisplaySize = 320;
  private onStateChangedBound?: () => void;
  private onResizeBound?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'TableScene' });
  }

  public init(data: { gameState: GameState }): void {
    this.gameState = data.gameState;
    this.chairs = {};
    this.waterDrops = [];
    this.starMotes = [];
    this.elapsed = 0;
  }

  public preload(): void {
    this.load.image('nebula_bg', 'assets/backgrounds/golden_nebula_bg.png');
    this.load.image('treaty_table', 'assets/sprites/treaty_table.png');
    this.load.image('chair_token', 'assets/sprites/chair_token.png');
    this.load.image('portrait_farmer', 'assets/sprites/portrait_farmer.png');
    this.load.image('portrait_steward', 'assets/sprites/portrait_steward.png');
    this.load.image('portrait_neighbor', 'assets/sprites/portrait_neighbor.png');
  }

  public create(): void {
    const w = this.scale.width;
    const h = this.scale.height;

    // 1. Golden-nebula backdrop
    this.bgImage = this.add.image(w / 2, h / 2, 'nebula_bg').setDepth(0);

    // 2. Ambient stardust motes & subtle rotating astrolabe rings
    this.starGraphics = this.add.graphics().setDepth(1);
    this.orbitGraphics = this.add.graphics().setDepth(2);
    this.threadGraphics = this.add.graphics().setDepth(3);

    for (let i = 0; i < 42; i++) {
      this.starMotes.push({
        x: Math.random(),
        y: Math.random(),
        r: 1 + Math.random() * 2.1,
        alpha: 0.25 + Math.random() * 0.55,
        phase: Math.random() * Math.PI * 2,
        speed: 0.5 + Math.random() * 1.1,
      });
    }

    // 3. Central Diplomacy Treaty Table container
    this.tableContainer = this.add.container(w / 2, h / 2).setDepth(4);
    this.tableGlow = this.add.graphics();
    this.tableSprite = this.add.image(0, 0, 'treaty_table');
    this.waterGraphics = this.add.graphics();
    this.tableContainer.add([this.tableGlow, this.tableSprite, this.waterGraphics]);

    // Interactive hit area on the central table for Treaty Builder
    this.tableSprite.setInteractive({ useHandCursor: true });
    this.tableSprite.on('pointerdown', () => {
      if (this.gameState.screen !== 'playing') return;
      if (this.gameState.isChairUnlocked('table')) {
        this.gameState.selectChair('table');
      } else {
        const next = this.gameState.getNextRecommendedChair();
        if (next !== 'table') {
          this.gameState.selectChair(next);
        }
      }
    });

    // Center table status pill
    this.tableBadge = this.add.container(0, 0).setDepth(8);
    const badgeBg = this.add.graphics();
    badgeBg.fillStyle(0x161124, 0.9);
    badgeBg.lineStyle(1.5, 0xf4b958, 0.75);
    badgeBg.fillRoundedRect(-78, -16, 156, 32, 16);
    badgeBg.strokeRoundedRect(-78, -16, 156, 32, 16);
    this.tableBadgeText = this.add
      .text(0, 0, 'Treaty Table', {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: '13px',
        color: '#ffe09e',
      })
      .setOrigin(0.5);
    this.tableBadge.add([badgeBg, this.tableBadgeText]);

    // Initialize animated river drops inside the miniature diorama
    for (let i = 0; i < 26; i++) {
      this.waterDrops.push({
        t: Math.random(),
        speed: 0.14 + Math.random() * 0.1,
        offset: (Math.random() - 0.5) * 10,
        size: 2.2 + Math.random() * 2.2,
      });
    }

    // 4. Three stakeholder chairs around the circular table
    for (const id of STAKEHOLDER_ORDER) {
      this.createChairNode(id);
    }

    // Bind responsive layout & state updates
    this.onResizeBound = (gameSize: Phaser.Structs.Size) => {
      this.layoutScene(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.onResizeBound);

    this.onStateChangedBound = () => {
      this.layoutScene(this.scale.width, this.scale.height);
      this.refreshVisualState();
    };
    this.gameState.on('change', this.onStateChangedBound);

    this.events.once('shutdown', () => {
      if (this.onResizeBound) {
        this.scale.off('resize', this.onResizeBound);
      }
      if (this.onStateChangedBound) {
        this.gameState.off('change', this.onStateChangedBound);
      }
    });

    this.layoutScene(w, h);
    this.refreshVisualState();
  }

  private createChairNode(id: StakeholderId): void {
    const cfg = STAKEHOLDERS[id];
    const container = this.add.container(0, 0).setDepth(6);

    const auraRing = this.add.graphics();
    const chairSprite = this.add.image(0, 0, 'chair_token');
    // Rotate chair so backrest faces outward from the table center
    chairSprite.setRotation(cfg.tableAngleRad + Math.PI / 2);

    const portraitRing = this.add.graphics();
    const portrait = this.add.image(0, 0, cfg.portraitKey);

    const labelBg = this.add.graphics();
    const labelText = this.add
      .text(0, 0, cfg.shortRole, {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: '13px',
        color: '#fbf4e4',
      })
      .setOrigin(0.5);

    const statusBadge = this.add
      .text(0, 0, '', {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: '12px',
        color: '#ffe09e',
      })
      .setOrigin(0.5);

    container.add([
      auraRing,
      chairSprite,
      portraitRing,
      portrait,
      labelBg,
      labelText,
      statusBadge,
    ]);

    const hitRadius = 64;
    container.setInteractive(
      new Phaser.Geom.Circle(0, 0, hitRadius),
      Phaser.Geom.Circle.Contains
    );
    if (container.input) {
      container.input.cursor = 'pointer';
    }
    container.on('pointerdown', () => {
      if (this.gameState.screen !== 'playing') return;
      this.gameState.selectChair(id);
    });

    this.chairs[id] = {
      id,
      container,
      chairSprite,
      auraRing,
      portraitRing,
      portrait,
      labelBg,
      labelText,
      statusBadge,
      baseX: 0,
      baseY: 0,
    };
  }

  public layoutScene(w: number, h: number): void {
    if (!this.bgImage || !this.tableContainer) return;

    // Cover background cleanly without distortion
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bgImage.setPosition(w / 2, h / 2).setScale(bgScale);

    const isPortrait = w < 780 && h > w;
    const panelOpen =
      this.gameState.screen === 'playing' && this.gameState.activeChair !== null;

    if (isPortrait) {
      this.tableCenterX = w * 0.5;
      this.tableCenterY = panelOpen ? h * 0.28 : h * 0.45;
      this.tableDisplaySize = Math.min(w * 0.54, h * (panelOpen ? 0.25 : 0.34));
    } else if (panelOpen) {
      // Shift table gracefully into the left open arena beside the docked drawer
      const panelWidth = Math.min(440, w * 0.46);
      const availW = Math.max(280, w - panelWidth - 24);
      this.tableCenterX = availW * 0.52;
      this.tableCenterY = h * 0.51;
      this.tableDisplaySize = Math.min(availW * 0.56, h * 0.5);
    } else {
      this.tableCenterX = w * 0.5;
      this.tableCenterY = h * 0.46;
      this.tableDisplaySize = Math.min(w * 0.37, h * 0.5);
    }

    this.tableDisplaySize = Math.max(145, Math.min(350, this.tableDisplaySize));
    const tableScale = this.tableDisplaySize / 512;

    this.tableContainer.setPosition(this.tableCenterX, this.tableCenterY);
    this.tableSprite.setScale(tableScale);

    // Place center badge cleanly at the open top rim between Farmer and Steward chairs
    const badgeY = this.tableCenterY - this.tableDisplaySize * 0.56;
    const badgeScale = Math.max(0.76, Math.min(1, this.tableDisplaySize / 280));
    this.tableBadge.setPosition(this.tableCenterX, badgeY).setScale(badgeScale);

    // Position the 3 chairs radially around the table
    const orbitR = this.tableDisplaySize * 0.72;
    const chairScale = (this.tableDisplaySize * 0.29) / 256;
    const portraitScale = (this.tableDisplaySize * 0.21) / 512;

    for (const id of STAKEHOLDER_ORDER) {
      const node = this.chairs[id];
      if (!node) continue;
      const cfg = STAKEHOLDERS[id];
      const cx = this.tableCenterX + Math.cos(cfg.tableAngleRad) * orbitR;
      const cy = this.tableCenterY + Math.sin(cfg.tableAngleRad) * orbitR;
      node.baseX = cx;
      node.baseY = cy;
      node.container.setPosition(cx, cy);
      node.chairSprite.setScale(chairScale);

      // Position minimalist portrait slightly outward from chair seat
      const pOff = this.tableDisplaySize * 0.02;
      node.portrait.setPosition(0, -pOff).setScale(portraitScale);

      const labelY = this.tableDisplaySize * 0.175;
      node.labelText.setPosition(0, labelY);
      node.labelBg.clear();
      const padW = Math.max(66, node.labelText.width + 18);
      node.labelBg.fillStyle(0x161124, 0.9);
      node.labelBg.lineStyle(1.2, cfg.colorHex, 0.85);
      node.labelBg.fillRoundedRect(-padW / 2, labelY - 11, padW, 22, 11);
      node.labelBg.strokeRoundedRect(-padW / 2, labelY - 11, padW, 22, 11);

      node.statusBadge.setPosition(0, -this.tableDisplaySize * 0.17);
    }
  }

  private refreshVisualState(): void {
    const unlockedTable = this.gameState.isChairUnlocked('table');
    if (this.gameState.treatySigned) {
      this.tableBadgeText.setText('Compact Signed ★');
    } else if (unlockedTable) {
      this.tableBadgeText.setText('Open Treaty Table');
    } else {
      const done = this.gameState.completedChairs.size;
      this.tableBadgeText.setText(`Valley Map (${done}/3 Chairs)`);
    }

    const recommended = this.gameState.getNextRecommendedChair();
    for (const id of STAKEHOLDER_ORDER) {
      const node = this.chairs[id];
      if (!node) continue;
      const done = this.gameState.completedChairs.has(id);
      const unlocked = this.gameState.isChairUnlocked(id);
      const isActive = this.gameState.activeChair === id;

      node.container.setAlpha(unlocked ? 1 : 0.52);
      if (done) {
        node.statusBadge.setText('✓ Heard');
        node.statusBadge.setColor('#8be6ae');
      } else if (isActive) {
        node.statusBadge.setText('● Seated');
        node.statusBadge.setColor('#ffe09e');
      } else if (recommended === id) {
        node.statusBadge.setText('Tap Chair');
        node.statusBadge.setColor('#f4b958');
      } else {
        node.statusBadge.setText('Locked');
        node.statusBadge.setColor('#a79bb0');
      }
    }
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    if (!this.gameState.isPaused()) {
      this.elapsed += dt;
    }

    const w = this.scale.width;
    const h = this.scale.height;
    const metrics = this.gameState.computeMetrics();

    // 1. Twinkling golden-nebula stardust
    this.starGraphics.clear();
    for (const s of this.starMotes) {
      const tw = 0.45 + 0.55 * Math.sin(this.elapsed * s.speed + s.phase);
      this.starGraphics.fillStyle(0xffe09e, s.alpha * tw);
      this.starGraphics.fillCircle(s.x * w, s.y * h, s.r);
    }

    // 2. Rotating golden astrolabe rings around the table
    this.orbitGraphics.clear();
    const outerR = this.tableDisplaySize * 0.72;
    this.orbitGraphics.lineStyle(1.2, 0xf4b958, 0.22);
    this.orbitGraphics.strokeCircle(this.tableCenterX, this.tableCenterY, outerR);
    this.orbitGraphics.lineStyle(1, 0xf4b958, 0.14);
    this.orbitGraphics.strokeCircle(
      this.tableCenterX,
      this.tableCenterY,
      this.tableDisplaySize * 0.92
    );

    // Subtle orbiting golden beacon dot
    const beaconAngle = this.elapsed * 0.25;
    this.orbitGraphics.fillStyle(0xffe09e, 0.65);
    this.orbitGraphics.fillCircle(
      this.tableCenterX + Math.cos(beaconAngle) * outerR,
      this.tableCenterY + Math.sin(beaconAngle) * outerR,
      3.2
    );

    // 3. Glowing empathy threads connecting visited chairs to the center table & each other
    this.threadGraphics.clear();
    for (const id of STAKEHOLDER_ORDER) {
      const node = this.chairs[id];
      if (!node) continue;
      const done = this.gameState.completedChairs.has(id);
      const isActive = this.gameState.activeChair === id;
      const cfg = STAKEHOLDERS[id];
      if (done || isActive) {
        const pulse = 0.45 + 0.25 * Math.sin(this.elapsed * 3.0);
        this.threadGraphics.lineStyle(isActive ? 3.2 : 2.2, cfg.colorHex, pulse);
        this.threadGraphics.lineBetween(
          this.tableCenterX,
          this.tableCenterY,
          node.baseX,
          node.baseY
        );
      }
    }

    // If all 3 chairs are heard, draw the golden unity triangle!
    if (this.gameState.completedChairs.size === 3) {
      const f = this.chairs.farmer;
      const s = this.chairs.steward;
      const n = this.chairs.neighbor;
      if (f && s && n) {
        const triAlpha = this.gameState.treatySigned
          ? 0.75
          : 0.25 + 0.18 * Math.sin(this.elapsed * 2.4);
        this.threadGraphics.lineStyle(2, 0xf4b958, triAlpha);
        this.threadGraphics.strokeTriangle(
          f.baseX,
          f.baseY,
          s.baseX,
          s.baseY,
          n.baseX,
          n.baseY
        );
      }
    }

    // 4. Table golden glow & animated water flow inside miniature valley diorama
    this.tableGlow.clear();
    const tableR = this.tableDisplaySize * 0.51;
    const glowAlpha =
      0.16 + metrics.harmonyRatio * 0.22 + 0.06 * Math.sin(this.elapsed * 2.2);
    this.tableGlow.fillStyle(0xf4b958, glowAlpha);
    this.tableGlow.fillCircle(0, 0, tableR + 12);

    // Animated river droplets flowing through the central valley diorama
    this.waterGraphics.clear();
    const dioramaR = this.tableDisplaySize * 0.24;
    const activeCount = Math.max(8, Math.round(this.waterDrops.length * (0.35 + metrics.harmonyRatio * 0.65)));
    const waterColor = metrics.harmonyRatio >= 0.75 ? 0x6ce0ff : 0x5aa8d6;

    for (let i = 0; i < activeCount; i++) {
      const drop = this.waterDrops[i];
      drop.t = (drop.t + dt * drop.speed) % 1;
      // S-curve matching the winding river on treaty_table.png
      const y = (drop.t - 0.5) * dioramaR * 1.75;
      const x = Math.sin(drop.t * Math.PI * 2.1 - 0.5) * dioramaR * 0.34 + drop.offset * 0.35;
      const fade = Math.sin(drop.t * Math.PI);
      this.waterGraphics.fillStyle(waterColor, fade * 0.8);
      this.waterGraphics.fillCircle(x, y, drop.size * (this.tableDisplaySize / 320));
    }

    // 5. Animate chair aura rings & gentle hover float
    const recommended = this.gameState.getNextRecommendedChair();
    for (const id of STAKEHOLDER_ORDER) {
      const node = this.chairs[id];
      if (!node) continue;
      const cfg = STAKEHOLDERS[id];
      const isActive = this.gameState.activeChair === id;
      const isRec = recommended === id && this.gameState.screen === 'playing';
      const done = this.gameState.completedChairs.has(id);

      const bob = Math.sin(this.elapsed * 2.0 + cfg.tableAngleRad) * 2.5;
      node.container.setPosition(node.baseX, node.baseY + bob);

      const ringR = this.tableDisplaySize * 0.16;
      node.auraRing.clear();
      if (isActive || isRec) {
        const pulse = 1 + 0.1 * Math.sin(this.elapsed * 4.2);
        node.auraRing.lineStyle(isActive ? 3.2 : 2.4, isActive ? 0xffe09e : cfg.colorHex, 0.85);
        node.auraRing.strokeCircle(0, 0, ringR * pulse);
      } else if (done) {
        node.auraRing.lineStyle(2, 0x65c68a, 0.65);
        node.auraRing.strokeCircle(0, 0, ringR);
      }

      // Soft medallion frame behind portrait
      node.portraitRing.clear();
      const pr = this.tableDisplaySize * 0.105;
      node.portraitRing.fillStyle(0x1a132a, 0.88);
      node.portraitRing.fillCircle(0, -this.tableDisplaySize * 0.02, pr);
      node.portraitRing.lineStyle(2, cfg.colorHex, 0.92);
      node.portraitRing.strokeCircle(0, -this.tableDisplaySize * 0.02, pr);
    }
  }
}
