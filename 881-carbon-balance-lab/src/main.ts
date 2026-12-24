import Phaser from 'phaser';
import { LabScene } from './scenes/LabScene';
import { LabAudio } from './systems/audioManager';
import { ClimateSimulation } from './systems/simulation';
import { HudController } from './ui/hudController';
import type { BuildableId } from './types';

async function boot(): Promise<void> {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const sim = new ClimateSimulation();
  const audio = new LabAudio();
  void audio.preload();

  const hud = new HudController(sim, audio);

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#162c3d',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [LabScene],
  });

  game.registry.set('sim', sim);

  // Handle WebGL context loss gracefully
  game.events.once('ready', () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (ev) => {
        ev.preventDefault();
        sim.setPaused(true);
      });
      canvas.addEventListener('webglcontextrestored', () => {
        sim.setPaused(false);
      });
    }
  });

  // Deterministic window.game handle for pf-inspect / pf-playtest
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
      sim.setPaused(true);
    },
    resume() {
      sim.setPaused(false);
    },
    start(skipTutorial = false) {
      hud.startRun(skipTutorial);
    },
    build(id: BuildableId) {
      return sim.build(id);
    },
    refund(id: BuildableId) {
      return sim.refund(id);
    },
    dismissPopup() {
      sim.dismissPopup();
    },
    skipTutorial() {
      sim.skipTutorial();
    },
  };
}

void boot();
