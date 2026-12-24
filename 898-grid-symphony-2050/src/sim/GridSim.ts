import { TOOL_SPECS } from '../data/education';
import {
  FlowEdge,
  GridCell,
  LevelConfig,
  RegionId,
  SeasonId,
  SimMetrics,
  ToolId,
  WeatherId,
  WeatherSlot,
} from '../types';

const REGION_SOLAR_BONUS: Record<RegionId, number> = {
  ocean: 0,
  south: 1.3,
  heartland: 1.0,
  coast: 0.85,
  north: 0.65,
};

const REGION_WIND_BONUS: Record<RegionId, number> = {
  ocean: 0,
  coast: 1.35,
  north: 1.2,
  heartland: 0.9,
  south: 0.75,
};

const DIRS: Array<[number, number]> = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];

export interface SimEventCallbacks {
  onSeasonChange?: (season: SeasonId, slot: WeatherSlot) => void;
  onAlert?: (reason: string) => void;
  onStageComplete?: (passed: boolean, score: number, stars: number) => void;
}

export class GridSim {
  public level: LevelConfig;
  public grid: GridCell[][];
  public budgetM: number;
  public spentM = 0;

  // Real-world orchestration toggles
  public storageReservePct = 20; // 0, 20, or 40
  public hvdcPriorityBalance = true;

  // Time progression (in simulated hours)
  public simRunning = false;
  public simSpeed = 1; // 1x or 2x
  public elapsedHours = 0;
  public totalHours = 0;
  public currentSlotIndex = 0;
  public currentSeason: SeasonId = 'spring';
  public currentWeather: WeatherId = 'sunny';
  public hourAccumulator = 0;

  // Mission accumulators for accurate end-of-stage scoring
  private sampleCount = 0;
  private sumLightsOnPct = 0;
  private sumCarbonG = 0;
  private sumBillUsd = 0;
  private alertCooldown = 0;

  public metrics: SimMetrics;
  public flowEdges: FlowEdge[] = [];
  public stageFinished = false;
  public stagePassed = false;
  public lastScore = 0;
  public lastStars = 0;

  private callbacks: SimEventCallbacks;

  constructor(level: LevelConfig, callbacks: SimEventCallbacks = {}) {
    this.level = level;
    this.callbacks = callbacks;
    this.grid = level.buildGrid();
    this.budgetM = level.budgetM;
    this.totalHours = level.schedule.reduce((acc, s) => acc + s.durationHours, 0);
    this.currentSeason = level.schedule[0].season;
    this.currentWeather = level.schedule[0].weather;
    this.metrics = this.createEmptyMetrics();
    this.evaluateInstantState(0);
  }

  private createEmptyMetrics(): SimMetrics {
    return {
      lightsOnPct: 100,
      instantLightsOnPct: 100,
      carbonIntensity: 0,
      householdBill: 75,
      totalCleanMW: 0,
      totalSolarMW: 0,
      totalWindMW: 0,
      totalNuclearMW: 0,
      totalBatteryFlowMW: 0,
      totalBatteryPct: 50,
      totalDemandMW: 0,
      totalFossilMW: 0,
      curtailedMW: 0,
      connectedCities: 0,
      totalCities: 0,
    };
  }

  public getCurrentSlot(): WeatherSlot {
    return this.level.schedule[this.currentSlotIndex] ?? this.level.schedule[0];
  }

  public getProgress(): number {
    return this.totalHours > 0 ? Math.min(1, this.elapsedHours / this.totalHours) : 0;
  }

  public resetStage(): void {
    this.grid = this.level.buildGrid();
    this.budgetM = this.level.budgetM;
    this.spentM = 0;
    this.simRunning = false;
    this.elapsedHours = 0;
    this.currentSlotIndex = 0;
    this.hourAccumulator = 0;
    this.sampleCount = 0;
    this.sumLightsOnPct = 0;
    this.sumCarbonG = 0;
    this.sumBillUsd = 0;
    this.stageFinished = false;
    this.stagePassed = false;
    this.currentSeason = this.level.schedule[0].season;
    this.currentWeather = this.level.schedule[0].weather;
    this.evaluateInstantState(0);
  }

  public canApplyTool(
    col: number,
    row: number,
    tool: ToolId
  ): { ok: boolean; reason?: string } {
    if (row < 0 || row >= this.level.rows || col < 0 || col >= this.level.cols) {
      return { ok: false, reason: 'Out of bounds' };
    }
    const cell = this.grid[row][col];
    if (cell.terrain === 'ocean') {
      return { ok: false, reason: 'Cannot build in the ocean' };
    }

    if (tool === 'demolish') {
      if (cell.locked) return { ok: false, reason: 'Core city or starter node is locked' };
      if (cell.node === 'none' && cell.wire === 'none') {
        return { ok: false, reason: 'Nothing to remove' };
      }
      return { ok: true };
    }

    const spec = TOOL_SPECS[tool];
    if (!this.level.unlockedTools.includes(tool)) {
      return { ok: false, reason: 'Unlocked in a later stage' };
    }

    if (tool === 'ac') {
      if (cell.terrain === 'river') {
        return { ok: false, reason: 'Use HVDC to cross the Great River' };
      }
      if (cell.terrain === 'mountain') {
        return { ok: false, reason: 'Route around Mountains via a Pass' };
      }
      if (cell.node !== 'none') {
        return { ok: false, reason: 'Tile already has a facility (auto-connects)' };
      }
      if (cell.wire === 'ac') return { ok: false, reason: 'AC line already here' };
      if (cell.wire === 'hvdc') return { ok: false, reason: 'HVDC line already here' };
      if (this.budgetM < spec.costM) return { ok: false, reason: 'Not enough budget' };
      return { ok: true };
    }

    if (tool === 'hvdc') {
      if (cell.terrain === 'mountain') {
        return { ok: false, reason: 'Route through Mountain Passes or over Rivers' };
      }
      if (cell.node !== 'none') {
        return { ok: false, reason: 'Tile already has a facility' };
      }
      if (cell.wire === 'hvdc') return { ok: false, reason: 'HVDC already here' };
      const netCost = cell.wire === 'ac' ? spec.costM - TOOL_SPECS.ac.costM : spec.costM;
      if (this.budgetM < netCost) return { ok: false, reason: 'Not enough budget' };
      return { ok: true };
    }

    // Power plants & batteries
    if (cell.terrain !== 'land') {
      return { ok: false, reason: 'Facilities require flat land' };
    }
    if (cell.node !== 'none') {
      return { ok: false, reason: 'Tile occupied' };
    }
    if (this.budgetM < spec.costM) return { ok: false, reason: 'Not enough budget' };
    return { ok: true };
  }

  public applyTool(
    col: number,
    row: number,
    tool: ToolId
  ): { ok: boolean; changed: boolean; reason?: string; costDelta: number } {
    const check = this.canApplyTool(col, row, tool);
    if (!check.ok) {
      return { ok: false, changed: false, reason: check.reason, costDelta: 0 };
    }
    const cell = this.grid[row][col];

    if (tool === 'demolish') {
      let refund = 0;
      if (cell.node !== 'none') {
        const spec = TOOL_SPECS[cell.node];
        refund += Math.round((spec?.costM ?? 10) * 0.8);
        cell.node = 'none';
        cell.batteryChargeMWh = 0;
        cell.batteryCapacityMWh = 0;
      } else if (cell.wire !== 'none') {
        const spec = TOOL_SPECS[cell.wire];
        refund += Math.round((spec?.costM ?? 2) * 0.8);
        cell.wire = 'none';
      }
      this.budgetM += refund;
      this.spentM = Math.max(0, this.spentM - refund);
      this.evaluateInstantState(0);
      return { ok: true, changed: true, costDelta: -refund };
    }

    const spec = TOOL_SPECS[tool];
    if (tool === 'ac') {
      cell.wire = 'ac';
      this.budgetM -= spec.costM;
      this.spentM += spec.costM;
    } else if (tool === 'hvdc') {
      const netCost = cell.wire === 'ac' ? spec.costM - TOOL_SPECS.ac.costM : spec.costM;
      cell.wire = 'hvdc';
      this.budgetM -= netCost;
      this.spentM += netCost;
    } else {
      // Plant or battery replaces any wire underneath cleanly
      cell.wire = 'none';
      cell.node = tool;
      if (tool === 'battery') {
        cell.batteryCapacityMWh = spec.capacityMWh ?? 240;
        cell.batteryChargeMWh = Math.round(cell.batteryCapacityMWh * 0.55);
      }
      this.budgetM -= spec.costM;
      this.spentM += spec.costM;
    }

    this.evaluateInstantState(0);
    return { ok: true, changed: true, costDelta: spec.costM };
  }

  public isConductive(cell: GridCell): boolean {
    return cell.wire !== 'none' || cell.node !== 'none';
  }

  public step(dtSeconds: number): void {
    if (this.alertCooldown > 0) {
      this.alertCooldown = Math.max(0, this.alertCooldown - dtSeconds);
    }

    if (!this.simRunning || this.stageFinished) {
      // Keep topology & preview live even while paused/building
      this.evaluateInstantState(0);
      return;
    }

    // 1 real second = 1.6 simulated hours at 1x speed (so a 40-hour stage takes ~25s, snappy & engaging!)
    const hoursDelta = dtSeconds * 1.6 * this.simSpeed;
    this.hourAccumulator += hoursDelta;

    const stepH = 0.5;
    while (this.hourAccumulator >= stepH && !this.stageFinished) {
      this.hourAccumulator -= stepH;
      this.advanceHours(stepH);
    }
  }

  private advanceHours(deltaH: number): void {
    this.elapsedHours = Math.min(this.totalHours, this.elapsedHours + deltaH);

    // Determine current weather slot
    let acc = 0;
    let newSlotIdx = 0;
    for (let i = 0; i < this.level.schedule.length; i++) {
      acc += this.level.schedule[i].durationHours;
      if (this.elapsedHours < acc || i === this.level.schedule.length - 1) {
        newSlotIdx = i;
        break;
      }
    }

    if (newSlotIdx !== this.currentSlotIndex) {
      this.currentSlotIndex = newSlotIdx;
      const slot = this.level.schedule[newSlotIdx];
      this.currentSeason = slot.season;
      this.currentWeather = slot.weather;
      this.callbacks.onSeasonChange?.(slot.season, slot);
    }

    this.evaluateInstantState(deltaH);

    // Accumulate mission stats
    this.sampleCount += 1;
    this.sumLightsOnPct += this.metrics.instantLightsOnPct;
    this.sumCarbonG += this.metrics.carbonIntensity;
    this.sumBillUsd += this.metrics.householdBill;

    this.metrics.lightsOnPct = this.sumLightsOnPct / this.sampleCount;

    if (this.metrics.instantLightsOnPct < 90 && this.alertCooldown <= 0) {
      this.alertCooldown = 4.0;
      this.callbacks.onAlert?.('Grid shortfall! Add storage, wind, or firm baseload.');
    }

    // Check stage completion
    if (this.elapsedHours >= this.totalHours) {
      this.finishStage();
    }
  }

  private finishStage(): void {
    this.stageFinished = true;
    this.simRunning = false;

    const avgLights = this.sampleCount > 0 ? this.sumLightsOnPct / this.sampleCount : this.metrics.instantLightsOnPct;
    const avgCarbon = this.sampleCount > 0 ? this.sumCarbonG / this.sampleCount : this.metrics.carbonIntensity;
    const avgBill = this.sampleCount > 0 ? this.sumBillUsd / this.sampleCount : this.metrics.householdBill;

    this.metrics.lightsOnPct = avgLights;
    this.metrics.carbonIntensity = avgCarbon;
    this.metrics.householdBill = avgBill;

    const t = this.level.targets;
    const passed =
      avgLights >= t.minLightsOnPct &&
      avgCarbon <= t.maxCarbonG &&
      avgBill <= t.maxBillUsd;

    this.stagePassed = passed;

    // Calculate score (0..1000 per stage) and stars (1..3)
    const reliabilityPts = Math.round(Math.max(0, Math.min(100, avgLights)) * 5);
    const carbonPts = Math.round(Math.max(0, 100 - avgCarbon * 2) * 3);
    const billPts = Math.round(Math.max(0, 140 - avgBill) * 3);
    const budgetBonus = Math.min(150, Math.round(this.budgetM * 1.5));
    this.lastScore = passed ? reliabilityPts + carbonPts + billPts + budgetBonus : Math.round(reliabilityPts * 0.5);

    let stars = 0;
    if (passed) {
      stars = 1;
      if (avgLights >= 99.5 && avgCarbon <= t.maxCarbonG * 0.75) stars = 2;
      if (avgLights >= 99.9 && avgCarbon <= t.maxCarbonG * 0.5 && avgBill <= t.maxBillUsd * 0.92) {
        stars = 3;
      }
    }
    this.lastStars = stars;
    this.callbacks.onStageComplete?.(passed, this.lastScore, stars);
  }

  public evaluateInstantState(deltaH: number): void {
    const slot = this.getCurrentSlot();
    const rows = this.level.rows;
    const cols = this.level.cols;

    // Reset per-cell telemetry
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cell = this.grid[r][c];
        cell.componentId = -1;
        cell.currentOutputMW = 0;
        cell.currentDemandMW = 0;
        cell.suppliedMW = 0;
        cell.fossilBackupMW = 0;
        cell.batteryFlowMW = 0;
        cell.powered = false;
      }
    }

    // 1. Find connected components using BFS
    const components: GridCell[][] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const start = this.grid[r][c];
        if (!this.isConductive(start) || start.componentId !== -1) continue;
        const compId = components.length;
        const comp: GridCell[] = [];
        const queue: GridCell[] = [start];
        start.componentId = compId;
        while (queue.length > 0) {
          const cur = queue.shift()!;
          comp.push(cur);
          for (const [dc, dr] of DIRS) {
            const nc = cur.col + dc;
            const nr = cur.row + dr;
            if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
            const nb = this.grid[nr][nc];
            if (nb.componentId === -1 && this.isConductive(nb)) {
              nb.componentId = compId;
              queue.push(nb);
            }
          }
        }
        components.push(comp);
      }
    }

    // Subtle sinusoidal day-night cycle over 12-hour period for visual & battery dynamism
    const daylightWave = this.simRunning
      ? 0.72 + 0.28 * Math.sin((this.elapsedHours / 12) * Math.PI * 2 + 0.6)
      : 1.0;

    let totalSolarMW = 0;
    let totalWindMW = 0;
    let totalNuclearMW = 0;
    let totalBatteryFlowMW = 0;
    let totalBatteryCharge = 0;
    let totalBatteryCap = 0;
    let totalDemandMW = 0;
    let totalSuppliedCleanAndBackupMW = 0;
    let totalFossilMW = 0;
    let curtailedMW = 0;
    let connectedCities = 0;
    let totalCities = 0;

    // 2. Solve power balance per connected component
    const compDominantColor: string[] = [];
    const compIntensity: number[] = [];

    for (let id = 0; id < components.length; id++) {
      const comp = components[id];
      let compSolar = 0;
      let compWind = 0;
      let compNuclear = 0;
      let compDemand = 0;
      let hasHvdc = false;

      const cities: GridCell[] = [];
      const batteries: GridCell[] = [];

      for (const cell of comp) {
        if (cell.wire === 'hvdc') hasHvdc = true;
        if (cell.node === 'solar') {
          const out =
            (TOOL_SPECS.solar.outputMW ?? 55) *
            REGION_SOLAR_BONUS[cell.region] *
            slot.solarMult *
            daylightWave;
          cell.currentOutputMW = out;
          compSolar += out;
        } else if (cell.node === 'wind') {
          const out =
            (TOOL_SPECS.wind.outputMW ?? 60) *
            REGION_WIND_BONUS[cell.region] *
            slot.windMult;
          cell.currentOutputMW = out;
          compWind += out;
        } else if (cell.node === 'nuclear') {
          const out = TOOL_SPECS.nuclear.outputMW ?? 85;
          cell.currentOutputMW = out;
          compNuclear += out;
        } else if (cell.node === 'battery') {
          batteries.push(cell);
        } else if (cell.node === 'city') {
          const dem = (cell.baseDemandMW ?? 40) * slot.demandMult;
          cell.currentDemandMW = dem;
          compDemand += dem;
          cities.push(cell);
        }
      }

      // HVDC cross-border balancing gives a +8% efficiency bonus when active & enabled
      const hvdcBonus =
        hasHvdc && this.hvdcPriorityBalance && this.level.unlockedOpsTools.hvdcBalance
          ? 1.08
          : 1.0;

      const compCleanGen = (compSolar + compWind + compNuclear) * hvdcBonus;
      let netBalance = compCleanGen - compDemand;
      let compBatFlow = 0; // + charging, - discharging
      let compFossil = 0;
      let compCurtailed = 0;

      if (netBalance >= 0) {
        // Surplus clean power -> charge batteries
        let remainingSurplus = netBalance;
        for (const bat of batteries) {
          const maxRate = TOOL_SPECS.battery.outputMW ?? 45;
          const headroomMWh = Math.max(0, bat.batteryCapacityMWh - bat.batteryChargeMWh);
          const canAcceptMW = deltaH > 0 ? Math.min(maxRate, headroomMWh / deltaH) : Math.min(maxRate, headroomMWh);
          const chargeMW = Math.min(remainingSurplus, canAcceptMW);
          bat.batteryFlowMW = chargeMW;
          if (deltaH > 0) {
            bat.batteryChargeMWh = Math.min(
              bat.batteryCapacityMWh,
              bat.batteryChargeMWh + chargeMW * deltaH
            );
          }
          remainingSurplus -= chargeMW;
          compBatFlow += chargeMW;
        }
        compCurtailed = Math.max(0, remainingSurplus);
      } else {
        // Deficit -> discharge batteries automatically!
        let deficit = -netBalance;
        const reserveRatio = this.level.unlockedOpsTools.reserve
          ? this.storageReservePct / 100
          : 0;

        // First pass: discharge down to reserve floor
        for (const bat of batteries) {
          if (deficit <= 0.01) break;
          const maxRate = TOOL_SPECS.battery.outputMW ?? 45;
          const floorMWh = bat.batteryCapacityMWh * reserveRatio;
          const availMWh = Math.max(0, bat.batteryChargeMWh - floorMWh);
          const canGiveMW = deltaH > 0 ? Math.min(maxRate, availMWh / deltaH) : Math.min(maxRate, availMWh);
          const giveMW = Math.min(deficit, canGiveMW);
          bat.batteryFlowMW -= giveMW;
          if (deltaH > 0) {
            bat.batteryChargeMWh = Math.max(0, bat.batteryChargeMWh - giveMW * deltaH);
          }
          deficit -= giveMW;
          compBatFlow -= giveMW;
        }

        // Second pass: emergency blackout protection uses reserve if deficit still remains
        if (deficit > 0.01) {
          for (const bat of batteries) {
            if (deficit <= 0.01) break;
            const maxRate = TOOL_SPECS.battery.outputMW ?? 45;
            const alreadyUsed = Math.abs(bat.batteryFlowMW);
            const remRate = Math.max(0, maxRate - alreadyUsed);
            const availMWh = Math.max(0, bat.batteryChargeMWh);
            const canGiveMW = deltaH > 0 ? Math.min(remRate, availMWh / deltaH) : Math.min(remRate, availMWh);
            const giveMW = Math.min(deficit, canGiveMW);
            bat.batteryFlowMW -= giveMW;
            if (deltaH > 0) {
              bat.batteryChargeMWh = Math.max(0, bat.batteryChargeMWh - giveMW * deltaH);
            }
            deficit -= giveMW;
            compBatFlow -= giveMW;
          }
        }

        // If still short, connected grid fires up dirty emergency fossil backup (up to 45% of demand)
        if (deficit > 0.01 && comp.length > 1) {
          const maxBackup = compDemand * 0.45;
          compFossil = Math.min(deficit, maxBackup);
          deficit -= compFossil;
        }
      }

      // Distribute power to cities in this component
      const totalAvailableForCities =
        compCleanGen + Math.max(0, -compBatFlow) + compFossil;
      const serveRatio =
        compDemand > 0 ? Math.min(1, totalAvailableForCities / compDemand) : 1;

      const hasAnyGen = compCleanGen > 0.5 || compBatFlow < -0.5;
      for (const city of cities) {
        totalCities++;
        const supplied = city.currentDemandMW * serveRatio;
        city.suppliedMW = supplied;
        city.fossilBackupMW =
          compDemand > 0 ? compFossil * (city.currentDemandMW / compDemand) : 0;
        city.powered = serveRatio >= 0.96 && hasAnyGen;
        if (hasAnyGen && comp.length > 1) connectedCities++;
        totalSuppliedCleanAndBackupMW += supplied;
      }

      for (const bat of batteries) {
        totalBatteryCharge += bat.batteryChargeMWh;
        totalBatteryCap += bat.batteryCapacityMWh;
        bat.powered = comp.length > 1;
      }

      for (const cell of comp) {
        if (cell.node !== 'city' && cell.node !== 'battery') {
          cell.powered = compCleanGen > 0.5;
        }
      }

      totalSolarMW += compSolar;
      totalWindMW += compWind;
      totalNuclearMW += compNuclear;
      totalBatteryFlowMW += compBatFlow;
      totalDemandMW += compDemand;
      totalFossilMW += compFossil;
      curtailedMW += compCurtailed;

      // Dominant color for animated pulses on this component
      let domColor = '#22d3ee';
      if (compBatFlow < -5) domColor = '#c084fc';
      else if (compNuclear >= compSolar && compNuclear >= compWind && compNuclear > 0) {
        domColor = '#34d399';
      } else if (compSolar >= compWind && compSolar > 0) {
        domColor = '#fbbf24';
      } else if (compWind > 0) {
        domColor = '#38bdf8';
      }
      compDominantColor.push(domColor);
      compIntensity.push(
        compDemand > 0
          ? Math.min(1, (compCleanGen + Math.abs(compBatFlow)) / Math.max(25, compDemand))
          : compCleanGen > 0
          ? 0.45
          : 0
      );
    }

    // 3. Build animated flow edges for the renderer
    const edges: FlowEdge[] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const a = this.grid[r][c];
        if (!this.isConductive(a)) continue;
        // Check right and down neighbors to avoid duplicates
        const neighbors: Array<[number, number]> = [
          [c + 1, r],
          [c, r + 1],
        ];
        for (const [nc, nr] of neighbors) {
          if (nr >= rows || nc >= cols) continue;
          const b = this.grid[nr][nc];
          if (!this.isConductive(b)) continue;
          const isHvdc = a.wire === 'hvdc' || b.wire === 'hvdc';
          const intensity = compIntensity[a.componentId] ?? 0;
          const color = isHvdc
            ? '#e879f9'
            : compDominantColor[a.componentId] ?? '#22d3ee';
          // Flow direction hint: away from generators, toward cities
          let dir: 1 | -1 = 1;
          if (b.node === 'solar' || b.node === 'wind' || b.node === 'nuclear') dir = -1;
          if (a.node === 'city') dir = -1;
          edges.push({
            c1: c,
            r1: r,
            c2: nc,
            r2: nr,
            wire: isHvdc ? 'hvdc' : 'ac',
            intensity,
            color,
            direction: dir,
          });
        }
      }
    }
    this.flowEdges = edges;

    // 4. Compute continental headline metrics
    const instantLightsOnPct =
      totalDemandMW > 0
        ? Math.min(100, (totalSuppliedCleanAndBackupMW / totalDemandMW) * 100)
        : 100;

    // Carbon intensity (gCO2/kWh)
    // Clean sources ~8g lifecycle, fossil emergency peaker ~560g, unserved blackout penalty
    const cleanDelivered = Math.max(0, totalSuppliedCleanAndBackupMW - totalFossilMW);
    const totalDelivered = Math.max(1, totalSuppliedCleanAndBackupMW);
    let carbonIntensity =
      (cleanDelivered * 8 + totalFossilMW * 560) / totalDelivered;
    // If cities are completely disconnected/dark, show baseline coal-grid carbon (~380g)
    if (instantLightsOnPct < 50) {
      carbonIntensity = Math.max(carbonIntensity, 360 - instantLightsOnPct * 4);
    }

    // Household monthly electricity bill ($/month)
    // Rewards affordable mix (cheap solar/wind + smart batteries + right-sized nuclear)
    // Penalizes fossil peakers and excessive overspending
    const baseGridCost = 62;
    const capexPerMW =
      totalDemandMW > 0 ? (this.spentM / Math.max(60, totalDemandMW)) * 22 : 0;
    const fossilSurcharge =
      totalDemandMW > 0 ? (totalFossilMW / totalDemandMW) * 95 : 0;
    const curtailmentWaste =
      totalDemandMW > 0 ? Math.min(18, (curtailedMW / totalDemandMW) * 10) : 0;
    const blackoutPenalty = Math.max(0, 100 - instantLightsOnPct) * 0.45;
    const householdBill = Math.max(
      52,
      Math.round(baseGridCost + capexPerMW + fossilSurcharge + curtailmentWaste + blackoutPenalty)
    );

    this.metrics = {
      lightsOnPct: this.sampleCount > 0 ? this.sumLightsOnPct / this.sampleCount : instantLightsOnPct,
      instantLightsOnPct,
      carbonIntensity: Math.round(carbonIntensity),
      householdBill,
      totalCleanMW: Math.round(totalSolarMW + totalWindMW + totalNuclearMW),
      totalSolarMW: Math.round(totalSolarMW),
      totalWindMW: Math.round(totalWindMW),
      totalNuclearMW: Math.round(totalNuclearMW),
      totalBatteryFlowMW: Math.round(totalBatteryFlowMW),
      totalBatteryPct:
        totalBatteryCap > 0 ? Math.round((totalBatteryCharge / totalBatteryCap) * 100) : 0,
      totalDemandMW: Math.round(totalDemandMW),
      totalFossilMW: Math.round(totalFossilMW),
      curtailedMW: Math.round(curtailedMW),
      connectedCities,
      totalCities,
    };
  }
}
