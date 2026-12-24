import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'water'
  | 'build'
  | 'plant'
  | 'bird'
  | 'wolf'
  | 'milestone'
  | 'ui'
  | 'warning';

class SoundController {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.36,
      sfxVolume: 0.65,
      muteStorageKey: 'wca_muted',
      defaultSfxMinGapMs: 70,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.audio.load({
      bgm: 'assets/audio/bgm_nature.mp3',
      water: 'assets/audio/sfx_water.wav',
      build: 'assets/audio/sfx_build.wav',
      plant: 'assets/audio/sfx_plant.wav',
      bird: 'assets/audio/sfx_bird.wav',
      wolf: 'assets/audio/sfx_wolf.wav',
      milestone: 'assets/audio/sfx_milestone.wav',
      ui: 'assets/audio/sfx_ui.wav',
      warning: 'assets/audio/sfx_warning.wav',
    });
  }

  public unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 900 });
    }
  }

  public play(key: SfxKey, opts?: { volume?: number; rate?: number; jitter?: number }): void {
    this.audio.unlock();
    this.audio.playSfx(key, {
      volume: opts?.volume ?? 0.7,
      rate: opts?.rate ?? 1,
      jitter: opts?.jitter ?? 0.06,
    });
  }

  public toggleMute(): boolean {
    const next = this.audio.toggleMute();
    if (!next && !this.bgmStarted) {
      this.unlockAndStartBgm();
    }
    return next;
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }
}

export const sound = new SoundController();
