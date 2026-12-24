import { createAudio } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'ui_click'
  | 'fold_click'
  | 'stress_hum'
  | 'fairing_crunch'
  | 'fairing_lock'
  | 'rocket_launch'
  | 'actuator_whir'
  | 'deploy_success';

export class GameAudio {
  private audio = createAudio({
    bgmVolume: 0.34,
    sfxVolume: 0.72,
    muteStorageKey: 'orbital_origami_muted',
    defaultSfxMinGapMs: 70,
  });

  private loaded = false;
  private bgmStarted = false;

  async preload(): Promise<void> {
    if (this.loaded) return;
    await this.audio.load({
      bgm: 'assets/audio/space_ambient.mp3',
      ui_click: 'assets/audio/ui_click.wav',
      fold_click: 'assets/audio/fold_click.wav',
      stress_hum: 'assets/audio/stress_hum.wav',
      fairing_crunch: 'assets/audio/fairing_crunch.wav',
      fairing_lock: 'assets/audio/fairing_lock.wav',
      rocket_launch: 'assets/audio/rocket_launch.wav',
      actuator_whir: 'assets/audio/actuator_whir.wav',
      deploy_success: 'assets/audio/deploy_success.wav',
    });
    this.loaded = true;
  }

  unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted && this.loaded) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  play(key: SfxKey, opts?: { volume?: number; rate?: number; jitter?: number; minGapMs?: number }): void {
    if (!this.loaded) return;
    this.audio.playSfx(key, opts);
  }

  toggleMute(): boolean {
    return this.audio.toggleMute();
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }

  dispose(): void {
    this.audio.dispose();
  }
}
