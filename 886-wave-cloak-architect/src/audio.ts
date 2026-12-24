import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class SoundController {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;
  private humOsc1: OscillatorNode | null = null;
  private humOsc2: OscillatorNode | null = null;
  private humGain: GainNode | null = null;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.36,
      sfxVolume: 0.72,
      muteStorageKey: 'wave_cloak_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.audio.load({
      bgm: 'assets/audio/ambient_bgm.mp3',
      tick: 'assets/audio/tuning_tick.wav',
      click: 'assets/audio/ui_click.wav',
      lock: 'assets/audio/harmonic_lock.wav',
      hit: 'assets/audio/wave_hit.wav',
      clear: 'assets/audio/stage_clear.wav',
    });
  }

  unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 600 });
    }
    this.ensureResonanceHum();
  }

  private ensureResonanceHum(): void {
    const ctx = this.audio.context;
    const sfxGain = this.audio.sfxGain;
    if (!ctx || !sfxGain || this.humGain) return;

    try {
      const gain = ctx.createGain();
      gain.gain.value = 0;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 620;

      const osc1 = ctx.createOscillator();
      osc1.type = 'sine';
      osc1.frequency.value = 220;

      const osc2 = ctx.createOscillator();
      osc2.type = 'triangle';
      osc2.frequency.value = 329.63; // E4 harmonic fifth

      const g2 = ctx.createGain();
      g2.gain.value = 0.35;

      osc1.connect(filter);
      osc2.connect(g2);
      g2.connect(filter);
      filter.connect(gain);
      gain.connect(sfxGain);

      osc1.start();
      osc2.start();

      this.humOsc1 = osc1;
      this.humOsc2 = osc2;
      this.humGain = gain;
    } catch {
      // Ignore if AudioContext is restricted
    }
  }

  updateResonanceHum(alignment: number, active: boolean): void {
    const ctx = this.audio.context;
    if (!ctx || !this.humGain || !this.humOsc1 || !this.humOsc2) return;
    const now = ctx.currentTime;
    const targetGain =
      active && alignment > 0.72
        ? Math.min(0.11, ((alignment - 0.72) / 0.28) * 0.11)
        : 0;
    this.humGain.gain.setTargetAtTime(targetGain, now, 0.12);

    // Subtle harmonic pitch lift as alignment approaches 1.0
    const baseFreq = 215 + alignment * 25;
    this.humOsc1.frequency.setTargetAtTime(baseFreq, now, 0.1);
    this.humOsc2.frequency.setTargetAtTime(baseFreq * 1.498, now, 0.1);
  }

  playTick(pitchFactor = 1.0): void {
    this.audio.playSfx('tick', {
      volume: 0.45,
      rate: Math.max(0.75, Math.min(1.4, pitchFactor)),
      minGapMs: 55,
    });
  }

  playClick(): void {
    this.audio.playSfx('click', { volume: 0.55, minGapMs: 40 });
  }

  playLockChime(): void {
    this.audio.playSfx('lock', { volume: 0.65, minGapMs: 600 });
  }

  playWaveHit(): void {
    this.audio.playSfx('hit', { volume: 0.38, jitter: 0.08, minGapMs: 320 });
  }

  playStageClear(): void {
    this.audio.playSfx('clear', { volume: 0.8, minGapMs: 400 });
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }

  toggleMute(): boolean {
    const next = !this.audio.isMuted();
    this.audio.setMuted(next);
    return next;
  }
}
