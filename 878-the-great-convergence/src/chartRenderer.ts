import { CONVERGENCE_TARGETS, REGION_ORDER } from './data';
import { projectRegionStep } from './simulation';
import { RegionId, SimulationState } from './types';

interface BubbleVisual {
  id: RegionId;
  x: number;
  y: number;
  r: number;
  gdp: number;
  life: number;
  prevX: number;
  prevY: number;
  targetX: number;
  targetY: number;
}

interface FloatingCallout {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  age: number;
  maxAge: number;
}

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  age: number;
  maxAge: number;
}

interface GrowthBeam {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  age: number;
  maxAge: number;
}

// Stylized Kurzgesagt geometric continent silhouettes (normalized 0..1)
const CONTINENT_POLYGONS: Array<Array<[number, number]>> = [
  // North America
  [[0.07, 0.22], [0.16, 0.14], [0.28, 0.16], [0.31, 0.24], [0.26, 0.34], [0.21, 0.42], [0.17, 0.44], [0.13, 0.36], [0.08, 0.30]],
  // South America
  [[0.22, 0.46], [0.30, 0.48], [0.35, 0.58], [0.31, 0.72], [0.26, 0.84], [0.23, 0.79], [0.21, 0.62], [0.20, 0.52]],
  // Europe
  [[0.44, 0.20], [0.51, 0.14], [0.58, 0.17], [0.57, 0.26], [0.51, 0.30], [0.44, 0.29], [0.42, 0.24]],
  // Africa
  [[0.44, 0.33], [0.54, 0.33], [0.60, 0.42], [0.62, 0.52], [0.56, 0.68], [0.51, 0.75], [0.48, 0.67], [0.45, 0.54], [0.42, 0.44]],
  // Middle East & Asia
  [[0.56, 0.22], [0.68, 0.16], [0.83, 0.18], [0.90, 0.27], [0.87, 0.39], [0.82, 0.49], [0.75, 0.48], [0.70, 0.55], [0.65, 0.46], [0.59, 0.41], [0.56, 0.32]],
  // Australia & Pacific
  [[0.78, 0.62], [0.87, 0.60], [0.92, 0.68], [0.89, 0.77], [0.80, 0.76], [0.76, 0.69]],
];

const GDP_MIN = 800;
const GDP_MAX = 45000;
const LIFE_MIN = 45;
const LIFE_MAX = 86;

export class ChartRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private bgImg: HTMLImageElement;
  private bgReady = false;
  private width = 800;
  private height = 500;
  private dpr = 1;
  private time = 0;

  // Transition state when a 5-year turn advances
  private animProgress = 1;
  private animDuration = 1.25;
  private prevPositions: Record<RegionId, { gdp: number; life: number }> | null = null;
  private hoveredRegionId: RegionId | null = null;
  private currentBubbles: BubbleVisual[] = [];
  private callouts: FloatingCallout[] = [];
  private sparks: SparkParticle[] = [];
  private growthBeams: GrowthBeam[] = [];

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not acquire 2D canvas context');
    this.ctx = ctx;

    this.bgImg = new Image();
    this.bgImg.onload = () => {
      this.bgReady = true;
    };
    this.bgImg.src = 'assets/bg_convergence.png';
  }

  resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    this.width = Math.max(260, Math.floor(rect.width));
    this.height = Math.max(180, Math.floor(rect.height));
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
  }

  setHoveredRegion(id: RegionId | null): void {
    this.hoveredRegionId = id;
  }

  triggerTurnTransition(
    prevSnapshots: Record<RegionId, { gdp: number; life: number }>,
    state: SimulationState,
  ): void {
    this.prevPositions = prevSnapshots;
    this.animProgress = 0;

    // Spawn glowing green growth beams, sparkles, and floating callouts
    const plot = this.getPlotRect();
    for (const id of REGION_ORDER) {
      const r = state.regions[id];
      const prev = prevSnapshots[id];
      const delta = state.lastTurnDeltas?.[id];

      const p0 =
        state.viewMode === 'chart'
          ? { x: this.gdpToX(prev.gdp, plot), y: this.lifeToY(prev.life, plot) }
          : { x: this.mapToX(r.mapX), y: this.mapToY(r.mapY) };
      const p1 =
        state.viewMode === 'chart'
          ? { x: this.gdpToX(r.gdpPerCapita, plot), y: this.lifeToY(r.lifeExpectancy, plot) }
          : { x: this.mapToX(r.mapX), y: this.mapToY(r.mapY) - 24 };

      this.growthBeams.push({
        x0: p0.x,
        y0: p0.y,
        x1: p1.x,
        y1: p1.y,
        age: 0,
        maxAge: 2.1,
      });

      // Spawn emerald upward particles
      const sparkCount = delta && (delta.leapfrogTriggered || delta.compoundingTriggered) ? 14 : 7;
      for (let i = 0; i < sparkCount; i++) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.4;
        const speed = 32 + Math.random() * 55;
        this.sparks.push({
          x: p1.x + (Math.random() - 0.5) * 16,
          y: p1.y + (Math.random() - 0.5) * 16,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 2.2 + Math.random() * 2.8,
          color: i % 3 === 0 ? '#38bdf8' : '#2ee89a',
          age: 0,
          maxAge: 0.9 + Math.random() * 0.6,
        });
      }

      if (delta) {
        if (delta.leapfrogTriggered) {
          this.callouts.push({
            x: p1.x,
            y: p1.y - 26,
            vy: -26,
            text: '⚡ LEAPFROG!',
            color: '#fbbf24',
            age: 0,
            maxAge: 2.2,
          });
        } else if (delta.compoundingTriggered) {
          this.callouts.push({
            x: p1.x,
            y: p1.y - 26,
            vy: -26,
            text: '🎓 COMPOUNDING!',
            color: '#a78bfa',
            age: 0,
            maxAge: 2.2,
          });
        } else if (delta.lifeDelta >= 1.2 || delta.povertyDelta <= -3) {
          const label =
            delta.povertyDelta <= -3
              ? `${delta.povertyDelta.toFixed(1)}% poverty`
              : `+${delta.lifeDelta.toFixed(1)}y life`;
          this.callouts.push({
            x: p1.x,
            y: p1.y - 22,
            vy: -22,
            text: label,
            color: '#2ee89a',
            age: 0,
            maxAge: 1.8,
          });
        }
      }
    }
  }

  update(dt: number): void {
    this.time += dt;
    if (this.animProgress < 1) {
      this.animProgress = Math.min(1, this.animProgress + dt / this.animDuration);
    }

    for (let i = this.growthBeams.length - 1; i >= 0; i--) {
      this.growthBeams[i].age += dt;
      if (this.growthBeams[i].age >= this.growthBeams[i].maxAge) {
        this.growthBeams.splice(i, 1);
      }
    }

    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const p = this.sparks[i];
      p.age += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy -= 12 * dt; // buoyant upward drift
      if (p.age >= p.maxAge) {
        this.sparks.splice(i, 1);
      }
    }

    for (let i = this.callouts.length - 1; i >= 0; i--) {
      const c = this.callouts[i];
      c.age += dt;
      c.y += c.vy * dt;
      if (c.age >= c.maxAge) {
        this.callouts.splice(i, 1);
      }
    }
  }

  hitTest(clientX: number, clientY: number): RegionId | null {
    const rect = this.canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    // Check closest bubble within generous touch radius
    let best: RegionId | null = null;
    let bestDist = Infinity;
    for (const b of this.currentBubbles) {
      const d = Math.hypot(x - b.x, y - b.y);
      const hitR = Math.max(b.r + 10, 26);
      if (d <= hitR && d < bestDist) {
        best = b.id;
        bestDist = d;
      }
    }
    return best;
  }

  private getPlotRect() {
    const compact = this.width < 520 || this.height < 320;
    const left = compact ? 48 : 66;
    const right = compact ? 18 : 30;
    const top = compact ? 54 : 62;
    const bottom = compact ? 42 : 56;
    return {
      left,
      top,
      right: this.width - right,
      bottom: this.height - bottom,
      w: Math.max(100, this.width - left - right),
      h: Math.max(80, this.height - top - bottom),
      compact,
    };
  }

  private gdpToX(gdp: number, plot: ReturnType<ChartRenderer['getPlotRect']>): number {
    const clamped = Math.max(GDP_MIN, Math.min(GDP_MAX, gdp));
    const norm =
      (Math.log(clamped) - Math.log(GDP_MIN)) /
      (Math.log(GDP_MAX) - Math.log(GDP_MIN));
    return plot.left + norm * plot.w;
  }

  private lifeToY(life: number, plot: ReturnType<ChartRenderer['getPlotRect']>): number {
    const clamped = Math.max(LIFE_MIN, Math.min(LIFE_MAX, life));
    const norm = (clamped - LIFE_MIN) / (LIFE_MAX - LIFE_MIN);
    return plot.bottom - norm * plot.h;
  }

  private mapToX(nx: number): number {
    const padX = Math.max(20, this.width * 0.05);
    return padX + nx * (this.width - padX * 2);
  }

  private mapToY(ny: number): number {
    const top = 56;
    const bottom = 24;
    return top + ny * (this.height - top - bottom);
  }

  private popToRadius(popM: number, compact: boolean): number {
    const base = Math.sqrt(popM) * (compact ? 0.62 : 0.92);
    return Math.max(compact ? 13 : 17, Math.min(compact ? 30 : 44, base));
  }

  render(state: SimulationState): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // 1. Deep Kurzgesagt backdrop
    const grad = ctx.createRadialGradient(
      this.width * 0.52,
      this.height * 0.48,
      20,
      this.width * 0.52,
      this.height * 0.48,
      Math.max(this.width, this.height) * 0.78,
    );
    grad.addColorStop(0, '#132344');
    grad.addColorStop(1, '#0a1224');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);

    if (this.bgReady) {
      ctx.save();
      ctx.globalAlpha = 0.24;
      const scale = Math.max(this.width / this.bgImg.width, this.height / this.bgImg.height);
      const dw = this.bgImg.width * scale;
      const dh = this.bgImg.height * scale;
      ctx.drawImage(this.bgImg, (this.width - dw) / 2, (this.height - dh) / 2, dw, dh);
      ctx.restore();
    }

    if (state.viewMode === 'chart') {
      this.renderBubbleChart(ctx, state);
    } else {
      this.renderWorldMap(ctx, state);
    }

    this.renderEffects(ctx);
    ctx.restore();
  }

  private renderBubbleChart(ctx: CanvasRenderingContext2D, state: SimulationState): void {
    const plot = this.getPlotRect();
    const ease = 1 - Math.pow(1 - this.animProgress, 3);

    // Faint Year watermark in center of chart (classic Gapminder signature!)
    ctx.save();
    ctx.font = `700 ${plot.compact ? 64 : 112}px ChakraPetch, sans-serif`;
    ctx.fillStyle = 'rgba(148, 163, 184, 0.08)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(state.year), plot.left + plot.w * 0.5, plot.top + plot.h * 0.52);
    ctx.restore();

    // Convergence Target Zone (top-right emerald glow)
    const targetY = this.lifeToY(CONVERGENCE_TARGETS.lifeExpectancyMin, plot);
    const targetX = this.gdpToX(7000, plot);
    ctx.save();
    const tzGrad = ctx.createLinearGradient(targetX, targetY, plot.right, plot.top);
    tzGrad.addColorStop(0, 'rgba(46, 232, 154, 0.04)');
    tzGrad.addColorStop(1, 'rgba(46, 232, 154, 0.14)');
    ctx.fillStyle = tzGrad;
    ctx.fillRect(targetX, plot.top, plot.right - targetX, targetY - plot.top);
    ctx.strokeStyle = 'rgba(46, 232, 154, 0.32)';
    ctx.setLineDash([5, 5]);
    ctx.lineWidth = 1.2;
    ctx.strokeRect(targetX, plot.top, plot.right - targetX, targetY - plot.top);
    ctx.setLineDash([]);
    ctx.font = `700 ${plot.compact ? 10 : 11}px ChakraPetch, sans-serif`;
    ctx.fillStyle = 'rgba(46, 232, 154, 0.85)';
    ctx.textAlign = 'right';
    ctx.fillText('CONVERGENCE ZONE (72y+)', plot.right - 8, plot.top + 16);
    ctx.restore();

    // Grid lines & Axis ticks
    ctx.save();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.lineWidth = 1;
    ctx.font = `${plot.compact ? 10 : 12}px VarelaRound, sans-serif`;
    ctx.fillStyle = '#94a3b8';

    // Y-axis ticks (Life Expectancy)
    const lifeTicks = [50, 60, 70, 80];
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (const lv of lifeTicks) {
      const y = this.lifeToY(lv, plot);
      ctx.beginPath();
      ctx.moveTo(plot.left, y);
      ctx.lineTo(plot.right, y);
      ctx.stroke();
      ctx.fillText(`${lv}y`, plot.left - 8, y);
    }

    // X-axis ticks (Log Income / GDP per capita)
    const gdpTicks = [1000, 2000, 5000, 10000, 20000, 40000];
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (const gv of gdpTicks) {
      const x = this.gdpToX(gv, plot);
      ctx.beginPath();
      ctx.moveTo(x, plot.top);
      ctx.lineTo(x, plot.bottom);
      ctx.stroke();
      const label = gv >= 1000 ? `$${gv / 1000}k` : `$${gv}`;
      ctx.fillText(label, x, plot.bottom + 7);
    }

    // Main Axis Borders
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(plot.left, plot.top);
    ctx.lineTo(plot.left, plot.bottom);
    ctx.lineTo(plot.right, plot.bottom);
    ctx.stroke();

    // Axis Titles
    ctx.fillStyle = '#cbd5e1';
    ctx.font = `700 ${plot.compact ? 10 : 12}px ChakraPetch, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('INCOME PER PERSON (GDP / CAPITA, LOG SCALE) →', plot.left + plot.w / 2, plot.bottom + (plot.compact ? 24 : 30));

    ctx.save();
    ctx.translate(plot.compact ? 14 : 18, plot.top + plot.h / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('LIFE EXPECTANCY (YEARS) →', 0, 0);
    ctx.restore();
    ctx.restore();

    // Historical Progress Trails (glowing emerald curves from 1990 to now)
    for (const id of REGION_ORDER) {
      const r = state.regions[id];
      if (r.history.length < 2) continue;
      ctx.save();
      ctx.beginPath();
      r.history.forEach((snap, idx) => {
        const sx = this.gdpToX(snap.gdpPerCapita, plot);
        const sy = this.lifeToY(snap.lifeExpectancy, plot);
        if (idx === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      });
      const isSelected = id === state.selectedRegionId;
      ctx.strokeStyle = isSelected ? 'rgba(46, 232, 154, 0.82)' : 'rgba(46, 232, 154, 0.34)';
      ctx.lineWidth = isSelected ? 3.2 : 2;
      ctx.shadowColor = '#2ee89a';
      ctx.shadowBlur = isSelected ? 10 : 4;
      ctx.stroke();

      // Tiny breadcrumb dots for past turns
      ctx.shadowBlur = 0;
      for (let i = 0; i < r.history.length - 1; i++) {
        const snap = r.history[i];
        ctx.fillStyle = 'rgba(46, 232, 154, 0.55)';
        ctx.beginPath();
        ctx.arc(this.gdpToX(snap.gdpPerCapita, plot), this.lifeToY(snap.lifeExpectancy, plot), 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Compute animated bubble positions
    const visuals: BubbleVisual[] = [];
    for (const id of REGION_ORDER) {
      const r = state.regions[id];
      const prev = this.prevPositions?.[id];
      const interpGdp = prev ? prev.gdp + (r.gdpPerCapita - prev.gdp) * ease : r.gdpPerCapita;
      const interpLife = prev ? prev.life + (r.lifeExpectancy - prev.life) * ease : r.lifeExpectancy;

      // Subtle living float on title screen
      const titleFloat = state.screen === 'title' ? Math.sin(this.time * 1.6 + REGION_ORDER.indexOf(id) * 1.3) * 4 : 0;

      const x = this.gdpToX(interpGdp, plot);
      const y = this.lifeToY(interpLife, plot) + titleFloat;
      const rad = this.popToRadius(r.populationM, plot.compact);

      visuals.push({
        id,
        x,
        y,
        r: rad,
        gdp: interpGdp,
        life: interpLife,
        prevX: prev ? this.gdpToX(prev.gdp, plot) : x,
        prevY: prev ? this.lifeToY(prev.life, plot) : y,
        targetX: this.gdpToX(r.gdpPerCapita, plot),
        targetY: this.lifeToY(r.lifeExpectancy, plot),
      });
    }

    // Sort larger bubbles first so smaller bubbles stay easy to click on top
    visuals.sort((a, b) => b.r - a.r);
    this.currentBubbles = visuals;

    // Trend Forecaster Dotted Projection Arrows (when unlocked & toggled ON)
    if (state.tools.trendForecaster && state.tools.trendForecasterOn && state.screen === 'playing') {
      for (const b of visuals) {
        const r = state.regions[b.id];
        const proj = projectRegionStep(r, state.allocations[b.id]);
        const px = this.gdpToX(proj.gdpPerCapita, plot);
        const py = this.lifeToY(proj.lifeExpectancy, plot);
        const dist = Math.hypot(px - b.x, py - b.y);
        if (dist < 4) continue;

        ctx.save();
        ctx.strokeStyle = 'rgba(46, 232, 154, 0.85)';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(b.x, b.y);
        ctx.lineTo(px, py);
        ctx.stroke();
        ctx.setLineDash([]);

        // Arrowhead
        const ang = Math.atan2(py - b.y, px - b.x);
        ctx.fillStyle = '#2ee89a';
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px - Math.cos(ang - 0.45) * 9, py - Math.sin(ang - 0.45) * 9);
        ctx.lineTo(px - Math.cos(ang + 0.45) * 9, py - Math.sin(ang + 0.45) * 9);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }

    // Draw Bubbles
    for (const b of visuals) {
      this.drawBubble(ctx, b, state, plot.compact);
    }
  }

  private renderWorldMap(ctx: CanvasRenderingContext2D, state: SimulationState): void {
    const compact = this.width < 520 || this.height < 320;

    // Subtle latitude/longitude grid lines
    ctx.save();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
    ctx.lineWidth = 1;
    for (let i = 1; i <= 4; i++) {
      const y = this.mapToY(i * 0.2);
      ctx.beginPath();
      ctx.moveTo(20, y);
      ctx.lineTo(this.width - 20, y);
      ctx.stroke();
    }
    for (let i = 1; i <= 5; i++) {
      const x = this.mapToX(i * 0.166);
      ctx.beginPath();
      ctx.moveTo(x, 54);
      ctx.lineTo(x, this.height - 20);
      ctx.stroke();
    }
    ctx.restore();

    // Stylized geometric continents
    ctx.save();
    ctx.fillStyle = 'rgba(30, 52, 92, 0.72)';
    ctx.strokeStyle = 'rgba(125, 175, 255, 0.28)';
    ctx.lineWidth = 1.5;
    for (const poly of CONTINENT_POLYGONS) {
      ctx.beginPath();
      poly.forEach(([nx, ny], idx) => {
        const px = this.mapToX(nx);
        const py = this.mapToY(ny);
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();

    // Connection arcs between regions showing global convergence network
    ctx.save();
    ctx.strokeStyle = 'rgba(46, 232, 154, 0.16)';
    ctx.lineWidth = 1.2;
    ctx.setLineDash([4, 6]);
    const hubs = REGION_ORDER.map((id) => ({
      id,
      x: this.mapToX(state.regions[id].mapX),
      y: this.mapToY(state.regions[id].mapY),
    }));
    for (let i = 0; i < hubs.length; i++) {
      for (let j = i + 1; j < hubs.length; j++) {
        ctx.beginPath();
        ctx.moveTo(hubs[i].x, hubs[i].y);
        const mx = (hubs[i].x + hubs[j].x) / 2;
        const my = (hubs[i].y + hubs[j].y) / 2 - 22;
        ctx.quadraticCurveTo(mx, my, hubs[j].x, hubs[j].y);
        ctx.stroke();
      }
    }
    ctx.setLineDash([]);
    ctx.restore();

    // Build hub bubbles
    const visuals: BubbleVisual[] = REGION_ORDER.map((id) => {
      const r = state.regions[id];
      const x = this.mapToX(r.mapX);
      const y = this.mapToY(r.mapY);
      const rad = this.popToRadius(r.populationM, compact);
      return {
        id,
        x,
        y,
        r: rad,
        gdp: r.gdpPerCapita,
        life: r.lifeExpectancy,
        prevX: x,
        prevY: y,
        targetX: x,
        targetY: y,
      };
    });
    visuals.sort((a, b) => b.r - a.r);
    this.currentBubbles = visuals;

    for (const b of visuals) {
      this.drawBubble(ctx, b, state, compact);
    }
  }

  private drawBubble(
    ctx: CanvasRenderingContext2D,
    b: BubbleVisual,
    state: SimulationState,
    compact: boolean,
  ): void {
    const r = state.regions[b.id];
    const isSelected = b.id === state.selectedRegionId;
    const isHovered = b.id === this.hoveredRegionId;
    const allocTotal =
      state.allocations[b.id].schooling +
      state.allocations[b.id].health +
      state.allocations[b.id].solar;

    ctx.save();

    // Pulsing solar / leapfrog aura ring
    if (r.leapfrogged || isSelected) {
      const pulse = 1 + Math.sin(this.time * 3.5) * 0.08;
      ctx.beginPath();
      ctx.arc(b.x, b.y, (b.r + (isSelected ? 7 : 5)) * pulse, 0, Math.PI * 2);
      ctx.strokeStyle = isSelected ? '#ffffff' : 'rgba(251, 191, 36, 0.65)';
      ctx.lineWidth = isSelected ? 2.6 : 1.8;
      ctx.stroke();
    }

    // Radial luminous sphere fill (Kurzgesagt style)
    const g = ctx.createRadialGradient(
      b.x - b.r * 0.3,
      b.y - b.r * 0.3,
      b.r * 0.1,
      b.x,
      b.y,
      b.r,
    );
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.22, r.color);
    g.addColorStop(1, r.color);

    ctx.shadowColor = r.glowColor;
    ctx.shadowBlur = isSelected || isHovered ? 20 : 10;
    ctx.fillStyle = g;
    ctx.globalAlpha = isSelected || isHovered ? 0.96 : 0.86;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fill();

    // Crisp rim
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
    ctx.strokeStyle = isSelected ? '#ffffff' : 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = isSelected ? 2.5 : 1.4;
    ctx.stroke();

    // Region code inside bubble
    ctx.fillStyle = '#081224';
    ctx.font = `700 ${compact ? 11 : 13}px ChakraPetch, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(r.shortCode, b.x, b.y - (allocTotal > 0 ? 4 : 0));

    // Investment badge inside bubble if allocated this turn
    if (allocTotal > 0) {
      ctx.font = `700 10px ChakraPetch, sans-serif`;
      ctx.fillStyle = '#06201a';
      ctx.fillText(`+${allocTotal}★`, b.x, b.y + 9);
    }

    // Label below bubble on desktop / selected
    if (!compact || isSelected) {
      ctx.font = `700 ${compact ? 10 : 11}px VarelaRound, sans-serif`;
      ctx.fillStyle = isSelected ? '#ffffff' : '#cbd5e1';
      ctx.shadowColor = 'rgba(0,0,0,0.85)';
      ctx.shadowBlur = 4;
      ctx.fillText(
        `${r.extremePoverty.toFixed(0)}% pov`,
        b.x,
        b.y + b.r + 12,
      );
    }

    ctx.restore();
  }

  private renderEffects(ctx: CanvasRenderingContext2D): void {
    // Glowing green growth beams shooting upward
    for (const beam of this.growthBeams) {
      const t = beam.age / beam.maxAge;
      const alpha = Math.max(0, 1 - t);
      const drawT = Math.min(1, beam.age / 0.55);
      const cx = beam.x0 + (beam.x1 - beam.x0) * drawT;
      const cy = beam.y0 + (beam.y1 - beam.y0) * drawT;

      ctx.save();
      ctx.strokeStyle = `rgba(46, 232, 154, ${alpha * 0.95})`;
      ctx.lineWidth = 4.5 * (1 - t * 0.5);
      ctx.lineCap = 'round';
      ctx.shadowColor = '#2ee89a';
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.moveTo(beam.x0, beam.y0);
      ctx.lineTo(cx, cy);
      ctx.stroke();
      ctx.restore();
    }

    // Sparkles
    for (const p of this.sparks) {
      const alpha = Math.max(0, 1 - p.age / p.maxAge);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Floating metric callouts
    for (const c of this.callouts) {
      const alpha = Math.max(0, 1 - Math.pow(c.age / c.maxAge, 2));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = '700 13px ChakraPetch, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = c.color;
      ctx.shadowColor = 'rgba(0,0,0,0.9)';
      ctx.shadowBlur = 6;
      ctx.fillText(c.text, c.x, c.y);
      ctx.restore();
    }
  }
}
