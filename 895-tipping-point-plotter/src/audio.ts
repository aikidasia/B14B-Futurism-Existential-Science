import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class SoundEngine {
  private audio: AudioManager;
  private unlocked = false;
  private bgmStarted = false;
  private bgmLoaded = false;
  private lastDropTime = 0;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.32,
      sfxVolume: 0.65,
      muteStorageKey: 'tipping_point_plotter_muted',
      defaultSfxMinGapMs: 40,
    });
  }

  public async preload(): Promise<void> {
    try {
      const res = await this.audio.load({
        ambient: 'assets/audio/ambient_pond.mp3',
      });
      this.bgmLoaded = res.loaded.includes('ambient');
    } catch {
      this.bgmLoaded = false;
    }
  }

  public unlockAndStartBgm(): void {
    if (!this.unlocked) {
      this.audio.unlock();
      this.unlocked = true;
    }
    if (!this.bgmStarted && this.bgmLoaded) {
      this.audio.playBgm('ambient', { loop: true, volume: 0.34, fadeMs: 1200 });
      this.bgmStarted = true;
    }
  }

  public toggleMute(): boolean {
    return this.audio.toggleMute();
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }

  private getSfxBus(): { ctx: AudioContext; gain: GainNode } | null {
    if (this.audio.isMuted()) return null;
    if (!this.unlocked) {
      this.audio.unlock();
      this.unlocked = true;
    }
    const ctx = this.audio.context;
    const gain = this.audio.sfxGain;
    if (!ctx || !gain) return null;
    return { ctx, gain };
  }

  /** Gentle water droplet pop when moving prediction marker */
  public playWaterPop(pitchNormalized = 0.5): void {
    const nowMs = performance.now();
    if (nowMs - this.lastDropTime < 55) return;
    this.lastDropTime = nowMs;

    const bus = this.getSfxBus();
    if (!bus) return;
    const { ctx, gain } = bus;
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    const baseFreq = 290 + Math.max(0, Math.min(1, pitchNormalized)) * 320;

    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq, t);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.65, t + 0.085);

    env.gain.setValueAtTime(0.001, t);
    env.gain.linearRampToValueAtTime(0.16, t + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0008, t + 0.11);

    osc.connect(env);
    env.connect(gain);
    osc.start(t);
    osc.stop(t + 0.12);
  }

  /** Crisp vector toggle click for Linear / Log Scale */
  public playScaleToggle(toLog: boolean): void {
    const bus = this.getSfxBus();
    if (!bus) return;
    const { ctx, gain } = bus;
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = 'triangle';
    const startF = toLog ? 380 : 560;
    const endF = toLog ? 640 : 360;
    osc.frequency.setValueAtTime(startF, t);
    osc.frequency.exponentialRampToValueAtTime(endF, t + 0.12);

    env.gain.setValueAtTime(0.001, t);
    env.gain.linearRampToValueAtTime(0.18, t + 0.015);
    env.gain.exponentialRampToValueAtTime(0.001, t + 0.14);

    osc.connect(env);
    env.connect(gain);
    osc.start(t);
    osc.stop(t + 0.15);
  }

  /** Radar ping when simulation starts or crosses the threshold */
  public playRadarPing(high = false): void {
    const bus = this.getSfxBus();
    if (!bus) return;
    const { ctx, gain } = bus;
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(high ? 880 : 523.25, t);
    osc.frequency.exponentialRampToValueAtTime(high ? 1318.5 : 659.25, t + 0.18);

    env.gain.setValueAtTime(0.001, t);
    env.gain.linearRampToValueAtTime(0.22, t + 0.015);
    env.gain.exponentialRampToValueAtTime(0.001, t + 0.42);

    osc.connect(env);
    env.connect(gain);
    osc.start(t);
    osc.stop(t + 0.45);
  }

  /** Cheerful marimba/bell chime chord for accurate predictions */
  public playAccuracyChime(accuracy: number): void {
    const bus = this.getSfxBus();
    if (!bus) return;
    const { ctx, gain } = bus;
    const t = ctx.currentTime;

    const notes =
      accuracy >= 85
        ? [523.25, 659.25, 783.99, 1046.5] // Bright C major 9th sparkle
        : accuracy >= 60
        ? [440, 554.37, 659.25] // Warm A major triad
        : [392, 440, 523.25]; // Gentle encouraging motif

    notes.forEach((freq, idx) => {
      const start = t + idx * 0.085;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      env.gain.setValueAtTime(0.001, start);
      env.gain.linearRampToValueAtTime(0.18, start + 0.018);
      env.gain.exponentialRampToValueAtTime(0.0008, start + 0.55);

      osc.connect(env);
      env.connect(gain);
      osc.start(start);
      osc.stop(start + 0.58);
    });
  }

  /** Serene ascending sparkle arpeggio for Ecosystem Milestone unlocks */
  public playMilestoneFanfare(): void {
    const bus = this.getSfxBus();
    if (!bus) return;
    const { ctx, gain } = bus;
    const t = ctx.currentTime;

    const notes = [587.33, 739.99, 880, 1174.66, 1479.98];
    notes.forEach((freq, idx) => {
      const start = t + idx * 0.07;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);

      env.gain.setValueAtTime(0.001, start);
      env.gain.linearRampToValueAtTime(0.15, start + 0.02);
      env.gain.exponentialRampToValueAtTime(0.0008, start + 0.65);

      osc.connect(env);
      env.connect(gain);
      osc.start(start);
      osc.stop(start + 0.68);
    });
  }
}
