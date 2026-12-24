import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'ui_click'
  | 'place_glass'
  | 'place_copper'
  | 'place_bentonite'
  | 'place_granite'
  | 'seismic_rumble'
  | 'water_flow'
  | 'certify_chime'
  | 'fail_crack';

export class GameAudio {
  private readonly mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.78,
      muteStorageKey: 'dba_audio_muted',
      defaultSfxMinGapMs: 55,
    });
  }

  async preload(): Promise<void> {
    if (this.loaded) return;
    await this.mgr.load({
      bgm: 'assets/audio/bgm_underground.mp3',
      ui_click: 'assets/audio/ui_click.wav',
      place_glass: 'assets/audio/place_glass.wav',
      place_copper: 'assets/audio/place_copper.wav',
      place_bentonite: 'assets/audio/place_bentonite.wav',
      place_granite: 'assets/audio/place_granite.wav',
      seismic_rumble: 'assets/audio/seismic_rumble.wav',
      water_flow: 'assets/audio/water_flow.wav',
      certify_chime: 'assets/audio/certify_chime.wav',
      fail_crack: 'assets/audio/fail_crack.wav',
    });
    this.loaded = true;
  }

  unlockAndStartBgm(): void {
    this.mgr.unlock();
    if (!this.bgmStarted && this.loaded) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, fadeMs: 900 });
    }
  }

  play(key: SfxKey, opts?: { volume?: number; jitter?: number }): void {
    this.mgr.unlock();
    if (!this.bgmStarted && this.loaded) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, fadeMs: 900 });
    }
    this.mgr.playSfx(key, {
      volume: opts?.volume ?? 0.85,
      jitter: opts?.jitter ?? 0.04,
    });
  }

  toggleMute(): boolean {
    const muted = this.mgr.toggleMute();
    return muted;
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }
}
