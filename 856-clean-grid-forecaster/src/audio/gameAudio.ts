import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey = 'place' | 'remove' | 'click' | 'alert' | 'battery' | 'popup' | 'success';

export class GameAudio {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.35,
      sfxVolume: 0.65,
      muteStorageKey: 'clean_grid_muted',
      defaultSfxMinGapMs: 60,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.audio.load({
        bgm: 'assets/audio/bgm.mp3',
        place: 'assets/audio/place.wav',
        remove: 'assets/audio/remove.wav',
        click: 'assets/audio/click.wav',
        alert: 'assets/audio/alert.wav',
        battery: 'assets/audio/battery.wav',
        popup: 'assets/audio/popup.wav',
        success: 'assets/audio/success.wav',
      });
    } catch {
      // Ignore audio load failures in headless environments
    }
  }

  public unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.32, fadeMs: 600 });
    }
  }

  public playSfx(key: SfxKey, volume = 0.7): void {
    this.audio.unlock();
    this.audio.playSfx(key, { volume, jitter: 0.04 });
  }

  public toggleMute(): boolean {
    const next = !this.audio.isMuted();
    this.audio.setMuted(next);
    return next;
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }
}
