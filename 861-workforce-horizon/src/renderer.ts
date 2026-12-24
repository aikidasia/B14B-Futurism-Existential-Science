import type { SectorId, SimulationState } from './types';

interface TransitionParticle {
  t: number;
  speed: number;
  fromIdx: number;
  toIdx: number;
  size: number;
  hue: string;
}

interface SectorHitRect {
  id: SectorId;
  x: number;
  y: number;
  w: number;
  h: number;
}

export class DashboardCanvas {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 1280;
  private height = 720;
  private dpr = 1;
  private backdrop: HTMLImageElement | null = null;
  private icons: Partial<Record<SectorId, HTMLImageElement>> = {};
  private particles: TransitionParticle[] = [];
  private hitRects: SectorHitRect[] = [];
  private onSectorClick: (id: SectorId) => void;

  constructor(canvas: HTMLCanvasElement, onSectorClick: (id: SectorId) => void) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize 2D canvas context');
    }
    this.ctx = ctx;
    this.onSectorClick = onSectorClick;

    // Seed worker transition particles
    for (let i = 0; i < 28; i++) {
      this.particles.push({
        t: Math.random(),
        speed: 0.16 + Math.random() * 0.18,
        fromIdx: i % 2, // clerical (0) or creative (1)
        toIdx: 2 + (i % 3), // care (2), craft (3), tech (4)
        size: 2.2 + Math.random() * 2.2,
        hue: i % 3 === 0 ? '#5eead4' : i % 3 === 1 ? '#86efac' : '#fde68a',
      });
    }

    this.resize();
    window.addEventListener('resize', this.handleResize);
    this.canvas.addEventListener('pointerdown', this.handlePointerDown);
  }

  private handleResize = (): void => {
    this.resize();
  };

  private handlePointerDown = (ev: PointerEvent): void => {
    const rect = this.canvas.getBoundingClientRect();
    const x = ev.clientX - rect.left;
    const y = ev.clientY - rect.top;
    for (const hit of this.hitRects) {
      if (x >= hit.x && x <= hit.x + hit.w && y >= hit.y && y <= hit.y + hit.h) {
        this.onSectorClick(hit.id);
        return;
      }
    }
  };

  public resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(320, window.innerWidth);
    this.height = Math.max(240, window.innerHeight);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  public async preloadImages(sectorIconMap: Record<SectorId, string>): Promise<void> {
    const loadImg = (src: string): Promise<HTMLImageElement | null> =>
      new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = src;
      });

    const [bg, ...loadedIcons] = await Promise.all([
      loadImg('assets/backgrounds/civic_backdrop.png'),
      ...(Object.entries(sectorIconMap) as Array<[SectorId, string]>).map(async ([id, path]) => ({
        id,
        img: await loadImg(path),
      })),
    ]);

    this.backdrop = bg;
    for (const entry of loadedIcons) {
      if (entry.img) {
        this.icons[entry.id] = entry.img;
      }
    }
  }

  public render(state: SimulationState, dt: number): void {
    const ctx = this.ctx;
    const W = this.width;
    const H = this.height;
    const time = state.elapsedSeconds;

    ctx.clearRect(0, 0, W, H);

    // 1. Illustrated civic twilight backdrop (cover-scaled & darkened for high contrast)
    if (this.backdrop) {
      const img = this.backdrop;
      const scale = Math.max(W / img.width, H / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      ctx.save();
      ctx.globalAlpha = 0.56;
      ctx.drawImage(img, (W - dw) * 0.5, (H - dh) * 0.5, dw, dh);
      ctx.restore();
    }

    // Atmospheric navy vignette overlay
    const bgGrad = ctx.createRadialGradient(W * 0.5, H * 0.48, H * 0.12, W * 0.5, H * 0.5, Math.max(W, H) * 0.76);
    bgGrad.addColorStop(0, 'rgba(11, 26, 44, 0.36)');
    bgGrad.addColorStop(1, 'rgba(6, 13, 24, 0.84)');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Compute safe ribbon viewport between Top HUD and Bottom Policy Deck
    const compactH = H < 480;
    const compactW = W < 900;
    const topSafe = state.screen === 'title' ? H * 0.14 : compactH ? 62 : 94;
    const bottomSafe = state.screen === 'title' ? H * 0.14 : compactH ? 96 : 138;
    const leftMargin = compactW ? 16 : 28;
    const rightBadgeWidth = state.screen === 'title' ? leftMargin : compactW ? 158 : 234;
    const plotX0 = leftMargin;
    const plotX1 = Math.max(plotX0 + 180, W - rightBadgeWidth - 14);
    const plotW = plotX1 - plotX0;
    const plotY0 = topSafe + (state.activeEvent && state.screen === 'playing' ? (compactH ? 34 : 46) : 6);
    const plotY1 = Math.max(plotY0 + 110, H - bottomSafe - 8);
    const plotH = plotY1 - plotY0;

    // 2. Subtle architectural quarter grid
    ctx.save();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.11)';
    ctx.lineWidth = 1;
    const gridCols = 6;
    for (let i = 0; i <= gridCols; i++) {
      const gx = plotX0 + (plotW * i) / gridCols;
      ctx.beginPath();
      ctx.moveTo(gx, plotY0);
      ctx.lineTo(gx, plotY1);
      ctx.stroke();
    }
    ctx.restore();

    // Axis captions
    if (state.screen === 'playing') {
      ctx.save();
      ctx.font = `600 ${compactH ? 10 : 11}px ChakraPetch, sans-serif`;
      ctx.fillStyle = 'rgba(148, 163, 184, 0.65)';
      ctx.textAlign = 'left';
      ctx.fillText('WORKFORCE FLOW HISTORY', plotX0, plotY0 - 6);
      ctx.textAlign = 'right';
      ctx.fillText('LIVE SECTOR PULSE', plotX1, plotY0 - 6);
      ctx.restore();
    }

    // 3. Draw 5 Shifting Job-Sector Ribbons (Stacked Streamgraph with Pulse Ripples!)
    const sectors = state.sectors;
    const sampleCount = sectors[0]?.history.length ?? 2;
    const ribbonGap = compactH ? 4 : 7;
    const usableH = plotH - ribbonGap * (sectors.length - 1);

    // Precompute vertical stack bounds for every sample index
    const topYs: number[][] = sectors.map(() => new Array(sampleCount).fill(0));
    const botYs: number[][] = sectors.map(() => new Array(sampleCount).fill(0));

    for (let k = 0; k < sampleCount; k++) {
      const xNorm = k / Math.max(1, sampleCount - 1);
      let cursorY = plotY0;
      for (let sIdx = 0; sIdx < sectors.length; sIdx++) {
        const sec = sectors[sIdx];
        const pt = sec.history[k] ?? { share: sec.workforceShare, stability: sec.stability };
        const h = (pt.share / 100) * usableH;

        // Harmonic upward ripple when stability is rising/green, or tense tremor when stressed!
        const pulse = sec.pulseEnergy;
        let ripple = 0;
        if (state.screen === 'title') {
          ripple = Math.sin(xNorm * Math.PI * 2.8 - time * 1.6 + sIdx * 1.1) * 5.5;
        } else if (pulse > 0.08) {
          // Smooth upward-traveling emerald wave ripple
          ripple = -Math.sin(xNorm * Math.PI * 3.2 - time * 3.4 + sIdx * 0.9) * (3.2 * pulse) - 1.5 * pulse;
        } else if (pulse < -0.08) {
          // Urgent disruption oscillation
          ripple = Math.sin(xNorm * Math.PI * 5.0 - time * 6.5 + sIdx) * (3.6 * Math.abs(pulse));
        } else {
          // Gentle ambient breathing
          ripple = Math.sin(xNorm * Math.PI * 2.2 - time * 1.4 + sIdx * 1.2) * 1.4;
        }

        topYs[sIdx][k] = cursorY + ripple;
        botYs[sIdx][k] = cursorY + h + ripple;
        cursorY += h + ribbonGap;
      }
    }

    this.hitRects = [];
    const rightCentersY: number[] = [];

    for (let sIdx = 0; sIdx < sectors.length; sIdx++) {
      const sec = sectors[sIdx];
      const pulse = sec.pulseEnergy;
      const isSelected = state.selectedSectorId === sec.id;
      const isPositive = pulse > 0.12;
      const isStressed = pulse < -0.12;

      // Build ribbon polygon path
      ctx.save();
      ctx.beginPath();
      for (let k = 0; k < sampleCount; k++) {
        const x = plotX0 + (plotW * k) / Math.max(1, sampleCount - 1);
        const y = topYs[sIdx][k];
        if (k === 0) {
          ctx.moveTo(x, y);
        } else {
          const prevX = plotX0 + (plotW * (k - 1)) / Math.max(1, sampleCount - 1);
          const midX = (prevX + x) * 0.5;
          ctx.quadraticCurveTo(prevX, topYs[sIdx][k - 1], midX, (topYs[sIdx][k - 1] + y) * 0.5);
          if (k === sampleCount - 1) ctx.lineTo(x, y);
        }
      }
      for (let k = sampleCount - 1; k >= 0; k--) {
        const x = plotX0 + (plotW * k) / Math.max(1, sampleCount - 1);
        const y = botYs[sIdx][k];
        if (k === sampleCount - 1) {
          ctx.lineTo(x, y);
        } else {
          const nextX = plotX0 + (plotW * (k + 1)) / Math.max(1, sampleCount - 1);
          const midX = (nextX + x) * 0.5;
          ctx.quadraticCurveTo(nextX, botYs[sIdx][k + 1], midX, (botYs[sIdx][k + 1] + y) * 0.5);
          if (k === 0) ctx.lineTo(x, y);
        }
      }
      ctx.closePath();

      // Fill gradient reflects sector identity + live pulse state
      const grad = ctx.createLinearGradient(plotX0, 0, plotX1, 0);
      if (isStressed) {
        const stressPulse = 0.5 + 0.5 * Math.sin(time * 7.2);
        grad.addColorStop(0, `${sec.color}55`);
        grad.addColorStop(0.6, `rgba(249, 115, 22, ${0.42 + stressPulse * 0.18})`);
        grad.addColorStop(1, `rgba(251, 113, 133, ${0.55 + stressPulse * 0.22})`);
      } else if (isPositive) {
        const greenGlow = 0.5 + 0.5 * Math.sin(time * 3.2 - sIdx);
        grad.addColorStop(0, `${sec.color}48`);
        grad.addColorStop(0.55, `${sec.color}72`);
        grad.addColorStop(1, `rgba(34, 197, 94, ${0.48 + greenGlow * 0.2 * pulse})`);
      } else {
        grad.addColorStop(0, `${sec.color}40`);
        grad.addColorStop(1, `${sec.color}78`);
      }

      ctx.fillStyle = grad;
      if (isPositive) {
        ctx.shadowColor = 'rgba(34, 197, 94, 0.55)';
        ctx.shadowBlur = 14 * pulse;
      } else if (isStressed) {
        ctx.shadowColor = 'rgba(251, 113, 133, 0.65)';
        ctx.shadowBlur = 16 * Math.abs(pulse);
      }
      ctx.fill();

      // Luminous top edge rim stroke
      ctx.shadowBlur = 0;
      ctx.lineWidth = isSelected ? 2.6 : 1.6;
      ctx.strokeStyle = isStressed
        ? '#fb7185'
        : isPositive
        ? '#4ade80'
        : sec.glowColor;
      ctx.stroke();

      // Traveling upward stability ripple highlight inside thriving ribbons
      if (isPositive) {
        const wavePhase = (time * 0.42 + sIdx * 0.21) % 1;
        const wx = plotX0 + plotW * wavePhase;
        const sampleIdx = Math.min(sampleCount - 1, Math.floor(wavePhase * (sampleCount - 1)));
        const cy = (topYs[sIdx][sampleIdx] + botYs[sIdx][sampleIdx]) * 0.5;
        const rh = Math.max(8, botYs[sIdx][sampleIdx] - topYs[sIdx][sampleIdx]);
        const rGrad = ctx.createRadialGradient(wx, cy, 2, wx, cy, rh * 1.4);
        rGrad.addColorStop(0, `rgba(134, 239, 172, ${0.38 * pulse})`);
        rGrad.addColorStop(1, 'rgba(34, 197, 94, 0)');
        ctx.fillStyle = rGrad;
        ctx.fill();
      }

      ctx.restore();

      // Track right-edge center for transition particles & sector badge
      const rightTop = topYs[sIdx][sampleCount - 1];
      const rightBot = botYs[sIdx][sampleCount - 1];
      const rightMid = (rightTop + rightBot) * 0.5;
      rightCentersY.push(rightMid);

      // 4. Right-edge Raster Sector Emblem + Compact Stability Pill
      if (state.screen === 'playing') {
        const badgeX = plotX1 + 10;
        const badgeW = W - badgeX - 10;
        const badgeH = Math.max(compactH ? 34 : 44, Math.min(54, rightBot - rightTop + 6));
        const badgeY = clampNum(rightMid - badgeH * 0.5, plotY0, plotY1 - badgeH);

        this.hitRects.push({ id: sec.id, x: badgeX, y: badgeY, w: badgeW, h: badgeH });

        ctx.save();
        ctx.fillStyle = isSelected
          ? 'rgba(20, 48, 74, 0.96)'
          : 'rgba(10, 22, 37, 0.86)';
        ctx.strokeStyle = isStressed
          ? 'rgba(251, 113, 133, 0.85)'
          : isPositive
          ? 'rgba(74, 222, 128, 0.72)'
          : 'rgba(148, 163, 184, 0.3)';
        ctx.lineWidth = isSelected ? 2 : 1.2;
        this.roundRect(ctx, badgeX, badgeY, badgeW, badgeH, 10);
        ctx.fill();
        ctx.stroke();

        // Draw raster hexagon icon
        const iconSize = compactH ? 26 : 34;
        const iconImg = this.icons[sec.id];
        if (iconImg) {
          ctx.drawImage(iconImg, badgeX + 6, badgeY + (badgeH - iconSize) * 0.5, iconSize, iconSize);
        }

        // Sector name & live readout
        const textX = badgeX + iconSize + 12;
        ctx.fillStyle = '#f8fafc';
        ctx.font = `700 ${compactW ? 11.5 : 13}px ChakraPetch, sans-serif`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(compactW ? sec.shortName : sec.name, textX, badgeY + badgeH * 0.34);

        const stabColor = sec.stability >= 66 ? '#4ade80' : sec.stability < 48 ? '#fb7185' : '#fcd34d';
        ctx.fillStyle = stabColor;
        ctx.font = `600 ${compactW ? 10.5 : 11.5}px VarelaRound, sans-serif`;
        ctx.fillText(
          `${Math.round(sec.workforceShare)}% jobs • ${Math.round(sec.stability)} stab`,
          textX,
          badgeY + badgeH * 0.7,
        );
        ctx.restore();
      }
    }

    // 5. Reskilling Worker Transition Particle Arcs (flowing from automating sectors to thriving sectors!)
    const reskillIntensity = state.policies.reskillingFunding / 100;
    const activeParticleCount = Math.floor(6 + reskillIntensity * 22);
    const speedMult = state.paused ? 0.15 : state.speed;

    ctx.save();
    for (let i = 0; i < activeParticleCount && i < this.particles.length; i++) {
      const p = this.particles[i];
      p.t = (p.t + dt * p.speed * (0.6 + reskillIntensity) * speedMult) % 1;
      const yStart = rightCentersY[p.fromIdx] ?? plotY0 + plotH * 0.2;
      const yEnd = rightCentersY[p.toIdx] ?? plotY0 + plotH * 0.7;

      const xStart = plotX0 + plotW * 0.32;
      const xEnd = plotX1 - 6;
      const ctrlX = (xStart + xEnd) * 0.55;
      const ctrlY = (yStart + yEnd) * 0.5 - 22;

      const inv = 1 - p.t;
      const px = inv * inv * xStart + 2 * inv * p.t * ctrlX + p.t * p.t * xEnd;
      const py = inv * inv * yStart + 2 * inv * p.t * ctrlY + p.t * p.t * yEnd;

      ctx.globalAlpha = Math.sin(p.t * Math.PI) * (0.45 + reskillIntensity * 0.5);
      ctx.fillStyle = p.hue;
      ctx.shadowColor = p.hue;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(px, py, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 6. Celebratory radial shockwave when Emergency Grant or Milestone fires!
    const sinceGrant = time - state.lastGrantTime;
    if (sinceGrant >= 0 && sinceGrant < 1.2) {
      const prog = sinceGrant / 1.2;
      ctx.save();
      ctx.strokeStyle = `rgba(74, 222, 128, ${0.75 * (1 - prog)})`;
      ctx.lineWidth = 4 * (1 - prog * 0.6);
      ctx.beginPath();
      ctx.arc(plotX0 + plotW * 0.5, plotY0 + plotH * 0.5, 40 + prog * Math.max(plotW, plotH) * 0.6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  private roundRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
  ): void {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  public dispose(): void {
    window.removeEventListener('resize', this.handleResize);
    this.canvas.removeEventListener('pointerdown', this.handlePointerDown);
  }
}

function clampNum(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}
