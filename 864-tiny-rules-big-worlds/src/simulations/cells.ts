import type { Simulation, SimulationStepContext } from '../types';

const CELL_PX = 18;
const STEP_INTERVAL = 0.125; // ~8 generations per second for crisp readability

export class CellsSim implements Simulation {
  public readonly id = 'cells' as const;

  private cols = 48;
  private rows = 30;
  private offsetX = 0;
  private offsetY = 0;
  private alive = new Uint8Array(1);
  private nextAlive = new Uint8Array(1);
  private age = new Uint8Array(1);
  private ghost = new Float32Array(1);
  private tickAccum = 0;
  private harmony = 0.55;
  private liveCount = 0;
  private stepRunning = true;
  private lastPaintedCell = -1;

  public init(width: number, height: number): void {
    this.configureGrid(width, height);
    this.seedPreset('gliders');
  }

  public resize(width: number, height: number): void {
    const oldCols = this.cols;
    const oldRows = this.rows;
    const oldAlive = this.alive;
    const oldAge = this.age;

    this.configureGrid(width, height);

    // Preserve center region across resizes
    const copyCols = Math.min(oldCols, this.cols);
    const copyRows = Math.min(oldRows, this.rows);
    const srcStartX = Math.floor((oldCols - copyCols) / 2);
    const srcStartY = Math.floor((oldRows - copyRows) / 2);
    const dstStartX = Math.floor((this.cols - copyCols) / 2);
    const dstStartY = Math.floor((this.rows - copyRows) / 2);

    for (let y = 0; y < copyRows; y++) {
      for (let x = 0; x < copyCols; x++) {
        const sIdx = (srcStartY + y) * oldCols + (srcStartX + x);
        const dIdx = (dstStartY + y) * this.cols + (dstStartX + x);
        this.alive[dIdx] = oldAlive[sIdx] ?? 0;
        this.age[dIdx] = oldAge[sIdx] ?? 0;
      }
    }
    this.recountLive();
  }

  private configureGrid(width: number, height: number): void {
    const safeW = Math.max(320, width);
    const safeH = Math.max(240, height);
    this.cols = Math.max(16, Math.floor((safeW - 24) / CELL_PX));
    this.rows = Math.max(12, Math.floor((safeH - 24) / CELL_PX));
    this.offsetX = Math.floor((safeW - this.cols * CELL_PX) * 0.5);
    this.offsetY = Math.floor((safeH - this.rows * CELL_PX) * 0.5);

    const total = this.cols * this.rows;
    this.alive = new Uint8Array(total);
    this.nextAlive = new Uint8Array(total);
    this.age = new Uint8Array(total);
    this.ghost = new Float32Array(total);
  }

  public reset(preset = 'gliders'): void {
    this.seedPreset(preset);
  }

  public triggerAction(action: string): void {
    if (action === 'gliders' || action === 'pulsar' || action === 'random' || action === 'clear') {
      this.seedPreset(action);
    } else if (action === 'toggleStep') {
      this.stepRunning = !this.stepRunning;
    }
  }

  private setCell(x: number, y: number, val = 1): void {
    const cx = ((x % this.cols) + this.cols) % this.cols;
    const cy = ((y % this.rows) + this.rows) % this.rows;
    const idx = cy * this.cols + cx;
    this.alive[idx] = val;
    this.age[idx] = val ? 1 : 0;
  }

  private stamp(originX: number, originY: number, coords: [number, number][]): void {
    for (const [dx, dy] of coords) {
      this.setCell(originX + dx, originY + dy, 1);
    }
  }

  private seedPreset(preset: string): void {
    this.alive.fill(0);
    this.age.fill(0);
    this.ghost.fill(0);
    this.tickAccum = 0;

    const midX = Math.floor(this.cols * 0.42);
    const midY = Math.floor(this.rows * 0.5);

    if (preset === 'clear') {
      this.recountLive();
      return;
    }

    if (preset === 'random') {
      for (let i = 0; i < this.alive.length; i++) {
        if (Math.random() < 0.22) {
          this.alive[i] = 1;
          this.age[i] = 1;
        }
      }
      this.recountLive();
      return;
    }

    if (preset === 'pulsar') {
      // Classic period-3 Pulsar oscillator
      const quad: [number, number][] = [
        [2, 1], [3, 1], [4, 1],
        [1, 2], [1, 3], [1, 4],
        [6, 2], [6, 3], [6, 4],
        [2, 6], [3, 6], [4, 6],
      ];
      for (const [dx, dy] of quad) {
        this.setCell(midX + dx, midY + dy);
        this.setCell(midX - dx, midY + dy);
        this.setCell(midX + dx, midY - dy);
        this.setCell(midX - dx, midY - dy);
      }
      this.recountLive();
      return;
    }

    // Default: "gliders" — Glider fleet + central R-pentomino/beacon mix
    const glider: [number, number][] = [
      [1, 0],
      [2, 1],
      [0, 2], [1, 2], [2, 2],
    ];
    this.stamp(midX - 10, midY - 6, glider);
    this.stamp(midX - 2, midY - 9, glider);
    this.stamp(midX - 12, midY + 2, glider);

    // Lightweight spaceship
    const lwss: [number, number][] = [
      [1, 0], [4, 0],
      [0, 1],
      [0, 2], [4, 2],
      [0, 3], [1, 3], [2, 3], [3, 3],
    ];
    this.stamp(midX + 4, midY - 2, lwss);

    // Blinker / Toad oscillators for immediate visual rhythm
    this.stamp(midX + 2, midY + 5, [[1, 0], [2, 0], [3, 0], [0, 1], [1, 1], [2, 1]]);

    this.recountLive();
  }

  private recountLive(): void {
    let count = 0;
    for (let i = 0; i < this.alive.length; i++) {
      if (this.alive[i]) count++;
    }
    this.liveCount = count;
  }

  public step(ctx: SimulationStepContext): void {
    const dt = Math.min(ctx.dt, 0.05);

    // Paint living cells on pointer down/drag
    if (ctx.pointer.down) {
      const gx = Math.floor((ctx.pointer.x - this.offsetX) / CELL_PX);
      const gy = Math.floor((ctx.pointer.y - this.offsetY) / CELL_PX);
      if (gx >= 0 && gx < this.cols && gy >= 0 && gy < this.rows) {
        const idx = gy * this.cols + gx;
        if (idx !== this.lastPaintedCell) {
          this.alive[idx] = 1;
          this.age[idx] = 1;
          this.ghost[idx] = 1;
          this.lastPaintedCell = idx;
          this.recountLive();
        }
      }
    } else {
      this.lastPaintedCell = -1;
    }

    // Fade ghost trails smoothly every frame
    for (let i = 0; i < this.ghost.length; i++) {
      if (this.ghost[i] > 0) {
        this.ghost[i] = Math.max(0, this.ghost[i] - dt * 1.45);
      }
    }

    if (!this.stepRunning) return;

    this.tickAccum += dt;
    if (this.tickAccum < STEP_INTERVAL) return;
    this.tickAccum -= STEP_INTERVAL;

    const birthReq = Math.round(ctx.rules.birth ?? 3);
    const minSurvive = Math.round(ctx.rules.minSurvive ?? 2);
    const maxSurvive = Math.max(minSurvive, Math.round(ctx.rules.maxSurvive ?? 3));

    const cols = this.cols;
    const rows = this.rows;
    let bornCount = 0;
    let survivedCount = 0;

    for (let y = 0; y < rows; y++) {
      const ym1 = (y - 1 + rows) % rows;
      const yp1 = (y + 1) % rows;
      for (let x = 0; x < cols; x++) {
        const xm1 = (x - 1 + cols) % cols;
        const xp1 = (x + 1) % cols;

        const neighbors =
          this.alive[ym1 * cols + xm1] +
          this.alive[ym1 * cols + x] +
          this.alive[ym1 * cols + xp1] +
          this.alive[y * cols + xm1] +
          this.alive[y * cols + xp1] +
          this.alive[yp1 * cols + xm1] +
          this.alive[yp1 * cols + x] +
          this.alive[yp1 * cols + xp1];

        const idx = y * cols + x;
        const isAlive = this.alive[idx] === 1;

        if (isAlive) {
          if (neighbors >= minSurvive && neighbors <= maxSurvive) {
            this.nextAlive[idx] = 1;
            this.age[idx] = Math.min(255, this.age[idx] + 1);
            survivedCount++;
          } else {
            this.nextAlive[idx] = 0;
            this.age[idx] = 0;
            this.ghost[idx] = 0.85;
          }
        } else if (neighbors === birthReq) {
          this.nextAlive[idx] = 1;
          this.age[idx] = 1;
          bornCount++;
        } else {
          this.nextAlive[idx] = 0;
        }
      }
    }

    // Swap buffers
    const temp = this.alive;
    this.alive = this.nextAlive;
    this.nextAlive = temp;
    this.liveCount = bornCount + survivedCount;

    // Vitality / harmony peaks when there's a lively balanced colony (neither empty nor frozen solid)
    const density = this.liveCount / Math.max(1, this.alive.length);
    const activity = bornCount / Math.max(1, this.liveCount);
    const targetHarmony =
      this.liveCount === 0
        ? 0.1
        : Math.min(1, 0.25 + Math.min(0.45, density * 3.8) + Math.min(0.35, activity * 1.4));
    this.harmony += (targetHarmony - this.harmony) * 0.25;
  }

  public render(
    canvasCtx: CanvasRenderingContext2D,
    _width: number,
    _height: number,
    showLinks: boolean,
  ): void {
    const cols = this.cols;
    const rows = this.rows;
    const ox = this.offsetX;
    const oy = this.offsetY;

    canvasCtx.save();

    // Subtle geometric lattice grid
    canvasCtx.strokeStyle = 'rgba(148, 163, 184, 0.065)';
    canvasCtx.lineWidth = 1;
    canvasCtx.beginPath();
    for (let x = 0; x <= cols; x++) {
      const px = ox + x * CELL_PX;
      canvasCtx.moveTo(px, oy);
      canvasCtx.lineTo(px, oy + rows * CELL_PX);
    }
    for (let y = 0; y <= rows; y++) {
      const py = oy + y * CELL_PX;
      canvasCtx.moveTo(ox, py);
      canvasCtx.lineTo(ox + cols * CELL_PX, py);
    }
    canvasCtx.stroke();

    // Ghost trails of recently departed cells
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const idx = y * cols + x;
        const g = this.ghost[idx];
        if (g > 0.03 && !this.alive[idx]) {
          canvasCtx.fillStyle = `rgba(99, 102, 241, ${(g * 0.28).toFixed(2)})`;
          canvasCtx.beginPath();
          canvasCtx.roundRect(ox + x * CELL_PX + 3, oy + y * CELL_PX + 3, CELL_PX - 6, CELL_PX - 6, 3);
          canvasCtx.fill();
        }
      }
    }

    // Glowing neighbor connection lattice between adjacent living cells
    if (showLinks) {
      canvasCtx.strokeStyle = 'rgba(56, 224, 248, 0.45)';
      canvasCtx.lineWidth = 1.5;
      canvasCtx.beginPath();
      const half = CELL_PX * 0.5;
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const idx = y * cols + x;
          if (!this.alive[idx]) continue;
          const cx1 = ox + x * CELL_PX + half;
          const cy1 = oy + y * CELL_PX + half;

          // Check right, bottom-left, bottom, bottom-right to avoid duplicate lines
          const offsets: [number, number][] = [
            [1, 0],
            [-1, 1],
            [0, 1],
            [1, 1],
          ];
          for (const [dx, dy] of offsets) {
            const nx = x + dx;
            const ny = y + dy;
            if (nx >= 0 && nx < cols && ny >= 0 && ny < rows && this.alive[ny * cols + nx]) {
              canvasCtx.moveTo(cx1, cy1);
              canvasCtx.lineTo(ox + nx * CELL_PX + half, oy + ny * CELL_PX + half);
            }
          }
        }
      }
      canvasCtx.stroke();
    }

    // Living geometric cells colored by age (bright mint newborn -> cyan -> indigo mature)
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const idx = y * cols + x;
        if (!this.alive[idx]) continue;
        const cellAge = this.age[idx];
        const hue = Math.min(248, 165 + cellAge * 5.5);
        const light = Math.max(58, 76 - cellAge * 1.1);

        canvasCtx.fillStyle = `hsl(${hue.toFixed(0)}, 92%, ${light.toFixed(0)}%)`;
        canvasCtx.beginPath();
        canvasCtx.roundRect(
          ox + x * CELL_PX + 2,
          oy + y * CELL_PX + 2,
          CELL_PX - 4,
          CELL_PX - 4,
          4,
        );
        canvasCtx.fill();
      }
    }

    canvasCtx.restore();
  }

  public getHarmony(): number {
    return Math.max(0, Math.min(1, this.harmony));
  }

  public getAgentCount(): number {
    return this.liveCount;
  }

  public getStatusDetail(): string {
    if (this.liveCount === 0) return 'Paint Cells to Begin';
    if (this.harmony > 0.65) return 'Thriving Colony';
    if (this.harmony > 0.35) return 'Active Patterns';
    return 'Quiet Clusters';
  }
}
