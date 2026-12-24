import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'click'
  | 'pump'
  | 'sparger'
  | 'algae'
  | 'scaffold'
  | 'hepa'
  | 'alert'
  | 'harvest';

export class LabAudio {
  private readonly audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.28,
      sfxVolume: 0.55,
      muteStorageKey: 'cellular_harvest_muted',
      defaultSfxMinGapMs: 60,
    });
  }

  async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.audio.load({
      bgm_lab: 'assets/audio/bgm_lab.mp3',
      click: 'assets/audio/sfx_click.wav',
      pump: 'assets/audio/sfx_pump.wav',
      sparger: 'assets/audio/sfx_sparger.wav',
      algae: 'assets/audio/sfx_algae.wav',
      scaffold: 'assets/audio/sfx_scaffold.wav',
      hepa: 'assets/audio/sfx_hepa.wav',
      alert: 'assets/audio/sfx_alert.wav',
      harvest: 'assets/audio/sfx_harvest.wav',
    });
  }

  unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm_lab', { loop: true, volume: 0.28, fadeMs: 600 });
    }
  }

  play(key: SfxKey, rate = 1.0): void {
    this.audio.playSfx(key, { volume: 0.65, rate, jitter: 0.04 });
  }

  toggleMute(): boolean {
    this.audio.toggleMute();
    return this.audio.isMuted();
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }

  dispose(): void {
    this.audio.dispose();
  }
}
