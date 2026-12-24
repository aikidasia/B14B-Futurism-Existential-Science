import type { CelebrationState, MascotId, SimState } from './types';

export interface LoadedArt {
  bg: HTMLImageElement | null;
  mascots: Record<MascotId, HTMLImageElement | null>;
}

interface ConfettiParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rot: number;
  vrot: number;
  life: number;
}

const CONFETTI_COLORS = [
  '#10b981',
  '#38bdf8',
  '#fbbf24',
  '#34d399',
  '#f472b6',
  '#ffffff',
];

export class WorldRenderer {
  private art: LoadedArt = {
    bg: null,
    mascots: { fox: null, owl: null, beaver: null },
  };
  private confetti: ConfettiParticle[] = [];
  private time = 0;

  constructor() {
    this.loadImage('assets/backgrounds/eco_valley_bg.png', (img) => {
      this.art.bg = img;
    });
    this.loadImage('assets/sprites/mascot_fox.png', (img) => {
      this.art.mascots.fox = img;
    });
    this.loadImage('assets/sprites/mascot_owl.png', (img) => {
      this.art.mascots.owl = img;
    });
    this.loadImage('assets/sprites/mascot_beaver.png', (img) => {
      this.art.mascots.beaver = img;
    });
  }

  private loadImage(src: string, onLoad: (img: HTMLImageElement) => void): void {
    const img = new Image();
    img.onload = () => onLoad(img);
    img.src = src;
  }

  public spawnCelebrationBurst(canvasW: number, canvasH: number): void {
    const cx = canvasW * 0.5;
    const cy = canvasH * 0.42;
    for (let i = 0; i < 65; i++) {
      const angle = (Math.PI * 2 * i) / 65 + (Math.random() - 0.5) * 0.4;
      const speed = 120 + Math.random() * 280;
      this.confetti.push({
        x: cx + (Math.random() - 0.5) * 80,
        y: cy + (Math.random() - 0.5) * 40,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 120,
        size: 6 + Math.random() * 6,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 10,
        life: 1.0,
      });
    }
  }

  public update(dt: number): void {
    this.time += dt;
    for (let i = this.confetti.length - 1; i >= 0; i--) {
      const p = this.confetti[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 320 * dt;
      p.vx *= 0.985;
      p.rot += p.vrot * dt;
      p.life -= dt * 0.48;
      if (p.life <= 0) {
        this.confetti.splice(i, 1);
      }
    }
  }

  public renderWorld(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    state: SimState,
    celebration: CelebrationState | null,
  ): void {
    ctx.clearRect(0, 0, w, h);

    // 1. Background image (cover fit)
    if (this.art.bg && this.art.bg.naturalWidth > 0) {
      const img = this.art.bg;
      const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      const dx = (w - dw) * 0.5;
      const dy = (h - dh) * 0.5;
      ctx.drawImage(img, dx, dy, dw, dh);
    } else {
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#38bdf8');
      sky.addColorStop(0.55, '#bae6fd');
      sky.addColorStop(0.56, '#34d399');
      sky.addColorStop(1, '#059669');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);
    }

    // Subtle atmospheric tint: slightly hazy amber at +3.5°C, crystal bright emerald-sky at +1.8°C
    const warmingNorm = Math.max(
      0,
      Math.min(1, (state.projectedWarming - 1.8) / 1.7),
    );
    if (warmingNorm > 0.05) {
      ctx.fillStyle = `rgba(245, 158, 11, ${warmingNorm * 0.14})`;
      ctx.fillRect(0, 0, w, h);
    }

    // Heatwave shimmer overlay if extreme weather is active
    const hasHeatwave = state.activeEvents.some((e) => e.id === 'extreme_weather');
    if (hasHeatwave) {
      const pulse = 0.08 + Math.sin(this.time * 4.5) * 0.04;
      ctx.fillStyle = `rgba(239, 68, 68, ${pulse})`;
      ctx.fillRect(0, 0, w, h);
    }

    // 2. Animated Sun & soft sunbeams
    const sunX = w * 0.84;
    const sunY = h * 0.17;
    const sunGlow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 110);
    sunGlow.addColorStop(0, 'rgba(254, 240, 138, 0.85)');
    sunGlow.addColorStop(0.4, 'rgba(253, 224, 71, 0.3)');
    sunGlow.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.fillStyle = sunGlow;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 110, 0, Math.PI * 2);
    ctx.fill();

    // 3. Animated Wind Turbines on the hills (count scales with R&D & clean share)
    const turbineCount = Math.min(
      7,
      2 + Math.floor(state.levers.rd_subsidies * 0.6) + (state.parityReached ? 2 : 0),
    );
    const turbinePositions = [
      { rx: 0.14, ry: 0.56, s: 0.85 },
      { rx: 0.24, ry: 0.52, s: 0.72 },
      { rx: 0.36, ry: 0.54, s: 0.68 },
      { rx: 0.66, ry: 0.53, s: 0.75 },
      { rx: 0.78, ry: 0.56, s: 0.88 },
      { rx: 0.88, ry: 0.51, s: 0.7 },
      { rx: 0.52, ry: 0.5, s: 0.64 },
    ];
    const spinSpeed = 1.4 + state.cleanSharePct * 0.025;
    for (let i = 0; i < turbineCount; i++) {
      const pos = turbinePositions[i];
      this.drawWindTurbine(
        ctx,
        w * pos.rx,
        h * pos.ry,
        Math.min(w, h) * 0.11 * pos.s,
        this.time * spinSpeed + i * 1.1,
      );
    }

    // 4. Solar Panel Arrays on the sunlit meadow
    const solarRows = Math.min(
      6,
      1 + Math.floor((state.levers.rd_subsidies + (state.parityReached ? 2 : 0)) * 0.65),
    );
    this.drawSolarFarm(ctx, w * 0.63, h * 0.69, w * 0.24, h * 0.1, solarRows);

    // 5. High-Voltage Transmission Towers & animated energy pulses
    const hasBottleneck = state.activeEvents.some((e) => e.id === 'grid_bottleneck');
    const hasDeficit = state.activeEvents.some((e) => e.id === 'energy_deficit');
    this.drawTransmissionLine(
      ctx,
      w * 0.12,
      h * 0.68,
      w * 0.88,
      h * 0.66,
      state.levers.grid_transmission,
      hasBottleneck,
      hasDeficit,
    );

    // 6. Eco-Homes with Heat Pump comfort glows (bottom left)
    this.drawEcoVillage(ctx, w * 0.16, h * 0.74, state.levers.heat_pumps);

    // 7. Industry Hub (transitions from smoky coal stacks to clean green steel/hydrogen domes)
    this.drawIndustryHub(
      ctx,
      w * 0.42,
      h * 0.67,
      state.levers.industrial_decarb,
      state.cleanSharePct,
    );

    // 8. Title screen friendly mascots standing in the valley
    if (state.screen === 'title') {
      const bob = Math.sin(this.time * 2.6) * 5;
      const mascotH = Math.min(h * 0.28, w * 0.2, 195);
      this.drawMascotSprite(ctx, 'fox', w * 0.18, h * 0.77 + bob, mascotH);
      this.drawMascotSprite(
        ctx,
        'owl',
        w * 0.82,
        h * 0.73 - bob * 1.2,
        mascotH * 1.05,
      );
      this.drawMascotSprite(
        ctx,
        'beaver',
        w * 0.5,
        h * 0.84 + bob * 0.7,
        mascotH * 0.92,
      );
    }

    // 9. Active Milestone Celebration Mascot & Confetti!
    if (celebration && celebration.timer > 0) {
      const progress = 1 - celebration.timer / celebration.duration;
      const easeIn = Math.min(1, progress * 6);
      const easeOut = Math.min(1, celebration.timer * 3);
      const alpha = Math.min(easeIn, easeOut);
      const bounce = Math.sin(this.time * 9) * 8;
      ctx.save();
      ctx.globalAlpha = alpha;
      const size = Math.min(w, h) * 0.28;
      if (celebration.milestone.id === 'target_18') {
        this.drawMascotSprite(ctx, 'fox', w * 0.32, h * 0.52 + bounce, size * 0.9);
        this.drawMascotSprite(ctx, 'owl', w * 0.5, h * 0.46 - bounce, size);
        this.drawMascotSprite(
          ctx,
          'beaver',
          w * 0.68,
          h * 0.52 + bounce * 0.8,
          size * 0.9,
        );
      } else {
        this.drawMascotSprite(
          ctx,
          celebration.milestone.mascot,
          w * 0.5,
          h * 0.5 + bounce,
          size,
        );
      }
      ctx.restore();
    }

    // 10. Confetti particles
    for (const p of this.confetti) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size * 0.5, -p.size * 0.3, p.size, p.size * 0.6);
      ctx.restore();
    }
  }

  private drawMascotSprite(
    ctx: CanvasRenderingContext2D,
    id: MascotId,
    cx: number,
    cy: number,
    targetH: number,
  ): void {
    const img = this.art.mascots[id];
    if (!img || img.naturalHeight === 0) return;
    const scale = targetH / img.naturalHeight;
    const dw = img.naturalWidth * scale;
    const dh = img.naturalHeight * scale;
    ctx.drawImage(img, cx - dw * 0.5, cy - dh * 0.5, dw, dh);
  }

  private drawWindTurbine(
    ctx: CanvasRenderingContext2D,
    x: number,
    baseY: number,
    height: number,
    angle: number,
  ): void {
    const topY = baseY - height;
    ctx.save();
    // Tower
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = Math.max(2.5, height * 0.065);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, baseY);
    ctx.lineTo(x, topY);
    ctx.stroke();

    // Blades
    ctx.translate(x, topY);
    ctx.rotate(angle);
    const bladeLen = height * 0.48;
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1;
    for (let b = 0; b < 3; b++) {
      ctx.save();
      ctx.rotate((b * Math.PI * 2) / 3);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-bladeLen * 0.11, -bladeLen * 0.35);
      ctx.lineTo(0, -bladeLen);
      ctx.lineTo(bladeLen * 0.08, -bladeLen * 0.35);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    // Hub
    ctx.fillStyle = '#0284c7';
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(2.5, height * 0.055), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawSolarFarm(
    ctx: CanvasRenderingContext2D,
    startX: number,
    startY: number,
    areaW: number,
    areaH: number,
    rows: number,
  ): void {
    ctx.save();
    const cols = 4;
    const panelW = Math.max(16, (areaW / cols) * 0.78);
    const panelH = Math.max(9, (areaH / 4) * 0.72);
    for (let r = 0; r < Math.min(3, Math.ceil(rows / 2)); r++) {
      for (let c = 0; c < cols; c++) {
        if (r * cols + c >= rows * 2) break;
        const px = startX + c * (areaW / cols) + r * 6;
        const py = startY + r * (panelH + 8);
        // Panel shadow
        ctx.fillStyle = 'rgba(6, 78, 59, 0.25)';
        ctx.fillRect(px + 2, py + 3, panelW, panelH);
        // Deep blue solar surface
        ctx.fillStyle = '#0369a1';
        ctx.fillRect(px, py, panelW, panelH);
        // Shimmering sunlight reflection
        const glint = 0.25 + 0.2 * Math.sin(this.time * 2.2 + c + r);
        ctx.fillStyle = `rgba(125, 211, 252, ${glint})`;
        ctx.fillRect(px + 2, py + 2, panelW - 4, panelH * 0.45);
        // Frame
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(px, py, panelW, panelH);
      }
    }
    ctx.restore();
  }

  private drawTransmissionLine(
    ctx: CanvasRenderingContext2D,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    gridLevel: number,
    bottleneck: boolean,
    deficit: boolean,
  ): void {
    ctx.save();
    const towers = 4;
    const pts: Array<{ x: number; y: number }> = [];
    for (let i = 0; i < towers; i++) {
      const t = i / (towers - 1);
      const tx = x1 + (x2 - x1) * t;
      const ty = y1 + (y2 - y1) * t - Math.sin(t * Math.PI) * 14;
      pts.push({ x: tx, y: ty });
      // Draw pylon
      ctx.strokeStyle = gridLevel >= 3 ? '#e0f2fe' : '#64748b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(tx - 6, ty + 24);
      ctx.lineTo(tx, ty);
      ctx.lineTo(tx + 6, ty + 24);
      ctx.moveTo(tx - 10, ty + 6);
      ctx.lineTo(tx + 10, ty + 6);
      ctx.stroke();
    }

    // Power cables
    const lineColor = deficit
      ? '#ef4444'
      : bottleneck
        ? '#f59e0b'
        : '#38bdf8';
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = 1.8 + Math.min(2.2, gridLevel * 0.25);
    ctx.beginPath();
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      ctx.moveTo(a.x, a.y + 6);
      ctx.quadraticCurveTo(
        (a.x + b.x) * 0.5,
        (a.y + b.y) * 0.5 + 16,
        b.x,
        b.y + 6,
      );
    }
    ctx.stroke();

    // Animated energy pulses along line
    const pulseCount = 3 + Math.min(5, gridLevel);
    for (let p = 0; p < pulseCount; p++) {
      const frac = ((this.time * (bottleneck ? 0.12 : 0.32) + p / pulseCount) % 1);
      const segFloat = frac * (pts.length - 1);
      const idx = Math.min(pts.length - 2, Math.floor(segFloat));
      const localT = segFloat - idx;
      const a = pts[idx];
      const b = pts[idx + 1];
      const px = a.x + (b.x - a.x) * localT;
      const py =
        a.y +
        6 +
        (b.y - a.y) * localT +
        4 * localT * (1 - localT) * 10;
      ctx.fillStyle = deficit ? '#fecaca' : bottleneck ? '#fde68a' : '#a7f3d0';
      ctx.beginPath();
      ctx.arc(px, py, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawEcoVillage(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    heatPumpLevel: number,
  ): void {
    ctx.save();
    for (let i = 0; i < 3; i++) {
      const hx = x + i * 34;
      const hy = y + (i % 2) * 8;
      // House body
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(hx, hy, 24, 18);
      // Roof (turns emerald solar-tiled as heat pumps level up!)
      ctx.fillStyle = heatPumpLevel >= i + 1 ? '#059669' : '#475569';
      ctx.beginPath();
      ctx.moveTo(hx - 3, hy);
      ctx.lineTo(hx + 12, hy - 11);
      ctx.lineTo(hx + 27, hy);
      ctx.closePath();
      ctx.fill();
      // Warm window
      ctx.fillStyle = '#fde047';
      ctx.fillRect(hx + 8, hy + 5, 8, 7);
    }
    ctx.restore();
  }

  private drawIndustryHub(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    industryLevel: number,
    cleanShare: number,
  ): void {
    ctx.save();
    const isGreen = industryLevel >= 4 || cleanShare >= 65;
    // Factory hall
    ctx.fillStyle = isGreen ? '#ecfdf5' : '#64748b';
    ctx.fillRect(x, y, 48, 22);
    ctx.fillStyle = isGreen ? '#10b981' : '#334155';
    ctx.fillRect(x, y, 48, 5);

    // Smokestacks fade out as industry decarbonizes
    if (industryLevel < 7) {
      ctx.fillStyle = '#475569';
      ctx.fillRect(x + 8, y - 18, 7, 18);
      ctx.fillRect(x + 22, y - 14, 7, 14);
      const smokeAlpha = Math.max(0.05, 0.45 - industryLevel * 0.06);
      ctx.fillStyle = `rgba(100, 116, 139, ${smokeAlpha})`;
      const drift = (this.time * 14) % 24;
      ctx.beginPath();
      ctx.arc(x + 12 + drift * 0.6, y - 22 - drift * 0.5, 6, 0, Math.PI * 2);
      ctx.arc(x + 25 + drift * 0.4, y - 18 - drift * 0.4, 5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Clean emerald eco-dome!
      ctx.fillStyle = 'rgba(52, 211, 153, 0.75)';
      ctx.beginPath();
      ctx.arc(x + 24, y, 16, Math.PI, 0);
      ctx.fill();
    }
    ctx.restore();
  }
}

/**
 * Renders the 3 live animated vector charts cleanly onto their HiDPI canvases.
 */
export function renderCharts(
  warmingCanvas: HTMLCanvasElement,
  costCanvas: HTMLCanvasElement,
  mixCanvas: HTMLCanvasElement,
  state: SimState,
): void {
  renderWarmingChart(warmingCanvas, state);
  renderCostChart(costCanvas, state);
  renderMixChart(mixCanvas, state);
}

function prepChartCanvas(
  canvas: HTMLCanvasElement,
): { ctx: CanvasRenderingContext2D; w: number; h: number } | null {
  const rect = canvas.getBoundingClientRect();
  if (rect.width < 20 || rect.height < 20) return null;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const tw = Math.round(rect.width * dpr);
  const th = Math.round(rect.height * dpr);
  if (canvas.width !== tw || canvas.height !== th) {
    canvas.width = tw;
    canvas.height = th;
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, rect.width, rect.height);
  return { ctx, w: rect.width, h: rect.height };
}

function renderWarmingChart(
  canvas: HTMLCanvasElement,
  state: SimState,
): void {
  const prep = prepChartCanvas(canvas);
  if (!prep) return;
  const { ctx, w, h } = prep;
  const pad = { l: 38, r: 12, t: 10, b: 20 };
  const pw = w - pad.l - pad.r;
  const ph = h - pad.t - pad.b;

  const minY = 1.5;
  const maxY = 3.8;
  const mapX = (turn: number) => pad.l + (turn / state.maxTurns) * pw;
  const mapY = (val: number) =>
    pad.t + (1 - (val - minY) / (maxY - minY)) * ph;

  // Target safe zone band (<= 1.8°C)
  const y18 = mapY(1.8);
  ctx.fillStyle = 'rgba(16, 185, 129, 0.14)';
  ctx.fillRect(pad.l, y18, pw, pad.t + ph - y18);

  // Horizontal reference grid lines
  ctx.font = 'bold 10px "SpaceMono", monospace';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (const val of [3.5, 2.5, 1.8]) {
    const gy = mapY(val);
    ctx.strokeStyle =
      val === 1.8
        ? 'rgba(16, 185, 129, 0.85)'
        : val === 3.5
          ? 'rgba(239, 68, 68, 0.45)'
          : 'rgba(148, 163, 184, 0.3)';
    ctx.lineWidth = val === 1.8 ? 1.5 : 1;
    ctx.setLineDash(val === 1.8 ? [4, 3] : [2, 3]);
    ctx.beginPath();
    ctx.moveTo(pad.l, gy);
    ctx.lineTo(pad.l + pw, gy);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = val === 1.8 ? '#047857' : val === 3.5 ? '#dc2626' : '#475569';
    ctx.fillText(`+${val.toFixed(1)}°`, pad.l - 5, gy);
  }

  // X-axis year ticks
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#64748b';
  for (const yr of [2025, 2035, 2050]) {
    const t = (yr - 2025) * 4;
    ctx.fillText(`${yr}`, mapX(t), pad.t + ph + 4);
  }

  // Player warming curve
  if (state.history.length > 0) {
    ctx.beginPath();
    state.history.forEach((pt, idx) => {
      const x = mapX(pt.turn);
      const y = mapY(pt.warming);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = state.projectedWarming <= 2.0 ? '#059669' : '#0284c7';
    ctx.lineWidth = 2.8;
    ctx.lineJoin = 'round';
    ctx.stroke();

    // Area gradient under curve
    const last = state.history[state.history.length - 1];
    ctx.lineTo(mapX(last.turn), pad.t + ph);
    ctx.lineTo(mapX(0), pad.t + ph);
    ctx.closePath();
    const grad = ctx.createLinearGradient(0, pad.t, 0, pad.t + ph);
    grad.addColorStop(0, 'rgba(14, 165, 233, 0.25)');
    grad.addColorStop(1, 'rgba(16, 185, 129, 0.04)');
    ctx.fillStyle = grad;
    ctx.fill();

    // Current dot
    ctx.fillStyle = state.projectedWarming <= 1.85 ? '#10b981' : '#0284c7';
    ctx.beginPath();
    ctx.arc(mapX(last.turn), mapY(last.warming), 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.8;
    ctx.stroke();
  }
}

function renderCostChart(canvas: HTMLCanvasElement, state: SimState): void {
  const prep = prepChartCanvas(canvas);
  if (!prep) return;
  const { ctx, w, h } = prep;
  const pad = { l: 38, r: 12, t: 10, b: 20 };
  const pw = w - pad.l - pad.r;
  const ph = h - pad.t - pad.b;

  const minY = 0;
  const maxY = 135;
  const mapX = (turn: number) => pad.l + (turn / state.maxTurns) * pw;
  const mapY = (val: number) =>
    pad.t + (1 - (val - minY) / (maxY - minY)) * ph;

  // Fossil fuel parity line ($68/MWh)
  const yParity = mapY(state.fossilCostPerMWh);
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 1.6;
  ctx.setLineDash([5, 3]);
  ctx.beginPath();
  ctx.moveTo(pad.l, yParity);
  ctx.lineTo(pad.l + pw, yParity);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.font = 'bold 10px "SpaceMono", monospace';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (const val of [120, 68, 20]) {
    const gy = mapY(val);
    ctx.fillStyle = val === 68 ? '#b45309' : '#475569';
    ctx.fillText(`$${val}`, pad.l - 5, gy);
  }

  // Parity label
  ctx.textAlign = 'right';
  ctx.textBaseline = 'bottom';
  ctx.fillStyle = '#b45309';
  ctx.fillText('Fossil Parity', pad.l + pw - 2, yParity - 3);

  // Clean cost curve
  if (state.history.length > 0) {
    ctx.beginPath();
    state.history.forEach((pt, idx) => {
      const x = mapX(pt.turn);
      const y = mapY(pt.cleanCost);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 2.8;
    ctx.lineJoin = 'round';
    ctx.stroke();

    const last = state.history[state.history.length - 1];
    ctx.fillStyle = '#059669';
    ctx.beginPath();
    ctx.arc(mapX(last.turn), mapY(last.cleanCost), 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.8;
    ctx.stroke();
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#64748b';
  for (const yr of [2025, 2035, 2050]) {
    const t = (yr - 2025) * 4;
    ctx.fillText(`${yr}`, mapX(t), pad.t + ph + 4);
  }
}

function renderMixChart(canvas: HTMLCanvasElement, state: SimState): void {
  const prep = prepChartCanvas(canvas);
  if (!prep) return;
  const { ctx, w, h } = prep;
  const pad = { l: 38, r: 12, t: 10, b: 20 };
  const pw = w - pad.l - pad.r;
  const ph = h - pad.t - pad.b;

  const maxGW = Math.max(220, state.transmissionCapGW + 25, state.demandGW + 25);
  const mapX = (turn: number) => pad.l + (turn / state.maxTurns) * pw;
  const mapY = (val: number) => pad.t + (1 - val / maxGW) * ph;

  ctx.font = 'bold 10px "SpaceMono", monospace';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (const frac of [1, 0.5, 0]) {
    const val = Math.round(maxGW * frac);
    const gy = mapY(val);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pad.l, gy);
    ctx.lineTo(pad.l + pw, gy);
    ctx.stroke();
    ctx.fillStyle = '#475569';
    ctx.fillText(`${val}`, pad.l - 5, gy);
  }

  if (state.history.length > 0) {
    // Clean supply filled area
    ctx.beginPath();
    ctx.moveTo(mapX(0), pad.t + ph);
    state.history.forEach((pt) => {
      ctx.lineTo(mapX(pt.turn), mapY(pt.cleanSupplyGW));
    });
    const last = state.history[state.history.length - 1];
    ctx.lineTo(mapX(last.turn), pad.t + ph);
    ctx.closePath();
    ctx.fillStyle = 'rgba(16, 185, 129, 0.45)';
    ctx.fill();

    // Clean supply stroke
    ctx.beginPath();
    state.history.forEach((pt, idx) => {
      const x = mapX(pt.turn);
      const y = mapY(pt.cleanSupplyGW);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = '#059669';
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Demand curve (sky/slate dashed)
    ctx.beginPath();
    state.history.forEach((pt, idx) => {
      const x = mapX(pt.turn);
      const y = mapY(pt.demandGW);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 2]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Transmission Cap line
    ctx.beginPath();
    state.history.forEach((pt, idx) => {
      const x = mapX(pt.turn);
      const y = mapY(pt.transmissionCapGW);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }

  // Mini legend at top right
  ctx.textAlign = 'right';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#047857';
  ctx.fillText('■ Clean  --Demand  —GridCap', pad.l + pw, pad.t);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#64748b';
  for (const yr of [2025, 2035, 2050]) {
    const t = (yr - 2025) * 4;
    ctx.fillText(`${yr}`, mapX(t), pad.t + ph + 4);
  }
}
