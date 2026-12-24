import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'click'
  | 'upgrade'
  | 'radar'
  | 'alarm'
  | 'shield'
  | 'power'
  | 'storm'
  | 'clear'
  | 'freeze';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/arctic_ambient.mp3',
  click: 'assets/audio/sfx_click.wav',
  upgrade: 'assets/audio/sfx_upgrade.wav',
  radar: 'assets/audio/sfx_radar.wav',
  alarm: 'assets/audio/sfx_alarm.wav',
  shield: 'assets/audio/sfx_shield.wav',
  power: 'assets/audio/sfx_power_route.wav',
  storm: 'assets/audio/sfx_storm_hit.wav',
  clear: 'assets/audio/sfx_cycle_clear.wav',
  freeze: 'assets/audio/sfx_freeze.wav',
};

export class AudioSystem {
  private audio: AudioManager;
  private loaded = false;
  private loadingPromise: Promise<void> | null = null;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: 'arctic_seed_network_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  public unlockAndStartBgm(): void {
    void this.audio.unlock();
    if (!this.loadingPromise) {
      this.loadingPromise = this.audio.load(TRACKS).then(() => {
        this.loaded = true;
        if (!this.bgmStarted) {
          this.bgmStarted = true;
          this.audio.playBgm('bgm', { loop: true, fadeMs: 600 });
        }
      });
    } else if (this.loaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, fadeMs: 600 });
    }
  }

  public playSfx(key: SfxKey, volume = 1.0): void {
    if (!this.loaded) return;
    this.audio.playSfx(key, { volume });
  }

  public toggleMute(): boolean {
    const next = this.audio.toggleMute();
    return next;
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }

  public dispose(): void {
    this.audio.dispose();
  }
}
