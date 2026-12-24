import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'click'
  | 'water'
  | 'net_zero'
  | 'grant'
  | 'warning'
  | 'crisis'
  | 'win'
  | 'lose';

export class AudioController {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.62,
      muteStorageKey: 'carbon_bathtub_mute',
      defaultSfxMinGapMs: 55,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.mgr.load({
        bgm: 'assets/audio/bgm_climate_lab.mp3',
        click: 'assets/audio/sfx_click.wav',
        water: 'assets/audio/sfx_water_flow.wav',
        net_zero: 'assets/audio/sfx_net_zero.wav',
        grant: 'assets/audio/sfx_grant.wav',
        warning: 'assets/audio/sfx_warning.wav',
        crisis: 'assets/audio/sfx_crisis.wav',
        win: 'assets/audio/sfx_win.wav',
        lose: 'assets/audio/sfx_lose.wav',
      });
    } catch {
      // Non-fatal in headless environments without audio codec
    }
  }

  unlockAndStartBgm(): void {
    this.mgr.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 900 });
    }
  }

  playSfx(key: SfxKey, opts?: { volume?: number; rate?: number; jitter?: number }): void {
    this.mgr.unlock();
    this.mgr.playSfx(key, opts);
  }

  toggleMute(): boolean {
    this.mgr.unlock();
    this.mgr.toggleMute();
    return this.mgr.isMuted();
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }
}
