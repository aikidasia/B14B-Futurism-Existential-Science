import EventEmitter from 'eventemitter3';
import { TACTICS, TOOL_COSTS, WAVES } from '../data/education';
import {
  FloatingCallout,
  NetworkEdge,
  NetworkNode,
  RippleEffect,
  RumorPacket,
  ScheduledHoax,
  ScreenState,
  TacticType,
  ToolType,
  WaveConfig,
  WaveStats,
} from '../types';

const NODE_NAMES = [
  'Ava', 'Leo', 'Maya', 'Sam', 'Zoe', 'Noah', 'Chloe', 'Eli',
  'Priya', 'Owen', 'Nora', 'Liam', 'Hana', 'Ezra', 'Tessa', 'Milo',
  'Ruby', 'Kai', 'Sora', 'Jude', 'Amara', 'Theo', 'Lina', 'Caleb',
  'Kira', 'Mateo',
];

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface NetworkSimEvents {
  graphRebuilt: () => void;
  concept: (conceptId: string) => void;
  sfx: (key: 'prebunk' | 'ripple' | 'factcheck' | 'infect' | 'alert' | 'click' | 'win' | 'loss') => void;
  waveEnd: (won: boolean, reason: string) => void;
  tutorialChanged: (step: number) => void;
  stateChanged: () => void;
}

export class NetworkSimulation extends EventEmitter<NetworkSimEvents> {
  public screen: ScreenState = 'title';
  public waveIndex = 0; // 0..WAVES.length-1
  public waveConfig: WaveConfig = WAVES[0];
  public paused = false;
  public score = 0;
  public lives = 3;

  public nodes: NetworkNode[] = [];
  public edges: NetworkEdge[] = [];
  public packets: RumorPacket[] = [];
  public ripples: RippleEffect[] = [];
  public callouts: FloatingCallout[] = [];

  public energy = 65;
  public maxEnergy = 120;
  public selectedTool: ToolType = 'prebunk_emotion';

  public waveElapsed = 0;
  public r0 = 0;
  public scheduledHoax: ScheduledHoax | null = null;
  public hoaxesLaunched = 0;

  /** Interactive onboarding tutorial step on Wave 1 (0 = inactive, 1..3 = active) */
  public tutorialStep = 0;
  public tutorialTargetHubId = -1;

  public seenConcepts = new Set<string>();
  public stats: WaveStats = this.createEmptyStats();

  private nextPacketId = 1;
  private nextRippleId = 1;
  private nextCalloutId = 1;
  private rng = mulberry32(1337);
  private ambientTimer = 0;

  constructor() {
    super();
    this.buildGraph(WAVES[0], 101);
  }

  private createEmptyStats(): WaveStats {
    return {
      prebunksDeployed: 0,
      prebunkBlocks: 0,
      prebunkEnergySpent: 0,
      factChecksStarted: 0,
      factChecksCompleted: 0,
      factCheckEnergySpent: 0,
      peakInfectedRatio: 0,
      finalR0: 0,
      totalInfections: 0,
      broadcastsUsed: 0,
    };
  }

  public startWave(waveNumber: number): void {
    const idx = Math.max(0, Math.min(WAVES.length - 1, waveNumber - 1));
    this.waveIndex = idx;
    this.waveConfig = WAVES[idx];
    this.screen = 'playing';
    this.paused = false;
    this.waveElapsed = 0;
    this.hoaxesLaunched = 0;
    this.energy = this.waveConfig.startingEnergy;
    this.selectedTool = this.waveConfig.unlockedTools[0];
    this.packets = [];
    this.ripples = [];
    this.callouts = [];
    this.stats = this.createEmptyStats();

    this.buildGraph(this.waveConfig, 100 + waveNumber * 73);
    this.scheduleNextHoax(this.waveConfig.initialHoaxDelay);
    this.recomputeR0();

    if (waveNumber === 1) {
      this.tutorialStep = 1;
      const firstHub = this.nodes.find((n) => n.isHub);
      this.tutorialTargetHubId = firstHub ? firstHub.id : 0;
      this.emit('tutorialChanged', this.tutorialStep);
    } else {
      this.tutorialStep = 0;
      this.tutorialTargetHubId = -1;
      this.emit('tutorialChanged', 0);
      for (const c of this.waveConfig.introConcepts) {
        this.triggerConceptOnce(c);
      }
    }

    this.emit('stateChanged');
  }

  public triggerConceptOnce(conceptId: string): void {
    if (this.seenConcepts.has(conceptId)) return;
    this.seenConcepts.add(conceptId);
    this.emit('concept', conceptId);
  }

  private buildGraph(cfg: WaveConfig, seed: number): void {
    this.rng = mulberry32(seed);
    this.nodes = [];
    this.edges = [];

    const count = cfg.nodeCount;
    const hubs = cfg.hubCount;

    // Place hubs evenly across the middle zone so they are visually prominent
    const placed: { nx: number; ny: number; isHub: boolean }[] = [];
    for (let h = 0; h < hubs; h++) {
      const frac = hubs === 1 ? 0.5 : (h + 0.5) / hubs;
      const nx = 0.22 + frac * 0.56 + (this.rng() - 0.5) * 0.06;
      const ny = 0.36 + (h % 2 === 0 ? -0.08 : 0.1) + (this.rng() - 0.5) * 0.08;
      placed.push({ nx, ny, isHub: true });
    }

    // Place remaining community nodes with minimum separation so none overlap
    const minDist = count > 20 ? 0.125 : 0.145;
    for (let i = hubs; i < count; i++) {
      let bestX = 0.5;
      let bestY = 0.5;
      let bestMinD = -1;
      for (let attempt = 0; attempt < 55; attempt++) {
        const cx = 0.08 + this.rng() * 0.84;
        const cy = 0.12 + this.rng() * 0.76;
        let dMin = 999;
        for (const p of placed) {
          const dx = (cx - p.nx) * 1.35;
          const dy = cy - p.ny;
          const d = Math.hypot(dx, dy);
          if (d < dMin) dMin = d;
        }
        if (dMin >= minDist) {
          bestX = cx;
          bestY = cy;
          bestMinD = dMin;
          break;
        }
        if (dMin > bestMinD) {
          bestMinD = dMin;
          bestX = cx;
          bestY = cy;
        }
      }
      placed.push({ nx: bestX, ny: bestY, isHub: false });
    }

    // Gentle 8-step repulsion relaxation for clean organic spacing
    for (let iter = 0; iter < 8; iter++) {
      for (let i = 0; i < placed.length; i++) {
        let fx = 0;
        let fy = 0;
        for (let j = 0; j < placed.length; j++) {
          if (i === j) continue;
          const dx = placed[i].nx - placed[j].nx;
          const dy = placed[i].ny - placed[j].ny;
          const dist = Math.hypot(dx * 1.3, dy) + 0.001;
          if (dist < 0.17) {
            const push = (0.17 - dist) * 0.22;
            fx += (dx / dist) * push;
            fy += (dy / dist) * push;
          }
        }
        placed[i].nx = Math.max(0.07, Math.min(0.93, placed[i].nx + fx));
        placed[i].ny = Math.max(0.11, Math.min(0.89, placed[i].ny + fy));
      }
    }

    for (let i = 0; i < placed.length; i++) {
      this.nodes.push({
        id: i,
        label: NODE_NAMES[i % NODE_NAMES.length],
        nx: placed[i].nx,
        ny: placed[i].ny,
        x: 0,
        y: 0,
        isHub: placed[i].isHub,
        degree: 0,
        status: 'susceptible',
        tactic: null,
        factCheckImmunityTimer: 0,
        factCheckProgress: 0,
        spreadTimer: 0,
        pulseTimer: 0,
        blocksCount: 0,
      });
    }

    const edgeSet = new Set<string>();
    const addEdge = (a: number, b: number, closeness: 'close' | 'casual') => {
      if (a === b) return;
      const lo = Math.min(a, b);
      const hi = Math.max(a, b);
      const key = `${lo}-${hi}`;
      if (edgeSet.has(key)) return;
      edgeSet.add(key);
      this.edges.push({
        id: this.edges.length,
        a: lo,
        b: hi,
        closeness,
        activity: 0,
      });
      this.nodes[lo].degree++;
      this.nodes[hi].degree++;
    };

    // Connect each non-hub node to its nearest hub (close friend) + nearest neighbor
    for (let i = hubs; i < this.nodes.length; i++) {
      const n = this.nodes[i];
      // Nearest hub
      let nearestHub = 0;
      let nearestHubDist = Infinity;
      for (let h = 0; h < hubs; h++) {
        const d = Math.hypot(n.nx - this.nodes[h].nx, n.ny - this.nodes[h].ny);
        if (d < nearestHubDist) {
          nearestHubDist = d;
          nearestHub = h;
        }
      }
      addEdge(i, nearestHub, nearestHubDist < 0.28 ? 'close' : 'casual');

      // 1-2 nearest peers
      const peers = this.nodes
        .filter((other) => other.id !== i && other.id !== nearestHub)
        .map((other) => ({
          id: other.id,
          d: Math.hypot(n.nx - other.nx, n.ny - other.ny),
        }))
        .sort((u, v) => u.d - v.d);

      if (peers[0]) {
        addEdge(i, peers[0].id, peers[0].d < 0.22 ? 'close' : 'casual');
      }
      if (peers[1] && peers[1].d < 0.29 && this.rng() < 0.55) {
        addEdge(i, peers[1].id, 'casual');
      }
    }

    // Connect hubs to each other with casual bridge links so rumors can jump communities
    for (let h = 0; h < hubs - 1; h++) {
      addEdge(h, h + 1, 'casual');
    }

    this.emit('graphRebuilt');
  }

  public layoutToRect(left: number, top: number, width: number, height: number): void {
    for (const node of this.nodes) {
      node.x = left + node.nx * width;
      node.y = top + node.ny * height;
    }
  }

  private scheduleNextHoax(delaySeconds: number): void {
    if (this.hoaxesLaunched >= this.waveConfig.totalHoaxBursts) {
      this.scheduledHoax = null;
      return;
    }
    const tactics = this.waveConfig.allowedTactics;
    // Rotate through allowed tactics cleanly so players experience each new tactic right away
    const tactic = tactics[(this.hoaxesLaunched + tactics.length - 1) % tactics.length];
    const headlines = TACTICS[tactic].sampleHeadlines;
    const headline = headlines[this.hoaxesLaunched % headlines.length];

    // Pick a susceptible node (preferring a non-hub on the first burst so hubs can block it, or an unshielded hub later)
    const candidates = this.nodes.filter((n) => n.status === 'susceptible');
    const pool = candidates.length > 0 ? candidates : this.nodes;
    let target: NetworkNode;
    if (this.hoaxesLaunched === 0 && this.waveConfig.waveNumber === 1) {
      // On Wave 1, aim the first hoax at a neighbor of the tutorial hub so players see the rumor hit their shielded hub!
      const hubNeighbors = this.getNeighbors(this.tutorialTargetHubId).filter((nb) => !nb.node.isHub);
      target = hubNeighbors.length > 0 ? hubNeighbors[0].node : pool[0];
    } else {
      target = pool[Math.floor(this.rng() * pool.length)];
    }

    this.scheduledHoax = {
      timeRemaining: delaySeconds,
      tactic,
      targetNodeId: target.id,
      headline,
    };
  }

  public getNeighbors(nodeId: number): { node: NetworkNode; edge: NetworkEdge }[] {
    const out: { node: NetworkNode; edge: NetworkEdge }[] = [];
    for (const edge of this.edges) {
      if (edge.a === nodeId) {
        out.push({ node: this.nodes[edge.b], edge });
      } else if (edge.b === nodeId) {
        out.push({ node: this.nodes[edge.a], edge });
      }
    }
    return out;
  }

  public setTool(tool: ToolType): void {
    if (!this.waveConfig.unlockedTools.includes(tool)) return;
    this.selectedTool = tool;
    this.emit('sfx', 'click');
    this.emit('stateChanged');
  }

  public getToolCost(tool: ToolType): number {
    if (tool === 'factcheck') return TOOL_COSTS.factcheck;
    if (tool === 'broadcast') return TOOL_COSTS.broadcast;
    return TOOL_COSTS.prebunk;
  }

  public deployToolOnNode(nodeId: number): boolean {
    if (this.screen !== 'playing' || this.paused) return false;
    const node = this.nodes[nodeId];
    if (!node) return false;

    // Smart assist: if the player clicks an already-infected node while holding a prebunk tool,
    // gently explain that Fact-Check is needed for already-infected nodes!
    if (this.selectedTool.startsWith('prebunk_')) {
      const tactic = this.selectedTool.replace('prebunk_', '') as TacticType;
      if (node.status === 'infected') {
        this.spawnCallout(node.x, node.y - 24, 'Already infected! Use Fact-Check', '#fb7185');
        this.triggerConceptOnce('factcheck');
        return false;
      }
      if (node.status === 'prebunked' && node.tactic === tactic) {
        this.spawnCallout(node.x, node.y - 24, 'Already shielded!', '#7dd3fc');
        return false;
      }
      if (this.energy < TOOL_COSTS.prebunk) {
        this.spawnCallout(node.x, node.y - 24, 'Need 15 ⚡ Energy', '#fbbf24');
        return false;
      }

      this.energy -= TOOL_COSTS.prebunk;
      node.status = 'prebunked';
      node.tactic = tactic;
      node.pulseTimer = 0.55;
      this.stats.prebunksDeployed++;
      this.stats.prebunkEnergySpent += TOOL_COSTS.prebunk;
      this.score += 15;

      this.spawnRipple(node.x, node.y, node.id, 0x38bdf8, 66, 0.75, 'deploy');
      this.spawnCallout(node.x, node.y - 26, `${TACTICS[tactic].shieldName} Shield!`, '#7dd3fc');
      this.emit('sfx', 'prebunk');

      // Advance Wave 1 interactive tutorial
      if (this.tutorialStep === 1) {
        this.tutorialStep = 2;
        this.emit('tutorialChanged', this.tutorialStep);
      } else if (this.tutorialStep === 2 && this.stats.prebunksDeployed >= 3) {
        this.tutorialStep = 3;
        this.emit('tutorialChanged', this.tutorialStep);
      }

      this.recomputeR0();
      this.emit('stateChanged');
      return true;
    }

    if (this.selectedTool === 'factcheck') {
      if (node.status !== 'infected') {
        this.spawnCallout(node.x, node.y - 24, 'Use on red infected nodes', '#6ee7b7');
        return false;
      }
      if (node.factCheckProgress > 0) {
        this.spawnCallout(node.x, node.y - 24, 'Verifying...', '#6ee7b7');
        return false;
      }
      if (this.energy < TOOL_COSTS.factcheck) {
        this.spawnCallout(node.x, node.y - 24, 'Need 30 ⚡ Energy', '#fbbf24');
        return false;
      }

      this.energy -= TOOL_COSTS.factcheck;
      node.factCheckProgress = 0.01;
      this.stats.factChecksStarted++;
      this.stats.factCheckEnergySpent += TOOL_COSTS.factcheck;
      this.spawnCallout(node.x, node.y - 26, 'Fact-Checking (2.8s)...', '#6ee7b7');
      this.emit('sfx', 'factcheck');
      this.triggerConceptOnce('factcheck');
      this.emit('stateChanged');
      return true;
    }

    if (this.selectedTool === 'broadcast') {
      if (this.energy < TOOL_COSTS.broadcast) {
        this.spawnCallout(node.x, node.y - 24, 'Need 40 ⚡ Energy', '#fbbf24');
        return false;
      }
      this.energy -= TOOL_COSTS.broadcast;
      this.stats.broadcastsUsed++;
      this.stats.prebunkEnergySpent += TOOL_COSTS.broadcast;

      const upcomingTactic: TacticType = this.scheduledHoax?.tactic ?? 'emotion';
      const targets: NetworkNode[] = [];
      if (node.status !== 'infected') targets.push(node);

      const neighbors = this.getNeighbors(node.id)
        .sort((a, b) => (a.edge.closeness === 'close' ? -1 : 1) - (b.edge.closeness === 'close' ? -1 : 1));
      for (const nb of neighbors) {
        if (targets.length >= 4) break;
        if (nb.node.status === 'susceptible' || nb.node.status === 'factchecked') {
          targets.push(nb.node);
        }
      }

      for (const t of targets) {
        t.status = 'prebunked';
        t.tactic = upcomingTactic;
        t.pulseTimer = 0.7;
        this.stats.prebunksDeployed++;
      }

      this.score += 35;
      this.spawnRipple(node.x, node.y, node.id, 0x38bdf8, 150, 1.15, 'broadcast');
      this.spawnCallout(node.x, node.y - 28, `Community Shield ×${targets.length}!`, '#7dd3fc');
      this.emit('sfx', 'ripple');
      this.recomputeR0();
      this.emit('stateChanged');
      return true;
    }

    return false;
  }

  public step(dt: number): void {
    const clampedDt = Math.min(dt, 0.1);

    // Subtle idle ambient ripples on title screen so the network feels alive
    if (this.screen === 'title') {
      this.ambientTimer += clampedDt;
      if (this.ambientTimer >= 1.6 && this.nodes.length > 0) {
        this.ambientTimer = 0;
        const pick = this.nodes[Math.floor(Math.random() * this.nodes.length)];
        this.spawnRipple(pick.x, pick.y, pick.id, 0x38bdf8, 56, 1.1, 'block');
      }
      this.updateEffects(clampedDt);
      return;
    }

    if (this.screen !== 'playing' || this.paused) {
      this.updateEffects(clampedDt * 0.5);
      return;
    }

    this.waveElapsed += clampedDt;
    this.energy = Math.min(this.maxEnergy, this.energy + this.waveConfig.energyPerSecond * clampedDt);

    // Update incoming hoax countdown
    if (this.scheduledHoax) {
      this.scheduledHoax.timeRemaining -= clampedDt;
      if (this.scheduledHoax.timeRemaining <= 0) {
        this.launchScheduledHoax();
      }
    }

    // Update nodes (fact-checking progress, spread timers, immunity timers)
    for (const node of this.nodes) {
      if (node.pulseTimer > 0) node.pulseTimer = Math.max(0, node.pulseTimer - clampedDt);

      if (node.status === 'factchecked' && node.factCheckImmunityTimer > 0) {
        node.factCheckImmunityTimer -= clampedDt;
        if (node.factCheckImmunityTimer <= 0) {
          node.status = 'susceptible';
          node.tactic = null;
        }
      }

      if (node.status === 'infected') {
        // Handle ongoing slow fact-check verification (takes ~2.8s)
        if (node.factCheckProgress > 0) {
          node.factCheckProgress += clampedDt / 2.8;
          if (node.factCheckProgress >= 1) {
            node.factCheckProgress = 0;
            node.status = 'factchecked';
            node.tactic = null;
            node.factCheckImmunityTimer = 14;
            node.pulseTimer = 0.6;
            this.stats.factChecksCompleted++;
            this.score += 20;
            this.spawnRipple(node.x, node.y, node.id, 0x34d399, 64, 0.8, 'factcheck');
            this.spawnCallout(node.x, node.y - 24, 'Fact-Checked ✓', '#6ee7b7');
            this.emit('sfx', 'factcheck');
            continue;
          }
        }

        // Infected nodes transmit rumors along edges — closer friends receive rumors much faster!
        node.spreadTimer -= clampedDt;
        if (node.spreadTimer <= 0) {
          node.spreadTimer = node.factCheckProgress > 0 ? 4.4 : 2.9;
          this.emitRumorFromNode(node);
        }
      }
    }

    // Update edge activity fade
    for (const edge of this.edges) {
      if (edge.activity > 0) {
        edge.activity = Math.max(0, edge.activity - clampedDt * 1.4);
      }
    }

    // Move rumor packets along edges
    for (let i = this.packets.length - 1; i >= 0; i--) {
      const p = this.packets[i];
      p.progress += p.speed * clampedDt;
      const edge = this.edges[p.edgeId];
      if (edge) edge.activity = Math.max(edge.activity, 0.75);

      if (p.progress >= 1) {
        this.packets.splice(i, 1);
        this.resolvePacketArrival(p);
      }
    }

    this.updateEffects(clampedDt);
    this.recomputeR0();

    // Check peak infected & fail/win conditions
    const infectedRatio = this.getInfectedRatio();
    if (infectedRatio > this.stats.peakInfectedRatio) {
      this.stats.peakInfectedRatio = infectedRatio;
    }

    if (infectedRatio >= this.waveConfig.maxInfectedFailRatio) {
      this.finishWave(false, 'The viral hoax overwhelmed over 60% of the network!');
      return;
    }

    // Early victory if all hoax bursts have arrived and zero infections or packets remain
    const activeInfections = this.getInfectedCount();
    if (
      this.hoaxesLaunched >= this.waveConfig.totalHoaxBursts &&
      !this.scheduledHoax &&
      activeInfections === 0 &&
      this.packets.length === 0
    ) {
      this.score += 120;
      this.finishWave(true, 'Every viral hoax was stopped cold — R0 dropped to 0.0!');
      return;
    }

    if (this.waveElapsed >= this.waveConfig.durationSeconds) {
      const won = infectedRatio <= this.waveConfig.maxInfectedWinRatio && this.r0 < 1.05;
      if (won) {
        this.score += 100;
        this.finishWave(
          true,
          `Great work! You kept infections low (${Math.round(infectedRatio * 100)}%) and pushed R0 to ${this.r0.toFixed(1)}.`,
        );
      } else {
        this.finishWave(
          false,
          `R0 stayed at ${this.r0.toFixed(1)} with ${Math.round(infectedRatio * 100)}% infected. Try prebunking bright Hub nodes earlier!`,
        );
      }
    }
  }

  private launchScheduledHoax(): void {
    if (!this.scheduledHoax) return;
    const hoax = this.scheduledHoax;
    this.hoaxesLaunched++;
    this.emit('sfx', 'alert');

    const target = this.nodes[hoax.targetNodeId];
    if (target) {
      if (target.status === 'prebunked' && target.tactic === hoax.tactic) {
        this.handlePrebunkBlock(target, hoax.tactic);
      } else {
        this.infectNode(target, hoax.tactic, true);
      }
    }

    // Trigger R0 explanation on first real outbreak
    if (this.hoaxesLaunched === 1) {
      this.triggerConceptOnce('r0');
    }

    // Schedule next hoax burst if remaining
    if (this.hoaxesLaunched < this.waveConfig.totalHoaxBursts) {
      this.scheduleNextHoax(this.waveConfig.hoaxInterval);
    } else {
      this.scheduledHoax = null;
    }
    this.emit('stateChanged');
  }

  private emitRumorFromNode(source: NetworkNode): void {
    const tactic = source.tactic ?? 'emotion';
    const neighbors = this.getNeighbors(source.id).filter(
      (nb) => nb.node.status !== 'infected',
    );
    if (neighbors.length === 0) return;

    // Sort so closest friends are prioritized first!
    neighbors.sort((a, b) => (a.edge.closeness === 'close' ? -1 : 1) - (b.edge.closeness === 'close' ? -1 : 1));
    const maxSends = source.isHub ? 2 : 1;
    let sent = 0;

    for (const nb of neighbors) {
      if (sent >= maxSends) break;
      // Avoid duplicate packets already in flight on the same edge
      const alreadyInFlight = this.packets.some(
        (p) => p.fromId === source.id && p.toId === nb.node.id,
      );
      if (alreadyInFlight) continue;

      // Close friends transmit 2.2x faster than casual connections
      const speed = nb.edge.closeness === 'close' ? 0.62 : 0.28;
      this.packets.push({
        id: this.nextPacketId++,
        fromId: source.id,
        toId: nb.node.id,
        edgeId: nb.edge.id,
        tactic,
        progress: 0,
        speed,
      });
      sent++;
    }
  }

  private resolvePacketArrival(packet: RumorPacket): void {
    const target = this.nodes[packet.toId];
    if (!target || target.status === 'infected') return;

    // 1. Matching Prebunk Shield -> Calming Blue Ripple Block!
    if (target.status === 'prebunked' && target.tactic === packet.tactic) {
      this.handlePrebunkBlock(target, packet.tactic);
      return;
    }

    // 2. Mismatched Prebunk Shield -> Partial resistance (50% chance to resist)
    if (target.status === 'prebunked' && target.tactic !== packet.tactic) {
      if (this.rng() < 0.45) {
        this.spawnRipple(target.x, target.y, target.id, 0x38bdf8, 54, 0.7, 'block');
        this.spawnCallout(target.x, target.y - 24, 'Resisted (wrong shield)', '#93c5fd');
        return;
      }
      this.spawnCallout(target.x, target.y - 24, `Need ${TACTICS[packet.tactic].shieldName}!`, '#fbbf24');
      this.infectNode(target, packet.tactic, false);
      return;
    }

    // 3. Recently Fact-Checked -> temporary immunity blocks it softly
    if (target.status === 'factchecked') {
      this.spawnRipple(target.x, target.y, target.id, 0x34d399, 48, 0.65, 'factcheck');
      return;
    }

    // 4. Susceptible -> gets infected!
    this.infectNode(target, packet.tactic, false);
  }

  private handlePrebunkBlock(node: NetworkNode, tactic: TacticType): void {
    node.blocksCount++;
    node.pulseTimer = 0.65;
    this.stats.prebunkBlocks++;
    this.energy = Math.min(this.maxEnergy, this.energy + 6);
    this.score += 30;

    // Gentle calming blue ripple effect!
    this.spawnRipple(node.x, node.y, node.id, 0x38bdf8, 96, 1.05, 'block');
    this.spawnCallout(node.x, node.y - 26, 'Prebunk Blocked! +6 ⚡', '#7dd3fc');
    this.emit('sfx', 'ripple');

    if (this.tutorialStep > 0 && this.tutorialStep < 3) {
      this.tutorialStep = 3;
      this.emit('tutorialChanged', this.tutorialStep);
    }

    // Wave 3+ Source Verification: blocking a hoax shares a mini-shield with 1 unprotected close friend!
    if (this.waveConfig.hasSourceVerification) {
      const friend = this.getNeighbors(node.id).find(
        (nb) => nb.node.status === 'susceptible',
      );
      if (friend) {
        friend.node.status = 'prebunked';
        friend.node.tactic = tactic;
        friend.node.pulseTimer = 0.55;
        this.spawnRipple(friend.node.x, friend.node.y, friend.node.id, 0x7dd3fc, 58, 0.75, 'deploy');
        this.spawnCallout(friend.node.x, friend.node.y - 24, 'Friend Tip Shield!', '#bae6fd');
      }
    }
  }

  private infectNode(node: NetworkNode, tactic: TacticType, isPatientZero: boolean): void {
    node.status = 'infected';
    node.tactic = tactic;
    node.factCheckProgress = 0;
    node.spreadTimer = isPatientZero ? 1.5 : 2.3;
    node.pulseTimer = 0.5;
    this.stats.totalInfections++;

    this.spawnRipple(node.x, node.y, node.id, TACTICS[tactic].colorNum, 58, 0.65, 'infect');
    this.spawnCallout(
      node.x,
      node.y - 24,
      isPatientZero ? `Hoax Landed: ${TACTICS[tactic].shortName}!` : 'Reshared!',
      TACTICS[tactic].colorHex,
    );
    this.emit('sfx', 'infect');

    // Teach Fact-Checking as soon as the first node is infected in Wave 1
    if (this.stats.totalInfections === 1 && this.waveConfig.waveNumber === 1) {
      this.triggerConceptOnce('factcheck');
    }
  }

  private recomputeR0(): void {
    const infected = this.nodes.filter((n) => n.status === 'infected');
    if (infected.length === 0) {
      // Show potential R0 based on unshielded network vulnerability before/between outbreaks
      const susceptibleRatio =
        this.nodes.filter((n) => n.status === 'susceptible').length / Math.max(1, this.nodes.length);
      this.r0 = this.hoaxesLaunched === 0 ? Number((susceptibleRatio * 2.4).toFixed(2)) : 0;
      return;
    }

    let totalExpectedSecondary = 0;
    for (const inf of infected) {
      const neighbors = this.getNeighbors(inf.id);
      let nodeR = 0;
      for (const nb of neighbors) {
        if (nb.node.status === 'susceptible') {
          nodeR += nb.edge.closeness === 'close' ? 1.15 : 0.55;
        } else if (nb.node.status === 'prebunked' && nb.node.tactic !== inf.tactic) {
          nodeR += 0.25;
        }
      }
      // If actively being fact-checked, its effective spread drops
      if (inf.factCheckProgress > 0) nodeR *= 0.55;
      totalExpectedSecondary += nodeR;
    }

    this.r0 = Number((totalExpectedSecondary / infected.length).toFixed(2));
  }

  private finishWave(won: boolean, reason: string): void {
    this.stats.finalR0 = this.r0;
    this.paused = true;
    this.tutorialStep = 0;
    this.emit('tutorialChanged', 0);

    if (won) {
      this.screen = 'summary';
      this.emit('sfx', 'win');
    } else {
      this.lives = Math.max(0, this.lives - 1);
      this.screen = this.lives > 0 ? 'summary' : 'gameover';
      this.emit('sfx', 'loss');
    }
    this.emit('waveEnd', won, reason);
    this.emit('stateChanged');
  }

  private updateEffects(dt: number): void {
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      this.ripples[i].age += dt;
      if (this.ripples[i].age >= this.ripples[i].duration) {
        this.ripples.splice(i, 1);
      }
    }
    for (let i = this.callouts.length - 1; i >= 0; i--) {
      this.callouts[i].age += dt;
      this.callouts[i].y -= dt * 22;
      if (this.callouts[i].age >= this.callouts[i].duration) {
        this.callouts.splice(i, 1);
      }
    }
  }

  private spawnRipple(
    x: number,
    y: number,
    nodeId: number,
    color: number,
    maxRadius: number,
    duration: number,
    kind: RippleEffect['kind'],
  ): void {
    if (this.ripples.length > 28) this.ripples.shift();
    this.ripples.push({
      id: this.nextRippleId++,
      x,
      y,
      nodeId,
      color,
      age: 0,
      duration,
      maxRadius,
      kind,
    });
  }

  private spawnCallout(x: number, y: number, text: string, color: string): void {
    if (this.callouts.length > 10) this.callouts.shift();
    this.callouts.push({
      id: this.nextCalloutId++,
      x,
      y,
      text,
      color,
      age: 0,
      duration: 1.45,
    });
  }

  public getInfectedCount(): number {
    return this.nodes.filter((n) => n.status === 'infected').length;
  }

  public getInfectedRatio(): number {
    return this.getInfectedCount() / Math.max(1, this.nodes.length);
  }

  public getPrebunkedCount(): number {
    return this.nodes.filter((n) => n.status === 'prebunked').length;
  }
}
