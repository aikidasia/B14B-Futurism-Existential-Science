import type { Simulation, SimulationStepContext } from '../types';

interface Boid {
  x: number;
  y: number;
  vx: number;
  vy: number;
  trailX: Float32Array;
  trailY: Float32Array;
  trailHead: number;
  trailCount: number;
  hueOffset: number;
  neighbors: number[];
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  alpha: number;
}

const TRAIL_LEN = 11;
const PERCEPTION_RADIUS = 72;
const SEPARATION_RADIUS = 26;
const MAX_SPEED = 235;
const MIN_SPEED = 95;
const MAX_FORCE = 340;
const CELL_SIZE = 74;

export class MurmurationSim implements Simulation {
  public readonly id = 'murmuration' as const;

  private boids: Boid[] = [];
  private ripples: Ripple[] = [];
  private width = 1280;
  private height = 720;
  private harmony = 0.55;
  private gridCols = 1;
  private gridRows = 1;
  private gridBuckets: number[][] = [];
  private trailTick = 0;

  public init(width: number, height: number): void {
    this.width = Math.max(320, width);
    this.height = Math.max(240, height);
    this.rebuildGrid();
    this.spawnFlock();
  }

  public resize(width: number, height: number): void {
    const prevW = this.width || width;
    const prevH = this.height || height;
    this.width = Math.max(320, width);
    this.height = Math.max(240, height);
    this.rebuildGrid();

    const sx = this.width / prevW;
    const sy = this.height / prevH;
    for (const b of this.boids) {
      b.x = ((b.x * sx) % this.width + this.width) % this.width;
      b.y = ((b.y * sy) % this.height + this.height) % this.height;
      b.trailCount = 0;
    }
  }

  public reset(): void {
    this.ripples = [];
    this.spawnFlock();
  }

  private rebuildGrid(): void {
    this.gridCols = Math.max(1, Math.ceil(this.width / CELL_SIZE));
    this.gridRows = Math.max(1, Math.ceil(this.height / CELL_SIZE));
    const total = this.gridCols * this.gridRows;
    this.gridBuckets = Array.from({ length: total }, () => []);
  }

  private spawnFlock(): void {
    const area = this.width * this.height;
    const targetCount = Math.max(150, Math.min(270, Math.round(area / 3600)));
    this.boids = [];

    for (let i = 0; i < targetCount; i++) {
      // Distribute across 3 sweeping clusters so the entire viewport feels alive immediately
      const cluster = i % 3;
      const baseAngle = cluster * 0.55 - 0.35;
      const x = Math.random() * this.width;
      const y = Math.random() * this.height;
      const heading = baseAngle + (Math.random() - 0.5) * 1.15;
      const speed = 155 + Math.random() * 55;

      this.boids.push({
        x,
        y,
        vx: Math.cos(heading) * speed,
        vy: Math.sin(heading) * speed,
        trailX: new Float32Array(TRAIL_LEN),
        trailY: new Float32Array(TRAIL_LEN),
        trailHead: 0,
        trailCount: 0,
        hueOffset: (Math.random() - 0.5) * 24,
        neighbors: [],
      });
    }
  }

  public step(ctx: SimulationStepContext): void {
    const dt = Math.min(ctx.dt, 0.04);
    const w = this.width;
    const h = this.height;

    const alignWeight = (ctx.rules.alignment ?? 64) / 100;
    const cohesionWeight = (ctx.rules.cohesion ?? 54) / 100;
    const sepWeight = (ctx.rules.separation ?? 58) / 100;

    // Clear spatial hash
    for (let i = 0; i < this.gridBuckets.length; i++) {
      this.gridBuckets[i].length = 0;
    }

    for (let i = 0; i < this.boids.length; i++) {
      const b = this.boids[i];
      const gx = Math.min(this.gridCols - 1, Math.max(0, Math.floor(b.x / CELL_SIZE)));
      const gy = Math.min(this.gridRows - 1, Math.max(0, Math.floor(b.y / CELL_SIZE)));
      this.gridBuckets[gy * this.gridCols + gx].push(i);
    }

    // Add interactive ripple
    if (ctx.pointer.justClicked) {
      this.ripples.push({ x: ctx.pointer.x, y: ctx.pointer.y, radius: 12, alpha: 0.9 });
    }

    const percSq = PERCEPTION_RADIUS * PERCEPTION_RADIUS;
    const sepSq = SEPARATION_RADIUS * SEPARATION_RADIUS;

    let sumUx = 0;
    let sumUy = 0;

    this.trailTick++;
    const recordTrail = this.trailTick % 2 === 0;

    for (let i = 0; i < this.boids.length; i++) {
      const b = this.boids[i];
      const gx = Math.min(this.gridCols - 1, Math.max(0, Math.floor(b.x / CELL_SIZE)));
      const gy = Math.min(this.gridRows - 1, Math.max(0, Math.floor(b.y / CELL_SIZE)));

      let alignX = 0;
      let alignY = 0;
      let cohX = 0;
      let cohY = 0;
      let sepX = 0;
      let sepY = 0;
      let count = 0;
      let sepCount = 0;

      b.neighbors.length = 0;

      for (let oy = -1; oy <= 1; oy++) {
        const ny = (gy + oy + this.gridRows) % this.gridRows;
        for (let ox = -1; ox <= 1; ox++) {
          const nx = (gx + ox + this.gridCols) % this.gridCols;
          const bucket = this.gridBuckets[ny * this.gridCols + nx];
          for (let k = 0; k < bucket.length; k++) {
            const j = bucket[k];
            if (j === i) continue;
            const other = this.boids[j];
            let dx = other.x - b.x;
            let dy = other.y - b.y;
            if (dx > w * 0.5) dx -= w;
            else if (dx < -w * 0.5) dx += w;
            if (dy > h * 0.5) dy -= h;
            else if (dy < -h * 0.5) dy += h;

            const dSq = dx * dx + dy * dy;
            if (dSq > 0.0001 && dSq < percSq) {
              alignX += other.vx;
              alignY += other.vy;
              cohX += dx;
              cohY += dy;
              count++;

              if (ctx.showLinks && b.neighbors.length < 3 && j > i && dSq < percSq * 0.72) {
                b.neighbors.push(j);
              }

              if (dSq < sepSq) {
                const invD = 1 / Math.sqrt(dSq);
                sepX -= dx * invD * invD;
                sepY -= dy * invD * invD;
                sepCount++;
              }
            }
          }
        }
      }

      let fx = 0;
      let fy = 0;

      if (count > 0) {
        // Alignment
        const avx = alignX / count;
        const avy = alignY / count;
        const aMag = Math.hypot(avx, avy) || 1;
        fx += ((avx / aMag) * MAX_SPEED - b.vx) * alignWeight * 2.4;
        fy += ((avy / aMag) * MAX_SPEED - b.vy) * alignWeight * 2.4;

        // Cohesion
        const cx = cohX / count;
        const cy = cohY / count;
        const cMag = Math.hypot(cx, cy) || 1;
        fx += ((cx / cMag) * MAX_SPEED - b.vx) * cohesionWeight * 1.45;
        fy += ((cy / cMag) * MAX_SPEED - b.vy) * cohesionWeight * 1.45;
      }

      if (sepCount > 0) {
        const sMag = Math.hypot(sepX, sepY) || 1;
        fx += ((sepX / sMag) * MAX_SPEED - b.vx) * sepWeight * 3.1;
        fy += ((sepY / sMag) * MAX_SPEED - b.vy) * sepWeight * 3.1;
      }

      // Gentle pointer guidance when user drags/holds on canvas
      if (ctx.pointer.down) {
        const pdx = ctx.pointer.x - b.x;
        const pdy = ctx.pointer.y - b.y;
        const pDist = Math.hypot(pdx, pdy);
        if (pDist > 18 && pDist < 260) {
          const pull = (1 - pDist / 260) * 320;
          fx += (pdx / pDist) * pull;
          fy += (pdy / pDist) * pull;
        }
      }

      // Subtle organic breeze wander so low-alignment swarms feel alive
      const wander = (1 - alignWeight * 0.7) * 55;
      fx += (Math.random() - 0.5) * wander;
      fy += (Math.random() - 0.5) * wander;

      // Clamp steering force
      const fMag = Math.hypot(fx, fy);
      if (fMag > MAX_FORCE) {
        fx = (fx / fMag) * MAX_FORCE;
        fy = (fy / fMag) * MAX_FORCE;
      }

      b.vx += fx * dt;
      b.vy += fy * dt;

      const speed = Math.hypot(b.vx, b.vy) || 1;
      const clamped = Math.max(MIN_SPEED, Math.min(MAX_SPEED, speed));
      b.vx = (b.vx / speed) * clamped;
      b.vy = (b.vy / speed) * clamped;

      sumUx += b.vx / clamped;
      sumUy += b.vy / clamped;

      const prevX = b.x;
      const prevY = b.y;
      b.x += b.vx * dt;
      b.y += b.vy * dt;

      let wrapped = false;
      if (b.x < 0) {
        b.x += w;
        wrapped = true;
      } else if (b.x >= w) {
        b.x -= w;
        wrapped = true;
      }
      if (b.y < 0) {
        b.y += h;
        wrapped = true;
      } else if (b.y >= h) {
        b.y -= h;
        wrapped = true;
      }

      if (wrapped) {
        b.trailCount = 0;
      } else if (recordTrail) {
        b.trailX[b.trailHead] = prevX;
        b.trailY[b.trailHead] = prevY;
        b.trailHead = (b.trailHead + 1) % TRAIL_LEN;
        if (b.trailCount < TRAIL_LEN) b.trailCount++;
      }
    }

    // Vicsek order parameter (0 = chaotic, 1 = unified murmuration)
    const n = Math.max(1, this.boids.length);
    const instantOrder = Math.hypot(sumUx, sumUy) / n;
    this.harmony += (instantOrder - this.harmony) * Math.min(1, dt * 3.0);

    // Update interactive ripples
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const r = this.ripples[i];
      r.radius += 160 * dt;
      r.alpha -= 1.3 * dt;
      if (r.alpha <= 0) this.ripples.splice(i, 1);
    }
  }

  public render(
    canvasCtx: CanvasRenderingContext2D,
    width: number,
    height: number,
    showLinks: boolean,
  ): void {
    // Subtle dark-slate coordinate grid
    canvasCtx.save();
    canvasCtx.strokeStyle = 'rgba(148, 163, 184, 0.045)';
    canvasCtx.lineWidth = 1;
    const step = 64;
    canvasCtx.beginPath();
    for (let x = step; x < width; x += step) {
      canvasCtx.moveTo(x, 0);
      canvasCtx.lineTo(x, height);
    }
    for (let y = step; y < height; y += step) {
      canvasCtx.moveTo(0, y);
      canvasCtx.lineTo(width, y);
    }
    canvasCtx.stroke();

    // Glowing neighbor connection lines (who is following whom)
    if (showLinks) {
      canvasCtx.lineWidth = 1.1;
      canvasCtx.strokeStyle = `rgba(56, 224, 248, ${0.22 + this.harmony * 0.16})`;
      canvasCtx.beginPath();
      for (let i = 0; i < this.boids.length; i++) {
        const b = this.boids[i];
        for (let k = 0; k < b.neighbors.length; k++) {
          const other = this.boids[b.neighbors[k]];
          const dx = Math.abs(other.x - b.x);
          const dy = Math.abs(other.y - b.y);
          if (dx < width * 0.4 && dy < height * 0.4) {
            canvasCtx.moveTo(b.x, b.y);
            canvasCtx.lineTo(other.x, other.y);
          }
        }
      }
      canvasCtx.stroke();
    }

    // Flowing smooth trails
    canvasCtx.lineCap = 'round';
    for (let i = 0; i < this.boids.length; i++) {
      const b = this.boids[i];
      if (b.trailCount < 2) continue;

      const angle = Math.atan2(b.vy, b.vx);
      const hue = 185 + Math.sin(angle) * 32 + this.harmony * 24 + b.hueOffset;

      canvasCtx.beginPath();
      const startIdx = (b.trailHead - b.trailCount + TRAIL_LEN) % TRAIL_LEN;
      canvasCtx.moveTo(b.trailX[startIdx], b.trailY[startIdx]);
      for (let t = 1; t < b.trailCount; t++) {
        const idx = (startIdx + t) % TRAIL_LEN;
        canvasCtx.lineTo(b.trailX[idx], b.trailY[idx]);
      }
      canvasCtx.lineTo(b.x, b.y);
      canvasCtx.strokeStyle = `hsla(${hue.toFixed(0)}, 88%, 68%, 0.24)`;
      canvasCtx.lineWidth = 1.8;
      canvasCtx.stroke();
    }

    // Geometric chevron agents
    for (let i = 0; i < this.boids.length; i++) {
      const b = this.boids[i];
      const angle = Math.atan2(b.vy, b.vx);
      const hue = 185 + Math.sin(angle) * 32 + this.harmony * 24 + b.hueOffset;

      canvasCtx.save();
      canvasCtx.translate(b.x, b.y);
      canvasCtx.rotate(angle);

      canvasCtx.beginPath();
      canvasCtx.moveTo(7.5, 0);
      canvasCtx.lineTo(-5.2, 4.1);
      canvasCtx.lineTo(-2.6, 0);
      canvasCtx.lineTo(-5.2, -4.1);
      canvasCtx.closePath();

      canvasCtx.fillStyle = `hsl(${hue.toFixed(0)}, 92%, 72%)`;
      canvasCtx.fill();
      canvasCtx.restore();
    }

    // Interactive beckon ripples
    for (const r of this.ripples) {
      canvasCtx.beginPath();
      canvasCtx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
      canvasCtx.strokeStyle = `rgba(94, 234, 212, ${Math.max(0, r.alpha * 0.65)})`;
      canvasCtx.lineWidth = 2;
      canvasCtx.stroke();
    }

    canvasCtx.restore();
  }

  public getHarmony(): number {
    return Math.max(0, Math.min(1, this.harmony));
  }

  public getAgentCount(): number {
    return this.boids.length;
  }

  public getStatusDetail(): string {
    if (this.harmony > 0.72) return 'Unified Murmuration';
    if (this.harmony > 0.42) return 'Forming Streams';
    return 'Scattered Swarm';
  }
}
