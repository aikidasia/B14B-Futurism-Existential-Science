import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class FoundryAudio {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: 'zero_carbon_foundry_muted',
      defaultSfxMinGapMs: 60,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.audio.load({
      bgm: 'assets/audio/foundry_bgm.mp3',
      kiln_hum: 'assets/audio/kiln_hum.wav',
      steel_arc: 'assets/audio/steel_arc.wav',
      h2_valve: 'assets/audio/h2_valve.wav',
      upgrade_chime: 'assets/audio/upgrade_chime.wav',
      cash_chime: 'assets/audio/cash_chime.wav',
      alert_buzzer: 'assets/audio/alert_buzzer.wav',
      ui_click: 'assets/audio/ui_click.wav',
      victory_fanfare: 'assets/audio/victory_fanfare.wav',
    });
  }

  public unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  public playSfx(
    key:
      | 'kiln_hum'
      | 'steel_arc'
      | 'h2_valve'
      | 'upgrade_chime'
      | 'cash_chime'
      | 'alert_buzzer'
      | 'ui_click'
      | 'victory_fanfare',
    volume = 0.7,
  ): void {
    this.audio.playSfx(key, { volume, jitter: 0.05 });
  }

  public toggleMute(): boolean {
    const muted = this.audio.toggleMute();
    return muted;
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }
}
