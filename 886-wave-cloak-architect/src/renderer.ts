import { getActiveStage, LOCK_THRESHOLD } from './simulation';
import type { SimState } from './types';

interface LoadedImages {
  bg: HTMLImageElement | null;
  core_radar: HTMLImageElement | null;
  core_acoustic: HTMLImageElement | null;
  core_seismic: HTMLImageElement | null;
}

export class WaveFieldRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private images: LoadedImages = {
    bg: null,
    core_radar: null,
    core_acoustic: null,
    core_seismic: null,
  };
  private width = 1280;
  private height = 720;
  private dpr = 1;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D canvas context unavailable');
    this.ctx = ctx;
  }

  async loadAssets(): Promise<void> {
    const entries: Array<[keyof LoadedImages, string]> = [
      ['bg', 'assets/backgrounds/lab_field.png'],
      ['core_radar', 'assets/sprites/core_radar.png'],
      ['core_acoustic', 'assets/sprites/core_acoustic.png'],
      ['core_seismic', 'assets/sprites/core_seismic.png'],
    ];

    await Promise.all(
      entries.map(
        ([key, src]) =>
          new Promise<void>((resolve) => {
            const img = new Image();
            img.onload = () => {
              this.images[key] = img;
              resolve();
            };
            img.onerror = () => resolve();
            img.src = src;
          }),
      ),
    );
  }

  resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = this.canvas.getBoundingClientRect();
    this.width = Math.max(300, Math.round(rect.width || window.innerWidth));
    this.height = Math.max(240, Math.round(rect.height || window.innerHeight));
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  render(state: SimState): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    const stage = getActiveStage(state);
    const align = state.smoothAlignment;
    const isLocked = align >= LOCK_THRESHOLD;

    // 1. Background image (cover) + deep indigo fallback
    ctx.fillStyle = '#070b1e';
    ctx.fillRect(0, 0, w, h);

    if (this.images.bg) {
      const img = this.images.bg;
      const scale = Math.max(w / img.width, h / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      ctx.globalAlpha = 0.88;
      ctx.drawImage(img, (w - dw) * 0.5, (h - dh) * 0.5, dw, dh);
      ctx.globalAlpha = 1;
    }

    // Playfield vertical center shifted slightly up from bottom controls
    const isPortrait = h > w * 1.05;
    const topSafe = isPortrait ? 116 : 86;
    const bottomSafe = isPortrait ? 200 : 148;
    const playH = Math.max(180, h - topSafe - bottomSafe);
    const cx = w * 0.5;
    const cy = topSafe + playH * 0.5;

    const minDim = Math.min(w, playH);
    const coreRadius = Math.max(30, Math.min(62, minDim * 0.145));
    const cloakInnerR = coreRadius * 1.18;
    const cloakOuterR = coreRadius * 2.15;

    // 2. Subtle radial resonance halo behind cloak
    const [ar, ag, ab] = stage.accentRgb;
    const lockR = Math.round(ar * (1 - align) + 110 * align);
    const lockG = Math.round(ag * (1 - align) + 255 * align);
    const lockB = Math.round(ab * (1 - align) + 184 * align);

    const haloGrad = ctx.createRadialGradient(cx, cy, coreRadius * 0.6, cx, cy, cloakOuterR * 1.55);
    haloGrad.addColorStop(0, `rgba(${lockR}, ${lockG}, ${lockB}, ${0.08 + align * 0.18})`);
    haloGrad.addColorStop(0.65, `rgba(${ar}, ${ag}, ${ab}, ${0.04 + align * 0.08})`);
    haloGrad.addColorStop(1, 'rgba(7, 11, 30, 0)');
    ctx.fillStyle = haloGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, cloakOuterR * 1.55, 0, Math.PI * 2);
    ctx.fill();

    // 3. Wave Emitter Array (left) & Re-emergence Sensor Array (right)
    const emitterX = Math.max(22, w * 0.055);
    const sensorX = Math.min(w - 22, w * 0.945);
    const fieldHalfH = Math.min(playH * 0.44, cloakOuterR * 1.75);

    this.drawEmitterAndSensors(
      ctx,
      emitterX,
      sensorX,
      cy,
      fieldHalfH,
      align,
      stage.accentHex,
      state.wavePhase,
    );

    // 4. Real-time Wave Streamlines & Phase Crests
    this.drawWaveStreamlines(
      ctx,
      emitterX,
      sensorX,
      cx,
      cy,
      fieldHalfH,
      coreRadius,
      cloakOuterR,
      state,
      [ar, ag, ab],
      [lockR, lockG, lockB],
    );

    // 5. Geometric Hexagonal Metamaterial Cloak Rings
    this.drawHexCloakRings(
      ctx,
      cx,
      cy,
      cloakInnerR,
      cloakOuterR,
      state,
      [ar, ag, ab],
      [lockR, lockG, lockB],
      isLocked,
    );

    // 6. Scatter Ripples on Mistuned Core Impacts
    this.drawScatterRipples(ctx, cx, cy, coreRadius, state);

    // 7. Protected Central Building / Core Sprite
    this.drawCoreSprite(ctx, cx, cy, coreRadius, state, isLocked);

    // 8. In-World Wavelength Bracket & Lock Arc around Cloak
    this.drawLockArc(ctx, cx, cy, cloakOuterR + 10, state.lockProgress, isLocked, stage.accentHex);
  }

  private drawEmitterAndSensors(
    ctx: CanvasRenderingContext2D,
    emitterX: number,
    sensorX: number,
    cy: number,
    halfH: number,
    align: number,
    accentHex: string,
    phase: number,
  ): void {
    // Left Emitter rail
    ctx.save();
    ctx.strokeStyle = 'rgba(130, 175, 255, 0.25)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(emitterX, cy - halfH);
    ctx.lineTo(emitterX, cy + halfH);
    ctx.stroke();

    // Right Sensor rail
    ctx.strokeStyle =
      align >= LOCK_THRESHOLD
        ? 'rgba(110, 255, 184, 0.48)'
        : 'rgba(255, 130, 140, 0.28)';
    ctx.beginPath();
    ctx.moveTo(sensorX, cy - halfH);
    ctx.lineTo(sensorX, cy + halfH);
    ctx.stroke();

    const nodeCount = 9;
    for (let i = 0; i < nodeCount; i++) {
      const t = i / (nodeCount - 1);
      const ny = cy - halfH + t * halfH * 2;
      const distCenter = Math.abs(t - 0.5) * 2; // 0 at center, 1 at edges

      // Emitter nodes pulse smoothly
      const pulse = 0.55 + 0.45 * Math.sin(phase * 1.4 - i * 0.4);
      ctx.fillStyle = accentHex;
      ctx.globalAlpha = 0.45 + pulse * 0.45;
      ctx.beginPath();
      ctx.arc(emitterX, ny, 3.2, 0, Math.PI * 2);
      ctx.fill();

      // Sensor nodes: center nodes go red/dim when mistuned (shadow zone), emerald when re-emerged!
      const inShadow = distCenter < 0.45 && align < LOCK_THRESHOLD;
      if (inShadow) {
        ctx.fillStyle = '#ff5a79';
        ctx.globalAlpha = 0.35 + 0.35 * Math.abs(Math.sin(phase * 4.2 + i));
      } else if (align >= LOCK_THRESHOLD) {
        ctx.fillStyle = '#6effb8';
        ctx.globalAlpha = 0.85;
      } else {
        ctx.fillStyle = accentHex;
        ctx.globalAlpha = 0.55;
      }
      ctx.beginPath();
      ctx.arc(sensorX, ny, 3.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle labels on wider viewports
    if (this.width >= 560) {
      ctx.globalAlpha = 0.62;
      ctx.fillStyle = '#a8c2f0';
      ctx.font = '600 10px "Space Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('EMITTER', emitterX - 4, cy - halfH - 10);
      ctx.textAlign = 'right';
      ctx.fillText('SENSOR', sensorX + 4, cy - halfH - 10);
    }
    ctx.restore();
  }

  private drawWaveStreamlines(
    ctx: CanvasRenderingContext2D,
    emitterX: number,
    sensorX: number,
    cx: number,
    cy: number,
    halfH: number,
    coreRadius: number,
    cloakOuterR: number,
    state: SimState,
    accentRgb: [number, number, number],
    lockRgb: [number, number, number],
  ): void {
    const align = state.smoothAlignment;
    const lineCount = this.height < 460 ? 13 : 17;
    const spanX = sensorX - emitterX;
    const segments = 116;

    // Visual spatial frequency inversely proportional to currentWavelength
    const stage = getActiveStage(state);
    const normWl = state.currentWavelength / stage.baseWavelength; // ~0.65..1.4
    const spatialK = (Math.PI * 2) / Math.max(36, 76 * normWl);
    const waveAmp = Math.max(4, Math.min(8.5, halfH * 0.042));

    // Effective obstacle bending radius smoothly guides waves around core when aligned
    const bendR = coreRadius * 1.28;
    const [ar, ag, ab] = accentRgb;
    const [lr, lg, lb] = lockRgb;

    ctx.save();
    ctx.lineCap = 'round';

    for (let i = 0; i < lineCount; i++) {
      const frac = i / (lineCount - 1) - 0.5; // -0.5..+0.5
      const baseY = cy + frac * halfH * 1.92;
      const yRel = baseY - cy;
      const hitsCorePath = Math.abs(yRel) < coreRadius * 1.05;

      // Color shifts smoothly toward glowing emerald-cyan when aligned, or warns coral on impact lines
      let r = Math.round(ar * 0.55 + lr * 0.45);
      let g = Math.round(ag * 0.55 + lg * 0.45);
      let b = Math.round(ab * 0.55 + lb * 0.45);
      if (hitsCorePath && align < 0.72) {
        const warn = (0.72 - align) / 0.72;
        r = Math.round(r * (1 - warn) + 255 * warn);
        g = Math.round(g * (1 - warn) + 92 * warn);
        b = Math.round(b * (1 - warn) + 120 * warn);
      }

      const alpha = hitsCorePath ? 0.55 + align * 0.35 : 0.36 + align * 0.34;
      ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
      ctx.lineWidth = hitsCorePath ? 1.8 + align * 0.7 : 1.35 + align * 0.45;

      ctx.beginPath();
      let started = false;

      for (let s = 0; s <= segments; s++) {
        const u = s / segments;
        const x = emitterX + u * spanX;
        const dx = x - cx;
        const distSq = dx * dx + yRel * yRel;
        const dist = Math.sqrt(distSq);

        // Potential flow around cylinder for smooth metamaterial cloak bending
        // Push streamlines outside coreRadius cleanly as align -> 1
        let deflectY = 0;
        if (dist > 1) {
          const safeY = Math.abs(yRel) < 4 ? (i % 2 === 0 ? 4 : -4) : yRel;
          const potFlow = (bendR * bendR * safeY) / Math.max(distSq, bendR * bendR * 0.55);
          // Localized cloak envelope so streamlines re-emerge completely flat downstream!
          const cloakInfluence = Math.exp(-distSq / (cloakOuterR * cloakOuterR * 1.45));
          deflectY = potFlow * cloakInfluence * (0.18 + 0.96 * align);
        }

        // Travelling wave oscillation along the streamline
        let osc = Math.sin(dx * spatialK - state.wavePhase) * waveAmp;

        // When mistuned, waves passing behind the core get disturbed/scattered
        if (hitsCorePath && align < 0.85 && dx > -coreRadius * 0.4) {
          const scatter = (0.85 - align) / 0.85;
          const wakeMask = Math.min(1, Math.max(0, (dx + coreRadius * 0.4) / (coreRadius * 2.5)));
          const jitter =
            Math.sin(dx * 0.14 + state.wavePhase * 2.7 + i * 1.9) *
            11 *
            scatter *
            wakeMask;
          osc = osc * (1 - scatter * 0.55 * wakeMask) + jitter;
        }

        const py = baseY + deflectY + osc;

        // If mistuned and inside the solid core, break the line visually to show blockage
        const dCore = Math.hypot(x - cx, py - cy);
        if (dCore < coreRadius * 0.94 && align < 0.78) {
          started = false;
          continue;
        }

        if (!started) {
          ctx.moveTo(x, py);
          started = true;
        } else {
          ctx.lineTo(x, py);
        }
      }
      ctx.stroke();
    }

    // Subtle vertical wavefront crest markers on left side so wavelength λ is visually legible
    const crestSpacingPx = (Math.PI * 2) / spatialK;
    const offset = ((state.wavePhase / spatialK) % crestSpacingPx + crestSpacingPx) % crestSpacingPx;
    ctx.strokeStyle = `rgba(${ar}, ${ag}, ${ab}, 0.13)`;
    ctx.lineWidth = 1.5;
    for (let x = emitterX + offset; x < cx - cloakOuterR * 1.05; x += crestSpacingPx) {
      ctx.beginPath();
      ctx.moveTo(x, cy - halfH * 0.92);
      ctx.lineTo(x, cy + halfH * 0.92);
      ctx.stroke();
    }

    ctx.restore();
  }

  private drawHexCloakRings(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    innerR: number,
    outerR: number,
    state: SimState,
    accentRgb: [number, number, number],
    lockRgb: [number, number, number],
    isLocked: boolean,
  ): void {
    const stage = getActiveStage(state);
    const align = state.smoothAlignment;

    // Normalize playerSpacing into [0..1] to physically change hexagonal cell spacing & count!
    const spNorm =
      (state.playerSpacing - stage.spacingMin) /
      Math.max(0.01, stage.spacingMax - stage.spacingMin);
    const innerCount = Math.round(16 - spNorm * 8); // 8..16 hex cells on inner ring
    const outerCount = Math.round(24 - spNorm * 10); // 14..24 hex cells on outer ring

    const [ar, ag, ab] = accentRgb;
    const [lr, lg, lb] = lockRgb;
    const pulse = 0.5 + 0.5 * Math.sin(state.wavePhase * 1.8);

    ctx.save();

    // Outer & inner cloak ring boundary guides
    ctx.strokeStyle = isLocked
      ? `rgba(110, 255, 184, ${0.32 + pulse * 0.28})`
      : `rgba(${ar}, ${ag}, ${ab}, ${0.18 + align * 0.2})`;
    ctx.lineWidth = isLocked ? 2.2 : 1.4;
    ctx.setLineDash(isLocked ? [] : [6, 6]);
    ctx.beginPath();
    ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw two concentric rings of geometric hexagonal resonators
    const rings = [
      {
        r: innerR + (outerR - innerR) * 0.28,
        count: innerCount,
        hexR: Math.max(7, (outerR - innerR) * (0.2 + spNorm * 0.14)),
        rotSpeed: 0.12,
      },
      {
        r: innerR + (outerR - innerR) * 0.76,
        count: outerCount,
        hexR: Math.max(8, (outerR - innerR) * (0.22 + spNorm * 0.16)),
        rotSpeed: -0.08,
      },
    ];

    for (let ringIdx = 0; ringIdx < rings.length; ringIdx++) {
      const ring = rings[ringIdx];
      const baseAngle = state.wavePhase * ring.rotSpeed * (0.25 + align * 0.75);

      for (let i = 0; i < ring.count; i++) {
        const theta = baseAngle + (i / ring.count) * Math.PI * 2;
        const hx = cx + Math.cos(theta) * ring.r;
        const hy = cy + Math.sin(theta) * ring.r;

        // Travelling shimmer around the cloak ring when locked
        const waveShimmer = 0.5 + 0.5 * Math.sin(state.wavePhase * 2.2 - theta * 2 + ringIdx);
        const cellAlpha = isLocked
          ? 0.45 + waveShimmer * 0.45
          : 0.22 + align * 0.35;

        const rCol = isLocked ? lr : ar;
        const gCol = isLocked ? lg : ag;
        const bCol = isLocked ? lb : ab;

        this.drawHexagon(ctx, hx, hy, ring.hexR, theta + Math.PI / 6);
        ctx.fillStyle = `rgba(${rCol}, ${gCol}, ${bCol}, ${cellAlpha * 0.26})`;
        ctx.fill();
        ctx.strokeStyle = `rgba(${rCol}, ${gCol}, ${bCol}, ${cellAlpha})`;
        ctx.lineWidth = isLocked ? 1.8 : 1.25;
        ctx.stroke();

        // Inner resonator split-ring dot
        ctx.fillStyle = `rgba(${rCol}, ${gCol}, ${bCol}, ${cellAlpha * 0.9})`;
        ctx.beginPath();
        ctx.arc(hx, hy, Math.max(1.5, ring.hexR * 0.2), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  private drawHexagon(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    radius: number,
    rotation: number,
  ): void {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = rotation + (i * Math.PI) / 3;
      const px = x + Math.cos(a) * radius;
      const py = y + Math.sin(a) * radius;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  private drawScatterRipples(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    coreRadius: number,
    state: SimState,
  ): void {
    if (state.ripples.length === 0) return;
    ctx.save();
    for (const r of state.ripples) {
      const rx = cx + r.x * coreRadius;
      const ry = cy + r.y * coreRadius;
      ctx.strokeStyle = `rgba(255, 95, 125, ${Math.max(0, r.alpha)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(
        rx,
        ry,
        r.radius * coreRadius,
        r.angle - 0.85,
        r.angle + 0.85,
      );
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawCoreSprite(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    coreRadius: number,
    state: SimState,
    isLocked: boolean,
  ): void {
    const stage = getActiveStage(state);
    const sprite = this.images[stage.coreSpriteKey];

    // Subtle impact shake when mistuned
    const shake = state.hitFlash > 0.05 ? state.hitFlash * 3.5 : 0;
    const ox = shake ? Math.sin(state.wavePhase * 31) * shake : 0;
    const oy = shake ? Math.cos(state.wavePhase * 27) * shake : 0;

    ctx.save();
    // Dark recessed backing disc so the architectural sprite pops crisply
    ctx.fillStyle = 'rgba(6, 10, 26, 0.86)';
    ctx.beginPath();
    ctx.arc(cx + ox, cy + oy, coreRadius * 1.04, 0, Math.PI * 2);
    ctx.fill();

    if (sprite) {
      const size = coreRadius * 2.02;
      ctx.drawImage(sprite, cx + ox - size * 0.5, cy + oy - size * 0.5, size, size);
    } else {
      ctx.fillStyle = '#1e2c5a';
      ctx.beginPath();
      ctx.arc(cx + ox, cy + oy, coreRadius, 0, Math.PI * 2);
      ctx.fill();
    }

    // Core perimeter status ring
    if (state.hitFlash > 0.05) {
      ctx.strokeStyle = `rgba(255, 90, 121, ${state.hitFlash * 0.9})`;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(cx + ox, cy + oy, coreRadius * 1.03, 0, Math.PI * 2);
      ctx.stroke();
    } else if (isLocked) {
      ctx.strokeStyle = 'rgba(110, 255, 184, 0.85)';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(cx, cy, coreRadius * 1.04, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawLockArc(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    radius: number,
    lockProgress: number,
    isLocked: boolean,
    accentHex: string,
  ): void {
    if (lockProgress <= 0.005) return;
    ctx.save();
    ctx.strokeStyle = isLocked ? '#6effb8' : accentHex;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.shadowColor = isLocked ? '#6effb8' : accentHex;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(
      cx,
      cy,
      radius,
      -Math.PI / 2,
      -Math.PI / 2 + Math.PI * 2 * Math.min(1, lockProgress),
    );
    ctx.stroke();
    ctx.restore();
  }
}
