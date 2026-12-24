import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class SoundEngine {
  private manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.55,
      muteStorageKey: 'type1_horizon_muted',
      defaultSfxMinGapMs: 35,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.manager.load({
        bgm: 'assets/audio/cosmos_theme.mp3',
      });
    } catch {
      // Ignore load errors in headless/offline environments
    }
  }

  public unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  public isMuted(): boolean {
    return this.manager.isMuted();
  }

  public toggleMute(): boolean {
    this.manager.unlock();
    return this.manager.toggleMute();
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    delay = 0,
    endFreq?: number
  ): void {
    const ctx = this.manager.context;
    const bus = this.manager.sfxGain;
    if (!ctx || !bus || this.manager.isMuted()) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(bus);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playClick(): void {
    this.playTone(620, 0.06, 'triangle', 0.16, 0, 760);
  }

  public playPolicy(): void {
    this.playTone(440, 0.14, 'sine', 0.2, 0);
    this.playTone(554.37, 0.16, 'sine', 0.2, 0.06);
    this.playTone(659.25, 0.24, 'triangle', 0.22, 0.12);
  }

  public playConcept(): void {
    this.playTone(523.25, 0.15, 'sine', 0.18, 0);
    this.playTone(783.99, 0.26, 'sine', 0.18, 0.09);
  }

  public playCrisis(): void {
    this.playTone(280, 0.18, 'sawtooth', 0.14, 0, 220);
    this.playTone(240, 0.22, 'sawtooth', 0.14, 0.19, 180);
  }

  public playSpaceUnlock(): void {
    const notes = [392, 493.88, 587.33, 783.99, 987.77];
    notes.forEach((n, i) => {
      this.playTone(n, 0.34, 'triangle', 0.18, i * 0.07);
    });
  }

  public playWin(): void {
    const chord = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    chord.forEach((n, i) => {
      this.playTone(n, 0.55, 'triangle', 0.2, i * 0.08);
    });
  }

  public playGreatFilter(): void {
    this.playTone(220, 0.35, 'sawtooth', 0.16, 0, 146.8);
    this.playTone(174.6, 0.48, 'triangle', 0.18, 0.22, 110);
  }
}
