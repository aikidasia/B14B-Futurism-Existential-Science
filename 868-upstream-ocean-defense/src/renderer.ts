import { LOGICAL_HEIGHT, LOGICAL_WIDTH, TOOLS } from './config';
import { COASTLINE_POINTS, FOOTHILL_POLYGON, HIGHLAND_POLYGON, RIVERS, sampleRiverPoint } from './mapData';
import { WatershedSimulation } from './simulation';
import { PlacementSlot, ToolId, Vec2 } from './types';

export interface CameraTransform {
  scale: number;
  offsetX: number;
  offsetY: number;
  viewW: number;
  viewH: number;
}

export class WatershedRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private sprites: Partial<Record<ToolId, HTMLImageElement>> = {};
  private transform: CameraTransform = { scale: 1, offsetX: 0, offsetY: 0, viewW: 1280, viewH: 720 };

  hoveredSlotId: string | null = null;
  dragTool: ToolId | null = null;
  dragPointerLogical: Vec2 | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D canvas context unavailable');
    this.ctx = ctx;
    this.preloadSprites();
    this.resize();
  }

  private preloadSprites(): void {
    (Object.keys(TOOLS) as ToolId[]).forEach((id) => {
      const img = new Image();
      img.src = TOOLS[id].spritePath;
      this.sprites[id] = img;
    });
  }

  resize(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(320, window.innerWidth);
    const h = Math.max(240, window.innerHeight);
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.canvas.style.width = `${w}px`;
    this.canvas.style.height = `${h}px`;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Reserve gentle safe vertical room for top HUD and bottom dock while filling the viewport cleanly
    const isPortrait = h > w * 1.05;
    const padTop = isPortrait ? 105 : 68;
    const padBottom = isPortrait ? 148 : 96;
    const availW = w;
    const availH = Math.max(180, h - padTop - padBottom);

    const scaleX = availW / LOGICAL_WIDTH;
    const scaleY = availH / LOGICAL_HEIGHT;
    const scale = Math.min(scaleX, scaleY);
    const offsetX = (w - LOGICAL_WIDTH * scale) * 0.5;
    const offsetY = padTop + (availH - LOGICAL_HEIGHT * scale) * 0.5;

    this.transform = { scale, offsetX, offsetY, viewW: w, viewH: h };
  }

  screenToLogical(clientX: number, clientY: number): Vec2 {
    const rect = this.canvas.getBoundingClientRect();
    const x = (clientX - rect.left - this.transform.offsetX) / this.transform.scale;
    const y = (clientY - rect.top - this.transform.offsetY) / this.transform.scale;
    return { x, y };
  }

  findSlotAt(logical: Vec2, sim: WatershedSimulation, extraRadius = 0): PlacementSlot | null {
    let best: PlacementSlot | null = null;
    let bestDist = 44 + extraRadius;
    for (const s of sim.slots) {
      const dx = s.x - logical.x;
      const dy = s.y - logical.y;
      const dist = Math.hypot(dx, dy);
      if (dist < bestDist) {
        bestDist = dist;
        best = s;
      }
    }
    return best;
  }

  render(sim: WatershedSimulation): void {
    const ctx = this.ctx;
    const { viewW, viewH, scale, offsetX, offsetY } = this.transform;

    // 1. Full-viewport deep ocean backdrop so letterboxing never looks like black bars
    const oceanGrad = ctx.createLinearGradient(0, 0, viewW, viewH);
    oceanGrad.addColorStop(0, '#0a3a5c');
    oceanGrad.addColorStop(0.55, '#072a46');
    oceanGrad.addColorStop(1, '#041c32');
    ctx.fillStyle = oceanGrad;
    ctx.fillRect(0, 0, viewW, viewH);

    ctx.save();
    ctx.translate(offsetX, offsetY);
    ctx.scale(scale, scale);

    // 2. Ocean bathymetry contours & currents
    this.drawOcean(ctx, sim);

    // 3. Coastal landmass & topographic watershed layers
    this.drawWatershedLand(ctx, sim);

    // 4. Rivers with animated current chevrons
    this.drawRivers(ctx, sim);

    // 5. Expanding ripple effects (e.g., Packaging Redesign eco-wave)
    this.drawRipples(ctx, sim);

    // 6. Placement slots & built structures
    this.drawSlots(ctx, sim);

    // 7. Macro-plastic & dispersed micro-plastic debris particles
    this.drawDebris(ctx, sim);

    // 8. Map region labels ("INLAND WATERSHED", "RIVER MOUTHS", "OPEN OCEAN GYRE")
    this.drawMapLabels(ctx, sim);

    // 9. Storm surge rain & darkening atmosphere
    if (sim.stormIntensity > 0.01) {
      this.drawStormWeather(ctx, sim);
    }

    // 10. Floating feedback numbers ("+1.6t", "GRANT BONUS +$160")
    this.drawFloatingTexts(ctx, sim);

    // 11. Drag-and-drop ghost preview
    if (this.dragTool && this.dragPointerLogical) {
      this.drawDragGhost(ctx, this.dragTool, this.dragPointerLogical);
    }

    ctx.restore();
  }

  private tracePolygon(ctx: CanvasRenderingContext2D, pts: Vec2[]): void {
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) {
      ctx.lineTo(pts[i].x, pts[i].y);
    }
    ctx.closePath();
  }

  private drawOcean(ctx: CanvasRenderingContext2D, sim: WatershedSimulation): void {
    // Bathymetry depth rings along the eastern ocean
    const t = sim.simTime;
    ctx.save();
    const gyreX = 1135;
    const gyreY = 365;

    // Subtle ocean pollution tint when ocean plastic rises
    if (sim.oceanPlasticPct > 20) {
      const alpha = Math.min(0.32, ((sim.oceanPlasticPct - 20) / 80) * 0.32);
      const pollGrad = ctx.createRadialGradient(gyreX, gyreY, 30, gyreX, gyreY, 320);
      pollGrad.addColorStop(0, `rgba(251, 113, 133, ${alpha})`);
      pollGrad.addColorStop(1, 'rgba(251, 113, 133, 0)');
      ctx.fillStyle = pollGrad;
      ctx.fillRect(740, 0, 540, LOGICAL_HEIGHT);
    }

    // Subtle swirling Pacific Gyre current rings
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
    ctx.lineWidth = 2;
    ctx.setLineDash([16, 18]);
    ctx.lineDashOffset = -t * 18;
    for (let r = 90; r <= 270; r += 60) {
      ctx.beginPath();
      ctx.ellipse(gyreX, gyreY, r * 0.85, r * 1.12, 0.12, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // Gentle wave shimmer lines
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.15)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 12; i++) {
      const wx = 860 + ((i * 97 + t * 14) % 390);
      const wy = 65 + (i * 55) % 600;
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.quadraticCurveTo(wx + 12, wy - 4, wx + 24, wy);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawWatershedLand(ctx: CanvasRenderingContext2D, sim: WatershedSimulation): void {
    // Full-bleed land polygon extending seamlessly off the western, top, and bottom viewport edges
    const bleedLand: Vec2[] = [
      { x: -600, y: -400 },
      { x: 760, y: -400 },
      ...COASTLINE_POINTS.slice(1, COASTLINE_POINTS.length - 1),
      { x: 730, y: LOGICAL_HEIGHT + 400 },
      { x: -600, y: LOGICAL_HEIGHT + 400 },
    ];
    const shoreLine = COASTLINE_POINTS.slice(1, COASTLINE_POINTS.length - 1);

    ctx.save();
    // Shallow turquoise coastal shelf glow along the shoreline only
    ctx.beginPath();
    ctx.moveTo(shoreLine[0].x, -400);
    for (const p of shoreLine) ctx.lineTo(p.x, p.y);
    ctx.lineTo(shoreLine[shoreLine.length - 1].x, LOGICAL_HEIGHT + 400);
    ctx.lineWidth = 34;
    ctx.strokeStyle = 'rgba(45, 212, 191, 0.24)';
    ctx.lineJoin = 'round';
    ctx.stroke();

    // Sandy beach shoreline rim along eastern coast only
    ctx.lineWidth = 11;
    ctx.strokeStyle = '#e7d7a9';
    ctx.stroke();

    // Base coastal plain (lush coastal green)
    this.tracePolygon(ctx, bleedLand);
    const landGrad = ctx.createLinearGradient(0, 0, 820, 0);
    landGrad.addColorStop(0, '#1f4d3f');
    landGrad.addColorStop(0.55, '#2b674f');
    landGrad.addColorStop(1, '#3b7e5c');
    ctx.fillStyle = landGrad;
    ctx.fill();

    // Clip to land for topographic contour terraces & subtle watershed grid
    ctx.clip();

    // Mid-elevation terrace
    this.tracePolygon(ctx, HIGHLAND_POLYGON);
    ctx.fillStyle = 'rgba(26, 66, 52, 0.52)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(134, 239, 172, 0.12)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Foothill elevation terrace
    this.tracePolygon(ctx, FOOTHILL_POLYGON);
    ctx.fillStyle = 'rgba(19, 52, 42, 0.56)';
    ctx.fill();
    ctx.stroke();

    // Crisp vector cartography grid lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
    ctx.lineWidth = 1;
    for (let x = 80; x < 840; x += 80) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, LOGICAL_HEIGHT);
      ctx.stroke();
    }
    for (let y = 80; y < LOGICAL_HEIGHT; y += 80) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(840, y);
      ctx.stroke();
    }

    // Subtle city district footprints around each urban hub
    for (const s of sim.slots) {
      if (s.type !== 'urban') continue;
      ctx.fillStyle = 'rgba(15, 36, 48, 0.38)';
      ctx.beginPath();
      ctx.arc(s.x, s.y, 44, 0, Math.PI * 2);
      ctx.fill();
      // Tiny stylized city blocks
      ctx.fillStyle = 'rgba(203, 213, 225, 0.25)';
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + 0.3;
        const bx = s.x + Math.cos(a) * 28 - 5;
        const by = s.y + Math.sin(a) * 24 - 4;
        ctx.fillRect(bx, by, 10, 8);
      }
    }

    ctx.restore();
  }

  private drawRivers(ctx: CanvasRenderingContext2D, sim: WatershedSimulation): void {
    const t = sim.simTime;
    const flowMult = sim.stormActive ? 2.4 : 1.0;

    for (const river of RIVERS) {
      const pts = river.points;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Riverbank shadow
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.strokeStyle = 'rgba(9, 34, 46, 0.65)';
      ctx.lineWidth = river.width + 8;
      ctx.stroke();

      // Main river water channel
      const waterColor = sim.stormActive ? '#0ea5e9' : '#1fa3c9';
      ctx.strokeStyle = waterColor;
      ctx.lineWidth = river.width;
      ctx.stroke();

      // Bright center flow highlight
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.35)';
      ctx.lineWidth = river.width * 0.42;
      ctx.stroke();

      // Animated current dashes flowing West -> East
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.55)';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([12, 20]);
      ctx.lineDashOffset = -t * 48 * flowMult;
      ctx.stroke();
      ctx.setLineDash([]);

      // River name label neatly placed mid-river
      const mid = sampleRiverPoint(river, 0.52);
      ctx.font = '700 12px "ChakraPetch", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(6, 25, 38, 0.72)';
      const labelW = ctx.measureText(river.name).width + 12;
      ctx.beginPath();
      ctx.roundRect(mid.x - labelW / 2, mid.y - river.width * 0.5 - 22, labelW, 18, 6);
      ctx.fill();
      ctx.fillStyle = '#d8f3ff';
      ctx.fillText(river.name, mid.x, mid.y - river.width * 0.5 - 9);

      ctx.restore();
    }
  }

  private drawRipples(ctx: CanvasRenderingContext2D, sim: WatershedSimulation): void {
    for (const rp of sim.ripples) {
      const alpha = Math.max(0, 1 - rp.life / rp.maxLife);
      ctx.save();
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.radius, 0, Math.PI * 2);
      ctx.strokeStyle = rp.color;
      ctx.globalAlpha = alpha * 0.75;
      ctx.lineWidth = 3.5;
      ctx.stroke();
      ctx.restore();
    }
  }

  private drawSlots(ctx: CanvasRenderingContext2D, sim: WatershedSimulation): void {
    const activeTool = this.dragTool ?? sim.selectedTool;
    const pulse = 0.5 + 0.5 * Math.sin(sim.simTime * 5.2);

    for (const slot of sim.slots) {
      const isHovered = this.hoveredSlotId === slot.id;
      const matchesTool = activeTool ? TOOLS[activeTool].slotType === slot.type : false;
      const canAct = activeTool ? sim.canPlaceAtSlot(slot, activeTool) : null;
      const isTutorialTarget =
        (sim.tutorialStep === 1 && slot.type === 'river_mouth' && !slot.builtTool) ||
        (sim.tutorialStep === 2 && slot.type === 'urban' && !slot.builtTool);

      // Compute draw position (ocean boom gently patrols around its zone)
      let drawX = slot.x;
      let drawY = slot.y;
      if (slot.builtTool === 'ocean_boom') {
        drawX += Math.sin(slot.patrolPhase) * 32;
        drawY += Math.cos(slot.patrolPhase * 0.7) * 38;
      }

      ctx.save();

      // Zone highlight ring when matching tool selected or tutorial guides here
      if (matchesTool || isTutorialTarget || isHovered) {
        const ringColor = isTutorialTarget
          ? '#fbbf24'
          : canAct?.ok
            ? TOOLS[activeTool!].accentColor
            : '#94a3b8';
        ctx.beginPath();
        ctx.arc(slot.x, slot.y, 28 + (isTutorialTarget || isHovered ? pulse * 6 : 0), 0, Math.PI * 2);
        ctx.fillStyle = isHovered && canAct?.ok ? 'rgba(45, 212, 191, 0.26)' : 'rgba(15, 42, 66, 0.35)';
        ctx.fill();
        ctx.lineWidth = isHovered || isTutorialTarget ? 3.5 : 2;
        ctx.strokeStyle = ringColor;
        ctx.setLineDash([7, 5]);
        ctx.lineDashOffset = -sim.simTime * 22;
        ctx.stroke();
        ctx.setLineDash([]);
      }

      if (!slot.builtTool) {
        // Empty slot node marker
        const zoneColors: Record<PlacementSlot['type'], string> = {
          river_mouth: '#2dd4bf',
          urban: '#4ade80',
          innovation: '#38bdf8',
          ocean: '#fb7185',
        };
        const zc = zoneColors[slot.type];
        ctx.beginPath();
        ctx.arc(slot.x, slot.y, 17, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(8, 28, 44, 0.78)';
        ctx.fill();
        ctx.lineWidth = 2.2;
        ctx.strokeStyle = zc;
        ctx.stroke();

        // Plus icon inside empty node
        ctx.strokeStyle = zc;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(slot.x - 6, slot.y);
        ctx.lineTo(slot.x + 6, slot.y);
        ctx.moveTo(slot.x, slot.y - 6);
        ctx.lineTo(slot.x, slot.y + 6);
        ctx.stroke();

        // Concise slot label underneath
        ctx.font = '700 11px "VarelaRound", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(6, 22, 36, 0.78)';
        const tw = ctx.measureText(slot.label).width + 10;
        ctx.beginPath();
        ctx.roundRect(slot.x - tw / 2, slot.y + 20, tw, 16, 5);
        ctx.fill();
        ctx.fillStyle = '#e0f2fe';
        ctx.fillText(slot.label, slot.x, slot.y + 32);
      } else {
        // Built structure rendering
        const cfg = TOOLS[slot.builtTool];
        const img = this.sprites[slot.builtTool];

        // Service radius glow for Municipal & Ocean Boom
        if (slot.builtTool === 'municipal') {
          ctx.beginPath();
          ctx.arc(drawX, drawY, 44 + pulse * 4, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(74, 222, 128, 0.38)';
          ctx.lineWidth = 2;
          ctx.stroke();
        } else if (slot.builtTool === 'ocean_boom') {
          const rad = slot.level >= 2 ? 46 : 36;
          ctx.beginPath();
          ctx.arc(drawX, drawY, rad, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(251, 113, 133, 0.12)';
          ctx.fill();
          ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
          ctx.lineWidth = 1.8;
          ctx.stroke();
        }

        // Animated waterwheel & conveyor glow for Solar Interceptor
        if (slot.builtTool === 'interceptor') {
          ctx.save();
          ctx.translate(drawX, drawY);
          ctx.rotate(slot.angle ?? 0);
          // Spinning collector wheels on top/bottom flanks
          for (const wy of [-22, 22]) {
            ctx.save();
            ctx.translate(-4, wy);
            ctx.rotate(slot.wheelAngle);
            ctx.strokeStyle = '#fbbf24';
            ctx.lineWidth = 2.5;
            for (let k = 0; k < 4; k++) {
              const a = (k * Math.PI) / 2;
              ctx.beginPath();
              ctx.moveTo(Math.cos(a) * -6, Math.sin(a) * -6);
              ctx.lineTo(Math.cos(a) * 6, Math.sin(a) * 6);
              ctx.stroke();
            }
            ctx.restore();
          }
          ctx.restore();
        }

        // Draw raster sprite
        ctx.save();
        ctx.translate(drawX, drawY);
        const popScale = 1 + slot.pulseTimer * 0.22;
        ctx.scale(popScale, popScale);
        if (slot.builtTool === 'interceptor') {
          ctx.rotate((slot.angle ?? 0) + Math.PI);
          if (img && img.complete && img.naturalWidth > 0) {
            ctx.drawImage(img, -36, -18, 72, 36);
          }
        } else if (slot.builtTool === 'ocean_boom') {
          ctx.rotate(Math.sin(slot.patrolPhase) * 0.25);
          if (img && img.complete && img.naturalWidth > 0) {
            ctx.drawImage(img, -28, -28, 56, 56);
          }
        } else {
          if (img && img.complete && img.naturalWidth > 0) {
            ctx.drawImage(img, -26, -26, 52, 52);
          }
        }
        ctx.restore();

        // Level badge (Lv1 / Lv2)
        ctx.fillStyle = slot.level >= 2 ? '#fbbf24' : cfg.accentColor;
        ctx.beginPath();
        ctx.roundRect(drawX + 14, drawY - 26, 26, 15, 5);
        ctx.fill();
        ctx.font = '700 10px "SpaceMono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#041c2c';
        ctx.fillText(`L${slot.level}`, drawX + 27, drawY - 15);
      }

      // Hover price tag for valid build / upgrade
      if (isHovered && canAct && canAct.ok) {
        const tag = canAct.isUpgrade ? `Upgrade $${canAct.cost}` : `Build $${canAct.cost}`;
        ctx.font = '700 12px "SpaceMono", monospace';
        ctx.textAlign = 'center';
        const tw = ctx.measureText(tag).width + 14;
        ctx.fillStyle = 'rgba(6, 28, 42, 0.94)';
        ctx.strokeStyle = '#2dd4bf';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(slot.x - tw / 2, slot.y - 46, tw, 22, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#4ade80';
        ctx.fillText(tag, slot.x, slot.y - 31);
      }

      ctx.restore();
    }
  }

  private drawDebris(ctx: CanvasRenderingContext2D, sim: WatershedSimulation): void {
    for (const p of sim.debris) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;

      if (p.kind === 'macro') {
        ctx.strokeStyle = 'rgba(6, 20, 34, 0.75)';
        ctx.lineWidth = 1.2;
        if (p.shape === 'bottle') {
          ctx.beginPath();
          ctx.roundRect(-p.size * 0.7, -p.size * 0.35, p.size * 1.4, p.size * 0.7, 2);
          ctx.fill();
          ctx.stroke();
        } else if (p.shape === 'bag') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.55, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else {
          ctx.fillRect(-p.size * 0.5, -p.size * 0.45, p.size, p.size * 0.9);
          ctx.strokeRect(-p.size * 0.5, -p.size * 0.45, p.size, p.size * 0.9);
        }
      } else {
        // Dispersed micro-plastic confetti speck in open ocean
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  private drawMapLabels(ctx: CanvasRenderingContext2D, sim: WatershedSimulation): void {
    ctx.save();
    ctx.font = '700 13px "ChakraPetch", sans-serif';
    ctx.letterSpacing = '1px';

    const drawZoneTitle = (x: number, y: number, text: string, sub: string, color: string) => {
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(6, 24, 38, 0.68)';
      const w = Math.max(ctx.measureText(text).width, ctx.measureText(sub).width) + 20;
      ctx.beginPath();
      ctx.roundRect(x - w / 2, y - 14, w, 34, 8);
      ctx.fill();
      ctx.fillStyle = color;
      ctx.fillText(text, x, y);
      ctx.font = '400 11px "VarelaRound", sans-serif';
      ctx.fillStyle = '#cbd5e1';
      ctx.fillText(sub, x, y + 14);
      ctx.font = '700 13px "ChakraPetch", sans-serif';
    };

    drawZoneTitle(240, 52, 'INLAND WATERSHED', 'Municipal Waste & Redesign', '#4ade80');
    drawZoneTitle(790, 52, 'RIVER MOUTHS', 'High-ROI Macro Interception', '#2dd4bf');
    drawZoneTitle(
      1080,
      52,
      'OPEN OCEAN GYRE',
      sim.oceanPlasticPct >= 50 ? 'High Micro-Plastic Dispersion!' : 'Scattered Micro-Plastics',
      '#fb7185'
    );
    ctx.restore();
  }

  private drawStormWeather(ctx: CanvasRenderingContext2D, sim: WatershedSimulation): void {
    const a = sim.stormIntensity;
    ctx.save();
    // Storm cloud gloom overlay
    ctx.fillStyle = `rgba(10, 24, 44, ${0.28 * a})`;
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    // Slanted rain streaks
    ctx.strokeStyle = `rgba(186, 230, 253, ${0.42 * a})`;
    ctx.lineWidth = 1.6;
    const t = sim.simTime * 520;
    for (let i = 0; i < 48; i++) {
      const rx = ((i * 73 + t * 0.45) % (LOGICAL_WIDTH + 100)) - 50;
      const ry = ((i * 97 + t) % (LOGICAL_HEIGHT + 100)) - 50;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 14, ry + 26);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawFloatingTexts(ctx: CanvasRenderingContext2D, sim: WatershedSimulation): void {
    ctx.save();
    ctx.font = '700 14px "SpaceMono", monospace';
    ctx.textAlign = 'center';
    for (const ft of sim.floatingTexts) {
      const alpha = Math.max(0, 1 - ft.life / ft.maxLife);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = 'rgba(4, 18, 30, 0.85)';
      ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
    }
    ctx.restore();
  }

  private drawDragGhost(ctx: CanvasRenderingContext2D, tool: ToolId, pos: Vec2): void {
    const img = this.sprites[tool];
    ctx.save();
    ctx.globalAlpha = 0.82;
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, 30, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(10, 34, 54, 0.6)';
    ctx.fill();
    ctx.strokeStyle = TOOLS[tool].accentColor;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    if (img && img.complete && img.naturalWidth > 0) {
      if (tool === 'interceptor') {
        ctx.drawImage(img, pos.x - 32, pos.y - 16, 64, 32);
      } else {
        ctx.drawImage(img, pos.x - 24, pos.y - 24, 48, 48);
      }
    }
    ctx.restore();
  }
}
