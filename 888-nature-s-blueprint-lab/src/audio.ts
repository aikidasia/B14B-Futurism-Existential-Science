import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/lab_bgm.mp3',
  click: 'assets/audio/sfx_click.wav',
  tick: 'assets/audio/sfx_slider_tick.wav',
  popup: 'assets/audio/sfx_popup.wav',
  matchOk: 'assets/audio/sfx_match_ok.wav',
  matchErr: 'assets/audio/sfx_match_err.wav',
  whoosh: 'assets/audio/sfx_tunnel_whoosh.wav',
  fanfare: 'assets/audio/sfx_badge_fanfare.wav',
};

export class LabAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor(initialMuted = false) {
    this.mgr = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muted: initialMuted,
      muteStorageKey: 'natures_blueprint_lab_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  async unlockAndStart(): Promise<void> {
    this.mgr.unlock();
    if (!this.loaded) {
      this.loaded = true;
      await this.mgr.load(TRACKS);
    }
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  playClick(): void {
    this.mgr.playSfx('click', { volume: 0.65, jitter: 0.04 });
  }

  playTick(): void {
    this.mgr.playSfx('tick', { volume: 0.35, minGapMs: 55, jitter: 0.06 });
  }

  playPopup(): void {
    this.mgr.playSfx('popup', { volume: 0.65 });
  }

  playMatchOk(): void {
    this.mgr.playSfx('matchOk', { volume: 0.78 });
  }

  playMatchErr(): void {
    this.mgr.playSfx('matchErr', { volume: 0.7 });
  }

  playWhoosh(): void {
    this.mgr.playSfx('whoosh', { volume: 0.65, minGapMs: 250 });
  }

  playFanfare(): void {
    this.mgr.playSfx('fanfare', { volume: 0.85 });
  }

  toggleMute(): boolean {
    this.mgr.toggleMute();
    return this.mgr.isMuted();
  }

  setMuted(muted: boolean): void {
    this.mgr.setMuted(muted);
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }

  dispose(): void {
    this.mgr.dispose();
  }
}
