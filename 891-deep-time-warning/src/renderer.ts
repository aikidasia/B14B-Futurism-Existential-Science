import { DeepTimeSimulation } from './sim';
import { Particle, PlacedTile, TileId, ToolSelection, VisitorAgent } from './types';

interface IsoLayout {
  originX: number;
  originY: number;
  tileW: number;
  tileH: number;
}

export class DesertTwilightRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 1280;
  private height = 720;
  private dpr = 1;
  private layout: IsoLayout = { originX: 640, originY: 220, tileW: 84, tileH: 42 };
  private dust: Particle[] = [];
  private fxParticles: Particle[] = [];
  private stars: Array<{ x: number; y: number; r: number; phase: number }> = [];
  private shakeTime = 0;
  private shakeIntensity = 0;
  private breachFlash = 0;

  public hoveredCell: { col: number; row: number } | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize 2D canvas context');
    }
    this.ctx = ctx;
    this.initAmbientField();
    this.resize(window.innerWidth, window.innerHeight, 7);
  }

  private initAmbientField(): void {
    this.stars = [];
    for (let i = 0; i < 42; i++) {
      this.stars.push({
        x: Math.random(),
        y: Math.random() * 0.36,
        r: 0.8 + Math.random() * 1.4,
        phase: Math.random() * Math.PI * 2,
      });
    }
    this.dust = [];
    for (let i = 0; i < 36; i++) {
      this.dust.push({
        x: Math.random(),
        y: 0.25 + Math.random() * 0.75,
        vx: 0.015 + Math.random() * 0.032,
        vy: -0.004 + Math.random() * 0.012,
        size: 1.2 + Math.random() * 2.2,
        alpha: 0.14 + Math.random() * 0.28,
        life: 0,
        maxLife: 1,
        color: Math.random() > 0.4 ? '#f5b076' : '#d69fe8',
      });
    }
  }

  public resize(viewW: number, viewH: number, gridSize: number): void {
    this.width = Math.max(320, viewW);
    this.height = Math.max(320, viewH);
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;

    this.computeLayout(gridSize);
  }

  public computeLayout(gridSize: number): void {
    // Reserve clean safe margins for top HUD and bottom build dock
    const isShort = this.height < 520;
    const isNarrow = this.width < 600;
    const topMargin = isShort ? 104 : isNarrow ? 156 : 138;
    const bottomMargin = isShort ? 128 : isNarrow ? 195 : 158;
    const sideMargin = isNarrow ? 16 : 44;

    const availW = Math.max(220, this.width - sideMargin * 2);
    const availH = Math.max(180, this.height - topMargin - bottomMargin);

    // Isometric grid total width = gridSize * tileW; total height = gridSize * tileH (where tileH = tileW * 0.5)
    // Add headroom for tall monoliths (~0.65 * tileW)
    const maxTileWByWidth = availW / gridSize;
    const maxTileWByHeight = (availH * 0.86) / (gridSize * 0.5 + 0.55);
    const tileW = Math.max(34, Math.min(108, Math.floor(Math.min(maxTileWByWidth, maxTileWByHeight))));
    const tileH = Math.round(tileW * 0.5);

    const gridPixelH = gridSize * tileH;
    const originX = Math.round(this.width / 2);
    const originY = Math.round(topMargin + (availH - gridPixelH) / 2 + tileH * 0.72);

    this.layout = { originX, originY, tileW, tileH };
  }

  public gridToScreen(col: number, row: number): { x: number; y: number } {
    const { originX, originY, tileW, tileH } = this.layout;
    return {
      x: originX + (col - row) * (tileW * 0.5),
      y: originY + (col + row) * (tileH * 0.5),
    };
  }

  public screenToGrid(sx: number, sy: number, gridSize: number): { col: number; row: number } | null {
    const { originX, originY, tileW, tileH } = this.layout;
    const dx = sx - originX;
    const dy = sy - originY;
    const halfW = tileW * 0.5;
    const halfH = tileH * 0.5;
    const colF = (dx / halfW + dy / halfH) * 0.5;
    const rowF = (dy / halfH - dx / halfW) * 0.5;
    const col = Math.floor(colF);
    const row = Math.floor(rowF);
    if (col < 0 || row < 0 || col >= gridSize || row >= gridSize) return null;
    return { col, row };
  }

  public triggerShake(intensity: number, duration: number): void {
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
    this.shakeTime = Math.max(this.shakeTime, duration);
  }

  public triggerBreachFlash(): void {
    this.breachFlash = 1.0;
    this.triggerShake(8, 0.38);
  }

  public spawnPlacementBurst(col: number, row: number, color: string): void {
    const pt = this.gridToScreen(col + 0.5, row + 0.5);
    for (let i = 0; i < 12; i++) {
      const ang = (Math.PI * 2 * i) / 12 + Math.random() * 0.3;
      const spd = 28 + Math.random() * 58;
      this.fxParticles.push({
        x: pt.x,
        y: pt.y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd * 0.55 - 24,
        size: 2.2 + Math.random() * 2.6,
        alpha: 1,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.25,
        color,
      });
    }
  }

  public update(dt: number, windBoost: number): void {
    const mult = 1 + windBoost * 1.4;
    for (const p of this.dust) {
      p.x += p.vx * dt * mult;
      p.y += p.vy * dt * mult;
      if (p.x > 1.05) {
        p.x = -0.05;
        p.y = 0.22 + Math.random() * 0.78;
      }
      if (p.y < 0.15) p.y = 0.95;
      if (p.y > 1.02) p.y = 0.25;
    }

    for (let i = this.fxParticles.length - 1; i >= 0; i--) {
      const fp = this.fxParticles[i];
      fp.life += dt;
      if (fp.life >= fp.maxLife) {
        this.fxParticles.splice(i, 1);
        continue;
      }
      fp.x += fp.vx * dt;
      fp.y += fp.vy * dt;
      fp.vy += 65 * dt;
      fp.alpha = 1 - fp.life / fp.maxLife;
    }

    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - dt);
      if (this.shakeTime === 0) this.shakeIntensity = 0;
    }
    if (this.breachFlash > 0) {
      this.breachFlash = Math.max(0, this.breachFlash - dt * 2.2);
    }
  }

  public render(sim: DeepTimeSimulation, timeSec: number, selectedTool: ToolSelection): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // Subtle camera shake on vault breach
    if (this.shakeTime > 0) {
      const sx = (Math.random() - 0.5) * 2 * this.shakeIntensity;
      const sy = (Math.random() - 0.5) * 2 * this.shakeIntensity;
      ctx.translate(sx, sy);
    }

    this.drawTwilightBackdrop(ctx, timeSec, sim.currentEraIndex);
    this.drawDesertGrid(ctx, sim, timeSec, selectedTool);
    this.drawStructuresAndVisitors(ctx, sim, timeSec);
    this.drawParticles(ctx);

    if (this.breachFlash > 0) {
      ctx.fillStyle = `rgba(232, 72, 85, ${this.breachFlash * 0.24})`;
      ctx.fillRect(0, 0, this.width, this.height);
    }

    ctx.restore();
  }

  private drawTwilightBackdrop(ctx: CanvasRenderingContext2D, timeSec: number, eraIndex: number): void {
    const w = this.width;
    const h = this.height;
    const horizonY = h * 0.44;

    // Sky gradient shifts slightly warmer/dustier in deep-time eras
    const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
    sky.addColorStop(0, '#10081d');
    sky.addColorStop(0.48, eraIndex >= 2 ? '#391a3d' : '#2a1442');
    sky.addColorStop(0.84, eraIndex >= 2 ? '#a9482c' : '#8c3734');
    sky.addColorStop(1, '#e87e3c');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, horizonY + 2);

    // Desert floor gradient
    const ground = ctx.createLinearGradient(0, horizonY, 0, h);
    ground.addColorStop(0, '#4c232f');
    ground.addColorStop(0.32, '#291529');
    ground.addColorStop(1, '#140b1e');
    ctx.fillStyle = ground;
    ctx.fillRect(0, horizonY, w, h - horizonY);

    // Twinkling zenith stars
    for (const s of this.stars) {
      const tw = 0.45 + 0.55 * Math.sin(timeSec * 1.4 + s.phase);
      ctx.fillStyle = `rgba(255, 240, 224, ${tw * 0.65})`;
      ctx.beginPath();
      ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Low setting desert sun disc
    const sunX = w * 0.5;
    const sunY = horizonY - Math.min(28, h * 0.04);
    const sunR = Math.min(72, w * 0.085);
    const sunGlow = ctx.createRadialGradient(sunX, sunY, sunR * 0.2, sunX, sunY, sunR * 2.5);
    sunGlow.addColorStop(0, 'rgba(255, 198, 128, 0.55)');
    sunGlow.addColorStop(0.5, 'rgba(242, 122, 56, 0.18)');
    sunGlow.addColorStop(1, 'rgba(242, 122, 56, 0)');
    ctx.fillStyle = sunGlow;
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR * 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 196, 124, 0.72)';
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR * 0.58, 0, Math.PI * 2);
    ctx.fill();

    // Distant mesas & stark monolith silhouettes on the horizon
    ctx.fillStyle = '#1f1027';
    ctx.beginPath();
    ctx.moveTo(0, horizonY + 4);
    ctx.lineTo(w * 0.08, horizonY - 22);
    ctx.lineTo(w * 0.18, horizonY - 22);
    ctx.lineTo(w * 0.23, horizonY - 4);
    ctx.lineTo(w * 0.34, horizonY - 12);
    ctx.lineTo(w * 0.42, horizonY + 2);
    ctx.lineTo(w * 0.61, horizonY + 2);
    ctx.lineTo(w * 0.7, horizonY - 16);
    ctx.lineTo(w * 0.81, horizonY - 30);
    ctx.lineTo(w * 0.91, horizonY - 30);
    ctx.lineTo(w * 0.96, horizonY - 10);
    ctx.lineTo(w, horizonY - 6);
    ctx.lineTo(w, horizonY + 24);
    ctx.lineTo(0, horizonY + 24);
    ctx.closePath();
    ctx.fill();

    // Distant horizon monolith spires
    ctx.fillStyle = '#120819';
    ctx.fillRect(w * 0.13, horizonY - 48, 5, 28);
    ctx.fillRect(w * 0.85, horizonY - 56, 6, 30);
  }

  private drawDesertGrid(
    ctx: CanvasRenderingContext2D,
    sim: DeepTimeSimulation,
    timeSec: number,
    selectedTool: ToolSelection
  ): void {
    const n = sim.gridSize;
    const { tileW, tileH } = this.layout;
    const halfW = tileW * 0.5;
    const halfH = tileH * 0.5;

    // Subtle pedestal drop shadow beneath the entire diamond board
    const topPt = this.gridToScreen(0, 0);
    const rightPt = this.gridToScreen(n, 0);
    const bottomPt = this.gridToScreen(n, n);
    const leftPt = this.gridToScreen(0, n);

    ctx.fillStyle = 'rgba(8, 4, 14, 0.65)';
    ctx.beginPath();
    ctx.moveTo(topPt.x, topPt.y + 10);
    ctx.lineTo(rightPt.x, rightPt.y + 10);
    ctx.lineTo(bottomPt.x, bottomPt.y + 14);
    ctx.lineTo(leftPt.x, leftPt.y + 10);
    ctx.closePath();
    ctx.fill();

    // Draw individual sand-swept tiles
    for (let row = 0; row < n; row++) {
      for (let col = 0; col < n; col++) {
        const c = this.gridToScreen(col + 0.5, row + 0.5);
        const isVault = sim.isVaultCell(col, row);
        const isPerim = sim.isPerimeterCell(col, row);
        const isHovered =
          this.hoveredCell !== null &&
          this.hoveredCell.col === col &&
          this.hoveredCell.row === row &&
          !sim.isSimulating;

        ctx.beginPath();
        ctx.moveTo(c.x, c.y - halfH);
        ctx.lineTo(c.x + halfW, c.y);
        ctx.lineTo(c.x, c.y + halfH);
        ctx.lineTo(c.x - halfW, c.y);
        ctx.closePath();

        if (isVault) {
          ctx.fillStyle = '#251329';
        } else {
          const checker = (col + row) % 2 === 0;
          ctx.fillStyle = checker
            ? isPerim
              ? '#492939'
              : '#53303d'
            : isPerim
              ? '#3f2334'
              : '#4a2a38';
        }
        ctx.fill();

        // Tile bevel stroke
        ctx.strokeStyle = isHovered
          ? selectedTool === 'erase'
            ? '#e84855'
            : '#ffb86c'
          : 'rgba(242, 152, 88, 0.24)';
        ctx.lineWidth = isHovered ? 2.2 : 1;
        ctx.stroke();

        if (isHovered && !isVault) {
          ctx.fillStyle =
            selectedTool === 'erase'
              ? 'rgba(232, 72, 85, 0.22)'
              : 'rgba(255, 184, 108, 0.18)';
          ctx.fill();
        }

        if (isVault) {
          this.drawVaultCenter(ctx, c.x, c.y, tileW, tileH, sim.vaultIntegrity, timeSec);
        }
      }
    }
  }

  private drawVaultCenter(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    tileW: number,
    tileH: number,
    integrity: number,
    timeSec: number
  ): void {
    const pulse = 0.65 + 0.35 * Math.sin(timeSec * 3.0);
    const danger = integrity < 60;
    const glowColor = danger ? '232, 72, 85' : '242, 140, 56';

    // Subterranean containment glow
    const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, tileW * 0.44);
    grad.addColorStop(0, `rgba(${glowColor}, ${0.58 * pulse})`);
    grad.addColorStop(1, `rgba(${glowColor}, 0)`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(cx, cy, tileW * 0.42, tileH * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();

    // Heavy octagonal steel/basalt hatch
    ctx.fillStyle = '#150d20';
    ctx.strokeStyle = danger ? '#e84855' : '#f28c38';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(cx, cy, tileW * 0.26, tileH * 0.26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Inner vault seal ring
    ctx.strokeStyle = `rgba(${glowColor}, ${0.7 + 0.3 * pulse})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(cx, cy, tileW * 0.14, tileH * 0.14, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Crisp label
    ctx.fillStyle = '#fff3e2';
    ctx.font = `700 ${Math.max(9, Math.round(tileW * 0.13))}px "Chakra Petch", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('VAULT', cx, cy + tileH * 0.34);
  }

  private drawStructuresAndVisitors(
    ctx: CanvasRenderingContext2D,
    sim: DeepTimeSimulation,
    timeSec: number
  ): void {
    // Painter's algorithm sort by (col + row) so closer rows draw over farther rows
    type DrawItem =
      | { kind: 'tile'; depth: number; tile: PlacedTile }
      | { kind: 'visitor'; depth: number; visitor: VisitorAgent };

    const items: DrawItem[] = [];
    for (const tile of sim.tiles.values()) {
      items.push({ kind: 'tile', depth: tile.col + tile.row, tile });
    }
    for (const v of sim.visitors) {
      items.push({ kind: 'visitor', depth: v.x + v.y + 0.15, visitor: v });
    }
    items.sort((a, b) => a.depth - b.depth);

    for (const item of items) {
      if (item.kind === 'tile') {
        this.drawTileArt(ctx, item.tile, timeSec);
      } else {
        this.drawVisitor(ctx, item.visitor, timeSec);
      }
    }
  }

  private drawTileArt(ctx: CanvasRenderingContext2D, tile: PlacedTile, timeSec: number): void {
    const c = this.gridToScreen(tile.col + 0.5, tile.row + 0.5);
    const { tileW, tileH } = this.layout;
    const s = tileW / 80; // normalized scale factor
    const integ = tile.integrity;

    ctx.save();
    ctx.translate(c.x, c.y);

    // Subtle pop-in scale when freshly placed
    const age = (performance.now() - tile.placedAt) / 180;
    if (age >= 0 && age < 1) {
      const pop = 0.72 + 0.28 * Math.sin(age * Math.PI * 0.5);
      ctx.scale(pop, pop);
    }

    // Weathering fade slightly as integrity drops
    ctx.globalAlpha = 0.42 + 0.58 * integ;

    switch (tile.id) {
      case 'thorns':
        this.artThorns(ctx, s, integ);
        break;
      case 'monolith':
        this.artMonolith(ctx, s, integ);
        break;
      case 'chasm':
        this.artChasm(ctx, tileW, tileH);
        break;
      case 'rubble':
        this.artRubble(ctx, s);
        break;
      case 'suffering':
        this.artSteleBase(ctx, s, integ, '#a78bfa');
        this.artSufferingFace(ctx, s, integ);
        break;
      case 'skull':
        this.artSteleBase(ctx, s, integ, '#f59e0b');
        this.artSkull(ctx, s, integ);
        break;
      case 'trefoil':
        this.artSteleBase(ctx, s, integ, tile.drifted ? '#facc15' : '#f97316');
        this.artTrefoil(ctx, s, tile.drifted, timeSec);
        break;
      case 'rays':
        this.artSteleBase(ctx, s, integ, '#f97316');
        this.artDangerRays(ctx, s);
        break;
      case 'hand':
        this.artSteleBase(ctx, s, integ, '#e84855');
        this.artForbiddenHand(ctx, s);
        break;
      case 'story_stone':
        this.artStoryStone(ctx, s, timeSec);
        break;
      case 'chant_beacon':
        this.artChantBeacon(ctx, s, timeSec, integ);
        break;
      case 'boundary':
        this.artBoundaryCairn(ctx, s, timeSec);
        break;
    }

    // Erosion cracks overlay when weathered
    if (integ < 0.72 && tile.id !== 'chasm') {
      ctx.strokeStyle = 'rgba(245, 190, 140, 0.42)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-6 * s, -8 * s);
      ctx.lineTo(-1 * s, -16 * s);
      ctx.lineTo(5 * s, -11 * s);
      ctx.stroke();
    }

    ctx.restore();
  }

  private artThorns(ctx: CanvasRenderingContext2D, s: number, integ: number): void {
    const hScale = 0.65 + 0.35 * integ;
    // Cast twilight shadow
    ctx.fillStyle = 'rgba(10, 4, 18, 0.5)';
    ctx.beginPath();
    ctx.ellipse(6 * s, 3 * s, 22 * s, 9 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    const spikes = [
      { bx: -14, by: 4, tx: -26, ty: -24 },
      { bx: -5, by: 6, tx: -10, ty: -38 },
      { bx: 2, by: 5, tx: 6, ty: -44 },
      { bx: 10, by: 6, tx: 22, ty: -30 },
      { bx: 0, by: 10, tx: -2, ty: -22 },
    ];
    for (const sp of spikes) {
      const tipY = sp.ty * hScale;
      ctx.fillStyle = '#120b1c';
      ctx.beginPath();
      ctx.moveTo((sp.bx - 5) * s, sp.by * s);
      ctx.lineTo(sp.tx * s, tipY * s);
      ctx.lineTo((sp.bx + 5) * s, sp.by * s);
      ctx.closePath();
      ctx.fill();

      // Burnt orange sunset rim highlight
      ctx.strokeStyle = '#f28c38';
      ctx.lineWidth = 1.3 * s;
      ctx.beginPath();
      ctx.moveTo(sp.tx * s, tipY * s);
      ctx.lineTo((sp.bx + 4) * s, sp.by * s);
      ctx.stroke();
    }
  }

  private artMonolith(ctx: CanvasRenderingContext2D, s: number, integ: number): void {
    const h = (48 * (0.75 + 0.25 * integ)) * s;
    const w = 16 * s;

    // Long stark twilight shadow
    ctx.fillStyle = 'rgba(8, 3, 15, 0.55)';
    ctx.beginPath();
    ctx.moveTo(0, 6 * s);
    ctx.lineTo(28 * s, 12 * s);
    ctx.lineTo(22 * s, -4 * s);
    ctx.lineTo(-6 * s, 2 * s);
    ctx.closePath();
    ctx.fill();

    // Left dark face
    ctx.fillStyle = '#10091a';
    ctx.beginPath();
    ctx.moveTo(-w * 0.6, 5 * s);
    ctx.lineTo(0, 9 * s);
    ctx.lineTo(0, 9 * s - h);
    ctx.lineTo(-w * 0.6, 5 * s - h);
    ctx.closePath();
    ctx.fill();

    // Right illuminated twilight face
    ctx.fillStyle = '#251738';
    ctx.beginPath();
    ctx.moveTo(0, 9 * s);
    ctx.lineTo(w * 0.6, 5 * s);
    ctx.lineTo(w * 0.6, 5 * s - h);
    ctx.lineTo(0, 9 * s - h);
    ctx.closePath();
    ctx.fill();

    // Sharp amber edge bevel
    ctx.strokeStyle = '#f28c38';
    ctx.lineWidth = 1.4 * s;
    ctx.beginPath();
    ctx.moveTo(0, 9 * s);
    ctx.lineTo(0, 9 * s - h);
    ctx.lineTo(w * 0.6, 5 * s - h);
    ctx.stroke();
  }

  private artChasm(ctx: CanvasRenderingContext2D, tileW: number, tileH: number): void {
    const hw = tileW * 0.36;
    const hh = tileH * 0.36;
    ctx.fillStyle = '#090411';
    ctx.beginPath();
    ctx.moveTo(0, -hh);
    ctx.lineTo(hw, 0);
    ctx.lineTo(0, hh);
    ctx.lineTo(-hw, 0);
    ctx.closePath();
    ctx.fill();

    // Inner terraced rim
    ctx.strokeStyle = '#a85334';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-hw * 0.72, -hh * 0.12);
    ctx.lineTo(0, -hh * 0.72);
    ctx.lineTo(hw * 0.72, -hh * 0.12);
    ctx.stroke();
  }

  private artRubble(ctx: CanvasRenderingContext2D, s: number): void {
    const rocks = [
      [-14, 2, 10, 6],
      [-3, -4, 12, 8],
      [10, 3, 9, 6],
      [2, 7, 11, 5],
      [-9, 8, 8, 5],
    ];
    for (const [rx, ry, rw, rh] of rocks) {
      ctx.fillStyle = '#21152b';
      ctx.beginPath();
      ctx.moveTo((rx - rw * 0.5) * s, ry * s);
      ctx.lineTo(rx * s, (ry - rh) * s);
      ctx.lineTo((rx + rw * 0.5) * s, (ry + 1) * s);
      ctx.lineTo((rx - rw * 0.2) * s, (ry + rh * 0.5) * s);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(242, 140, 56, 0.38)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  private artSteleBase(ctx: CanvasRenderingContext2D, s: number, integ: number, rimColor: string): void {
    const h = (32 * (0.72 + 0.28 * integ)) * s;
    const w = 24 * s;
    // Shadow
    ctx.fillStyle = 'rgba(8, 3, 15, 0.45)';
    ctx.beginPath();
    ctx.ellipse(5 * s, 5 * s, 16 * s, 7 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    // Flat carved stone tablet
    ctx.fillStyle = '#1b112a';
    ctx.strokeStyle = rimColor;
    ctx.lineWidth = 1.6 * s;
    ctx.beginPath();
    ctx.moveTo(-w * 0.5, 5 * s);
    ctx.lineTo(-w * 0.44, 5 * s - h);
    ctx.lineTo(w * 0.44, 5 * s - h);
    ctx.lineTo(w * 0.5, 5 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  private artSufferingFace(ctx: CanvasRenderingContext2D, s: number, _integ: number): void {
    const cy = -13 * s;
    ctx.strokeStyle = '#f7efe6';
    ctx.fillStyle = '#f7efe6';
    ctx.lineWidth = 1.6 * s;
    // Head oval
    ctx.beginPath();
    ctx.ellipse(0, cy, 6.5 * s, 8.2 * s, 0, 0, Math.PI * 2);
    ctx.stroke();
    // Hollow distressed eyes
    ctx.beginPath();
    ctx.arc(-2.4 * s, cy - 2 * s, 1.3 * s, 0, Math.PI * 2);
    ctx.arc(2.4 * s, cy - 2 * s, 1.3 * s, 0, Math.PI * 2);
    ctx.fill();
    // Open horrified mouth
    ctx.beginPath();
    ctx.ellipse(0, cy + 3 * s, 2.2 * s, 3.2 * s, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  private artSkull(ctx: CanvasRenderingContext2D, s: number, _integ: number): void {
    const cy = -14 * s;
    ctx.fillStyle = '#f7efe6';
    ctx.beginPath();
    ctx.arc(0, cy - 1 * s, 6 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-3.5 * s, cy + 3 * s, 7 * s, 3.5 * s);
    // Eye sockets
    ctx.fillStyle = '#1b112a';
    ctx.beginPath();
    ctx.arc(-2.2 * s, cy - 1 * s, 1.6 * s, 0, Math.PI * 2);
    ctx.arc(2.2 * s, cy - 1 * s, 1.6 * s, 0, Math.PI * 2);
    ctx.fill();
  }

  private artTrefoil(ctx: CanvasRenderingContext2D, s: number, drifted: boolean, timeSec: number): void {
    const cy = -13 * s;
    if (drifted) {
      // Cultural drift: visually morphs into a glowing decorative flower/sun!
      const glow = 0.7 + 0.3 * Math.sin(timeSec * 4);
      ctx.fillStyle = `rgba(250, 204, 21, ${glow})`;
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI * 2 * i) / 6 + timeSec * 0.4;
        ctx.beginPath();
        ctx.ellipse(
          Math.cos(a) * 5 * s,
          cy + Math.sin(a) * 5 * s,
          3.2 * s,
          1.8 * s,
          a,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
      ctx.fillStyle = '#fffbeb';
      ctx.beginPath();
      ctx.arc(0, cy, 2.5 * s, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#f97316';
      for (let i = 0; i < 3; i++) {
        const startA = -Math.PI / 2 + (i * Math.PI * 2) / 3 - 0.42;
        ctx.beginPath();
        ctx.moveTo(0, cy);
        ctx.arc(0, cy, 7.5 * s, startA, startA + 0.84);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = '#1b112a';
      ctx.beginPath();
      ctx.arc(0, cy, 2.2 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private artDangerRays(ctx: CanvasRenderingContext2D, s: number): void {
    const cy = -10 * s;
    ctx.strokeStyle = '#ffb86c';
    ctx.lineWidth = 1.8 * s;
    const angles = [-2.4, -1.9, -1.57, -1.24, -0.74];
    for (const a of angles) {
      ctx.beginPath();
      ctx.moveTo(0, cy + 4 * s);
      ctx.lineTo(Math.cos(a) * 11 * s, cy + 4 * s + Math.sin(a) * 13 * s);
      ctx.stroke();
    }
  }

  private artForbiddenHand(ctx: CanvasRenderingContext2D, s: number): void {
    const cy = -13 * s;
    ctx.fillStyle = '#f7efe6';
    ctx.fillRect(-4 * s, cy - 1 * s, 8 * s, 7 * s);
    for (let i = -3; i <= 3; i += 2) {
      ctx.fillRect((i - 0.6) * s, cy - 7 * s, 1.3 * s, 6 * s);
    }
    // Red prohibition slash
    ctx.strokeStyle = '#e84855';
    ctx.lineWidth = 2.2 * s;
    ctx.beginPath();
    ctx.moveTo(-7 * s, cy - 7 * s);
    ctx.lineTo(7 * s, cy + 7 * s);
    ctx.stroke();
  }

  private artStoryStone(ctx: CanvasRenderingContext2D, s: number, timeSec: number): void {
    const pulse = 0.55 + 0.45 * Math.sin(timeSec * 2.4);
    // Ground gathering ring
    ctx.strokeStyle = `rgba(76, 201, 176, ${0.5 + 0.35 * pulse})`;
    ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.ellipse(0, 2 * s, 18 * s, 9 * s, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Central carved story pillar
    ctx.fillStyle = '#1b2638';
    ctx.strokeStyle = '#4cc9b0';
    ctx.lineWidth = 1.5 * s;
    ctx.beginPath();
    ctx.moveTo(-7 * s, 4 * s);
    ctx.lineTo(-4 * s, -22 * s);
    ctx.lineTo(4 * s, -22 * s);
    ctx.lineTo(7 * s, 4 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Floating folklore resonance halo
    ctx.strokeStyle = `rgba(94, 234, 212, ${0.45 * pulse})`;
    ctx.beginPath();
    ctx.ellipse(0, -14 * s - pulse * 4 * s, 10 * s, 4 * s, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  private artChantBeacon(ctx: CanvasRenderingContext2D, s: number, timeSec: number, integ: number): void {
    const h = (38 * (0.75 + 0.25 * integ)) * s;
    ctx.fillStyle = '#161124';
    ctx.strokeStyle = '#5eead4';
    ctx.lineWidth = 1.4 * s;
    // Twin wind flutes
    ctx.fillRect(-9 * s, 4 * s - h, 6 * s, h);
    ctx.strokeRect(-9 * s, 4 * s - h, 6 * s, h);
    ctx.fillRect(2 * s, 4 * s - h * 0.8, 6 * s, h * 0.8);
    ctx.strokeRect(2 * s, 4 * s - h * 0.8, 6 * s, h * 0.8);

    // Acoustic wind wave arcs
    const phase = (timeSec * 1.8) % 1;
    ctx.strokeStyle = `rgba(94, 234, 212, ${(1 - phase) * 0.7})`;
    ctx.lineWidth = 1.5 * s;
    ctx.beginPath();
    ctx.arc(4 * s, 4 * s - h * 0.75, (8 + phase * 18) * s, -0.8, 0.8);
    ctx.stroke();
  }

  private artBoundaryCairn(ctx: CanvasRenderingContext2D, s: number, timeSec: number): void {
    const pulse = 0.6 + 0.4 * Math.sin(timeSec * 2.2);
    // Stacked dark stones
    ctx.fillStyle = '#1a1228';
    ctx.strokeStyle = '#5eead4';
    ctx.lineWidth = 1.2 * s;
    const tiers = [
      { y: 4, rx: 11, ry: 5 },
      { y: -3, rx: 8, ry: 4 },
      { y: -9, rx: 5, ry: 3 },
    ];
    for (const t of tiers) {
      ctx.beginPath();
      ctx.ellipse(0, t.y * s, t.rx * s, t.ry * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    // Taboo glyph spark on top
    ctx.fillStyle = `rgba(94, 234, 212, ${pulse})`;
    ctx.beginPath();
    ctx.arc(0, -14 * s, 2.5 * s, 0, Math.PI * 2);
    ctx.fill();
  }

  private drawVisitor(ctx: CanvasRenderingContext2D, v: VisitorAgent, timeSec: number): void {
    const pt = this.gridToScreen(v.x + 0.5, v.y + 0.5);
    const s = this.layout.tileW / 80;
    const bob = Math.abs(Math.sin(timeSec * 7 + v.id)) * 3 * s;

    ctx.save();
    ctx.translate(pt.x, pt.y - bob);

    // Ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.beginPath();
    ctx.ellipse(0, 4 * s + bob, 8 * s, 3.5 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    // Stylized traveler silhouette
    const cloakColor =
      v.state === 'digging'
        ? '#e84855'
        : v.state === 'fleeing'
          ? '#4cc9b0'
          : '#fbbf24';

    ctx.fillStyle = cloakColor;
    ctx.beginPath();
    ctx.moveTo(-6 * s, 3 * s);
    ctx.lineTo(-3 * s, -12 * s);
    ctx.lineTo(3 * s, -12 * s);
    ctx.lineTo(6 * s, 3 * s);
    ctx.closePath();
    ctx.fill();

    // Head
    ctx.fillStyle = '#fff4e6';
    ctx.beginPath();
    ctx.arc(0, -16 * s, 3.8 * s, 0, Math.PI * 2);
    ctx.fill();

    // Floating reaction badge
    const badgeY = -28 * s;
    ctx.font = `700 ${Math.max(10, Math.round(11 * s))}px "Chakra Petch", sans-serif`;
    const tw = ctx.measureText(v.badge).width + 10;
    ctx.fillStyle = 'rgba(18, 10, 30, 0.9)';
    ctx.strokeStyle = cloakColor;
    ctx.lineWidth = 1.2;
    ctx.fillRect(-tw * 0.5, badgeY - 9, tw, 18);
    ctx.strokeRect(-tw * 0.5, badgeY - 9, tw, 18);

    ctx.fillStyle = '#fff6ec';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(v.badge, 0, badgeY);

    ctx.restore();
  }

  private drawParticles(ctx: CanvasRenderingContext2D): void {
    // Ambient twilight dust
    for (const p of this.dust) {
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.alpha;
      ctx.fillRect(p.x * this.width, p.y * this.height, p.size * 2.2, p.size * 0.7);
    }
    ctx.globalAlpha = 1;

    // Placement / breach sparks
    for (const fp of this.fxParticles) {
      ctx.fillStyle = fp.color;
      ctx.globalAlpha = fp.alpha;
      ctx.beginPath();
      ctx.arc(fp.x, fp.y, fp.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}
