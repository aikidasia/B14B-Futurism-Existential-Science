import { STAGES, TUTORIAL_STEPS } from './education';
import { HitZone, ReactorState } from './types';

// Logical blueprint coordinate space: 1000 x 560
const WORLD_W = 1000;
const WORLD_H = 560;

interface Point {
  x: number;
  y: number;
}

const COOLANT_LABELS = ['0%', '33%', '66%', '100%'];

export class SchematicRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private scale = 1;
  private offsetX = 0;
  private offsetY = 0;
  private dpr = 1;
  private animTime = 0;
  private turbineAngle = 0;

  // Interactive hit zones in logical blueprint coordinates
  public readonly hitZones: HitZone[] = [
    { id: 'v1', x: 255, y: 170, r: 30 },
    { id: 'v2', x: 355, y: 315, r: 30 },
    { id: 'v3', x: 685, y: 165, r: 32 },
    { id: 'v4', x: 685, y: 365, r: 30 },
    { id: 'core', x: 500, y: 245, r: 78 },
    { id: 'drain', x: 500, y: 458, r: 62 }
  ];

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not initialize 2D canvas context');
    this.ctx = ctx;
  }

  resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    const w = Math.max(320, rect.width || window.innerWidth);
    const h = Math.max(240, rect.height || window.innerHeight);
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(w * this.dpr);
    this.canvas.height = Math.round(h * this.dpr);

    // Reserve safe vertical bands for top telemetry HUD, tutorial strip, and bottom control dock
    const isNarrow = w < 560;
    const topPad = isNarrow ? 144 : 106;
    const bottomPad = isNarrow ? 114 : 84;
    const sidePad = isNarrow ? 10 : 24;

    const availW = Math.max(200, w - sidePad * 2);
    const availH = Math.max(160, h - topPad - bottomPad);

    this.scale = Math.min(availW / WORLD_W, availH / WORLD_H);
    this.offsetX = (w - WORLD_W * this.scale) * 0.5;
    this.offsetY = topPad + (availH - WORLD_H * this.scale) * 0.5;
  }

  hitTest(clientX: number, clientY: number): HitZone['id'] | null {
    const rect = this.canvas.getBoundingClientRect();
    const wx = (clientX - rect.left - this.offsetX) / this.scale;
    const wy = (clientY - rect.top - this.offsetY) / this.scale;
    for (const z of this.hitZones) {
      const dx = wx - z.x;
      const dy = wy - z.y;
      if (dx * dx + dy * dy <= (z.r + 8) * (z.r + 8)) {
        return z.id;
      }
    }
    return null;
  }

  render(state: ReactorState, dt: number): void {
    this.animTime += dt;
    this.turbineAngle += dt * (0.4 + (state.electricMW / 50) * 6.5);

    const ctx = this.ctx;
    const cssW = this.canvas.width / this.dpr;
    const cssH = this.canvas.height / this.dpr;

    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // 1. Dark Blueprint Engineering Background
    this.drawBlueprintBackdrop(ctx, cssW, cssH);

    // 2. Transform into logical 1000x560 schematic space
    ctx.translate(this.offsetX, this.offsetY);
    ctx.scale(this.scale, this.scale);

    // Subtle schematic frame & labels
    this.drawSchematicFrame(ctx, state);

    // 3. Draw Piping Loops with Animated Fluid Flow & Scale Crust
    this.drawAllPipes(ctx, state);

    // 4. Draw Core Reactor Vessel (Center)
    this.drawReactorCore(ctx, state);

    // 5. Draw Thorium-232 Breeder Blanket & Processing Unit (Left)
    this.drawBreederUnit(ctx, state);

    // 6. Draw Heat Exchanger & Zero-Carbon Turbine (Right)
    this.drawHeatExchangerAndTurbine(ctx, state);

    // 7. Draw Passive Freeze Plug & Emergency Drain Tank (Bottom)
    this.drawFreezePlugAndDrainTank(ctx, state);

    // 8. Draw Interactive Valves (V1, V2, V3, V4)
    this.drawValves(ctx, state);

    // 9. Tutorial Highlight Ring if active
    this.drawTutorialHighlight(ctx, state);

    ctx.restore();
  }

  private drawBlueprintBackdrop(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    const grad = ctx.createRadialGradient(w * 0.5, h * 0.46, 30, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
    grad.addColorStop(0, '#0d2236');
    grad.addColorStop(0.55, '#071421');
    grad.addColorStop(1, '#040a11');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Minor engineering grid
    const minor = 28;
    ctx.strokeStyle = 'rgba(38, 232, 213, 0.05)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x < w; x += minor) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, h);
    }
    for (let y = 0; y < h; y += minor) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(w, y + 0.5);
    }
    ctx.stroke();

    // Major blueprint grid
    const major = minor * 4;
    ctx.strokeStyle = 'rgba(38, 232, 213, 0.11)';
    ctx.beginPath();
    for (let x = 0; x < w; x += major) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, h);
    }
    for (let y = 0; y < h; y += major) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(w, y + 0.5);
    }
    ctx.stroke();
  }

  private drawSchematicFrame(ctx: CanvasRenderingContext2D, state: ReactorState): void {
    // Blueprint border corners
    ctx.strokeStyle = 'rgba(38, 232, 213, 0.22)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(18, 16, WORLD_W - 36, WORLD_H - 32);

    // Zone section headers (concise, well-spaced)
    ctx.font = '700 11px "Chakra Petch", sans-serif';
    ctx.fillStyle = 'rgba(142, 179, 201, 0.72)';
    ctx.textAlign = 'left';
    ctx.fillText('ZONE A • TH-232 BREEDER', 34, 36);
    ctx.textAlign = 'center';
    ctx.fillText('ZONE B • 1.0 ATM CORE', 500, 36);
    ctx.textAlign = 'right';
    ctx.fillText('ZONE C • HEAT EXCHANGER & TURBINE', WORLD_W - 34, 36);

    // Stage progress bar along bottom edge of schematic
    const cfg = STAGES[state.stageIndex];
    const barW = 300;
    const bx = WORLD_W - barW - 36;
    const by = WORLD_H - 34;
    ctx.fillStyle = 'rgba(8, 22, 34, 0.85)';
    ctx.fillRect(bx, by, barW, 10);
    ctx.strokeStyle = 'rgba(38, 232, 213, 0.35)';
    ctx.strokeRect(bx, by, barW, 10);
    ctx.fillStyle = '#26e8d5';
    ctx.fillRect(bx + 1, by + 1, (barW - 2) * state.stageProgress, 8);

    ctx.font = '700 11px "Space Mono", monospace';
    ctx.fillStyle = '#9fd8e8';
    ctx.textAlign = 'right';
    ctx.fillText(
      `SHIFT GOAL: ${Math.round(state.stageProgress * 100)}% (${cfg.targetMW} MW TARGET)`,
      bx + barW,
      by - 5
    );
  }

  private drawPipe(
    ctx: CanvasRenderingContext2D,
    pts: Point[],
    color: string,
    glowColor: string,
    width: number,
    flowSpeed: number,
    active: boolean,
    scaleAmount = 0
  ): void {
    const trace = () => {
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(pts[i].x, pts[i].y);
      }
    };

    // Outer dark casing
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    trace();
    ctx.strokeStyle = '#0c1f30';
    ctx.lineWidth = width + 8;
    ctx.stroke();

    // Metallic pipe wall
    trace();
    ctx.strokeStyle = active ? 'rgba(130, 195, 220, 0.42)' : 'rgba(90, 125, 148, 0.25)';
    ctx.lineWidth = width + 3;
    ctx.stroke();

    // Fluid inner glow
    if (active) {
      ctx.save();
      ctx.shadowColor = glowColor;
      ctx.shadowBlur = 14;
      trace();
      ctx.strokeStyle = color;
      ctx.lineWidth = width - 2;
      ctx.stroke();
      ctx.restore();

      // Animated directional flow dashes
      trace();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.lineWidth = Math.max(2, width * 0.28);
      ctx.setLineDash([10, 18]);
      ctx.lineDashOffset = -this.animTime * flowSpeed;
      ctx.stroke();
      ctx.setLineDash([]);
    } else {
      trace();
      ctx.strokeStyle = 'rgba(30, 52, 70, 0.65)';
      ctx.lineWidth = width - 3;
      ctx.stroke();
    }

    // Pipe Scale Buildup crust visualization
    if (scaleAmount > 4) {
      trace();
      ctx.strokeStyle = `rgba(255, 92, 54, ${Math.min(0.85, scaleAmount / 95)})`;
      ctx.lineWidth = Math.max(2, (scaleAmount / 100) * (width * 0.7));
      ctx.setLineDash([4, 9]);
      ctx.lineDashOffset = 0;
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.restore();
  }

  private drawAllPipes(ctx: CanvasRenderingContext2D, state: ReactorState): void {
    const isHot = state.coreTemp > 760;
    const fuelColor = state.v4FlushActive
      ? '#4dffb8'
      : isHot
        ? '#ff5f2e'
        : '#ffb338';
    const fuelGlow = state.v4FlushActive
      ? '#26e8d5'
      : isHot
        ? '#ff4518'
        : '#ff9d1c';
    const primaryActive = !state.drained;

    // 1. Primary Molten-Salt Loop (Core -> Heat Exchanger -> Core)
    const primaryTop: Point[] = [
      { x: 575, y: 200 },
      { x: 640, y: 200 },
      { x: 640, y: 165 },
      { x: 755, y: 165 }
    ];
    const primaryBottom: Point[] = [
      { x: 755, y: 315 },
      { x: 640, y: 315 },
      { x: 640, y: 290 },
      { x: 575, y: 290 }
    ];
    const primaryFlow = 35 + state.v3CoolantLevel * 32;
    this.drawPipe(ctx, primaryTop, fuelColor, fuelGlow, 14, primaryFlow, primaryActive, state.pipeScale * 0.75);
    this.drawPipe(ctx, primaryBottom, fuelColor, fuelGlow, 14, primaryFlow, primaryActive, state.pipeScale);

    // 2. Secondary Coolant & Turbine Loop (Heat Exchanger -> Turbine -> Return)
    const coolActive = state.v3CoolantLevel > 0 && !state.drained;
    const coolColor = state.v4FlushActive ? '#6dffcf' : '#26e8d5';
    const coolFlow = 25 + state.v3CoolantLevel * 45;
    const secTop: Point[] = [
      { x: 795, y: 180 },
      { x: 875, y: 180 },
      { x: 875, y: 215 }
    ];
    const secBottom: Point[] = [
      { x: 875, y: 295 },
      { x: 875, y: 330 },
      { x: 795, y: 330 }
    ];
    this.drawPipe(ctx, secTop, coolColor, '#26e8d5', 11, coolFlow, coolActive, state.pipeScale * 0.45);
    this.drawPipe(ctx, secBottom, coolColor, '#26e8d5', 11, coolFlow, coolActive, state.pipeScale * 0.35);

    // 3. Thorium-232 Breeder Loop (Left Blanket -> Neutron Zone -> U-233 Feed -> Core)
    const breedTop: Point[] = [
      { x: 180, y: 210 },
      { x: 180, y: 170 },
      { x: 355, y: 170 },
      { x: 425, y: 205 }
    ];
    const breedFeed: Point[] = [
      { x: 180, y: 295 },
      { x: 180, y: 315 },
      { x: 410, y: 315 },
      { x: 432, y: 285 }
    ];
    this.drawPipe(
      ctx,
      breedTop,
      '#66e8ff',
      '#39c8ff',
      11,
      62,
      state.v1BreedOpen && !state.drained
    );
    this.drawPipe(
      ctx,
      breedFeed,
      '#ffd166',
      '#ffb338',
      11,
      66,
      state.v2FeedOpen && state.bredU233Buffer > 1 && !state.drained
    );

    // 4. Chemical Flush Maintenance Branch (V4 -> Primary Loop)
    const flushPipe: Point[] = [
      { x: 640, y: 365 },
      { x: 755, y: 365 },
      { x: 755, y: 315 }
    ];
    this.drawPipe(
      ctx,
      flushPipe,
      '#4dffb8',
      '#26e8d5',
      9,
      110,
      state.v4FlushActive
    );

    // 5. Passive Freeze-Plug Gravity Drain Pipe (Core Bottom -> Drain Tank)
    const drainPipe: Point[] = [
      { x: 500, y: 325 },
      { x: 500, y: 418 }
    ];
    this.drawPipe(
      ctx,
      drainPipe,
      '#ff9429',
      '#ff661a',
      16,
      120,
      state.drained
    );
  }

  private drawReactorCore(ctx: CanvasRenderingContext2D, state: ReactorState): void {
    const cx = 500;
    const cy = 245;
    const r = 76;

    ctx.save();

    // Outer ambient glow
    const glowIntensity = state.drained ? 0.12 : 0.25 + Math.min(0.6, (state.coreTemp - 450) / 450);
    const glowColor = state.coreTemp > 780 ? `rgba(255, 86, 40, ${glowIntensity})` : `rgba(255, 179, 56, ${glowIntensity})`;
    const halo = ctx.createRadialGradient(cx, cy, r * 0.4, cx, cy, r * 1.65);
    halo.addColorStop(0, glowColor);
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.65, 0, Math.PI * 2);
    ctx.fill();

    // Vessel body
    ctx.fillStyle = '#081826';
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    // Clip to vessel interior for liquid salt level (visibly expands with temperature -> NTC!)
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r - 5, 0, Math.PI * 2);
    ctx.clip();

    if (!state.drained) {
      // Expansion: 500°C -> 64% fill, 850°C -> 92% fill (shows thermal expansion!)
      const fillRatio = Math.max(0.45, Math.min(0.95, 0.58 + (state.coreTemp - 500) / 1000));
      const liquidTop = cy + r - fillRatio * (r * 2);

      const saltGrad = ctx.createLinearGradient(cx, liquidTop, cx, cy + r);
      if (state.v4FlushActive) {
        saltGrad.addColorStop(0, '#4dffb8');
        saltGrad.addColorStop(1, '#12a88c');
      } else if (state.coreTemp > 780) {
        saltGrad.addColorStop(0, '#ff9838');
        saltGrad.addColorStop(1, '#e63a19');
      } else {
        saltGrad.addColorStop(0, '#ffd166');
        saltGrad.addColorStop(1, '#e07a14');
      }
      ctx.fillStyle = saltGrad;
      ctx.beginPath();
      ctx.moveTo(cx - r, cy + r);
      ctx.lineTo(cx - r, liquidTop);
      for (let x = -r; x <= r; x += 12) {
        const wave = Math.sin(this.animTime * 4 + x * 0.08) * 3;
        ctx.lineTo(cx + x, liquidTop + wave);
      }
      ctx.lineTo(cx + r, cy + r);
      ctx.closePath();
      ctx.fill();

      // Animated neutron particles inside molten salt
      const neutronCount = Math.max(3, Math.round(state.neutronFlux / 10));
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < neutronCount; i++) {
        const angle = this.animTime * (1.6 + (i % 3) * 0.5) + i * 2.1;
        const rad = 16 + ((i * 19) % 40);
        const nx = cx + Math.cos(angle) * rad;
        const ny = cy + 12 + Math.sin(angle * 1.3) * (rad * 0.6);
        if (ny > liquidTop + 4) {
          ctx.beginPath();
          ctx.arc(nx, ny, 2.3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else {
      ctx.font = '700 13px "Chakra Petch", sans-serif';
      ctx.fillStyle = '#66f0ff';
      ctx.textAlign = 'center';
      ctx.fillText('DRAINED', cx, cy + 4);
      ctx.font = '400 11px "Space Mono", monospace';
      ctx.fillStyle = '#8eb3c9';
      ctx.fillText('PASSIVELY SAFE', cx, cy + 20);
    }
    ctx.restore();

    // Vessel steel ring
    ctx.strokeStyle = state.coreTemp > 800 ? '#ff4f64' : '#ffb338';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    // Inner technical ticks
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * (r + 4), cy + Math.sin(a) * (r + 4));
      ctx.lineTo(cx + Math.cos(a) * (r + 10), cy + Math.sin(a) * (r + 10));
      ctx.stroke();
    }

    // Core readout badge above vessel
    ctx.fillStyle = 'rgba(6, 17, 28, 0.9)';
    ctx.strokeStyle = 'rgba(255, 179, 56, 0.55)';
    ctx.lineWidth = 1.5;
    this.roundRect(ctx, cx - 84, cy - r - 48, 168, 38, 7);
    ctx.fill();
    ctx.stroke();

    ctx.font = '700 13px "Space Mono", monospace';
    ctx.fillStyle = state.coreTemp > 800 ? '#ff6477' : '#ffcf70';
    ctx.textAlign = 'center';
    ctx.fillText(`${Math.round(state.coreTemp)}°C  •  ${state.saltDensity.toFixed(2)} g/cm³`, cx, cy - r - 31);

    ctx.font = '700 10px "Chakra Petch", sans-serif';
    ctx.fillStyle = state.ntcDamping > 0.1 ? '#46f09f' : '#8eb3c9';
    ctx.fillText(
      state.ntcDamping > 0.08
        ? `NTC SELF-BRAKE: -${Math.round(state.ntcDamping * 100)}% FISSION`
        : '1.00 ATM • LIQUID SALT CORE',
      cx,
      cy - r - 17
    );

    ctx.restore();
  }

  private drawBreederUnit(ctx: CanvasRenderingContext2D, state: ReactorState): void {
    const x = 92;
    const y = 185;
    const w = 136;
    const h = 132;
    const enabled = STAGES[state.stageIndex].enableBreeding || state.screen === 'title';

    ctx.save();
    ctx.globalAlpha = enabled ? 1 : 0.42;

    ctx.fillStyle = 'rgba(8, 22, 36, 0.92)';
    ctx.strokeStyle = state.v1BreedOpen ? '#66e8ff' : 'rgba(102, 232, 255, 0.35)';
    ctx.lineWidth = 2;
    this.roundRect(ctx, x, y, w, h, 10);
    ctx.fill();
    ctx.stroke();

    ctx.font = '700 12px "Chakra Petch", sans-serif';
    ctx.fillStyle = '#66e8ff';
    ctx.textAlign = 'center';
    ctx.fillText('TH-232 BLANKET', x + w / 2, y + 20);
    ctx.font = '400 10px "Space Mono", monospace';
    ctx.fillStyle = '#8eb3c9';
    ctx.fillText('→ BREEDS U-233', x + w / 2, y + 34);

    // Bred U-233 label cleanly above progress bar
    ctx.font = '700 13px "Space Mono", monospace';
    ctx.fillStyle = '#ffd166';
    ctx.fillText(`U-233: ${Math.round(state.bredU233Buffer)}%`, x + w / 2, y + 60);

    // Bred U-233 Buffer Tank bar inside unit
    const bx = x + 18;
    const by = y + 70;
    const bw = w - 36;
    const bh = 22;
    ctx.fillStyle = '#06121e';
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = 'rgba(255, 209, 102, 0.45)';
    ctx.strokeRect(bx, by, bw, bh);

    const fillW = (bw - 4) * (state.bredU233Buffer / 100);
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(bx + 2, by + 2, fillW, bh - 4);

    ctx.font = '700 10px "Chakra Petch", sans-serif';
    ctx.fillStyle = state.v1BreedOpen ? '#46f09f' : '#8eb3c9';
    ctx.fillText(
      state.v1BreedOpen ? 'BREEDING ACTIVE' : 'OPEN V1 TO BREED',
      x + w / 2,
      y + h - 14
    );

    ctx.restore();
  }

  private drawHeatExchangerAndTurbine(ctx: CanvasRenderingContext2D, state: ReactorState): void {
    // Heat Exchanger Coil Box
    const hx = 740;
    const hy = 152;
    const hw = 68;
    const hh = 192;

    ctx.save();
    ctx.fillStyle = 'rgba(8, 22, 36, 0.94)';
    ctx.strokeStyle = state.pipeScale > 45 ? '#ff6b2b' : '#26e8d5';
    ctx.lineWidth = 2;
    this.roundRect(ctx, hx, hy, hw, hh, 8);
    ctx.fill();
    ctx.stroke();

    // Heat exchanger serpentine coil
    ctx.strokeStyle = state.v3CoolantLevel > 0 && !state.drained ? '#26e8d5' : '#3a586d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const cy = hy + 26 + i * 26;
      ctx.moveTo(hx + 12, cy);
      ctx.lineTo(hx + hw - 12, cy + 12);
    }
    ctx.stroke();

    ctx.font = '700 10px "Chakra Petch", sans-serif';
    ctx.fillStyle = '#9be8e0';
    ctx.textAlign = 'center';
    ctx.fillText('HEAT EXCH.', hx + hw / 2, hy - 8);

    // Scale warning label on heat exchanger
    if (state.pipeScale > 20) {
      ctx.fillStyle = '#ff6b2b';
      ctx.font = '700 10px "Space Mono", monospace';
      ctx.fillText(`SCALE ${Math.round(state.pipeScale)}%`, hx + hw / 2, hy + hh + 14);
    }

    // Zero-Carbon Turbine Generator (Right)
    const tx = 885;
    const ty = 255;
    const tr = 48;

    const turbGlow = ctx.createRadialGradient(tx, ty, 10, tx, ty, tr * 1.5);
    turbGlow.addColorStop(0, `rgba(38, 232, 213, ${0.12 + (state.electricMW / 70) * 0.3})`);
    turbGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = turbGlow;
    ctx.beginPath();
    ctx.arc(tx, ty, tr * 1.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#081826';
    ctx.strokeStyle = '#26e8d5';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(tx, ty, tr, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fill();

    // Spinning turbine blades
    ctx.save();
    ctx.translate(tx, ty);
    ctx.rotate(this.turbineAngle);
    ctx.strokeStyle = '#7cf7ea';
    ctx.lineWidth = 4;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * (tr - 10), Math.sin(a) * (tr - 10));
      ctx.stroke();
    }
    ctx.fillStyle = '#ffb338';
    ctx.beginPath();
    ctx.arc(0, 0, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Output MW badge cleanly below the return pipe (y=346) with dark plate
    const badgeW = 114;
    const badgeH = 38;
    ctx.fillStyle = 'rgba(6, 17, 28, 0.94)';
    ctx.strokeStyle = 'rgba(38, 232, 213, 0.55)';
    ctx.lineWidth = 1.5;
    this.roundRect(ctx, tx - badgeW / 2, 344, badgeW, badgeH, 7);
    ctx.fill();
    ctx.stroke();

    ctx.font = '700 14px "Space Mono", monospace';
    ctx.fillStyle = '#26e8d5';
    ctx.textAlign = 'center';
    ctx.fillText(`${Math.round(state.electricMW)} MW`, tx, 361);
    ctx.font = '700 10px "Chakra Petch", sans-serif';
    ctx.fillStyle = '#8eb3c9';
    ctx.fillText(`TARGET ${state.targetMW} MW`, tx, 375);

    ctx.restore();
  }

  private drawFreezePlugAndDrainTank(ctx: CanvasRenderingContext2D, state: ReactorState): void {
    // 1. Freeze Plug Crystal Block in the drain pipe (x=500, y=368)
    const px = 500;
    const py = 368;

    ctx.save();
    if (!state.drained) {
      const meltRatio = state.freezePlugMelt / 100;
      const plugColor = meltRatio > 0.35 ? '#ff9138' : '#66f0ff';
      ctx.fillStyle = plugColor;
      ctx.shadowColor = plugColor;
      ctx.shadowBlur = 12;
      this.roundRect(ctx, px - 14, py - 11, 28, 22, 4);
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.strokeStyle = '#e8fcff';
      ctx.lineWidth = 1.5;
      this.roundRect(ctx, px - 14, py - 11, 28, 22, 4);
      ctx.stroke();
    }

    // Freeze plug side callout
    ctx.font = '700 11px "Chakra Petch", sans-serif';
    ctx.fillStyle = state.freezePlugMelt > 15 ? '#ff9138' : '#66f0ff';
    ctx.textAlign = 'left';
    ctx.fillText(
      state.drained
        ? 'FREEZE PLUG: MELTED'
        : state.freezePlugMelt > 5
          ? `PLUG MELTING: ${Math.round(state.freezePlugMelt)}%`
          : 'FREEZE PLUG (>850°C)',
      px + 24,
      py + 4
    );

    // 2. Passively Cooled Emergency Drain Tank (Bottom Center)
    const dx = 370;
    const dy = 418;
    const dw = 260;
    const dh = 76;

    // Cooling radiator fins along bottom
    ctx.strokeStyle = 'rgba(102, 240, 255, 0.35)';
    ctx.lineWidth = 2;
    for (let fx = dx + 18; fx < dx + dw - 12; fx += 18) {
      ctx.beginPath();
      ctx.moveTo(fx, dy + dh);
      ctx.lineTo(fx, dy + dh + 10);
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(7, 19, 30, 0.94)';
    ctx.strokeStyle = state.drained ? '#ffb338' : 'rgba(102, 240, 255, 0.4)';
    ctx.lineWidth = 2;
    this.roundRect(ctx, dx, dy, dw, dh, 10);
    ctx.fill();
    ctx.stroke();

    if (state.drained) {
      // Glowing amber fuel spread thin & cooling passively
      const coolProg = Math.max(0, Math.min(1, (state.drainTankTemp - 360) / 500));
      ctx.fillStyle = `rgba(255, ${Math.round(110 + (1 - coolProg) * 90)}, 42, 0.85)`;
      this.roundRect(ctx, dx + 6, dy + 28, dw - 12, dh - 34, 6);
      ctx.fill();
    }

    ctx.font = '700 12px "Chakra Petch", sans-serif';
    ctx.fillStyle = state.drained ? '#ffcf70' : '#8eb3c9';
    ctx.textAlign = 'center';
    ctx.fillText('PASSIVE EMERGENCY DRAIN TANK', dx + dw / 2, dy + 19);

    ctx.font = '700 11px "Space Mono", monospace';
    ctx.fillStyle = state.drained ? '#ffffff' : '#66f0ff';
    const readyToPump = state.drained && state.drainTankTemp <= 520;
    ctx.fillText(
      state.drained
        ? readyToPump
          ? `COOLED (${Math.round(state.drainTankTemp)}°C) — TAP TO RESTART`
          : `COOLING NATURALLY: ${Math.round(state.drainTankTemp)}°C`
        : 'STANDBY • GRAVITY DRAIN • ZERO POWER',
      dx + dw / 2,
      dy + 52
    );

    ctx.restore();
  }

  private drawValves(ctx: CanvasRenderingContext2D, state: ReactorState): void {
    const breedingEnabled = STAGES[state.stageIndex].enableBreeding || state.screen === 'title';
    const scaleEnabled = STAGES[state.stageIndex].enableScale || state.screen === 'title';

    this.drawValveIcon(
      ctx,
      255,
      170,
      'V1',
      state.v1BreedOpen ? 'OPEN' : 'SHUT',
      state.v1BreedOpen ? '#66e8ff' : '#4a687c',
      state.v1BreedOpen,
      breedingEnabled ? 1 : 0.4
    );

    this.drawValveIcon(
      ctx,
      355,
      315,
      'V2',
      state.v2FeedOpen ? 'OPEN' : 'SHUT',
      state.v2FeedOpen ? '#ffd166' : '#4a687c',
      state.v2FeedOpen,
      breedingEnabled ? 1 : 0.4
    );

    this.drawValveIcon(
      ctx,
      685,
      165,
      'V3',
      COOLANT_LABELS[state.v3CoolantLevel] ?? '33%',
      state.v3CoolantLevel > 0 ? '#26e8d5' : '#ff4f64',
      state.v3CoolantLevel > 0,
      1
    );

    const v4Sub = state.v4FlushActive
      ? 'FLUSH'
      : state.v4FlushCooldown > 0
        ? `${Math.ceil(state.v4FlushCooldown)}s`
        : 'CLEAN';
    this.drawValveIcon(
      ctx,
      685,
      365,
      'V4',
      v4Sub,
      state.v4FlushActive ? '#4dffb8' : state.pipeScale > 25 ? '#ffb338' : '#4a687c',
      state.v4FlushActive || state.pipeScale > 25,
      scaleEnabled ? 1 : 0.4
    );
  }

  private drawValveIcon(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    code: string,
    status: string,
    color: string,
    active: boolean,
    alpha: number
  ): void {
    ctx.save();
    ctx.globalAlpha = alpha;

    if (active) {
      ctx.shadowColor = color;
      ctx.shadowBlur = 12;
    }

    ctx.fillStyle = '#071724';
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Valve bowtie/cross bar
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    const rot = active ? 0 : Math.PI / 4;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.moveTo(-11, 0);
    ctx.lineTo(11, 0);
    ctx.moveTo(0, -11);
    ctx.lineTo(0, 11);
    ctx.stroke();
    ctx.restore();

    // Label pill below valve
    ctx.fillStyle = 'rgba(6, 17, 28, 0.92)';
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    this.roundRect(ctx, x - 34, y + 25, 68, 18, 5);
    ctx.fill();
    ctx.stroke();

    ctx.font = '700 10px "Space Mono", monospace';
    ctx.fillStyle = '#e8f6ff';
    ctx.textAlign = 'center';
    ctx.fillText(`${code}:${status}`, x, y + 37);

    ctx.restore();
  }

  private drawTutorialHighlight(ctx: CanvasRenderingContext2D, state: ReactorState): void {
    if (state.screen !== 'playing' || state.stageIndex !== 0 || state.tutorialDone) return;
    const step = TUTORIAL_STEPS[state.tutorialStep];
    if (!step || !step.highlightTarget || step.highlightTarget === 'flux') return;

    const zone = this.hitZones.find((z) => z.id === step.highlightTarget);
    if (!zone) return;

    const pulse = 1 + Math.sin(this.animTime * 6) * 0.14;
    ctx.save();
    ctx.strokeStyle = '#ffb338';
    ctx.lineWidth = 3;
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    ctx.arc(zone.x, zone.y, (zone.r + 8) * pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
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
