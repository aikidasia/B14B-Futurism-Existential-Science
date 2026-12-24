import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

class GameAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.28,
      sfxVolume: 0.55,
      muteStorageKey: 'paperclip_paradox_muted',
      defaultSfxMinGapMs: 55,
    });
  }

  async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.mgr.load({
      bgm: 'assets/audio/bgm_console.mp3',
      click: 'assets/audio/sfx_click.wav',
      deploy: 'assets/audio/sfx_deploy.wav',
      alarm: 'assets/audio/sfx_alarm.wav',
      patch_ok: 'assets/audio/sfx_patch_ok.wav',
      patch_bad: 'assets/audio/sfx_patch_bad.wav',
      clink: 'assets/audio/sfx_clink.wav',
      flash: 'assets/audio/sfx_flash.wav',
      win: 'assets/audio/sfx_win.wav',
      gameover: 'assets/audio/sfx_gameover.wav',
    });
  }

  unlockAndStartBgm(): void {
    void this.mgr.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.28, fadeMs: 600 });
    }
  }

  playClick(): void {
    this.mgr.playSfx('click', { volume: 0.42, jitter: 0.06 });
  }

  playDeploy(): void {
    this.mgr.playSfx('deploy', { volume: 0.55 });
  }

  playAlarm(): void {
    this.mgr.playSfx('alarm', { volume: 0.55 });
  }

  playPatchOk(): void {
    this.mgr.playSfx('patch_ok', { volume: 0.6 });
  }

  playPatchBad(): void {
    this.mgr.playSfx('patch_bad', { volume: 0.5 });
  }

  playClink(): void {
    this.mgr.playSfx('clink', { volume: 0.34, jitter: 0.14, minGapMs: 120 });
  }

  playFlash(): void {
    this.mgr.playSfx('flash', { volume: 0.52 });
  }

  playWin(): void {
    this.mgr.playSfx('win', { volume: 0.6 });
  }

  playGameOver(): void {
    this.mgr.playSfx('gameover', { volume: 0.6 });
  }

  toggleMute(): boolean {
    return this.mgr.toggleMute();
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }
}

export const gameAudio = new GameAudio();
