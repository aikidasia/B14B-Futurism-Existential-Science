import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'click'
  | 'pillar'
  | 'biotech'
  | 'decade'
  | 'stress'
  | 'milestone'
  | 'celebrate';

export class SoundManager {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: 'healthspan_horizon_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  async unlockAndStart(): Promise<void> {
    this.audio.unlock();
    if (!this.loaded) {
      this.loaded = true;
      await this.audio.load({
        bgm: 'assets/audio/horizon_bgm.mp3',
        click: 'assets/audio/click.wav',
        pillar: 'assets/audio/pillar.wav',
        biotech: 'assets/audio/biotech.wav',
        decade: 'assets/audio/decade.wav',
        stress: 'assets/audio/stress.wav',
        milestone: 'assets/audio/milestone.wav',
        celebrate: 'assets/audio/celebrate.wav',
      });
    }
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, fadeMs: 600 });
    }
  }

  play(key: SfxKey): void {
    if (!this.loaded) return;
    this.audio.playSfx(key, { jitter: 0.04 });
  }

  toggleMute(): boolean {
    this.audio.unlock();
    const muted = this.audio.toggleMute();
    if (!muted && !this.bgmStarted) {
      void this.unlockAndStart();
    }
    return muted;
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }
}
