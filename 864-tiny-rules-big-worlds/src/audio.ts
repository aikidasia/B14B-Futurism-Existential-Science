import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

interface ChordVoicing {
  name: string;
  freqs: number[];
  cutoff: number;
  shimmerChance: number;
}

// Sparse ambient -> Warm Maj7/Add9 -> Bright Lydian/Pentatonic
const LOW_HARMONY_CHORDS: ChordVoicing[] = [
  { name: 'Dsus2', freqs: [146.83, 220.0, 329.63], cutoff: 520, shimmerChance: 0.15 },
  { name: 'Asus4', freqs: [110.0, 220.0, 293.66], cutoff: 480, shimmerChance: 0.12 },
  { name: 'Em7', freqs: [164.81, 246.94, 293.66], cutoff: 540, shimmerChance: 0.18 },
];

const MID_HARMONY_CHORDS: ChordVoicing[] = [
  { name: 'Cmaj9', freqs: [130.81, 196.0, 246.94, 293.66], cutoff: 900, shimmerChance: 0.45 },
  { name: 'Fmaj7', freqs: [174.61, 220.0, 261.63, 329.63], cutoff: 980, shimmerChance: 0.5 },
  { name: 'Am9', freqs: [110.0, 196.0, 246.94, 329.63], cutoff: 860, shimmerChance: 0.42 },
];

const HIGH_HARMONY_CHORDS: ChordVoicing[] = [
  { name: 'Fmaj9#11', freqs: [174.61, 261.63, 329.63, 392.0, 493.88], cutoff: 1650, shimmerChance: 0.78 },
  { name: 'G6/9', freqs: [196.0, 246.94, 293.66, 329.63, 440.0], cutoff: 1750, shimmerChance: 0.82 },
  { name: 'Cmaj13', freqs: [130.81, 196.0, 246.94, 329.63, 440.0], cutoff: 1600, shimmerChance: 0.75 },
];

const SHIMMER_NOTES = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];

export class EmergenceAudio {
  private readonly manager: AudioManager;
  private started = false;
  private filter: BiquadFilterNode | null = null;
  private padGain: GainNode | null = null;
  private chordTimer = 0;
  private chordIndex = 0;
  private currentHarmony = 0.5;
  private lastSliderSfxTime = 0;
  private activeOscs: OscillatorNode[] = [];

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.36,
      sfxVolume: 0.42,
      muteStorageKey: 'tiny_rules_muted',
      defaultSfxMinGapMs: 40,
    });
  }

  public unlock(): void {
    this.manager.unlock();
    if (!this.started && this.manager.context && this.manager.bgmGain) {
      this.setupAmbientGraph(this.manager.context, this.manager.bgmGain);
      this.started = true;
      this.triggerChord(this.currentHarmony);
    }
  }

  private setupAmbientGraph(ctx: AudioContext, bgmGain: GainNode): void {
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 900;
    filter.Q.value = 0.8;

    const padGain = ctx.createGain();
    padGain.gain.value = 0.45;

    padGain.connect(filter);
    filter.connect(bgmGain);

    this.filter = filter;
    this.padGain = padGain;
  }

  public isMuted(): boolean {
    return this.manager.isMuted();
  }

  public toggleMute(): boolean {
    this.unlock();
    return this.manager.toggleMute();
  }

  public update(dt: number, harmony: number): void {
    this.currentHarmony += (harmony - this.currentHarmony) * Math.min(1, dt * 1.8);
    if (!this.started || !this.manager.context || !this.filter) return;
    if (this.manager.context.state !== 'running') return;

    // Continuously modulate filter brightness based on live swarm harmony
    const targetCutoff = 420 + this.currentHarmony * 1400;
    const now = this.manager.context.currentTime;
    this.filter.frequency.setTargetAtTime(targetCutoff, now, 0.45);

    this.chordTimer += dt;
    if (this.chordTimer >= 5.2) {
      this.chordTimer = 0;
      this.chordIndex = (this.chordIndex + 1) % 3;
      this.triggerChord(this.currentHarmony);
    }
  }

  private triggerChord(harmony: number): void {
    const ctx = this.manager.context;
    if (!ctx || !this.padGain || ctx.state !== 'running') return;

    const bank =
      harmony < 0.36
        ? LOW_HARMONY_CHORDS
        : harmony < 0.68
          ? MID_HARMONY_CHORDS
          : HIGH_HARMONY_CHORDS;
    const voicing = bank[this.chordIndex % bank.length];
    const now = ctx.currentTime;
    const duration = 6.4;

    // Trim old ended oscillators
    this.activeOscs = this.activeOscs.filter((o) => {
      try {
        return o.context.state === 'running';
      } catch {
        return false;
      }
    });

    const perVoiceGain = 0.16 / Math.max(2, voicing.freqs.length);

    voicing.freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime((idx - 1.5) * 3.5, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(perVoiceGain, now + 1.4);
      gain.gain.exponentialRampToValueAtTime(perVoiceGain * 0.65, now + 4.2);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(this.padGain!);
      osc.start(now);
      osc.stop(now + duration + 0.08);
      this.activeOscs.push(osc);
    });

    // Optional soft bell shimmer note when harmony is warm/high
    if (Math.random() < voicing.shimmerChance) {
      const delay = 0.8 + Math.random() * 1.8;
      const note = SHIMMER_NOTES[Math.floor(Math.random() * SHIMMER_NOTES.length)];
      this.playBellNote(note, now + delay, 0.06, 2.2);
    }
  }

  private playBellNote(freq: number, startTime: number, peakGain: number, length: number): void {
    const ctx = this.manager.context;
    if (!ctx || !this.padGain || ctx.state !== 'running') return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + length);
    osc.connect(gain);
    gain.connect(this.padGain);
    osc.start(startTime);
    osc.stop(startTime + length + 0.05);
  }

  public playClick(pitchMultiplier = 1): void {
    this.unlock();
    const ctx = this.manager.context;
    const bus = this.manager.sfxGain;
    if (!ctx || !bus || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520 * pitchMultiplier, now);
    osc.frequency.exponentialRampToValueAtTime(760 * pitchMultiplier, now + 0.065);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);

    osc.connect(gain);
    gain.connect(bus);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  public playSliderTick(normalized01: number): void {
    this.unlock();
    const nowMs = performance.now();
    if (nowMs - this.lastSliderSfxTime < 65) return;
    this.lastSliderSfxTime = nowMs;

    const ctx = this.manager.context;
    const bus = this.manager.sfxGain;
    if (!ctx || !bus || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const freq = 300 + normalized01 * 480;
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.06, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);

    osc.connect(gain);
    gain.connect(bus);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  public playChime(): void {
    this.unlock();
    const ctx = this.manager.context;
    const bus = this.manager.sfxGain;
    if (!ctx || !bus || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = now + i * 0.065;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.1, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(t);
      osc.stop(t + 0.48);
    });
  }

  public playRipple(): void {
    this.unlock();
    const ctx = this.manager.context;
    const bus = this.manager.sfxGain;
    if (!ctx || !bus || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(360, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.22);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.09, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
    osc.connect(gain);
    gain.connect(bus);
    osc.start(now);
    osc.stop(now + 0.26);
  }

  public dispose(): void {
    this.manager.dispose();
  }
}
