import Phaser from 'phaser';
import { GameAudio } from './audio/sfx';
import { TowerScene } from './scenes/TowerScene';
import { Simulation } from './sim/simulation';
import { HudController } from './ui/hud';

async function bootstrap(): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Continue with fallback font if font loading fails
    }
  }

  const sim = new Simulation();
  const audio = new GameAudio();
  const towerScene = new TowerScene();
  towerScene.setSimulation(sim);

  // Initialize HUD overlay
  new HudController(sim, audio);

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#06141d',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [towerScene],
  });

  // Handle WebGL context loss gracefully
  game.events.once('ready', () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (event) => {
        event.preventDefault();
        sim.paused = true;
      });
      canvas.addEventListener('webglcontextrestored', () => {
        sim.paused = false;
      });
    }
  });

  // Expose deterministic window.game handle for playtesting and inspection
  window.game = {
    get state() {
      return sim.getSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / 0.1));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        sim.tick(dt);
      }
    },
    pause() {
      sim.paused = true;
    },
    resume() {
      sim.paused = false;
    },
    startGame() {
      sim.startGame();
    },
    selectSlot(slotId: string) {
      sim.selectSlot(slotId);
    },
    plantCrop(slotId, cropId) {
      return sim.plantCrop(slotId, cropId);
    },
    harvestSlot(slotId: string) {
      return sim.harvestSlot(slotId);
    },
    setSpectrum(slotId, spectrum) {
      return sim.setSpectrum(slotId, spectrum);
    },
    tuneUpSlot(slotId: string) {
      return sim.tuneUpSlot(slotId);
    },
    triggerGridSpikeForTest() {
      sim.triggerGridSpike();
    },
  };
}

bootstrap();
