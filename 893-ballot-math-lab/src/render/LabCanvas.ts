import {
  AlgorithmId,
  AlgorithmResult,
  CandidateId,
  CandidateSpec,
  ScenarioSpec,
  Voter,
} from '../types';

const CANDIDATES: CandidateId[] = ['A', 'B', 'C', 'D'];

interface FlowArc {
  x0: number;
  y0: number;
  cx: number;
  cy: number;
  x1: number;
  y1: number;
  color: string;
  progress: number;
  speed: number;
  delay: number;
  width: number;
}

interface Sparkle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  rot: number;
  vrot: number;
}

interface VoterVisual {
  id: number;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  color: string;
  radius: number;
  targetRadius: number;
  alpha: number;
  targetAlpha: number;
  inAssembly: boolean;
  pulsePhase: number;
}

export interface CanvasCallbacks {
  onSound: (
    sfx: 'whoosh' | 'eliminate' | 'assembly' | 'winner' | 'consensus' | 'click'
  ) => void;
  onAnimationComplete: (result: AlgorithmResult) => void;
  onStatusBanner: (text: string) => void;
}

interface BarRect {
  id: CandidateId;
  x: number;
  y: number;
  w: number;
  h: number;
  cx: number;
  topY: number;
}

export class LabCanvas {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 800;
  private height = 560;
  private dpr = 1;

  private scenario: ScenarioSpec;
  private voters: Voter[] = [];
  private voterVisuals: Map<number, VoterVisual> = new Map();
  private hoveredVoterId: number | null = null;
  private pointerX = 0;
  private pointerY = 0;

  // Displayed bar values (smoothly animated)
  private displayCounts: Record<CandidateId, number> = { A: 0, B: 0, C: 0, D: 0 };
  private targetCounts: Record<CandidateId, number> = { A: 0, B: 0, C: 0, D: 0 };
  private maxCount = 100;
  private eliminatedSet: Set<CandidateId> = new Set();
  private winnerId: CandidateId | null = null;
  private activeAlgo: AlgorithmId = 'fptp';

  // Balance scale fulcrum physics (-1 = heavy polarization, +1 = high consensus)
  private fulcrumTilt = 0;
  private fulcrumVel = 0;
  private targetTilt = 0;
  private displayedRegret = 0;
  private displayedConsensus = 50;

  // Animation timeline state
  private activeResult: AlgorithmResult | null = null;
  private animStage = 0;
  private animTimer = 0;
  private isAnimating = false;
  private completedCallbackFired = false;
  private time = 0;

  // Visual effects
  private arcs: FlowArc[] = [];
  private sparkles: Sparkle[] = [];
  private assemblyRingAlpha = 0;
  private targetAssemblyRingAlpha = 0;
  private assemblyMemberIds: number[] = [];
  private assemblyChoices: Record<number, CandidateId> = {};
  private statusText = 'Tap "Run Tally" to test this voting rule on 100 voters';

  private callbacks: CanvasCallbacks;
  private barRects: Record<CandidateId, BarRect> = {} as Record<CandidateId, BarRect>;
  private fieldRect = { x: 24, y: 100, w: 750, h: 260 };

  constructor(
    canvas: HTMLCanvasElement,
    scenario: ScenarioSpec,
    voters: Voter[],
    callbacks: CanvasCallbacks
  ) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not acquire 2D canvas context');
    }
    this.ctx = ctx;
    this.scenario = scenario;
    this.callbacks = callbacks;

    this.resize();
    this.setElectorate(scenario, voters);
    this.bindPointerEvents();

    if (typeof ResizeObserver !== 'undefined' && this.canvas.parentElement) {
      const ro = new ResizeObserver(() => this.resize());
      ro.observe(this.canvas.parentElement);
    }
  }

  private bindPointerEvents(): void {
    const updateHover = (clientX: number, clientY: number) => {
      const rect = this.canvas.getBoundingClientRect();
      this.pointerX = clientX - rect.left;
      this.pointerY = clientY - rect.top;

      let closestId: number | null = null;
      let bestDistSq = 22 * 22;
      for (const vv of this.voterVisuals.values()) {
        const dx = vv.x - this.pointerX;
        const dy = vv.y - this.pointerY;
        const d2 = dx * dx + dy * dy;
        if (d2 < bestDistSq) {
          bestDistSq = d2;
          closestId = vv.id;
        }
      }
      this.hoveredVoterId = closestId;
    };

    this.canvas.addEventListener('pointermove', (e) => {
      updateHover(e.clientX, e.clientY);
    });
    this.canvas.addEventListener('pointerdown', (e) => {
      updateHover(e.clientX, e.clientY);
      if (this.hoveredVoterId !== null) {
        this.callbacks.onSound('click');
      }
    });
    this.canvas.addEventListener('pointerleave', () => {
      this.hoveredVoterId = null;
    });
  }

  public resize(): void {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const rect = parent.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;

    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.round(rect.width);
    this.height = Math.round(rect.height);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);

    this.computeLayout();
    this.repositionVoters(true);
  }

  private computeLayout(): void {
    const padX = Math.max(14, Math.min(26, this.width * 0.03));
    const compact = this.height < 420;
    const topZoneH = compact ? 64 : 84;
    const barZoneH = compact ? 116 : Math.min(168, Math.max(132, this.height * 0.28));

    this.fieldRect = {
      x: padX,
      y: topZoneH + 6,
      w: this.width - padX * 2,
      h: Math.max(100, this.height - topZoneH - barZoneH - 22),
    };

    const barTop = this.fieldRect.y + this.fieldRect.h + 12;
    const barGap = Math.max(8, Math.min(18, this.width * 0.02));
    const totalW = this.width - padX * 2;
    const barW = (totalW - barGap * 3) / 4;
    const barH = Math.max(84, this.height - barTop - 10);

    CANDIDATES.forEach((id, idx) => {
      const x = padX + idx * (barW + barGap);
      this.barRects[id] = {
        id,
        x,
        y: barTop,
        w: barW,
        h: barH,
        cx: x + barW / 2,
        topY: barTop,
      };
    });
  }

  private candidateById(id: CandidateId): CandidateSpec {
    return this.scenario.candidates.find((c) => c.id === id) || this.scenario.candidates[0];
  }

  public setElectorate(scenario: ScenarioSpec, voters: Voter[]): void {
    this.scenario = scenario;
    this.voters = voters;
    this.activeResult = null;
    this.isAnimating = false;
    this.winnerId = null;
    this.eliminatedSet.clear();
    this.arcs = [];
    this.sparkles = [];
    this.targetAssemblyRingAlpha = 0;
    this.assemblyMemberIds = [];
    this.assemblyChoices = {};
    this.maxCount = voters.length;
    this.targetTilt = 0;
    this.displayedRegret = 0;
    this.displayedConsensus = 50;

    // Show initial 1st-choice preview gently (zeroed bars until run)
    this.targetCounts = { A: 0, B: 0, C: 0, D: 0 };
    this.displayCounts = { A: 0, B: 0, C: 0, D: 0 };

    this.voterVisuals.clear();
    const baseRadius = Math.max(4.2, Math.min(7.5, Math.min(this.fieldRect.w, this.fieldRect.h) * 0.024));
    const padTop = 24;
    const usableH = Math.max(40, this.fieldRect.h - padTop - 8);
    for (const v of voters) {
      const fx = this.fieldRect.x + v.homeX * this.fieldRect.w;
      const fy = this.fieldRect.y + padTop + v.homeY * usableH;
      const c = this.candidateById(v.ranking[0]);
      this.voterVisuals.set(v.id, {
        id: v.id,
        x: fx,
        y: fy,
        targetX: fx,
        targetY: fy,
        color: c.color,
        radius: baseRadius,
        targetRadius: baseRadius,
        alpha: 0.94,
        targetAlpha: 0.94,
        inAssembly: false,
        pulsePhase: (v.id * 0.618) % (Math.PI * 2),
      });
    }

    this.statusText = '100 voters ready • Tap "Run Pick One" to see the ballot math!';
    this.callbacks.onStatusBanner(this.statusText);
  }

  private repositionVoters(snap: boolean): void {
    const baseRadius = Math.max(4.2, Math.min(7.5, Math.min(this.fieldRect.w, this.fieldRect.h) * 0.024));
    const padTop = 24;
    const usableH = Math.max(40, this.fieldRect.h - padTop - 8);
    const cx = this.fieldRect.x + this.fieldRect.w * 0.5;
    const cy = this.fieldRect.y + padTop + usableH * 0.5;
    const ringR = Math.min(this.fieldRect.w * 0.24, usableH * 0.4);

    for (const v of this.voters) {
      const vv = this.voterVisuals.get(v.id);
      if (!vv) continue;

      if (vv.inAssembly && this.assemblyMemberIds.length > 0) {
        const idx = this.assemblyMemberIds.indexOf(v.id);
        const angle = (idx / this.assemblyMemberIds.length) * Math.PI * 2 - Math.PI / 2;
        vv.targetX = cx + Math.cos(angle) * ringR;
        vv.targetY = cy + Math.sin(angle) * ringR;
        vv.targetRadius = baseRadius * 1.45;
      } else {
        vv.targetX = this.fieldRect.x + v.homeX * this.fieldRect.w;
        vv.targetY = this.fieldRect.y + padTop + v.homeY * usableH;
        vv.targetRadius = baseRadius;
      }

      if (snap) {
        vv.x = vv.targetX;
        vv.y = vv.targetY;
        vv.radius = vv.targetRadius;
      }
    }
  }

  public previewAlgorithm(algo: AlgorithmId): void {
    this.activeAlgo = algo;
    if (!this.isAnimating) {
      this.targetAssemblyRingAlpha = algo === 'assembly' && this.assemblyMemberIds.length > 0 ? 1 : 0;
    }
  }

  public startAlgorithmAnimation(result: AlgorithmResult): void {
    this.activeAlgo = result.algorithm;
    this.activeResult = result;
    this.isAnimating = true;
    this.completedCallbackFired = false;
    this.animStage = 0;
    this.animTimer = 0;
    this.winnerId = null;
    this.eliminatedSet.clear();
    this.arcs = [];
    this.sparkles = [];
    this.maxCount = result.maxCount;
    this.targetCounts = { A: 0, B: 0, C: 0, D: 0 };
    this.targetAssemblyRingAlpha = 0;
    this.assemblyMemberIds = [];
    this.assemblyChoices = {};

    // Reset voter positions & colors to 1st choice
    for (const v of this.voters) {
      const vv = this.voterVisuals.get(v.id);
      if (!vv) continue;
      vv.inAssembly = false;
      vv.targetAlpha = 0.94;
      vv.color = this.candidateById(v.ranking[0]).color;
    }
    this.repositionVoters(false);

    // Kick off stage 0 immediately
    this.enterStage(0);
  }

  /** Fast-forward any running animation (used by deterministic sim or skip) */
  public finishAnimationNow(): void {
    if (!this.activeResult || !this.isAnimating) return;
    const res = this.activeResult;
    this.targetCounts = { ...res.finalCounts };
    this.displayCounts = { ...res.finalCounts };
    this.winnerId = res.winnerId;

    if (res.algorithm === 'rcv' && res.rcvRounds) {
      this.eliminatedSet.clear();
      for (const r of res.rcvRounds) {
        if (r.eliminated) this.eliminatedSet.add(r.eliminated);
      }
      const lastRound = res.rcvRounds[res.rcvRounds.length - 1];
      for (const v of this.voters) {
        const vv = this.voterVisuals.get(v.id);
        if (!vv) continue;
        const activePick = v.ranking.find((c) => lastRound.activeCandidates.includes(c)) || v.ranking[0];
        vv.color = this.candidateById(activePick).color;
      }
    } else if (res.algorithm === 'assembly' && res.assemblyMemberIds && res.assemblyPhases) {
      this.assemblyMemberIds = [...res.assemblyMemberIds];
      const lastPhase = res.assemblyPhases[res.assemblyPhases.length - 1];
      this.assemblyChoices = { ...lastPhase.memberChoices };
      this.targetAssemblyRingAlpha = 1;
      this.assemblyRingAlpha = 1;
      for (const v of this.voters) {
        const vv = this.voterVisuals.get(v.id);
        if (!vv) continue;
        vv.inAssembly = this.assemblyMemberIds.includes(v.id);
        vv.targetAlpha = vv.inAssembly ? 1 : 0.22;
        vv.alpha = vv.targetAlpha;
        if (vv.inAssembly && this.assemblyChoices[v.id]) {
          vv.color = this.candidateById(this.assemblyChoices[v.id]).color;
        }
      }
      this.repositionVoters(true);
    }

    this.applyFulcrumResult(res);
    this.isAnimating = false;
    this.arcs = [];
    this.fireCompletion(res);
  }

  private enterStage(stage: number): void {
    const res = this.activeResult;
    if (!res) return;
    this.animStage = stage;
    this.animTimer = 0;

    if (res.algorithm === 'fptp') {
      if (stage === 0) {
        this.statusText = 'First-Past-The-Post: Each voter casts 1 single ballot...';
        this.callbacks.onStatusBanner(this.statusText);
        this.callbacks.onSound('whoosh');
        this.spawnVoterToBarArcs((v) => [v.ranking[0]], 0.9);
        this.targetCounts = { ...res.finalCounts };
      } else {
        this.completeWithWinner(res);
      }
      return;
    }

    if (res.algorithm === 'approval') {
      if (stage === 0) {
        this.statusText = 'Approval Voting: Voters check EVERY option they find acceptable!';
        this.callbacks.onStatusBanner(this.statusText);
        this.callbacks.onSound('whoosh');
        this.spawnVoterToBarArcs((v) => v.approvals, 1.15);
        this.targetCounts = { ...res.finalCounts };
      } else {
        this.completeWithWinner(res);
      }
      return;
    }

    if (res.algorithm === 'rcv' && res.rcvRounds) {
      const roundIdx = Math.floor(stage / 2);
      const isTransferSubstage = stage % 2 === 1;
      const round = res.rcvRounds[roundIdx];

      if (!round) {
        this.completeWithWinner(res);
        return;
      }

      if (!isTransferSubstage) {
        // Show current round tally
        this.targetCounts = { ...round.counts };
        if (round.majorityReached) {
          const wName = this.candidateById(round.leader).shortName;
          this.statusText = `Round ${round.roundNumber}: ${wName} crosses 50% majority!`;
          this.callbacks.onStatusBanner(this.statusText);
          this.completeWithWinner(res);
        } else {
          this.statusText = `Round ${round.roundNumber}: Nobody reached 50% yet. Lowest option is eliminated...`;
          this.callbacks.onStatusBanner(this.statusText);
          if (roundIdx === 0) {
            this.callbacks.onSound('whoosh');
            this.spawnVoterToBarArcs((v) => [v.ranking[0]], 0.75);
          }
        }
      } else if (round.eliminated) {
        // Elimination + ballot cascade transfer!
        const elimSpec = this.candidateById(round.eliminated);
        this.eliminatedSet.add(round.eliminated);
        this.statusText = `${elimSpec.shortName} eliminated → ${round.transfers.length} ballots cascade to 2nd choices!`;
        this.callbacks.onStatusBanner(this.statusText);
        this.callbacks.onSound('eliminate');
        this.callbacks.onSound('whoosh');

        // Spawn bold curved transfer ribbons from eliminated bar to destination bars
        const fromRect = this.barRects[round.eliminated];
        round.transfers.forEach((tr, i) => {
          const toRect = this.barRects[tr.to];
          const toSpec = this.candidateById(tr.to);
          const midX = (fromRect.cx + toRect.cx) * 0.5;
          const arcLift = Math.min(115, 48 + Math.abs(toRect.cx - fromRect.cx) * 0.25);
          this.arcs.push({
            x0: fromRect.cx + (Math.random() - 0.5) * fromRect.w * 0.35,
            y0: fromRect.y + 18,
            cx: midX,
            cy: Math.min(fromRect.y, toRect.y) - arcLift,
            x1: toRect.cx + (Math.random() - 0.5) * toRect.w * 0.35,
            y1: toRect.y + 18,
            color: toSpec.color,
            progress: 0,
            speed: 1.35 + Math.random() * 0.35,
            delay: (i / Math.max(1, round.transfers.length)) * 0.32,
            width: 3.2,
          });

          // Update voter dot color to their transferred choice
          const vv = this.voterVisuals.get(tr.voterId);
          if (vv) {
            vv.color = toSpec.color;
          }
        });
      }
      return;
    }

    if (res.algorithm === 'assembly' && res.assemblyPhases && res.assemblyMemberIds) {
      const phase = res.assemblyPhases[stage];
      if (!phase) {
        this.completeWithWinner(res);
        return;
      }

      this.assemblyMemberIds = [...res.assemblyMemberIds];
      this.assemblyChoices = { ...phase.memberChoices };
      this.targetAssemblyRingAlpha = 1;
      this.targetCounts = { ...phase.counts };
      this.statusText = `${phase.title}: ${phase.description}`;
      this.callbacks.onStatusBanner(this.statusText);

      if (stage === 0) {
        this.callbacks.onSound('assembly');
      } else {
        this.callbacks.onSound('whoosh');
      }

      for (const v of this.voters) {
        const vv = this.voterVisuals.get(v.id);
        if (!vv) continue;
        vv.inAssembly = this.assemblyMemberIds.includes(v.id);
        vv.targetAlpha = vv.inAssembly ? 1 : 0.22;
        if (vv.inAssembly && this.assemblyChoices[v.id]) {
          vv.color = this.candidateById(this.assemblyChoices[v.id]).color;
        }
      }
      this.repositionVoters(false);
    }
  }

  private spawnVoterToBarArcs(
    picksForVoter: (v: Voter) => CandidateId[],
    durationScale: number
  ): void {
    this.arcs = [];
    // Sample up to 80 crisp arcs so animation feels lively without clutter
    const step = this.voters.length > 60 ? 2 : 1;
    for (let i = 0; i < this.voters.length; i += step) {
      const v = this.voters[i];
      const vv = this.voterVisuals.get(v.id);
      if (!vv) continue;
      const picks = picksForVoter(v);
      for (const candId of picks) {
        const br = this.barRects[candId];
        const spec = this.candidateById(candId);
        this.arcs.push({
          x0: vv.x,
          y0: vv.y,
          cx: (vv.x + br.cx) * 0.5,
          cy: Math.min(vv.y, br.y) - 24,
          x1: br.cx + (Math.random() - 0.5) * br.w * 0.4,
          y1: br.y + 14,
          color: spec.color,
          progress: 0,
          speed: (1.45 + Math.random() * 0.4) / durationScale,
          delay: Math.random() * 0.35,
          width: picks.length > 1 ? 1.8 : 2.3,
        });
      }
    }
  }

  private completeWithWinner(res: AlgorithmResult): void {
    this.winnerId = res.winnerId;
    this.targetCounts = { ...res.finalCounts };
    this.isAnimating = false;
    this.applyFulcrumResult(res);

    const wSpec = this.candidateById(res.winnerId);
    this.statusText = `Winner: ${wSpec.icon} ${wSpec.name} (${res.winningMetricPct}%) — ${res.takeaway}`;
    this.callbacks.onStatusBanner(this.statusText);

    if (res.consensusScore >= 68) {
      this.callbacks.onSound('consensus');
      this.spawnSparkles(this.barRects[res.winnerId], wSpec.color, 26);
    } else {
      this.callbacks.onSound('winner');
      this.spawnSparkles(this.barRects[res.winnerId], wSpec.color, 12);
    }

    this.fireCompletion(res);
  }

  private applyFulcrumResult(res: AlgorithmResult): void {
    this.displayedRegret = res.voterRegret;
    this.displayedConsensus = res.consensusScore;
    // Tilt in [-1, 1]: high polarization tilts left (-), high consensus tilts right (+)
    const balance = (res.consensusScore - res.polarizationScore) / 100;
    this.targetTilt = Math.max(-1, Math.min(1, balance * 1.15));
  }

  private spawnSparkles(bar: BarRect, color: string, count: number): void {
    const palette = [color, '#E6A832', '#43BC93', '#57A8E8', '#9A84E8'];
    for (let i = 0; i < count; i++) {
      const angle = -Math.PI * (0.15 + Math.random() * 0.7);
      const speed = 70 + Math.random() * 140;
      this.sparkles.push({
        x: bar.cx + (Math.random() - 0.5) * bar.w * 0.6,
        y: bar.y + 12,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 35,
        size: 3.5 + Math.random() * 4,
        color: palette[i % palette.length],
        life: 0,
        maxLife: 0.9 + Math.random() * 0.6,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 6,
      });
    }
  }

  private fireCompletion(res: AlgorithmResult): void {
    if (!this.completedCallbackFired) {
      this.completedCallbackFired = true;
      this.callbacks.onAnimationComplete(res);
    }
  }

  public update(dt: number): void {
    const clampedDt = Math.min(dt, 0.05);
    this.time += clampedDt;

    // Smoothly animate tally bars
    for (const id of CANDIDATES) {
      const diff = this.targetCounts[id] - this.displayCounts[id];
      this.displayCounts[id] += diff * Math.min(1, clampedDt * 8.5);
    }

    // Spring physics for the Balance Scale Fulcrum
    const springK = 26;
    const damping = 6.2;
    const acc = (this.targetTilt - this.fulcrumTilt) * springK - this.fulcrumVel * damping;
    this.fulcrumVel += acc * clampedDt;
    this.fulcrumTilt += this.fulcrumVel * clampedDt;

    // Assembly ring alpha
    this.assemblyRingAlpha +=
      (this.targetAssemblyRingAlpha - this.assemblyRingAlpha) *
      Math.min(1, clampedDt * 6);

    // Move voter dots smoothly
    const lerp = Math.min(1, clampedDt * 7);
    for (const vv of this.voterVisuals.values()) {
      vv.x += (vv.targetX - vv.x) * lerp;
      vv.y += (vv.targetY - vv.y) * lerp;
      vv.radius += (vv.targetRadius - vv.radius) * lerp;
      vv.alpha += (vv.targetAlpha - vv.alpha) * lerp;
    }

    // Update ballot flow arcs
    for (let i = this.arcs.length - 1; i >= 0; i--) {
      const a = this.arcs[i];
      if (a.delay > 0) {
        a.delay -= clampedDt;
        continue;
      }
      a.progress += a.speed * clampedDt;
      if (a.progress >= 1.25) {
        this.arcs.splice(i, 1);
      }
    }

    // Update sparkles
    for (let i = this.sparkles.length - 1; i >= 0; i--) {
      const s = this.sparkles[i];
      s.life += clampedDt;
      s.x += s.vx * clampedDt;
      s.y += s.vy * clampedDt;
      s.vy += 220 * clampedDt;
      s.rot += s.vrot * clampedDt;
      if (s.life >= s.maxLife) {
        this.sparkles.splice(i, 1);
      }
    }

    // Advance algorithm animation stages
    if (this.isAnimating && this.activeResult) {
      this.animTimer += clampedDt;
      const stageDuration = this.getStageDuration(this.activeResult, this.animStage);
      if (this.animTimer >= stageDuration) {
        this.enterStage(this.animStage + 1);
      }
    }
  }

  private getStageDuration(res: AlgorithmResult, stage: number): number {
    if (res.algorithm === 'fptp') return 1.15;
    if (res.algorithm === 'approval') return 1.3;
    if (res.algorithm === 'rcv') {
      return stage % 2 === 0 ? 1.15 : 1.25;
    }
    // Citizen assembly: 3 deliberation phases
    return 1.35;
  }

  public render(): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    this.drawPaperBackground(ctx);
    this.drawBalanceFulcrum(ctx);
    this.drawElectorateField(ctx);
    this.drawAssemblyRing(ctx);
    this.drawVoters(ctx);
    this.drawFlowArcs(ctx);
    this.drawTallyBars(ctx);
    this.drawSparkles(ctx);
    this.drawHoveredBallotTooltip(ctx);

    ctx.restore();
  }

  private drawPaperBackground(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = '#FBF8F3';
    ctx.fillRect(0, 0, this.width, this.height);

    // Subtle editorial dot grid
    ctx.fillStyle = 'rgba(130, 118, 100, 0.14)';
    const spacing = 22;
    for (let x = 14; x < this.width; x += spacing) {
      for (let y = 14; y < this.height; y += spacing) {
        ctx.beginPath();
        ctx.arc(x, y, 1, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  private drawBalanceFulcrum(ctx: CanvasRenderingContext2D): void {
    const compact = this.height < 420;
    const cx = this.width * 0.5;
    const baseY = compact ? 54 : 68;
    const beamHalf = Math.min(185, Math.max(108, this.width * 0.25));

    // Soft card plate behind scale
    const plateW = beamHalf * 2 + 124;
    const plateH = compact ? 54 : 68;
    const plateX = Math.max(10, cx - plateW / 2);
    const plateY = 6;
    const clampedPlateW = Math.min(this.width - 20, plateW);

    this.roundRect(ctx, plateX, plateY, clampedPlateW, plateH, 14);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.fill();
    ctx.strokeStyle = '#E6DFD3';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Fulcrum triangle
    ctx.beginPath();
    ctx.moveTo(cx, baseY - 16);
    ctx.lineTo(cx - 12, baseY + 2);
    ctx.lineTo(cx + 12, baseY + 2);
    ctx.closePath();
    ctx.fillStyle = '#D99B2B';
    ctx.fill();

    // Tilting beam
    const angle = -this.fulcrumTilt * 0.14; // +consensus lifts right or tilts smoothly
    const lx = cx - Math.cos(angle) * beamHalf;
    const ly = baseY - 16 - Math.sin(angle) * beamHalf;
    const rx = cx + Math.cos(angle) * beamHalf;
    const ry = baseY - 16 + Math.sin(angle) * beamHalf;

    ctx.beginPath();
    ctx.moveTo(lx, ly);
    ctx.lineTo(rx, ry);
    ctx.strokeStyle = '#3B4252';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Pivot dot
    ctx.beginPath();
    ctx.arc(cx, baseY - 16, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFDF9';
    ctx.fill();
    ctx.strokeStyle = '#3B4252';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Left Pan: Polarization
    const leftHighlight = this.fulcrumTilt < -0.15;
    this.drawScalePan(
      ctx,
      lx,
      ly,
      'POLARIZATION',
      leftHighlight ? '#EC766B' : '#C9BBAE',
      leftHighlight ? '#8B2922' : '#6A6E78',
      compact
    );

    // Right Pan: Consensus
    const rightHighlight = this.fulcrumTilt > 0.15;
    this.drawScalePan(
      ctx,
      rx,
      ry,
      'CONSENSUS',
      rightHighlight ? '#43BC93' : '#C9BBAE',
      rightHighlight ? '#145D45' : '#6A6E78',
      compact
    );

    // Center micro label
    ctx.font = `700 ${compact ? 10 : 11}px "SpaceMono", monospace`;
    ctx.fillStyle = '#6A6E78';
    ctx.textAlign = 'center';
    ctx.fillText(
      this.winnerId
        ? `CONSENSUS ${this.displayedConsensus}% • REGRET ${this.displayedRegret}%`
        : 'BALANCE SCALE FULCRUM',
      cx,
      plateY + 17
    );
  }

  private drawScalePan(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    label: string,
    accent: string,
    textColor: string,
    compact: boolean
  ): void {
    // Pan pill
    const pw = compact ? 84 : 96;
    const ph = compact ? 20 : 22;
    this.roundRect(ctx, x - pw / 2, y - ph / 2, pw, ph, 11);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.font = `700 ${compact ? 9 : 10}px "SpaceMono", monospace`;
    ctx.fillStyle = textColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x, y + 0.5);
    ctx.textBaseline = 'alphabetic';
  }

  private drawElectorateField(ctx: CanvasRenderingContext2D): void {
    const f = this.fieldRect;
    this.roundRect(ctx, f.x, f.y, f.w, f.h, 16);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.fill();
    ctx.strokeStyle = '#E6DFD3';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Subtle cluster header pill labels when assembly ring isn't dominating
    if (this.assemblyRingAlpha < 0.6) {
      ctx.save();
      ctx.globalAlpha = 1 - this.assemblyRingAlpha;
      ctx.font = '600 11px "VarelaRound", sans-serif';
      ctx.fillStyle = '#6A7180';
      ctx.textAlign = 'left';
      ctx.fillText(
        `100 Voters • ${this.scenario.townName} (hover or tap any dot to inspect ballot)`,
        f.x + 14,
        f.y + 18
      );
      ctx.restore();
    }
  }

  private drawAssemblyRing(ctx: CanvasRenderingContext2D): void {
    if (this.assemblyRingAlpha <= 0.02) return;
    const padTop = 24;
    const usableH = Math.max(40, this.fieldRect.h - padTop - 8);
    const cx = this.fieldRect.x + this.fieldRect.w * 0.5;
    const cy = this.fieldRect.y + padTop + usableH * 0.5;
    const ringR = Math.min(this.fieldRect.w * 0.24, usableH * 0.4);

    ctx.save();
    ctx.globalAlpha = this.assemblyRingAlpha;

    // Soft glowing deliberation table circle
    ctx.beginPath();
    ctx.arc(cx, cy, ringR + 14, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(254, 246, 226, 0.75)';
    ctx.fill();
    ctx.strokeStyle = '#E6A832';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 5]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Dialogue chords connecting assembly members
    if (this.assemblyMemberIds.length > 1) {
      ctx.strokeStyle = 'rgba(230, 168, 50, 0.25)';
      ctx.lineWidth = 1.25;
      for (let i = 0; i < this.assemblyMemberIds.length; i++) {
        const a = this.voterVisuals.get(this.assemblyMemberIds[i]);
        const b = this.voterVisuals.get(
          this.assemblyMemberIds[(i + 4) % this.assemblyMemberIds.length]
        );
        if (a && b) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.quadraticCurveTo(cx, cy, b.x, b.y);
          ctx.stroke();
        }
      }
    }

    // Center label
    const smallRing = ringR < 46;
    ctx.font = `700 ${smallRing ? 9 : 12}px "Spectral", serif`;
    ctx.fillStyle = '#7A510A';
    ctx.textAlign = 'center';
    ctx.fillText('CITIZEN', cx, cy - (smallRing ? 2 : 4));
    ctx.fillText('ASSEMBLY', cx, cy + (smallRing ? 8 : 11));
    if (!smallRing) {
      ctx.font = '700 10px "SpaceMono", monospace';
      ctx.fillStyle = '#9A6D1B';
      ctx.fillText('15 RANDOM CITIZENS', cx, cy + 25);
    }

    ctx.restore();
  }

  private drawVoters(ctx: CanvasRenderingContext2D): void {
    for (const vv of this.voterVisuals.values()) {
      const breathe = Math.sin(this.time * 2.2 + vv.pulsePhase) * 0.45;
      const r = Math.max(3, vv.radius + breathe);
      const isHover = vv.id === this.hoveredVoterId;

      ctx.save();
      ctx.globalAlpha = vv.alpha;

      if (isHover || vv.inAssembly) {
        ctx.beginPath();
        ctx.arc(vv.x, vv.y, r + 3.5, 0, Math.PI * 2);
        ctx.fillStyle = isHover
          ? 'rgba(43, 48, 58, 0.22)'
          : 'rgba(230, 168, 50, 0.28)';
        ctx.fill();
      }

      ctx.beginPath();
      ctx.arc(vv.x, vv.y, r, 0, Math.PI * 2);
      ctx.fillStyle = vv.color;
      ctx.fill();

      ctx.strokeStyle = isHover ? '#2B303A' : '#FFFFFF';
      ctx.lineWidth = isHover ? 2.2 : 1.4;
      ctx.stroke();
      ctx.restore();
    }
  }

  private drawFlowArcs(ctx: CanvasRenderingContext2D): void {
    if (this.arcs.length === 0) return;

    ctx.save();
    for (const a of this.arcs) {
      if (a.delay > 0) continue;
      const tEnd = Math.min(1, a.progress);
      const tStart = Math.max(0, a.progress - 0.45);
      if (tEnd <= tStart) continue;

      const fade = a.progress > 1 ? Math.max(0, 1 - (a.progress - 1) * 4) : 0.85;
      ctx.strokeStyle = a.color;
      ctx.globalAlpha = fade;
      ctx.lineWidth = a.width;
      ctx.lineCap = 'round';

      ctx.beginPath();
      const steps = 12;
      for (let s = 0; s <= steps; s++) {
        const t = tStart + ((tEnd - tStart) * s) / steps;
        const inv = 1 - t;
        const px = inv * inv * a.x0 + 2 * inv * t * a.cx + t * t * a.x1;
        const py = inv * inv * a.y0 + 2 * inv * t * a.cy + t * t * a.y1;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Leading glowing ballot droplet
      if (a.progress <= 1) {
        const inv = 1 - tEnd;
        const hx = inv * inv * a.x0 + 2 * inv * tEnd * a.cx + tEnd * tEnd * a.x1;
        const hy = inv * inv * a.y0 + 2 * inv * tEnd * a.cy + tEnd * tEnd * a.y1;
        ctx.beginPath();
        ctx.arc(hx, hy, a.width * 1.15, 0, Math.PI * 2);
        ctx.fillStyle = a.color;
        ctx.fill();
      }
    }
    ctx.restore();
  }

  private drawTallyBars(ctx: CanvasRenderingContext2D): void {
    const compact = this.height < 420;
    const showMajorityLine = this.activeAlgo === 'fptp' || this.activeAlgo === 'rcv';

    for (const id of CANDIDATES) {
      const br = this.barRects[id];
      const spec = this.candidateById(id);
      const val = this.displayCounts[id];
      const pct = Math.round((val / Math.max(1, this.maxCount)) * 100);
      const fillRatio = Math.max(0, Math.min(1, val / Math.max(1, this.maxCount)));
      const isElim = this.eliminatedSet.has(id);
      const isWinner = this.winnerId === id;

      // Outer pastel card
      this.roundRect(ctx, br.x, br.y, br.w, br.h, 14);
      ctx.fillStyle = isElim ? '#F3EFEA' : '#FFFFFF';
      ctx.fill();
      ctx.strokeStyle = isWinner ? '#E6A832' : isElim ? '#D9D2C8' : '#E6DFD3';
      ctx.lineWidth = isWinner ? 3 : 1.5;
      ctx.stroke();

      // Inner bar chart track
      const headerH = compact ? 24 : 28;
      const footerH = compact ? 26 : 32;
      const trackX = br.x + 10;
      const trackY = br.y + headerH;
      const trackW = br.w - 20;
      const trackH = Math.max(28, br.h - headerH - footerH);

      this.roundRect(ctx, trackX, trackY, trackW, trackH, 8);
      ctx.fillStyle = isElim ? '#EAE4DC' : spec.softColor;
      ctx.fill();

      // Animated filled bar from bottom
      const fillH = Math.max(0, fillRatio * trackH);
      if (fillH > 1) {
        this.roundRect(ctx, trackX, trackY + trackH - fillH, trackW, fillH, 8);
        ctx.fillStyle = isElim ? '#C9C2B8' : spec.color;
        ctx.fill();
      }

      // 50% majority dashed threshold line
      if (showMajorityLine) {
        const majY = trackY + trackH * 0.5;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(trackX + 2, majY);
        ctx.lineTo(trackX + trackW - 2, majY);
        ctx.strokeStyle = 'rgba(43, 48, 58, 0.35)';
        ctx.lineWidth = 1.25;
        ctx.setLineDash([4, 3]);
        ctx.stroke();
        ctx.restore();
      }

      // Percentage / count label inside top header
      ctx.font = `700 ${compact ? 11 : 13}px "SpaceMono", monospace`;
      ctx.fillStyle = isElim ? '#8B857C' : spec.darkColor;
      ctx.textAlign = 'center';
      const countText =
        this.maxCount === 15
          ? `${Math.round(val)}/15 (${pct}%)`
          : `${pct}%`;
      ctx.fillText(countText, br.cx, br.y + (compact ? 17 : 20));

      // Winner crown or Eliminated stamp
      if (isWinner) {
        const badgeW = Math.min(br.w - 14, 86);
        this.roundRect(ctx, br.cx - badgeW / 2, trackY + 6, badgeW, 20, 10);
        ctx.fillStyle = '#E6A832';
        ctx.fill();
        ctx.font = '700 10px "SpaceMono", monospace';
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText('★ WINNER', br.cx, trackY + 19);
      } else if (isElim) {
        const badgeW = Math.min(br.w - 14, 84);
        this.roundRect(ctx, br.cx - badgeW / 2, trackY + trackH * 0.5 - 10, badgeW, 20, 8);
        ctx.fillStyle = 'rgba(43, 48, 58, 0.72)';
        ctx.fill();
        ctx.font = '700 9px "SpaceMono", monospace';
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText('ELIMINATED', br.cx, trackY + trackH * 0.5 + 3);
      }

      // Bottom candidate name
      ctx.font = `700 ${compact ? 11 : 12}px "VarelaRound", sans-serif`;
      ctx.fillStyle = isElim ? '#8E8880' : '#2B303A';
      ctx.textAlign = 'center';
      const label = `${spec.icon} ${spec.shortName}`;
      ctx.fillText(label, br.cx, br.y + br.h - (compact ? 9 : 11), br.w - 10);
    }
  }

  private drawSparkles(ctx: CanvasRenderingContext2D): void {
    for (const s of this.sparkles) {
      const alpha = Math.max(0, 1 - s.life / s.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(s.x, s.y);
      ctx.rotate(s.rot);
      ctx.fillStyle = s.color;
      ctx.fillRect(-s.size / 2, -s.size / 2, s.size, s.size);
      ctx.restore();
    }
  }

  private drawHoveredBallotTooltip(ctx: CanvasRenderingContext2D): void {
    if (this.hoveredVoterId === null) return;
    const voter = this.voters.find((v) => v.id === this.hoveredVoterId);
    const vv = this.voterVisuals.get(this.hoveredVoterId);
    if (!voter || !vv) return;

    const cardW = 196;
    const cardH = 104;
    let tx = vv.x + 14;
    let ty = vv.y - cardH / 2;
    if (tx + cardW > this.width - 10) tx = vv.x - cardW - 14;
    if (ty < 10) ty = 10;
    if (ty + cardH > this.height - 10) ty = this.height - cardH - 10;

    ctx.save();
    this.roundRect(ctx, tx, ty, cardW, cardH, 12);
    ctx.fillStyle = 'rgba(255, 253, 249, 0.97)';
    ctx.shadowColor = 'rgba(43, 48, 58, 0.16)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 4;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#D9CFC0';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.font = '700 11px "SpaceMono", monospace';
    ctx.fillStyle = '#2B303A';
    ctx.textAlign = 'left';
    ctx.fillText(`VOTER #${voter.id} BALLOT`, tx + 12, ty + 19);

    voter.ranking.forEach((cid, i) => {
      const spec = this.candidateById(cid);
      const y = ty + 37 + i * 16;
      const approved = voter.approvals.includes(cid);
      ctx.fillStyle = spec.color;
      ctx.beginPath();
      ctx.arc(tx + 17, y - 4, 4.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = '600 11px "VarelaRound", sans-serif';
      ctx.fillStyle = '#3B4252';
      ctx.fillText(
        `${i + 1}. ${spec.shortName}${approved ? ' ✓' : ''}`,
        tx + 27,
        y
      );
    });

    ctx.restore();
  }

  private roundRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number
  ): void {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }
}
