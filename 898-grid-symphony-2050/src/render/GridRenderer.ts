import { GridSim } from '../sim/GridSim';
import { GridCell, RegionId, SeasonId, ToolId, WeatherId } from '../types';

interface WeatherParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
}

const REGION_FILL: Record<RegionId, string> = {
  ocean: 'rgba(8, 17, 36, 0)',
  south: 'rgba(245, 158, 11, 0.10)',
  coast: 'rgba(56, 189, 248, 0.11)',
  heartland: 'rgba(16, 185, 129, 0.09)',
  north: 'rgba(129, 140, 248, 0.11)',
};

const REGION_STROKE: Record<RegionId, string> = {
  ocean: 'rgba(30, 58, 100, 0.15)',
  south: 'rgba(251, 191, 36, 0.28)',
  coast: 'rgba(56, 189, 248, 0.30)',
  heartland: 'rgba(52, 211, 153, 0.26)',
  north: 'rgba(165, 180, 252, 0.30)',
};

const REGION_LABELS: Array<{ id: RegionId; name: string; col: number; row: number; color: string }> = [
  { id: 'coast', name: 'WINDY COAST', col: 2.5, row: 2.35, color: '#7dd3fc' },
  { id: 'north', name: 'NORTHERN PEAKS', col: 8.5, row: 1.35, color: '#c7d2fe' },
  { id: 'heartland', name: 'CENTRAL HEARTLAND', col: 8.5, row: 4.35, color: '#6ee7b7' },
  { id: 'south', name: 'SUNBELT SOUTH', col: 7.0, row: 7.65, color: '#fde68a' },
];

export class GridRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 1280;
  private height = 720;
  private dpr = 1;

  // Computed grid transform
  public tileSize = 56;
  public offsetX = 0;
  public offsetY = 0;

  private animTime = 0;
  private particles: WeatherParticle[] = [];
  public hoveredCell: { col: number; row: number } | null = null;
  public highlightCells: Array<[number, number]> = [];
  public activeTool: ToolId = 'ac';

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D Canvas context unavailable');
    this.ctx = ctx;
    this.initParticles();
    this.resize();
  }

  private initParticles(): void {
    this.particles = [];
    for (let i = 0; i < 65; i++) {
      this.particles.push({
        x: Math.random(),
        y: Math.random(),
        vx: 0.02 + Math.random() * 0.04,
        vy: 0.01 + Math.random() * 0.03,
        size: 1.5 + Math.random() * 2.5,
        alpha: 0.25 + Math.random() * 0.55,
      });
    }
  }

  public resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    this.width = Math.max(320, Math.floor(rect.width || window.innerWidth));
    this.height = Math.max(300, Math.floor(rect.height || window.innerHeight));
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  private computeLayout(cols: number, rows: number): void {
    const isPortrait = this.height > this.width;
    const isCompact = this.height < 460 || this.width < 680;
    const topPad = isCompact ? 62 : isPortrait ? 132 : 112;
    const bottomPad = isCompact ? 104 : isPortrait ? 136 : 102;
    const sidePad = isCompact ? 14 : 28;

    const availW = Math.max(200, this.width - sidePad * 2);
    const availH = Math.max(160, this.height - topPad - bottomPad);

    this.tileSize = Math.floor(Math.min(availW / cols, availH / rows));
    const boardW = this.tileSize * cols;
    const boardH = this.tileSize * rows;
    this.offsetX = Math.floor((this.width - boardW) / 2);
    this.offsetY = Math.floor(topPad + (availH - boardH) / 2);
  }

  public screenToCell(
    clientX: number,
    clientY: number,
    cols: number,
    rows: number
  ): { col: number; row: number } | null {
    const rect = this.canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const col = Math.floor((x - this.offsetX) / this.tileSize);
    const row = Math.floor((y - this.offsetY) / this.tileSize);
    if (col < 0 || col >= cols || row < 0 || row >= rows) return null;
    return { col, row };
  }

  public render(sim: GridSim, dt: number): void {
    this.animTime += dt;
    const cols = sim.level.cols;
    const rows = sim.level.rows;
    this.computeLayout(cols, rows);

    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    // 1. Deep midnight-navy ocean backdrop with seasonal atmosphere tint
    this.drawBackdrop(ctx, sim.currentSeason, sim.currentWeather);

    // 2. Continental grid tiles, coastline glow, rivers & mountains
    this.drawContinent(ctx, sim);

    // 3. Region watermark labels
    this.drawRegionLabels(ctx, sim);

    // 4. Power lines (AC & HVDC) + animated glowing energy pulses
    this.drawPowerLines(ctx, sim);

    // 5. Power facilities, batteries & cities
    this.drawNodes(ctx, sim);

    // 6. Tutorial spotlight rings & hover cursor preview
    this.drawHighlightsAndHover(ctx, sim);

    // 7. Live seasonal weather particles
    this.drawWeatherParticles(ctx, sim.currentSeason, sim.currentWeather, dt);
  }

  private drawBackdrop(
    ctx: CanvasRenderingContext2D,
    season: SeasonId,
    weather: WeatherId
  ): void {
    const grad = ctx.createRadialGradient(
      this.width * 0.5,
      this.height * 0.45,
      40,
      this.width * 0.5,
      this.height * 0.5,
      Math.max(this.width, this.height) * 0.78
    );

    if (season === 'summer') {
      grad.addColorStop(0, '#0f1f3d');
      grad.addColorStop(1, '#060c1a');
    } else if (season === 'autumn') {
      grad.addColorStop(0, '#141a33');
      grad.addColorStop(1, '#070a16');
    } else if (season === 'winter') {
      grad.addColorStop(0, '#0d1d38');
      grad.addColorStop(1, '#040814');
    } else {
      grad.addColorStop(0, '#0b1e36');
      grad.addColorStop(1, '#050b18');
    }

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);

    // Subtle global coordinate lines
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.05)';
    ctx.lineWidth = 1;
    const step = Math.max(36, this.tileSize);
    ctx.beginPath();
    for (let x = this.offsetX % step; x < this.width; x += step) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, this.height);
    }
    for (let y = this.offsetY % step; y < this.height; y += step) {
      ctx.moveTo(0, y);
      ctx.lineTo(this.width, y);
    }
    ctx.stroke();

    // Subtle seasonal light wash
    if (season === 'summer' && weather === 'sunny') {
      const sunGrad = ctx.createRadialGradient(
        this.width * 0.5,
        this.height * 0.85,
        10,
        this.width * 0.5,
        this.height * 0.85,
        this.width * 0.55
      );
      sunGrad.addColorStop(0, 'rgba(251, 191, 36, 0.09)');
      sunGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = sunGrad;
      ctx.fillRect(0, 0, this.width, this.height);
    } else if (season === 'winter') {
      const iceGrad = ctx.createRadialGradient(
        this.width * 0.55,
        this.height * 0.15,
        10,
        this.width * 0.55,
        this.height * 0.15,
        this.width * 0.55
      );
      iceGrad.addColorStop(0, 'rgba(147, 197, 253, 0.10)');
      iceGrad.addColorStop(1, 'rgba(147, 197, 253, 0)');
      ctx.fillStyle = iceGrad;
      ctx.fillRect(0, 0, this.width, this.height);
    }
  }

  private drawContinent(ctx: CanvasRenderingContext2D, sim: GridSim): void {
    const ts = this.tileSize;
    const rows = sim.level.rows;
    const cols = sim.level.cols;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cell = sim.grid[r][c];
        if (cell.terrain === 'ocean') continue;

        const x = this.offsetX + c * ts;
        const y = this.offsetY + r * ts;
        const pad = 2;

        // Land tile base
        ctx.fillStyle = '#0d1b32';
        this.roundRect(ctx, x + pad, y + pad, ts - pad * 2, ts - pad * 2, 7);
        ctx.fill();

        // Region tint overlay
        ctx.fillStyle = REGION_FILL[cell.region];
        this.roundRect(ctx, x + pad, y + pad, ts - pad * 2, ts - pad * 2, 7);
        ctx.fill();

        // Crisp tactical grid border
        ctx.strokeStyle = REGION_STROKE[cell.region];
        ctx.lineWidth = 1.25;
        ctx.stroke();

        // Terrain overlays: River, Mountain, Pass
        if (cell.terrain === 'river') {
          this.drawRiverTile(ctx, x, y, ts);
        } else if (cell.terrain === 'mountain') {
          this.drawMountainTile(ctx, x, y, ts);
        } else if (cell.terrain === 'pass') {
          this.drawPassTile(ctx, x, y, ts);
        }
      }
    }
  }

  private drawRiverTile(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    ts: number
  ): void {
    const cx = x + ts * 0.5;
    ctx.save();
    ctx.fillStyle = 'rgba(14, 165, 233, 0.28)';
    ctx.fillRect(x + ts * 0.16, y, ts * 0.68, ts);

    // Animated flowing cerulean current lines
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.72)';
    ctx.lineWidth = 2;
    const flowOffset = (this.animTime * 22) % ts;
    for (let i = -1; i <= 1; i++) {
      const sy = y + ((flowOffset + i * (ts * 0.5)) % ts);
      ctx.beginPath();
      ctx.moveTo(cx - ts * 0.12, sy);
      ctx.quadraticCurveTo(cx + ts * 0.06, sy + ts * 0.14, cx - ts * 0.08, sy + ts * 0.28);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawMountainTile(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    ts: number
  ): void {
    ctx.save();
    ctx.fillStyle = 'rgba(71, 85, 105, 0.55)';
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.75)';
    ctx.lineWidth = 1.5;

    // Back peak
    ctx.beginPath();
    ctx.moveTo(x + ts * 0.12, y + ts * 0.82);
    ctx.lineTo(x + ts * 0.42, y + ts * 0.24);
    ctx.lineTo(x + ts * 0.72, y + ts * 0.82);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Front peak
    ctx.fillStyle = 'rgba(51, 65, 85, 0.85)';
    ctx.beginPath();
    ctx.moveTo(x + ts * 0.34, y + ts * 0.84);
    ctx.lineTo(x + ts * 0.66, y + ts * 0.30);
    ctx.lineTo(x + ts * 0.90, y + ts * 0.84);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Snow cap highlight
    ctx.fillStyle = 'rgba(226, 232, 240, 0.75)';
    ctx.beginPath();
    ctx.moveTo(x + ts * 0.42, y + ts * 0.24);
    ctx.lineTo(x + ts * 0.34, y + ts * 0.40);
    ctx.lineTo(x + ts * 0.49, y + ts * 0.38);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  private drawPassTile(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    ts: number
  ): void {
    ctx.save();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
    ctx.setLineDash([4, 3]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x + ts * 0.22, y + 4);
    ctx.lineTo(x + ts * 0.22, y + ts - 4);
    ctx.moveTo(x + ts * 0.78, y + 4);
    ctx.lineTo(x + ts * 0.78, y + ts - 4);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = 'rgba(203, 213, 225, 0.5)';
    ctx.font = `700 ${Math.max(8, Math.floor(ts * 0.17))}px "Chakra Petch", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('PASS', x + ts * 0.5, y + ts * 0.84);
    ctx.restore();
  }

  private drawRegionLabels(ctx: CanvasRenderingContext2D, sim: GridSim): void {
    const activeSet = new Set<RegionId>();
    for (const row of sim.grid) {
      for (const cell of row) {
        if (cell.region !== 'ocean') activeSet.add(cell.region);
      }
    }

    const fontSize = Math.max(9, Math.min(13, Math.floor(this.tileSize * 0.21)));
    ctx.save();
    ctx.font = `700 ${fontSize}px "Chakra Petch", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (const lbl of REGION_LABELS) {
      if (!activeSet.has(lbl.id)) continue;
      const x = this.offsetX + lbl.col * this.tileSize;
      const y = this.offsetY + lbl.row * this.tileSize;
      ctx.fillStyle = 'rgba(5, 11, 24, 0.62)';
      const w = ctx.measureText(lbl.name).width + 12;
      this.roundRect(ctx, x - w / 2, y - fontSize * 0.75, w, fontSize * 1.5, 4);
      ctx.fill();
      ctx.fillStyle = lbl.color;
      ctx.globalAlpha = 0.85;
      ctx.fillText(lbl.name, x, y);
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  private drawPowerLines(ctx: CanvasRenderingContext2D, sim: GridSim): void {
    const ts = this.tileSize;
    ctx.save();
    ctx.lineCap = 'round';

    // Draw wire segments with radiant outer glow + bright inner core
    for (const edge of sim.flowEdges) {
      const x1 = this.offsetX + (edge.c1 + 0.5) * ts;
      const y1 = this.offsetY + (edge.r1 + 0.5) * ts;
      const x2 = this.offsetX + (edge.c2 + 0.5) * ts;
      const y2 = this.offsetY + (edge.r2 + 0.5) * ts;

      const isHvdc = edge.wire === 'hvdc';
      const baseColor = isHvdc ? '#e879f9' : '#22d3ee';

      // Outer glow
      ctx.strokeStyle = isHvdc ? 'rgba(232, 121, 249, 0.34)' : 'rgba(34, 211, 238, 0.30)';
      ctx.lineWidth = isHvdc ? Math.max(9, ts * 0.2) : Math.max(6, ts * 0.14);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      // Core line
      ctx.strokeStyle = edge.intensity > 0.05 ? baseColor : 'rgba(100, 116, 139, 0.65)';
      ctx.lineWidth = isHvdc ? 3.5 : 2.5;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      // Animated energy pulse dots along active wires
      if (edge.intensity > 0.05) {
        const speed = 0.65 + edge.intensity * 1.1;
        const phase = (this.animTime * speed) % 1;
        const t = edge.direction === 1 ? phase : 1 - phase;
        const px = x1 + (x2 - x1) * t;
        const py = y1 + (y2 - y1) * t;

        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = edge.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(px, py, isHvdc ? 4.2 : 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    }

    // Draw junction hubs on wire-only tiles so circuits look crisp
    for (const row of sim.grid) {
      for (const cell of row) {
        if (cell.wire === 'none' || cell.node !== 'none') continue;
        const cx = this.offsetX + (cell.col + 0.5) * ts;
        const cy = this.offsetY + (cell.row + 0.5) * ts;
        const isHvdc = cell.wire === 'hvdc';
        ctx.fillStyle = isHvdc ? '#f0abfc' : '#67e8f9';
        ctx.beginPath();
        ctx.arc(cx, cy, isHvdc ? 4.8 : 3.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  private drawNodes(ctx: CanvasRenderingContext2D, sim: GridSim): void {
    const ts = this.tileSize;
    for (const row of sim.grid) {
      for (const cell of row) {
        if (cell.node === 'none') continue;
        const cx = this.offsetX + (cell.col + 0.5) * ts;
        const cy = this.offsetY + (cell.row + 0.5) * ts;
        const rad = ts * 0.36;

        if (cell.node === 'solar') this.drawSolarNode(ctx, cx, cy, rad, cell);
        else if (cell.node === 'wind') this.drawWindNode(ctx, cx, cy, rad, cell);
        else if (cell.node === 'nuclear') this.drawNuclearNode(ctx, cx, cy, rad, cell);
        else if (cell.node === 'battery') this.drawBatteryNode(ctx, cx, cy, rad, cell);
        else if (cell.node === 'city') this.drawCityNode(ctx, cx, cy, rad, ts, cell);
      }
    }
  }

  private drawSolarNode(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    cell: GridCell
  ): void {
    ctx.save();
    ctx.fillStyle = 'rgba(251, 191, 36, 0.16)';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2;
    ctx.shadowColor = '#fbbf24';
    ctx.shadowBlur = cell.currentOutputMW > 20 ? 12 : 4;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Solar panel grid icon
    const pw = r * 1.1;
    const ph = r * 0.72;
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(cx - pw / 2, cy - ph / 2, pw, ph);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(cx, cy - ph / 2);
    ctx.lineTo(cx, cy + ph / 2);
    ctx.moveTo(cx - pw / 2, cy);
    ctx.lineTo(cx + pw / 2, cy);
    ctx.stroke();

    this.drawMiniBadge(ctx, cx, cy + r + 5, `${Math.round(cell.currentOutputMW)}MW`, '#fde68a');
    ctx.restore();
  }

  private drawWindNode(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    cell: GridCell
  ): void {
    ctx.save();
    ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Tower
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx, cy + r * 0.65);
    ctx.stroke();

    // Spinning 3-blade rotor
    const spinSpeed = 1.2 + (cell.currentOutputMW / 55) * 3.5;
    const angle = this.animTime * spinSpeed;
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 3; i++) {
      const a = angle + (i * Math.PI * 2) / 3;
      ctx.beginPath();
      ctx.moveTo(cx, cy - r * 0.08);
      ctx.lineTo(cx + Math.cos(a) * r * 0.65, cy - r * 0.08 + Math.sin(a) * r * 0.65);
      ctx.stroke();
    }

    this.drawMiniBadge(ctx, cx, cy + r + 5, `${Math.round(cell.currentOutputMW)}MW`, '#bae6fd');
    ctx.restore();
  }

  private drawNuclearNode(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    cell: GridCell
  ): void {
    ctx.save();
    ctx.fillStyle = 'rgba(52, 211, 153, 0.18)';
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 2.4;
    ctx.shadowColor = '#34d399';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Atom / Clean Firm Core rings
    ctx.strokeStyle = '#a7f3d0';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 3; i++) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((i * Math.PI) / 3 + this.animTime * 0.35);
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.62, r * 0.26, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = '#34d399';
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.18, 0, Math.PI * 2);
    ctx.fill();

    this.drawMiniBadge(ctx, cx, cy + r + 5, `${Math.round(cell.currentOutputMW)}MW`, '#6ee7b7');
    ctx.restore();
  }

  private drawBatteryNode(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    cell: GridCell
  ): void {
    ctx.save();
    const pct =
      cell.batteryCapacityMWh > 0 ? cell.batteryChargeMWh / cell.batteryCapacityMWh : 0;
    const isCharging = cell.batteryFlowMW > 1;
    const isDischarging = cell.batteryFlowMW < -1;
    const ringColor = isCharging ? '#34d399' : isDischarging ? '#c084fc' : '#a78bfa';

    ctx.fillStyle = 'rgba(167, 139, 250, 0.16)';
    ctx.strokeStyle = ringColor;
    ctx.lineWidth = 2.2;
    ctx.shadowColor = ringColor;
    ctx.shadowBlur = isCharging || isDischarging ? 12 : 5;
    this.roundRect(ctx, cx - r * 0.82, cy - r * 0.88, r * 1.64, r * 1.76, 6);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Live vertical charge bar
    const innerH = r * 1.3;
    const innerW = r * 1.05;
    const fillH = Math.max(2, innerH * pct);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
    ctx.fillRect(cx - innerW / 2, cy - innerH / 2, innerW, innerH);
    ctx.fillStyle = ringColor;
    ctx.fillRect(cx - innerW / 2, cy + innerH / 2 - fillH, innerW, fillH);

    const arrow = isCharging ? '▲' : isDischarging ? '▼' : '';
    this.drawMiniBadge(ctx, cx, cy + r + 5, `${Math.round(pct * 100)}%${arrow}`, '#ddd6fe');
    ctx.restore();
  }

  private drawCityNode(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    ts: number,
    cell: GridCell
  ): void {
    ctx.save();
    const usingFossil = cell.fossilBackupMW > 2;
    const isLit = cell.powered && !usingFossil;
    const statusColor = isLit ? '#22d3ee' : usingFossil ? '#fb923c' : '#fb7185';
    const pulse = !isLit ? 0.55 + 0.45 * Math.sin(this.animTime * 6) : 1;

    ctx.fillStyle = isLit
      ? 'rgba(34, 211, 238, 0.18)'
      : usingFossil
      ? 'rgba(251, 146, 60, 0.22)'
      : `rgba(251, 113, 133, ${0.18 + 0.22 * pulse})`;
    ctx.strokeStyle = statusColor;
    ctx.lineWidth = 2.6;
    ctx.shadowColor = statusColor;
    ctx.shadowBlur = isLit ? 14 : 18 * pulse;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Crisp city skyline vector
    ctx.fillStyle = isLit ? '#f8fafc' : '#cbd5e1';
    const bw = r * 0.34;
    ctx.fillRect(cx - bw * 1.45, cy - r * 0.22, bw * 0.85, r * 0.72);
    ctx.fillRect(cx - bw * 0.42, cy - r * 0.62, bw * 0.9, r * 1.12);
    ctx.fillRect(cx + bw * 0.62, cy - r * 0.35, bw * 0.82, r * 0.85);

    // Lit windows
    ctx.fillStyle = isLit ? '#fde047' : '#334155';
    ctx.fillRect(cx - bw * 0.2, cy - r * 0.42, bw * 0.22, r * 0.16);
    ctx.fillRect(cx + bw * 0.12, cy - r * 0.42, bw * 0.22, r * 0.16);
    ctx.fillRect(cx - bw * 0.2, cy - r * 0.14, bw * 0.22, r * 0.16);

    // City name plate above
    if (cell.cityName) {
      const fontSize = Math.max(10, Math.min(13, Math.floor(ts * 0.22)));
      ctx.font = `700 ${fontSize}px "Chakra Petch", sans-serif`;
      const tw = ctx.measureText(cell.cityName).width + 10;
      ctx.fillStyle = 'rgba(7, 13, 28, 0.86)';
      this.roundRect(ctx, cx - tw / 2, cy - r - fontSize - 7, tw, fontSize + 5, 4);
      ctx.fill();
      ctx.strokeStyle = statusColor;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(cell.cityName, cx, cy - r - fontSize * 0.5 - 4);
    }

    // Demand readout below
    const label = isLit
      ? `${Math.round(cell.currentDemandMW)}MW ✓`
      : usingFossil
      ? `FOSSIL!`
      : `DARK ${Math.round(cell.currentDemandMW)}MW`;
    this.drawMiniBadge(ctx, cx, cy + r + 7, label, isLit ? '#67e8f9' : '#fda4af');
    ctx.restore();
  }

  private drawMiniBadge(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    text: string,
    color: string
  ): void {
    const fontSize = Math.max(9, Math.min(11, Math.floor(this.tileSize * 0.18)));
    ctx.font = `700 ${fontSize}px "Space Mono", monospace`;
    const tw = ctx.measureText(text).width + 8;
    ctx.fillStyle = 'rgba(5, 11, 24, 0.85)';
    this.roundRect(ctx, cx - tw / 2, cy - fontSize * 0.65, tw, fontSize * 1.3, 3);
    ctx.fill();
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, cx, cy);
  }

  private drawHighlightsAndHover(ctx: CanvasRenderingContext2D, sim: GridSim): void {
    const ts = this.tileSize;
    ctx.save();

    // Tutorial glowing spotlight tiles
    if (this.highlightCells.length > 0) {
      const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 5.2);
      for (const [col, row] of this.highlightCells) {
        const x = this.offsetX + col * ts;
        const y = this.offsetY + row * ts;
        ctx.strokeStyle = `rgba(34, 211, 238, ${0.55 + 0.45 * pulse})`;
        ctx.fillStyle = `rgba(34, 211, 238, ${0.10 + 0.14 * pulse})`;
        ctx.lineWidth = 2.6;
        this.roundRect(ctx, x + 3, y + 3, ts - 6, ts - 6, 8);
        ctx.fill();
        ctx.stroke();
      }
    }

    // Hover preview
    if (this.hoveredCell) {
      const { col, row } = this.hoveredCell;
      const check = sim.canApplyTool(col, row, this.activeTool);
      const x = this.offsetX + col * ts;
      const y = this.offsetY + row * ts;
      ctx.strokeStyle = check.ok ? 'rgba(52, 211, 153, 0.9)' : 'rgba(251, 113, 133, 0.75)';
      ctx.fillStyle = check.ok ? 'rgba(52, 211, 153, 0.14)' : 'rgba(251, 113, 133, 0.10)';
      ctx.lineWidth = 2;
      this.roundRect(ctx, x + 2, y + 2, ts - 4, ts - 4, 7);
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
  }

  private drawWeatherParticles(
    ctx: CanvasRenderingContext2D,
    season: SeasonId,
    weather: WeatherId,
    dt: number
  ): void {
    ctx.save();
    for (const p of this.particles) {
      let vx = p.vx;
      let vy = p.vy;

      if (season === 'winter') {
        vx = 0.015;
        vy = 0.065;
      } else if (weather === 'windy' || season === 'autumn') {
        vx = 0.14;
        vy = 0.015;
      } else if (season === 'summer') {
        vx = 0.01;
        vy = -0.015;
      }

      p.x = (p.x + vx * dt + 1) % 1;
      p.y = (p.y + vy * dt + 1) % 1;

      const px = p.x * this.width;
      const py = p.y * this.height;

      if (season === 'winter') {
        ctx.fillStyle = `rgba(224, 242, 254, ${p.alpha * 0.7})`;
        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else if (weather === 'windy' || season === 'autumn') {
        ctx.strokeStyle =
          season === 'autumn'
            ? `rgba(251, 146, 60, ${p.alpha * 0.42})`
            : `rgba(125, 211, 252, ${p.alpha * 0.45})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px + 18 + p.size * 5, py + 2);
        ctx.stroke();
      } else if (season === 'summer') {
        ctx.fillStyle = `rgba(253, 224, 71, ${p.alpha * 0.35})`;
        ctx.beginPath();
        ctx.arc(px, py, p.size * 0.9, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = `rgba(110, 231, 183, ${p.alpha * 0.35})`;
        ctx.beginPath();
        ctx.arc(px, py, p.size * 0.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  private roundRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number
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
}
