import Phaser from 'phaser';
import { BAY_ORDER, BAYS } from '../data/bays';
import type { FoundryAudio } from '../audio/FoundryAudio';
import type { FoundrySim } from '../state/FoundrySim';
import type { BayId, FoundrySnapshot, PayoutEvent } from '../types';

interface SmokePuff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  life: number;
  maxLife: number;
  color: number;
}

interface ArcBolt {
  x: number;
  y: number;
  life: number;
  maxLife: number;
  color: number;
  seed: number;
}

interface BayVisual {
  id: BayId;
  sprite: Phaser.GameObjects.Sprite;
  hitZone: Phaser.GameObjects.Zone;
  labelText: Phaser.GameObjects.Text;
  co2Badge: Phaser.GameObjects.Text;
  x: number;
  y: number;
  scale: number;
}

export class FoundryScene extends Phaser.Scene {
  private sim!: FoundrySim;
  private audio!: FoundryAudio;
  private snap!: FoundrySnapshot;

  private bg!: Phaser.GameObjects.Image;
  private pipeGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private uiGfx!: Phaser.GameObjects.Graphics;

  private bayVisuals: Record<BayId, BayVisual> = {} as Record<BayId, BayVisual>;
  private valveSprite!: Phaser.GameObjects.Sprite;
  private valveHitZone!: Phaser.GameObjects.Zone;
  private valveLabel!: Phaser.GameObjects.Text;
  private valveX = 0;
  private valveY = 0;
  private floorY = 0;
  private pipeY = 0;

  private smokePuffs: SmokePuff[] = [];
  private arcBolts: ArcBolt[] = [];
  private animClock = 0;
  private smokeTimer = 0;
  private arcTimer = 0;

  private onResizeBound?: (size: Phaser.Structs.Size) => void;
  private onStateChangeBound?: (snap: FoundrySnapshot) => void;
  private onBatchCompleteBound?: (evt: PayoutEvent) => void;
  private onBayUpgradedBound?: (bayId: BayId, tier: number) => void;
  private onSabotageStartBound?: () => void;

  constructor() {
    super({ key: 'FoundryScene' });
  }

  public bindSystems(sim: FoundrySim, audio: FoundryAudio): void {
    this.sim = sim;
    this.audio = audio;
  }

  public preload(): void {
    this.load.image('foundry_bg', 'assets/backgrounds/foundry_bg.png');
    for (const id of BAY_ORDER) {
      const def = BAYS[id];
      this.load.spritesheet(def.spriteKey, def.spritePath, {
        frameWidth: 512,
        frameHeight: 512,
      });
    }
    this.load.spritesheet('valve_station', 'assets/sprites/valve_station_sheet_2x1.png', {
      frameWidth: 256,
      frameHeight: 256,
    });
  }

  public create(): void {
    this.smokePuffs = [];
    this.arcBolts = [];
    this.animClock = 0;
    this.snap = this.sim.getSnapshot();

    // Background
    this.bg = this.add.image(0, 0, 'foundry_bg').setOrigin(0.5, 0.5).setDepth(0);

    // Overhead hydrogen pipelines & floor guides
    this.pipeGfx = this.add.graphics().setDepth(5);

    // 4 Heavy-industry bay sprites
    for (const id of BAY_ORDER) {
      const def = BAYS[id];
      const sprite = this.add
        .sprite(0, 0, def.spriteKey, 0)
        .setOrigin(0.5, 1.0)
        .setDepth(10);

      const hitZone = this.add
        .zone(0, 0, 160, 180)
        .setOrigin(0.5, 1.0)
        .setInteractive({ useHandCursor: true })
        .setDepth(14);

      hitZone.on('pointerdown', () => {
        if (this.snap.screen !== 'playing') return;
        this.audio.unlockAndStartBgm();
        this.audio.playSfx('ui_click', 0.5);
        this.sim.selectBay(id);
      });

      const labelText = this.add
        .text(0, 0, def.shortLabel, {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: '13px',
          fontStyle: 'bold',
          color: '#e6f4f1',
          stroke: '#0b1017',
          strokeThickness: 4,
        })
        .setOrigin(0.5, 0)
        .setDepth(16);

      const co2Badge = this.add
        .text(0, 0, `${def.tiers[0].co2PerBatch}t CO2`, {
          fontFamily: '"Space Mono", monospace',
          fontSize: '11px',
          fontStyle: 'bold',
          color: '#ffaa44',
          backgroundColor: 'rgba(12, 18, 26, 0.84)',
          padding: { x: 5, y: 2 },
        })
        .setOrigin(0.5, 0)
        .setDepth(16);

      this.bayVisuals[id] = {
        id,
        sprite,
        hitZone,
        labelText,
        co2Badge,
        x: 0,
        y: 0,
        scale: 0.45,
      };
    }

    // Pipeline intake valve station on the far right
    this.valveSprite = this.add
      .sprite(0, 0, 'valve_station', 0)
      .setOrigin(0.5, 1.0)
      .setDepth(11);

    this.valveHitZone = this.add
      .zone(0, 0, 120, 120)
      .setOrigin(0.5, 1.0)
      .setInteractive({ useHandCursor: true })
      .setDepth(15);

    this.valveHitZone.on('pointerdown', () => {
      if (this.snap.screen !== 'playing') return;
      this.audio.unlockAndStartBgm();
      if (this.snap.valveSabotaged) {
        this.sim.clearSabotage();
      } else {
        this.audio.playSfx('h2_valve', 0.5);
        this.sim.emit('toast', 'H2 Pipeline Intake Valve nominal. Open Security to upgrade.', 'info');
      }
    });

    this.valveLabel = this.add
      .text(0, 0, 'H2 VALVE', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#22ff88',
        stroke: '#0b1017',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0)
      .setDepth(16);

    // Dynamic particles & in-world progress bars
    this.fxGfx = this.add.graphics().setDepth(18);
    this.uiGfx = this.add.graphics().setDepth(19);

    // Subscribe to simulation events
    this.onStateChangeBound = (snap) => {
      this.snap = snap;
      this.syncSprites();
    };
    this.onBatchCompleteBound = (evt) => this.spawnFloatingPayout(evt);
    this.onBayUpgradedBound = (bayId) => this.spawnUpgradeBurst(bayId);
    this.onSabotageStartBound = () => {
      this.cameras.main.shake(220, 0.004);
    };

    this.sim.on('stateChange', this.onStateChangeBound);
    this.sim.on('batchComplete', this.onBatchCompleteBound);
    this.sim.on('bayUpgraded', this.onBayUpgradedBound);
    this.sim.on('sabotageStart', this.onSabotageStartBound);

    // Responsive layout
    this.onResizeBound = (size: Phaser.Structs.Size) => {
      this.layout(size.width, size.height);
    };
    this.scale.on('resize', this.onResizeBound);
    this.layout(this.scale.width, this.scale.height);
    this.syncSprites();

    this.events.once('shutdown', () => {
      if (this.onResizeBound) this.scale.off('resize', this.onResizeBound);
      if (this.onStateChangeBound) this.sim.off('stateChange', this.onStateChangeBound);
      if (this.onBatchCompleteBound) this.sim.off('batchComplete', this.onBatchCompleteBound);
      if (this.onBayUpgradedBound) this.sim.off('bayUpgraded', this.onBayUpgradedBound);
      if (this.onSabotageStartBound) this.sim.off('sabotageStart', this.onSabotageStartBound);
    });
  }

  private layout(width: number, height: number): void {
    const w = Math.max(width, 320);
    const h = Math.max(height, 240);

    // Cover background cleanly
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bg.setPosition(w * 0.5, h * 0.46).setScale(bgScale);

    // Reserve top bar (~68px) and bottom dock (~142px on desktop, ~110px on short phone landscape)
    const isShort = h < 480;
    this.floorY = isShort ? h * 0.66 : h * 0.68;
    this.pipeY = isShort ? h * 0.25 : h * 0.26;

    // 4 Bays across 12%..73% width, Valve Station at 89%
    const bayFractions = [0.13, 0.33, 0.53, 0.72];
    const baseBayScale = Math.min((w * 0.22) / 420, (h * 0.44) / 340, 0.68);
    const bayScale = Math.max(0.24, baseBayScale);

    BAY_ORDER.forEach((id, idx) => {
      const bv = this.bayVisuals[id];
      bv.x = w * bayFractions[idx];
      bv.y = this.floorY;
      bv.scale = bayScale;
      bv.sprite.setPosition(bv.x, bv.y).setScale(bayScale);
      bv.hitZone.setPosition(bv.x, bv.y).setSize(420 * bayScale, 320 * bayScale);
      bv.labelText
        .setPosition(bv.x, bv.y + 8)
        .setFontSize(isShort ? '11px' : '13px');
      bv.co2Badge
        .setPosition(bv.x, bv.y + (isShort ? 23 : 27))
        .setFontSize(isShort ? '10px' : '11px');
    });

    this.valveX = w * 0.89;
    this.valveY = this.floorY;
    const valveScale = Math.max(0.28, Math.min(bayScale * 0.92, 0.54));
    this.valveSprite.setPosition(this.valveX, this.valveY).setScale(valveScale);
    this.valveHitZone
      .setPosition(this.valveX, this.valveY)
      .setSize(260 * valveScale, 220 * valveScale);
    this.valveLabel
      .setPosition(this.valveX, this.valveY + 8)
      .setFontSize(isShort ? '10px' : '12px');
  }

  private syncSprites(): void {
    if (!this.snap) return;
    for (const id of BAY_ORDER) {
      const bv = this.bayVisuals[id];
      const state = this.snap.bays[id];
      if (!bv || !state) continue;
      const frame = state.tier >= 1 ? 1 : 0;
      if (bv.sprite.frame.name !== String(frame)) {
        bv.sprite.setFrame(frame);
      }
      const spec = BAYS[id].tiers[state.tier];
      if (spec.co2PerBatch === 0) {
        bv.co2Badge.setText('0t CO2 ✓').setColor('#22ff88');
      } else {
        bv.co2Badge.setText(`${spec.co2PerBatch}t CO2`).setColor(state.tier === 1 ? '#ffd166' : '#ff8a5b');
      }
    }

    if (this.valveSprite) {
      const vFrame = this.snap.securityLevel >= 1 ? 1 : 0;
      if (this.valveSprite.frame.name !== String(vFrame)) {
        this.valveSprite.setFrame(vFrame);
      }
      if (this.snap.valveSabotaged) {
        this.valveLabel.setText('TAP TO PURGE!').setColor('#ff4d6d');
      } else {
        this.valveLabel
          .setText(this.snap.securityLevel === 2 ? 'SHIELDED H2' : 'H2 VALVE')
          .setColor('#22ff88');
      }
    }
  }

  private spawnFloatingPayout(evt: PayoutEvent): void {
    const bv = this.bayVisuals[evt.bayId];
    if (!bv) return;
    const text = evt.subpar
      ? `SUBPAR ${evt.quality}%\n+$${evt.netPayout}`
      : `+$${evt.netPayout} (${evt.quality}%)`;
    const color = evt.subpar ? '#ff7b54' : evt.co2Emitted === 0 ? '#22ff88' : '#ffd166';
    const floater = this.add
      .text(bv.x, bv.y - 120 * bv.scale, text, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color,
        align: 'center',
        stroke: '#090e14',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(25);

    this.tweens.add({
      targets: floater,
      y: floater.y - 54,
      alpha: 0,
      duration: 1450,
      ease: 'Cubic.easeOut',
      onComplete: () => floater.destroy(),
    });
  }

  private spawnUpgradeBurst(bayId: BayId): void {
    const bv = this.bayVisuals[bayId];
    if (!bv) return;
    for (let i = 0; i < 16; i++) {
      const ang = (Math.PI * 2 * i) / 16;
      this.smokePuffs.push({
        x: bv.x + Math.cos(ang) * 28,
        y: bv.y - 60 * bv.scale + Math.sin(ang) * 18,
        vx: Math.cos(ang) * (40 + (i % 3) * 18),
        vy: Math.sin(ang) * 28 - 25,
        radius: 6 + (i % 4) * 2,
        alpha: 0.95,
        life: 0,
        maxLife: 0.85,
        color: 0x22ff88,
      });
    }
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.animClock += dt;

    // Step simulation (sim internally pauses during title/tutorial/popups)
    this.sim.step(dt);

    // Spawn ambient smoke / clean steam and steel-arc bolts
    this.smokeTimer += dt;
    if (this.smokeTimer >= 0.22) {
      this.smokeTimer = 0;
      this.spawnAmbientSmoke();
    }

    this.arcTimer += dt;
    if (this.arcTimer >= 0.14) {
      this.arcTimer = 0;
      this.spawnArcBolts();
    }

    this.updateParticles(dt);
    this.drawPipelines();
    this.drawWorldOverlays();
  }

  private spawnAmbientSmoke(): void {
    for (const id of BAY_ORDER) {
      const bv = this.bayVisuals[id];
      const st = this.snap.bays[id];
      if (!bv || !st) continue;
      // Always emit gentle idle plume; emit stronger plume while running
      if (!st.running && Math.random() > 0.32) continue;

      const def = BAYS[id];
      const sx = bv.x + def.smokeOffsetX * 360 * bv.scale;
      const sy = bv.y - def.smokeOffsetY * 440 * bv.scale;
      const isZero = st.tier === 2;
      const isMid = st.tier === 1;
      const color = isZero ? 0xa7ffeb : isMid ? 0x9fb3c8 : 0x565f6d;

      this.smokePuffs.push({
        x: sx + (Math.random() - 0.5) * 10,
        y: sy,
        vx: 8 + Math.random() * 10,
        vy: -(24 + Math.random() * 22),
        radius: (isZero ? 5 : 8) + Math.random() * 6,
        alpha: st.running ? 0.65 : 0.35,
        life: 0,
        maxLife: isZero ? 1.15 : 1.7,
        color,
      });
    }
  }

  private spawnArcBolts(): void {
    for (const id of BAY_ORDER) {
      const bv = this.bayVisuals[id];
      const st = this.snap.bays[id];
      if (!bv || !st || !st.running) continue;
      if (id === 'steel' || st.tier >= 1) {
        this.arcBolts.push({
          x: bv.x + (Math.random() - 0.5) * 70 * bv.scale,
          y: bv.y - (50 + Math.random() * 90) * bv.scale,
          life: 0,
          maxLife: 0.16,
          color: st.tier === 2 ? 0x22ff88 : id === 'steel' ? 0x99eeff : 0xffaa22,
          seed: Math.random() * 100,
        });
      }
    }
  }

  private updateParticles(dt: number): void {
    this.fxGfx.clear();

    for (let i = this.smokePuffs.length - 1; i >= 0; i--) {
      const p = this.smokePuffs[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.smokePuffs.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.radius += 7 * dt;
      const t = 1 - p.life / p.maxLife;
      this.fxGfx.fillStyle(p.color, p.alpha * t);
      this.fxGfx.fillCircle(p.x, p.y, p.radius);
    }

    for (let i = this.arcBolts.length - 1; i >= 0; i--) {
      const b = this.arcBolts[i];
      b.life += dt;
      if (b.life >= b.maxLife) {
        this.arcBolts.splice(i, 1);
        continue;
      }
      const alpha = 1 - b.life / b.maxLife;
      this.fxGfx.lineStyle(2.5, b.color, alpha);
      this.fxGfx.beginPath();
      this.fxGfx.moveTo(b.x - 14, b.y - 10);
      this.fxGfx.lineTo(b.x - 3, b.y + 4);
      this.fxGfx.lineTo(b.x + 5, b.y - 6);
      this.fxGfx.lineTo(b.x + 16, b.y + 8);
      this.fxGfx.strokePath();
    }
  }

  private drawPipelines(): void {
    this.pipeGfx.clear();
    const leftX = this.bayVisuals.cement.x;
    const rightX = this.valveX;
    const sabotaged = this.snap.valveSabotaged;
    const pipeColor = sabotaged
      ? Math.sin(this.animClock * 14) > 0
        ? 0xff4d6d
        : 0xffaa22
      : 0x22ff88;

    // Dark steel casing for overhead H2 main line
    this.pipeGfx.lineStyle(10, 0x16222e, 0.95);
    this.pipeGfx.beginPath();
    this.pipeGfx.moveTo(leftX, this.pipeY);
    this.pipeGfx.lineTo(rightX, this.pipeY);
    this.pipeGfx.lineTo(rightX, this.valveY - 40);
    this.pipeGfx.strokePath();

    // Glowing inner hydrogen core
    const hasH2 = this.snap.h2Stock > 0;
    this.pipeGfx.lineStyle(3.5, pipeColor, hasH2 ? 0.85 : 0.25);
    this.pipeGfx.beginPath();
    this.pipeGfx.moveTo(leftX, this.pipeY);
    this.pipeGfx.lineTo(rightX, this.pipeY);
    this.pipeGfx.lineTo(rightX, this.valveY - 40);
    this.pipeGfx.strokePath();

    // Vertical drop feeds into each upgraded bay
    for (const id of BAY_ORDER) {
      const bv = this.bayVisuals[id];
      const st = this.snap.bays[id];
      const activeFeed = st.tier >= 1;
      this.pipeGfx.lineStyle(6, 0x16222e, 0.85);
      this.pipeGfx.lineBetween(bv.x, this.pipeY, bv.x, bv.y - 110 * bv.scale);
      if (activeFeed) {
        this.pipeGfx.lineStyle(2.5, pipeColor, st.running ? 0.95 : 0.55);
        this.pipeGfx.lineBetween(bv.x, this.pipeY, bv.x, bv.y - 110 * bv.scale);
      }
    }

    // Animated glowing green-hydrogen flow packets moving from right valve to left bays
    if (hasH2 && !sabotaged) {
      const span = Math.max(10, rightX - leftX);
      for (let i = 0; i < 6; i++) {
        const phase = ((this.animClock * 0.26 + i / 6) % 1 + 1) % 1;
        const px = rightX - phase * span;
        this.pipeGfx.fillStyle(0x99ffcc, 0.95);
        this.pipeGfx.fillCircle(px, this.pipeY, 4.2);
      }
    }
  }

  private drawWorldOverlays(): void {
    this.uiGfx.clear();

    // Subtle foundry floor accent line
    this.uiGfx.lineStyle(2, 0x2b4156, 0.85);
    this.uiGfx.lineBetween(16, this.floorY + 2, this.scale.width - 16, this.floorY + 2);

    // Bay selection bracket & live batch progress bar
    for (const id of BAY_ORDER) {
      const bv = this.bayVisuals[id];
      const st = this.snap.bays[id];
      const isSelected = this.snap.selectedBay === id && this.snap.screen === 'playing';

      if (isSelected) {
        const bw = Math.max(92, 310 * bv.scale);
        this.uiGfx.lineStyle(2.5, 0x22ff88, 0.95);
        this.uiGfx.strokeRoundedRect(bv.x - bw * 0.5, this.floorY - 4, bw, 48, 8);
      }

      if (st.running) {
        const barW = Math.max(76, 230 * bv.scale);
        const barH = 8;
        const bx = bv.x - barW * 0.5;
        const by = bv.y - 235 * bv.scale;
        this.uiGfx.fillStyle(0x0b121a, 0.9);
        this.uiGfx.fillRoundedRect(bx - 2, by - 2, barW + 4, barH + 4, 4);
        const fillCol = st.activeH2Shortage || st.activeSabotageHit ? 0xff7b54 : st.tier === 2 ? 0x22ff88 : 0xffaa22;
        this.uiGfx.fillStyle(fillCol, 1);
        this.uiGfx.fillRoundedRect(bx, by, Math.max(4, barW * st.progress), barH, 3);
      }
    }

    // Sabotage warning pulse ring around Valve Station
    if (this.snap.valveSabotaged) {
      const pulse = 0.5 + 0.5 * Math.sin(this.animClock * 10);
      this.uiGfx.lineStyle(3, 0xff4d6d, 0.45 + 0.5 * pulse);
      this.uiGfx.strokeCircle(this.valveX, this.valveY - 44, 42 + pulse * 14);
    }
  }
}
