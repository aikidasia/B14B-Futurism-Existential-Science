import Phaser from 'phaser';
import { CHEMISTRIES, CHEMISTRY_BY_ID, MISSIONS } from '../data/chemistries';
import type {
  ActivePodInfo,
  ChemistryId,
  GamePhase,
  MissionDef,
} from '../types';

export interface SceneCallbacks {
  onGateSelected: (gateIndex: number) => void;
  onLockedBinClicked: (chemId: ChemistryId) => void;
  onLeadingPodChanged: (pod: ActivePodInfo | null) => void;
  onPodSorted: (
    mission: MissionDef,
    chosenChem: ChemistryId,
    correct: boolean,
    overflowed: boolean,
  ) => void;
  onPodDivertStart: () => void;
  onSceneReady: () => void;
}

interface PodEntity {
  uid: number;
  mission: MissionDef;
  container: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Image;
  ring: Phaser.GameObjects.Graphics;
  tagBg: Phaser.GameObjects.Graphics;
  tagText: Phaser.GameObjects.Text;
  state: 'belt' | 'diverting' | 'overflow';
  targetBinIndex: number;
  x: number;
  y: number;
  speedBoost: number;
  isDemo: boolean;
}

interface BinVisual {
  index: number;
  chemId: ChemistryId;
  container: Phaser.GameObjects.Container;
  plate: Phaser.GameObjects.Graphics;
  sprite: Phaser.GameObjects.Image;
  keyBadgeBg: Phaser.GameObjects.Graphics;
  keyBadgeText: Phaser.GameObjects.Text;
  nameText: Phaser.GameObjects.Text;
  durText: Phaser.GameObjects.Text;
  traitText: Phaser.GameObjects.Text;
  lockOverlay: Phaser.GameObjects.Graphics;
  lockText: Phaser.GameObjects.Text;
  hitZone: Phaser.GameObjects.Zone;
  chuteGraphics: Phaser.GameObjects.Graphics;
  gateArm: Phaser.GameObjects.Graphics;
  gatePivot: Phaser.GameObjects.Arc;
  currentAngle: number;
  targetAngle: number;
  x: number;
  y: number;
  w: number;
  h: number;
}

export class GridSorterScene extends Phaser.Scene {
  private callbacks!: SceneCallbacks;
  private floorTile!: Phaser.GameObjects.TileSprite;
  private beltGraphics!: Phaser.GameObjects.Graphics;
  private beltTreadsGraphics!: Phaser.GameObjects.Graphics;
  private blackoutOverlay!: Phaser.GameObjects.Rectangle;
  private binVisuals: BinVisual[] = [];
  private pods: PodEntity[] = [];

  private nextPodUid = 1;
  private conveyorOffset = 0;
  private spawnTimer = 0;
  private demoSpawnTimer = 0;
  private activeGateIndex = 0;
  private unlockedSet = new Set<ChemistryId>(['lithium', 'sodium']);
  private blueprintPoints = 0;
  private currentPhase: GamePhase = 'title';
  private shiftLevel = 1;
  private paused = false;
  private tutorialFreezeBelt = false;
  private blackoutPulseTime = 0;

  // Layout geometry
  private viewW = 1280;
  private viewH = 720;
  private beltY = 300;
  private beltH = 68;
  private beltLeft = 24;
  private beltRight = 1256;
  private binY = 540;
  private binW = 200;
  private binH = 190;
  private lastLeadingUid = -1;

  constructor() {
    super({ key: 'GridSorterScene' });
  }

  setCallbacks(callbacks: SceneCallbacks): void {
    this.callbacks = callbacks;
  }

  preload(): void {
    this.load.image('grid_floor', 'assets/backgrounds/grid_floor.png');
    this.load.image('mission_pod', 'assets/sprites/mission_pod.png');
    for (const chem of CHEMISTRIES) {
      this.load.image(chem.spriteKey, chem.spritePath);
    }
  }

  create(): void {
    // Reset per-run state cleanly
    this.pods = [];
    this.binVisuals = [];
    this.conveyorOffset = 0;
    this.spawnTimer = 0.6;
    this.demoSpawnTimer = 0.2;
    this.activeGateIndex = 0;
    this.unlockedSet = new Set<ChemistryId>(['lithium', 'sodium']);
    this.blueprintPoints = 0;
    this.shiftLevel = 1;
    this.lastLeadingUid = -1;
    this.blackoutPulseTime = 0;

    this.viewW = this.scale.width;
    this.viewH = this.scale.height;

    this.floorTile = this.add.tileSprite(0, 0, this.viewW, this.viewH, 'grid_floor');
    this.floorTile.setOrigin(0, 0);
    this.floorTile.setTint(0xc8dcf0);

    this.beltGraphics = this.add.graphics();
    this.beltTreadsGraphics = this.add.graphics();

    // Create 5 chemistry bin stations & gates
    for (let i = 0; i < CHEMISTRIES.length; i++) {
      const chem = CHEMISTRIES[i];
      const chuteGraphics = this.add.graphics();

      const container = this.add.container(0, 0);
      const plate = this.add.graphics();
      const sprite = this.add.image(0, 0, chem.spriteKey);
      sprite.setOrigin(0.5, 0.5);

      const keyBadgeBg = this.add.graphics();
      const keyBadgeText = this.add.text(0, 0, String(chem.keyNumber), {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#0b1220',
      }).setOrigin(0.5, 0.5);

      const nameText = this.add.text(0, 0, chem.name, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#edf5ff',
        align: 'center',
      }).setOrigin(0.5, 0.5);

      const durText = this.add.text(0, 0, chem.durationLabel, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: chem.accentHex,
        align: 'center',
      }).setOrigin(0.5, 0.5);

      const traitText = this.add.text(0, 0, chem.traitPill, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#9bb3cf',
        align: 'center',
      }).setOrigin(0.5, 0.5);

      const lockOverlay = this.add.graphics();
      const lockText = this.add.text(0, 0, '', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#fde68a',
        align: 'center',
      }).setOrigin(0.5, 0.5);

      container.add([
        plate,
        sprite,
        keyBadgeBg,
        keyBadgeText,
        nameText,
        durText,
        traitText,
        lockOverlay,
        lockText,
      ]);

      const gateArm = this.add.graphics();
      gateArm.setDepth(22);
      const gatePivot = this.add.circle(0, 0, 8, 0x38bdf8, 1);
      gatePivot.setStrokeStyle(2, 0x0b1220);
      gatePivot.setDepth(23);

      const hitZone = this.add.zone(0, 0, 120, 180).setOrigin(0.5, 0.5);
      hitZone.setInteractive({ useHandCursor: true });
      hitZone.setDepth(25);
      hitZone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        if (this.currentPhase !== 'conveyor' && this.currentPhase !== 'tutorial') return;
        const target = pointer.event?.target as HTMLElement | null;
        if (target && target.tagName !== 'CANVAS') return;
        if (this.unlockedSet.has(chem.id)) {
          this.callbacks?.onGateSelected(i);
        } else {
          this.callbacks?.onLockedBinClicked(chem.id);
        }
      });

      this.binVisuals.push({
        index: i,
        chemId: chem.id,
        container,
        plate,
        sprite,
        keyBadgeBg,
        keyBadgeText,
        nameText,
        durText,
        traitText,
        lockOverlay,
        lockText,
        hitZone,
        chuteGraphics,
        gateArm,
        gatePivot,
        currentAngle: 0,
        targetAngle: i === this.activeGateIndex ? 1 : 0,
        x: 0,
        y: 0,
        w: 160,
        h: 160,
      });
    }

    this.blackoutOverlay = this.add
      .rectangle(0, 0, this.viewW, this.viewH, 0xef4444, 0)
      .setOrigin(0, 0)
      .setDepth(18);

    this.layout(this.viewW, this.viewH);

    // Spawn 2 decorative pods on the live title world
    this.spawnDemoPod(0.28);
    this.spawnDemoPod(0.68);

    const onResize = (gameSize: Phaser.Structs.Size) => {
      this.layout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', onResize);
    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
    });

    this.callbacks?.onSceneReady();
  }

  public syncExternalState(opts: {
    phase: GamePhase;
    activeGateIndex: number;
    unlocked: ChemistryId[];
    blueprintPoints: number;
    shiftLevel: number;
    tutorialFreezeBelt: boolean;
  }): void {
    const prevPhase = this.currentPhase;
    this.currentPhase = opts.phase;
    this.activeGateIndex = opts.activeGateIndex;
    this.unlockedSet = new Set(opts.unlocked);
    this.blueprintPoints = opts.blueprintPoints;
    this.shiftLevel = opts.shiftLevel;
    this.tutorialFreezeBelt = opts.tutorialFreezeBelt;

    if (prevPhase === 'title' && opts.phase !== 'title') {
      this.clearAllPods();
    }

    for (const bv of this.binVisuals) {
      bv.targetAngle =
        bv.index === this.activeGateIndex && this.unlockedSet.has(bv.chemId) ? 1 : 0;
    }

    this.redrawBins();
    this.redrawBeltStatic();
  }

  public clearAllPods(): void {
    for (const p of this.pods) {
      p.container.destroy();
    }
    this.pods = [];
    this.lastLeadingUid = -1;
    this.callbacks?.onLeadingPodChanged(null);
  }

  public spawnSpecificMission(mission: MissionDef, startProgress = 0.05): void {
    this.createPodEntity(mission, startProgress, false);
  }

  public boostLeadingPod(): void {
    const lead = this.getLeadingBeltPod();
    if (lead && !lead.isDemo) {
      lead.speedBoost = 2.6;
    }
  }

  public setPaused(p: boolean): void {
    this.paused = p;
  }

  public pulseBinSuccess(chemId: ChemistryId): void {
    const bv = this.binVisuals.find((b) => b.chemId === chemId);
    if (!bv) return;
    this.tweens.add({
      targets: bv.sprite,
      scaleX: bv.sprite.scaleX * 1.18,
      scaleY: bv.sprite.scaleY * 1.18,
      duration: 130,
      yoyo: true,
      ease: 'Back.easeOut',
    });
    this.spawnBurst(bv.x, bv.y - bv.h * 0.12, CHEMISTRY_BY_ID[chemId].accentNum, 12);
  }

  public pulseBinError(chemId: ChemistryId): void {
    const bv = this.binVisuals.find((b) => b.chemId === chemId);
    if (!bv) return;
    this.cameras.main.shake(150, 0.004);
    this.spawnBurst(bv.x, bv.y - bv.h * 0.12, 0xef4444, 10);
  }

  public showFloatingLabel(x: number, y: number, text: string, colorHex: string): void {
    const label = this.add
      .text(x, y, text, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '15px',
        fontStyle: 'bold',
        color: colorHex,
        stroke: '#060c18',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(35);

    this.tweens.add({
      targets: label,
      y: y - 42,
      alpha: 0,
      duration: 950,
      ease: 'Cubic.easeOut',
      onComplete: () => label.destroy(),
    });
  }

  private spawnBurst(x: number, y: number, color: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const dist = 24 + Math.random() * 34;
      const dot = this.add.circle(x, y, 3.5, color, 1).setDepth(32);
      this.tweens.add({
        targets: dot,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist,
        alpha: 0,
        scale: 0.2,
        duration: 420 + Math.random() * 180,
        ease: 'Cubic.easeOut',
        onComplete: () => dot.destroy(),
      });
    }
  }

  private layout(w: number, h: number): void {
    this.viewW = Math.max(320, w);
    this.viewH = Math.max(320, h);

    if (this.floorTile) {
      this.floorTile.setSize(this.viewW, this.viewH);
    }
    if (this.blackoutOverlay) {
      this.blackoutOverlay.setSize(this.viewW, this.viewH);
    }

    const isPortrait = this.viewH > this.viewW * 1.05;
    const isShort = this.viewH < 460;

    const topReserve = isShort ? 104 : isPortrait ? 295 : 168;
    const bottomMargin = isShort ? 8 : 16;
    const usableH = Math.max(200, this.viewH - topReserve - bottomMargin);

    this.beltH = isShort ? 46 : isPortrait ? 56 : 66;
    this.beltY = topReserve + Math.round(usableH * (isPortrait ? 0.16 : 0.25));
    this.beltLeft = Math.max(12, Math.round(this.viewW * 0.025));
    this.beltRight = this.viewW - this.beltLeft;

    const gap = isPortrait ? 6 : 12;
    const sidePad = isPortrait ? 8 : Math.max(18, Math.round(this.viewW * 0.03));
    const totalBinsW = this.viewW - sidePad * 2;
    this.binW = Math.floor((totalBinsW - gap * 4) / 5);
    this.binH = Math.min(
      isShort ? 132 : isPortrait ? 210 : 210,
      Math.max(108, Math.floor(this.viewH - (this.beltY + this.beltH * 0.5 + 34) - bottomMargin)),
    );
    this.binY = this.viewH - bottomMargin - Math.floor(this.binH / 2);

    for (let i = 0; i < this.binVisuals.length; i++) {
      const bv = this.binVisuals[i];
      bv.w = this.binW;
      bv.h = this.binH;
      bv.x = sidePad + i * (this.binW + gap) + Math.floor(this.binW / 2);
      bv.y = this.binY;

      bv.container.setPosition(bv.x, bv.y);
      bv.container.setDepth(10);

      // Hit zone covers both the gate on the belt AND the bin below for effortless tapping!
      const hitTop = this.beltY - this.beltH * 0.55;
      const hitBottom = bv.y + bv.h * 0.5;
      bv.hitZone.setPosition(bv.x, (hitTop + hitBottom) / 2);
      bv.hitZone.setSize(Math.max(48, bv.w + 4), Math.max(64, hitBottom - hitTop));

      bv.gatePivot.setPosition(bv.x, this.beltY - this.beltH * 0.42);
    }

    // Reposition existing belt pods smoothly
    for (const p of this.pods) {
      if (p.state === 'belt') {
        p.y = this.beltY;
        p.container.setPosition(p.x, p.y);
      }
    }

    this.redrawBeltStatic();
    this.redrawBins();
    this.redrawGateArms();
  }

  private redrawBeltStatic(): void {
    if (!this.beltGraphics) return;
    this.beltGraphics.clear();

    const left = this.beltLeft;
    const right = this.beltRight;
    const width = right - left;
    const top = this.beltY - this.beltH / 2;

    // Outer frame shadow
    this.beltGraphics.fillStyle(0x050a14, 0.85);
    this.beltGraphics.fillRoundedRect(left - 4, top - 6, width + 8, this.beltH + 12, 12);

    // Belt bed
    this.beltGraphics.fillStyle(0x132036, 1);
    this.beltGraphics.fillRoundedRect(left, top, width, this.beltH, 8);

    // Rails
    this.beltGraphics.lineStyle(3, 0x38bdf8, 0.55);
    this.beltGraphics.strokeRoundedRect(left, top, width, this.beltH, 8);

    // Left intake emitter glow
    this.beltGraphics.fillStyle(0x38bdf8, 0.35);
    this.beltGraphics.fillRect(left, top + 6, 8, this.beltH - 12);

    // Right overflow hazard indicator
    this.beltGraphics.fillStyle(0xef4444, 0.42);
    this.beltGraphics.fillRect(right - 8, top + 6, 8, this.beltH - 12);
  }

  private redrawBeltTreads(): void {
    if (!this.beltTreadsGraphics) return;
    this.beltTreadsGraphics.clear();

    const spacing = 34;
    const left = this.beltLeft + 10;
    const right = this.beltRight - 10;
    const top = this.beltY - this.beltH / 2 + 8;
    const bot = this.beltY + this.beltH / 2 - 8;
    const mid = this.beltY;

    this.beltTreadsGraphics.lineStyle(2, 0x38bdf8, 0.2);
    const startX = left + (this.conveyorOffset % spacing);
    for (let x = startX; x < right - 8; x += spacing) {
      this.beltTreadsGraphics.beginPath();
      this.beltTreadsGraphics.moveTo(x - 6, top);
      this.beltTreadsGraphics.lineTo(x + 4, mid);
      this.beltTreadsGraphics.lineTo(x - 6, bot);
      this.beltTreadsGraphics.strokePath();
    }
  }

  private redrawBins(): void {
    const isNarrow = this.binW < 110;
    const isShort = this.binH < 140;

    for (const bv of this.binVisuals) {
      const chem = CHEMISTRY_BY_ID[bv.chemId];
      const unlocked = this.unlockedSet.has(bv.chemId);
      const isSelected = bv.index === this.activeGateIndex && unlocked;
      const canAfford = !unlocked && this.blueprintPoints >= chem.unlockCostBp;

      // Chute connecting belt to bin
      bv.chuteGraphics.clear();
      const chuteTop = this.beltY + this.beltH / 2;
      const chuteBot = bv.y - bv.h / 2 + 4;
      const chuteW = Math.min(46, bv.w * 0.42);
      if (chuteBot > chuteTop) {
        bv.chuteGraphics.fillStyle(isSelected ? chem.accentNum : 0x16243b, isSelected ? 0.25 : 0.72);
        bv.chuteGraphics.fillRect(bv.x - chuteW / 2, chuteTop, chuteW, chuteBot - chuteTop);
        bv.chuteGraphics.lineStyle(
          isSelected ? 2.5 : 1.5,
          isSelected ? chem.accentNum : 0x334c6e,
          isSelected ? 0.95 : 0.55,
        );
        bv.chuteGraphics.strokeRect(bv.x - chuteW / 2, chuteTop, chuteW, chuteBot - chuteTop);
      }

      // Bin base plate
      bv.plate.clear();
      const halfW = bv.w / 2;
      const halfH = bv.h / 2;

      bv.plate.fillStyle(unlocked ? 0x0f1c31 : 0x0a111f, unlocked ? 0.95 : 0.85);
      bv.plate.fillRoundedRect(-halfW, -halfH, bv.w, bv.h, 12);

      const borderColor = isSelected
        ? chem.accentNum
        : canAfford
          ? 0xf59e0b
          : unlocked
            ? 0x2c4566
            : 0x1e2c42;
      const borderWidth = isSelected ? 3 : canAfford ? 2.5 : 1.5;
      bv.plate.lineStyle(borderWidth, borderColor, isSelected ? 1 : 0.85);
      bv.plate.strokeRoundedRect(-halfW, -halfH, bv.w, bv.h, 12);

      // Top accent bar
      if (unlocked) {
        bv.plate.fillStyle(chem.accentNum, isSelected ? 0.95 : 0.45);
        bv.plate.fillRoundedRect(-halfW + 8, -halfH + 4, bv.w - 16, 4, 2);
      }

      // Sprite sizing (uniform scale from 256px power-of-two source)
      const targetSpritePx = Math.min(bv.w * 0.62, bv.h * (isShort ? 0.44 : 0.48), 98);
      const scale = Math.max(0.18, targetSpritePx / 256);
      bv.sprite.setScale(scale);
      bv.sprite.setPosition(0, -bv.h * (isShort ? 0.14 : 0.13));
      bv.sprite.setAlpha(unlocked ? 1 : 0.28);

      // Key badge in top-left corner
      const badgeR = isNarrow ? 10 : 12;
      const bx = -halfW + badgeR + 6;
      const by = -halfH + badgeR + 8;
      bv.keyBadgeBg.clear();
      bv.keyBadgeBg.fillStyle(isSelected ? chem.accentNum : unlocked ? 0x334e70 : 0x1e293b, 1);
      bv.keyBadgeBg.fillCircle(bx, by, badgeR);
      bv.keyBadgeText.setPosition(bx, by);
      bv.keyBadgeText.setColor(isSelected ? '#07111f' : '#edf5ff');
      bv.keyBadgeText.setFontSize(isNarrow ? '11px' : '12px');

      // Labels below sprite
      const nameY = bv.h * (isShort ? 0.19 : 0.18);
      const durY = bv.h * (isShort ? 0.36 : 0.31);
      const traitY = bv.h * 0.42;

      bv.nameText.setText(isNarrow ? chem.shortName : chem.name);
      bv.nameText.setFontSize(isNarrow ? '12px' : isShort ? '13px' : '15px');
      bv.nameText.setPosition(0, nameY);
      bv.nameText.setAlpha(unlocked ? 1 : 0.55);

      bv.durText.setText(chem.durationLabel);
      bv.durText.setFontSize(isNarrow ? '10.5px' : '12px');
      bv.durText.setPosition(0, durY);
      bv.durText.setAlpha(unlocked ? 1 : 0.45);

      bv.traitText.setVisible(!isShort && unlocked);
      bv.traitText.setText(chem.traitPill);
      bv.traitText.setFontSize(isNarrow ? '10px' : '11px');
      bv.traitText.setPosition(0, traitY);

      // Lock overlay
      bv.lockOverlay.clear();
      if (!unlocked) {
        bv.lockOverlay.fillStyle(canAfford ? 0xf59e0b : 0x0b1220, canAfford ? 0.22 : 0.45);
        bv.lockOverlay.fillRoundedRect(-halfW + 4, -halfH + 4, bv.w - 8, bv.h - 8, 10);
        bv.lockText.setVisible(true);
        bv.lockText.setPosition(0, -bv.h * 0.12);
        bv.lockText.setFontSize(isNarrow ? '10px' : '12px');
        bv.lockText.setColor(canAfford ? '#fde68a' : '#9bb3cf');
        bv.lockText.setText(
          canAfford
            ? `UNLOCK\n${chem.unlockCostBp} BP`
            : `LOCKED\n${chem.unlockCostBp} BP`,
        );
      } else {
        bv.lockText.setVisible(false);
      }
    }
  }

  private redrawGateArms(): void {
    for (const bv of this.binVisuals) {
      const chem = CHEMISTRY_BY_ID[bv.chemId];
      const unlocked = this.unlockedSet.has(bv.chemId);
      const isSelected = bv.index === this.activeGateIndex && unlocked;

      bv.gateArm.clear();
      const px = bv.x;
      const py = this.beltY - this.beltH * 0.42;
      bv.gatePivot.setPosition(px, py);
      bv.gatePivot.setFillStyle(isSelected ? chem.accentNum : unlocked ? 0x475569 : 0x1e293b);

      // Angle interpolates between 0 (retracted horizontal) and 1 (angled across belt to divert)
      const armLen = this.beltH * 0.92;
      const rad = Phaser.Math.Linear(0.05, Math.PI * 0.68, bv.currentAngle);
      const ex = px + Math.cos(rad) * armLen;
      const ey = py + Math.sin(rad) * armLen;

      bv.gateArm.lineStyle(
        isSelected ? 7 : 4,
        isSelected ? chem.accentNum : 0x475569,
        isSelected ? 0.95 : 0.5,
      );
      bv.gateArm.beginPath();
      bv.gateArm.moveTo(px, py);
      bv.gateArm.lineTo(ex, ey);
      bv.gateArm.strokePath();

      // Inner core highlight on active arm
      if (isSelected) {
        bv.gateArm.lineStyle(2.5, 0xffffff, 0.85);
        bv.gateArm.beginPath();
        bv.gateArm.moveTo(px, py);
        bv.gateArm.lineTo(ex, ey);
        bv.gateArm.strokePath();
      }
    }
  }

  private spawnDemoPod(progress: number): void {
    const sampleMissions = MISSIONS.slice(0, 6);
    const mission = sampleMissions[Math.floor(Math.random() * sampleMissions.length)];
    this.createPodEntity(mission, progress, true);
  }

  private createPodEntity(mission: MissionDef, startProgress: number, isDemo: boolean): void {
    const x = Phaser.Math.Linear(this.beltLeft + 26, this.beltRight - 40, startProgress);
    const y = this.beltY;

    const container = this.add.container(x, y);
    container.setDepth(20);

    const sprite = this.add.image(0, 0, 'mission_pod');
    const podSize = Math.min(this.beltH * 0.84, 54);
    sprite.setScale(podSize / 256);

    const ring = this.add.graphics();
    const tagBg = this.add.graphics();
    const tagText = this.add
      .text(0, -podSize * 0.68, mission.shortTag, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#edf5ff',
      })
      .setOrigin(0.5, 0.5);

    const padX = 8;
    const tw = tagText.width + padX * 2;
    const th = 20;
    tagBg.fillStyle(0x0b1528, 0.92);
    tagBg.fillRoundedRect(-tw / 2, -podSize * 0.68 - th / 2, tw, th, 6);
    tagBg.lineStyle(1.5, 0x38bdf8, 0.7);
    tagBg.strokeRoundedRect(-tw / 2, -podSize * 0.68 - th / 2, tw, th, 6);

    container.add([ring, sprite, tagBg, tagText]);

    this.pods.push({
      uid: this.nextPodUid++,
      mission,
      container,
      sprite,
      ring,
      tagBg,
      tagText,
      state: 'belt',
      targetBinIndex: -1,
      x,
      y,
      speedBoost: 1,
      isDemo,
    });
  }

  private pickNextMission(): MissionDef {
    const pool = MISSIONS.filter((m) => this.unlockedSet.has(m.targetChemistry));
    const usable = pool.length > 0 ? pool : MISSIONS.slice(0, 4);
    // Avoid immediate duplicate if possible
    const lastPod = this.pods[this.pods.length - 1];
    const filtered = lastPod ? usable.filter((m) => m.id !== lastPod.mission.id) : usable;
    const src = filtered.length > 0 ? filtered : usable;
    return src[Math.floor(Math.random() * src.length)];
  }

  private getLeadingBeltPod(): PodEntity | null {
    let best: PodEntity | null = null;
    for (const p of this.pods) {
      if (p.state === 'belt' && !p.isDemo) {
        if (!best || p.x > best.x) {
          best = p;
        }
      }
    }
    return best;
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.1);
    this.stepSim(dt);
  }

  public stepSim(dt: number): void {
    if (this.paused) return;

    // Smoothly animate gate arms even during overlays
    let armMoved = false;
    for (const bv of this.binVisuals) {
      const diff = bv.targetAngle - bv.currentAngle;
      if (Math.abs(diff) > 0.004) {
        bv.currentAngle += diff * Math.min(1, dt * 14);
        armMoved = true;
      } else if (bv.currentAngle !== bv.targetAngle) {
        bv.currentAngle = bv.targetAngle;
        armMoved = true;
      }
    }
    if (armMoved) {
      this.redrawGateArms();
    }

    // Blackout atmosphere pulse
    if (this.currentPhase === 'blackout') {
      this.blackoutPulseTime += dt;
      const alpha = 0.09 + Math.sin(this.blackoutPulseTime * 4.5) * 0.05;
      this.blackoutOverlay.setAlpha(alpha);
      return;
    } else if (this.blackoutOverlay.alpha > 0) {
      this.blackoutOverlay.setAlpha(0);
    }

    // Decorative title screen conveyor animation
    if (this.currentPhase === 'title') {
      this.conveyorOffset += dt * 48;
      this.redrawBeltTreads();
      this.demoSpawnTimer -= dt;
      if (this.demoSpawnTimer <= 0 && this.pods.length < 3) {
        this.spawnDemoPod(0.02);
        this.demoSpawnTimer = 3.2;
      }
      for (let i = this.pods.length - 1; i >= 0; i--) {
        const p = this.pods[i];
        p.x += dt * 78;
        p.container.setPosition(p.x, this.beltY);
        if (p.x > this.beltRight - 10) {
          p.container.destroy();
          this.pods.splice(i, 1);
        }
      }
      return;
    }

    // Pause belt motion during non-active modal phases or frozen tutorial steps
    const beltActive =
      this.currentPhase === 'conveyor' ||
      (this.currentPhase === 'tutorial' && !this.tutorialFreezeBelt);

    if (!beltActive) {
      this.updateLeadingPodCallback();
      return;
    }

    // Scroll belt
    const baseSpeedPx = Math.min(138, 72 + (this.shiftLevel - 1) * 11) * (this.viewW / 1100);
    const clampedSpeed = Math.max(52, Math.min(148, baseSpeedPx));
    this.conveyorOffset += dt * clampedSpeed;
    this.redrawBeltTreads();

    // Spawn new pods in conveyor mode
    if (this.currentPhase === 'conveyor') {
      const activeBeltPods = this.pods.filter((p) => p.state === 'belt' && !p.isDemo);
      const minSpacing = Math.max(150, (this.beltRight - this.beltLeft) * 0.28);
      const leftmostX = activeBeltPods.reduce((acc, p) => Math.min(acc, p.x), Infinity);

      this.spawnTimer -= dt;
      if (
        (activeBeltPods.length === 0 && this.spawnTimer <= 0.3) ||
        (this.spawnTimer <= 0 &&
          activeBeltPods.length < 3 &&
          leftmostX > this.beltLeft + minSpacing)
      ) {
        this.createPodEntity(this.pickNextMission(), 0.02, false);
        this.spawnTimer = Math.max(2.7, 4.8 - (this.shiftLevel - 1) * 0.32);
      }
    }

    const activeBin = this.binVisuals[this.activeGateIndex];
    const activeUnlocked = activeBin && this.unlockedSet.has(activeBin.chemId);

    // Update pods
    for (let i = this.pods.length - 1; i >= 0; i--) {
      const p = this.pods[i];

      if (p.state === 'belt') {
        const prevX = p.x;
        p.x += dt * clampedSpeed * p.speedBoost;
        p.y = this.beltY;
        p.container.setPosition(p.x, p.y);

        // Check if pod crossed the active open gate
        if (
          activeUnlocked &&
          activeBin &&
          prevX <= activeBin.x + 12 &&
          p.x >= activeBin.x - 10
        ) {
          p.state = 'diverting';
          p.targetBinIndex = activeBin.index;
          p.x = activeBin.x;
          this.callbacks?.onPodDivertStart();
          continue;
        }

        // Check if pod reached end of belt (overflow!)
        if (p.x >= this.beltRight - 16) {
          p.state = 'overflow';
          const targetChem = p.mission.targetChemistry;
          this.callbacks?.onPodSorted(p.mission, targetChem, false, true);
          this.showFloatingLabel(p.x - 24, p.y - 24, 'MISSED!', '#f87171');
          p.container.destroy();
          this.pods.splice(i, 1);
          continue;
        }
      } else if (p.state === 'diverting') {
        const bv = this.binVisuals[p.targetBinIndex];
        if (!bv) {
          p.container.destroy();
          this.pods.splice(i, 1);
          continue;
        }
        p.x = Phaser.Math.Linear(p.x, bv.x, Math.min(1, dt * 16));
        p.y += dt * 310;
        p.container.setPosition(p.x, p.y);

        if (p.y >= bv.y - bv.h * 0.14) {
          const correct = p.mission.targetChemistry === bv.chemId;
          if (correct) {
            this.pulseBinSuccess(bv.chemId);
            this.showFloatingLabel(bv.x, bv.y - bv.h * 0.35, '+25 BP ✓', '#4ade80');
          } else {
            this.pulseBinError(bv.chemId);
            this.showFloatingLabel(bv.x, bv.y - bv.h * 0.35, 'MISMATCH ✗', '#f87171');
          }
          this.callbacks?.onPodSorted(p.mission, bv.chemId, correct, false);
          p.container.destroy();
          this.pods.splice(i, 1);
        }
      }
    }

    // Highlight leading pod with cyan focus ring
    const lead = this.getLeadingBeltPod();
    for (const p of this.pods) {
      p.ring.clear();
      if (lead && p.uid === lead.uid) {
        const r = Math.min(this.beltH * 0.48, 32);
        p.ring.lineStyle(2.5, 0x38bdf8, 0.92);
        p.ring.strokeCircle(0, 0, r);
      }
    }

    this.updateLeadingPodCallback();
  }

  private updateLeadingPodCallback(): void {
    const lead = this.getLeadingBeltPod();
    const uid = lead ? lead.uid : -1;
    if (uid !== this.lastLeadingUid) {
      this.lastLeadingUid = uid;
      if (lead) {
        const progress = Phaser.Math.Clamp(
          (lead.x - this.beltLeft) / Math.max(1, this.beltRight - this.beltLeft),
          0,
          1,
        );
        this.callbacks?.onLeadingPodChanged({
          uid: lead.uid,
          mission: lead.mission,
          x: lead.x,
          progress,
        });
      } else {
        this.callbacks?.onLeadingPodChanged(null);
      }
    }
  }
}
