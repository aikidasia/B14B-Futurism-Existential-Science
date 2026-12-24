import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/lab_ambient.mp3',
  tick: 'assets/audio/sfx_tick.wav',
  click: 'assets/audio/sfx_click.wav',
  chime: 'assets/audio/sfx_chime.wav',
  spray: 'assets/audio/sfx_spray.wav',
  warning: 'assets/audio/sfx_warning.wav',
  shock: 'assets/audio/sfx_shock.wav',
  victory: 'assets/audio/sfx_victory.wav',
};

export class LabAudio {
  private readonly manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.28,
      sfxVolume: 0.52,
      muteStorageKey: 'sky_shield_balance_muted',
      defaultSfxMinGapMs: 65,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.manager.load(TRACKS);
  }

  unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.26, fadeMs: 700 });
    }
  }

  playTick(): void {
    this.manager.playSfx('tick', { volume: 0.32, jitter: 0.06, minGapMs: 75 });
  }

  playClick(): void {
    this.manager.playSfx('click', { volume: 0.42, jitter: 0.04, minGapMs: 60 });
  }

  playChime(): void {
    this.manager.playSfx('chime', { volume: 0.48, minGapMs: 180 });
  }

  playSpray(): void {
    this.manager.playSfx('spray', { volume: 0.36, minGapMs: 420 });
  }

  playWarning(): void {
    this.manager.playSfx('warning', { volume: 0.45, minGapMs: 900 });
  }

  playShock(): void {
    this.manager.playSfx('shock', { volume: 0.62, minGapMs: 1200 });
  }

  playVictory(): void {
    this.manager.playSfx('victory', { volume: 0.56, minGapMs: 500 });
  }

  toggleMute(): boolean {
    const muted = this.manager.toggleMute();
    if (!muted) {
      this.unlockAndStartBgm();
    }
    return muted;
  }

  isMuted(): boolean {
    return this.manager.isMuted();
  }
}
