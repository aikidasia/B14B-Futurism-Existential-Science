import Phaser from 'phaser';
import { SimulationState } from '../types';

interface CitizenAgent {
  sprite: Phaser.GameObjects.Sprite;
  dir: 1 | -1;
  speed: number;
  laneOffset: number;
  bobPhase: number;
}

interface FloatingParticle {
  gfx: Phaser.GameObjects.Arc;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

export class CityScene extends Phaser.Scene {
  private backdrop!: Phaser.GameObjects.Image;
  private smogOverlay!: Phaser.GameObjects.Rectangle;
  private townHall!: Phaser.GameObjects.Image;
  private apartments: Phaser.GameObjects.Image[] = [];
  private shops: Phaser.GameObjects.Image[] = [];
  private parks: Phaser.GameObjects.Image[] = [];
  private citizens: CitizenAgent[] = [];
  private particles: FloatingParticle[] = [];

  private latestState: SimulationState | null = null;
  private visibleShops = 1;
  private visibleParks = 1;
  private targetCitizenCount = 9;
  private groundY = 460;
  private cityScale = 0.5;
  private elapsed = 0;

  constructor() {
    super({ key: 'CityScene' });
  }

  preload(): void {
    this.load.image('city_backdrop', 'assets/backgrounds/city_backdrop.png');
    this.load.image('town_hall', 'assets/sprites/town_hall.png');
    this.load.image('apartment_block', 'assets/sprites/apartment_block.png');
    this.load.image('shop_storefront', 'assets/sprites/shop_storefront.png');
    this.load.image('green_park', 'assets/sprites/green_park.png');
    this.load.spritesheet('citizens', 'assets/sprites/citizens_sheet_4x1.png', {
      frameWidth: 512,
      frameHeight: 512
    });
  }

  create(): void {
    // Reset arrays cleanly on any scene restart
    this.apartments = [];
    this.shops = [];
    this.parks = [];
    this.citizens = [];
    this.particles = [];
    this.elapsed = 0;

    // 1. Full-bleed pastel city backdrop
    this.backdrop = this.add.image(0, 0, 'city_backdrop').setOrigin(0.5, 0.5).setDepth(0);

    // 2. Central Town Hall
    this.townHall = this.add.image(0, 0, 'town_hall').setOrigin(0.5, 1).setDepth(10);

    // 3. Three Cozy Apartment Blocks
    for (let i = 0; i < 3; i++) {
      const apt = this.add.image(0, 0, 'apartment_block').setOrigin(0.5, 1).setDepth(9);
      this.apartments.push(apt);
    }

    // 4. Four Small-Business Storefronts (unlock as startups grow)
    for (let i = 0; i < 4; i++) {
      const shop = this.add.image(0, 0, 'shop_storefront').setOrigin(0.5, 1).setDepth(12);
      shop.setVisible(i < this.visibleShops);
      this.shops.push(shop);
    }

    // 5. Five Surplus Green-Space Parks (bloom as fiscal surpluses unlock them)
    for (let i = 0; i < 5; i++) {
      const park = this.add.image(0, 0, 'green_park').setOrigin(0.5, 1).setDepth(14);
      park.setVisible(i < this.visibleParks);
      this.parks.push(park);
    }

    // 6. Subtle atmospheric smog/haze layer (fades out cleanly with higher Carbon Dividend)
    this.smogOverlay = this.add.rectangle(0, 0, 100, 100, 0x8b7e6d, 0).setOrigin(0, 0).setDepth(35);

    // Initial responsive layout
    this.layoutCity(this.scale.width, this.scale.height);

    // Spawn initial strolling citizens
    this.syncCitizens();

    // Subscribe to resize and clean up on shutdown
    this.scale.on('resize', this.handleResize, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off('resize', this.handleResize, this);
    });

    if (this.latestState) {
      this.syncWithState(this.latestState, false);
    }
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    if (!this.backdrop || !this.scene.isActive()) return;
    this.layoutCity(gameSize.width, gameSize.height);
  }

  private layoutCity(w: number, h: number): void {
    const safeW = Math.max(320, w);
    const safeH = Math.max(320, h);

    // Cover-scale the 2048x1024 backdrop cleanly with zero black bars
    const bgScale = Math.max(safeW / 2048, safeH / 1024);
    this.backdrop.setPosition(safeW * 0.5, safeH * 0.44).setScale(bgScale);

    // Place the street horizon comfortably in the visible middle window above the docked dashboard
    const isPortrait = safeH > safeW * 1.05;
    const isShortLandscape = safeH < 480;
    this.groundY = isPortrait
      ? safeH * 0.45
      : isShortLandscape
        ? safeH * 0.50
        : safeH * 0.57;

    this.cityScale = Phaser.Math.Clamp(Math.min(safeW / 1280, safeH / 720) * 0.52, 0.24, 0.62);

    // Town Hall centered on the boulevard
    this.townHall
      .setPosition(safeW * 0.5, this.groundY)
      .setScale(this.cityScale * 1.06);

    // Apartments flanking left, mid-right, far-right
    const aptSlots = [0.16, 0.72, 0.88];
    this.apartments.forEach((apt, idx) => {
      apt.setPosition(safeW * aptSlots[idx], this.groundY - 2).setScale(this.cityScale * 0.98);
    });

    // Small-Business Storefronts along the cozy boulevard
    const shopSlots = [0.32, 0.63, 0.08, 0.80];
    this.shops.forEach((shop, idx) => {
      shop.setPosition(safeW * shopSlots[idx], this.groundY + 4).setScale(this.cityScale * 0.86);
    });

    // Green-Space Parks nestled between civic buildings and sidewalks
    const parkSlots = [0.41, 0.57, 0.23, 0.76, 0.93];
    this.parks.forEach((park, idx) => {
      park.setPosition(safeW * parkSlots[idx], this.groundY + 12).setScale(this.cityScale * 0.72);
    });

    // Update smog overlay dimensions
    this.smogOverlay.setPosition(0, 0).setSize(safeW, safeH);

    // Re-anchor existing citizens to the sidewalk line
    for (const c of this.citizens) {
      c.sprite.setScale(this.cityScale * 0.46);
      c.sprite.y = this.groundY + 20 + c.laneOffset;
    }
  }

  public syncWithState(state: SimulationState, celebrate = true): void {
    this.latestState = state;
    if (!this.townHall) return;

    const m = state.metrics;
    const p = state.policy;

    // 1. Small-business storefronts scale with startups (1 -> 4)
    const desiredShops = m.startups >= 95 ? 4 : m.startups >= 70 ? 3 : m.startups >= 52 ? 2 : 1;
    if (desiredShops > this.visibleShops) {
      for (let i = this.visibleShops; i < desiredShops; i++) {
        const shop = this.shops[i];
        if (shop) {
          shop.setVisible(true);
          if (celebrate) {
            const targetScale = this.cityScale * 0.86;
            shop.setScale(targetScale * 0.2);
            this.tweens.add({
              targets: shop,
              scaleX: targetScale,
              scaleY: targetScale,
              duration: 520,
              ease: 'Back.easeOut'
            });
            this.spawnBurst(shop.x, shop.y - 60, 0xe6b85c, 12);
          }
        }
      }
    } else if (desiredShops < this.visibleShops) {
      for (let i = desiredShops; i < this.shops.length; i++) {
        this.shops[i].setVisible(false);
      }
    }
    this.visibleShops = desiredShops;

    // 2. Green-Space Parks reflect surplus unlocks (0 -> 5)
    const desiredParks = Phaser.Math.Clamp(m.greenSpaces, 0, 5);
    if (desiredParks > this.visibleParks) {
      for (let i = this.visibleParks; i < desiredParks; i++) {
        const park = this.parks[i];
        if (park) {
          park.setVisible(true);
          if (celebrate) {
            const targetScale = this.cityScale * 0.72;
            park.setScale(targetScale * 0.15);
            this.tweens.add({
              targets: park,
              scaleX: targetScale,
              scaleY: targetScale,
              duration: 600,
              ease: 'Back.easeOut'
            });
            this.spawnBurst(park.x, park.y - 48, 0x6ca67c, 16);
          }
        }
      }
    } else {
      this.parks.forEach((park, idx) => park.setVisible(idx < desiredParks));
    }
    this.visibleParks = desiredParks;

    // 3. Apartments subtly tint if housing rent spikes very high
    const rentStress = m.housingRent > 1650;
    this.apartments.forEach((apt) => {
      if (rentStress) {
        apt.setTint(0xf2d6ce);
      } else {
        apt.clearTint();
      }
    });

    // 4. Air quality haze reacts to Carbon Dividend rate
    const smogAlpha = p.carbonRate < 20 ? (20 - p.carbonRate) * 0.008 : 0;
    this.tweens.add({
      targets: this.smogOverlay,
      alpha: smogAlpha,
      duration: 500
    });

    // 5. Citizen bustle reacts to wellbeing and startups
    this.targetCitizenCount = Phaser.Math.Clamp(
      Math.round(7 + (m.startups - 35) * 0.14 + (m.publicHealth - 55) * 0.12),
      6,
      20
    );
    this.syncCitizens();
  }

  public triggerCelebration(color = 0x6ca67c): void {
    if (!this.scene.isActive()) return;
    const cx = this.scale.width * 0.5;
    const cy = this.groundY - 70;
    this.spawnBurst(cx, cy, color, 20);
  }

  private syncCitizens(): void {
    const safeW = Math.max(320, this.scale.width);
    while (this.citizens.length < this.targetCitizenCount) {
      const frameIdx = this.citizens.length % 4;
      const dir: 1 | -1 = this.citizens.length % 2 === 0 ? 1 : -1;
      const laneOffset = Phaser.Math.Between(-8, 22);
      const startX = Phaser.Math.Between(20, Math.max(40, safeW - 20));
      const sprite = this.add
        .sprite(startX, this.groundY + 20 + laneOffset, 'citizens', frameIdx)
        .setOrigin(0.5, 1)
        .setScale(this.cityScale * 0.46)
        .setDepth(20 + Math.floor(laneOffset))
        .setFlipX(dir === -1);

      this.citizens.push({
        sprite,
        dir,
        speed: Phaser.Math.FloatBetween(24, 52),
        laneOffset,
        bobPhase: Phaser.Math.FloatBetween(0, Math.PI * 2)
      });
    }

    while (this.citizens.length > this.targetCitizenCount) {
      const removed = this.citizens.pop();
      removed?.sprite.destroy();
    }
  }

  private spawnBurst(x: number, y: number, color: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
      const spd = Phaser.Math.FloatBetween(35, 115);
      const rad = Phaser.Math.FloatBetween(3, 6.5);
      const dot = this.add.circle(x, y, rad, color, 0.92).setDepth(30);
      this.particles.push({
        gfx: dot,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 45,
        life: 0,
        maxLife: Phaser.Math.FloatBetween(0.65, 1.15)
      });
    }
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.elapsed += dt;

    const w = this.scale.width;

    // Gentle strolling citizens along the cobblestone sidewalk
    for (const c of this.citizens) {
      c.sprite.x += c.dir * c.speed * dt;
      c.bobPhase += dt * (c.speed * 0.22);
      c.sprite.y = this.groundY + 20 + c.laneOffset + Math.abs(Math.sin(c.bobPhase)) * -4.5;

      if (c.dir === 1 && c.sprite.x > w + 50) {
        c.sprite.x = -50;
      } else if (c.dir === -1 && c.sprite.x < -50) {
        c.sprite.x = w + 50;
      }
    }

    // Update celebration particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life += dt;
      if (pt.life >= pt.maxLife) {
        pt.gfx.destroy();
        this.particles.splice(i, 1);
        continue;
      }
      pt.vy += 120 * dt;
      pt.gfx.x += pt.vx * dt;
      pt.gfx.y += pt.vy * dt;
      pt.gfx.setAlpha(1 - pt.life / pt.maxLife);
    }
  }
}
