import { createAudio } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'click'
  | 'alloc_up'
  | 'alloc_down'
  | 'decade'
  | 'crisis'
  | 'victory'
  | 'collapse';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/bgm_horizon.mp3',
  click: 'assets/audio/click.wav',
  alloc_up: 'assets/audio/alloc_up.wav',
  alloc_down: 'assets/audio/alloc_down.wav',
  decade: 'assets/audio/decade.wav',
  crisis: 'assets/audio/crisis.wav',
  victory: 'assets/audio/victory.wav',
  collapse: 'assets/audio/collapse.wav',
};

export class StewardAudio {
  private mgr = createAudio({
    bgmVolume: 0.34,
    sfxVolume: 0.62,
    muteStorageKey: 'stewards_tomorrow_muted',
    defaultSfxMinGapMs: 40,
  });
  private loaded = false;
  private bgmStarted = false;

  async initAndUnlock(): Promise<void> {
    this.mgr.unlock();
    if (!this.loaded) {
      this.loaded = true;
      await this.mgr.load(TRACKS);
    }
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 900 });
    }
  }

  playSfx(key: SfxKey): void {
    if (!this.loaded) return;
    this.mgr.playSfx(key, { jitter: 0.04 });
  }

  toggleMute(): boolean {
    return this.mgr.toggleMute();
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }

  dispose(): void {
    this.mgr.dispose();
  }
}
