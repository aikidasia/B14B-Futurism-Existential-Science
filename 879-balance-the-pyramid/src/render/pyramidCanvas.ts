import type { CohortSlice, SimMetrics } from '../types';

interface Sparkle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

export class PyramidRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private displayMale: number[] = new Array(18).fill(0);
  private displayFemale: number[] = new Array(18).fill(0);
  private initialized = false;
  private sparkles: Sparkle[] = [];
  private width = 400;
  private height = 340;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable for pyramid canvas');
    this.ctx = ctx;
  }

  public resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = rect.width;
    this.height = rect.height;
    const targetW = Math.round(rect.width * dpr);
    const targetH = Math.round(rect.height * dpr);
    if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
      this.canvas.width = targetW;
      this.canvas.height = targetH;
    }
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  public triggerCelebration(color = '#0D9488'): void {
    for (let i = 0; i < 22; i++) {
      const angle = (Math.PI * 2 * i) / 22 + Math.random() * 0.3;
      const speed = 45 + Math.random() * 90;
      this.sparkles.push({
        x: this.width * 0.48,
        y: this.height * 0.5,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 25,
        life: 0,
        maxLife: 0.7 + Math.random() * 0.45,
        color,
        size: 3 + Math.random() * 4,
      });
    }
  }

  public render(cohorts: CohortSlice[], metrics: SimMetrics, dtSec: number): void {
    if (this.width < 10 || this.height < 10) this.resize();
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    ctx.clearRect(0, 0, w, h);

    // Compute percentage of total population for each half-cohort so shape morphing is crystal clear
    let totalPop = 0;
    for (const c of cohorts) totalPop += c.male + c.female;
    totalPop = Math.max(0.01, totalPop);

    const lerpFactor = this.initialized ? Math.min(1, dtSec * 8) : 1;
    let maxHalfPct = 0.065; // Consistent scale so Stage 1 triangle -> Stage 4 rectangle morph is unmistakable
    for (let i = 0; i < 18; i++) {
      const mPct = cohorts[i].male / totalPop;
      const fPct = cohorts[i].female / totalPop;
      this.displayMale[i] += (mPct - this.displayMale[i]) * lerpFactor;
      this.displayFemale[i] += (fPct - this.displayFemale[i]) * lerpFactor;
      maxHalfPct = Math.max(maxHalfPct, this.displayMale[i], this.displayFemale[i]);
    }
    this.initialized = true;
    const scaleMax = Math.max(0.088, maxHalfPct * 1.12);

    const compact = w < 340;
    const padTop = 26;
    const padBottom = 26;
    const padLeft = compact ? 10 : 14;
    const padRight = compact ? 10 : 14;
    const centerGap = compact ? 36 : 46;
    const plotH = Math.max(80, h - padTop - padBottom);
    const centerX = (w - padLeft - padRight) / 2 + padLeft;
    const halfMaxW = Math.max(36, (w - padLeft - padRight - centerGap) / 2);

    // Subtle vertical gridlines (2%, 4%, 6%, 8%)
    ctx.save();
    ctx.strokeStyle = 'rgba(100, 116, 139, 0.14)';
    ctx.lineWidth = 1;
    ctx.font = `700 ${compact ? 9 : 10}px "SpaceMono", monospace`;
    ctx.fillStyle = '#64748B';
    ctx.textAlign = 'center';

    const ticks = [0.02, 0.04, 0.06, 0.08];
    for (const t of ticks) {
      if (t > scaleMax * 0.98) continue;
      const dx = (t / scaleMax) * halfMaxW;
      const lx = centerX - centerGap / 2 - dx;
      const rx = centerX + centerGap / 2 + dx;
      ctx.beginPath();
      ctx.moveTo(lx, padTop);
      ctx.lineTo(lx, h - padBottom);
      ctx.moveTo(rx, padTop);
      ctx.lineTo(rx, h - padBottom);
      ctx.stroke();

      const label = `${Math.round(t * 100)}%`;
      ctx.fillText(label, lx, h - 8);
      ctx.fillText(label, rx, h - 8);
    }

    // Male / Female top headers
    ctx.font = `700 ${compact ? 10 : 11}px "VarelaRound", sans-serif`;
    ctx.fillStyle = '#475569';
    ctx.textAlign = 'right';
    ctx.fillText('MALE', centerX - centerGap / 2 - 8, 15);
    ctx.textAlign = 'left';
    ctx.fillText('FEMALE', centerX + centerGap / 2 + 8, 15);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#64748B';
    ctx.fillText('AGE', centerX, 15);
    ctx.restore();

    // Draw 18 cohort bars from bottom (0-4) to top (85+)
    const rowH = plotH / 18;
    const barGap = Math.max(1.5, rowH * 0.16);
    const barH = Math.max(3, rowH - barGap);

    for (let i = 0; i < 18; i++) {
      const c = cohorts[i];
      const y = h - padBottom - (i + 1) * rowH + barGap / 2;
      const mW = Math.max(2, (this.displayMale[i] / scaleMax) * halfMaxW);
      const fW = Math.max(2, (this.displayFemale[i] / scaleMax) * halfMaxW);

      let maleColor = '#0D9488';
      let femaleColor = '#14B8A6';
      if (c.group === 'youth') {
        maleColor = '#D97706';
        femaleColor = '#F59E0B';
      } else if (c.group === 'senior') {
        maleColor = '#4F46E5';
        femaleColor = '#6366F1';
      }

      // Male bar (extends left from centerGap/2)
      const leftStart = centerX - centerGap / 2 - mW;
      this.drawRoundedBar(ctx, leftStart, y, mW, barH, 3, maleColor);

      // Female bar (extends right from centerGap/2)
      const rightStart = centerX + centerGap / 2;
      this.drawRoundedBar(ctx, rightStart, y, fW, barH, 3, femaleColor);

      // Age label in center column (show every row if tall enough, otherwise every 2nd)
      const showLabel = rowH >= 13 || i % 2 === 0 || i === 17;
      if (showLabel) {
        ctx.fillStyle = c.group === 'youth' ? '#B45309' : c.group === 'senior' ? '#4338CA' : '#334155';
        ctx.font = `700 ${compact ? 9 : 10}px "SpaceMono", monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(c.label, centerX, y + barH / 2 + 0.5);
      }
    }

    // Subtle horizontal dividers separating Youth/Working (between index 2 & 3) and Working/Senior (between index 12 & 13)
    const youthDivY = h - padBottom - 3 * rowH;
    const seniorDivY = h - padBottom - 13 * rowH;
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.22)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padLeft, youthDivY);
    ctx.lineTo(w - padRight, youthDivY);
    ctx.moveTo(padLeft, seniorDivY);
    ctx.lineTo(w - padRight, seniorDivY);
    ctx.stroke();
    ctx.restore();

    // Cohort zone percentage badges on the left edge (subtle, non-overlapping)
    if (!compact) {
      this.drawZoneTag(ctx, padLeft + 2, h - padBottom - 1.5 * rowH, `Youth ${Math.round(metrics.youthPct)}%`, '#B45309', 'rgba(254, 243, 199, 0.88)');
      this.drawZoneTag(ctx, padLeft + 2, h - padBottom - 8 * rowH, `Work ${Math.round(metrics.workingPct)}%`, '#0F766E', 'rgba(204, 251, 241, 0.88)');
      this.drawZoneTag(ctx, padLeft + 2, h - padBottom - 15.5 * rowH, `65+ ${Math.round(metrics.seniorPct)}%`, '#4338CA', 'rgba(224, 231, 255, 0.88)');
    }

    // Update & render celebration sparkles
    if (this.sparkles.length > 0) {
      for (let i = this.sparkles.length - 1; i >= 0; i--) {
        const sp = this.sparkles[i];
        sp.life += dtSec;
        if (sp.life >= sp.maxLife) {
          this.sparkles.splice(i, 1);
          continue;
        }
        sp.x += sp.vx * dtSec;
        sp.y += sp.vy * dtSec;
        sp.vy += 120 * dtSec;
        const alpha = 1 - sp.life / sp.maxLife;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = sp.color;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.size * (0.6 + 0.4 * alpha), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  private drawRoundedBar(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
    color: string
  ): void {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
    ctx.fill();
  }

  private drawZoneTag(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    text: string,
    fg: string,
    bg: string
  ): void {
    ctx.save();
    ctx.font = '700 10px "VarelaRound", sans-serif';
    const tw = ctx.measureText(text).width;
    const pw = tw + 10;
    const ph = 18;
    const ty = y - ph / 2;
    this.drawRoundedBar(ctx, x, ty, pw, ph, 5, bg);
    ctx.fillStyle = fg;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x + 5, y + 0.5);
    ctx.restore();
  }
}
