import type { DrillSite, FaultLine, Hotspot } from '../types';

export const WORLD_WIDTH = 2100;
export const WORLD_HEIGHT = 960;
export const SURFACE_Y = 240;
export const BOTTOM_Y = 920;
export const MAX_DEPTH_KM = 10.0;

export const SITE_POSITIONS = [
  { label: 'Site A', x: 240 },
  { label: 'Site B', x: 510 },
  { label: 'Site C', x: 780 },
  { label: 'Site D', x: 1050 },
  { label: 'Site E', x: 1320 },
  { label: 'Site F', x: 1590 },
  { label: 'Site G', x: 1860 }
];

export const HOTSPOTS: Hotspot[] = [
  // Accessible shallow-to-mid warm granite pocket near Site C & D for great onboarding
  { x: 790, depthKm: 4.2, radiusX: 200, radiusKm: 1.9, bonusC: 82 },
  { x: 1310, depthKm: 4.6, radiusX: 210, radiusKm: 2.0, bonusC: 88 },
  // Deep superhot 7–10 km scalding granite chambers
  { x: 500, depthKm: 8.2, radiusX: 240, radiusKm: 2.3, bonusC: 128 },
  { x: 1050, depthKm: 8.8, radiusX: 260, radiusKm: 2.4, bonusC: 142 },
  { x: 1620, depthKm: 7.9, radiusX: 230, radiusKm: 2.2, bonusC: 124 },
  { x: 1870, depthKm: 9.0, radiusX: 220, radiusKm: 2.1, bonusC: 135 },
  // Cool slate pocket near Site A shallow
  { x: 240, depthKm: 3.5, radiusX: 180, radiusKm: 1.8, bonusC: -28 }
];

export interface StratumLayer {
  name: string;
  startKm: number;
  endKm: number;
  baseColor: string;
  accentColor: string;
}

export const STRATA_LAYERS: StratumLayer[] = [
  {
    name: 'Topsoil & Glacial Till',
    startKm: 0,
    endKm: 1.5,
    baseColor: '#404c5c',
    accentColor: '#323c4a'
  },
  {
    name: 'Sedimentary Sandstone',
    startKm: 1.5,
    endKm: 4.0,
    baseColor: '#5c4b47',
    accentColor: '#4d3d3a'
  },
  {
    name: 'Basement Granite',
    startKm: 4.0,
    endKm: 7.0,
    baseColor: '#723d31',
    accentColor: '#5c2f27'
  },
  {
    name: 'Scalding Deep Granite',
    startKm: 7.0,
    endKm: 10.0,
    baseColor: '#8d3921',
    accentColor: '#b94f1e'
  }
];

export function depthKmToY(depthKm: number): number {
  const clamped = Math.max(0, Math.min(MAX_DEPTH_KM, depthKm));
  return SURFACE_Y + (clamped / MAX_DEPTH_KM) * (BOTTOM_Y - SURFACE_Y);
}

export function yToDepthKm(y: number): number {
  const ratio = (y - SURFACE_Y) / (BOTTOM_Y - SURFACE_Y);
  return Math.max(0, Math.min(MAX_DEPTH_KM, ratio * MAX_DEPTH_KM));
}

export function getTemperatureAt(x: number, depthKm: number): number {
  // Base Earth geothermal gradient: 12°C surface + ~30°C per km
  let temp = 12 + depthKm * 30.5;
  for (const h of HOTSPOTS) {
    const dx = (x - h.x) / h.radiusX;
    const dz = (depthKm - h.depthKm) / h.radiusKm;
    const distSq = dx * dx + dz * dz;
    if (distSq < 3.5) {
      temp += h.bonusC * Math.exp(-distSq * 1.45);
    }
  }
  return Math.max(8, Math.min(440, temp));
}

export function tempToColorHex(tempC: number): number {
  if (tempC < 80) return 0x457b9d; // Cool slate blue
  if (tempC < 150) return 0x8d6e63; // Warm earthen brown
  if (tempC < 220) return 0xd97236; // Copper
  if (tempC < 300) return 0xf5a642; // Rich amber
  return 0xffd166; // Scalding bright gold
}

export function tempToRgba(tempC: number, alpha: number): string {
  // Smooth color ramp: cool blue-slate -> copper -> amber -> glowing gold
  const t = Math.max(0, Math.min(1, (tempC - 30) / 360));
  let r: number;
  let g: number;
  let b: number;
  if (t < 0.35) {
    const k = t / 0.35;
    r = Math.round(58 + k * (155 - 58));
    g = Math.round(108 + k * (102 - 108));
    b = Math.round(148 + k * (82 - 148));
  } else if (t < 0.7) {
    const k = (t - 0.35) / 0.35;
    r = Math.round(155 + k * (242 - 155));
    g = Math.round(102 + k * (148 - 102));
    b = Math.round(82 + k * (46 - 82));
  } else {
    const k = (t - 0.7) / 0.3;
    r = Math.round(242 + k * (255 - 242));
    g = Math.round(148 + k * (222 - 148));
    b = Math.round(46 + k * (112 - 46));
  }
  return `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(2)})`;
}

export function createInitialSites(): DrillSite[] {
  return SITE_POSITIONS.map((pos, index) => {
    let peak = 0;
    for (let d = 2; d <= 9.5; d += 0.5) {
      peak = Math.max(peak, getTemperatureAt(pos.x, d));
    }
    return {
      index,
      label: pos.label,
      x: pos.x,
      scanned: false,
      scanning: false,
      scanProgress: 0,
      peakTempC: Math.round(peak),
      well: null
    };
  });
}

export function createInitialFaults(): FaultLine[] {
  return [
    {
      id: 'fault_west',
      siteIndex: 1, // Site B
      xTop: 485,
      xBottom: 555,
      depthStartKm: 2.2,
      depthEndKm: 9.2,
      active: false,
      tremorTimer: 0,
      discovered: false
    },
    {
      id: 'fault_center',
      siteIndex: 3, // Site D
      xTop: 1085,
      xBottom: 1015,
      depthStartKm: 3.0,
      depthEndKm: 9.6,
      active: false,
      tremorTimer: 0,
      discovered: false
    },
    {
      id: 'fault_east',
      siteIndex: 5, // Site F
      xTop: 1560,
      xBottom: 1630,
      depthStartKm: 2.5,
      depthEndKm: 9.0,
      active: false,
      tremorTimer: 0,
      discovered: false
    }
  ];
}
