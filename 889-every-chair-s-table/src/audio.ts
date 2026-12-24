import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxName =
  | 'chair_switch'
  | 'slider_tick'
  | 'ledger_update'
  | 'popup'
  | 'treaty_signed'
  | 'warning';

export class SoundController {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: 'every_chairs_table_muted',
      defaultSfxMinGapMs: 55,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.audio.load({
      bgm: 'assets/audio/bgm_contemplative.mp3',
      chair_switch: 'assets/audio/sfx_chair_switch.wav',
      slider_tick: 'assets/audio/sfx_slider_tick.wav',
      ledger_update: 'assets/audio/sfx_ledger_update.wav',
      popup: 'assets/audio/sfx_popup.wav',
      treaty_signed: 'assets/audio/sfx_treaty_signed.wav',
      warning: 'assets/audio/sfx_warning.wav',
    });
  }

  public unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 900 });
    }
  }

  public playSfx(name: SfxName): void {
    this.audio.unlock();
    const minGap = name === 'slider_tick' ? 75 : 50;
    this.audio.playSfx(name, { minGapMs: minGap, jitter: 0.04 });
  }

  public toggleMute(): boolean {
    this.audio.unlock();
    this.audio.toggleMute();
    return this.audio.isMuted();
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }

  public dispose(): void {
    this.audio.dispose();
  }
}
