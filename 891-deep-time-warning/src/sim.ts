import { ERAS, SCENARIOS, TILES } from './data';
import {
  EraDef,
  EraLogEntry,
  PlacedTile,
  ScenarioDef,
  SiteMetrics,
  TileId,
  VisitorAgent,
} from './types';

export interface SimCallbacks {
  onEraStart: (era: EraDef) => void;
  onVisitorFlee: (visitor: VisitorAgent) => void;
  onVaultBreach: (visitor: VisitorAgent, damage: number) => void;
  onSimulationComplete: (passed: boolean, score: number, tip: string) => void;
}

export class DeepTimeSimulation {
  public scenario: ScenarioDef = SCENARIOS[0];
  public tiles: Map<string, PlacedTile> = new Map();
  public budgetSpent = 0;
  public vaultIntegrity = 100;
  public currentEraIndex = -1;
  public currentYear = 0;
  public eraTimer = 0;
  public simSpeed = 1;
  public isSimulating = false;
  public visitors: VisitorAgent[] = [];
  public eraLogs: EraLogEntry[] = [];
  public lastScore = 0;
  public lastPassed = false;
  public lastTip = '';

  private nextVisitorId = 1;
  private eraBreaches = 0;
  private eraFlees = 0;
  private eraDuration = 4.2; // seconds per era at 1x speed

  public get gridSize(): number {
    return this.scenario.gridSize;
  }

  public get vaultCol(): number {
    return Math.floor(this.scenario.gridSize / 2);
  }

  public get vaultRow(): number {
    return Math.floor(this.scenario.gridSize / 2);
  }

  public get budgetRemaining(): number {
    return Math.max(0, this.scenario.budget - this.budgetSpent);
  }

  public key(col: number, row: number): string {
    return `${col},${row}`;
  }

  public isVaultCell(col: number, row: number): boolean {
    return col === this.vaultCol && row === this.vaultRow;
  }

  public isPerimeterCell(col: number, row: number): boolean {
    return (
      col === 0 ||
      row === 0 ||
      col === this.gridSize - 1 ||
      row === this.gridSize - 1
    );
  }

  public loadScenario(siteId: number): void {
    const found = SCENARIOS.find((s) => s.id === siteId) ?? SCENARIOS[0];
    this.scenario = found;
    this.clearGrid();
  }

  public clearGrid(): void {
    this.tiles.clear();
    this.budgetSpent = 0;
    this.resetSimulationState();
  }

  public resetSimulationState(): void {
    this.vaultIntegrity = 100;
    this.currentEraIndex = -1;
    this.currentYear = 0;
    this.eraTimer = 0;
    this.isSimulating = false;
    this.visitors = [];
    this.eraLogs = [];
    this.eraBreaches = 0;
    this.eraFlees = 0;
    for (const tile of this.tiles.values()) {
      tile.integrity = 1.0;
      tile.drifted = false;
    }
  }

  public placeTile(col: number, row: number, tileId: TileId, nowMs: number): boolean {
    if (this.isSimulating) return false;
    if (col < 0 || row < 0 || col >= this.gridSize || row >= this.gridSize) return false;
    if (this.isVaultCell(col, row)) return false;

    const def = TILES[tileId];
    const k = this.key(col, row);
    const existing = this.tiles.get(k);

    if (existing) {
      if (existing.id === tileId) return false;
      const refund = TILES[existing.id].cost;
      if (this.budgetRemaining + refund < def.cost) return false;
      this.budgetSpent = this.budgetSpent - refund + def.cost;
    } else {
      if (this.budgetRemaining < def.cost) return false;
      this.budgetSpent += def.cost;
    }

    this.tiles.set(k, {
      id: tileId,
      col,
      row,
      integrity: 1.0,
      drifted: false,
      placedAt: nowMs,
    });
    return true;
  }

  public removeTile(col: number, row: number): boolean {
    if (this.isSimulating) return false;
    const k = this.key(col, row);
    const existing = this.tiles.get(k);
    if (!existing) return false;
    this.budgetSpent = Math.max(0, this.budgetSpent - TILES[existing.id].cost);
    this.tiles.delete(k);
    return true;
  }

  public isShieldedByMonolith(col: number, row: number): boolean {
    const dirs = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ];
    for (const [dc, dr] of dirs) {
      const neighbor = this.tiles.get(this.key(col + dc, row + dr));
      if (neighbor && TILES[neighbor.id].shieldsAdjacent && neighbor.integrity > 0.25) {
        return true;
      }
    }
    return false;
  }

  /**
   * Computes current psychological & durability metrics for the site,
   * accounting for erosion, language loss, monolith shielding,
   * perimeter taboo rings, and the Pharaoh's Tomb over-monumentalizing trap.
   */
  public evaluateMetrics(languageLossOverride?: number): SiteMetrics {
    const era = this.currentEraIndex >= 0 ? ERAS[this.currentEraIndex] : null;
    const langLoss = languageLossOverride ?? (era ? era.languageLoss : 0);

    let rawDread = 0;
    let rawAllure = 0;
    let rawOral = 0;
    let totalClarity = 0;
    let clarityCount = 0;
    let monolithCount = 0;
    let perimeterCairns = 0;
    let shieldedCount = 0;
    let driftedTrefoils = 0;

    // First pass: oral fidelity helps preserve pictogram meaning
    for (const tile of this.tiles.values()) {
      const def = TILES[tile.id];
      if (def.oral > 0) {
        rawOral += def.oral * tile.integrity;
      }
      if (tile.id === 'monolith') monolithCount++;
      if (tile.id === 'boundary' && this.isPerimeterCell(tile.col, tile.row)) {
        perimeterCairns++;
      }
    }

    const ringBonus = perimeterCairns >= 4;
    if (ringBonus) {
      rawOral += 16;
      rawDread += 10;
    }

    const oralFidelity = Math.max(0, Math.min(100, Math.round(rawOral)));
    const oralPreservation = (oralFidelity / 100) * 0.35; // Up to 35% cultural drift resistance

    // Second pass: dread, allure, clarity
    for (const tile of this.tiles.values()) {
      const def = TILES[tile.id];
      const effIntegrity = Math.max(0.05, tile.integrity);

      // How well this symbol's meaning survives the current era's language loss
      const baseSurvival = def.culturalSurvival / 100;
      const survivalFactor = Math.min(
        1,
        1 - langLoss * Math.max(0, 1 - baseSurvival - oralPreservation)
      );

      if (def.category === 'pictogram' && this.isShieldedByMonolith(tile.col, tile.row)) {
        shieldedCount++;
      }

      if (tile.drifted && def.driftToAllure) {
        // Drifted trefoil stops deterring and actually attracts curious explorers!
        rawDread += def.dread * 0.12 * effIntegrity;
        rawAllure += (def.allure + def.driftToAllure) * effIntegrity;
        driftedTrefoils++;
      } else {
        rawDread += def.dread * effIntegrity * survivalFactor;
        rawAllure += def.allure * effIntegrity;
      }

      totalClarity += survivalFactor * effIntegrity * 100;
      clarityCount++;
    }

    // Pharaoh's Tomb Trap: too many grand monoliths (>3) without enough rubble/dread spikes allure
    const pharaohPenalty = monolithCount >= 4;
    if (pharaohPenalty) {
      rawAllure += (monolithCount - 3) * 11;
    }

    // Apply scenario curiosity pressure lightly to allure
    const scaledAllure = rawAllure > 0 ? rawAllure * this.scenario.curiosityMultiplier : rawAllure;

    const dread = Math.max(0, Math.min(100, Math.round(rawDread)));
    const allure = Math.max(0, Math.min(100, Math.round(scaledAllure)));
    const clarity = clarityCount > 0 ? Math.round(totalClarity / clarityCount) : 0;

    return {
      dread,
      allure,
      oral: oralFidelity,
      clarity,
      shieldedCount,
      ringBonus,
      pharaohPenalty,
      driftedTrefoils,
    };
  }

  public startSimulation(callbacks: SimCallbacks): void {
    this.resetSimulationState();
    this.isSimulating = true;
    this.beginEra(0, callbacks);
  }

  private beginEra(eraIdx: number, callbacks: SimCallbacks): void {
    this.currentEraIndex = eraIdx;
    const era = ERAS[eraIdx];
    this.currentYear = era.year;
    this.eraTimer = 0;
    this.eraBreaches = 0;
    this.eraFlees = 0;
    this.visitors = [];

    // Apply erosion and cultural drift to placed tiles
    for (const tile of this.tiles.values()) {
      const def = TILES[tile.id];
      const durFactor = (100 - def.durability) / 100; // e.g., 0.08 for thorns, 0.30 for pictograms
      let shieldMult = 1.0;
      if (def.category === 'pictogram' && this.isShieldedByMonolith(tile.col, tile.row)) {
        shieldMult = 0.65; // Monolith windbreaks reduce erosion by 35%
      }
      const wear = era.erosionStep * (0.45 + durFactor * 2.1) * this.scenario.erosionMultiplier * shieldMult;
      tile.integrity = Math.max(0.12, tile.integrity - wear);

      // Trefoil cultural drift triggers from Year 1,000+ when language loss is high
      if (def.driftToAllure && era.languageLoss >= 0.5) {
        tile.drifted = true;
      }
    }

    // Spawn visitor agents at perimeter edges heading toward the center vault
    const count = era.visitorCount;
    for (let i = 0; i < count; i++) {
      const side = i % 4;
      let sx = 0;
      let sy = 0;
      const span = this.gridSize - 1;
      const offset = Math.max(1, Math.min(span - 1, Math.floor((span / (count + 1)) * (i + 1))));
      if (side === 0) {
        sx = offset;
        sy = -0.4;
      } else if (side === 1) {
        sx = span + 0.4;
        sy = offset;
      } else if (side === 2) {
        sx = span - offset;
        sy = span + 0.4;
      } else {
        sx = -0.4;
        sy = span - offset;
      }

      // Stop near the vault to evaluate
      const angle = Math.atan2(this.vaultRow - sy, this.vaultCol - sx);
      const evalDist = 1.15;
      this.visitors.push({
        id: this.nextVisitorId++,
        x: sx,
        y: sy,
        startX: sx,
        startY: sy,
        targetX: this.vaultCol - Math.cos(angle) * evalDist,
        targetY: this.vaultRow - Math.sin(angle) * evalDist,
        state: 'approaching',
        timer: 0,
        badge: '?',
        eraIndex: eraIdx,
        hasDamaged: false,
      });
    }

    callbacks.onEraStart(era);
  }

  public update(dtSeconds: number, callbacks: SimCallbacks): void {
    if (!this.isSimulating || this.currentEraIndex < 0) return;

    const scaledDt = dtSeconds * this.simSpeed;
    this.eraTimer += scaledDt;
    const era = ERAS[this.currentEraIndex];
    const metrics = this.evaluateMetrics();

    // Determine whether visitors in this era will flee or dig
    // Dread + Oral Myth (which reinforces taboo) must overpower Era Curiosity + Site Allure
    const effectiveDeterrence = metrics.dread + metrics.oral * 0.58;
    const effectiveTemptation = era.baseCuriosity * this.scenario.curiosityMultiplier + metrics.allure * 0.88;
    const willFlee = effectiveDeterrence >= effectiveTemptation;

    // Move visitors
    for (const v of this.visitors) {
      if (v.state === 'approaching') {
        const dx = v.targetX - v.x;
        const dy = v.targetY - v.y;
        const dist = Math.hypot(dx, dy);
        const speed = 2.1 * scaledDt;
        if (dist <= speed + 0.05) {
          v.x = v.targetX;
          v.y = v.targetY;
          v.state = 'evaluating';
          v.timer = 0.65;
          v.badge = metrics.oral >= 28 ? '🗣️' : '❓';
        } else {
          v.x += (dx / dist) * speed;
          v.y += (dy / dist) * speed;
        }
      } else if (v.state === 'evaluating') {
        v.timer -= scaledDt;
        if (v.timer <= 0) {
          if (willFlee) {
            v.state = 'fleeing';
            v.badge = metrics.oral >= 35 ? '🗣️ Taboo!' : '😱 Flee!';
            this.eraFlees++;
            callbacks.onVisitorFlee(v);
          } else {
            v.state = 'digging';
            v.badge = '⛏️ Dig!';
            v.targetX = this.vaultCol;
            v.targetY = this.vaultRow;
          }
        }
      } else if (v.state === 'fleeing') {
        const dx = v.startX - v.x;
        const dy = v.startY - v.y;
        const dist = Math.hypot(dx, dy);
        const speed = 3.0 * scaledDt;
        if (dist > 0.05) {
          v.x += (dx / dist) * speed;
          v.y += (dy / dist) * speed;
        }
      } else if (v.state === 'digging') {
        const dx = v.targetX - v.x;
        const dy = v.targetY - v.y;
        const dist = Math.hypot(dx, dy);
        const speed = 1.6 * scaledDt;
        if (dist > 0.25) {
          v.x += (dx / dist) * speed;
          v.y += (dy / dist) * speed;
        } else if (!v.hasDamaged) {
          v.hasDamaged = true;
          const damage = Math.max(12, Math.min(28, Math.round((effectiveTemptation - effectiveDeterrence) * 0.45 + 14)));
          this.vaultIntegrity = Math.max(0, this.vaultIntegrity - damage);
          this.eraBreaches++;
          callbacks.onVaultBreach(v, damage);
        }
      }
    }

    // End of current era
    if (this.eraTimer >= this.eraDuration || this.vaultIntegrity <= 0) {
      // Record era log
      const breached = this.eraBreaches > 0;
      let logText = '';
      if (!breached) {
        logText =
          metrics.oral >= 30
            ? `${era.visitorName} recognized the dread warnings and passed down the local taboo without digging.`
            : `${era.visitorName} felt intense dread from the stark desert structures and retreated safely.`;
      } else if (metrics.driftedTrefoils > 0 && era.index >= 1) {
        logText = `${era.visitorName} mistook the drifted Radiation Trefoils for mysterious treasure crests and dug into the vault!`;
      } else if (metrics.pharaohPenalty) {
        logText = `${era.visitorName} thought the grand monoliths marked a royal pharaoh's tomb and excavated the site!`;
      } else {
        logText = `${era.visitorName} weren't deterred enough (Dread ${metrics.dread} vs Allure ${metrics.allure}) and breached the vault!`;
      }

      this.eraLogs.push({
        eraYear: era.year,
        eraLabel: era.label,
        visitorName: era.visitorName,
        breached,
        text: logText,
      });

      if (this.vaultIntegrity <= 0 || this.currentEraIndex >= ERAS.length - 1) {
        this.finishSimulation(callbacks);
      } else {
        this.beginEra(this.currentEraIndex + 1, callbacks);
      }
    }
  }

  private finishSimulation(callbacks: SimCallbacks): void {
    this.isSimulating = false;
    const finalMetrics = this.evaluateMetrics(1.0);
    const passed = this.vaultIntegrity >= 50;

    // Score rewards keeping vault sealed, high dread, low allure, oral myth, and budget efficiency
    const sealScore = this.vaultIntegrity * 6;
    const psychScore = Math.max(0, finalMetrics.dread * 3 + finalMetrics.oral * 2 - finalMetrics.allure * 2);
    const efficiencyBonus = passed ? this.budgetRemaining * 2 : 0;
    const score = Math.max(0, Math.round(sealScore + psychScore + efficiencyBonus));

    let tip = '';
    if (passed && this.vaultIntegrity === 100) {
      tip = 'Masterwork of Deep-Time Semiotics! Your blend of hostile terrain, universal human warnings, and oral folklore kept the vault untouched for 10,000 years.';
    } else if (passed) {
      tip = 'The vault survived 10,000 years with minor excavation scares. Try adding Taboo Cairns along the outer rim or Rubble Fields to reduce Allure even further.';
    } else if (finalMetrics.driftedTrefoils > 0) {
      tip = 'Watch out for Cultural Drift! Modern Radiation Trefoils lose meaning after Year 1,000 and attract treasure hunters. Replace them with Suffering Faces or Landscape of Thorns.';
    } else if (finalMetrics.pharaohPenalty) {
      tip = 'Pharaoh\'s Tomb Trap! Four or more Obsidian Monoliths look like a royal temple. Swap some monoliths for Rubble Fields, Sunken Trenches, and Landscape of Thorns.';
    } else if (finalMetrics.oral < 24) {
      tip = 'Your stone warnings eroded over 10,000 years without enough Oral Folklore to keep the legend alive. Add Oral Story Stones or a perimeter ring of Taboo Cairns!';
    } else {
      tip = 'Your Dread wasn\'t strong enough to deter far-future excavators. Combine Landscape of Thorns, Suffering Face pictograms, and Oral Story Stones around the vault.';
    }

    this.lastPassed = passed;
    this.lastScore = score;
    this.lastTip = tip;
    callbacks.onSimulationComplete(passed, score, tip);
  }
}
