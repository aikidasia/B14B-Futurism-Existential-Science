import Phaser from 'phaser';
import { TACTICS } from '../data/education';
import { unlockAndStartBgm } from '../audio';
import { NetworkSimulation } from '../sim/network';

interface NodeVisual {
  sprite: Phaser.GameObjects.Sprite;
  label: Phaser.GameObjects.Text;
  tacticBadge: Phaser.GameObjects.Text;
}

export class NetworkScene extends Phaser.Scene {
  private sim!: NetworkSimulation;
  private onHudSync?: () => void;

  private bgImage!: Phaser.GameObjects.Image;
  private edgeGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private nodeVisuals: NodeVisual[] = [];
  private calloutPool: Phaser.GameObjects.Text[] = [];

  private hoveredNodeId = -1;
  private nodeBaseScale = 0.14;
  private hudSyncAccum = 0;
  private resizeBound = false;

  constructor() {
    super({ key: 'NetworkScene' });
  }

  public bindSimulation(sim: NetworkSimulation, onHudSync: () => void): void {
    this.sim = sim;
    this.onHudSync = onHudSync;
  }

  public preload(): void {
    this.load.image('network_bg', 'assets/backgrounds/network_bg.png');
    this.load.spritesheet('node_states', 'assets/sprites/node_states_4x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
  }

  public create(): void {
    this.bgImage = this.add.image(0, 0, 'network_bg').setOrigin(0.5, 0.5).setDepth(0);
    this.edgeGfx = this.add.graphics().setDepth(2);
    this.fxGfx = this.add.graphics().setDepth(6);

    this.rebuildNodeVisuals();
    this.layoutViewport(this.scale.width, this.scale.height);

    // Pointer interaction: generous tap radius for phone & desktop
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      unlockAndStartBgm();
      if (!this.sim || this.sim.screen !== 'playing' || this.sim.paused) return;
      const hitId = this.findNearestNode(pointer.x, pointer.y);
      if (hitId >= 0) {
        this.sim.deployToolOnNode(hitId);
      }
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.sim || this.sim.screen !== 'playing') {
        this.hoveredNodeId = -1;
        return;
      }
      this.hoveredNodeId = this.findNearestNode(pointer.x, pointer.y);
      this.input.setDefaultCursor(this.hoveredNodeId >= 0 ? 'pointer' : 'default');
    });

    const handleResize = (gameSize: Phaser.Structs.Size) => {
      this.layoutViewport(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', handleResize);
    this.resizeBound = true;

    // Always rebuild and lay out node visuals whenever the graph is regenerated
    const handleGraphRebuilt = () => {
      this.rebuildNodeVisuals();
      this.layoutViewport(this.scale.width, this.scale.height);
    };
    const handleTutorialChanged = () => {
      requestAnimationFrame(() => {
        if (this.scene.isActive()) {
          this.layoutViewport(this.scale.width, this.scale.height);
        }
      });
    };
    this.sim.on('graphRebuilt', handleGraphRebuilt);
    this.sim.on('tutorialChanged', handleTutorialChanged);

    this.events.once('shutdown', () => {
      if (this.resizeBound) {
        this.scale.off('resize', handleResize);
        this.resizeBound = false;
      }
      this.sim.off('graphRebuilt', handleGraphRebuilt);
      this.sim.off('tutorialChanged', handleTutorialChanged);
      this.nodeVisuals = [];
      this.calloutPool = [];
    });
  }

  private rebuildNodeVisuals(): void {
    for (const v of this.nodeVisuals) {
      v.sprite.destroy();
      v.label.destroy();
      v.tacticBadge.destroy();
    }
    this.nodeVisuals = [];

    if (!this.sim) return;

    for (const node of this.sim.nodes) {
      const sprite = this.add.sprite(node.x, node.y, 'node_states', 0).setDepth(4);
      const label = this.add
        .text(node.x, node.y + 32, node.isHub ? `${node.label} ★` : node.label, {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: '12px',
          color: node.isHub ? '#bae6fd' : '#cbd5e1',
          stroke: '#040b18',
          strokeThickness: 3,
        })
        .setOrigin(0.5, 0)
        .setDepth(5);

      const tacticBadge = this.add
        .text(node.x + 18, node.y - 18, '', {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: '13px',
          color: '#ffffff',
          backgroundColor: '#0c182e',
          padding: { x: 4, y: 1 },
        })
        .setOrigin(0.5, 0.5)
        .setDepth(7)
        .setVisible(false);

      this.nodeVisuals.push({ sprite, label, tacticBadge });
    }
  }

  public layoutViewport(width: number, height: number): void {
    if (!this.bgImage || !this.sim) return;

    // Cover background cleanly on any aspect ratio (portrait or landscape)
    this.bgImage.setPosition(width / 2, height / 2);
    const scaleX = width / Math.max(1, this.bgImage.width);
    const scaleY = height / Math.max(1, this.bgImage.height);
    this.bgImage.setScale(Math.max(scaleX, scaleY));

    // Dynamically clear the actual top HUD + tutorial stack and bottom tool dock
    const isNarrow = width < 680;
    const isShort = height < 460;
    const topEl = document.getElementById('hud-top-stack');
    const bottomEl = document.getElementById('hud-bottom');
    const measuredTop = topEl ? Math.ceil(topEl.getBoundingClientRect().height) : 0;
    const measuredBottom = bottomEl ? Math.ceil(bottomEl.getBoundingClientRect().height) : 0;

    const topSafe = Math.max(isShort ? 84 : isNarrow ? 150 : 128, measuredTop + 18);
    const bottomSafe = Math.max(isShort ? 68 : 88, measuredBottom + 16);
    const sideSafe = isNarrow ? 30 : 60;

    const playW = Math.max(140, width - sideSafe * 2);
    const playH = Math.max(120, height - topSafe - bottomSafe);
    this.sim.layoutToRect(sideSafe, topSafe, playW, playH);

    // Scale node sprites responsively (larger on desktop, comfortable on phones)
    const minDim = Math.min(playW, playH);
    const desiredPx = Phaser.Math.Clamp(minDim * 0.115, 42, 68);
    this.nodeBaseScale = desiredPx / 512;

    for (let i = 0; i < this.nodeVisuals.length; i++) {
      const node = this.sim.nodes[i];
      const vis = this.nodeVisuals[i];
      if (!node || !vis) continue;
      const hubBoost = node.isHub ? 1.18 : 1.0;
      vis.sprite.setPosition(node.x, node.y).setScale(this.nodeBaseScale * hubBoost);
      const r = (512 * this.nodeBaseScale * hubBoost) * 0.42;
      vis.label.setPosition(node.x, node.y + r + 3);
      vis.tacticBadge.setPosition(node.x + r * 0.72, node.y - r * 0.72);
    }
  }

  private findNearestNode(px: number, py: number): number {
    let bestId = -1;
    let bestDist = 42; // generous touch-friendly hit radius
    for (const node of this.sim.nodes) {
      const d = Math.hypot(px - node.x, py - node.y);
      const radius = node.isHub ? 46 : 38;
      if (d <= radius && d < bestDist) {
        bestDist = d;
        bestId = node.id;
      }
    }
    return bestId;
  }

  public update(_time: number, delta: number): void {
    if (!this.sim) return;
    const dt = delta / 1000;
    this.sim.step(dt);

    this.renderGraph(_time / 1000);

    this.hudSyncAccum += dt;
    if (this.hudSyncAccum >= 0.12) {
      this.hudSyncAccum = 0;
      this.onHudSync?.();
    }
  }

  private renderGraph(nowSec: number): void {
    this.edgeGfx.clear();
    this.fxGfx.clear();

    // 1. Draw network edges (Close Friends glow brighter & thicker!)
    for (const edge of this.sim.edges) {
      const a = this.sim.nodes[edge.a];
      const b = this.sim.nodes[edge.b];
      if (!a || !b) continue;

      const isClose = edge.closeness === 'close';
      const baseColor = isClose ? 0x38bdf8 : 0x475569;
      const baseAlpha = isClose ? 0.52 : 0.28;
      const width = isClose ? 3.2 : 1.6;

      // Soft outer glow for close-friend links
      if (isClose) {
        this.edgeGfx.lineStyle(7, 0x0ea5e9, 0.14 + edge.activity * 0.22);
        this.edgeGfx.lineBetween(a.x, a.y, b.x, b.y);
      }

      const activeColor = edge.activity > 0.1 ? 0x7dd3fc : baseColor;
      this.edgeGfx.lineStyle(width + edge.activity * 1.4, activeColor, Math.min(0.95, baseAlpha + edge.activity * 0.4));
      this.edgeGfx.lineBetween(a.x, a.y, b.x, b.y);
    }

    // 2. Update node sprites & draw status rings / hub crowns / hover / tutorial pulse
    for (let i = 0; i < this.sim.nodes.length; i++) {
      const node = this.sim.nodes[i];
      const vis = this.nodeVisuals[i];
      if (!vis) continue;

      const frame =
        node.status === 'prebunked'
          ? 1
          : node.status === 'infected'
          ? 2
          : node.status === 'factchecked'
          ? 3
          : 0;
      vis.sprite.setFrame(frame);

      const hubBoost = node.isHub ? 1.18 : 1.0;
      const pulse = node.pulseTimer > 0 ? 1 + Math.sin(node.pulseTimer * Math.PI * 3) * 0.12 : 1;
      const hoverBoost = this.hoveredNodeId === node.id ? 1.09 : 1.0;
      vis.sprite.setPosition(node.x, node.y).setScale(this.nodeBaseScale * hubBoost * pulse * hoverBoost);

      const r = 512 * this.nodeBaseScale * hubBoost * 0.42;

      // Subtle Hub crown ring so players immediately recognize high-impact Hub nodes
      if (node.isHub) {
        const glowAlpha = 0.28 + 0.12 * Math.sin(nowSec * 3 + node.id);
        this.fxGfx.lineStyle(2, 0x7dd3fc, glowAlpha);
        this.fxGfx.strokeCircle(node.x, node.y, r + 6);
      }

      // Calming blue ambient shield halo on prebunked nodes
      if (node.status === 'prebunked') {
        const shieldPulse = 0.22 + 0.1 * Math.sin(nowSec * 2.6 + node.id);
        this.fxGfx.fillStyle(0x0ea5e9, shieldPulse * 0.45);
        this.fxGfx.fillCircle(node.x, node.y, r + 4);
        this.fxGfx.lineStyle(2.2, 0x38bdf8, 0.72);
        this.fxGfx.strokeCircle(node.x, node.y, r + 3);
      }

      // Tactic badge pip on prebunked or infected nodes
      if ((node.status === 'prebunked' || node.status === 'infected') && node.tactic) {
        const info = TACTICS[node.tactic];
        vis.tacticBadge.setVisible(true);
        vis.tacticBadge.setText(info.badgeChar);
        vis.tacticBadge.setColor(info.colorHex);
        vis.tacticBadge.setPosition(node.x + r * 0.72, node.y - r * 0.72);
      } else {
        vis.tacticBadge.setVisible(false);
      }

      // Fact-check radial verification progress arc
      if (node.status === 'infected' && node.factCheckProgress > 0) {
        this.fxGfx.lineStyle(4, 0x34d399, 0.95);
        this.fxGfx.beginPath();
        this.fxGfx.arc(
          node.x,
          node.y,
          r + 8,
          -Math.PI / 2,
          -Math.PI / 2 + Math.PI * 2 * Math.min(1, node.factCheckProgress),
          false,
        );
        this.fxGfx.strokePath();
      }

      // Hover highlight ring
      if (this.hoveredNodeId === node.id && this.sim.screen === 'playing') {
        this.fxGfx.lineStyle(2.5, 0xe0f2fe, 0.9);
        this.fxGfx.strokeCircle(node.x, node.y, r + 10);
      }

      // Interactive Tutorial Step 1 spotlight ring on recommended Hub
      if (this.sim.tutorialStep === 1 && node.id === this.sim.tutorialTargetHubId) {
        const tPulse = (nowSec * 1.4) % 1;
        this.fxGfx.lineStyle(3.5, 0x7dd3fc, (1 - tPulse) * 0.95);
        this.fxGfx.strokeCircle(node.x, node.y, r + 8 + tPulse * 26);
      }
    }

    // 3. Wave 2+ Lateral Reading Radar: highlight next incoming hoax target node!
    if (
      this.sim.screen === 'playing' &&
      this.sim.waveConfig.hasLateralReading &&
      this.sim.scheduledHoax
    ) {
      const target = this.sim.nodes[this.sim.scheduledHoax.targetNodeId];
      if (target) {
        const info = TACTICS[this.sim.scheduledHoax.tactic];
        const pulse = 0.5 + 0.5 * Math.sin(nowSec * 6);
        this.fxGfx.lineStyle(3, info.colorNum, 0.45 + pulse * 0.45);
        this.fxGfx.strokeCircle(target.x, target.y, 34 + pulse * 8);
      }
    }

    // 4. Animated Rumor Packets traveling along edges
    for (const p of this.sim.packets) {
      const from = this.sim.nodes[p.fromId];
      const to = this.sim.nodes[p.toId];
      if (!from || !to) continue;
      const x = Phaser.Math.Linear(from.x, to.x, p.progress);
      const y = Phaser.Math.Linear(from.y, to.y, p.progress);
      const color = TACTICS[p.tactic].colorNum;

      // Glowing outer aura + bright core
      this.fxGfx.fillStyle(color, 0.28);
      this.fxGfx.fillCircle(x, y, 13);
      this.fxGfx.fillStyle(color, 0.92);
      this.fxGfx.fillCircle(x, y, 6.5);
      this.fxGfx.fillStyle(0xffffff, 0.9);
      this.fxGfx.fillCircle(x, y, 2.8);
    }

    // 5. Gentle Calming Blue Ripples (and other feedback ripples)
    for (const rip of this.sim.ripples) {
      const t = Math.min(1, rip.age / rip.duration);
      const easeOut = 1 - Math.pow(1 - t, 3);
      const radius = 14 + easeOut * rip.maxRadius;
      const alpha = (1 - t) * (rip.kind === 'block' || rip.kind === 'broadcast' ? 0.85 : 0.65);

      // Outer calming ring
      this.fxGfx.lineStyle(rip.kind === 'block' ? 4 : 3, rip.color, alpha);
      this.fxGfx.strokeCircle(rip.x, rip.y, radius);

      // Secondary trailing concentric blue ripple for prebunk blocks & broadcasts!
      if (rip.kind === 'block' || rip.kind === 'broadcast') {
        const r2 = Math.max(8, radius * 0.68);
        this.fxGfx.lineStyle(2.5, 0xbae6fd, alpha * 0.72);
        this.fxGfx.strokeCircle(rip.x, rip.y, r2);
        this.fxGfx.fillStyle(0x38bdf8, alpha * 0.14);
        this.fxGfx.fillCircle(rip.x, rip.y, r2);
      }
    }

    // 6. Floating micro-callouts
    while (this.calloutPool.length < this.sim.callouts.length) {
      const txt = this.add
        .text(0, 0, '', {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: '13px',
          color: '#ffffff',
          stroke: '#040b18',
          strokeThickness: 4,
        })
        .setOrigin(0.5, 0.5)
        .setDepth(9);
      this.calloutPool.push(txt);
    }
    for (let i = 0; i < this.calloutPool.length; i++) {
      const txt = this.calloutPool[i];
      const c = this.sim.callouts[i];
      if (!c) {
        txt.setVisible(false);
        continue;
      }
      const alpha = 1 - Math.pow(c.age / c.duration, 2);
      txt.setVisible(true).setPosition(c.x, c.y).setText(c.text).setColor(c.color).setAlpha(alpha);
    }
  }
}
