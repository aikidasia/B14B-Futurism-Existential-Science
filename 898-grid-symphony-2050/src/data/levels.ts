import { GridCell, LevelConfig, RegionId, TerrainType } from '../types';

const COLS = 14;
const ROWS = 9;

function createEmptyGrid(
  regionMap: RegionId[][],
  terrainMap: TerrainType[][]
): GridCell[][] {
  const grid: GridCell[][] = [];
  for (let r = 0; r < ROWS; r++) {
    const row: GridCell[] = [];
    for (let c = 0; c < COLS; c++) {
      row.push({
        col: c,
        row: r,
        region: regionMap[r][c],
        terrain: terrainMap[r][c],
        node: 'none',
        wire: 'none',
        locked: false,
        currentOutputMW: 0,
        currentDemandMW: 0,
        suppliedMW: 0,
        fossilBackupMW: 0,
        batteryChargeMWh: 0,
        batteryCapacityMWh: 0,
        batteryFlowMW: 0,
        powered: false,
        componentId: -1,
      });
    }
    grid.push(row);
  }
  return grid;
}

// Shared continental landmass shape (14 cols x 9 rows)
// Regions:
//   coast (west cols 1..4), north (top cols 5..12, rows 1..2),
//   heartland (middle cols 5..12, rows 3..5), south (bottom cols 2..12, rows 6..7)
// Obstacles:
//   Great River runs vertically near col 4-5, Mountain Range runs horizontally near row 2-3
function buildContinentBase(options: {
  includeRiver: boolean;
  includeMountains: boolean;
  activeRegions: RegionId[];
}): GridCell[][] {
  const regionMap: RegionId[][] = [];
  const terrainMap: TerrainType[][] = [];

  for (let r = 0; r < ROWS; r++) {
    const rRow: RegionId[] = [];
    const tRow: TerrainType[] = [];
    for (let c = 0; c < COLS; c++) {
      // Ocean border around the continent
      const isEdgeOcean =
        r === 0 ||
        r === ROWS - 1 ||
        c === 0 ||
        c === COLS - 1 ||
        (r === 1 && (c <= 3 || c === 12)) ||
        (r === 7 && (c === 1 || c >= 12)) ||
        (r === 2 && c === 1);

      if (isEdgeOcean) {
        rRow.push('ocean');
        tRow.push('ocean');
        continue;
      }

      let region: RegionId = 'heartland';
      if (c <= 4 && r >= 2 && r <= 5) {
        region = 'coast';
      } else if (r <= 2 && c >= 4) {
        region = 'north';
      } else if (r >= 6) {
        region = 'south';
      } else {
        region = 'heartland';
      }

      // If a region is inactive in an early stage, keep it ocean so the map expands as stages progress!
      if (!options.activeRegions.includes(region)) {
        rRow.push('ocean');
        tRow.push('ocean');
        continue;
      }

      let terrain: TerrainType = 'land';
      // Great River separating Windy Coast (c<=4) from Heartland/South (c>=6)
      if (options.includeRiver && c === 5 && r >= 2 && r <= 7) {
        terrain = 'river';
      }
      // Mountain Range separating Northern Peaks (r<=2) from Heartland (r>=4)
      if (options.includeMountains && r === 3 && c >= 6 && c <= 11) {
        terrain = c === 8 || c === 10 ? 'pass' : 'mountain';
      }

      rRow.push(region);
      tRow.push(terrain);
    }
    regionMap.push(rRow);
    terrainMap.push(tRow);
  }

  return createEmptyGrid(regionMap, terrainMap);
}

function placeCity(
  grid: GridCell[][],
  col: number,
  row: number,
  name: string,
  demandMW: number
): void {
  const cell = grid[row][col];
  cell.terrain = 'land';
  cell.node = 'city';
  cell.locked = true;
  cell.cityName = name;
  cell.baseDemandMW = demandMW;
}

function placeStarterNode(
  grid: GridCell[][],
  col: number,
  row: number,
  node: 'solar' | 'wind' | 'nuclear' | 'battery'
): void {
  const cell = grid[row][col];
  cell.terrain = 'land';
  cell.node = node;
  cell.locked = true;
  if (node === 'battery') {
    cell.batteryCapacityMWh = 240;
    cell.batteryChargeMWh = 120;
  }
}

export const LEVELS: LevelConfig[] = [
  // STAGE 1: Interactive Tutorial — Sunbelt South & Heartland (Spring)
  {
    id: 1,
    title: 'Stage 1: Spring Awakening',
    subtitle: 'Wire Solar & Battery backup to power Solara City cleanly',
    budgetM: 70,
    cols: COLS,
    rows: ROWS,
    unlockedTools: ['ac', 'solar', 'battery', 'demolish'],
    unlockedOpsTools: { forecast: false, reserve: false, hvdcBalance: false },
    targets: {
      minLightsOnPct: 98,
      maxCarbonG: 45,
      maxBillUsd: 115,
    },
    tutorialEnabled: true,
    introConceptIds: ['grid_basics', 'solar_renewables', 'battery_storage'],
    schedule: [
      {
        season: 'spring',
        weather: 'sunny',
        label: 'Sunny Spring Morning',
        solarMult: 1.15,
        windMult: 0.85,
        demandMult: 0.9,
        durationHours: 14,
      },
      {
        season: 'spring',
        weather: 'cloudy',
        label: 'Passing Spring Clouds',
        solarMult: 0.35,
        windMult: 0.95,
        demandMult: 1.0,
        durationHours: 10,
      },
      {
        season: 'spring',
        weather: 'sunny',
        label: 'Clear Spring Afternoon',
        solarMult: 1.1,
        windMult: 0.9,
        demandMult: 0.95,
        durationHours: 12,
      },
    ],
    buildGrid: () => {
      const g = buildContinentBase({
        includeRiver: false,
        includeMountains: false,
        activeRegions: ['south', 'heartland'],
      });
      // Starter Solar Farm on left, Solara City on right (row 6, both in Sunbelt South!)
      placeStarterNode(g, 3, 6, 'solar');
      placeCity(g, 7, 6, 'Solara City', 42);
      // Secondary town in Heartland already pre-powered to demonstrate a live circuit
      placeCity(g, 10, 4, 'Meadow Hub', 30);
      placeStarterNode(g, 10, 6, 'solar');
      g[5][10].wire = 'ac';
      return g;
    },
  },

  // STAGE 2: Summer Peaks, Windy Coast & Great River (HVDC + Forecast!)
  {
    id: 2,
    title: 'Stage 2: Crossing the Great River',
    subtitle: 'Link Windy Coast & Sunbelt South with HVDC over the river',
    budgetM: 125,
    cols: COLS,
    rows: ROWS,
    unlockedTools: ['ac', 'hvdc', 'solar', 'wind', 'battery', 'demolish'],
    unlockedOpsTools: { forecast: true, reserve: false, hvdcBalance: false },
    targets: {
      minLightsOnPct: 98,
      maxCarbonG: 35,
      maxBillUsd: 110,
    },
    introConceptIds: ['wind_hvdc'],
    schedule: [
      {
        season: 'summer',
        weather: 'sunny',
        label: 'Summer Heatwave (High AC)',
        solarMult: 1.3,
        windMult: 0.65,
        demandMult: 1.2,
        durationHours: 14,
      },
      {
        season: 'summer',
        weather: 'windy',
        label: 'Evening Coastal Gale',
        solarMult: 0.25,
        windMult: 1.45,
        demandMult: 1.05,
        durationHours: 12,
      },
      {
        season: 'summer',
        weather: 'breezy',
        label: 'Warm Breezy Day',
        solarMult: 1.1,
        windMult: 1.05,
        demandMult: 1.0,
        durationHours: 14,
      },
    ],
    buildGrid: () => {
      const g = buildContinentBase({
        includeRiver: true,
        includeMountains: false,
        activeRegions: ['coast', 'south', 'heartland'],
      });
      placeCity(g, 3, 4, 'Gale Port', 45);
      placeCity(g, 9, 4, 'Metro Core', 65);
      placeCity(g, 8, 6, 'Solara City', 45);
      placeStarterNode(g, 2, 3, 'wind');
      placeStarterNode(g, 6, 7, 'solar');
      return g;
    },
  },

  // STAGE 3: Autumn Storms, Mountain Ranges & Clean Firm Baseload
  {
    id: 3,
    title: 'Stage 3: Autumn Calm & Baseload',
    subtitle: 'Anchor the grid with Nuclear/Geothermal when sun & wind lull',
    budgetM: 185,
    cols: COLS,
    rows: ROWS,
    unlockedTools: ['ac', 'hvdc', 'solar', 'wind', 'nuclear', 'battery', 'demolish'],
    unlockedOpsTools: { forecast: true, reserve: true, hvdcBalance: false },
    targets: {
      minLightsOnPct: 99,
      maxCarbonG: 28,
      maxBillUsd: 108,
    },
    introConceptIds: ['clean_baseload'],
    schedule: [
      {
        season: 'autumn',
        weather: 'windy',
        label: 'Crisp Autumn Gusts',
        solarMult: 0.8,
        windMult: 1.4,
        demandMult: 1.0,
        durationHours: 14,
      },
      {
        season: 'autumn',
        weather: 'cloudy',
        label: 'Dark Doldrums (Low Sun & Wind)',
        solarMult: 0.2,
        windMult: 0.25,
        demandMult: 1.15,
        durationHours: 14,
      },
      {
        season: 'autumn',
        weather: 'breezy',
        label: 'Clear Autumn Recovery',
        solarMult: 0.85,
        windMult: 1.1,
        demandMult: 1.0,
        durationHours: 12,
      },
    ],
    buildGrid: () => {
      const g = buildContinentBase({
        includeRiver: true,
        includeMountains: true,
        activeRegions: ['coast', 'south', 'heartland', 'north'],
      });
      placeCity(g, 3, 4, 'Gale Port', 45);
      placeCity(g, 8, 5, 'Metro Core', 70);
      placeCity(g, 9, 1, 'Frost Peak', 50);
      placeStarterNode(g, 2, 4, 'wind');
      placeStarterNode(g, 7, 7, 'solar');
      return g;
    },
  },

  // STAGE 4: 2050 Full-Year Four-Season Symphony!
  {
    id: 4,
    title: 'Stage 4: Grid Symphony 2050',
    subtitle: 'Harmonize all 4 regions across Spring, Summer, Autumn & Winter',
    budgetM: 255,
    cols: COLS,
    rows: ROWS,
    unlockedTools: ['ac', 'hvdc', 'solar', 'wind', 'nuclear', 'battery', 'demolish'],
    unlockedOpsTools: { forecast: true, reserve: true, hvdcBalance: true },
    targets: {
      minLightsOnPct: 99,
      maxCarbonG: 22,
      maxBillUsd: 105,
    },
    introConceptIds: ['seasonal_symphony'],
    schedule: [
      {
        season: 'spring',
        weather: 'breezy',
        label: 'Spring Bloom',
        solarMult: 1.05,
        windMult: 1.05,
        demandMult: 0.95,
        durationHours: 14,
      },
      {
        season: 'summer',
        weather: 'sunny',
        label: 'Summer Peak Heat',
        solarMult: 1.35,
        windMult: 0.6,
        demandMult: 1.25,
        durationHours: 14,
      },
      {
        season: 'autumn',
        weather: 'windy',
        label: 'Autumn Gales',
        solarMult: 0.7,
        windMult: 1.45,
        demandMult: 1.05,
        durationHours: 14,
      },
      {
        season: 'winter',
        weather: 'calm_cold',
        label: 'Winter Deep Freeze',
        solarMult: 0.2,
        windMult: 0.45,
        demandMult: 1.35,
        durationHours: 16,
      },
    ],
    buildGrid: () => {
      const g = buildContinentBase({
        includeRiver: true,
        includeMountains: true,
        activeRegions: ['coast', 'south', 'heartland', 'north'],
      });
      placeCity(g, 3, 4, 'Gale Port', 45);
      placeCity(g, 8, 4, 'Metro Core', 75);
      placeCity(g, 7, 7, 'Solara City', 50);
      placeCity(g, 10, 1, 'Frost Peak', 60);
      placeStarterNode(g, 2, 3, 'wind');
      placeStarterNode(g, 4, 7, 'solar');
      return g;
    },
  },
];
