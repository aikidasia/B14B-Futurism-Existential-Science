import Phaser from 'phaser';
import { GameAudio } from './audio';
import { GameScene } from './scenes/GameScene';
import { DesalSimulation } from './sim';
import type { GameHandle } from './types';
import { UIController } from './ui';

async function boot(): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed with fallback fonts if needed
    }
  }

  const audio = new GameAudio();
  void audio.init();

  const sim = new DesalSimulation();
  const ui = new UIController(sim, audio);

  const scene = new GameScene();
  scene.configure(sim, ui, audio);

  const container = document.getElementById('game-container')!;

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: container,
    backgroundColor: '#061426',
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
  });

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (ev) => {
    ev.preventDefault();
  });

  // Register deterministic window.game handle for playtesting & debugging
  const handle: GameHandle = {
    get state() {
      return sim.getSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        sim.step(dt);
      }
      ui.updateHud();
    },
    pause() {
      sim.paused = true;
    },
    resume() {
      sim.paused = false;
    },
    startGame() {
      ui.startGame();
    },
    loadShift(shiftIndex: number) {
      if (sim.screen === 'title') {
        ui.startGame();
      }
      ui.dismissModal();
      sim.loadShift(shiftIndex, false);
      ui.updateHud();
    },
    connect(fromId: string, toId: string) {
      const ok = sim.connect(fromId, toId);
      ui.updateHud();
      return ok;
    },
    disconnect(fromId: string, toId: string) {
      const ok = sim.disconnect(fromId, toId);
      ui.updateHud();
      return ok;
    },
    setPressureRecovery(pct: number) {
      sim.setPressureRecovery(pct);
      ui.updateHud();
    },
    triggerAcidWash() {
      const ok = sim.triggerAcidWash();
      ui.updateHud();
      return ok;
    },
    dismissModal() {
      ui.dismissModal();
    },
  };

  window.game = handle;
}

void boot();
