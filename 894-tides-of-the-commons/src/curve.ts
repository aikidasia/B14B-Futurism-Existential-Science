import {
  calculateRegrowth,
  getEffectiveCapacity,
  getMSY,
} from './simulation';
import { SimulationState } from './types';

export function drawRenewalCurve(
  canvas: HTMLCanvasElement,
  state: SimulationState,
  compact: boolean
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  const K = getEffectiveCapacity(state.treaty.sanctuaries);
  const { stockAtMsy, maxYield } = getMSY(state.treaty.sanctuaries);
  const maxY = Math.max(220, Math.ceil((maxYield * 1.25) / 50) * 50);

  const padL = compact ? 10 : 38;
  const padR = compact ? 10 : 16;
  const padT = compact ? 10 : 22;
  const padB = compact ? 16 : 26;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const toX = (n: number) => padL + (Math.max(0, Math.min(K, n)) / K) * plotW;
  const toY = (g: number) => padT + plotH - (Math.max(0, Math.min(maxY, g)) / maxY) * plotH;

  // Danger / MSY / High zones
  ctx.fillStyle = 'rgba(217, 67, 67, 0.16)';
  ctx.fillRect(padL, padT, plotW * 0.25, plotH);

  ctx.fillStyle = 'rgba(32, 163, 106, 0.15)';
  ctx.fillRect(padL + plotW * 0.35, padT, plotW * 0.3, plotH);

  // Grid lines
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(padL, padT + plotH);
  ctx.lineTo(padL + plotW, padT + plotH);
  ctx.moveTo(padL, padT);
  ctx.lineTo(padL, padT + plotH);
  ctx.stroke();

  // MSY dashed vertical line
  const msyX = toX(stockAtMsy);
  const msyY = toY(maxYield);
  ctx.save();
  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = 'rgba(244, 185, 66, 0.7)';
  ctx.beginPath();
  ctx.moveTo(msyX, padT + plotH);
  ctx.lineTo(msyX, msyY);
  ctx.stroke();
  ctx.restore();

  // Filled area under logistic renewal curve
  ctx.beginPath();
  ctx.moveTo(padL, padT + plotH);
  const steps = 48;
  for (let i = 0; i <= steps; i++) {
    const n = (i / steps) * K;
    const g = calculateRegrowth(n, state.treaty.sanctuaries);
    ctx.lineTo(toX(n), toY(g));
  }
  ctx.lineTo(padL + plotW, padT + plotH);
  ctx.closePath();

  const grad = ctx.createLinearGradient(0, padT, 0, padT + plotH);
  grad.addColorStop(0, 'rgba(23, 184, 199, 0.55)');
  grad.addColorStop(1, 'rgba(23, 184, 199, 0.05)');
  ctx.fillStyle = grad;
  ctx.fill();

  // Curve stroke
  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const n = (i / steps) * K;
    const g = calculateRegrowth(n, state.treaty.sanctuaries);
    const x = toX(n);
    const y = toY(g);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = '#4be3f0';
  ctx.lineWidth = compact ? 2.2 : 3;
  ctx.stroke();

  // Current stock marker
  const curG = calculateRegrowth(state.stock, state.treaty.sanctuaries);
  const curX = toX(state.stock);
  const curY = toY(curG);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(curX, padT + plotH);
  ctx.lineTo(curX, curY);
  ctx.stroke();

  // Glowing dot
  ctx.beginPath();
  ctx.arc(curX, curY, compact ? 5 : 7, 0, Math.PI * 2);
  ctx.fillStyle = state.stock < K * 0.25 ? '#ff6b6b' : '#5ef2ad';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#ffffff';
  ctx.stroke();

  // Labels
  ctx.font = compact ? '10px VarelaRound, sans-serif' : '11px VarelaRound, sans-serif';
  ctx.fillStyle = '#cdeaf0';
  if (!compact) {
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f4b942';
    ctx.fillText(`MSY (+${maxYield})`, msyX, Math.max(13, msyY - 7));

    ctx.fillStyle = '#a7d4df';
    ctx.fillText('0 (Collapse)', padL + 26, h - 7);
    ctx.fillText(`Half (${stockAtMsy})`, msyX, h - 7);
    ctx.fillText(`Max K (${K})`, padL + plotW - 22, h - 7);

    ctx.textAlign = 'right';
    ctx.fillText(`+${maxY}`, padL - 5, padT + 6);
    ctx.fillText('0', padL - 5, padT + plotH + 3);
  } else {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ff9d9d';
    ctx.fillText('Low', padL + 2, h - 4);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f4b942';
    ctx.fillText('MSY', msyX, h - 4);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#a7d4df';
    ctx.fillText(`K:${K}`, padL + plotW - 2, h - 4);
  }
}
