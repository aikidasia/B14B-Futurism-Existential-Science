import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class LabAudio {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.28,
      sfxVolume: 0.55,
      muteStorageKey: 'carbon_balance_lab_muted',
      defaultSfxMinGapMs: 50,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.audio.load({
      bgm: 'assets/audio/bgm_lab.mp3',
      build: 'assets/audio/sfx_build.wav',
      fan: 'assets/audio/sfx_fan_hum.wav',
      balance: 'assets/audio/sfx_balance.wav',
      short_circuit: 'assets/audio/sfx_short_circuit.wav',
      permit_freeze: 'assets/audio/sfx_permit_freeze.wav',
      popup: 'assets/audio/sfx_popup.wav',
      refund: 'assets/audio/sfx_refund.wav',
      victory: 'assets/audio/sfx_victory.wav',
    });
  }

  public unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.28, fadeMs: 600 });
    }
  }

  public playBuild(isFan = false): void {
    this.audio.playSfx('build', { volume: 0.6, jitter: 0.05 });
    if (isFan) {
      this.audio.playSfx('fan', { volume: 0.42, jitter: 0.04 });
    }
  }

  public playRefund(): void {
    this.audio.playSfx('refund', { volume: 0.5 });
  }

  public playBalance(): void {
    this.audio.playSfx('balance', { volume: 0.6 });
  }

  public playShortCircuit(): void {
    this.audio.playSfx('short_circuit', { volume: 0.68 });
  }

  public playPermitFreeze(): void {
    this.audio.playSfx('permit_freeze', { volume: 0.62 });
  }

  public playPopup(): void {
    this.audio.playSfx('popup', { volume: 0.48 });
  }

  public playVictory(): void {
    this.audio.playSfx('victory', { volume: 0.72 });
  }

  public toggleMute(): boolean {
    this.audio.toggleMute();
    return this.audio.isMuted();
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }

  public dispose(): void {
    this.audio.dispose();
  }
}
