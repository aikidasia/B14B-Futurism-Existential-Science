import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class GameAudio {
  private manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.32,
      sfxVolume: 0.65,
      muteStorageKey: 'feed_rewild_muted',
      defaultSfxMinGapMs: 55,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.manager.load({
      bgm: 'assets/audio/bgm_meadow.mp3',
      click: 'assets/audio/click.wav',
      place: 'assets/audio/place_farm.wav',
      rewild: 'assets/audio/rewild.wav',
      upgrade: 'assets/audio/upgrade.wav',
      milestone: 'assets/audio/milestone.wav',
      alert: 'assets/audio/alert.wav',
    });
  }

  public unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.32, fadeMs: 600 });
    }
  }

  public playSfx(key: 'click' | 'place' | 'rewild' | 'upgrade' | 'milestone' | 'alert'): void {
    this.manager.playSfx(key, { jitter: 0.04 });
  }

  public toggleMute(): boolean {
    this.manager.toggleMute();
    return this.manager.isMuted();
  }

  public isMuted(): boolean {
    return this.manager.isMuted();
  }
}
