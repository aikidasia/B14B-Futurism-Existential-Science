import { CipherSim, DIR_DX, DIR_DY, getTilePorts } from './simulation';
import type { Direction, Packet, StreamType, Tile } from './types';

export interface BoardMetrics {
  originX: number;
  originY: number;
  cellSize: number;
  boardW: number;
  boardH: number;
}

const STREAM_COLORS: Record<StreamType, string> = {
  chat: '#34d399',
  bank: '#38bdf8',
  medical: '#a78bfa',
};

const STREAM_SHORT: Record<StreamType, string> = {
  chat: 'CHAT',
  bank: 'BANK',
  medical: 'MED',
};

export class CircuitRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 1280;
  private height = 720;
  private dpr = 1;
  metrics: BoardMetrics = { originX: 0, originY: 0, cellSize: 64, boardW: 0, boardH: 0 };
  hoverTile: { x: number; y: number } | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable');
    this.ctx = ctx;
  }

  resize(width: number, height: number): void {
    this.width = Math.max(320, width);
    this.height = Math.max(300, height);
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
  }

  computeMetrics(cols: number, rows: number): BoardMetrics {
    const isPortrait = this.height > this.width;
    const isShortLandscape = !isPortrait && this.height < 460;
    const topSafe = isPortrait ? 142 : isShortLandscape ? 104 : 114;
    const bottomSafe = isPortrait ? 132 : isShortLandscape ? 82 : 96;
    const sideSafe = isPortrait ? 14 : 32;

    const availW = Math.max(220, this.width - sideSafe * 2);
    const availH = Math.max(150, this.height - topSafe - bottomSafe);
    const cellSize = Math.floor(Math.min(availW / cols, availH / rows, 92));
    const boardW = cellSize * cols;
    const boardH = cellSize * rows;
    const originX = Math.floor((this.width - boardW) / 2);
    const originY = Math.floor(topSafe + (availH - boardH) / 2);

    this.metrics = { originX, originY, cellSize, boardW, boardH };
    return this.metrics;
  }

  screenToGrid(clientX: number, clientY: number): { x: number; y: number } | null {
    const rect = this.canvas.getBoundingClientRect();
    const px = clientX - rect.left;
    const py = clientY - rect.top;
    const { originX, originY, cellSize, boardW, boardH } = this.metrics;
    if (px < originX || py < originY || px >= originX + boardW || py >= originY + boardH) {
      return null;
    }
    return {
      x: Math.floor((px - originX) / cellSize),
      y: Math.floor((py - originY) / cellSize),
    };
  }

  render(sim: CipherSim): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    this.drawBackdrop(ctx, sim.elapsed);

    if (sim.screen === 'title') {
      this.drawTitleCircuit(ctx, sim);
      ctx.restore();
      return;
    }

    const m = this.computeMetrics(sim.cols, sim.rows);

    // Board outer chassis frame
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.28)';
    ctx.lineWidth = 2;
    this.roundRect(ctx, m.originX - 10, m.originY - 10, m.boardW + 20, m.boardH + 20, 14);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Draw tiles
    for (let y = 0; y < sim.rows; y++) {
      for (let x = 0; x < sim.cols; x++) {
        this.drawTile(ctx, sim, sim.grid[y][x], m);
      }
    }

    // Draw packets
    for (const pkt of sim.packets) {
      this.drawPacket(ctx, pkt, m);
    }

    // Draw rogue interceptors
    for (const ic of sim.interceptors) {
      this.drawInterceptor(ctx, ic.tileX, ic.tileY, ic.pulse, m);
    }

    // Draw tutorial highlight ring
    const tut = sim.getActiveTutorialStep();
    if (tut?.highlightTile) {
      this.drawTutorialSpotlight(ctx, tut.highlightTile.x, tut.highlightTile.y, sim.elapsed, m);
    }

    // Draw particles
    for (const p of sim.particles) {
      const alpha = Math.max(0, 1 - p.age / p.life);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(
        m.originX + (p.x + 0.5) * m.cellSize,
        m.originY + (p.y + 0.5) * m.cellSize,
        p.size,
        0,
        Math.PI * 2
      );
      ctx.fill();
      ctx.restore();
    }

    // Draw floating callouts
    for (const ft of sim.floatingTexts) {
      const alpha = Math.max(0, 1 - ft.age / ft.duration);
      const fx = m.originX + (ft.x + 0.5) * m.cellSize;
      const fy = m.originY + (ft.y + 0.25) * m.cellSize;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = `700 ${Math.max(12, Math.floor(m.cellSize * 0.2))}px "Chakra Petch", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.92)';
      ctx.strokeText(ft.text, fx, fy);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, fx, fy);
      ctx.restore();
    }

    ctx.restore();
  }

  private drawBackdrop(ctx: CanvasRenderingContext2D, time: number): void {
    const grad = ctx.createRadialGradient(
      this.width * 0.5,
      this.height * 0.42,
      40,
      this.width * 0.5,
      this.height * 0.5,
      Math.max(this.width, this.height) * 0.85
    );
    grad.addColorStop(0, '#16253b');
    grad.addColorStop(1, '#0b1220');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);

    // Subtle vector circuit dot grid
    const step = 36;
    ctx.fillStyle = 'rgba(52, 211, 153, 0.08)';
    for (let y = (step / 2); y < this.height; y += step) {
      for (let x = (step / 2); x < this.width; x += step) {
        ctx.fillRect(x - 1, y - 1, 2, 2);
      }
    }

    // Subtle animated scanline shimmer
    const scanY = ((time * 28) % (this.height + 160)) - 80;
    const scanGrad = ctx.createLinearGradient(0, scanY - 60, 0, scanY + 60);
    scanGrad.addColorStop(0, 'rgba(16, 185, 129, 0)');
    scanGrad.addColorStop(0.5, 'rgba(16, 185, 129, 0.04)');
    scanGrad.addColorStop(1, 'rgba(16, 185, 129, 0)');
    ctx.fillStyle = scanGrad;
    ctx.fillRect(0, scanY - 60, this.width, 120);
  }

  private drawTitleCircuit(ctx: CanvasRenderingContext2D, sim: CipherSim): void {
    const rows = 6;
    const spacing = this.height / (rows + 1);
    ctx.save();
    for (let r = 0; r < rows; r++) {
      const y = spacing * (r + 1);
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.16)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, y);
      const kinkX = this.width * (0.22 + (r % 3) * 0.25);
      ctx.lineTo(kinkX, y);
      ctx.lineTo(kinkX + 32, y + (r % 2 === 0 ? -18 : 18));
      ctx.lineTo(this.width, y + (r % 2 === 0 ? -18 : 18));
      ctx.stroke();
    }

    for (const tp of sim.titlePackets) {
      const baseY = spacing * (tp.row + 1);
      const px = tp.x * this.width;
      const kinkX = this.width * (0.22 + (tp.row % 3) * 0.25);
      let py = baseY;
      if (px > kinkX + 32) {
        py = baseY + (tp.row % 2 === 0 ? -18 : 18);
      } else if (px > kinkX) {
        const t = (px - kinkX) / 32;
        py = baseY + t * (tp.row % 2 === 0 ? -18 : 18);
      }
      ctx.fillStyle = tp.encrypted ? '#10b981' : '#f59e0b';
      ctx.shadowColor = tp.encrypted ? '#10b981' : '#f59e0b';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(px, py, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawTile(ctx: CanvasRenderingContext2D, sim: CipherSim, tile: Tile, m: BoardMetrics): void {
    const px = m.originX + tile.x * m.cellSize;
    const py = m.originY + tile.y * m.cellSize;
    const s = m.cellSize;
    const cx = px + s / 2;
    const cy = py + s / 2;
    const pad = 3;

    const isHover = this.hoverTile?.x === tile.x && this.hoverTile?.y === tile.y;

    // Tile base plate
    ctx.save();
    let fill = '#162133';
    let stroke = '#25354d';
    if (tile.kind === 'blocked') {
      fill = '#0f172a';
      stroke = '#1e293b';
    } else if (tile.breached) {
      fill = 'rgba(159, 18, 57, 0.42)';
      stroke = '#fb7185';
    } else if (tile.quarantineTimer > 0) {
      fill = 'rgba(14, 116, 144, 0.32)';
      stroke = '#22d3ee';
    } else if (tile.kind === 'e2ee') {
      fill = 'rgba(6, 78, 59, 0.45)';
      stroke = '#10b981';
    } else if (tile.kind === 'warrant') {
      fill = 'rgba(12, 74, 110, 0.45)';
      stroke = '#38bdf8';
    } else if (tile.kind === 'backdoor') {
      fill = 'rgba(124, 45, 18, 0.48)';
      stroke = '#f97316';
    } else if (tile.kind === 'source' || tile.kind === 'dest') {
      fill = '#1e293b';
      stroke = tile.stream ? STREAM_COLORS[tile.stream] : '#34d399';
    }

    if (isHover && !tile.locked) {
      stroke = '#34d399';
    }

    ctx.fillStyle = fill;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = isHover || tile.breached ? 2 : 1.2;
    this.roundRect(ctx, px + pad, py + pad, s - pad * 2, s - pad * 2, 8);
    ctx.fill();
    ctx.stroke();

    // Pulse flash ring
    if (tile.pulse > 0.05) {
      ctx.strokeStyle = `rgba(52, 211, 153, ${tile.pulse * 0.7})`;
      ctx.lineWidth = 2.5;
      this.roundRect(ctx, px + pad, py + pad, s - pad * 2, s - pad * 2, 8);
      ctx.stroke();
    }

    // Blocked hazard hatch
    if (tile.kind === 'blocked') {
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(px + 10, py + 10);
      ctx.lineTo(px + s - 10, py + s - 10);
      ctx.moveTo(px + s - 10, py + 10);
      ctx.lineTo(px + 10, py + s - 10);
      ctx.stroke();
      ctx.restore();
      return;
    }

    // Draw pipe connections
    const ports = getTilePorts(tile);
    if (ports.length > 0) {
      this.drawPipeConduit(ctx, tile, ports, px, py, s);
    }

    // Special node emblems
    if (tile.kind === 'source' || tile.kind === 'dest') {
      this.drawEndpointBadge(ctx, tile, cx, cy, s);
    } else if (tile.kind === 'e2ee') {
      this.drawPadlockIcon(ctx, cx, cy, s * 0.24, '#34d399', true);
    } else if (tile.kind === 'warrant') {
      this.drawWarrantSeal(ctx, cx, cy, s * 0.24);
    } else if (tile.kind === 'backdoor') {
      this.drawBackdoorIcon(ctx, cx, cy, s * 0.24, sim.elapsed);
    }

    // Anomaly warning shimmer
    if (tile.anomaly > 0.12 && !tile.breached && tile.quarantineTimer <= 0) {
      const glow = 0.25 + 0.35 * Math.sin(sim.elapsed * 9);
      ctx.strokeStyle = `rgba(192, 132, 252, ${glow + tile.anomaly * 0.4})`;
      ctx.lineWidth = 2.5;
      ctx.setLineDash([4, 4]);
      this.roundRect(ctx, px + 5, py + 5, s - 10, s - 10, 6);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Pattern Flag marker
    if (tile.flagged) {
      ctx.fillStyle = '#c084fc';
      ctx.beginPath();
      ctx.arc(px + s - 11, py + 11, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Quarantine shield overlay
    if (tile.quarantineTimer > 0) {
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(cx, cy, s * 0.32, -Math.PI / 2, -Math.PI / 2 + (tile.quarantineTimer / 3.2) * Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#cffafe';
      ctx.font = `700 ${Math.max(10, Math.floor(s * 0.16))}px "Space Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('SEALED', cx, cy);
    }

    ctx.restore();
  }

  private drawPipeConduit(
    ctx: CanvasRenderingContext2D,
    tile: Tile,
    ports: Direction[],
    px: number,
    py: number,
    s: number
  ): void {
    const cx = px + s / 2;
    const cy = py + s / 2;
    const outerW = Math.max(10, s * 0.26);
    const innerW = Math.max(4, s * 0.1);

    const traceColor = tile.breached
      ? '#fb7185'
      : tile.kind === 'backdoor'
        ? '#f97316'
        : tile.kind === 'e2ee'
          ? '#10b981'
          : tile.kind === 'warrant'
            ? '#38bdf8'
            : '#34d399';

    // Outer casing
    ctx.strokeStyle = '#2c415e';
    ctx.lineWidth = outerW;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (const d of ports) {
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + DIR_DX[d] * (s / 2), cy + DIR_DY[d] * (s / 2));
    }
    ctx.stroke();

    // Inner glowing trace
    ctx.strokeStyle = traceColor;
    ctx.lineWidth = innerW;
    ctx.beginPath();
    for (const d of ports) {
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + DIR_DX[d] * (s / 2), cy + DIR_DY[d] * (s / 2));
    }
    ctx.stroke();

    // Center hub joint
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = traceColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(5, s * 0.11), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  private drawEndpointBadge(
    ctx: CanvasRenderingContext2D,
    tile: Tile,
    cx: number,
    cy: number,
    s: number
  ): void {
    const col = tile.stream ? STREAM_COLORS[tile.stream] : '#34d399';
    const r = s * 0.3;
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = col;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const tag = tile.stream ? STREAM_SHORT[tile.stream] : 'HUB';
    ctx.fillStyle = col;
    ctx.font = `700 ${Math.max(10, Math.floor(s * 0.17))}px "Chakra Petch", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tag, cx, cy - s * 0.04);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = `600 ${Math.max(8, Math.floor(s * 0.12))}px "Space Mono", monospace`;
    ctx.fillText(tile.kind === 'source' ? 'SRC' : 'DST', cx, cy + s * 0.14);
  }

  private drawPadlockIcon(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    color: string,
    locked: boolean
  ): void {
    ctx.save();
    ctx.fillStyle = '#064e3b';
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Shackle
    ctx.beginPath();
    ctx.arc(cx, cy - r * 0.25, r * 0.42, Math.PI, 0);
    ctx.stroke();

    // Lock body
    ctx.fillStyle = color;
    this.roundRect(ctx, cx - r * 0.52, cy - r * 0.18, r * 1.04, r * 0.85, 3);
    ctx.fill();

    if (locked) {
      ctx.fillStyle = '#064e3b';
      ctx.beginPath();
      ctx.arc(cx, cy + r * 0.22, r * 0.16, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawWarrantSeal(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
    ctx.save();
    ctx.fillStyle = '#0c4a6e';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Magnifying lens / court seal
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx - r * 0.15, cy - r * 0.15, r * 0.4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + r * 0.14, cy + r * 0.14);
    ctx.lineTo(cx + r * 0.52, cy + r * 0.52);
    ctx.stroke();
    ctx.restore();
  }

  private drawBackdoorIcon(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    time: number
  ): void {
    ctx.save();
    const pulse = 0.85 + 0.15 * Math.sin(time * 6);
    ctx.fillStyle = '#7c2d12';
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.15 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Skeleton key symbol
    ctx.strokeStyle = '#fed7aa';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(cx - r * 0.35, cy, r * 0.28, 0, Math.PI * 2);
    ctx.moveTo(cx - r * 0.05, cy);
    ctx.lineTo(cx + r * 0.58, cy);
    ctx.moveTo(cx + r * 0.35, cy);
    ctx.lineTo(cx + r * 0.35, cy + r * 0.3);
    ctx.moveTo(cx + r * 0.55, cy);
    ctx.lineTo(cx + r * 0.55, cy + r * 0.25);
    ctx.stroke();
    ctx.restore();
  }

  private drawPacket(ctx: CanvasRenderingContext2D, pkt: Packet, m: BoardMetrics): void {
    const s = m.cellSize;
    const cx = m.originX + (pkt.tileX + 0.5) * s;
    const cy = m.originY + (pkt.tileY + 0.5) * s;

    let x = cx;
    let y = cy;
    if (pkt.progress < 0.5) {
      const t = pkt.progress * 2;
      const sx = cx + DIR_DX[pkt.fromDir] * (s / 2);
      const sy = cy + DIR_DY[pkt.fromDir] * (s / 2);
      x = sx + (cx - sx) * t;
      y = sy + (cy - sy) * t;
    } else {
      const t = (pkt.progress - 0.5) * 2;
      const ex = cx + DIR_DX[pkt.toDir] * (s / 2);
      const ey = cy + DIR_DY[pkt.toDir] * (s / 2);
      x = cx + (ex - cx) * t;
      y = cy + (ey - cy) * t;
    }

    const color =
      pkt.security === 'encrypted'
        ? '#10b981'
        : pkt.security === 'backdoored'
          ? '#f97316'
          : '#fbbf24';

    ctx.save();
    ctx.shadowColor = color;
    ctx.shadowBlur = 10;
    ctx.fillStyle = color;
    const r = Math.max(5.5, s * 0.13);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    // Inner bright core
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x, y, r * 0.38, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawInterceptor(
    ctx: CanvasRenderingContext2D,
    gx: number,
    gy: number,
    pulse: number,
    m: BoardMetrics
  ): void {
    const s = m.cellSize;
    const cx = m.originX + (gx + 0.5) * s;
    const cy = m.originY + (gy + 0.5) * s;
    const r = s * (0.28 + 0.04 * Math.sin(pulse));

    ctx.save();
    ctx.strokeStyle = '#fb7185';
    ctx.fillStyle = 'rgba(225, 29, 72, 0.25)';
    ctx.lineWidth = 2;

    // Jagged crimson diamond/radar emblem
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const ang = (Math.PI * 2 * i) / 8 + pulse * 0.25;
      const rad = i % 2 === 0 ? r * 1.15 : r * 0.62;
      const vx = cx + Math.cos(ang) * rad;
      const vy = cy + Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(vx, vy);
      else ctx.lineTo(vx, vy);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fff1f2';
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawTutorialSpotlight(
    ctx: CanvasRenderingContext2D,
    gx: number,
    gy: number,
    time: number,
    m: BoardMetrics
  ): void {
    const px = m.originX + gx * m.cellSize;
    const py = m.originY + gy * m.cellSize;
    const s = m.cellSize;
    const expand = 3 + Math.sin(time * 6) * 3;

    ctx.save();
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 3;
    ctx.shadowColor = '#34d399';
    ctx.shadowBlur = 14;
    this.roundRect(ctx, px - expand, py - expand, s + expand * 2, s + expand * 2, 10);
    ctx.stroke();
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
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
}
