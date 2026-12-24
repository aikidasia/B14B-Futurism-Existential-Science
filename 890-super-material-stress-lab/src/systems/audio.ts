import { createAudio, AudioManager } from '@pillowfort/web-kit/audio';

const SFX_TRACKS: Record<string, string> = {
  bgm: 'assets/audio/lab_bgm.mp3',
  click: 'assets/audio/sfx_click.wav',
  slider: 'assets/audio/sfx_slider.wav',
  buy: 'assets/audio/sfx_buy.wav',
  clink: 'assets/audio/sfx_clink.wav',
  flare: 'assets/audio/sfx_flare.wav',
  vent: 'assets/audio/sfx_vent.wav',
  shatter: 'assets/audio/sfx_shatter.wav',
  success: 'assets/audio/sfx_success.wav'
};

export class LabAudio {
  private manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.32,
      sfxVolume: 0.72,
      muteStorageKey: 'super_material_lab_muted',
      defaultSfxMinGapMs: 45
    });
  }

  public async unlockAndStartBgm(): Promise<void> {
    this.manager.unlock();
    if (!this.loaded) {
      this.loaded = true;
      await this.manager.load(SFX_TRACKS);
    }
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.32, fadeMs: 600 });
    }
  }

  public isMuted(): boolean {
    return this.manager.isMuted();
  }

  public toggleMute(): boolean {
    this.manager.toggleMute();
    return this.manager.isMuted();
  }

  public playClick(): void {
    this.manager.playSfx('click', { volume: 0.55, jitter: 0.05 });
  }

  public playSlider(): void {
    this.manager.playSfx('slider', { volume: 0.35, minGapMs: 70, jitter: 0.08 });
  }

  public playBuy(): void {
    this.manager.playSfx('buy', { volume: 0.7 });
  }

  public playClink(): void {
    this.manager.playSfx('clink', { volume: 0.55, jitter: 0.06 });
  }

  public playFlare(): void {
    this.manager.playSfx('flare', { volume: 0.8 });
  }

  public playVent(): void {
    this.manager.playSfx('vent', { volume: 0.78 });
  }

  public playShatter(): void {
    this.manager.playSfx('shatter', { volume: 0.85 });
  }

  public playSuccess(): void {
    this.manager.playSfx('success', { volume: 0.8 });
  }

  public dispose(): void {
    this.manager.dispose();
  }
}
