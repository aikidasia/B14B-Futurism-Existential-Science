import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'rotate'
  | 'place'
  | 'encrypt'
  | 'deliver'
  | 'warrant'
  | 'backdoor'
  | 'alert'
  | 'breach'
  | 'quarantine'
  | 'win'
  | 'fail'
  | 'ui';

const SFX_PATHS: Record<SfxKey, string> = {
  rotate: 'assets/audio/sfx_rotate.wav',
  place: 'assets/audio/sfx_place.wav',
  encrypt: 'assets/audio/sfx_encrypt.wav',
  deliver: 'assets/audio/sfx_deliver.wav',
  warrant: 'assets/audio/sfx_warrant.wav',
  backdoor: 'assets/audio/sfx_backdoor.wav',
  alert: 'assets/audio/sfx_alert.wav',
  breach: 'assets/audio/sfx_breach.wav',
  quarantine: 'assets/audio/sfx_quarantine.wav',
  win: 'assets/audio/sfx_win.wav',
  fail: 'assets/audio/sfx_fail.wav',
  ui: 'assets/audio/sfx_ui.wav',
};

const BGM_KEY = 'bgm_cipher';
const BGM_PATH = 'assets/audio/bgm_cipher.mp3';

export class GameAudio {
  private manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.28,
      sfxVolume: 0.65,
      muteStorageKey: 'cipher_circuit_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.manager.load({
      ...SFX_PATHS,
      [BGM_KEY]: BGM_PATH,
    });
  }

  unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm(BGM_KEY, { loop: true, volume: 0.28, fadeMs: 600 });
    }
  }

  play(key: SfxKey, rate = 1.0): void {
    this.manager.playSfx(key, {
      rate,
      jitter: key === 'rotate' || key === 'deliver' ? 0.05 : 0.02,
    });
  }

  toggleMute(): boolean {
    return this.manager.toggleMute();
  }

  isMuted(): boolean {
    return this.manager.isMuted();
  }
}
