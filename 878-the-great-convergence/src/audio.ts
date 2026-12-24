import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'click'
  | 'alloc'
  | 'refund'
  | 'rise'
  | 'milestone'
  | 'alert'
  | 'victory';

export class GameAudio {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.28,
      sfxVolume: 0.65,
      muteStorageKey: 'great_convergence_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.audio.load({
        bgm: 'assets/audio/bgm_convergence.mp3',
        click: 'assets/audio/sfx_click.wav',
        alloc: 'assets/audio/sfx_alloc.wav',
        refund: 'assets/audio/sfx_refund.wav',
        rise: 'assets/audio/sfx_rise.wav',
        milestone: 'assets/audio/sfx_milestone.wav',
        alert: 'assets/audio/sfx_alert.wav',
        victory: 'assets/audio/sfx_victory.wav',
      });
    } catch {
      // Non-fatal if audio files cannot decode in headless test environments
    }
  }

  unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.28, fadeMs: 600 });
    }
  }

  play(key: SfxKey, rate = 1): void {
    this.audio.playSfx(key, { rate, jitter: 0.03 });
  }

  toggleMute(): boolean {
    return this.audio.toggleMute();
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }

  dispose(): void {
    this.audio.dispose();
  }
}
