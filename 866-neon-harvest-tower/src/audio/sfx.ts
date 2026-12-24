import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class GameAudio {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.32,
      sfxVolume: 0.65,
      muteStorageKey: 'neon_harvest_tower_mute',
      defaultSfxMinGapMs: 55,
    });
  }

  async initAndUnlock(): Promise<void> {
    this.audio.unlock();
    if (!this.loaded) {
      this.loaded = true;
      await this.audio.load({
        bgm: 'assets/audio/bgm.mp3',
        click: 'assets/audio/click.wav',
        plant: 'assets/audio/plant.wav',
        harvest: 'assets/audio/harvest.wav',
        mist: 'assets/audio/mist.wav',
        upgrade: 'assets/audio/upgrade.wav',
        alert: 'assets/audio/alert.wav',
        delivery: 'assets/audio/delivery.wav',
        maint: 'assets/audio/maint.wav',
      });
    }
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, fadeMs: 600 });
    }
  }

  play(key: 'click' | 'plant' | 'harvest' | 'mist' | 'upgrade' | 'alert' | 'delivery' | 'maint'): void {
    if (!this.loaded) return;
    this.audio.playSfx(key, { jitter: 0.05 });
  }

  toggleMute(): boolean {
    const muted = this.audio.toggleMute();
    if (!muted && this.loaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, fadeMs: 300 });
    }
    return muted;
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }
}
