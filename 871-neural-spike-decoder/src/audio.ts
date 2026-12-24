import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class LabAudio {
  private readonly manager: AudioManager;
  private bgmStarted = false;
  private lastTickTime = 0;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.36,
      sfxVolume: 0.72,
      muteStorageKey: 'neural_spike_decoder_muted',
      defaultSfxMinGapMs: 40,
    });
    void this.manager.load({
      bgm: 'assets/audio/bgm_lab.mp3',
    });
  }

  public unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 900 });
    }
  }

  public toggleMute(): boolean {
    const muted = this.manager.toggleMute();
    return muted;
  }

  public isMuted(): boolean {
    return this.manager.isMuted();
  }

  private synthTone(
    freqStart: number,
    freqEnd: number,
    durationSec: number,
    type: OscillatorType,
    gainPeak: number,
    delaySec = 0
  ): void {
    const ctx = this.manager.context;
    const out = this.manager.sfxGain;
    if (!ctx || !out || this.manager.isMuted()) return;

    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + durationSec);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  public playSliderTick(hz: number): void {
    const now = performance.now();
    if (now - this.lastTickTime < 48) return;
    this.lastTickTime = now;
    const pitch = 280 + Math.min(700, hz * 0.6);
    this.synthTone(pitch, pitch * 1.04, 0.045, 'triangle', 0.12);
  }

  public playSpikeChime(): void {
    this.synthTone(660, 880, 0.14, 'sine', 0.18);
  }

  public playAmberAlert(): void {
    this.synthTone(520, 440, 0.16, 'sawtooth', 0.14);
    this.synthTone(520, 440, 0.16, 'sawtooth', 0.12, 0.19);
  }

  public playRecalibrate(): void {
    this.synthTone(260, 780, 0.28, 'sine', 0.22);
    this.synthTone(520, 1040, 0.22, 'triangle', 0.14, 0.08);
  }

  public playEncryptLock(): void {
    this.synthTone(740, 1110, 0.11, 'triangle', 0.22);
    this.synthTone(1110, 1480, 0.12, 'sine', 0.16, 0.06);
  }

  public playEncryptMiss(): void {
    this.synthTone(210, 140, 0.18, 'sawtooth', 0.16);
  }

  public playTargetSuccess(): void {
    this.synthTone(523.25, 523.25, 0.16, 'triangle', 0.22, 0);
    this.synthTone(659.25, 659.25, 0.18, 'triangle', 0.22, 0.09);
    this.synthTone(783.99, 1046.5, 0.28, 'sine', 0.24, 0.18);
  }

  public playLetterLock(): void {
    this.synthTone(587.33, 880, 0.12, 'sine', 0.2);
  }

  public playMissionFanfare(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.synthTone(n, n * 1.005, 0.3, 'triangle', 0.22, idx * 0.1);
    });
  }

  public dispose(): void {
    this.manager.dispose();
  }
}
