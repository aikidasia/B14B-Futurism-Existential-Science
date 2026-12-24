import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'paper'
  | 'stamp_gold'
  | 'stamp_reject'
  | 'stamp_revise'
  | 'scanner'
  | 'alert'
  | 'click'
  | 'error'
  | 'fanfare';

class SoundController {
  private audio: AudioManager;
  private loaded = false;
  private loadingPromise: Promise<void> | null = null;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.28,
      sfxVolume: 0.62,
      muteStorageKey: 'replication_desk_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  public unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.loadingPromise) {
      this.loadingPromise = this.audio
        .load({
          bgm: 'assets/audio/bgm_desk.mp3',
          paper: 'assets/audio/sfx_paper.wav',
          stamp_gold: 'assets/audio/sfx_stamp_gold.wav',
          stamp_reject: 'assets/audio/sfx_stamp_reject.wav',
          stamp_revise: 'assets/audio/sfx_stamp_revise.wav',
          scanner: 'assets/audio/sfx_scanner.wav',
          alert: 'assets/audio/sfx_alert.wav',
          click: 'assets/audio/sfx_click.wav',
          error: 'assets/audio/sfx_error.wav',
          fanfare: 'assets/audio/sfx_fanfare.wav',
        })
        .then(() => {
          this.loaded = true;
          if (!this.bgmStarted) {
            this.bgmStarted = true;
            this.audio.playBgm('bgm', { loop: true, volume: 0.28, fadeMs: 600 });
          }
        })
        .catch(() => {
          // Graceful fallback if audio unavailable in headless environments
        });
    } else if (this.loaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.28, fadeMs: 600 });
    }
  }

  public play(key: SfxKey, rate = 1.0): void {
    if (!this.loaded) return;
    this.audio.playSfx(key, { volume: 0.7, rate, jitter: 0.04 });
  }

  public toggleMute(): boolean {
    const next = this.audio.toggleMute();
    return next;
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }
}

export const sound = new SoundController();
