import { createAudio } from '@pillowfort/web-kit/audio';

export class SoundEngine {
  private audio = createAudio({
    bgmVolume: 0.42,
    sfxVolume: 0.65,
    muteStorageKey: 'deeptime_warning_muted',
  });
  private bgmLoaded = false;
  private bgmStarted = false;

  async init(): Promise<void> {
    try {
      const res = await this.audio.load({
        bgm: 'assets/audio/desert_twilight_bgm.mp3',
      });
      this.bgmLoaded = res.loaded.includes('bgm');
    } catch {
      this.bgmLoaded = false;
    }
  }

  unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted && this.bgmLoaded) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.42, fadeMs: 900 });
    }
  }

  toggleMute(): boolean {
    this.audio.unlock();
    const muted = this.audio.toggleMute();
    if (!muted && !this.bgmStarted && this.bgmLoaded) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.42, fadeMs: 600 });
    }
    return muted;
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }

  private getCtx(): { ctx: AudioContext; out: GainNode } | null {
    if (this.audio.isMuted()) return null;
    const ctx = this.audio.context;
    const out = this.audio.sfxGain;
    if (!ctx || !out) return null;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    return { ctx, out };
  }

  /** Heavy basalt stone thud for forbidding architecture */
  playPlaceArchitecture(): void {
    const io = this.getCtx();
    if (!io) return;
    const { ctx, out } = io;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(125, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.16);
    gain.gain.setValueAtTime(0.45, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.2);

    // Subtle grit burst
    this.noiseBurst(ctx, out, now, 0.08, 420, 0.16);
  }

  /** Crisp stone chisel carving for pictograms */
  playCarvePictogram(): void {
    const io = this.getCtx();
    if (!io) return;
    const { ctx, out } = io;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.07);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.1);

    this.noiseBurst(ctx, out, now, 0.06, 2100, 0.14);
  }

  /** Resonant hollow chime for oral folklore anchors */
  playPlaceOral(): void {
    const io = this.getCtx();
    if (!io) return;
    const { ctx, out } = io;
    const now = ctx.currentTime;

    const freqs = [392, 587.33]; // G4 + D5 fifth
    for (const f of freqs) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.45);
    }
  }

  /** Crumble sound for erasing a tile */
  playErase(): void {
    const io = this.getCtx();
    if (!io) return;
    const { ctx, out } = io;
    const now = ctx.currentTime;
    this.noiseBurst(ctx, out, now, 0.11, 650, 0.18);
  }

  /** Soft UI click */
  playClick(): void {
    const io = this.getCtx();
    if (!io) return;
    const { ctx, out } = io;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(280, now + 0.045);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  /** Era transition deep-time tick & resonant sweep */
  playEraTick(eraIndex: number): void {
    const io = this.getCtx();
    if (!io) return;
    const { ctx, out } = io;
    const now = ctx.currentTime;
    const baseFreq = 220 + eraIndex * 55;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.25, now + 0.28);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.38);
  }

  /** Visitor flees / warning succeeds chime */
  playVisitorFlee(): void {
    const io = this.getCtx();
    if (!io) return;
    const { ctx, out } = io;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, now);
    osc.frequency.exponentialRampToValueAtTime(440, now + 0.16);
    gain.gain.setValueAtTime(0.13, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  /** Digger alert klaxon when visitors breach & dig */
  playDiggerAlert(): void {
    const io = this.getCtx();
    if (!io) return;
    const { ctx, out } = io;
    const now = ctx.currentTime;

    for (let i = 0; i < 2; i++) {
      const t = now + i * 0.14;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(195, t);
      osc.frequency.linearRampToValueAtTime(150, t + 0.11);
      gain.gain.setValueAtTime(0.24, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.13);
    }
  }

  /** Victory chord: vault stayed sealed for 10,000 years */
  playVictory(): void {
    const io = this.getCtx();
    if (!io) return;
    const { ctx, out } = io;
    const now = ctx.currentTime;
    const notes = [261.63, 329.63, 392.0, 523.25];
    notes.forEach((f, idx) => {
      const t = now + idx * 0.09;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.18, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.65);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.68);
    });
  }

  /** Fail sting: containment breached */
  playFail(): void {
    const io = this.getCtx();
    if (!io) return;
    const { ctx, out } = io;
    const now = ctx.currentTime;
    const notes = [220, 185, 146.83];
    notes.forEach((f, idx) => {
      const t = now + idx * 0.14;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.16, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.48);
    });
  }

  private noiseBurst(
    ctx: AudioContext,
    out: GainNode,
    startTime: number,
    duration: number,
    filterFreq: number,
    volume: number
  ): void {
    const length = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, startTime);
    filter.Q.setValueAtTime(1.2, startTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(out);
    src.start(startTime);
    src.stop(startTime + duration + 0.01);
  }
}
