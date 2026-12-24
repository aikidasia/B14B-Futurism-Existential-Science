import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'scan_ping'
  | 'drill_hum'
  | 'thermal_pulse'
  | 'valve_hiss'
  | 'seismic_rumble'
  | 'milestone_chime'
  | 'ui_click'
  | 'alert_ping';

export class GameAudio {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: 'deep_heat_loops_muted',
      defaultSfxMinGapMs: 70
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.audio.load({
      bgm: 'assets/audio/bgm_geothermal.mp3',
      scan_ping: 'assets/audio/scan_ping.wav',
      drill_hum: 'assets/audio/drill_hum.wav',
      thermal_pulse: 'assets/audio/thermal_pulse.wav',
      valve_hiss: 'assets/audio/valve_hiss.wav',
      seismic_rumble: 'assets/audio/seismic_rumble.wav',
      milestone_chime: 'assets/audio/milestone_chime.wav',
      ui_click: 'assets/audio/ui_click.wav',
      alert_ping: 'assets/audio/alert_ping.wav'
    });
  }

  public unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  public play(key: SfxKey, opts?: { volume?: number; rate?: number; jitter?: number }): void {
    this.audio.playSfx(key, {
      volume: opts?.volume ?? 0.65,
      rate: opts?.rate ?? 1,
      jitter: opts?.jitter ?? 0.05
    });
  }

  public toggleMute(): boolean {
    this.audio.toggleMute();
    return this.audio.isMuted();
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }
}
