interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
}

interface AmbientDot {
  x: number;
  y: number;
  r: number;
  speedX: number;
  speedY: number;
  color: string;
  phase: number;
}

const PALETTE = ['#1B9AAA', '#E85D5A', '#F2A93B', '#3B9E6D', '#1E293B'];

export class BackgroundCanvas {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 1280;
  private height = 720;
  private dpr = 1;
  private time = 0;
  private mode: 'title' | 'play' = 'title';
  private dots: AmbientDot[] = [];
  private particles: Particle[] = [];
  private rafId: number | null = null;
  private lastTs = 0;
  private paused = false;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('2D canvas context unavailable');
    }
    this.ctx = ctx;
    this.initDots();
    this.resize();
    window.addEventListener('resize', this.handleResize);
    this.canvas.addEventListener('webglcontextlost', (e) => e.preventDefault());
  }

  private handleResize = (): void => {
    this.resize();
  };

  public resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(320, window.innerWidth);
    this.height = Math.max(320, window.innerHeight);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  private initDots(): void {
    this.dots = [];
    for (let i = 0; i < 28; i++) {
      this.dots.push({
        x: ((i * 137.5) % 100) / 100,
        y: ((i * 73.1) % 100) / 100,
        r: 3 + (i % 4) * 2,
        speedX: ((i % 2 === 0 ? 1 : -1) * (0.004 + (i % 5) * 0.0015)),
        speedY: ((i % 3 === 0 ? 1 : -1) * (0.003 + (i % 4) * 0.0012)),
        color: PALETTE[i % PALETTE.length],
        phase: i * 0.7,
      });
    }
  }

  public setMode(mode: 'title' | 'play'): void {
    this.mode = mode;
  }

  public burst(screenX: number, screenY: number, count = 24): void {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = 70 + Math.random() * 190;
      this.particles.push({
        x: screenX,
        y: screenY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 40,
        size: 4 + Math.random() * 5,
        color: PALETTE[i % PALETTE.length],
        alpha: 1,
        life: 0,
        maxLife: 0.65 + Math.random() * 0.45,
      });
    }
    if (this.particles.length > 140) {
      this.particles.splice(0, this.particles.length - 140);
    }
  }

  public start(): void {
    if (this.rafId !== null) return;
    this.lastTs = performance.now();
    const tick = (ts: number) => {
      const dt = Math.min(0.05, Math.max(0, (ts - this.lastTs) / 1000));
      this.lastTs = ts;
      if (!this.paused) {
        this.step(dt);
        this.draw();
      }
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  public setPaused(p: boolean): void {
    this.paused = p;
  }

  public step(dt: number): void {
    this.time += dt;
    for (const d of this.dots) {
      d.x = (d.x + d.speedX * dt + 1) % 1;
      d.y = (d.y + d.speedY * dt + 1) % 1;
    }
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      p.vy += 260 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.alpha = 1 - p.life / p.maxLife;
    }
  }

  public draw(): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    // Warm editorial infographic cream backdrop
    ctx.fillStyle = '#F7F4EC';
    ctx.fillRect(0, 0, w, h);

    // Crisp subtle millimeter graph grid
    const grid = 36;
    ctx.strokeStyle = 'rgba(30, 41, 59, 0.055)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= w; x += grid) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, h);
    }
    for (let y = 0; y <= h; y += grid) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(w, y + 0.5);
    }
    ctx.stroke();

    // Animated probability compass rings on title screen (subtle during play)
    const cx = w * 0.5;
    const cy = h * 0.5;
    const maxR = Math.min(w, h) * (this.mode === 'title' ? 0.44 : 0.48);
    const ringAlpha = this.mode === 'title' ? 0.14 : 0.06;

    ctx.save();
    ctx.translate(cx, cy);
    for (let i = 1; i <= 4; i++) {
      const r = (maxR * i) / 4;
      ctx.strokeStyle = `rgba(27, 154, 170, ${ringAlpha})`;
      ctx.lineWidth = i === 4 ? 2 : 1.25;
      ctx.setLineDash(i % 2 === 0 ? [6, 8] : []);
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // Rotating analytical sweep needle
    const sweepAngle = this.time * 0.25;
    ctx.strokeStyle = `rgba(232, 93, 90, ${this.mode === 'title' ? 0.22 : 0.08})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(sweepAngle) * maxR, Math.sin(sweepAngle) * maxR);
    ctx.stroke();

    // Gentle bell-curve / probability wave along bottom
    ctx.restore();
    ctx.save();
    ctx.strokeStyle = `rgba(27, 154, 170, ${this.mode === 'title' ? 0.18 : 0.07})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 12) {
      const nx = (x / w - 0.5) * 4.2;
      const bell = Math.exp(-0.5 * nx * nx);
      const wave = Math.sin(x * 0.015 + this.time * 0.9) * 8;
      const y = h * 0.86 - bell * (h * 0.16) + wave;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();

    // Floating scatter data points
    for (const d of this.dots) {
      const px = d.x * w;
      const py = d.y * h;
      const pulse = 1 + Math.sin(this.time * 2 + d.phase) * 0.18;
      ctx.fillStyle = d.color;
      ctx.globalAlpha = this.mode === 'title' ? 0.22 : 0.11;
      ctx.beginPath();
      ctx.arc(px, py, d.r * pulse, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Celebration particles
    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  public destroy(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    window.removeEventListener('resize', this.handleResize);
  }
}
