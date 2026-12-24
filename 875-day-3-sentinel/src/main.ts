import Phaser from 'phaser';
import { BiosurveillanceSim } from './systems/simulation';
import { SoundController } from './systems/audioManager';
import { MapScene } from './scenes/MapScene';
import { HudController } from './ui/HudController';

async function boot(): Promise<void> {
  // Wait for local offline OFL fonts before rendering Phaser canvas labels
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed even if font readiness rejects
    }
  }

  const sim = new BiosurveillanceSim();
  const sound = new SoundController();
  void sound.preload();

  const mapScene = new MapScene();
  mapScene.bindSimulation(sim);

  const hud = new HudController(sim, sound);

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'canvas-host',
    backgroundColor: '#050b14',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [mapScene],
  });

  // Guard WebGL context loss gracefully
  game.events.once('ready', () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
      });
    }
  });

  // Keyboard shortcuts for desktop players
  window.addEventListener('keydown', (e) => {
    const snap = sim.getSnapshot();
    if (snap.screen !== 'playing') {
      if (e.code === 'Enter' || e.code === 'Space') {
        sound.unlockAndStartBgm();
        sim.startGame();
      }
      return;
    }

    if (e.code === 'Escape') {
      hud.closeModal();
    } else if (e.code === 'Space') {
      e.preventDefault();
      sim.setSpeed(snap.speed === 0 ? 1 : 0);
    } else if (e.key === '1') {
      sim.setSpeed(1);
    } else if (e.key === '2') {
      sim.setSpeed(2);
    } else if (e.key === 'v' || e.key === 'V') {
      hud.openVaccineModal();
    } else if (e.key === 'm' || e.key === 'M') {
      sound.toggleMute();
    }
  });

  // Deterministic window.game handle for automated inspection and playtesting
  window.game = {
    get state() {
      return sim.getSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / 0.1));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        sim.step(dt);
      }
    },
    pause() {
      sim.setSpeed(0);
    },
    resume() {
      sim.setSpeed(1);
    },
    startGame() {
      sound.unlockAndStartBgm();
      sim.startGame();
    },
    selectHub(hubId: string | null) {
      sim.selectHub(hubId);
    },
    dismissModal() {
      hud.closeModal();
    },
  };
}

void boot();
