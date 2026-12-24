import Phaser from 'phaser';
import { DIR_LABELS, NeuralDecoderSim } from '../simulation';

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export class DecoderScene extends Phaser.Scene {
  private sim!: NeuralDecoderSim;
  private onFrameCallback?: () => void;

  private bgImage!: Phaser.GameObjects.Image;
  private gPanels!: Phaser.GameObjects.Graphics;
  private gWave!: Phaser.GameObjects.Graphics;
  private gNodes!: Phaser.GameObjects.Graphics;
  private gArena!: Phaser.GameObjects.Graphics;

  private arraySprite!: Phaser.GameObjects.Image;
  private handSprite!: Phaser.GameObjects.Image;
  private targetSprite!: Phaser.GameObjects.Image;

  // Canvas labels
  private oscTitleText!: Phaser.GameObjects.Text;
  private oscLegendText!: Phaser.GameObjects.Text;
  private arrayTitleText!: Phaser.GameObjects.Text;
  private arrayStatusText!: Phaser.GameObjects.Text;
  private arenaTitleText!: Phaser.GameObjects.Text;
  private arenaHintText!: Phaser.GameObjects.Text;
  private typingPhraseText!: Phaser.GameObjects.Text;
  private typingTargetCharText!: Phaser.GameObjects.Text;
  private typingDirTexts: Phaser.GameObjects.Text[] = [];

  // Layout rects
  private oscRect: Rect = { x: 20, y: 76, w: 500, h: 200 };
  private arrayRect: Rect = { x: 20, y: 290, w: 500, h: 240 };
  private arenaRect: Rect = { x: 540, y: 76, w: 500, h: 454 };

  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;
  private pointerDownInArena = false;

  constructor() {
    super({ key: 'DecoderScene' });
  }

  public bindSim(sim: NeuralDecoderSim, onFrame?: () => void): void {
    this.sim = sim;
    this.onFrameCallback = onFrame;
  }

  public preload(): void {
    this.load.image('lab_bg', 'assets/backgrounds/lab_bg.png');
    this.load.image('electrode_array', 'assets/sprites/electrode_array.png');
    this.load.image('robotic_hand', 'assets/sprites/robotic_hand.png');
    this.load.image('robotic_hand_grasp', 'assets/sprites/robotic_hand_grasp.png');
    this.load.image('target_cup', 'assets/sprites/target_cup.png');
    this.load.image('target_button', 'assets/sprites/target_button.png');
    this.load.image('target_cube', 'assets/sprites/target_cube.png');
  }

  public create(): void {
    this.bgImage = this.add.image(0, 0, 'lab_bg').setOrigin(0.5, 0.5).setAlpha(0.75);
    this.gPanels = this.add.graphics();
    this.gWave = this.add.graphics();

    // Electrode array raster sprite
    this.arraySprite = this.add.image(0, 0, 'electrode_array').setOrigin(0.5, 0.5);
    this.gNodes = this.add.graphics();

    // Right arena graphics + target + robotic hand
    this.gArena = this.add.graphics();
    this.targetSprite = this.add.image(0, 0, 'target_cup').setOrigin(0.5, 0.5);
    this.handSprite = this.add.image(0, 0, 'robotic_hand').setOrigin(0.5, 0.5);

    const monoStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: '"Space Mono", monospace',
      fontSize: '12px',
      color: '#ffd166',
    };
    const subStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: '"Chakra Petch", sans-serif',
      fontSize: '13px',
      color: '#93a8bf',
    };

    this.oscTitleText = this.add.text(0, 0, 'LIVE MOTOR-CORTEX OSCILLOSCOPE', monoStyle);
    this.oscLegendText = this.add.text(0, 0, 'GOLD: Raw Spikes   CYAN: Filtered Output', {
      ...monoStyle,
      fontSize: '11px',
      color: '#06d6a0',
    }).setOrigin(1, 0);

    this.arrayTitleText = this.add.text(0, 0, 'FLEXIBLE ELECTRODE ARRAY (3×3)', monoStyle);
    this.arrayStatusText = this.add.text(0, 0, 'All 9 nodes stable', subStyle).setOrigin(1, 0);

    this.arenaTitleText = this.add.text(0, 0, 'PROSTHETIC ARM PREVIEW', monoStyle);
    this.arenaHintText = this.add.text(0, 0, 'Drag or use WASD / Arrows to reach target', subStyle).setOrigin(0.5, 1);

    this.typingPhraseText = this.add.text(0, 0, '', {
      fontFamily: '"Space Mono", monospace',
      fontSize: '26px',
      color: '#06d6a0',
      fontStyle: 'bold',
    }).setOrigin(0.5, 0.5);

    this.typingTargetCharText = this.add.text(0, 0, '', {
      fontFamily: '"Chakra Petch", sans-serif',
      fontSize: '42px',
      color: '#ffd166',
      fontStyle: 'bold',
    }).setOrigin(0.5, 0.5);

    this.typingDirTexts = DIR_LABELS.map((lbl) =>
      this.add.text(0, 0, lbl, {
        fontFamily: '"Space Mono", monospace',
        fontSize: '13px',
        color: '#e8f1f8',
        fontStyle: 'bold',
      }).setOrigin(0.5, 0.5)
    );

    // Interactive pointer input for electrode nodes, prosthetic steering, and typing clicks
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (!this.sim || this.sim.screen !== 'playing' || this.sim.pausedByModal) return;

      // 1) Check electrode node tap
      if (this.tryTapElectrodeNode(pointer.x, pointer.y)) {
        return;
      }

      // 2) Check right arena interaction
      if (this.pointInRect(pointer.x, pointer.y, this.arenaRect)) {
        if (this.sim.activeSubStage === 'prosthetic') {
          this.pointerDownInArena = true;
          this.updatePointerTarget(pointer.x, pointer.y);
        } else {
          // Thought-typing sector click or center tap
          this.handleTypingTap(pointer.x, pointer.y);
        }
      }
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.pointerDownInArena || !pointer.isDown) return;
      if (this.sim.activeSubStage === 'prosthetic') {
        this.updatePointerTarget(pointer.x, pointer.y);
      }
    });

    this.input.on('pointerup', () => {
      this.pointerDownInArena = false;
    });

    // Layout & resize listener with proper shutdown cleanup
    this.layout(this.scale.width, this.scale.height);
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.layout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
    });
  }

  private pointInRect(px: number, py: number, r: Rect): boolean {
    return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
  }

  private updatePointerTarget(px: number, py: number): void {
    const nx = Phaser.Math.Clamp((px - this.arenaRect.x) / Math.max(1, this.arenaRect.w), 0.1, 0.9);
    const ny = Phaser.Math.Clamp((py - this.arenaRect.y) / Math.max(1, this.arenaRect.h), 0.12, 0.88);
    this.sim.pointerTarget = { nx, ny };
  }

  private handleTypingTap(px: number, py: number): void {
    const cx = this.arenaRect.x + this.arenaRect.w * 0.5;
    const cy = this.arenaRect.y + this.arenaRect.h * 0.56;
    const dx = px - cx;
    const dy = py - cy;
    const dist = Math.hypot(dx, dy);
    if (dist < 42) {
      // Tapping center letter boosts current desired direction
      this.sim.boostTypingDirection(-1);
      return;
    }
    if (Math.abs(dy) >= Math.abs(dx)) {
      this.sim.boostTypingDirection(dy < 0 ? 0 : 2);
    } else {
      this.sim.boostTypingDirection(dx > 0 ? 1 : 3);
    }
  }

  private getNodeScreenPos(row: number, col: number): { x: number; y: number; radius: number } {
    const spriteW = this.arraySprite.displayWidth;
    const spriteH = this.arraySprite.displayHeight;
    // Matches the 3x3 gold contact pads on assets/sprites/electrode_array.png
    const stepX = spriteW * 0.178;
    const stepY = spriteH * 0.178;
    const x = this.arraySprite.x + (col - 1) * stepX;
    const y = this.arraySprite.y + (row - 1) * stepY;
    const radius = Math.max(18, spriteW * 0.082);
    return { x, y, radius };
  }

  private tryTapElectrodeNode(px: number, py: number): boolean {
    for (const node of this.sim.nodes) {
      if (!node.unstable) continue;
      const pos = this.getNodeScreenPos(node.row, node.col);
      if (Math.hypot(px - pos.x, py - pos.y) <= pos.radius * 1.65) {
        return this.sim.stabilizeNode(node.id);
      }
    }
    return false;
  }

  private layout(width: number, height: number): void {
    if (!this.bgImage) return;

    // Cover background
    const bgScale = Math.max(width / 2048, height / 1024);
    this.bgImage.setPosition(width / 2, height / 2).setScale(bgScale);

    const compact = height < 520 || width < 860;
    const topSafe = compact ? 52 : 66;
    const bottomSafe = compact ? 116 : 148;
    const sidePad = compact ? 10 : 18;
    const gap = compact ? 10 : 14;

    const availW = Math.max(300, width - sidePad * 2);
    const availH = Math.max(200, height - topSafe - bottomSafe);

    const leftW = Math.floor(availW * 0.50);
    const rightW = availW - leftW - gap;

    const oscH = Math.floor(availH * 0.48);
    const arrayH = availH - oscH - gap;

    this.oscRect = { x: sidePad, y: topSafe, w: leftW, h: oscH };
    this.arrayRect = { x: sidePad, y: topSafe + oscH + gap, w: leftW, h: arrayH };
    this.arenaRect = { x: sidePad + leftW + gap, y: topSafe, w: rightW, h: availH };

    // Position Electrode Array sprite neatly inside arrayRect
    const arraySize = Math.min(this.arrayRect.w * 0.62, this.arrayRect.h - 32);
    this.arraySprite
      .setPosition(
        this.arrayRect.x + this.arrayRect.w * 0.5,
        this.arrayRect.y + 22 + (this.arrayRect.h - 26) * 0.5
      )
      .setDisplaySize(Math.max(84, arraySize), Math.max(84, arraySize));

    // Scale prosthetic hand & targets proportionally to arena
    const handH = Phaser.Math.Clamp(Math.min(this.arenaRect.w, this.arenaRect.h) * 0.34, 72, 138);
    this.handSprite.setDisplaySize(handH * 0.5, handH);

    const targetSize = Phaser.Math.Clamp(Math.min(this.arenaRect.w, this.arenaRect.h) * 0.22, 48, 86);
    this.targetSprite.setDisplaySize(targetSize, targetSize);

    // Position panel headers
    this.oscTitleText.setPosition(this.oscRect.x + 12, this.oscRect.y + 8);
    this.oscLegendText.setPosition(this.oscRect.x + this.oscRect.w - 12, this.oscRect.y + 9);
    this.oscLegendText.setVisible(this.oscRect.w > 360);

    this.arrayTitleText.setPosition(this.arrayRect.x + 12, this.arrayRect.y + 8);
    this.arrayStatusText.setPosition(this.arrayRect.x + this.arrayRect.w - 12, this.arrayRect.y + 8);

    this.arenaTitleText.setPosition(this.arenaRect.x + 12, this.arenaRect.y + 8);
    this.arenaHintText.setPosition(
      this.arenaRect.x + this.arenaRect.w * 0.5,
      this.arenaRect.y + this.arenaRect.h - 10
    );

    this.drawPanelFrames();
  }

  private drawPanelFrames(): void {
    this.gPanels.clear();
    const panels = [this.oscRect, this.arrayRect, this.arenaRect];
    for (const r of panels) {
      this.gPanels.fillStyle(0x0b1322, 0.84);
      this.gPanels.fillRoundedRect(r.x, r.y, r.w, r.h, 12);
      this.gPanels.lineStyle(1.5, 0x06d6a0, 0.32);
      this.gPanels.strokeRoundedRect(r.x, r.y, r.w, r.h, 12);
    }

    // Subtle oscilloscope gridlines inside oscRect
    const ox = this.oscRect.x + 10;
    const oy = this.oscRect.y + 28;
    const ow = this.oscRect.w - 20;
    const oh = this.oscRect.h - 38;
    this.gPanels.lineStyle(1, 0x1e3550, 0.45);
    for (let i = 0; i <= 8; i++) {
      const gx = ox + (ow * i) / 8;
      this.gPanels.lineBetween(gx, oy, gx, oy + oh);
    }
    for (let j = 0; j <= 4; j++) {
      const gy = oy + (oh * j) / 4;
      this.gPanels.lineBetween(ox, gy, ox + ow, gy);
    }
    // Center baseline
    this.gPanels.lineStyle(1, 0x06d6a0, 0.35);
    this.gPanels.lineBetween(ox, oy + oh / 2, ox + ow, oy + oh / 2);
  }

  public update(_time: number, delta: number): void {
    if (!this.sim) return;
    this.sim.step(delta / 1000);

    this.renderOscilloscope();
    this.renderElectrodeNodes();
    this.renderRightArena();

    if (this.onFrameCallback) {
      this.onFrameCallback();
    }
  }

  private renderOscilloscope(): void {
    this.gWave.clear();
    const ox = this.oscRect.x + 10;
    const oy = this.oscRect.y + 28;
    const ow = this.oscRect.w - 20;
    const oh = this.oscRect.h - 38;
    const midY = oy + oh / 2;
    const amp = oh * 0.4;
    const n = this.sim.waveLength;

    // Raw golden neural spike train (#ffd166)
    this.gWave.lineStyle(2.2, 0xffd166, 0.78);
    this.gWave.beginPath();
    for (let i = 0; i < n; i++) {
      const x = ox + (ow * i) / (n - 1);
      const y = midY - this.sim.rawWave[i] * amp;
      if (i === 0) this.gWave.moveTo(x, y);
      else this.gWave.lineTo(x, y);
    }
    this.gWave.strokePath();

    // Clean cyan-emerald decoded waveform (#06d6a0)
    const clarityAlpha = 0.35 + (this.sim.clarity / 100) * 0.65;
    this.gWave.lineStyle(3, 0x06d6a0, clarityAlpha);
    this.gWave.beginPath();
    for (let i = 0; i < n; i++) {
      const x = ox + (ow * i) / (n - 1);
      const y = midY - this.sim.cleanWave[i] * amp;
      if (i === 0) this.gWave.moveTo(x, y);
      else this.gWave.lineTo(x, y);
    }
    this.gWave.strokePath();

    // Glowing trace head dot
    const lastY = midY - this.sim.cleanWave[n - 1] * amp;
    this.gWave.fillStyle(0x06d6a0, 0.95);
    this.gWave.fillCircle(ox + ow, lastY, 4);
  }

  private renderElectrodeNodes(): void {
    this.gNodes.clear();
    let unstableCount = 0;

    for (const node of this.sim.nodes) {
      const pos = this.getNodeScreenPos(node.row, node.col);
      if (node.unstable) {
        unstableCount++;
        const pulse = 0.5 + 0.5 * Math.sin(node.pulsePhase);
        // Outer glowing amber warning halo (#ffb703)
        this.gNodes.lineStyle(3.5, 0xffb703, 0.55 + pulse * 0.45);
        this.gNodes.strokeCircle(pos.x, pos.y, pos.radius * (1.05 + pulse * 0.35));
        this.gNodes.fillStyle(0xffb703, 0.22 + pulse * 0.18);
        this.gNodes.fillCircle(pos.x, pos.y, pos.radius * 0.95);
      } else {
        // Subtle healthy cyan confirmation ring
        this.gNodes.lineStyle(1.2, 0x06d6a0, 0.28);
        this.gNodes.strokeCircle(pos.x, pos.y, pos.radius * 0.72);
      }
    }

    // Stabilization ripple effect
    if (this.sim.lastStabilizedNode) {
      const age = this.sim.elapsed - this.sim.lastStabilizedNode.time;
      if (age >= 0 && age < 0.6) {
        const node = this.sim.nodes[this.sim.lastStabilizedNode.id];
        if (node) {
          const pos = this.getNodeScreenPos(node.row, node.col);
          this.gNodes.lineStyle(3, 0x06d6a0, 1 - age / 0.6);
          this.gNodes.strokeCircle(pos.x, pos.y, pos.radius * (0.9 + age * 2.5));
        }
      }
    }

    if (unstableCount > 0) {
      this.arrayStatusText.setText(`${unstableCount} AMBER ALERT — TAP PAD`).setColor('#ffb703');
    } else {
      this.arrayStatusText.setText('All 9 flexible pads stable').setColor('#06d6a0');
    }
  }

  private renderRightArena(): void {
    this.gArena.clear();
    const showProsthetic =
      this.sim.screen === 'title' || this.sim.activeSubStage === 'prosthetic';

    this.handSprite.setVisible(showProsthetic);
    this.targetSprite.setVisible(showProsthetic);
    this.typingPhraseText.setVisible(!showProsthetic);
    this.typingTargetCharText.setVisible(!showProsthetic);
    for (const t of this.typingDirTexts) t.setVisible(!showProsthetic);

    if (showProsthetic) {
      this.renderProstheticArena();
    } else {
      this.renderTypingArena();
    }
  }

  private renderProstheticArena(): void {
    const r = this.arenaRect;
    this.arenaTitleText.setText('PROSTHETIC ARM PREVIEW (TOP-DOWN)');

    const target = this.sim.mission.targets[this.sim.prosthetic.targetIndex];
    const handX = r.x + this.sim.prosthetic.nx * r.w;
    const handY = r.y + this.sim.prosthetic.ny * r.h;

    if (target) {
      const tx = r.x + target.nx * r.w;
      const ty = r.y + target.ny * r.h;

      if (this.targetSprite.texture.key !== target.spriteKey) {
        this.targetSprite.setTexture(target.spriteKey);
      }
      this.targetSprite.setPosition(tx, ty);

      // Pulsing target ring
      const pulse = 0.5 + 0.5 * Math.sin(this.sim.elapsed * 4);
      const ringR = this.targetSprite.displayWidth * 0.64;
      this.gArena.lineStyle(2, 0xffd166, 0.45 + pulse * 0.4);
      this.gArena.strokeCircle(tx, ty, ringR + pulse * 5);

      // Dashed directional vector from hand to target
      this.gArena.lineStyle(1.5, 0x06d6a0, this.sim.clarity >= 55 ? 0.55 : 0.18);
      this.gArena.lineBetween(handX, handY, tx, ty);

      // Grasp progress arc
      if (this.sim.prosthetic.graspProgress > 0.02) {
        this.gArena.lineStyle(5, 0x06d6a0, 0.95);
        this.gArena.beginPath();
        this.gArena.arc(
          tx,
          ty,
          ringR + 8,
          -Math.PI / 2,
          -Math.PI / 2 + Math.PI * 2 * this.sim.prosthetic.graspProgress,
          false
        );
        this.gArena.strokePath();
      }

      // Rotate hand smoothly toward target
      const angle = Math.atan2(ty - handY, tx - handX) + Math.PI / 2;
      this.handSprite.setRotation(angle * 0.35);

      this.arenaHintText.setText(
        this.sim.clarity < 55
          ? 'Raise Signal Clarity above 55% using sliders!'
          : `Target: ${target.label} — Drag here or press WASD / Arrows`
      );
    } else {
      this.targetSprite.setVisible(false);
    }

    // Swap open vs grasping hand texture cleanly preserving display size
    const desiredTex = this.sim.prosthetic.grasping ? 'robotic_hand_grasp' : 'robotic_hand';
    if (this.handSprite.texture.key !== desiredTex) {
      const w = this.handSprite.displayWidth;
      const h = this.handSprite.displayHeight;
      this.handSprite.setTexture(desiredTex).setDisplaySize(w, h);
    }
    this.handSprite.setPosition(handX, handY);
  }

  private renderTypingArena(): void {
    const r = this.arenaRect;
    this.arenaTitleText.setText('THOUGHT-TYPING SPEECH DECODER');

    const phrase = this.sim.typing.currentPhrase;
    const typed = phrase.slice(0, this.sim.typing.typedCount);
    const remaining = phrase.slice(this.sim.typing.typedCount);
    const displayStr = `${typed}${remaining.length > 0 ? '_' : ''}${remaining.slice(1).replace(/[^ ]/g, '·')}`;

    // Speech output readout box at top of right arena
    const boxW = r.w - 32;
    const boxX = r.x + 16;
    const boxY = r.y + 34;
    this.gArena.fillStyle(0x06101c, 0.95);
    this.gArena.fillRoundedRect(boxX, boxY, boxW, 56, 10);
    this.gArena.lineStyle(1.5, 0x06d6a0, 0.55);
    this.gArena.strokeRoundedRect(boxX, boxY, boxW, 56, 10);

    this.typingPhraseText.setPosition(r.x + r.w * 0.5, boxY + 28).setText(displayStr);

    // Neural directional ring
    const cx = r.x + r.w * 0.5;
    const cy = r.y + 105 + (r.h - 135) * 0.5;
    const ringR = Math.min(r.w * 0.3, (r.h - 140) * 0.38);

    this.gArena.lineStyle(2, 0x1e3550, 0.8);
    this.gArena.strokeCircle(cx, cy, ringR);

    // 4 directional sector pads (0=UP, 1=RIGHT, 2=DOWN, 3=LEFT)
    const offsets = [
      { dx: 0, dy: -ringR },
      { dx: ringR, dy: 0 },
      { dx: 0, dy: ringR },
      { dx: -ringR, dy: 0 },
    ];
    for (let i = 0; i < 4; i++) {
      const px = cx + offsets[i].dx;
      const py = cy + offsets[i].dy;
      const isDesired = i === this.sim.typing.desiredDir;
      this.gArena.fillStyle(isDesired ? 0x06d6a0 : 0x122238, isDesired ? 0.32 : 0.85);
      this.gArena.fillCircle(px, py, isDesired ? 30 : 24);
      this.gArena.lineStyle(isDesired ? 2.5 : 1.2, isDesired ? 0xffd166 : 0x3b5878, 0.95);
      this.gArena.strokeCircle(px, py, isDesired ? 30 : 24);

      this.typingDirTexts[i]
        .setPosition(px, py)
        .setColor(isDesired ? '#ffd166' : '#93a8bf');
    }

    // Center letter & lock progress ring
    const nextChar = phrase[this.sim.typing.typedCount] ?? '✓';
    this.gArena.fillStyle(0x0a1526, 0.95);
    this.gArena.fillCircle(cx, cy, 38);
    this.gArena.lineStyle(2, 0xffd166, 0.45);
    this.gArena.strokeCircle(cx, cy, 38);

    if (this.sim.typing.letterLockProgress > 0.02) {
      this.gArena.lineStyle(5, 0x06d6a0, 0.95);
      this.gArena.beginPath();
      this.gArena.arc(
        cx,
        cy,
        42,
        -Math.PI / 2,
        -Math.PI / 2 + Math.PI * 2 * this.sim.typing.letterLockProgress,
        false
      );
      this.gArena.strokePath();
    }

    this.typingTargetCharText.setPosition(cx, cy).setText(nextChar);

    const dirWord = DIR_LABELS[this.sim.typing.desiredDir];
    this.arenaHintText.setText(
      this.sim.clarity < 55
        ? 'Raise Signal Clarity above 55% to decode letters!'
        : `Tap ${dirWord} (or press ${dirWord} / Space) to type "${nextChar}"`
    );
  }
}
