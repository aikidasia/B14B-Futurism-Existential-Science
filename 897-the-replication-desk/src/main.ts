import Phaser from 'phaser';
import { DeskScene } from './scenes/DeskScene';
import { DeskUI } from './ui/DeskUI';
import type { VerdictId } from './types';

function bootGame(): void {
  const container = document.getElementById('game-root');
  const uiRoot = document.getElementById('ui-layer');
  if (!container || !uiRoot) return;

  const ui = new DeskUI(uiRoot);

  const phaserGame = new Phaser.Game({
    type: Phaser.AUTO,
    parent: container,
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#14221c',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [DeskScene],
  });

  // Drive UI countdown timers cleanly from RAF
  let lastTime = performance.now();
  const loop = (now: number) => {
    const dt = Math.min((now - lastTime) / 1000, 0.1);
    lastTime = now;
    ui.tick(dt);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);

  // Handle WebGL context loss gracefully
  phaserGame.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  // Register deterministic window.game handle for pf-inspect / pf-playtest
  window.game = {
    get state() {
      return ui.getState();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / 0.05));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        ui.tick(dt);
      }
    },
    pause() {
      ui.setPaused(true);
      phaserGame.scene.pause('DeskScene');
    },
    resume() {
      ui.setPaused(false);
      phaserGame.scene.resume('DeskScene');
    },
    start(skipTutorial = false) {
      ui.startNewGame(skipTutorial);
    },
    submitVerdict(verdict: VerdictId) {
      ui.submitVerdict(verdict);
    },
  };
}

if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(bootGame);
} else {
  bootGame();
}
