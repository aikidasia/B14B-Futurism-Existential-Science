import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class BlueprintAudio {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      defaultSfxMinGapMs: 65,
      muteStorageKey: 'green_basin_muted',
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.audio.load({
      bgm: 'assets/audio/bgm_blueprint.mp3',
      click: 'assets/audio/sfx_click.wav',
      scrape: 'assets/audio/sfx_scrape.wav',
      hiss: 'assets/audio/sfx_hiss.wav',
      alert: 'assets/audio/sfx_alert.wav',
      dispatch: 'assets/audio/sfx_dispatch.wav',
      complete: 'assets/audio/sfx_complete.wav',
    });
  }

  public unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 900 });
    }
  }

  public playClick(): void {
    this.audio.playSfx('click', { volume: 0.55, jitter: 0.05, minGapMs: 45 });
  }

  public playDispatch(): void {
    this.audio.playSfx('dispatch', { volume: 0.6, jitter: 0.06, minGapMs: 90 });
  }

  public playScrub(): void {
    this.audio.playSfx('scrape', { volume: 0.45, jitter: 0.12, minGapMs: 320 });
    this.audio.playSfx('hiss', { volume: 0.36, rate: 1.05, jitter: 0.1, minGapMs: 420 });
  }

  public playAlert(): void {
    this.audio.playSfx('alert', { volume: 0.72, minGapMs: 450 });
  }

  public playComplete(): void {
    this.audio.playSfx('complete', { volume: 0.75, minGapMs: 400 });
  }

  public toggleMute(): boolean {
    const muted = this.audio.toggleMute();
    if (!muted) {
      this.unlockAndStartBgm();
      this.playClick();
    }
    return muted;
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }

  public dispose(): void {
    this.audio.dispose();
  }
}
