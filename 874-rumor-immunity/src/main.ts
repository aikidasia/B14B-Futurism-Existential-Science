import Phaser from 'phaser';
import { initAudio, playSfx } from './audio';
import { NetworkScene } from './scenes/NetworkScene';
import { NetworkSimulation } from './sim/network';
import { OverlayUI } from './ui/overlay';

async function boot(): Promise<void> {
  try {
    await document.fonts.ready;
  } catch {
    // Fallback gracefully if Font Loading API is unavailable
  }

  void initAudio();

  const sim = new NetworkSimulation();
  sim.on('sfx', (key) => playSfx(key));

  const overlay = new OverlayUI(sim);
  const scene = new NetworkScene();
  scene.bindSimulation(sim, () => overlay.sync());

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#070d1a',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [scene],
  };

  const game = new Phaser.Game(config);

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  // Expose deterministic handle for playtesting and inspection
  window.game = {
    get state() {
      const hub = sim.nodes[0];
      return {
        screen: sim.screen,
        score: sim.score,
        lives: sim.lives,
        wave: sim.waveConfig.waveNumber,
        r0: sim.r0,
        infectedCount: sim.getInfectedCount(),
        infectedRatio: Number(sim.getInfectedRatio().toFixed(3)),
        prebunkedCount: sim.getPrebunkedCount(),
        energy: Math.floor(sim.energy),
        selectedTool: sim.selectedTool,
        paused: sim.paused,
        tutorialStep: sim.tutorialStep,
        player: { x: hub ? Math.round(hub.x) : 0, y: hub ? Math.round(hub.y) : 0 },
      };
    },
    sim(seconds: number) {
      const stepSize = 1 / 30;
      let remaining = Math.max(0, seconds);
      while (remaining > 0) {
        const dt = Math.min(stepSize, remaining);
        sim.step(dt);
        remaining -= dt;
      }
      overlay.sync();
    },
    pause() {
      sim.paused = true;
    },
    resume() {
      sim.paused = false;
    },
    startWave(waveNumber: number) {
      sim.startWave(waveNumber);
      overlay.rebuildToolDock();
      overlay.sync();
    },
    dismissModals() {
      overlay.dismissAllModals();
      overlay.sync();
    },
  };
}

void boot();
