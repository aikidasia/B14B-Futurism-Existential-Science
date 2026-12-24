import { TYPICAL_AGING_POINTS } from '../data/content';
import { ACTIVE_THRESHOLD } from '../engine/simulation';
import type { DecadePoint, SimState } from '../types';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  color: string;
}

const COLORS = {
  bgTop: '#FCF9F2',
  bgBottom: '#F2F7F3',
  gridLine: 'rgba(102, 128, 118, 0.14)',
  axisText: '#667B75',
  activeBand: 'rgba(138, 206, 169, 0.13)',
  activeLine: 'rgba(76, 175, 125, 0.45)',
  typicalLine: 'rgba(148, 138, 132, 0.55)',
  vitality: '#E67A63',
  cognition: '#4C91D8',
  mobility: '#4CAF7D',
  healthspan: '#2A5C55',
  healthspanFillTop: 'rgba(92, 184, 152, 0.24)',
  healthspanFillBottom: 'rgba(92, 184, 152, 0.02)',
  previewStroke: '#2A5C55',
};

export class WaveformRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 640;
  private height = 320;
  private dpr = 1;
  private time = 0;
  private animProgress = 1;
  private particles: Particle[] = [];

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not acquire 2D context for waveform canvas');
    }
    this.ctx = ctx;
    this.resize();
  }

  resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    const w = Math.max(280, Math.floor(rect.width || 640));
    const h = Math.max(180, Math.floor(rect.height || 300));
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = w;
    this.height = h;
    this.canvas.width = Math.floor(w * this.dpr);
    this.canvas.height = Math.floor(h * this.dpr);
  }

  triggerDecadePulse(): void {
    this.animProgress = 0;
    this.spawnBurst(14, ['#E67A63', '#4C91D8', '#4CAF7D', '#F2C166']);
  }

  triggerCelebrationConfetti(): void {
    this.spawnBurst(42, ['#E67A63', '#4C91D8', '#4CAF7D', '#F2C166', '#B388EB']);
  }

  private spawnBurst(count: number, palette: string[]): void {
    for (let i = 0; i < count; i++) {
      const angle = -Math.PI * 0.15 - Math.random() * Math.PI * 0.7;
      const speed = 35 + Math.random() * 90;
      this.particles.push({
        x: this.width * (0.2 + Math.random() * 0.65),
        y: this.height * (0.25 + Math.random() * 0.4),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 20,
        size: 3 + Math.random() * 4.5,
        alpha: 1,
        life: 0,
        maxLife: 1.0 + Math.random() * 1.1,
        color: palette[i % palette.length],
      });
    }
  }

  step(dt: number): void {
    this.time += dt;
    if (this.animProgress < 1) {
      this.animProgress = Math.min(1, this.animProgress + dt * 2.4);
    }
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 65 * dt;
      p.alpha = 1 - p.life / p.maxLife;
    }
  }

  render(state: SimState, preview: DecadePoint | null): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // Background soft gradient
    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, COLORS.bgTop);
    bgGrad.addColorStop(1, COLORS.bgBottom);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    const padLeft = w < 420 ? 36 : 46;
    const padRight = w < 420 ? 16 : 24;
    const padTop = 24;
    const padBottom = 34;
    const plotW = Math.max(120, w - padLeft - padRight);
    const plotH = Math.max(100, h - padTop - padBottom);

    const ageToX = (age: number): number => padLeft + ((age - 20) / 80) * plotW;
    const valToY = (val: number): number => padTop + (1 - val / 100) * plotH;

    // Active Healthspan Zone (>= 65) subtle mint highlight
    const activeTopY = valToY(100);
    const activeBotY = valToY(ACTIVE_THRESHOLD);
    ctx.fillStyle = COLORS.activeBand;
    ctx.fillRect(padLeft, activeTopY, plotW, activeBotY - activeTopY);

    // Horizontal grid lines (20, 40, 65, 80, 100)
    const yTicks = [20, 40, 65, 80, 100];
    ctx.font = w < 420 ? '600 10px "SpaceMono", monospace' : '600 11px "SpaceMono", monospace';
    ctx.textBaseline = 'middle';

    for (const val of yTicks) {
      const y = valToY(val);
      ctx.beginPath();
      ctx.moveTo(padLeft, y);
      ctx.lineTo(padLeft + plotW, y);
      if (val === ACTIVE_THRESHOLD) {
        ctx.strokeStyle = COLORS.activeLine;
        ctx.setLineDash([5, 5]);
        ctx.lineWidth = 1.4;
      } else {
        ctx.strokeStyle = COLORS.gridLine;
        ctx.setLineDash([]);
        ctx.lineWidth = 1;
      }
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = val === ACTIVE_THRESHOLD ? '#388E63' : COLORS.axisText;
      ctx.textAlign = 'right';
      ctx.fillText(String(val), padLeft - 8, y);
    }

    // Active Zone label inside top-right
    ctx.fillStyle = 'rgba(42, 114, 80, 0.72)';
    ctx.font = w < 420 ? '600 10px "VarelaRound", sans-serif' : '600 11px "VarelaRound", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('Active Healthspan Zone (65+)', padLeft + plotW - 6, padTop + 11);

    // Vertical decade ticks (20..100)
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.font = w < 420 ? '600 10px "SpaceMono", monospace' : '600 11px "SpaceMono", monospace';
    for (let age = 20; age <= 100; age += 10) {
      const x = ageToX(age);
      ctx.beginPath();
      ctx.moveTo(x, padTop);
      ctx.lineTo(x, padTop + plotH);
      ctx.strokeStyle =
        age === state.currentAge ? 'rgba(42, 92, 85, 0.25)' : 'rgba(102, 128, 118, 0.08)';
      ctx.lineWidth = age === state.currentAge ? 1.5 : 1;
      ctx.stroke();

      ctx.fillStyle = age === state.currentAge ? '#1F4B45' : COLORS.axisText;
      ctx.fillText(`${age}`, x, padTop + plotH + 8);
    }

    // Typical Aging Curve (dashed baseline)
    const typCoords = TYPICAL_AGING_POINTS.map((p) => ({
      x: ageToX(p.age),
      y: valToY(p.value),
    }));
    this.drawSmoothPath(ctx, typCoords, COLORS.typicalLine, 2, [6, 5]);

    // Label Typical Aging Curve near age 80
    const typ80 = typCoords[6];
    if (typ80) {
      ctx.fillStyle = 'rgba(128, 118, 112, 0.85)';
      ctx.font = w < 420 ? '600 9.5px "VarelaRound", sans-serif' : '600 10.5px "VarelaRound", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Typical Aging', typ80.x, Math.min(padTop + plotH - 12, typ80.y + 12));
    }

    // Build displayed points (with gentle breathing shimmer on current point)
    const waveShimmer = Math.sin(this.time * 2.4) * 0.55;
    const history = state.history;

    if (history.length > 0) {
      const getCoords = (getter: (p: DecadePoint) => number) =>
        history.map((pt, idx) => {
          const isLast = idx === history.length - 1;
          let yVal = getter(pt);
          if (isLast && history.length > 1 && this.animProgress < 1) {
            const prevVal = getter(history[idx - 1]);
            const ease = 1 - Math.pow(1 - this.animProgress, 3);
            yVal = prevVal + (yVal - prevVal) * ease;
          }
          if (isLast) yVal += waveShimmer;
          return { x: ageToX(pt.age), y: valToY(Math.max(0, Math.min(100, yVal))) };
        });

      const hsCoords = getCoords((p) => p.healthspan);
      const vitCoords = getCoords((p) => p.vitality);
      const cogCoords = getCoords((p) => p.cognition);
      const mobCoords = getCoords((p) => p.mobility);

      // Filled area under Healthspan Curve
      if (hsCoords.length >= 2) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(hsCoords[0].x, padTop + plotH);
        ctx.lineTo(hsCoords[0].x, hsCoords[0].y);
        this.traceCatmullRom(ctx, hsCoords, false);
        ctx.lineTo(hsCoords[hsCoords.length - 1].x, padTop + plotH);
        ctx.closePath();
        const fillGrad = ctx.createLinearGradient(0, padTop, 0, padTop + plotH);
        fillGrad.addColorStop(0, COLORS.healthspanFillTop);
        fillGrad.addColorStop(1, COLORS.healthspanFillBottom);
        ctx.fillStyle = fillGrad;
        ctx.fill();
        ctx.restore();
      }

      // Preview dotted segment for next decade (when playing)
      if (preview && state.screen === 'playing') {
        const last = history[history.length - 1];
        const drawPreviewSegment = (
          startVal: number,
          endVal: number,
          color: string,
          lineWidth: number
        ) => {
          const x1 = ageToX(last.age);
          const y1 = valToY(startVal);
          const x2 = ageToX(preview.age);
          const y2 = valToY(endVal);
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          const cx = (x1 + x2) * 0.5;
          ctx.bezierCurveTo(cx, y1, cx, y2, x2, y2);
          ctx.strokeStyle = color;
          ctx.globalAlpha = 0.65;
          ctx.lineWidth = lineWidth;
          ctx.setLineDash([4, 4]);
          ctx.stroke();
          ctx.setLineDash([]);
          // Preview endpoint ring
          ctx.beginPath();
          ctx.arc(x2, y2, lineWidth + 1.5, 0, Math.PI * 2);
          ctx.fillStyle = '#FFFFFF';
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        };

        drawPreviewSegment(last.vitality, preview.vitality, COLORS.vitality, 2);
        drawPreviewSegment(last.cognition, preview.cognition, COLORS.cognition, 2);
        drawPreviewSegment(last.mobility, preview.mobility, COLORS.mobility, 2);
        drawPreviewSegment(last.healthspan, preview.healthspan, COLORS.previewStroke, 3);
      }

      // Draw individual smooth waveforms
      this.drawSmoothPath(ctx, vitCoords, COLORS.vitality, 2.4);
      this.drawSmoothPath(ctx, cogCoords, COLORS.cognition, 2.4);
      this.drawSmoothPath(ctx, mobCoords, COLORS.mobility, 2.4);
      // Overall Healthspan Curve on top (bold crisp line)
      this.drawSmoothPath(ctx, hsCoords, COLORS.healthspan, 3.6);

      // Draw decade node dots on Healthspan curve
      for (let i = 0; i < hsCoords.length; i++) {
        const pt = hsCoords[i];
        const isCurrent = i === hsCoords.length - 1;
        if (isCurrent) {
          // Soft pulsing halo
          const pulse = 8 + Math.sin(this.time * 3.5) * 3;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pulse, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(76, 175, 125, 0.22)';
          ctx.fill();
        }
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, isCurrent ? 5.5 : 3.8, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.strokeStyle = COLORS.healthspan;
        ctx.lineWidth = isCurrent ? 2.8 : 2;
        ctx.stroke();
      }
    }

    // Celebratory / milestone particles
    for (const p of this.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  private drawSmoothPath(
    ctx: CanvasRenderingContext2D,
    pts: Array<{ x: number; y: number }>,
    color: string,
    lineWidth: number,
    dash: number[] = []
  ): void {
    if (pts.length === 0) return;
    ctx.save();
    ctx.beginPath();
    if (pts.length === 1) {
      ctx.arc(pts[0].x, pts[0].y, lineWidth, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.restore();
      return;
    }
    this.traceCatmullRom(ctx, pts);
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (dash.length > 0) ctx.setLineDash(dash);
    ctx.stroke();
    ctx.restore();
  }

  private traceCatmullRom(
    ctx: CanvasRenderingContext2D,
    pts: Array<{ x: number; y: number }>,
    moveToFirst = true
  ): void {
    if (moveToFirst) {
      ctx.moveTo(pts[0].x, pts[0].y);
    }
    if (pts.length === 2) {
      ctx.lineTo(pts[1].x, pts[1].y);
      return;
    }
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[Math.min(pts.length - 1, i + 2)];
      const cp1x = p1.x + (p2.x - p0.x) / 6;
      const cp1y = p1.y + (p2.y - p0.y) / 6;
      const cp2x = p2.x - (p3.x - p1.x) / 6;
      const cp2y = p2.y - (p3.y - p1.y) / 6;
      ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, p2.x, p2.y);
    }
  }
}
