import { createAudio } from '@pillowfort/web-kit/audio';

const audio = createAudio({
  bgmVolume: 0.36,
  sfxVolume: 0.62,
  muteStorageKey: 'rumor_immunity_muted',
  defaultSfxMinGapMs: 55,
});

let loaded = false;
let bgmStarted = false;

export async function initAudio(): Promise<void> {
  if (loaded) return;
  loaded = true;
  await audio.load({
    bgm: 'assets/audio/bgm_network.mp3',
    prebunk: 'assets/audio/sfx_prebunk.wav',
    ripple: 'assets/audio/sfx_ripple_block.wav',
    factcheck: 'assets/audio/sfx_factcheck.wav',
    infect: 'assets/audio/sfx_infect.wav',
    alert: 'assets/audio/sfx_hoax_alert.wav',
    click: 'assets/audio/sfx_click.wav',
    win: 'assets/audio/sfx_wave_win.wav',
    loss: 'assets/audio/sfx_wave_loss.wav',
  });
}

export function unlockAndStartBgm(): void {
  audio.unlock();
  if (!bgmStarted) {
    bgmStarted = true;
    audio.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 900 });
  }
}

export function playSfx(
  key: 'prebunk' | 'ripple' | 'factcheck' | 'infect' | 'alert' | 'click' | 'win' | 'loss',
  jitter = 0.04,
): void {
  audio.playSfx(key, { jitter });
}

export function toggleMute(): boolean {
  return audio.toggleMute();
}

export function isMuted(): boolean {
  return audio.isMuted();
}
