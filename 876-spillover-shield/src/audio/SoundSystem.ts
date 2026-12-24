import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class SoundSystem {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor(initialMuted = false) {
    this.audio = createAudio({
      bgmVolume: 0.32,
      sfxVolume: 0.65,
      muted: initialMuted,
      muteStorageKey: 'spillover_shield_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.audio.load({
      bgm: 'assets/audio/bgm_meadow.mp3',
      place_forest: 'assets/audio/place_forest.wav',
      upgrade_clean: 'assets/audio/upgrade_clean.wav',
      place_clinic: 'assets/audio/place_clinic.wav',
      place_farm: 'assets/audio/place_farm.wav',
      milestone: 'assets/audio/milestone.wav',
      popup_open: 'assets/audio/popup_open.wav',
      ui_click: 'assets/audio/ui_click.wav',
      error: 'assets/audio/error.wav',
    });
  }

  public unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.30, fadeMs: 600 });
    }
  }

  public playSfx(
    key:
      | 'place_forest'
      | 'upgrade_clean'
      | 'place_clinic'
      | 'place_farm'
      | 'milestone'
      | 'popup_open'
      | 'ui_click'
      | 'error'
  ): void {
    this.audio.playSfx(key, { jitter: 0.04 });
  }

  public toggleMute(): boolean {
    const nowMuted = this.audio.toggleMute();
    return nowMuted;
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }

  public setMuted(muted: boolean): void {
    this.audio.setMuted(muted);
  }
}
