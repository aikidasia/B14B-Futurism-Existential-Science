import type { HistoryPoint, SimMetrics } from '../types';

export class ChartsRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 420;
  private height = 300;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable for charts canvas');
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

  public render(history: HistoryPoint[], metrics: SimMetrics): void {
    if (this.width < 10 || this.height < 10) this.resize();
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    ctx.clearRect(0, 0, w, h);

    const gap = 14;
    const topH = Math.floor((h - gap) * 0.52);
    const botY = topH + gap;
    const botH = h - botY;

    this.drawSCurvePanel(ctx, 0, 0, w, topH, history, metrics);
    this.drawVitalRatesPanel(ctx, 0, botY, w, botH, history, metrics);
  }

  private drawSCurvePanel(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    history: HistoryPoint[],
    metrics: SimMetrics
  ): void {
    const padL = 42;
    const padR = 14;
    const padT = 22;
    const padB = 20;
    const pw = Math.max(40, w - padL - padR);
    const ph = Math.max(30, h - padT - padB);

    // Header
    ctx.save();
    ctx.font = '700 11px "VarelaRound", sans-serif';
    ctx.fillStyle = '#0F172A';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('Global Equivalent S-Curve (Billions)', x + 4, y + 3);

    ctx.font = '700 11px "SpaceMono", monospace';
    ctx.fillStyle = '#0D9488';
    ctx.textAlign = 'right';
    ctx.fillText(`${metrics.globalEquivB.toFixed(1)}B`, x + w - 4, y + 3);

    // Y range: 0..12B (or higher if exceeded)
    let maxB = 11.5;
    for (const pt of history) maxB = Math.max(maxB, pt.globalEquivB * 1.12);

    const minYear = history[0]?.year ?? 1950;
    const maxYear = Math.max(minYear + 60, history[history.length - 1]?.year ?? minYear + 60);

    const xOf = (yr: number) => x + padL + ((yr - minYear) / Math.max(1, maxYear - minYear)) * pw;
    const yOf = (valB: number) => y + padT + ph - (valB / maxB) * ph;

    // Subtle plot background
    ctx.fillStyle = 'rgba(248, 250, 252, 0.75)';
    ctx.fillRect(x + padL, y + padT, pw, ph);

    // Horizontal grid lines
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.lineWidth = 1;
    ctx.font = '700 9px "SpaceMono", monospace';
    ctx.fillStyle = '#64748B';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (const v of [0, 5, 10]) {
      const py = yOf(v);
      ctx.beginPath();
      ctx.moveTo(x + padL, py);
      ctx.lineTo(x + padL + pw, py);
      ctx.stroke();
      ctx.fillText(`${v}B`, x + padL - 6, py);
    }

    // Dashed ~10B Global Peak Reference Line
    const y10 = yOf(10);
    ctx.save();
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = 'rgba(99, 102, 241, 0.65)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x + padL, y10);
    ctx.lineTo(x + padL + pw, y10);
    ctx.stroke();
    ctx.fillStyle = '#4F46E5';
    ctx.font = '700 9px "VarelaRound", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillText('~10B Global Stabilization Peak', x + padL + 6, y10 - 2);
    ctx.restore();

    // Draw S-curve area + line
    if (history.length >= 2) {
      const grad = ctx.createLinearGradient(0, y + padT, 0, y + padT + ph);
      grad.addColorStop(0, 'rgba(13, 148, 136, 0.28)');
      grad.addColorStop(1, 'rgba(13, 148, 136, 0.02)');

      ctx.beginPath();
      ctx.moveTo(xOf(history[0].year), y + padT + ph);
      for (const pt of history) {
        ctx.lineTo(xOf(pt.year), yOf(pt.globalEquivB));
      }
      ctx.lineTo(xOf(history[history.length - 1].year), y + padT + ph);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.beginPath();
      history.forEach((pt, idx) => {
        const px = xOf(pt.year);
        const py = yOf(pt.globalEquivB);
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.strokeStyle = '#0D9488';
      ctx.lineWidth = 2.5;
      ctx.lineJoin = 'round';
      ctx.stroke();
    }

    // Latest point dot
    const last = history[history.length - 1];
    if (last) {
      const lx = xOf(last.year);
      const ly = yOf(last.globalEquivB);
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(lx, ly, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0D9488';
      ctx.beginPath();
      ctx.arc(lx, ly, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // X-axis years
    ctx.fillStyle = '#64748B';
    ctx.font = '700 9px "SpaceMono", monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(String(minYear), x + padL, y + padT + ph + 4);
    ctx.textAlign = 'right';
    ctx.fillText(String(maxYear), x + padL + pw, y + padT + ph + 4);
    ctx.restore();
  }

  private drawVitalRatesPanel(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    history: HistoryPoint[],
    metrics: SimMetrics
  ): void {
    const padL = 42;
    const padR = 14;
    const padT = 22;
    const padB = 20;
    const pw = Math.max(40, w - padL - padR);
    const ph = Math.max(30, h - padT - padB);

    ctx.save();
    ctx.font = `700 ${w < 290 ? 10 : 11}px "VarelaRound", sans-serif`;
    ctx.fillStyle = '#0F172A';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(w < 300 ? 'Vital Rates' : 'Birth vs. Death Rates (per 1,000)', x + 4, y + 3);

    // Inline mini legend on top right
    ctx.font = `700 ${w < 290 ? 9 : 10}px "VarelaRound", sans-serif`;
    ctx.textAlign = 'right';
    ctx.fillStyle = '#475569';
    ctx.fillText(`● Deaths ${metrics.deathRate.toFixed(0)}`, x + w - 4, y + 3);
    ctx.fillStyle = '#E07A5F';
    ctx.fillText(`● Births ${metrics.birthRate.toFixed(0)}`, x + w - (w < 290 ? 68 : 82), y + 3);

    const minYear = history[0]?.year ?? 1950;
    const maxYear = Math.max(minYear + 60, history[history.length - 1]?.year ?? minYear + 60);
    const maxRate = 50;

    const xOf = (yr: number) => x + padL + ((yr - minYear) / Math.max(1, maxYear - minYear)) * pw;
    const yOf = (r: number) => y + padT + ph - (Math.min(maxRate, Math.max(0, r)) / maxRate) * ph;

    ctx.fillStyle = 'rgba(248, 250, 252, 0.75)';
    ctx.fillRect(x + padL, y + padT, pw, ph);

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.lineWidth = 1;
    ctx.font = '700 9px "SpaceMono", monospace';
    ctx.fillStyle = '#64748B';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (const v of [10, 25, 40]) {
      const py = yOf(v);
      ctx.beginPath();
      ctx.moveTo(x + padL, py);
      ctx.lineTo(x + padL + pw, py);
      ctx.stroke();
      ctx.fillText(String(v), x + padL - 6, py);
    }

    if (history.length >= 2) {
      // Shaded growth gap between birth and death curves
      ctx.beginPath();
      history.forEach((pt, idx) => {
        const px = xOf(pt.year);
        const py = yOf(pt.birthRate);
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      for (let i = history.length - 1; i >= 0; i--) {
        ctx.lineTo(xOf(history[i].year), yOf(history[i].deathRate));
      }
      ctx.closePath();
      ctx.fillStyle = 'rgba(224, 122, 95, 0.14)';
      ctx.fill();

      // Birth Rate line
      ctx.beginPath();
      history.forEach((pt, idx) => {
        const px = xOf(pt.year);
        const py = yOf(pt.birthRate);
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.strokeStyle = '#E07A5F';
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // Death Rate line
      ctx.beginPath();
      history.forEach((pt, idx) => {
        const px = xOf(pt.year);
        const py = yOf(pt.deathRate);
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 2.2;
      ctx.stroke();
    }

    // X-axis years
    ctx.fillStyle = '#64748B';
    ctx.font = '700 9px "SpaceMono", monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(String(minYear), x + padL, y + padT + ph + 4);
    ctx.textAlign = 'right';
    ctx.fillText(String(maxYear), x + padL + pw, y + padT + ph + 4);
    ctx.restore();
  }
}
