import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'cryo_hiss'
  | 'mag_hum'
  | 'levitate_lock'
  | 'quench_alarm'
  | 'check_stamp'
  | 'publish_fanfare'
  | 'ui_click';

export class LabAudio {
  private manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor(initialMuted = false) {
    this.manager = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muted: initialMuted,
      muteStorageKey: 'zero_loss_lab_muted',
      defaultSfxMinGapMs: 70,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.manager.load({
        lab_bgm: 'assets/audio/lab_bgm.mp3',
        cryo_hiss: 'assets/audio/cryo_hiss.wav',
        mag_hum: 'assets/audio/mag_hum.wav',
        levitate_lock: 'assets/audio/levitate_lock.wav',
        quench_alarm: 'assets/audio/quench_alarm.wav',
        check_stamp: 'assets/audio/check_stamp.wav',
        publish_fanfare: 'assets/audio/publish_fanfare.wav',
        ui_click: 'assets/audio/ui_click.wav',
      });
    } catch {
      // Non-fatal in headless or muted environments
    }
  }

  unlockAndStartBgm(): void {
    try {
      this.manager.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm('lab_bgm', { loop: true, volume: 0.34, fadeMs: 600 });
      }
    } catch {
      // Ignore autoplay errors
    }
  }

  playSfx(key: SfxKey, opts?: { volume?: number; rate?: number; minGapMs?: number }): void {
    try {
      this.manager.playSfx(key, opts);
    } catch {
      // Ignore audio errors
    }
  }

  toggleMute(): boolean {
    const next = !this.manager.isMuted();
    this.manager.setMuted(next);
    return next;
  }

  setMuted(muted: boolean): void {
    this.manager.setMuted(muted);
  }

  isMuted(): boolean {
    return this.manager.isMuted();
  }

  dispose(): void {
    this.manager.dispose();
  }
}
