import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class AudioController {
  private manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.32,
      sfxVolume: 0.65,
      muteStorageKey: 'soot_statecraft_muted',
      defaultSfxMinGapMs: 55,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.manager.load({
        bgm: 'assets/audio/bgm_diplomacy.mp3',
        ui_click: 'assets/audio/ui_click.wav',
        radar_ping: 'assets/audio/radar_ping.wav',
        telemetry_beep: 'assets/audio/telemetry_beep.wav',
        treaty_chime: 'assets/audio/treaty_chime.wav',
        alert_chime: 'assets/audio/alert_chime.wav',
        slider_tick: 'assets/audio/slider_tick.wav',
      });
    } catch {
      // Non-fatal in headless or offline contexts
    }
  }

  public unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.32, fadeMs: 1200 });
    }
  }

  public playClick(): void {
    this.manager.playSfx('ui_click', { volume: 0.55, minGapMs: 40 });
  }

  public playRadarPing(): void {
    this.manager.playSfx('radar_ping', { volume: 0.6, minGapMs: 120 });
  }

  public playTelemetryBeep(): void {
    this.manager.playSfx('telemetry_beep', { volume: 0.65, minGapMs: 90 });
  }

  public playTreatyChime(): void {
    this.manager.playSfx('treaty_chime', { volume: 0.85, minGapMs: 250 });
  }

  public playAlertChime(): void {
    this.manager.playSfx('alert_chime', { volume: 0.55, minGapMs: 200 });
  }

  public playSliderTick(): void {
    this.manager.playSfx('slider_tick', { volume: 0.3, minGapMs: 70 });
  }

  public toggleMute(): boolean {
    this.manager.toggleMute();
    return this.manager.isMuted();
  }

  public isMuted(): boolean {
    return this.manager.isMuted();
  }
}
