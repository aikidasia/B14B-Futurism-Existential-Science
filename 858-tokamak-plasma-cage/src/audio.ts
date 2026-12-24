import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class TokamakAudio {
  private manager: AudioManager;
  private humOsc: OscillatorNode | null = null;
  private humGain: GainNode | null = null;
  private bgmLoaded = false;
  private bgmStarted = false;
  private lastFusionChimeMs = 0;
  private lastWarningMs = 0;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.55,
      muteStorageKey: 'tokamak_muted',
      defaultSfxMinGapMs: 60,
    });
    void this.preload();
  }

  private async preload(): Promise<void> {
    const res = await this.manager.load({
      bgm: 'assets/audio/bgm_tokamak.mp3',
    });
    this.bgmLoaded = res.loaded.includes('bgm');
    if (this.bgmLoaded && this.bgmStarted) {
      this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 900 });
    }
  }

  public unlockAndStartBgm(): void {
    this.manager.unlock();
    this.ensureHumNode();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      if (this.bgmLoaded) {
        this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 900 });
      }
    }
  }

  private ensureHumNode(): void {
    const ctx = this.manager.context;
    const sfxBus = this.manager.sfxGain;
    if (!ctx || !sfxBus || this.humOsc) return;

    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.value = 68;

    filter.type = 'lowpass';
    filter.frequency.value = 180;

    gain.gain.value = 0.0;

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(sfxBus);
    osc.start();

    this.humOsc = osc;
    this.humGain = gain;
  }

  public updateMagnetHum(
    active: boolean,
    toroidalField: number,
    instabilityWave: number,
    wallTouching: boolean
  ): void {
    const ctx = this.manager.context;
    if (!ctx || !this.humOsc || !this.humGain) return;
    const now = ctx.currentTime;

    if (!active || this.manager.isMuted()) {
      this.humGain.gain.setTargetAtTime(0, now, 0.08);
      return;
    }

    const baseFreq = 54 + (toroidalField / 100) * 58 + instabilityWave * 28;
    const targetVol = 0.045 + instabilityWave * 0.045;
    this.humOsc.frequency.setTargetAtTime(baseFreq, now, 0.08);
    this.humGain.gain.setTargetAtTime(targetVol, now, 0.08);

    // Periodic instability warning pulse
    if ((instabilityWave > 0.56 || wallTouching) && performance.now() - this.lastWarningMs > 780) {
      this.lastWarningMs = performance.now();
      this.playWarningPulse(wallTouching);
    }
  }

  public isMuted(): boolean {
    return this.manager.isMuted();
  }

  public toggleMute(): boolean {
    this.manager.unlock();
    this.manager.toggleMute();
    return this.manager.isMuted();
  }

  public playUiClick(): void {
    const ctx = this.manager.context;
    const bus = this.manager.sfxGain;
    if (!ctx || !bus || this.manager.isMuted()) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(920, now + 0.055);
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    osc.connect(g);
    g.connect(bus);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  public playFusionChime(intensity: number): void {
    const nowMs = performance.now();
    if (nowMs - this.lastFusionChimeMs < 240) return;
    this.lastFusionChimeMs = nowMs;

    const ctx = this.manager.context;
    const bus = this.manager.sfxGain;
    if (!ctx || !bus || this.manager.isMuted()) return;
    const now = ctx.currentTime;

    const notes = [523.25, 659.25, 783.99, 1046.5, 1174.66];
    const freq = notes[Math.floor(Math.random() * notes.length)];

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.12, now + 0.18);

    const vol = Math.min(0.14, 0.04 + intensity * 0.07);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

    osc.connect(g);
    g.connect(bus);
    osc.start(now);
    osc.stop(now + 0.26);
  }

  public playWarningPulse(urgent: boolean): void {
    const ctx = this.manager.context;
    const bus = this.manager.sfxGain;
    if (!ctx || !bus || this.manager.isMuted()) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = urgent ? 'sawtooth' : 'square';
    osc.frequency.setValueAtTime(urgent ? 440 : 330, now);
    osc.frequency.linearRampToValueAtTime(urgent ? 290 : 250, now + 0.16);

    g.gain.setValueAtTime(urgent ? 0.12 : 0.07, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    osc.connect(g);
    g.connect(bus);
    osc.start(now);
    osc.stop(now + 0.19);
  }

  public playWallStrike(): void {
    const ctx = this.manager.context;
    const bus = this.manager.sfxGain;
    if (!ctx || !bus || this.manager.isMuted()) return;
    const now = ctx.currentTime;

    // Short filtered noise burst for tungsten sizzle
    const bufSize = Math.floor(ctx.sampleRate * 0.16);
    const buffer = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufSize);
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1400;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.24, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    src.connect(filter);
    filter.connect(g);
    g.connect(bus);
    src.start(now);
  }

  public playBoronization(): void {
    const ctx = this.manager.context;
    const bus = this.manager.sfxGain;
    if (!ctx || !bus || this.manager.isMuted()) return;
    const now = ctx.currentTime;

    // Rising airy spray + clean chime
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.45);
    g.gain.setValueAtTime(0.18, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
    osc.connect(g);
    g.connect(bus);
    osc.start(now);
    osc.stop(now + 0.56);
  }

  public playQuench(): void {
    const ctx = this.manager.context;
    const bus = this.manager.sfxGain;
    if (!ctx || !bus || this.manager.isMuted()) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(36, now + 0.72);
    g.gain.setValueAtTime(0.28, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.78);
    osc.connect(g);
    g.connect(bus);
    osc.start(now);
    osc.stop(now + 0.8);
  }

  public playDivertor(): void {
    const ctx = this.manager.context;
    const bus = this.manager.sfxGain;
    if (!ctx || !bus || this.manager.isMuted()) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(760, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.35);
    g.gain.setValueAtTime(0.2, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    osc.connect(g);
    g.connect(bus);
    osc.start(now);
    osc.stop(now + 0.4);
  }

  public playMilestone(): void {
    const ctx = this.manager.context;
    const bus = this.manager.sfxGain;
    if (!ctx || !bus || this.manager.isMuted()) return;
    const now = ctx.currentTime;
    const chord = [440, 554.37, 659.25, 880];
    chord.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      const t0 = now + idx * 0.06;
      osc.frequency.setValueAtTime(freq, t0);
      g.gain.setValueAtTime(0.001, t0);
      g.gain.linearRampToValueAtTime(0.14, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.45);
      osc.connect(g);
      g.connect(bus);
      osc.start(t0);
      osc.stop(t0 + 0.48);
    });
  }

  public dispose(): void {
    try {
      this.humOsc?.stop();
    } catch {
      // ignore
    }
    this.manager.dispose();
  }
}
