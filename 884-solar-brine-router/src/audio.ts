import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/bgm_ocean_circuit.mp3',
  pipe: 'assets/audio/sfx_pipe_connect.wav',
  power: 'assets/audio/sfx_power_connect.wav',
  disconnect: 'assets/audio/sfx_disconnect.wav',
  acid: 'assets/audio/sfx_acid_wash.wav',
  mineral: 'assets/audio/sfx_mineral.wav',
  dialogue: 'assets/audio/sfx_dialogue.wav',
  warning: 'assets/audio/sfx_warning.wav',
  win: 'assets/audio/sfx_win.wav',
  click: 'assets/audio/sfx_ui_click.wav',
};

export class GameAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.62,
      muteStorageKey: 'solar_brine_router_muted',
      defaultSfxMinGapMs: 70,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.mgr.load(TRACKS);
  }

  unlockAndStartBgm(): void {
    this.mgr.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  playSfx(
    key: 'pipe' | 'power' | 'disconnect' | 'acid' | 'mineral' | 'dialogue' | 'warning' | 'win' | 'click',
    opts?: { volume?: number; rate?: number; jitter?: number }
  ): void {
    this.mgr.playSfx(key, opts);
  }

  toggleMute(): boolean {
    const next = this.mgr.toggleMute();
    return next;
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }
}
