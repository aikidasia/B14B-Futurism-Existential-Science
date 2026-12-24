import { FusionBurst, SimParticle, TokamakState } from './types';

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export class TokamakRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private chamberImg: HTMLImageElement;
  private chamberLoaded = false;
  private width = 1280;
  private height = 720;
  private dpr = 1;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not acquire 2D rendering context');
    }
    this.ctx = ctx;

    this.chamberImg = new Image();
    this.chamberImg.onload = () => {
      this.chamberLoaded = true;
    };
    this.chamberImg.src = 'assets/backgrounds/tokamak_chamber.png';

    this.resize();
  }

  public resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(320, window.innerWidth);
    this.height = Math.max(320, window.innerHeight);
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  public render(
    state: TokamakState,
    particles: SimParticle[],
    bursts: FusionBurst[]
  ): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    // Deep lab background
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#050814';
    ctx.fillRect(0, 0, w, h);

    // Center the Tokamak cleanly between the top telemetry stack and bottom console
    const isLandscapePhone = h < 500 && w > h;
    const topReserve = isLandscapePhone ? 58 : w < 860 ? 124 : 108;
    const bottomReserve = isLandscapePhone ? 96 : w < 860 ? 206 : 138;
    const availH = Math.max(160, h - topReserve - bottomReserve);
    const availW = w - 24;
    const minDim = Math.min(availW, availH);

    const cx = w * 0.5;
    const cy = topReserve + availH * 0.5;

    // Chamber radii:
    // In tokamak_chamber.png, torus sits from ~0.205 to ~0.43 of half-width.
    // Scaling image so outer tungsten wall fills ~46% of minDim gives a huge, crisp donut!
    const outerWallR = minDim * 0.455;
    const innerWallR = minDim * 0.215;
    const midR = (outerWallR + innerWallR) * 0.5;
    const halfChannel = (outerWallR - innerWallR) * 0.5;

    // Draw raster Tokamak chamber backdrop aligned to the torus
    if (this.chamberLoaded) {
      const imgSize = outerWallR * 4.55;
      ctx.save();
      ctx.globalAlpha = 0.88;
      ctx.drawImage(this.chamberImg, cx - imgSize * 0.5, cy - imgSize * 0.5, imgSize, imgSize);
      ctx.restore();

      // Subtle vignette to frame chamber cleanly into dark edges
      const vig = ctx.createRadialGradient(cx, cy, outerWallR * 0.9, cx, cy, Math.max(w, h) * 0.72);
      vig.addColorStop(0, 'rgba(5, 8, 20, 0)');
      vig.addColorStop(1, 'rgba(5, 8, 20, 0.88)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    }

    // Dark cutaway vacuum torus channel inside the tungsten armor walls
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, outerWallR, 0, Math.PI * 2);
    ctx.arc(cx, cy, innerWallR, 0, Math.PI * 2, true);
    ctx.closePath();
    const channelGrad = ctx.createRadialGradient(cx, cy, innerWallR, cx, cy, outerWallR);
    channelGrad.addColorStop(0, '#090d1e');
    channelGrad.addColorStop(0.5, '#040612');
    channelGrad.addColorStop(1, '#090d1e');
    ctx.fillStyle = channelGrad;
    ctx.fill();
    ctx.restore();

    // Neutral-Beam Injector tangential energy beams (2 symmetric ports)
    this.drawNeutralBeams(ctx, cx, cy, outerWallR, midR, state);

    // Radiant Plasma Torus + Instabilities + Helical Magnetic Field Lines
    this.drawPlasmaTorus(ctx, cx, cy, midR, halfChannel, state);
    this.drawMagneticFieldLines(ctx, cx, cy, midR, halfChannel, state);

    // Nuclei, Fusion Bursts, Helium Ash, Tungsten Debris, Boronization Mist
    this.drawParticlesAndBursts(ctx, cx, cy, midR, halfChannel, particles, bursts);

    // Tungsten Outer & Inner Armor Walls (with heat glow & boronization teal sheen)
    this.drawTungstenWalls(ctx, cx, cy, innerWallR, outerWallR, state);

    // Emergency Quench discharge flash
    if (state.quenchFlash > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const qg = ctx.createRadialGradient(cx, cy, innerWallR * 0.5, cx, cy, outerWallR * 1.25);
      qg.addColorStop(0, `rgba(120, 240, 255, ${state.quenchFlash * 0.65})`);
      qg.addColorStop(0.6, `rgba(56, 232, 255, ${state.quenchFlash * 0.35})`);
      qg.addColorStop(1, 'rgba(56, 232, 255, 0)');
      ctx.fillStyle = qg;
      ctx.beginPath();
      ctx.arc(cx, cy, outerWallR * 1.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Divertor purge sweep ring
    if (state.divertorPulse > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = `rgba(255, 212, 82, ${state.divertorPulse * 0.75})`;
      ctx.lineWidth = 4 + state.divertorPulse * 8;
      ctx.beginPath();
      ctx.arc(cx, cy, midR + (1 - state.divertorPulse) * halfChannel * 0.9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Center Solenoid Live Core Readout (Q-factor & Temp right inside the donut hole!)
    this.drawCenterSolenoidReadout(ctx, cx, cy, innerWallR, state);
  }

  private drawNeutralBeams(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    outerWallR: number,
    midR: number,
    state: TokamakState
  ): void {
    const power = state.controls.neutralBeam / 100;
    if (power <= 0.04 || state.quenchTimer > 0) return;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const ports = [-Math.PI * 0.25, Math.PI * 0.75];
    for (const ang of ports) {
      const startX = cx + Math.cos(ang) * (outerWallR * 1.24);
      const startY = cy + Math.sin(ang) * (outerWallR * 1.24);
      const endAng = ang + 0.42;
      const endX = cx + Math.cos(endAng) * midR;
      const endY = cy + Math.sin(endAng) * midR;

      const grad = ctx.createLinearGradient(startX, startY, endX, endY);
      grad.addColorStop(0, `rgba(255, 130, 45, ${0.15 + power * 0.45})`);
      grad.addColorStop(0.6, `rgba(255, 210, 120, ${0.25 + power * 0.6})`);
      grad.addColorStop(1, 'rgba(56, 232, 255, 0)');

      ctx.strokeStyle = grad;
      ctx.lineWidth = 3 + power * 8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(endX, endY);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawPlasmaTorus(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    midR: number,
    halfChannel: number,
    state: TokamakState
  ): void {
    const tempNorm = clamp((state.temperatureMC - 15) / 155, 0.12, 1.1);
    const danger = clamp(
      (state.instabilityWave - 0.22) * 1.35 + (state.wallTouching ? 0.42 : 0),
      0,
      1
    );
    const pulse = 0.5 + 0.5 * Math.sin(state.elapsed * (4.5 + danger * 11));

    // Hue shift: stable = radiant magenta (315) & cyan (190) -> unstable = bright pulsing orange/red (16..28)
    const outerRCol = Math.round(lerp(255, 255, danger));
    const outerGCol = Math.round(lerp(42, 92 + pulse * 30, danger));
    const outerBCol = Math.round(lerp(200, 24, danger));

    const coreRCol = Math.round(lerp(64, 255, danger));
    const coreGCol = Math.round(lerp(240, 145 + pulse * 45, danger));
    const coreBCol = Math.round(lerp(255, 45, danger));

    const segments = 96;
    const baseR = midR + state.plasmaRadialOffset * halfChannel * 0.72;
    const waveAmp = state.instabilityWave * halfChannel * 0.46;
    const waveFreq = 3; // m=3 MHD kink mode
    const waveSpeed = 3.8 + tempNorm * 3.5;

    const buildRingPath = (radiusBias: number, phaseOffset: number, freqMult = 1): void => {
      ctx.beginPath();
      for (let i = 0; i <= segments; i++) {
        const theta = (i / segments) * Math.PI * 2;
        const kink =
          Math.sin(theta * waveFreq * freqMult - state.elapsed * waveSpeed + phaseOffset) *
            waveAmp +
          Math.cos(theta * 5 + state.elapsed * 2.4) * waveAmp * 0.25;
        const r = clamp(
          baseR + radiusBias + kink,
          midR - halfChannel * 0.94,
          midR + halfChannel * 0.94
        );
        const x = cx + Math.cos(theta) * r;
        const y = cy + Math.sin(theta) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
    };

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // Layer 1: Wide magenta/orange outer plasma glow
    buildRingPath(0, 0);
    ctx.strokeStyle = `rgba(${outerRCol}, ${outerGCol}, ${outerBCol}, ${0.24 + tempNorm * 0.28})`;
    ctx.lineWidth = halfChannel * (1.05 + tempNorm * 0.35);
    ctx.stroke();

    // Layer 2: Mid volumetric plasma body
    buildRingPath(0, 0.2);
    ctx.strokeStyle = `rgba(${outerRCol}, ${Math.min(255, outerGCol + 40)}, ${outerBCol}, ${0.38 + tempNorm * 0.34})`;
    ctx.lineWidth = halfChannel * (0.58 + tempNorm * 0.2);
    ctx.stroke();

    // Layer 3: Radiant cyan/orange incandescent core
    buildRingPath(0, 0.45);
    ctx.strokeStyle = `rgba(${coreRCol}, ${coreGCol}, ${coreBCol}, ${0.52 + tempNorm * 0.38})`;
    ctx.lineWidth = halfChannel * (0.26 + tempNorm * 0.14);
    ctx.stroke();

    // Layer 4: Hot white-cyan ignition filament when Q > 0.8
    if (state.qFactor > 0.7 || tempNorm > 0.6) {
      const hotAlpha = clamp((state.qFactor - 0.5) * 0.55 + tempNorm * 0.25, 0.15, 0.85);
      buildRingPath(0, 0.6);
      ctx.strokeStyle = `rgba(255, 250, 255, ${hotAlpha * (0.8 + 0.2 * pulse)})`;
      ctx.lineWidth = Math.max(2.5, halfChannel * 0.1);
      ctx.stroke();
    }

    ctx.restore();
  }

  private drawMagneticFieldLines(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    midR: number,
    halfChannel: number,
    state: TokamakState
  ): void {
    // Live animated helical magnetic-field lines wrapping around the torus!
    // Poloidal coil controls the twist count (pitch) around the donut.
    const twistCount = 4 + Math.round((state.controls.poloidalField / 100) * 10);
    const baseR = midR + state.plasmaRadialOffset * halfChannel * 0.55;
    const helixAmp = halfChannel * (0.48 + (state.controls.toroidalField / 100) * 0.22);
    const danger = clamp((state.instabilityWave - 0.28) * 1.4, 0, 1);

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    const strands = 3;
    const steps = 140;
    for (let sIdx = 0; sIdx < strands; sIdx++) {
      const strandPhase = (sIdx / strands) * Math.PI * 2;
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const theta = (i / steps) * Math.PI * 2;
        const helix = Math.sin(theta * twistCount - state.elapsed * 2.6 + strandPhase) * helixAmp;
        const r = clamp(baseR + helix, midR - halfChannel * 0.92, midR + halfChannel * 0.92);
        const x = cx + Math.cos(theta) * r;
        const y = cy + Math.sin(theta) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();

      const col =
        sIdx % 2 === 0
          ? danger > 0.5
            ? `rgba(255, 165, 80, ${0.32 + (state.controls.toroidalField / 100) * 0.22})`
            : `rgba(56, 232, 255, ${0.28 + (state.controls.toroidalField / 100) * 0.24})`
          : `rgba(255, 92, 218, ${0.24 + (state.controls.poloidalField / 100) * 0.22})`;

      ctx.strokeStyle = col;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }

    ctx.restore();
  }

  private drawParticlesAndBursts(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    midR: number,
    halfChannel: number,
    particles: SimParticle[],
    bursts: FusionBurst[]
  ): void {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // Particles
    for (const p of particles) {
      const r = midR + p.radialOffset * halfChannel;
      const x = cx + Math.cos(p.angle) * r;
      const y = cy + Math.sin(p.angle) * r;
      const alpha = p.kind === 'deuterium' || p.kind === 'tritium' ? 0.85 : clamp(1 - p.life / p.maxLife, 0, 1);

      if (p.kind === 'deuterium') {
        ctx.fillStyle = `rgba(68, 240, 255, ${alpha})`;
      } else if (p.kind === 'tritium') {
        ctx.fillStyle = `rgba(255, 78, 212, ${alpha})`;
      } else if (p.kind === 'helium') {
        ctx.fillStyle = `rgba(255, 224, 110, ${alpha})`;
      } else if (p.kind === 'debris') {
        ctx.fillStyle = `rgba(255, 88, 38, ${alpha})`;
      } else {
        // boron mist
        ctx.fillStyle = `rgba(46, 255, 181, ${alpha * 0.85})`;
      }

      ctx.beginPath();
      ctx.arc(x, y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }

    // Fusion collision bursts
    for (const b of bursts) {
      const t = b.age / b.maxAge;
      const r = midR + b.radialOffset * halfChannel;
      const x = cx + Math.cos(b.angle) * r;
      const y = cy + Math.sin(b.angle) * r;
      const rad = b.radius * (0.4 + t * 1.3);
      const alpha = (1 - t) * 0.9;

      ctx.strokeStyle = `rgba(255, 245, 195, ${alpha})`;
      ctx.lineWidth = 2.2 * (1 - t) + 0.6;
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.85})`;
      ctx.beginPath();
      ctx.arc(x, y, rad * 0.25, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  private drawTungstenWalls(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    innerWallR: number,
    outerWallR: number,
    state: TokamakState
  ): void {
    const damageRatio = 1 - state.wallIntegrity / 100;
    const boronActive = state.boronizationTimer > 0;
    const pulse = 0.5 + 0.5 * Math.sin(state.elapsed * 12);

    const drawWallRing = (radius: number, isTouched: boolean): void => {
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      if (boronActive) {
        ctx.strokeStyle = `rgba(46, 255, 181, ${0.72 + 0.25 * pulse})`;
        ctx.lineWidth = 7;
        ctx.shadowColor = '#2effb5';
        ctx.shadowBlur = 16;
      } else if (isTouched) {
        ctx.strokeStyle = `rgba(255, 78, 38, ${0.85 + 0.15 * pulse})`;
        ctx.lineWidth = 7.5;
        ctx.shadowColor = '#ff4422';
        ctx.shadowBlur = 20;
      } else {
        const rCol = Math.round(lerp(130, 225, damageRatio));
        const gCol = Math.round(lerp(150, 110, damageRatio));
        const bCol = Math.round(lerp(178, 95, damageRatio));
        ctx.strokeStyle = `rgb(${rCol}, ${gCol}, ${bCol})`;
        ctx.lineWidth = 5.5;
        ctx.shadowColor = 'rgba(56, 232, 255, 0.25)';
        ctx.shadowBlur = 6;
      }
      ctx.stroke();
      ctx.restore();
    };

    drawWallRing(innerWallR, state.wallTouching && state.touchSide === 'inner');
    drawWallRing(outerWallR, state.wallTouching && state.touchSide === 'outer');
  }

  private drawCenterSolenoidReadout(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    innerWallR: number,
    state: TokamakState
  ): void {
    if (innerWallR < 34) return;

    ctx.save();
    // Dark central solenoid disc
    ctx.beginPath();
    ctx.arc(cx, cy, innerWallR - 4, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(6, 10, 24, 0.9)';
    ctx.fill();
    ctx.strokeStyle =
      state.qFactor >= 1
        ? 'rgba(46, 255, 181, 0.7)'
        : state.wallTouching
          ? 'rgba(255, 78, 38, 0.8)'
          : 'rgba(56, 232, 255, 0.42)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const labelSize = Math.max(10, Math.min(13, innerWallR * 0.18));
    const mainSize = Math.max(15, Math.min(28, innerWallR * 0.37));
    const subSize = Math.max(10, Math.min(14, innerWallR * 0.19));

    ctx.font = `700 ${labelSize}px ChakraPetch, sans-serif`;
    ctx.fillStyle = state.qFactor >= 1 ? '#2effb5' : '#9bb4d4';
    ctx.fillText(state.qFactor >= 1 ? 'IGNITION' : 'GAIN Q', cx, cy - innerWallR * 0.36);

    ctx.font = `700 ${mainSize}px SpaceMono, monospace`;
    ctx.fillStyle = state.qFactor >= 1 ? '#ff3ec8' : state.wallTouching ? '#ff6b2b' : '#38e8ff';
    ctx.fillText(state.qFactor.toFixed(2), cx, cy + 1);

    ctx.font = `700 ${subSize}px SpaceMono, monospace`;
    ctx.fillStyle = '#eef7ff';
    ctx.fillText(`${Math.round(state.temperatureMC)}M°C`, cx, cy + innerWallR * 0.37);

    ctx.restore();
  }
}
