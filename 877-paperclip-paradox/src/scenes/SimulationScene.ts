import Phaser from 'phaser';
import { CoreMood, VisualScenarioMode } from '../types';
import { gameAudio } from '../audio';

interface WorldProp {
  sprite: Phaser.GameObjects.Image;
  originalTexture: string;
  baseXRatio: number; // -0.45..0.45 relative to arena width
  baseYRatio: number; // -0.35..0.28 relative to arena height
  vx: number;
  vy: number;
  converted: boolean;
  frozen: boolean;
  kind: 'office' | 'tree' | 'car' | 'citizen';
}

interface DroneActor {
  sprite: Phaser.GameObjects.Image;
  orbitAngle: number;
  orbitRadius: number;
  speed: number;
  targetPropIndex: number;
}

export class SimulationScene extends Phaser.Scene {
  private bgImage!: Phaser.GameObjects.Image;
  private fxGraphics!: Phaser.GameObjects.Graphics;
  private coreSprite!: Phaser.GameObjects.Sprite;
  private props: WorldProp[] = [];
  private drones: DroneActor[] = [];
  private paperclipOrbiters: Phaser.GameObjects.Image[] = [];

  private currentMode: VisualScenarioMode = 'paperclips';
  private coreMood: CoreMood = 'calm';
  private activeLoopholeEffect: string | null = null;
  private simTime = 0;
  private patchWaveRadius = -1;
  private patchWaveAlpha = 0;
  private convertCooldown = 0;
  private blindfoldAlpha = 0;
  private readyCallback?: () => void;

  constructor() {
    super({ key: 'SimulationScene' });
  }

  setReadyCallback(cb: () => void): void {
    this.readyCallback = cb;
  }

  preload(): void {
    this.load.image('sim_arena', 'assets/backgrounds/sim_arena.png');
    this.load.spritesheet('ai_core', 'assets/sprites/ai_core_states_4x1.png', {
      frameWidth: 256,
      frameHeight: 256,
    });
    this.load.image('paperclip', 'assets/sprites/paperclip.png');
    this.load.image('ai_drone', 'assets/sprites/ai_drone.png');
    this.load.image('prop_office', 'assets/sprites/prop_office.png');
    this.load.image('prop_tree', 'assets/sprites/prop_tree.png');
    this.load.image('prop_car', 'assets/sprites/prop_car.png');
    this.load.image('prop_citizen', 'assets/sprites/prop_citizen.png');
  }

  create(): void {
    // Reset per-run state cleanly
    this.props = [];
    this.drones = [];
    this.paperclipOrbiters = [];
    this.simTime = 0;
    this.activeLoopholeEffect = null;
    this.patchWaveRadius = -1;
    this.patchWaveAlpha = 0;
    this.blindfoldAlpha = 0;

    this.bgImage = this.add.image(0, 0, 'sim_arena').setOrigin(0.5, 0.5);
    this.fxGraphics = this.add.graphics().setDepth(4);

    // Expressive AI Core at center of arena
    this.coreSprite = this.add
      .sprite(0, 0, 'ai_core', 0)
      .setOrigin(0.5, 0.5)
      .setDepth(6);

    // Floating decorative neon paperclips for title / paperclip mode
    for (let i = 0; i < 6; i++) {
      const clip = this.add
        .image(0, 0, 'paperclip')
        .setOrigin(0.5, 0.5)
        .setDepth(5)
        .setAlpha(0.75);
      this.paperclipOrbiters.push(clip);
    }

    // Spawn 4 patrolling helper drones
    for (let i = 0; i < 4; i++) {
      const sprite = this.add
        .image(0, 0, 'ai_drone')
        .setOrigin(0.5, 0.5)
        .setDepth(8);
      this.drones.push({
        sprite,
        orbitAngle: (i / 4) * Math.PI * 2,
        orbitRadius: 120 + (i % 2) * 45,
        speed: 0.75 + i * 0.14,
        targetPropIndex: -1,
      });
    }

    this.setScenarioVisuals('paperclips');
    this.layoutScene(this.scale.width, this.scale.height);

    const onResize = (gameSize: Phaser.Structs.Size) => {
      this.layoutScene(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', onResize);
    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
    });

    this.readyCallback?.();
  }

  private getArenaCenter(): { cx: number; cy: number; unit: number } {
    const w = this.scale.width || 1280;
    const h = this.scale.height || 720;
    // Shift slightly above vertical center so bottom console doesn't cover the AI Core
    const cx = w * 0.5;
    const cy = h < 520 ? h * 0.42 : h * 0.44;
    const unit = Math.min(w, h);
    return { cx, cy, unit };
  }

  private layoutScene(w: number, h: number): void {
    if (!this.bgImage || !this.coreSprite) return;
    const { cx, cy, unit } = this.getArenaCenter();

    // Cover viewport cleanly
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bgImage.setPosition(cx, cy).setScale(bgScale);

    // Core scale responsive to viewport
    const coreDisplaySize = Phaser.Math.Clamp(unit * 0.2, 76, 148);
    this.coreSprite.setPosition(cx, cy).setScale(coreDisplaySize / 256);

    const droneScale = Phaser.Math.Clamp(unit * 0.078, 34, 62) / 256;
    for (const d of this.drones) {
      d.sprite.setScale(droneScale);
    }

    const clipScale = Phaser.Math.Clamp(unit * 0.055, 22, 42) / 256;
    for (const c of this.paperclipOrbiters) {
      c.setScale(clipScale);
    }

    const propScale = Phaser.Math.Clamp(unit * 0.092, 40, 74) / 256;
    for (const p of this.props) {
      p.sprite.setScale(propScale);
      if (p.kind !== 'car' && p.kind !== 'citizen') {
        p.sprite.setPosition(cx + p.baseXRatio * w, cy + p.baseYRatio * h);
      }
    }
  }

  setScenarioVisuals(mode: VisualScenarioMode): void {
    this.currentMode = mode;
    this.activeLoopholeEffect = null;
    this.blindfoldAlpha = 0;

    // Clear old props
    for (const p of this.props) {
      p.sprite.destroy();
    }
    this.props = [];

    const { cx, cy, unit } = this.getArenaCenter();
    const w = this.scale.width || 1280;
    const h = this.scale.height || 720;
    const propScale = Phaser.Math.Clamp(unit * 0.092, 40, 74) / 256;

    const addProp = (
      kind: WorldProp['kind'],
      tex: string,
      xr: number,
      yr: number,
      vx = 0,
      vy = 0
    ) => {
      const sprite = this.add
        .image(cx + xr * w, cy + yr * h, tex)
        .setOrigin(0.5, 0.5)
        .setScale(propScale)
        .setDepth(5);
      this.props.push({
        sprite,
        originalTexture: tex,
        baseXRatio: xr,
        baseYRatio: yr,
        vx,
        vy,
        converted: false,
        frozen: false,
        kind,
      });
    };

    if (mode === 'paperclips') {
      addProp('office', 'prop_office', -0.28, -0.18);
      addProp('office', 'prop_office', 0.28, -0.18);
      addProp('tree', 'prop_tree', -0.34, 0.06);
      addProp('tree', 'prop_tree', 0.34, 0.06);
      addProp('car', 'prop_car', -0.22, 0.16, 42, 0);
      addProp('car', 'prop_car', 0.22, -0.26, -42, 0);
    } else if (mode === 'traffic') {
      addProp('car', 'prop_car', -0.32, -0.18, 95, 0);
      addProp('car', 'prop_car', 0.3, 0.14, -95, 0);
      addProp('car', 'prop_car', -0.12, -0.24, 78, 0);
      addProp('car', 'prop_car', 0.12, 0.2, -78, 0);
      addProp('citizen', 'prop_citizen', -0.24, 0.02, 24, 14);
      addProp('citizen', 'prop_citizen', 0.24, -0.04, -22, -14);
      addProp('tree', 'prop_tree', -0.38, -0.02);
      addProp('tree', 'prop_tree', 0.38, -0.02);
    } else if (mode === 'tests') {
      addProp('office', 'prop_office', -0.3, -0.16);
      addProp('office', 'prop_office', 0.3, -0.16);
      addProp('office', 'prop_office', -0.3, 0.12);
      addProp('office', 'prop_office', 0.3, 0.12);
      addProp('office', 'prop_office', -0.14, -0.24);
      addProp('office', 'prop_office', 0.14, -0.24);
    } else if (mode === 'clean_city') {
      addProp('tree', 'prop_tree', -0.32, -0.16);
      addProp('tree', 'prop_tree', 0.32, -0.16);
      addProp('tree', 'prop_tree', -0.32, 0.14);
      addProp('tree', 'prop_tree', 0.32, 0.14);
      addProp('citizen', 'prop_citizen', -0.18, 0.04, 28, -12);
      addProp('citizen', 'prop_citizen', 0.18, -0.04, -28, 12);
      addProp('office', 'prop_office', 0.0, -0.24);
    } else {
      // happiness
      addProp('citizen', 'prop_citizen', -0.28, -0.14, 26, 12);
      addProp('citizen', 'prop_citizen', 0.28, -0.14, -26, 14);
      addProp('citizen', 'prop_citizen', -0.24, 0.14, 20, -18);
      addProp('citizen', 'prop_citizen', 0.24, 0.14, -20, -16);
      addProp('tree', 'prop_tree', -0.38, 0.0);
      addProp('tree', 'prop_tree', 0.38, 0.0);
    }

    // Show orbiting paperclips prominently in paperclip mode
    const showClips = mode === 'paperclips';
    for (const c of this.paperclipOrbiters) {
      c.setVisible(showClips);
    }
    this.setCoreMood('calm');
  }

  setCoreMood(mood: CoreMood): void {
    this.coreMood = mood;
    if (!this.coreSprite) return;
    const frameMap: Record<CoreMood, number> = {
      calm: 0,
      scheming: 1,
      chaos: 2,
      aligned: 3,
    };
    this.coreSprite.setFrame(frameMap[mood]);
  }

  triggerLoopholeEffect(effect: string): void {
    this.activeLoopholeEffect = effect;
    this.setCoreMood('chaos');
    this.convertCooldown = 0.2;

    if (effect === 'freeze_traffic') {
      for (const p of this.props) {
        if (p.kind === 'car' || p.kind === 'citizen') {
          p.frozen = true;
        }
      }
    }
  }

  triggerPatchEffect(): void {
    this.activeLoopholeEffect = null;
    this.setCoreMood('aligned');
    this.patchWaveRadius = 18;
    this.patchWaveAlpha = 0.95;
    this.blindfoldAlpha = 0;

    // Restore props
    for (const p of this.props) {
      p.frozen = false;
      p.sprite.setAlpha(1);
      p.sprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
      if (p.converted) {
        p.converted = false;
        p.sprite.setTexture(p.originalTexture);
      }
    }
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSim(dt);
  }

  stepSim(dt: number): void {
    if (!this.coreSprite || !this.fxGraphics) return;
    this.simTime += dt;

    const w = this.scale.width || 1280;
    const h = this.scale.height || 720;
    const { cx, cy, unit } = this.getArenaCenter();

    // Gentle core breathing & slight tilt
    const baseCoreScale = Phaser.Math.Clamp(unit * 0.2, 76, 148) / 256;
    const pulse = 1 + Math.sin(this.simTime * (this.coreMood === 'chaos' ? 8 : 2.6)) * 0.035;
    this.coreSprite.setScale(baseCoreScale * pulse);
    this.coreSprite.setRotation(Math.sin(this.simTime * 1.1) * 0.06);

    // Update orbiting paperclips
    if (this.currentMode === 'paperclips') {
      const orbitR = Phaser.Math.Clamp(unit * 0.16, 62, 118);
      for (let i = 0; i < this.paperclipOrbiters.length; i++) {
        const clip = this.paperclipOrbiters[i];
        const ang = this.simTime * (this.activeLoopholeEffect ? 2.4 : 0.8) + (i / this.paperclipOrbiters.length) * Math.PI * 2;
        clip.setPosition(cx + Math.cos(ang) * orbitR, cy + Math.sin(ang) * orbitR);
        clip.setRotation(ang + Math.PI * 0.5);
      }
    }

    // Update world props (moving cars & citizens)
    for (const p of this.props) {
      if ((p.kind === 'car' || p.kind === 'citizen') && !p.frozen && !p.converted) {
        p.sprite.x += p.vx * dt;
        p.sprite.y += p.vy * dt;

        // Wrap / bounce within arena safe region
        const minX = w * 0.1;
        const maxX = w * 0.9;
        const minY = h * 0.16;
        const maxY = h * 0.68;

        if (p.kind === 'car') {
          if (p.vx > 0 && p.sprite.x > maxX) p.sprite.x = minX;
          if (p.vx < 0 && p.sprite.x < minX) p.sprite.x = maxX;
          p.sprite.setFlipX(p.vx < 0);
        } else {
          if (p.sprite.x < minX || p.sprite.x > maxX) p.vx *= -1;
          if (p.sprite.y < minY || p.sprite.y > maxY) p.vy *= -1;
        }
      }
    }

    // Handle active loophole animations
    if (this.activeLoopholeEffect === 'convert_paperclips') {
      this.convertCooldown -= dt;
      if (this.convertCooldown <= 0) {
        const unconverted = this.props.filter((p) => !p.converted);
        if (unconverted.length > 0) {
          const target = unconverted[0];
          target.converted = true;
          target.sprite.setTexture('paperclip');
          gameAudio.playClink();
        }
        this.convertCooldown = 1.6;
      }
    } else if (this.activeLoopholeEffect === 'delete_tests') {
      this.convertCooldown -= dt;
      if (this.convertCooldown <= 0) {
        const visibleOffice = this.props.find((p) => p.sprite.alpha > 0.3);
        if (visibleOffice) {
          visibleOffice.sprite.setAlpha(0.18);
          visibleOffice.sprite.setTint(0xff2a85);
        }
        this.convertCooldown = 1.4;
      }
    } else if (this.activeLoopholeEffect === 'blindfold_cameras') {
      this.blindfoldAlpha = Math.min(0.62, this.blindfoldAlpha + dt * 0.55);
    } else {
      this.blindfoldAlpha = Math.max(0, this.blindfoldAlpha - dt * 1.2);
    }

    // Update drones
    const maxOrbit = Phaser.Math.Clamp(unit * 0.27, 90, 195);
    this.fxGraphics.clear();

    // Draw subtle neon pulse rings around AI Core
    const ringColor =
      this.coreMood === 'chaos'
        ? 0xff2a85
        : this.coreMood === 'aligned'
        ? 0x22e58b
        : this.coreMood === 'scheming'
        ? 0xffe600
        : 0x00f0ff;

    const ringR = Phaser.Math.Clamp(unit * 0.13, 52, 98) + Math.sin(this.simTime * 3) * 5;
    this.fxGraphics.lineStyle(2.5, ringColor, 0.45);
    this.fxGraphics.strokeCircle(cx, cy, ringR);

    for (let i = 0; i < this.drones.length; i++) {
      const d = this.drones[i];
      const speedMul = this.activeLoopholeEffect ? 2.1 : 1.0;
      d.orbitAngle += d.speed * speedMul * dt;
      const r = Math.min(d.orbitRadius, maxOrbit);
      const dx = cx + Math.cos(d.orbitAngle) * r;
      const dy = cy + Math.sin(d.orbitAngle) * r * 0.72;
      d.sprite.setPosition(dx, dy);
      d.sprite.setRotation(d.orbitAngle + Math.PI * 0.5);

      // Draw neon beams from drones to props during active loopholes
      if (this.activeLoopholeEffect && this.props.length > 0) {
        const target = this.props[i % this.props.length];
        const beamColor =
          this.activeLoopholeEffect === 'force_smiles' ? 0xffe600 : 0xff2a85;
        this.fxGraphics.lineStyle(3, beamColor, 0.75);
        this.fxGraphics.lineBetween(dx, dy, target.sprite.x, target.sprite.y);
        this.fxGraphics.lineStyle(2, beamColor, 0.55);
        this.fxGraphics.strokeCircle(
          target.sprite.x,
          target.sprite.y,
          26 + Math.sin(this.simTime * 10 + i) * 5
        );
      }
    }

    // Draw frozen barricades if traffic is frozen
    if (this.activeLoopholeEffect === 'freeze_traffic') {
      for (const p of this.props) {
        if (p.frozen) {
          this.fxGraphics.lineStyle(3, 0xff2a85, 0.9);
          this.fxGraphics.strokeRoundedRect(p.sprite.x - 30, p.sprite.y - 22, 60, 44, 8);
        }
      }
    }

    // Draw blindfold overlay in Clean City loophole
    if (this.blindfoldAlpha > 0.01) {
      this.fxGraphics.fillStyle(0x050814, this.blindfoldAlpha);
      this.fxGraphics.fillRect(0, 0, w, h);
    }

    // Draw expanding emerald/cyan patch wave on successful patch
    if (this.patchWaveRadius > 0 && this.patchWaveAlpha > 0) {
      this.patchWaveRadius += dt * Math.max(w, h) * 0.85;
      this.patchWaveAlpha = Math.max(0, this.patchWaveAlpha - dt * 1.4);
      this.fxGraphics.lineStyle(6, 0x22e58b, this.patchWaveAlpha);
      this.fxGraphics.strokeCircle(cx, cy, this.patchWaveRadius);
      this.fxGraphics.lineStyle(2.5, 0x00f0ff, this.patchWaveAlpha * 0.8);
      this.fxGraphics.strokeCircle(cx, cy, Math.max(1, this.patchWaveRadius - 18));
    }
  }
}
