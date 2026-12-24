import { LEVELS, LEVEL_1_TUTORIAL } from './levels';
import type {
  ConceptId,
  Direction,
  FloatingText,
  GameStateSnapshot,
  LegalWarrant,
  LevelConfig,
  Packet,
  Particle,
  PipeShape,
  RogueInterceptor,
  StreamType,
  Tile,
  ToolId,
} from './types';
import type { SfxKey } from './audio';

export const DIR_DX: Record<Direction, number> = { 0: 0, 1: 1, 2: 0, 3: -1 };
export const DIR_DY: Record<Direction, number> = { 0: -1, 1: 0, 2: 1, 3: 0 };
export const OPPOSITE_DIR: Record<Direction, Direction> = { 0: 2, 1: 3, 2: 0, 3: 1 };

const BASE_PORTS: Record<PipeShape, Direction[]> = {
  straight: [1, 3],
  corner: [1, 2],
  tee: [1, 2, 3],
  cross: [0, 1, 2, 3],
};

export function getTilePorts(tile: Tile): Direction[] {
  if (tile.kind === 'empty' || tile.kind === 'blocked') return [];
  if (tile.quarantineTimer > 0) return []; // Quarantined nodes isolate traffic
  if (tile.kind === 'source') return [tile.rotation];
  if (tile.kind === 'dest') return [0, 1, 2, 3];
  if (tile.kind === 'e2ee' || tile.kind === 'backdoor' || tile.kind === 'warrant') {
    return [0, 1, 2, 3];
  }
  const base = BASE_PORTS[tile.shape];
  return base.map((d) => ((d + tile.rotation) % 4) as Direction);
}

export interface SimCallbacks {
  onSfx: (key: SfxKey, rate?: number) => void;
  onConceptTrigger: (id: ConceptId) => void;
  onStateChange: () => void;
  onLevelComplete: (levelId: number, score: number) => void;
}

export class CipherSim {
  screen: 'title' | 'playing' | 'gameover' = 'title';
  outcome: 'none' | 'win' | 'loss' = 'none';
  levelIndex = 0;
  level: LevelConfig = LEVELS[0];

  cols = 7;
  rows = 5;
  grid: Tile[][] = [];
  packets: Packet[] = [];
  interceptors: RogueInterceptor[] = [];
  warrants: LegalWarrant[] = [];
  floatingTexts: FloatingText[] = [];
  particles: Particle[] = [];

  score = 0;
  delivered = 0;
  encryptedDelivered = 0;
  warrantsFulfilled = 0;
  breachRisk = 0; // 0..100
  activeTool: ToolId = 'rotate';
  selectedTile: { x: number; y: number } | null = null;
  paused = false;
  activeConcept: ConceptId | null = null;
  conceptQueue: ConceptId[] = [];
  seenConcepts = new Set<ConceptId>();
  tutorialStep = 0; // 0, 1, 2, or 3 (done)

  elapsed = 0;
  private spawnTimer = 0;
  private interceptorTimer = 0;
  private warrantTimer = 0;
  private nextId = 1;
  private warrantSeq = 401;
  private cb: SimCallbacks;

  // Decorative title screen simulation
  titlePackets: { x: number; y: number; speed: number; row: number; encrypted: boolean }[] = [];

  constructor(callbacks: SimCallbacks) {
    this.cb = callbacks;
    this.initTitleDecor();
    this.loadLevel(0, false);
    this.screen = 'title';
  }

  private initTitleDecor(): void {
    this.titlePackets = [];
    for (let i = 0; i < 14; i++) {
      this.titlePackets.push({
        x: (i * 0.19) % 1.0,
        y: 0,
        speed: 0.08 + (i % 4) * 0.03,
        row: i % 6,
        encrypted: i % 5 !== 0,
      });
    }
  }

  setSeenConcepts(list: ConceptId[]): void {
    this.seenConcepts = new Set(list);
  }

  getSeenConcepts(): ConceptId[] {
    return Array.from(this.seenConcepts);
  }

  loadLevel(index: number, startPlaying = true): void {
    this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
    this.level = LEVELS[this.levelIndex];
    this.cols = this.level.cols;
    this.rows = this.level.rows;

    this.grid = [];
    for (let y = 0; y < this.rows; y++) {
      const row: Tile[] = [];
      for (let x = 0; x < this.cols; x++) {
        row.push({
          x,
          y,
          kind: 'empty',
          shape: 'straight',
          rotation: 0,
          locked: false,
          anomaly: 0,
          flagged: false,
          breached: false,
          breachTimer: 0,
          quarantineTimer: 0,
          pulse: 0,
        });
      }
      this.grid.push(row);
    }

    for (const p of this.level.presets) {
      if (p.y >= 0 && p.y < this.rows && p.x >= 0 && p.x < this.cols) {
        const t = this.grid[p.y][p.x];
        t.kind = p.kind;
        t.shape = p.shape ?? 'straight';
        t.rotation = p.rotation ?? 0;
        t.locked = Boolean(p.locked);
        t.stream = p.stream;
        t.label = p.label;
      }
    }

    this.packets = [];
    this.interceptors = [];
    this.warrants = [];
    this.floatingTexts = [];
    this.particles = [];

    this.delivered = 0;
    this.encryptedDelivered = 0;
    this.warrantsFulfilled = 0;
    this.breachRisk = 0;
    this.outcome = 'none';
    this.activeTool = 'rotate';
    this.selectedTile = null;
    this.spawnTimer = 0.6;
    this.interceptorTimer = this.level.interceptorInterval > 0 ? 4.5 : 9999;
    this.warrantTimer = this.level.warrantInterval > 0 ? 5.0 : 9999;
    this.tutorialStep = this.level.hasTutorial ? 0 : LEVEL_1_TUTORIAL.length;
    this.conceptQueue = [];
    this.activeConcept = null;
    this.paused = false;

    if (startPlaying) {
      this.screen = 'playing';
      for (const c of this.level.initialConcepts) {
        this.queueConcept(c);
      }
      this.cb.onStateChange();
    }
  }

  queueConcept(id: ConceptId, force = false): void {
    if (!force && this.seenConcepts.has(id)) return;
    if (this.activeConcept === id || this.conceptQueue.includes(id)) return;
    this.seenConcepts.add(id);
    if (!this.activeConcept) {
      this.activeConcept = id;
      this.cb.onConceptTrigger(id);
      this.cb.onStateChange();
    } else {
      this.conceptQueue.push(id);
    }
  }

  dismissConcept(): void {
    if (!this.activeConcept) return;
    this.cb.onSfx('ui');
    this.activeConcept = this.conceptQueue.shift() ?? null;
    if (this.activeConcept) {
      this.cb.onConceptTrigger(this.activeConcept);
    }
    this.cb.onStateChange();
  }

  selectTool(tool: ToolId): void {
    if (!this.level.availableTools.includes(tool)) return;
    this.activeTool = tool;
    this.cb.onSfx('ui');
    if (tool === 'e2ee') this.queueConcept('e2ee');
    if (tool === 'warrant') this.queueConcept('warrant');
    if (tool === 'backdoor') this.queueConcept('backdoor');
    if (tool === 'flag') this.queueConcept('pattern_flag');
    if (tool === 'quarantine') this.queueConcept('quarantine');
    this.cb.onStateChange();
  }

  clickTile(x: number, y: number): boolean {
    if (this.screen !== 'playing' || this.activeConcept) return false;
    if (x < 0 || x >= this.cols || y < 0 || y >= this.rows) return false;
    const tile = this.grid[y][x];
    this.selectedTile = { x, y };

    // Handle active defense tools first
    if (this.activeTool === 'flag') {
      if (tile.kind === 'empty' || tile.kind === 'blocked') return false;
      tile.flagged = true;
      tile.pulse = 1;
      let exposedAny = false;
      for (const ic of this.interceptors) {
        if (
          ic.state !== 'neutralized' &&
          Math.abs(ic.tileX - x) <= 1 &&
          Math.abs(ic.tileY - y) <= 1
        ) {
          ic.state = 'neutralized';
          exposedAny = true;
          this.score += 120;
          this.addFloatingText(ic.tileX, ic.tileY, '+120 INTERCEPTOR REPELLED', '#c084fc');
          this.spawnParticles(ic.tileX, ic.tileY, '#c084fc', 14);
        }
      }
      if (tile.anomaly > 0) {
        tile.anomaly = 0;
        exposedAny = true;
        this.score += 60;
        this.addFloatingText(x, y, 'ANOMALY FLAGGED', '#c084fc');
      } else if (!exposedAny) {
        this.addFloatingText(x, y, 'PATTERN MONITOR ON', '#c084fc');
      }
      this.cb.onSfx('alert', exposedAny ? 1.15 : 0.95);
      this.cb.onStateChange();
      return true;
    }

    if (this.activeTool === 'quarantine') {
      if (tile.kind === 'empty' || tile.kind === 'blocked' || tile.kind === 'source' || tile.kind === 'dest') {
        return false;
      }
      tile.quarantineTimer = 3.2;
      tile.breached = false;
      tile.anomaly = 0;
      tile.pulse = 1;
      for (const ic of this.interceptors) {
        if (ic.tileX === x && ic.tileY === y) {
          ic.state = 'neutralized';
        }
      }
      this.breachRisk = Math.max(0, this.breachRisk - 10);
      this.score += 90;
      this.addFloatingText(x, y, 'QUARANTINED!', '#22d3ee');
      this.spawnParticles(x, y, '#22d3ee', 14);
      this.cb.onSfx('quarantine');
      this.cb.onStateChange();
      return true;
    }

    // Cannot edit locked tiles (sources, dests, obstacles)
    if (tile.locked) {
      tile.pulse = 0.6;
      this.cb.onSfx('ui', 0.8);
      this.cb.onStateChange();
      return false;
    }

    if (this.activeTool === 'rotate') {
      if (tile.kind === 'pipe') {
        tile.rotation = ((tile.rotation + 1) % 4) as Direction;
        tile.pulse = 0.85;
        this.cb.onSfx('rotate');
        this.checkTutorialProgress();
        this.cb.onStateChange();
        return true;
      }
      // If clicking empty tile in rotate mode, place a straight pipe for convenience
      if (tile.kind === 'empty') {
        tile.kind = 'pipe';
        tile.shape = 'straight';
        tile.rotation = 0;
        tile.pulse = 0.9;
        this.cb.onSfx('place');
        this.cb.onStateChange();
        return true;
      }
      return false;
    }

    // Placement tools
    if (this.activeTool === 'pipe_straight' || this.activeTool === 'pipe_corner' || this.activeTool === 'pipe_tee') {
      const targetShape: PipeShape =
        this.activeTool === 'pipe_straight'
          ? 'straight'
          : this.activeTool === 'pipe_corner'
            ? 'corner'
            : 'tee';
      if (tile.kind === 'pipe' && tile.shape === targetShape) {
        tile.rotation = ((tile.rotation + 1) % 4) as Direction;
        this.cb.onSfx('rotate');
      } else {
        tile.kind = 'pipe';
        tile.shape = targetShape;
        tile.rotation = 0;
        tile.breached = false;
        tile.anomaly = 0;
        this.cb.onSfx('place');
      }
      tile.pulse = 0.9;
      this.cb.onStateChange();
      return true;
    }

    if (this.activeTool === 'e2ee') {
      tile.kind = 'e2ee';
      tile.shape = 'cross';
      tile.rotation = 0;
      tile.breached = false;
      tile.anomaly = 0;
      tile.pulse = 1;
      this.addFloatingText(x, y, 'E2EE LOCK ACTIVE', '#10b981');
      this.spawnParticles(x, y, '#10b981', 12);
      this.cb.onSfx('encrypt');
      this.queueConcept('e2ee');
      this.checkTutorialProgress();
      this.cb.onStateChange();
      return true;
    }

    if (this.activeTool === 'warrant') {
      tile.kind = 'warrant';
      tile.shape = 'cross';
      tile.rotation = 0;
      tile.breached = false;
      tile.anomaly = 0;
      tile.pulse = 1;
      this.addFloatingText(x, y, 'WARRANT PROXY SET', '#38bdf8');
      this.spawnParticles(x, y, '#38bdf8', 12);
      this.cb.onSfx('warrant');
      this.queueConcept('warrant');
      this.cb.onStateChange();
      return true;
    }

    if (this.activeTool === 'backdoor') {
      tile.kind = 'backdoor';
      tile.shape = 'cross';
      tile.rotation = 0;
      tile.pulse = 1;
      this.addFloatingText(x, y, 'BACKDOOR RISK!', '#f97316');
      this.spawnParticles(x, y, '#f97316', 12);
      this.cb.onSfx('backdoor');
      this.queueConcept('backdoor');
      this.cb.onStateChange();
      return true;
    }

    return false;
  }

  private checkTutorialProgress(): void {
    if (!this.level.hasTutorial || this.tutorialStep >= LEVEL_1_TUTORIAL.length) return;
    const t22 = this.grid[2]?.[2];
    const t32 = this.grid[2]?.[3];
    const t43 = this.grid[3]?.[4];

    if (this.tutorialStep === 0 && t22 && t22.kind === 'pipe' && (t22.rotation === 0 || t22.rotation === 2)) {
      this.tutorialStep = 1;
      this.queueConcept('e2ee');
    }
    if (this.tutorialStep === 1 && t32 && t32.kind === 'e2ee') {
      this.tutorialStep = 2;
    }
    if (this.tutorialStep === 2 && t43 && t43.kind === 'pipe' && t43.rotation === 3) {
      this.tutorialStep = 3;
      this.addFloatingText(4, 3, 'CIRCUIT SECURED!', '#34d399');
      this.cb.onSfx('encrypt', 1.2);
    }
  }

  step(dt: number): void {
    const clamped = Math.min(dt, 0.05);
    this.elapsed += clamped;

    if (this.screen === 'title') {
      for (const tp of this.titlePackets) {
        tp.x += tp.speed * clamped;
        if (tp.x > 1.05) tp.x = -0.05;
      }
      return;
    }

    if (this.screen !== 'playing' || this.paused || this.activeConcept) {
      return;
    }

    // Update tile timers & pulses
    for (let y = 0; y < this.rows; y++) {
      for (let x = 0; x < this.cols; x++) {
        const t = this.grid[y][x];
        if (t.pulse > 0) t.pulse = Math.max(0, t.pulse - clamped * 2.4);
        if (t.quarantineTimer > 0) {
          t.quarantineTimer = Math.max(0, t.quarantineTimer - clamped);
          if (t.quarantineTimer === 0) {
            this.addFloatingText(x, y, 'NODE CLEAN', '#34d399');
          }
        }
        if (t.breached && t.quarantineTimer <= 0) {
          this.breachRisk = Math.min(100, this.breachRisk + clamped * 3.4);
          t.breachTimer += clamped;
          if (t.breachTimer >= 4.2) {
            t.breachTimer = 0;
            this.spreadBreachFrom(x, y);
          }
        }
      }
    }

    // Spawn packets from sources
    this.spawnTimer -= clamped;
    if (this.spawnTimer <= 0) {
      this.spawnTimer = this.level.spawnInterval;
      this.spawnPacketsFromSources();
    }

    // Update packets
    this.updatePackets(clamped);

    // Warrants
    if (this.level.warrantInterval > 0 && this.warrantsFulfilled < this.level.targetWarrants) {
      const activeWarrant = this.warrants.find((w) => !w.fulfilled && !w.expired);
      if (!activeWarrant) {
        this.warrantTimer -= clamped;
        if (this.warrantTimer <= 0) {
          this.warrantTimer = this.level.warrantInterval;
          this.spawnWarrant();
        }
      }
    }
    for (const w of this.warrants) {
      if (!w.fulfilled && !w.expired) {
        w.timeLeft = Math.max(0, w.timeLeft - clamped);
        if (w.timeLeft <= 0) {
          w.expired = true;
          this.breachRisk = Math.min(100, this.breachRisk + 6);
          this.addFloatingText(this.cols / 2, 0.4, `WARRANT ${w.code} EXPIRED`, '#f59e0b');
        }
      }
    }

    // Rogue Interceptors
    if (this.level.interceptorInterval > 0) {
      this.interceptorTimer -= clamped;
      if (this.interceptorTimer <= 0) {
        this.interceptorTimer = this.level.interceptorInterval;
        this.spawnInterceptor();
      }
    }
    this.updateInterceptors(clamped);

    // Particles & floating texts
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.age += clamped;
      ft.y -= clamped * 0.45;
      if (ft.age >= ft.duration) this.floatingTexts.splice(i, 1);
    }
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.age += clamped;
      p.x += p.vx * clamped;
      p.y += p.vy * clamped;
      if (p.age >= p.life) this.particles.splice(i, 1);
    }

    // Check loss / win
    if (this.breachRisk >= 100) {
      this.screen = 'gameover';
      this.outcome = 'loss';
      this.cb.onSfx('fail');
      this.cb.onStateChange();
      return;
    }

    if (
      this.delivered >= this.level.targetDeliveries &&
      this.warrantsFulfilled >= this.level.targetWarrants
    ) {
      this.screen = 'gameover';
      this.outcome = 'win';
      this.score += 300;
      this.cb.onSfx('win');
      this.cb.onLevelComplete(this.level.id, this.score);
      this.cb.onStateChange();
    }
  }

  private spawnPacketsFromSources(): void {
    for (let y = 0; y < this.rows; y++) {
      for (let x = 0; x < this.cols; x++) {
        const t = this.grid[y][x];
        if (t.kind !== 'source' || !t.stream) continue;
        const dir = t.rotation;
        const nx = x + DIR_DX[dir];
        const ny = y + DIR_DY[dir];
        if (nx < 0 || nx >= this.cols || ny < 0 || ny >= this.rows) continue;
        const nextTile = this.grid[ny][nx];
        const opp = OPPOSITE_DIR[dir];
        if (!getTilePorts(nextTile).includes(opp)) continue;

        this.packets.push({
          id: this.nextId++,
          stream: t.stream,
          security: 'plaintext',
          warrantChecked: false,
          tileX: nx,
          tileY: ny,
          prevX: x,
          prevY: y,
          fromDir: opp,
          toDir: this.pickExitDir(nextTile, opp, t.stream),
          progress: 0,
          speed: 1.45,
          alive: true,
        });
      }
    }
  }

  private pickExitDir(tile: Tile, enterDir: Direction, stream: StreamType): Direction {
    const ports = getTilePorts(tile).filter((d) => d !== enterDir);
    if (ports.length === 0) return enterDir;
    if (ports.length === 1) return ports[0];

    // Prefer connected neighbor leading toward matching destination
    let destX = this.cols - 1;
    let destY = tile.y;
    for (let y = 0; y < this.rows; y++) {
      for (let x = 0; x < this.cols; x++) {
        const c = this.grid[y][x];
        if (c.kind === 'dest' && c.stream === stream) {
          destX = x;
          destY = y;
        }
      }
    }

    let bestDir = ports[0];
    let bestScore = -9999;
    for (const d of ports) {
      const nx = tile.x + DIR_DX[d];
      const ny = tile.y + DIR_DY[d];
      if (nx < 0 || nx >= this.cols || ny < 0 || ny >= this.rows) continue;
      const nb = this.grid[ny][nx];
      const connected = getTilePorts(nb).includes(OPPOSITE_DIR[d]);
      const dist = Math.abs(destX - nx) + Math.abs(destY - ny);
      const score = (connected ? 100 : -100) - dist * 5 + (nb.kind === 'dest' && nb.stream === stream ? 200 : 0);
      if (score > bestScore) {
        bestScore = score;
        bestDir = d;
      }
    }
    return bestDir;
  }

  private updatePackets(dt: number): void {
    for (let i = this.packets.length - 1; i >= 0; i--) {
      const pkt = this.packets[i];
      if (!pkt.alive) {
        this.packets.splice(i, 1);
        continue;
      }

      const tile = this.grid[pkt.tileY]?.[pkt.tileX];
      if (!tile || tile.quarantineTimer > 0) {
        pkt.alive = false;
        this.spawnParticles(pkt.tileX, pkt.tileY, '#22d3ee', 4);
        continue;
      }

      // Mid-tile node effects (crossing 0.5)
      const prevProg = pkt.progress;
      pkt.progress += pkt.speed * dt;

      if (prevProg < 0.5 && pkt.progress >= 0.5) {
        this.applyMidTileEffect(pkt, tile);
      }

      if (pkt.progress >= 1.0) {
        if (tile.kind === 'dest') {
          this.handlePacketDelivery(pkt, tile);
          pkt.alive = false;
          continue;
        }

        const nx = pkt.tileX + DIR_DX[pkt.toDir];
        const ny = pkt.tileY + DIR_DY[pkt.toDir];
        const opp = OPPOSITE_DIR[pkt.toDir];
        const nextTile = this.grid[ny]?.[nx];

        if (!nextTile || !getTilePorts(nextTile).includes(opp)) {
          // Dead end
          pkt.alive = false;
          this.spawnParticles(pkt.tileX, pkt.tileY, '#f59e0b', 5);
          continue;
        }

        pkt.prevX = pkt.tileX;
        pkt.prevY = pkt.tileY;
        pkt.tileX = nx;
        pkt.tileY = ny;
        pkt.fromDir = opp;
        pkt.toDir = this.pickExitDir(nextTile, opp, pkt.stream);
        pkt.progress -= 1.0;
      }
    }
  }

  private applyMidTileEffect(pkt: Packet, tile: Tile): void {
    if (tile.kind === 'e2ee') {
      if (pkt.security !== 'encrypted') {
        pkt.security = 'encrypted';
        tile.pulse = 0.7;
        this.cb.onSfx('encrypt', 1.05);
      }
    } else if (tile.kind === 'backdoor') {
      pkt.security = 'backdoored';
      tile.pulse = 0.85;
      // Backdoor clears active warrant quickly... at a huge systemic cost!
      this.tryFulfillWarrant(pkt.stream, tile.x, tile.y, true);
      // Raises anomaly rapidly so Rogue Interceptors exploit it!
      tile.anomaly = Math.min(1, tile.anomaly + 0.38);
      if (tile.anomaly >= 0.95 && !tile.breached) {
        this.triggerBreach(tile.x, tile.y, 'BACKDOOR EXPLOITED!');
      }
    } else if (tile.kind === 'warrant') {
      pkt.warrantChecked = true;
      tile.pulse = 0.75;
      this.tryFulfillWarrant(pkt.stream, tile.x, tile.y, false);
    }

    if (tile.breached && pkt.security !== 'encrypted') {
      this.breachRisk = Math.min(100, this.breachRisk + 5);
      this.addFloatingText(tile.x, tile.y, 'DATA STOLEN!', '#fb7185');
      this.spawnParticles(tile.x, tile.y, '#fb7185', 8);
      pkt.alive = false;
    }
  }

  private tryFulfillWarrant(stream: StreamType, x: number, y: number, viaBackdoor: boolean): void {
    const active = this.warrants.find((w) => !w.fulfilled && !w.expired && w.stream === stream);
    if (!active) return;
    active.fulfilled = true;
    this.warrantsFulfilled++;
    if (viaBackdoor) {
      this.score += 50;
      this.addFloatingText(x, y, 'WARRANT VIA BACKDOOR (RISKY)', '#f97316');
      this.cb.onSfx('backdoor');
    } else {
      this.score += 180;
      this.addFloatingText(x, y, `WARRANT ${active.code} VERIFIED`, '#38bdf8');
      this.spawnParticles(x, y, '#38bdf8', 12);
      this.cb.onSfx('warrant');
    }
    this.cb.onStateChange();
  }

  private handlePacketDelivery(pkt: Packet, tile: Tile): void {
    if (tile.stream && tile.stream !== pkt.stream) {
      this.addFloatingText(tile.x, tile.y, 'WRONG HUB', '#f59e0b');
      return;
    }
    this.delivered++;
    if (pkt.security === 'encrypted') {
      this.encryptedDelivered++;
      this.score += 100;
      this.breachRisk = Math.max(0, this.breachRisk - 1.5);
      this.addFloatingText(tile.x, tile.y, '+100 E2EE', '#34d399');
      this.spawnParticles(tile.x, tile.y, '#34d399', 10);
      this.cb.onSfx('deliver', 1.1);
    } else if (pkt.security === 'backdoored') {
      this.score += 30;
      this.breachRisk = Math.min(100, this.breachRisk + 4);
      this.addFloatingText(tile.x, tile.y, 'BACKDOOR LEAK', '#f97316');
      this.spawnParticles(tile.x, tile.y, '#f97316', 8);
      this.cb.onSfx('deliver', 0.8);
    } else {
      this.score += 45;
      this.addFloatingText(tile.x, tile.y, '+45 PLAINTEXT', '#fbbf24');
      this.spawnParticles(tile.x, tile.y, '#fbbf24', 7);
      this.cb.onSfx('deliver', 0.95);
    }
    this.cb.onStateChange();
  }

  private spawnWarrant(): void {
    const streams = new Set<StreamType>();
    for (let y = 0; y < this.rows; y++) {
      for (let x = 0; x < this.cols; x++) {
        const s = this.grid[y][x].stream;
        if (this.grid[y][x].kind === 'source' && s) streams.add(s);
      }
    }
    const list = Array.from(streams);
    if (list.length === 0) return;
    const stream = list[this.warrantSeq % list.length];
    const code = `#${this.warrantSeq++}`;
    const descMap: Record<StreamType, string> = {
      chat: 'Verify single-account harassment metadata',
      bank: 'Audit flagged wire-transfer metadata',
      medical: 'Verify authorized emergency record request',
    };
    this.warrants.push({
      id: this.nextId++,
      code,
      stream,
      description: descMap[stream],
      timeLeft: 26,
      maxTime: 26,
      fulfilled: false,
      expired: false,
    });
    this.cb.onSfx('warrant', 0.95);
    this.queueConcept('warrant');
    this.cb.onStateChange();
  }

  private spawnInterceptor(): void {
    // Prefer targeting backdoor tiles first, then unencrypted pipes
    const backdoors: Tile[] = [];
    const exposedPipes: Tile[] = [];
    for (let y = 0; y < this.rows; y++) {
      for (let x = 0; x < this.cols; x++) {
        const t = this.grid[y][x];
        if (t.quarantineTimer > 0 || t.breached) continue;
        if (t.kind === 'backdoor') backdoors.push(t);
        else if (t.kind === 'pipe') exposedPipes.push(t);
      }
    }

    let target: Tile | null = null;
    if (backdoors.length > 0) {
      target = backdoors[Math.floor(Math.random() * backdoors.length)];
    } else if (exposedPipes.length > 0) {
      // Pick a pipe that currently has or recently had plaintext traffic, or any pipe
      const plaintextPipe = exposedPipes.find((p) =>
        this.packets.some((pk) => pk.tileX === p.x && pk.tileY === p.y && pk.security !== 'encrypted')
      );
      target = plaintextPipe ?? exposedPipes[Math.floor(Math.random() * exposedPipes.length)];
    }

    if (!target) return;

    this.interceptors.push({
      id: this.nextId++,
      tileX: target.x,
      tileY: target.y,
      targetX: target.x,
      targetY: target.y,
      progress: 0,
      state: 'sniffing',
      timer: 0,
      pulse: 0,
    });

    this.queueConcept('interceptor');
    if (this.level.availableTools.includes('flag')) {
      this.queueConcept('pattern_flag');
    }
    this.cb.onSfx('alert', 0.85);
    this.cb.onStateChange();
  }

  private updateInterceptors(dt: number): void {
    for (let i = this.interceptors.length - 1; i >= 0; i--) {
      const ic = this.interceptors[i];
      if (ic.state === 'neutralized') {
        this.interceptors.splice(i, 1);
        continue;
      }
      ic.pulse += dt * 4;
      const tile = this.grid[ic.tileY]?.[ic.tileX];
      if (!tile || tile.kind === 'empty' || tile.quarantineTimer > 0) {
        ic.state = 'neutralized';
        continue;
      }

      // If tile is E2EE lock, interceptor bounces off!
      if (tile.kind === 'e2ee') {
        this.addFloatingText(tile.x, tile.y, 'BLOCKED BY E2EE!', '#10b981');
        this.spawnParticles(tile.x, tile.y, '#10b981', 10);
        ic.state = 'neutralized';
        continue;
      }

      // If tile has a Pattern Flag, auto-repel!
      if (tile.flagged) {
        this.addFloatingText(tile.x, tile.y, 'FLAG CAUGHT INTRUDER!', '#c084fc');
        this.score += 80;
        ic.state = 'neutralized';
        continue;
      }

      // Check if only encrypted packets are passing here
      const nearbyEncrypted = this.packets.some(
        (p) => p.tileX === tile.x && p.tileY === tile.y && p.security === 'encrypted'
      );
      if (nearbyEncrypted && tile.kind !== 'backdoor') {
        // Encrypted packets resist sniffing!
        ic.timer += dt * 0.25;
        if (ic.timer > 3.5) {
          this.addFloatingText(tile.x, tile.y, 'E2EE RESISTED SNIFF', '#34d399');
          ic.state = 'neutralized';
        }
        continue;
      }

      // Build anomaly faster on backdoors
      const rate = tile.kind === 'backdoor' ? 0.32 : 0.17;
      tile.anomaly = Math.min(1, tile.anomaly + dt * rate);
      if (tile.anomaly >= 1 && !tile.breached) {
        this.triggerBreach(
          tile.x,
          tile.y,
          tile.kind === 'backdoor' ? 'BACKDOOR EXPLOITED!' : 'PIPE BREACHED!'
        );
        ic.state = 'exploiting';
      }
    }
  }

  private triggerBreach(x: number, y: number, label: string): void {
    const tile = this.grid[y]?.[x];
    if (!tile || tile.quarantineTimer > 0) return;
    tile.breached = true;
    tile.breachTimer = 0;
    tile.pulse = 1;
    this.breachRisk = Math.min(100, this.breachRisk + 14);
    this.addFloatingText(x, y, label, '#fb7185');
    this.spawnParticles(x, y, '#e11d48', 16);
    this.cb.onSfx('breach');
    if (this.level.availableTools.includes('quarantine')) {
      this.queueConcept('quarantine');
    }
    this.cb.onStateChange();
  }

  private spreadBreachFrom(x: number, y: number): void {
    const tile = this.grid[y]?.[x];
    if (!tile) return;
    const ports = getTilePorts(tile);
    for (const d of ports) {
      const nx = x + DIR_DX[d];
      const ny = y + DIR_DY[d];
      const nb = this.grid[ny]?.[nx];
      if (!nb || nb.locked || nb.kind === 'empty' || nb.breached || nb.quarantineTimer > 0) continue;
      if (nb.kind === 'e2ee') {
        this.addFloatingText(nx, ny, 'E2EE HALTED SPREAD', '#10b981');
        continue;
      }
      if (getTilePorts(nb).includes(OPPOSITE_DIR[d])) {
        this.triggerBreach(nx, ny, 'BREACH SPREAD!');
        return; // Spread one hop at a time
      }
    }
  }

  private addFloatingText(x: number, y: number, text: string, color: string): void {
    this.floatingTexts.push({
      id: this.nextId++,
      x,
      y,
      text,
      color,
      age: 0,
      duration: 1.5,
    });
  }

  private spawnParticles(x: number, y: number, color: string, count: number): void {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 0.8 + Math.random() * 1.4;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        color,
        size: 2.5 + Math.random() * 2.5,
        age: 0,
        life: 0.45 + Math.random() * 0.25,
      });
    }
  }

  getActiveTutorialStep() {
    if (!this.level.hasTutorial || this.tutorialStep >= LEVEL_1_TUTORIAL.length) return null;
    return LEVEL_1_TUTORIAL[this.tutorialStep];
  }

  getSnapshot(): GameStateSnapshot {
    const lives = Math.max(0, Math.ceil((100 - this.breachRisk) / 20));
    return {
      screen: this.screen,
      outcome: this.outcome,
      level: this.level.id,
      levelName: this.level.name,
      score: Math.round(this.score),
      lives,
      delivered: this.delivered,
      encryptedDelivered: this.encryptedDelivered,
      targetDeliveries: this.level.targetDeliveries,
      warrantsFulfilled: this.warrantsFulfilled,
      targetWarrants: this.level.targetWarrants,
      breachRisk: Math.round(this.breachRisk),
      activeTool: this.activeTool,
      paused: this.paused,
      activeConcept: this.activeConcept,
      tutorialStep: this.tutorialStep,
      player: {
        x: this.selectedTile?.x ?? 0,
        y: this.selectedTile?.y ?? 0,
        selectedTile: this.selectedTile,
      },
    };
  }
}
