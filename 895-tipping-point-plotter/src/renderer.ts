import { ECOSYSTEM_MILESTONES, evalExponential, evalLinear } from './data';
import type {
  GameRuntimeState,
  LayoutMetrics,
  MilestoneId,
  PlotRect,
  ScenarioConfig,
} from './types';

interface LilyPadSpec {
  /** Normalized angle and radius within the pond (r > 1 overflows the rim) */
  angle: number;
  radius: number;
  size: number;
  notchAngle: number;
  shade: number;
  /** Threshold fraction (0..1.25) at which this pad appears */
  appearAt: number;
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/** Deterministic pseudo-random generator for stable lily pad positions */
function seededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export class PlotterRenderer {
  private pads: LilyPadSpec[] = [];

  constructor() {
    this.initLilyPads();
  }

  private initLilyPads(): void {
    const rand = seededRandom(8952026);
    const totalPads = 135;
    this.pads = [];

    for (let i = 0; i < totalPads; i++) {
      const frac = i / (totalPads - 1);
      // Golden-angle spiral distribution so pads fill organically from center outward,
      // and the last ~20% spill over the pond rim (radius 0.96 .. 1.24)
      const goldenAngle = i * 2.39996323 + (rand() - 0.5) * 0.25;
      const baseR =
        frac <= 0.82
          ? Math.sqrt(frac / 0.82) * 0.92
          : 0.94 + ((frac - 0.82) / 0.18) * 0.3;
      this.pads.push({
        angle: goldenAngle,
        radius: baseR,
        size: 0.085 + rand() * 0.065,
        notchAngle: rand() * Math.PI * 2,
        shade: rand(),
        appearAt: frac * 1.18,
      });
    }
  }

  public computeLayout(
    width: number,
    height: number,
    topClearance: number,
    bottomClearance: number
  ): LayoutMetrics {
    const padX = width < 640 ? 10 : 18;
    const gap = width < 640 ? 10 : 14;
    const availTop = Math.max(12, topClearance);
    const availBottom = Math.max(12, bottomClearance);
    const availH = Math.max(180, height - availTop - availBottom);
    const availW = Math.max(240, width - padX * 2);

    const isPortrait = width < height * 1.05;

    let plotPanel: PlotRect;
    let pondPanel: PlotRect;

    if (isPortrait) {
      const pondH = Math.round(availH * 0.39);
      const plotH = Math.max(150, availH - pondH - gap);
      pondPanel = { x: padX, y: availTop, w: availW, h: pondH };
      plotPanel = { x: padX, y: availTop + pondH + gap, w: availW, h: plotH };
    } else {
      const plotW = Math.round((availW - gap) * 0.6);
      const pondW = availW - gap - plotW;
      plotPanel = { x: padX, y: availTop, w: plotW, h: availH };
      pondPanel = { x: padX + plotW + gap, y: availTop, w: pondW, h: availH };
    }

    const leftAxisPad = width < 640 ? 48 : 58;
    const rightAxisPad = width < 640 ? 16 : 24;
    const topPlotPad = width < 640 ? 34 : 42;
    const bottomPlotPad = width < 640 ? 34 : 40;

    const plotInner: PlotRect = {
      x: plotPanel.x + leftAxisPad,
      y: plotPanel.y + topPlotPad,
      w: Math.max(100, plotPanel.w - leftAxisPad - rightAxisPad),
      h: Math.max(80, plotPanel.h - topPlotPad - bottomPlotPad),
    };

    return { width, height, isPortrait, plotPanel, plotInner, pondPanel };
  }

  public xToCanvas(scenario: ScenarioConfig, plot: PlotRect, x: number): number {
    const t = (x - scenario.xMin) / (scenario.xMax - scenario.xMin);
    return plot.x + clamp(t, 0, 1) * plot.w;
  }

  public canvasToX(scenario: ScenarioConfig, plot: PlotRect, px: number): number {
    const t = clamp((px - plot.x) / plot.w, 0, 1);
    return Math.round(scenario.xMin + t * (scenario.xMax - scenario.xMin));
  }

  public yToCanvas(
    scenario: ScenarioConfig,
    plot: PlotRect,
    val: number,
    scaleMorph: number
  ): number {
    const linNorm = clamp(val / scenario.yMax, 0, 1.08);
    const logMin = Math.log10(scenario.yLogMin);
    const logMax = Math.log10(scenario.yMax);
    const clampedVal = Math.max(val, scenario.yLogMin * 0.85);
    const logNorm = clamp((Math.log10(clampedVal) - logMin) / (logMax - logMin), 0, 1.08);
    const norm = lerp(linNorm, logNorm, scaleMorph);
    return plot.y + plot.h - norm * plot.h;
  }

  public render(
    ctx: CanvasRenderingContext2D,
    layout: LayoutMetrics,
    scenario: ScenarioConfig,
    state: GameRuntimeState,
    elapsedSec: number,
    pulseAlpha: number
  ): void {
    const { width, height } = layout;

    // 1. Deep Emerald-Slate Background with subtle radial vignette
    const bgGrad = ctx.createRadialGradient(
      width * 0.5,
      height * 0.35,
      40,
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * 0.85
    );
    bgGrad.addColorStop(0, '#0b2621');
    bgGrad.addColorStop(0.55, '#061714');
    bgGrad.addColorStop(1, '#030c0a');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Subtle ambient radar background grid lines
    ctx.save();
    ctx.strokeStyle = 'rgba(52, 245, 165, 0.035)';
    ctx.lineWidth = 1;
    const bgStep = 48;
    for (let gx = bgStep; gx < width; gx += bgStep) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, height);
      ctx.stroke();
    }
    for (let gy = bgStep; gy < height; gy += bgStep) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(width, gy);
      ctx.stroke();
    }
    ctx.restore();

    // 2. Render Coordinate Radar Plotter Panel
    this.renderPlotPanel(ctx, layout, scenario, state, elapsedSec, pulseAlpha);

    // 3. Render Live Emerald Pond & Ecosystem Panel
    this.renderPondPanel(ctx, layout, scenario, state, elapsedSec);
  }

  private drawPanelFrame(ctx: CanvasRenderingContext2D, rect: PlotRect, title: string, rightTag?: string): void {
    ctx.save();
    this.roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 16);
    const panelGrad = ctx.createLinearGradient(rect.x, rect.y, rect.x, rect.y + rect.h);
    panelGrad.addColorStop(0, 'rgba(8, 30, 25, 0.88)');
    panelGrad.addColorStop(1, 'rgba(4, 18, 15, 0.92)');
    ctx.fillStyle = panelGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(52, 245, 165, 0.28)';
    ctx.lineWidth = 1.25;
    ctx.stroke();

    // Corner radar brackets
    const b = 12;
    ctx.strokeStyle = 'rgba(52, 245, 165, 0.65)';
    ctx.lineWidth = 2;
    // Top-left
    ctx.beginPath();
    ctx.moveTo(rect.x + 1, rect.y + b + 6);
    ctx.lineTo(rect.x + 1, rect.y + 6);
    ctx.quadraticCurveTo(rect.x + 1, rect.y + 1, rect.x + 6, rect.y + 1);
    ctx.lineTo(rect.x + b + 6, rect.y + 1);
    ctx.stroke();
    // Top-right
    ctx.beginPath();
    ctx.moveTo(rect.x + rect.w - b - 6, rect.y + 1);
    ctx.lineTo(rect.x + rect.w - 6, rect.y + 1);
    ctx.quadraticCurveTo(rect.x + rect.w - 1, rect.y + 1, rect.x + rect.w - 1, rect.y + 6);
    ctx.lineTo(rect.x + rect.w - 1, rect.y + b + 6);
    ctx.stroke();

    // Panel Header Label
    ctx.font = '700 12px "ChakraPetch", sans-serif';
    ctx.fillStyle = '#6ee7b7';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(title.toUpperCase(), rect.x + 14, rect.y + 17);

    if (rightTag) {
      ctx.font = '700 11px "ChakraPetch", sans-serif';
      ctx.fillStyle = '#99d5c0';
      ctx.textAlign = 'right';
      ctx.fillText(rightTag, rect.x + rect.w - 14, rect.y + 17);
    }

    ctx.restore();
  }

  private renderPlotPanel(
    ctx: CanvasRenderingContext2D,
    layout: LayoutMetrics,
    scenario: ScenarioConfig,
    state: GameRuntimeState,
    elapsedSec: number,
    pulseAlpha: number
  ): void {
    const { plotPanel, plotInner } = layout;
    const scaleLabel = state.scaleMorph > 0.5 ? 'LOGARITHMIC Y-AXIS' : 'LINEAR Y-AXIS';
    this.drawPanelFrame(ctx, plotPanel, 'Coordinate Radar Plotter', scaleLabel);

    ctx.save();

    // Plot interior subtle backdrop
    ctx.fillStyle = 'rgba(3, 14, 12, 0.55)';
    ctx.fillRect(plotInner.x, plotInner.y, plotInner.w, plotInner.h);

    // Draw Y-axis gridlines & labels (crossfade between linear and log ticks)
    this.drawYGrid(ctx, scenario, plotInner, state.scaleMorph);

    // Draw X-axis gridlines & labels
    this.drawXGrid(ctx, scenario, plotInner);

    // Target Threshold Line (Dashed Gold/Emerald)
    const targetPy = this.yToCanvas(scenario, plotInner, scenario.targetY, state.scaleMorph);
    if (targetPy >= plotInner.y - 4 && targetPy <= plotInner.y + plotInner.h + 4) {
      ctx.save();
      ctx.setLineDash([7, 6]);
      ctx.strokeStyle = 'rgba(252, 211, 77, 0.82)';
      ctx.lineWidth = 1.75;
      ctx.beginPath();
      ctx.moveTo(plotInner.x, targetPy);
      ctx.lineTo(plotInner.x + plotInner.w, targetPy);
      ctx.stroke();
      ctx.setLineDash([]);

      // Threshold pill label
      const label = `Target: ${scenario.formatY(scenario.targetY)}`;
      ctx.font = '700 11px "ChakraPetch", sans-serif';
      const tw = ctx.measureText(label).width + 14;
      const lx = plotInner.x + 8;
      const ly = clamp(targetPy - 12, plotInner.y + 12, plotInner.y + plotInner.h - 14);
      this.roundRect(ctx, lx, ly - 10, tw, 20, 6);
      ctx.fillStyle = 'rgba(18, 28, 12, 0.92)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(252, 211, 77, 0.7)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = '#fde68a';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, lx + 7, ly);
      ctx.restore();
    }

    // Determine how far to draw the curves
    const isTitleDemo = state.screen === 'title';
    const drawMaxX = isTitleDemo
      ? ((elapsedSec * 5.2) % (scenario.xMax + 5))
      : state.simulating || state.simFinished
      ? state.simCurrentX
      : scenario.xMin + (scenario.xMax - scenario.xMin) * 0.14; // Subtle early hint segment

    // Clip curves to plot inner area
    ctx.save();
    ctx.beginPath();
    ctx.rect(plotInner.x, plotInner.y - 6, plotInner.w, plotInner.h + 12);
    ctx.clip();

    // Linear Comparison Line (Coral/Amber)
    this.drawCurve(
      ctx,
      scenario,
      plotInner,
      state.scaleMorph,
      isTitleDemo || state.simulating || state.simFinished ? Math.min(drawMaxX, scenario.xMax) : scenario.xMax,
      (x) => evalLinear(scenario, x),
      '#fb923c',
      'rgba(251, 146, 60, 0.08)',
      2.2,
      true
    );

    // Exponential Curve (Glowing Emerald)
    this.drawCurve(
      ctx,
      scenario,
      plotInner,
      state.scaleMorph,
      Math.min(drawMaxX, scenario.xMax),
      (x) => evalExponential(scenario, x),
      '#34f5a5',
      'rgba(52, 245, 165, 0.16)',
      3.2,
      false
    );

    // Radar sweep dot at current simulation tip
    const clampedDrawX = clamp(drawMaxX, scenario.xMin, scenario.xMax);
    const tipY = evalExponential(scenario, clampedDrawX);
    const tipPx = this.xToCanvas(scenario, plotInner, clampedDrawX);
    const tipPy = this.yToCanvas(scenario, plotInner, tipY, state.scaleMorph);

    if (isTitleDemo || state.simulating || state.simFinished) {
      // Glowing pulse halo
      const haloR = 10 + Math.sin(elapsedSec * 7) * 3;
      const glow = ctx.createRadialGradient(tipPx, tipPy, 1, tipPx, tipPy, haloR * 2);
      glow.addColorStop(0, 'rgba(52, 245, 165, 0.95)');
      glow.addColorStop(0.5, 'rgba(52, 245, 165, 0.35)');
      glow.addColorStop(1, 'rgba(52, 245, 165, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(tipPx, tipPy, haloR * 2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ecfdf5';
      ctx.beginPath();
      ctx.arc(tipPx, tipPy, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore(); // end clip

    // Interactive Player Prediction Crosshair & Pin (during gameplay)
    if (!isTitleDemo) {
      const guessPx = this.xToCanvas(scenario, plotInner, state.player.predictionX);
      ctx.save();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.78)';
      ctx.lineWidth = 1.8;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(guessPx, plotInner.y);
      ctx.lineTo(guessPx, plotInner.y + plotInner.h);
      ctx.stroke();
      ctx.setLineDash([]);

      // Target intersection pin
      const pinR = 8 + Math.sin(elapsedSec * 4) * 1.5;
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(guessPx, targetPy, pinR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#0ea5e9';
      ctx.beginPath();
      ctx.arc(guessPx, targetPy, 4.5, 0, Math.PI * 2);
      ctx.fill();

      // Floating Guess Pill above pin
      const guessLabel = `${scenario.unitSingular} ${state.player.predictionX}`;
      ctx.font = '700 12px "ChakraPetch", sans-serif';
      const gw = ctx.measureText(guessLabel).width + 14;
      const gx = clamp(guessPx - gw / 2, plotInner.x + 2, plotInner.x + plotInner.w - gw - 2);
      const gy = clamp(targetPy - 30, plotInner.y + 4, plotInner.y + plotInner.h - 26);
      this.roundRect(ctx, gx, gy, gw, 22, 7);
      ctx.fillStyle = 'rgba(7, 36, 48, 0.94)';
      ctx.fill();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.25;
      ctx.stroke();
      ctx.fillStyle = '#e0f2fe';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(guessLabel, gx + gw / 2, gy + 11);

      // Tutorial Tap/Drag hint pill before simulating
      if (scenario.isTutorial && !state.simulating && !state.simFinished) {
        const isNarrow = plotInner.w < 460;
        const hintText = isNarrow
          ? 'Tap or drag grid to predict'
          : 'Tap or drag on the grid to place your prediction';
        ctx.font = '400 12px "VarelaRound", sans-serif';
        const hw = ctx.measureText(hintText).width + 20;
        const hx = plotInner.x + (plotInner.w - hw) / 2;
        const hy = isNarrow ? plotInner.y + plotInner.h - 34 : plotInner.y + 10;
        this.roundRect(ctx, hx, hy, hw, 24, 12);
        ctx.fillStyle = 'rgba(8, 38, 30, 0.88)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(52, 245, 165, 0.55)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = '#ecfdf5';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(hintText, plotInner.x + plotInner.w / 2, hy + 12);
      }

      // True Tipping Point Reveal Marker once crossed
      if ((state.simulating || state.simFinished) && state.simCurrentX >= scenario.trueTippingX) {
        const truePx = this.xToCanvas(scenario, plotInner, scenario.trueTippingX);

        // Expanding radar pulse ring
        if (pulseAlpha > 0.01) {
          ctx.strokeStyle = `rgba(52, 245, 165, ${pulseAlpha.toFixed(2)})`;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(truePx, targetPy, 10 + (1 - pulseAlpha) * 38, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Solid emerald-gold diamond marker
        ctx.fillStyle = '#34f5a5';
        ctx.strokeStyle = '#031510';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(truePx, targetPy - 9);
        ctx.lineTo(truePx + 9, targetPy);
        ctx.lineTo(truePx, targetPy + 9);
        ctx.lineTo(truePx - 9, targetPy);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Actual label pill
        const actualLabel = `Actual: ${scenario.unitSingular} ${scenario.trueTippingX}`;
        ctx.font = '700 11px "ChakraPetch", sans-serif';
        const aw = ctx.measureText(actualLabel).width + 14;
        const ax = clamp(truePx - aw / 2, plotInner.x + 2, plotInner.x + plotInner.w - aw - 2);
        const ay = clamp(targetPy + 14, plotInner.y + 4, plotInner.y + plotInner.h - 24);
        this.roundRect(ctx, ax, ay, aw, 20, 6);
        ctx.fillStyle = 'rgba(5, 34, 24, 0.95)';
        ctx.fill();
        ctx.strokeStyle = '#34f5a5';
        ctx.lineWidth = 1.25;
        ctx.stroke();
        ctx.fillStyle = '#34f5a5';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(actualLabel, ax + aw / 2, ay + 10);
      }

      ctx.restore();
    }

    // Compact Curve Legend in top-right of plotInner
    this.drawPlotLegend(ctx, plotInner, scenario);

    ctx.restore();
  }

  private drawYGrid(
    ctx: CanvasRenderingContext2D,
    scenario: ScenarioConfig,
    plot: PlotRect,
    scaleMorph: number
  ): void {
    ctx.save();
    ctx.font = '700 10px "ChakraPetch", sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';

    // Linear ticks
    if (scaleMorph < 0.98) {
      const alpha = 1 - scaleMorph;
      const steps = 4;
      for (let i = 0; i <= steps; i++) {
        const val = (scenario.yMax / steps) * i;
        const py = this.yToCanvas(scenario, plot, val, scaleMorph);
        if (py < plot.y - 2 || py > plot.y + plot.h + 2) continue;

        ctx.strokeStyle = `rgba(52, 245, 165, ${(0.11 * alpha).toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(plot.x, py);
        ctx.lineTo(plot.x + plot.w, py);
        ctx.stroke();

        ctx.fillStyle = `rgba(153, 213, 192, ${(0.85 * alpha).toFixed(3)})`;
        ctx.fillText(scenario.formatY(val), plot.x - 7, py);
      }
    }

    // Log ticks (powers of 10)
    if (scaleMorph > 0.02) {
      const alpha = scaleMorph;
      const minPow = Math.ceil(Math.log10(scenario.yLogMin));
      const maxPow = Math.floor(Math.log10(scenario.yMax));
      for (let p = minPow; p <= maxPow; p++) {
        const val = Math.pow(10, p);
        const py = this.yToCanvas(scenario, plot, val, scaleMorph);
        if (py < plot.y - 2 || py > plot.y + plot.h + 2) continue;

        ctx.strokeStyle = `rgba(52, 245, 165, ${(0.16 * alpha).toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(plot.x, py);
        ctx.lineTo(plot.x + plot.w, py);
        ctx.stroke();

        ctx.fillStyle = `rgba(110, 231, 183, ${(0.95 * alpha).toFixed(3)})`;
        ctx.fillText(scenario.formatY(val), plot.x - 7, py);
      }
    }

    // Axis border lines
    ctx.strokeStyle = 'rgba(52, 245, 165, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(plot.x, plot.y);
    ctx.lineTo(plot.x, plot.y + plot.h);
    ctx.lineTo(plot.x + plot.w, plot.y + plot.h);
    ctx.stroke();

    ctx.restore();
  }

  private drawXGrid(
    ctx: CanvasRenderingContext2D,
    scenario: ScenarioConfig,
    plot: PlotRect
  ): void {
    ctx.save();
    ctx.font = '700 10px "ChakraPetch", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';

    const span = scenario.xMax - scenario.xMin;
    const step = span <= 14 ? 2 : span <= 26 ? 5 : 5;

    for (let x = scenario.xMin; x <= scenario.xMax; x += step) {
      const px = this.xToCanvas(scenario, plot, x);
      ctx.strokeStyle = 'rgba(52, 245, 165, 0.09)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(px, plot.y);
      ctx.lineTo(px, plot.y + plot.h);
      ctx.stroke();

      ctx.fillStyle = '#99d5c0';
      ctx.fillText(`${x}`, px, plot.y + plot.h + 6);
    }

    // X-axis unit label
    ctx.fillStyle = '#6ee7b7';
    ctx.textAlign = 'right';
    ctx.fillText(scenario.unitPlural.toUpperCase(), plot.x + plot.w, plot.y + plot.h + 20);
    ctx.restore();
  }

  private drawCurve(
    ctx: CanvasRenderingContext2D,
    scenario: ScenarioConfig,
    plot: PlotRect,
    scaleMorph: number,
    maxX: number,
    fn: (x: number) => number,
    strokeColor: string,
    fillColor: string,
    lineWidth: number,
    dashed: boolean
  ): void {
    if (maxX <= scenario.xMin) return;

    const samples = 110;
    ctx.save();
    ctx.beginPath();

    let firstPx = 0;
    let lastPx = 0;

    for (let i = 0; i <= samples; i++) {
      const x = scenario.xMin + ((maxX - scenario.xMin) * i) / samples;
      const y = fn(x);
      const px = this.xToCanvas(scenario, plot, x);
      const py = this.yToCanvas(scenario, plot, y, scaleMorph);
      if (i === 0) {
        firstPx = px;
        ctx.moveTo(px, py);
      } else {
        ctx.lineTo(px, py);
      }
      lastPx = px;
    }

    // Soft area fill under exponential curve
    if (!dashed) {
      ctx.save();
      ctx.lineTo(lastPx, plot.y + plot.h);
      ctx.lineTo(firstPx, plot.y + plot.h);
      ctx.closePath();
      const grad = ctx.createLinearGradient(0, plot.y, 0, plot.y + plot.h);
      grad.addColorStop(0, fillColor);
      grad.addColorStop(1, 'rgba(16, 185, 129, 0.01)');
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.restore();
    }

    // Stroke curve with subtle glow
    if (dashed) {
      ctx.setLineDash([6, 5]);
    } else {
      ctx.shadowColor = strokeColor;
      ctx.shadowBlur = 10;
    }
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = lineWidth;
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();
  }

  private drawPlotLegend(
    ctx: CanvasRenderingContext2D,
    plot: PlotRect,
    scenario: ScenarioConfig
  ): void {
    if (plot.w < 240) return;
    ctx.save();
    const x = plot.x + plot.w - 8;
    const y = plot.y + 12;
    ctx.font = '400 11px "VarelaRound", sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';

    // Exponential item
    ctx.fillStyle = '#d1fae5';
    ctx.fillText(scenario.expLabel, x, y);
    const expW = ctx.measureText(scenario.expLabel).width;
    ctx.fillStyle = '#34f5a5';
    ctx.beginPath();
    ctx.arc(x - expW - 9, y, 4, 0, Math.PI * 2);
    ctx.fill();

    // Linear item
    ctx.fillStyle = '#fed7aa';
    ctx.fillText(scenario.linearLabel, x, y + 16);
    const linW = ctx.measureText(scenario.linearLabel).width;
    ctx.fillStyle = '#fb923c';
    ctx.beginPath();
    ctx.arc(x - linW - 9, y + 16, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private renderPondPanel(
    ctx: CanvasRenderingContext2D,
    layout: LayoutMetrics,
    scenario: ScenarioConfig,
    state: GameRuntimeState,
    elapsedSec: number
  ): void {
    const { pondPanel } = layout;
    const themeTitle =
      scenario.theme === 'pond'
        ? 'Live Emerald Pond'
        : scenario.theme === 'viral'
        ? 'Bio-Threshold Sanctuary'
        : scenario.theme === 'solar'
        ? 'Solar Lily Sanctuary'
        : 'Compound Sanctuary';

    this.drawPanelFrame(
      ctx,
      pondPanel,
      themeTitle,
      `${state.unlockedMilestones.length}/${ECOSYSTEM_MILESTONES.length} UNLOCKS`
    );

    ctx.save();

    // Pond center & radius
    const headerH = 28;
    const footerH = pondPanel.h < 190 ? 34 : 52;
    const cx = pondPanel.x + pondPanel.w * 0.5;
    const cy = pondPanel.y + headerH + (pondPanel.h - headerH - footerH) * 0.5;
    const rx = Math.min(pondPanel.w * 0.41, (pondPanel.h - headerH - footerH) * 0.44);
    const ry = rx * 0.86;

    // Clip to pond panel interior
    ctx.beginPath();
    this.roundRect(ctx, pondPanel.x + 2, pondPanel.y + 24, pondPanel.w - 4, pondPanel.h - 26, 14);
    ctx.clip();

    // Outer shore bank glow
    const bankGrad = ctx.createRadialGradient(cx, cy, rx * 0.65, cx, cy, rx * 1.32);
    bankGrad.addColorStop(0, 'rgba(16, 185, 129, 0.25)');
    bankGrad.addColorStop(0.7, 'rgba(6, 42, 34, 0.35)');
    bankGrad.addColorStop(1, 'rgba(4, 18, 15, 0)');
    ctx.fillStyle = bankGrad;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx * 1.32, ry * 1.32, 0, 0, Math.PI * 2);
    ctx.fill();

    // Water body
    const waterGrad = ctx.createRadialGradient(cx - rx * 0.2, cy - ry * 0.2, rx * 0.1, cx, cy, rx);
    waterGrad.addColorStop(0, '#0f5e53');
    waterGrad.addColorStop(0.65, '#093c36');
    waterGrad.addColorStop(1, '#052420');
    ctx.fillStyle = waterGrad;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pond border rim
    ctx.strokeStyle = 'rgba(110, 231, 183, 0.42)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Animated concentric water ripples
    for (let i = 0; i < 3; i++) {
      const phase = (elapsedSec * 0.28 + i / 3) % 1;
      const alpha = (1 - phase) * 0.22;
      ctx.strokeStyle = `rgba(110, 231, 183, ${alpha.toFixed(3)})`;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx * (0.2 + phase * 0.78), ry * (0.2 + phase * 0.78), 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Compute current normalized exponential progress (0 .. 1.25 for overflow)
    const isTitleDemo = state.screen === 'title';
    const currentX = isTitleDemo
      ? (elapsedSec * 5.2) % (scenario.xMax + 5)
      : state.simulating || state.simFinished
      ? state.simCurrentX
      : scenario.xMin;

    const currentY = evalExponential(scenario, Math.min(currentX, scenario.xMax));
    const fillRatio =
      scenario.id === 'lily-pond'
        ? currentY / 100 // 0.5 at Day 29, 1.0 at Day 30, >1.0 overflows!
        : clamp(currentY / (scenario.targetY * 1.45), 0, 1.22);

    // Draw Lily Pads multiplying exponentially (and overflowing rim past 1.0!)
    // At Day 0 (fillRatio near 0), only the first tiny seed pad is visible so the
    // exponential explosion at Day 25-31 is visually dramatic.
    const activePadLimit = Math.max(0.004, fillRatio);
    for (let i = 0; i < this.pads.length; i++) {
      const pad = this.pads[i];
      if (i > 0 && pad.appearAt > activePadLimit) continue;

      const popScale =
        i === 0 && fillRatio < 0.01
          ? 0.45
          : clamp((activePadLimit - pad.appearAt) * 8 + 0.35, 0.35, 1);
      const px = cx + Math.cos(pad.angle) * pad.radius * rx;
      const py = cy + Math.sin(pad.angle) * pad.radius * ry;
      const r = pad.size * rx * popScale;
      const bob = Math.sin(elapsedSec * 1.8 + i * 0.7) * 1.2;

      this.drawLilyPad(ctx, px, py + bob, r, pad.notchAngle, pad.shade, scenario.theme);
    }

    // Scenario-specific threshold aura ring when crossing tipping point
    if (currentX >= scenario.trueTippingX && (isTitleDemo || state.simulating || state.simFinished)) {
      const auraColor =
        scenario.theme === 'viral'
          ? 'rgba(251, 146, 60, 0.55)'
          : scenario.theme === 'solar'
          ? 'rgba(252, 211, 77, 0.55)'
          : 'rgba(52, 245, 165, 0.55)';
      ctx.strokeStyle = auraColor;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx + 5, ry + 5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Render Unlocked Calm Nature Milestones inside the pond
    this.renderMilestonesInPond(ctx, cx, cy, rx, ry, state.unlockedMilestones, elapsedSec);

    // Bottom Live Readout + Milestone Strip
    const readoutY = pondPanel.y + pondPanel.h - footerH + 10;
    ctx.font = '700 13px "ChakraPetch", sans-serif';
    ctx.fillStyle = '#ecfdf5';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const shownX = Math.min(Math.round(currentX), scenario.xMax);
    const liveStatus =
      isTitleDemo || state.simulating || state.simFinished
        ? `${scenario.unitSingular} ${shownX}  •  ${scenario.yUnitLabel}: ${scenario.formatY(currentY)}`
        : `Ready to simulate  •  Target: ${scenario.formatY(scenario.targetY)}`;
    ctx.fillText(liveStatus, cx, readoutY);

    // Milestone badges row (if enough vertical room)
    if (footerH >= 48) {
      const badgeY = readoutY + 21;
      const spacing = Math.min(92, (pondPanel.w - 24) / ECOSYSTEM_MILESTONES.length);
      const startX = cx - ((ECOSYSTEM_MILESTONES.length - 1) * spacing) / 2;

      ECOSYSTEM_MILESTONES.forEach((m, idx) => {
        const unlocked = state.unlockedMilestones.includes(m.id);
        const bx = startX + idx * spacing;
        const shortName = m.name.split(' ').pop() ?? m.name;
        ctx.font = '700 10px "ChakraPetch", sans-serif';
        ctx.fillStyle = unlocked ? '#fcd34d' : 'rgba(153, 213, 192, 0.52)';
        ctx.textAlign = 'center';
        ctx.fillText(`${m.icon} ${shortName}`, bx, badgeY);
      });
    }

    ctx.restore();
  }

  private drawLilyPad(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    r: number,
    notchAngle: number,
    shade: number,
    theme: ScenarioConfig['theme']
  ): void {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(notchAngle);

    let fill = shade > 0.5 ? '#10b981' : '#059669';
    let stroke = '#6ee7b7';
    if (theme === 'solar') {
      fill = shade > 0.55 ? '#10b981' : '#14b8a6';
      stroke = '#fde68a';
    } else if (theme === 'compound') {
      fill = shade > 0.5 ? '#10b981' : '#0d9488';
      stroke = '#fcd34d';
    } else if (theme === 'viral') {
      fill = shade > 0.65 ? '#f59e0b' : '#10b981';
      stroke = '#fed7aa';
    }

    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, r, 0.28, Math.PI * 2 - 0.28);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = stroke;
    ctx.lineWidth = Math.max(0.8, r * 0.08);
    ctx.globalAlpha = 0.72;
    ctx.stroke();

    // Subtle radial vein
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-r * 0.75, 0);
    ctx.stroke();
    ctx.restore();
  }

  private renderMilestonesInPond(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    unlocked: MilestoneId[],
    t: number
  ): void {
    // 1. Glowing Lily
    if (unlocked.includes('glowing-lily')) {
      const spots = [
        { dx: -0.45, dy: 0.28 },
        { dx: 0.42, dy: -0.25 },
        { dx: -0.15, dy: -0.48 },
      ];
      spots.forEach((s, i) => {
        const px = cx + s.dx * rx;
        const py = cy + s.dy * ry;
        const glowR = 11 + Math.sin(t * 2.5 + i * 1.4) * 3;
        const g = ctx.createRadialGradient(px, py, 1, px, py, glowR);
        g.addColorStop(0, 'rgba(253, 224, 71, 0.95)');
        g.addColorStop(0.5, 'rgba(52, 245, 165, 0.45)');
        g.addColorStop(1, 'rgba(52, 245, 165, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py, glowR, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(px, py, 3.2, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // 2. Radiant Lotus Bloom
    if (unlocked.includes('lotus-bloom')) {
      const lx = cx - rx * 0.12;
      const ly = cy + ry * 0.08;
      const bloom = 1 + Math.sin(t * 1.6) * 0.06;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.scale(bloom, bloom);
      const petals = 8;
      for (let p = 0; p < petals; p++) {
        ctx.save();
        ctx.rotate((p / petals) * Math.PI * 2);
        ctx.fillStyle = p % 2 === 0 ? '#f9a8d4' : '#fbcfe8';
        ctx.beginPath();
        ctx.ellipse(0, -8, 4, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(0, 0, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 3. Emerald Dragonfly gliding in a figure-8
    if (unlocked.includes('dragonfly')) {
      const fx = cx + Math.sin(t * 0.9) * rx * 0.65;
      const fy = cy + Math.sin(t * 1.8) * ry * 0.35;
      const heading = Math.atan2(
        Math.cos(t * 1.8) * 1.8 * ry * 0.35,
        Math.cos(t * 0.9) * 0.9 * rx * 0.65
      );
      const wingFlap = Math.sin(t * 32) * 0.35;

      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(heading);

      // Wings
      ctx.fillStyle = 'rgba(186, 230, 253, 0.72)';
      ctx.beginPath();
      ctx.ellipse(-2, -7 - wingFlap * 4, 3.2, 8, -0.25, 0, Math.PI * 2);
      ctx.ellipse(-2, 7 + wingFlap * 4, 3.2, 8, 0.25, 0, Math.PI * 2);
      ctx.fill();

      // Body
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-10, 0);
      ctx.lineTo(6, 0);
      ctx.stroke();

      ctx.fillStyle = '#34f5a5';
      ctx.beginPath();
      ctx.arc(6, 0, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 4. River Kingfisher perched on reed at right bank
    if (unlocked.includes('kingfisher')) {
      const kx = cx + rx * 0.88;
      const ky = cy - ry * 0.52;
      const bob = Math.sin(t * 2.2) * 2.2;

      ctx.save();
      // Swaying cattail reed
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(kx + 8, cy + ry * 0.6);
      ctx.quadraticCurveTo(kx + 12, ky + 18, kx + 2, ky + 6 + bob);
      ctx.stroke();

      // Bird body (teal back + amber chest)
      ctx.translate(kx, ky + bob);
      ctx.fillStyle = '#06b6d4';
      ctx.beginPath();
      ctx.ellipse(0, 0, 9, 6.5, -0.35, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fb923c';
      ctx.beginPath();
      ctx.ellipse(-2, 3, 5.5, 4, 0, 0, Math.PI * 2);
      ctx.fill();

      // Head & long beak pointing left toward pond
      ctx.fillStyle = '#0891b2';
      ctx.beginPath();
      ctx.arc(-6, -5, 4.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.moveTo(-10, -5);
      ctx.lineTo(-19, -3);
      ctx.lineTo(-10, -2);
      ctx.closePath();
      ctx.fill();

      // Eye
      ctx.fillStyle = '#ecfdf5';
      ctx.beginPath();
      ctx.arc(-7.5, -5.8, 1.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  private roundRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number
  ): void {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    ctx.lineTo(x + rr, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
    ctx.lineTo(x, y + rr);
    ctx.quadraticCurveTo(x, y, x + rr, y);
    ctx.closePath();
  }
}
