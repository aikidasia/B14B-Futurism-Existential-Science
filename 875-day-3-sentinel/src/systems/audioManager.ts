import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'click'
  | 'sensor'
  | 'diag'
  | 'vaccine'
  | 'alert'
  | 'outage'
  | 'power_ok'
  | 'mutation'
  | 'win'
  | 'lose';

export class SoundController {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.28,
      sfxVolume: 0.55,
      muteStorageKey: 'day3_sentinel_muted',
      defaultSfxMinGapMs: 65,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.audio.load({
        bgm: 'assets/audio/bgm_telemetry.mp3',
        click: 'assets/audio/sfx_click.wav',
        sensor: 'assets/audio/sfx_sensor.wav',
        diag: 'assets/audio/sfx_diag.wav',
        vaccine: 'assets/audio/sfx_vaccine.wav',
        alert: 'assets/audio/sfx_alert.wav',
        outage: 'assets/audio/sfx_outage.wav',
        power_ok: 'assets/audio/sfx_power_ok.wav',
        mutation: 'assets/audio/sfx_mutation.wav',
        win: 'assets/audio/sfx_win.wav',
        lose: 'assets/audio/sfx_lose.wav',
      });
    } catch {
      // Ignore load errors in headless environments
    }
  }

  public unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.28, fadeMs: 600 });
    }
  }

  public playSfx(key: SfxKey, rate = 1): void {
    this.audio.playSfx(key, { rate, jitter: 0.04 });
  }

  public toggleMute(): boolean {
    return this.audio.toggleMute();
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }

  public dispose(): void {
    this.audio.dispose();
  }
}
