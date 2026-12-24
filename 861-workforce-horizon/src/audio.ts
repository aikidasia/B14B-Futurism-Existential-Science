import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class AudioController {
  private manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: 'workforce_horizon_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.manager.load({
      bgm: 'assets/audio/bgm_horizon.mp3',
      tick: 'assets/audio/sfx_tick.wav',
      click: 'assets/audio/sfx_click.wav',
      milestone: 'assets/audio/sfx_milestone.wav',
      alert: 'assets/audio/sfx_alert.wav',
      grant: 'assets/audio/sfx_grant.wav',
      quarter: 'assets/audio/sfx_quarter.wav',
      victory: 'assets/audio/sfx_victory.wav',
    });
  }

  unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  playTick(): void {
    this.manager.playSfx('tick', { volume: 0.38, jitter: 0.06, minGapMs: 55 });
  }

  playClick(): void {
    this.manager.playSfx('click', { volume: 0.55, jitter: 0.04, minGapMs: 60 });
  }

  playMilestone(): void {
    this.manager.playSfx('milestone', { volume: 0.78 });
  }

  playAlert(): void {
    this.manager.playSfx('alert', { volume: 0.72 });
  }

  playGrant(): void {
    this.manager.playSfx('grant', { volume: 0.78 });
  }

  playQuarter(): void {
    this.manager.playSfx('quarter', { volume: 0.42 });
  }

  playVictory(): void {
    this.manager.playSfx('victory', { volume: 0.82 });
  }

  toggleMute(): boolean {
    this.manager.toggleMute();
    return this.manager.isMuted();
  }

  isMuted(): boolean {
    return this.manager.isMuted();
  }

  dispose(): void {
    this.manager.dispose();
  }
}
