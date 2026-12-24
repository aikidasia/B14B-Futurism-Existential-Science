import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/bgm_compass.mp3',
  pickup: 'assets/audio/sfx_pickup.wav',
  drop: 'assets/audio/sfx_drop.wav',
  reveal: 'assets/audio/sfx_reveal.wav',
  correct: 'assets/audio/sfx_correct.wav',
  surprise: 'assets/audio/sfx_surprise.wav',
  budgetUp: 'assets/audio/sfx_budget_up.wav',
  budgetDown: 'assets/audio/sfx_budget_down.wav',
  milestone: 'assets/audio/sfx_milestone.wav',
};

export type SfxKey =
  | 'pickup'
  | 'drop'
  | 'reveal'
  | 'correct'
  | 'surprise'
  | 'budgetUp'
  | 'budgetDown'
  | 'milestone';

export class SoundController {
  private audio: AudioManager;
  private loaded = false;
  private loadingPromise: Promise<void> | null = null;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.28,
      sfxVolume: 0.55,
      muteStorageKey: 'calibrate_odds_muted',
      defaultSfxMinGapMs: 40,
    });
  }

  public unlockAndStart(): void {
    this.audio.unlock();
    if (!this.loadingPromise) {
      this.loadingPromise = this.audio.load(TRACKS).then(() => {
        this.loaded = true;
        if (!this.bgmStarted) {
          this.bgmStarted = true;
          this.audio.playBgm('bgm', { loop: true, volume: 0.28, fadeMs: 600 });
        }
      });
    } else if (this.loaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.28, fadeMs: 600 });
    }
  }

  public play(key: SfxKey, rate = 1.0): void {
    if (!this.loaded) return;
    this.audio.playSfx(key, { volume: 0.55, rate, jitter: 0.04 });
  }

  public toggleMute(): boolean {
    return this.audio.toggleMute();
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }
}
