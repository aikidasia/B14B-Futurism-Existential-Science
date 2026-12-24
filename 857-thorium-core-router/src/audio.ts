import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class ReactorAudio {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;
  private humOsc: OscillatorNode | null = null;
  private humGain: GainNode | null = null;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.36,
      sfxVolume: 0.72,
      muteStorageKey: 'thorium_core_router_mute',
      defaultSfxMinGapMs: 70
    });
  }

  async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.audio.load({
        bgm: 'assets/audio/reactor_ambient.mp3',
        valve: 'assets/audio/valve_turn.wav',
        ui: 'assets/audio/ui_click.wav',
        alert: 'assets/audio/alert_chime.wav',
        drain: 'assets/audio/freeze_drain.wav',
        flush: 'assets/audio/flush_cycle.wav',
        breed: 'assets/audio/breed_complete.wav',
        stage: 'assets/audio/level_complete.wav'
      });
    } catch {
      // Non-fatal in headless or restricted environments
    }
  }

  unlockAndStartBgm(): void {
    try {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
        this.initSubtleReactorHum();
      }
    } catch {
      // Ignore audio unlock errors
    }
  }

  private initSubtleReactorHum(): void {
    const ctx = this.audio.context;
    const bus = this.audio.bgmGain;
    if (!ctx || !bus || this.humOsc) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 64;
      gain.gain.value = 0.015;
      osc.connect(gain);
      gain.connect(bus);
      osc.start();
      this.humOsc = osc;
      this.humGain = gain;
    } catch {
      // Ignore WebAudio node issues
    }
  }

  updateReactorHum(electricMW: number, drained: boolean): void {
    if (!this.humOsc || !this.humGain || !this.audio.context) return;
    const now = this.audio.context.currentTime;
    const targetFreq = drained ? 44 : 58 + Math.min(70, electricMW) * 0.65;
    const targetGain = drained ? 0.005 : 0.012 + Math.min(70, electricMW) * 0.00035;
    this.humOsc.frequency.setTargetAtTime(targetFreq, now, 0.15);
    this.humGain.gain.setTargetAtTime(targetGain, now, 0.15);
  }

  playSfx(name: 'valve' | 'alert' | 'drain' | 'flush' | 'breed' | 'stage' | 'ui'): void {
    try {
      this.audio.playSfx(name, { jitter: 0.04 });
    } catch {
      // Ignore playback errors before unlock
    }
  }

  toggleMute(): boolean {
    return this.audio.toggleMute();
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }
}
