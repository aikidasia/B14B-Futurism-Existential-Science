import EventEmitter from 'eventemitter3';
import { MISSIONS } from './data/missions';
import type {
  ConceptId,
  ElectrodeNode,
  GameStateSnapshot,
  MissionConfig,
  PrivacyToken,
  ProstheticState,
  ScreenMode,
  TypingState,
} from './types';

export interface SimEvents {
  concept: (id: ConceptId) => void;
  amberAlert: (nodeId: number) => void;
  recalibrateDone: () => void;
  encryptLock: () => void;
  encryptMiss: () => void;
  targetComplete: (label: string) => void;
  letterLocked: (char: string) => void;
  missionComplete: (missionIndex: number) => void;
  stateChanged: () => void;
}

export const PRIVACY_SYMBOLS = ['▲', '◆', '●', '■'] as const;
export const DIR_LABELS = ['UP', 'RIGHT', 'DOWN', 'LEFT'] as const;

export class NeuralDecoderSim {
  public readonly events = new EventEmitter<SimEvents>();

  public screen: ScreenMode = 'title';
  public score = 0;
  public lives = 3;
  public missionIndex = 0;
  public elapsed = 0;

  // Filter controls
  public lowCutHz = 60;
  public highCutHz = 900;
  public targetLowHz = 180;
  public targetHighHz = 560;

  // Real-time signal telemetry
  public clarity = 35; // 0..100
  public privacy = 100; // 0..100
  public interference = 0; // 0..100
  public recalibrating = false;
  public pausedByModal = false;
  public manualPause = false;

  // Mission stats
  private claritySum = 0;
  private claritySamples = 0;
  public avgClarity = 0;

  // Waveform buffers (160 samples)
  public readonly waveLength = 160;
  public readonly rawWave: Float32Array;
  public readonly cleanWave: Float32Array;
  private sampleAccum = 0;
  private wavePhase = 0;

  // 3x3 Electrode array
  public nodes: ElectrodeNode[] = [];
  private unstableTimer = 4;

  // Privacy stream
  public privacyTokens: PrivacyToken[] = [];
  private nextTokenId = 1;
  private privacySpawnTimer = 2.0;

  // Prosthetic stage
  public prosthetic: ProstheticState = {
    nx: 0.5,
    ny: 0.72,
    vx: 0,
    vy: 0,
    grasping: false,
    graspProgress: 0,
    targetIndex: 0,
    completedTargets: 0,
  };

  // Thought-typing stage
  public typing: TypingState = {
    phraseIndex: 0,
    currentPhrase: '',
    typedCount: 0,
    letterLockProgress: 0,
    desiredDir: 0,
    cursorAngle: -Math.PI / 2,
    completedPhrases: 0,
  };

  // Combined stage phase: 'prosthetic' -> 'typing'
  public activeSubStage: 'prosthetic' | 'typing' = 'prosthetic';

  // Directional input from keyboard/gamepad/pointer
  public inputX = 0;
  public inputY = 0;
  public pointerTarget: { nx: number; ny: number } | null = null;

  // Concept queue
  private seenConcepts = new Set<ConceptId>();
  private conceptQueue: ConceptId[] = [];
  public activeConcept: ConceptId | null = null;

  // Visual ripple feedback for nodes
  public lastStabilizedNode: { id: number; time: number } | null = null;

  constructor() {
    this.rawWave = new Float32Array(this.waveLength);
    this.cleanWave = new Float32Array(this.waveLength);
    this.initNodes();
    this.prefillWaveforms();
  }

  public get mission(): MissionConfig {
    return MISSIONS[this.missionIndex] ?? MISSIONS[0];
  }

  private initNodes(): void {
    this.nodes = [];
    let id = 0;
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        this.nodes.push({
          id: id++,
          row: r,
          col: c,
          instability: 0,
          unstable: false,
          pulsePhase: Math.random() * Math.PI * 2,
        });
      }
    }
  }

  private prefillWaveforms(): void {
    for (let i = 0; i < this.waveLength; i++) {
      this.pushWaveSample(0.016);
    }
  }

  public startMission(index: number): void {
    this.missionIndex = Math.max(0, Math.min(MISSIONS.length - 1, index));
    const m = this.mission;
    this.screen = 'playing';
    this.targetLowHz = m.targetLowHz;
    this.targetHighHz = m.targetHighHz;

    // Start sliders noticeably outside the target band so player tunes them
    this.lowCutHz = Math.max(20, m.targetLowHz - 130);
    this.highCutHz = Math.min(980, m.targetHighHz + 240);

    this.interference = 0;
    this.recalibrating = false;
    this.privacy = 100;
    this.claritySum = 0;
    this.claritySamples = 0;
    this.avgClarity = 0;
    this.privacyTokens = [];
    this.privacySpawnTimer = 1.6;
    this.unstableTimer = m.unstableIntervalSec * 0.65;
    this.initNodes();

    this.activeSubStage = m.stageType === 'typing' ? 'typing' : 'prosthetic';
    this.prosthetic = {
      nx: 0.5,
      ny: 0.74,
      vx: 0,
      vy: 0,
      grasping: false,
      graspProgress: 0,
      targetIndex: 0,
      completedTargets: 0,
    };

    const firstPhrase = m.typingPhrases[0] ?? '';
    this.typing = {
      phraseIndex: 0,
      currentPhrase: firstPhrase,
      typedCount: 0,
      letterLockProgress: 0,
      desiredDir: this.dirForChar(firstPhrase[0] ?? 'A'),
      cursorAngle: -Math.PI / 2,
      completedPhrases: 0,
    };

    this.pointerTarget = null;
    this.conceptQueue = [];
    this.activeConcept = null;
    this.pausedByModal = false;

    for (const cid of m.introConcepts) {
      if (!this.seenConcepts.has(cid)) {
        this.seenConcepts.add(cid);
        this.conceptQueue.push(cid);
      }
    }
    this.popNextConcept();
    this.recomputeClarity();
    this.events.emit('stateChanged');
  }

  public queueConcept(id: ConceptId): void {
    if (this.seenConcepts.has(id)) return;
    this.seenConcepts.add(id);
    this.conceptQueue.push(id);
    if (!this.activeConcept) {
      this.popNextConcept();
    }
  }

  public popNextConcept(): void {
    if (this.conceptQueue.length > 0) {
      this.activeConcept = this.conceptQueue.shift() ?? null;
      this.pausedByModal = this.activeConcept !== null;
      if (this.activeConcept) {
        this.events.emit('concept', this.activeConcept);
      }
    } else {
      this.activeConcept = null;
      this.pausedByModal = false;
    }
  }

  public dismissConcept(): void {
    this.popNextConcept();
    this.events.emit('stateChanged');
  }

  public setLowCut(hz: number): void {
    this.lowCutHz = Math.max(0, Math.min(500, Math.round(hz)));
    if (this.lowCutHz > this.highCutHz - 60) {
      this.highCutHz = Math.min(1000, this.lowCutHz + 60);
    }
    this.recomputeClarity();
  }

  public setHighCut(hz: number): void {
    this.highCutHz = Math.max(300, Math.min(1000, Math.round(hz)));
    if (this.highCutHz < this.lowCutHz + 60) {
      this.lowCutHz = Math.max(0, this.highCutHz - 60);
    }
    this.recomputeClarity();
  }

  public stabilizeNode(nodeId: number): boolean {
    const node = this.nodes[nodeId];
    if (!node || !node.unstable) return false;
    node.unstable = false;
    node.instability = 0;
    this.interference = Math.max(0, this.interference - 45);
    this.lastStabilizedNode = { id: nodeId, time: this.elapsed };
    this.score += 60;
    if (this.recalibrating && this.nodes.every((n) => !n.unstable)) {
      this.recalibrating = false;
      this.interference = 0;
    }
    this.events.emit('recalibrateDone');
    this.recomputeClarity();
    return true;
  }

  public recalibrateAll(): void {
    for (const node of this.nodes) {
      node.unstable = false;
      node.instability = 0;
    }
    this.interference = 0;
    this.recalibrating = false;
    this.score += 30;
    this.events.emit('recalibrateDone');
    this.recomputeClarity();
  }

  public tryPrivacyKey(symbolIndex: number): boolean {
    if (this.screen !== 'playing' || !this.mission.enablePrivacy || this.pausedByModal) {
      return false;
    }
    // Find closest unresolved token inside lock zone [0.03, 0.32]
    let best: PrivacyToken | null = null;
    let bestDist = 999;
    for (const t of this.privacyTokens) {
      if (t.resolved) continue;
      const dist = Math.abs(t.x - 0.16);
      if (t.x >= 0.02 && t.x <= 0.34 && dist < bestDist) {
        best = t;
        bestDist = dist;
      }
    }

    if (best && best.symbolIndex === symbolIndex) {
      best.resolved = true;
      this.privacy = Math.min(100, this.privacy + 12);
      this.score += 45;
      this.events.emit('encryptLock');
      return true;
    } else {
      this.privacy = Math.max(0, this.privacy - 8);
      this.events.emit('encryptMiss');
      return false;
    }
  }

  public boostTypingDirection(dirIndex: number): void {
    if (
      this.screen !== 'playing' ||
      this.activeSubStage !== 'typing' ||
      this.pausedByModal ||
      this.recalibrating
    ) {
      return;
    }
    if (this.clarity < 45) return;
    if (dirIndex === this.typing.desiredDir || dirIndex === -1) {
      const power = 0.42 * (this.clarity / 100);
      this.typing.letterLockProgress = Math.min(1, this.typing.letterLockProgress + power);
      this.checkLetterCompletion();
    }
  }

  private dirForChar(ch: string): number {
    const code = ch.charCodeAt(0);
    return Math.abs(code) % 4;
  }

  private recomputeClarity(): void {
    const m = this.mission;
    const lowErr = Math.abs(this.lowCutHz - this.targetLowHz);
    const highErr = Math.abs(this.highCutHz - this.targetHighHz);
    const tol = m.bandToleranceHz;

    const lowScore = Math.max(0, 1 - Math.max(0, lowErr - tol * 0.35) / 220);
    const highScore = Math.max(0, 1 - Math.max(0, highErr - tol * 0.35) / 280);

    // Extra drift penalty if drift is enabled and low-cut is below target
    let driftPenalty = 0;
    if (m.enableDrift && this.lowCutHz < this.targetLowHz - tol * 0.4) {
      driftPenalty = Math.min(0.35, ((this.targetLowHz - this.lowCutHz) / 220) * 0.35 * m.driftStrength);
    }

    const interferencePenalty = (this.interference / 100) * 0.65;
    const privacyPenalty = m.enablePrivacy && this.privacy < 30 ? 0.18 : 0;

    const rawClarity = Math.max(
      0,
      Math.min(1, lowScore * 0.5 + highScore * 0.5 - driftPenalty - interferencePenalty - privacyPenalty)
    );
    this.clarity = Math.round(rawClarity * 100);
  }

  public step(dtSec: number): void {
    const dt = Math.min(0.05, Math.max(0, dtSec));
    this.elapsed += dt;

    // Always animate oscilloscope waves (even on title screen!)
    this.sampleAccum += dt;
    const sampleStep = 1 / 60;
    while (this.sampleAccum >= sampleStep) {
      this.sampleAccum -= sampleStep;
      this.pushWaveSample(sampleStep);
    }

    if (this.screen === 'title') {
      // Gentle living demo motion on title screen
      this.clarity = 88;
      this.prosthetic.nx = 0.5 + Math.cos(this.elapsed * 0.7) * 0.18;
      this.prosthetic.ny = 0.5 + Math.sin(this.elapsed * 0.9) * 0.14;
      return;
    }

    if (this.screen !== 'playing' || this.pausedByModal || this.manualPause) {
      return;
    }

    const m = this.mission;

    // Subtle dynamic frequency drift in Mission 4
    if (m.dynamicBandShift) {
      this.targetLowHz = Math.round(m.targetLowHz + Math.sin(this.elapsed * 0.22) * 45);
      this.targetHighHz = Math.round(m.targetHighHz + Math.cos(this.elapsed * 0.19) * 55);
    }

    // Electrode instability & biocompatibility
    if (m.enableUnstableNodes) {
      this.unstableTimer -= dt;
      if (this.unstableTimer <= 0) {
        this.unstableTimer = m.unstableIntervalSec;
        const healthy = this.nodes.filter((n) => !n.unstable);
        if (healthy.length > 0) {
          const pick = healthy[Math.floor(Math.random() * healthy.length)];
          pick.unstable = true;
          pick.instability = 0.25;
          this.events.emit('amberAlert', pick.id);
        }
      }

      let unstableCount = 0;
      for (const n of this.nodes) {
        n.pulsePhase += dt * 4.5;
        if (n.unstable) {
          unstableCount++;
          n.instability = Math.min(1, n.instability + dt * 0.08);
        }
      }

      if (unstableCount > 0) {
        this.interference = Math.min(100, this.interference + dt * (5.5 * unstableCount));
        if (this.interference >= 98 && !this.recalibrating) {
          this.recalibrating = true;
          this.events.emit('amberAlert', -1);
        }
      } else {
        this.interference = Math.max(0, this.interference - dt * 16);
      }
    }

    // Privacy stream
    if (m.enablePrivacy && !this.recalibrating) {
      this.privacySpawnTimer -= dt;
      if (this.privacySpawnTimer <= 0) {
        this.privacySpawnTimer = m.privacyIntervalSec;
        this.privacyTokens.push({
          id: this.nextTokenId++,
          symbolIndex: Math.floor(Math.random() * 4),
          x: 0.96,
          resolved: false,
        });
      }

      const speed = 0.155;
      for (const token of this.privacyTokens) {
        token.x -= speed * dt;
        if (!token.resolved && token.x < 0.02) {
          token.resolved = true;
          this.privacy = Math.max(0, this.privacy - 12);
          this.events.emit('encryptMiss');
        }
      }
      this.privacyTokens = this.privacyTokens.filter((t) => !t.resolved && t.x > -0.05);
    }

    this.recomputeClarity();
    this.claritySum += this.clarity;
    this.claritySamples++;
    this.avgClarity = Math.round(this.claritySum / Math.max(1, this.claritySamples));

    if (this.recalibrating) {
      return;
    }

    // Active sub-stage update
    if (this.activeSubStage === 'prosthetic') {
      this.stepProsthetic(dt);
    } else {
      this.stepTyping(dt);
    }
  }

  private stepProsthetic(dt: number): void {
    const m = this.mission;
    const target = m.targets[this.prosthetic.targetIndex];
    if (!target) return;

    const signalFactor = this.clarity >= 50 ? (this.clarity - 35) / 65 : 0.08;
    const speed = 0.42 * Math.max(0.1, signalFactor);

    let dx = this.inputX;
    let dy = this.inputY;

    // Pointer drag / click-to-reach inside arena
    if (this.pointerTarget) {
      const pdx = this.pointerTarget.nx - this.prosthetic.nx;
      const pdy = this.pointerTarget.ny - this.prosthetic.ny;
      const pdist = Math.hypot(pdx, pdy);
      if (pdist > 0.015) {
        dx = pdx / pdist;
        dy = pdy / pdist;
      }
    }

    // Gentle neural-intent tracking assist when clarity is high (>= 75%)
    const tdx = target.nx - this.prosthetic.nx;
    const tdy = target.ny - this.prosthetic.ny;
    const tdist = Math.hypot(tdx, tdy);

    if (Math.hypot(dx, dy) < 0.05 && this.clarity >= 78 && tdist > 0.01) {
      // Smooth auto-assisted reach when player nails the filter!
      const assistSpeed = 0.16 * ((this.clarity - 70) / 30);
      this.prosthetic.vx = (tdx / tdist) * assistSpeed;
      this.prosthetic.vy = (tdy / tdist) * assistSpeed;
    } else {
      const mag = Math.hypot(dx, dy);
      if (mag > 0.01) {
        this.prosthetic.vx = (dx / mag) * speed;
        this.prosthetic.vy = (dy / mag) * speed;
      } else {
        this.prosthetic.vx *= 0.82;
        this.prosthetic.vy *= 0.82;
      }
    }

    this.prosthetic.nx = Math.max(0.12, Math.min(0.88, this.prosthetic.nx + this.prosthetic.vx * dt));
    this.prosthetic.ny = Math.max(0.14, Math.min(0.86, this.prosthetic.ny + this.prosthetic.vy * dt));

    const newDist = Math.hypot(target.nx - this.prosthetic.nx, target.ny - this.prosthetic.ny);
    if (newDist < 0.115 && this.clarity >= 55) {
      this.prosthetic.grasping = true;
      this.prosthetic.graspProgress = Math.min(1, this.prosthetic.graspProgress + dt * 1.15);
      if (this.prosthetic.graspProgress >= 1) {
        this.score += 180 + Math.round(this.clarity);
        this.prosthetic.completedTargets++;
        this.prosthetic.graspProgress = 0;
        this.prosthetic.grasping = false;
        this.pointerTarget = null;
        this.events.emit('targetComplete', target.label);

        if (this.prosthetic.targetIndex + 1 < m.targets.length) {
          this.prosthetic.targetIndex++;
        } else if (m.stageType === 'combined' && m.typingPhrases.length > 0) {
          this.activeSubStage = 'typing';
          this.events.emit('stateChanged');
        } else {
          this.finishMission();
        }
      }
    } else {
      this.prosthetic.grasping = false;
      this.prosthetic.graspProgress = Math.max(0, this.prosthetic.graspProgress - dt * 0.9);
    }
  }

  private stepTyping(dt: number): void {
    const phrase = this.typing.currentPhrase;
    if (!phrase) {
      this.finishMission();
      return;
    }

    // Auto-skip spaces gracefully
    while (
      this.typing.typedCount < phrase.length &&
      phrase[this.typing.typedCount] === ' '
    ) {
      this.typing.typedCount++;
    }
    if (this.typing.typedCount >= phrase.length) {
      this.advancePhrase();
      return;
    }

    const nextChar = phrase[this.typing.typedCount];
    this.typing.desiredDir = this.dirForChar(nextChar);

    // Target angle: 0=UP(-PI/2), 1=RIGHT(0), 2=DOWN(PI/2), 3=LEFT(PI)
    const dirAngles = [-Math.PI / 2, 0, Math.PI / 2, Math.PI];
    const desiredAngle = dirAngles[this.typing.desiredDir];

    // Check directional input match
    let inputDir = -1;
    if (Math.abs(this.inputY) > 0.4 && Math.abs(this.inputY) >= Math.abs(this.inputX)) {
      inputDir = this.inputY < 0 ? 0 : 2;
    } else if (Math.abs(this.inputX) > 0.4) {
      inputDir = this.inputX > 0 ? 1 : 3;
    }

    if (this.clarity >= 55) {
      // Smoothly rotate neural decoder needle toward desired direction
      const diff = Math.atan2(
        Math.sin(desiredAngle - this.typing.cursorAngle),
        Math.cos(desiredAngle - this.typing.cursorAngle)
      );
      this.typing.cursorAngle += diff * Math.min(1, dt * 7);

      const activeBoost = inputDir === this.typing.desiredDir ? 1.45 : 0;
      const autoCharge = this.clarity >= 76 ? 0.48 * ((this.clarity - 65) / 35) : 0.08;
      this.typing.letterLockProgress = Math.min(
        1,
        this.typing.letterLockProgress + (activeBoost + autoCharge) * dt
      );
      this.checkLetterCompletion();
    } else {
      this.typing.letterLockProgress = Math.max(0, this.typing.letterLockProgress - dt * 0.35);
    }
  }

  private checkLetterCompletion(): void {
    if (this.typing.letterLockProgress < 1) return;
    const phrase = this.typing.currentPhrase;
    const lockedChar = phrase[this.typing.typedCount] ?? '';
    this.typing.typedCount++;
    this.typing.letterLockProgress = 0;
    this.score += 65 + Math.round(this.clarity * 0.5);
    this.events.emit('letterLocked', lockedChar);

    // Skip trailing space if any
    while (
      this.typing.typedCount < phrase.length &&
      phrase[this.typing.typedCount] === ' '
    ) {
      this.typing.typedCount++;
    }

    if (this.typing.typedCount >= phrase.length) {
      this.advancePhrase();
    } else {
      this.typing.desiredDir = this.dirForChar(phrase[this.typing.typedCount]);
    }
  }

  private advancePhrase(): void {
    const m = this.mission;
    this.typing.completedPhrases++;
    if (this.typing.phraseIndex + 1 < m.typingPhrases.length) {
      this.typing.phraseIndex++;
      this.typing.currentPhrase = m.typingPhrases[this.typing.phraseIndex];
      this.typing.typedCount = 0;
      this.typing.letterLockProgress = 0;
      this.typing.desiredDir = this.dirForChar(this.typing.currentPhrase[0] ?? 'A');
      this.events.emit('targetComplete', this.typing.currentPhrase);
    } else {
      this.finishMission();
    }
  }

  private finishMission(): void {
    this.screen = 'mission_complete';
    this.score += 300;
    this.events.emit('missionComplete', this.missionIndex);
    this.events.emit('stateChanged');
  }

  private pushWaveSample(dt: number): void {
    this.wavePhase += dt;
    // Shift left
    this.rawWave.copyWithin(0, 1);
    this.cleanWave.copyWithin(0, 1);

    const t = this.wavePhase;
    // Realistic motor-cortex action potential spike bursts
    const burst = Math.sin(t * 9.5) > 0.84 ? Math.sin(t * 78) * 0.72 : 0;
    const secondarySpike = Math.sin(t * 14.3 + 1.4) > 0.9 ? -0.58 : 0;
    const neuralSpike = burst + secondarySpike;

    // Low-frequency muscle drift artifact
    const driftAmp =
      this.screen === 'playing' && this.mission.enableDrift
        ? 0.42 * this.mission.driftStrength
        : 0.08;
    const driftWave = Math.sin(t * 2.1) * driftAmp + Math.cos(t * 1.15) * driftAmp * 0.5;

    // High-frequency static noise + electrode interference
    const staticNoise = (Math.random() - 0.5) * (0.28 + (this.interference / 100) * 0.75);

    const rawVal = Math.max(-1.2, Math.min(1.2, neuralSpike + driftWave + staticNoise));

    // Clean filtered signal scales smoothly with clarity
    const c = this.clarity / 100;
    const residualNoise = (1 - c) * (driftWave * 0.75 + staticNoise * 0.95);
    const cleanVal = Math.max(
      -1.1,
      Math.min(1.1, neuralSpike * (0.35 + c * 0.75) + residualNoise)
    );

    this.rawWave[this.waveLength - 1] = rawVal;
    this.cleanWave[this.waveLength - 1] = cleanVal;
  }

  public getSnapshot(): GameStateSnapshot {
    return {
      screen: this.screen,
      score: this.score,
      lives: this.lives,
      missionIndex: this.missionIndex,
      missionTitle: this.mission.title,
      clarity: this.clarity,
      privacy: this.privacy,
      interference: Math.round(this.interference),
      recalibrating: this.recalibrating,
      pausedByModal: this.pausedByModal,
      lowCutHz: this.lowCutHz,
      highCutHz: this.highCutHz,
      targetLowHz: this.targetLowHz,
      targetHighHz: this.targetHighHz,
      player: {
        x: Math.round(this.prosthetic.nx * 1000) / 1000,
        y: Math.round(this.prosthetic.ny * 1000) / 1000,
        grasping: this.prosthetic.grasping,
      },
    };
  }
}
