import type { SimState } from '../types';

interface Star {
  x: number;
  y: number;
  r: number;
  phase: number;
  color: string;
}

export class EarthRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private bgImage: HTMLImageElement;
  private bgLoaded = false;
  private stars: Star[] = [];
  private width = 1280;
  private height = 720;
  private time = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D Canvas context unavailable');
    this.ctx = ctx;

    this.bgImage = new Image();
    this.bgImage.onload = () => {
      this.bgLoaded = true;
    };
    this.bgImage.src = 'assets/backgrounds/cosmos_bg.png';

    const palette = ['#ffffff', '#7dd3fc', '#f0abfc', '#fde68a'];
    for (let i = 0; i < 65; i++) {
      this.stars.push({
        x: (i * 137.5) % 100 / 100,
        y: ((i * 73.1 + 19) % 100) / 100,
        r: 0.9 + (i % 3) * 0.65,
        phase: i * 0.7,
        color: palette[i % palette.length],
      });
    }

    this.resize();
  }

  public resize(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(320, window.innerWidth);
    this.height = Math.max(320, window.innerHeight);
    this.canvas.width = Math.round(this.width * dpr);
    this.canvas.height = Math.round(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  public render(dt: number, state: SimState): void {
    this.time += dt;
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    // 1. Cosmic Nebula Backdrop
    this.drawBackdrop(ctx);

    // 2. Subtle twinkling vector stars
    for (const s of this.stars) {
      const alpha = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(this.time * 1.8 + s.phase));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x * this.width, s.y * this.height, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 3. Determine Earth center & radius based on responsive layout
    const { cx, cy, radius } = this.computeEarthPlacement(state.screen);

    // Visual progression metrics (0..1)
    const cleanFactor = Math.max(0, Math.min(1, (85 - state.carbon) / 70));
    const lushFactor = Math.max(0, Math.min(1, state.bio / 100));
    const gridFactor = Math.max(0, Math.min(1, (state.cleanPowerShare - 20) / 80));
    const skyhookLvl = state.policyLevels.orbital_skyhook ?? 0;
    const miningLvl = state.policyLevels.asteroid_mining ?? 0;
    const dysonLvl = state.policyLevels.dyson_seed ?? 0;

    // 4. Outer Atmospheric Halo & Orbital Ring (Back half)
    this.drawAtmosphereGlow(ctx, cx, cy, radius, cleanFactor, state.carbon);
    this.drawOrbitalTrack(ctx, cx, cy, radius, state.spaceUnlocked, dysonLvl, true);

    // Back-passing satellites (Dyson swarm & mining probes)
    this.drawOrbitingCraft(ctx, cx, cy, radius, dysonLvl, miningLvl, true);

    // 5. Planet Sphere (Flat Geometric Vector Style)
    this.drawEarthSphere(ctx, cx, cy, radius, cleanFactor, lushFactor, gridFactor, state.carbon);

    // 6. Front half of Orbital Ring, Skyhook Tether & Front Satellites
    this.drawOrbitalTrack(ctx, cx, cy, radius, state.spaceUnlocked, dysonLvl, false);
    if (skyhookLvl > 0) {
      this.drawSkyhook(ctx, cx, cy, radius, skyhookLvl);
    }
    this.drawOrbitingCraft(ctx, cx, cy, radius, dysonLvl, miningLvl, false);
  }

  private drawBackdrop(ctx: CanvasRenderingContext2D): void {
    const grad = ctx.createRadialGradient(
      this.width * 0.5,
      this.height * 0.48,
      20,
      this.width * 0.5,
      this.height * 0.5,
      Math.max(this.width, this.height) * 0.75
    );
    grad.addColorStop(0, '#181040');
    grad.addColorStop(1, '#08051a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);

    if (this.bgLoaded && this.bgImage.naturalWidth > 0) {
      const imgAspect = this.bgImage.naturalWidth / this.bgImage.naturalHeight;
      const viewAspect = this.width / this.height;
      let drawW = this.width;
      let drawH = this.height;
      let ox = 0;
      let oy = 0;
      if (viewAspect > imgAspect) {
        drawH = this.width / imgAspect;
        oy = (this.height - drawH) * 0.5;
      } else {
        drawW = this.height * imgAspect;
        ox = (this.width - drawW) * 0.5;
      }
      ctx.globalAlpha = 0.72;
      ctx.drawImage(this.bgImage, ox, oy, drawW, drawH);
      ctx.globalAlpha = 1;
    }
  }

  private computeEarthPlacement(screen: SimState['screen']): { cx: number; cy: number; radius: number } {
    if (screen === 'title') {
      const r = Math.min(this.width * 0.16, this.height * 0.17);
      return { cx: this.width * 0.5, cy: this.height * 0.25, radius: Math.max(66, Math.min(126, r)) };
    }

    // Phone portrait
    if (this.width <= 700) {
      const r = Math.min(this.width * 0.21, this.height * 0.11);
      return { cx: this.width * 0.5, cy: this.height * 0.34, radius: Math.max(54, r) };
    }

    // Phone landscape (short height)
    if (this.height <= 460) {
      const r = Math.min(this.width * 0.12, this.height * 0.2);
      return { cx: this.width * 0.2, cy: this.height * 0.56, radius: Math.max(46, r) };
    }

    // Desktop & editor pane center stage
    const centerAvailW = Math.max(180, this.width - 700);
    const centerAvailH = Math.max(220, this.height - 200);
    const r = Math.min(centerAvailW * 0.36, centerAvailH * 0.31, 148);
    return {
      cx: this.width * 0.5,
      cy: this.height * 0.54,
      radius: Math.max(74, r),
    };
  }

  private drawAtmosphereGlow(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    cleanFactor: number,
    carbon: number
  ): void {
    const glowR = r * (1.36 + 0.04 * Math.sin(this.time * 2));
    const grad = ctx.createRadialGradient(cx, cy, r * 0.85, cx, cy, glowR);
    if (carbon > 72) {
      grad.addColorStop(0, 'rgba(255, 115, 77, 0.52)');
      grad.addColorStop(0.6, 'rgba(255, 77, 109, 0.2)');
      grad.addColorStop(1, 'rgba(255, 77, 109, 0)');
    } else {
      const cyanA = 0.22 + cleanFactor * 0.38;
      grad.addColorStop(0, `rgba(56, 217, 255, ${cyanA.toFixed(2)})`);
      grad.addColorStop(0.55, `rgba(16, 217, 142, ${(cleanFactor * 0.22).toFixed(2)})`);
      grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    }
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, glowR, 0, Math.PI * 2);
    ctx.fill();
  }

  private drawEarthSphere(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    cleanFactor: number,
    lushFactor: number,
    gridFactor: number,
    carbon: number
  ): void {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();

    // Ocean gradient: shifts from murky slate-blue to vibrant turquoise-cobalt
    const oceanGrad = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
    const topOcean = cleanFactor > 0.5 ? '#1294f2' : '#2a5a8a';
    const botOcean = cleanFactor > 0.5 ? '#0d3b8e' : '#1b2b52';
    oceanGrad.addColorStop(0, topOcean);
    oceanGrad.addColorStop(1, botOcean);
    ctx.fillStyle = oceanGrad;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

    // Stylized geometric continents scrolling smoothly around the globe
    const spin = (this.time * 0.14) % 1;
    const landColor =
      lushFactor > 0.65 ? '#18d48c' : lushFactor > 0.35 ? '#43b574' : '#9c8c58';
    const forestColor = '#0ea96f';

    for (let wrap = -1; wrap <= 1; wrap++) {
      const baseX = cx + (spin + wrap) * r * 2.4 - r * 1.2;

      // Continent 1 (Northern geometric landmass)
      ctx.fillStyle = landColor;
      this.drawRoundedBlob(ctx, baseX - r * 0.35, cy - r * 0.34, r * 0.72, r * 0.34, r * 0.16);
      // Continent 2 (Equatorial landmass)
      this.drawRoundedBlob(ctx, baseX + r * 0.38, cy + r * 0.02, r * 0.64, r * 0.42, r * 0.18);
      // Continent 3 (Southern island band)
      this.drawRoundedBlob(ctx, baseX - r * 0.18, cy + r * 0.42, r * 0.52, r * 0.24, r * 0.12);

      // Lush emerald forest canopies grow as Biosphere rises
      if (lushFactor > 0.45) {
        ctx.fillStyle = forestColor;
        const fScale = (lushFactor - 0.35) * 1.1;
        this.drawRoundedBlob(
          ctx,
          baseX - r * 0.22,
          cy - r * 0.3,
          r * 0.38 * fScale,
          r * 0.15 * fScale,
          r * 0.08
        );
        this.drawRoundedBlob(
          ctx,
          baseX + r * 0.48,
          cy + r * 0.08,
          r * 0.34 * fScale,
          r * 0.18 * fScale,
          r * 0.08
        );
      }

      // Clean Energy Golden Grid Nodes shimmering on the surface
      if (gridFactor > 0.15) {
        ctx.strokeStyle = `rgba(255, 214, 70, ${(0.25 + gridFactor * 0.55).toFixed(2)})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(baseX - r * 0.2, cy - r * 0.26);
        ctx.lineTo(baseX + r * 0.45, cy + r * 0.06);
        ctx.lineTo(baseX - r * 0.05, cy + r * 0.42);
        ctx.stroke();

        ctx.fillStyle = '#fde047';
        const pts = [
          [baseX - r * 0.2, cy - r * 0.26],
          [baseX + r * 0.45, cy + r * 0.06],
          [baseX - r * 0.05, cy + r * 0.42],
        ];
        for (const [px, py] of pts) {
          ctx.beginPath();
          ctx.arc(px, py, 2.8 + gridFactor * 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Polar Ice Caps (shrink if carbon gets too high!)
    const iceScale = Math.max(0.35, 1.05 - (carbon / 100) * 0.65);
    ctx.fillStyle = '#e0f7ff';
    ctx.beginPath();
    ctx.ellipse(cx, cy - r * 0.94, r * 0.58 * iceScale, r * 0.2 * iceScale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx, cy + r * 0.95, r * 0.52 * iceScale, r * 0.18 * iceScale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Crisp flat-vector drifting clouds
    const cloudSpin = (this.time * 0.21) % 1;
    ctx.fillStyle = carbon > 68 ? 'rgba(224, 198, 178, 0.48)' : 'rgba(255, 255, 255, 0.52)';
    for (let wrap = -1; wrap <= 1; wrap++) {
      const bx = cx + (cloudSpin + wrap) * r * 2.6 - r * 1.3;
      this.drawRoundedBlob(ctx, bx - r * 0.1, cy - r * 0.48, r * 0.46, r * 0.1, r * 0.05);
      this.drawRoundedBlob(ctx, bx + r * 0.5, cy + r * 0.24, r * 0.4, r * 0.09, r * 0.045);
    }

    // Smog veil when carbon is high
    if (carbon > 45) {
      const smogAlpha = Math.min(0.42, ((carbon - 45) / 55) * 0.42);
      ctx.fillStyle = `rgba(180, 118, 86, ${smogAlpha.toFixed(2)})`;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    }

    // Crisp geometric day/night crescent shadow
    ctx.fillStyle = 'rgba(11, 7, 36, 0.34)';
    ctx.beginPath();
    ctx.arc(cx + r * 0.32, cy + r * 0.18, r * 1.05, 0, Math.PI * 2);
    ctx.fill();

    // Rim highlight on sunlit edge
    ctx.strokeStyle =
      carbon > 72 ? 'rgba(255, 130, 110, 0.7)' : `rgba(125, 232, 255, ${(0.45 + cleanFactor * 0.5).toFixed(2)})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, r - 1.5, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }

  private drawRoundedBlob(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    rad: number
  ): void {
    const r = Math.min(rad, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.roundRect(x - w * 0.5, y - h * 0.5, w, h, r);
    ctx.fill();
  }

  private drawOrbitalTrack(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    spaceUnlocked: boolean,
    dysonLvl: number,
    backHalf: boolean
  ): void {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.26);

    const rx = r * 1.48;
    const ry = r * 0.44;
    ctx.beginPath();
    if (backHalf) {
      ctx.ellipse(0, 0, rx, ry, 0, Math.PI, Math.PI * 2);
    } else {
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI);
    }

    ctx.strokeStyle = dysonLvl > 0
      ? 'rgba(253, 224, 71, 0.72)'
      : spaceUnlocked
      ? 'rgba(217, 70, 239, 0.55)'
      : 'rgba(125, 211, 252, 0.25)';
    ctx.lineWidth = dysonLvl > 0 ? 2.5 : 1.6;
    ctx.setLineDash(spaceUnlocked ? [] : [6, 6]);
    ctx.stroke();
    ctx.restore();
  }

  private drawSkyhook(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    level: number
  ): void {
    const orbitAngle = this.time * 0.65;
    const tilt = -0.26;
    const rx = r * 1.48;
    const ry = r * 0.44;
    const ox = Math.cos(orbitAngle) * rx;
    const oy = Math.sin(orbitAngle) * ry;
    const px = cx + ox * Math.cos(tilt) - oy * Math.sin(tilt);
    const py = cy + ox * Math.sin(tilt) + oy * Math.cos(tilt);

    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(this.time * 2.2);

    const arm = 12 + level * 4;
    ctx.strokeStyle = '#f0abfc';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-arm, 0);
    ctx.lineTo(arm, 0);
    ctx.stroke();

    // Counterweight hub & catcher tip
    ctx.fillStyle = '#e879f9';
    ctx.beginPath();
    ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(arm, 0, 3.2, 0, Math.PI * 2);
    ctx.arc(-arm, 0, 3.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  private drawOrbitingCraft(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    dysonLvl: number,
    miningLvl: number,
    backHalf: boolean
  ): void {
    const tilt = -0.26;
    const rx = r * 1.48;
    const ry = r * 0.44;

    // Dyson-Swarm Seed golden collector satellites
    const dysonCount = dysonLvl * 3;
    for (let i = 0; i < dysonCount; i++) {
      const a = (this.time * 0.55 + (i / Math.max(1, dysonCount)) * Math.PI * 2) % (Math.PI * 2);
      const isBack = Math.sin(a) < 0;
      if (isBack !== backHalf) continue;

      const ox = Math.cos(a) * rx * 1.08;
      const oy = Math.sin(a) * ry * 1.08;
      const px = cx + ox * Math.cos(tilt) - oy * Math.sin(tilt);
      const py = cy + ox * Math.sin(tilt) + oy * Math.cos(tilt);

      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(a + 0.5);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(-5, -2.5, 10, 5);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(-2, -4, 4, 8);
      ctx.restore();
    }

    // Lunar/Asteroid mining shuttles
    const shuttleCount = miningLvl * 2;
    for (let i = 0; i < shuttleCount; i++) {
      const a = (this.time * -0.42 + (i / Math.max(1, shuttleCount)) * Math.PI * 2 + 1.1) % (Math.PI * 2);
      const normA = a < 0 ? a + Math.PI * 2 : a;
      const isBack = Math.sin(normA) < 0;
      if (isBack !== backHalf) continue;

      const ox = Math.cos(normA) * rx * 0.92;
      const oy = Math.sin(normA) * ry * 0.92;
      const px = cx + ox * Math.cos(tilt) - oy * Math.sin(tilt);
      const py = cy + ox * Math.sin(tilt) + oy * Math.cos(tilt);

      ctx.fillStyle = '#34d399';
      ctx.beginPath();
      ctx.arc(px, py, 3.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
