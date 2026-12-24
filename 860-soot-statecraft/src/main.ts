import Phaser from 'phaser';
import { AudioController } from './audio';
import { MapScene } from './MapScene';
import { GameState } from './state';
import { UIController } from './ui';
import type { GameHandle } from './types';

async function bootstrap(): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Continue with fallback fonts if font loading fails
    }
  }

  const audio = new AudioController();
  void audio.preload();

  const gameState = new GameState();
  const mapScene = new MapScene();
  mapScene.setGameState(gameState);

  const phaserGame = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-root',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#0b1420',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [mapScene],
  });

  // WebGL context loss safeguard
  phaserGame.events.once('ready', () => {
    const canvas = phaserGame.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (ev) => {
        ev.preventDefault();
      });
    }
  });

  new UIController(gameState, audio);

  // Expose deterministic window.game handle for playtesting & inspection
  const handle: GameHandle = {
    get state() {
      return gameState.getSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / 0.1));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        gameState.step(dt);
      }
    },
    pause() {
      gameState.paused = true;
    },
    resume() {
      gameState.paused = false;
    },
    startGame() {
      gameState.startNewGame();
    },
    setSoot(tg: number) {
      gameState.setModeledSoot(tg);
    },
    verifyRadar() {
      gameState.verifyRadarAlert();
    },
    openChannel() {
      gameState.openDirectChannel();
    },
    deescalate() {
      gameState.deescalatePosture();
    },
    negotiateTreaty() {
      gameState.negotiateTreaty();
    },
    calibrateNextNode() {
      gameState.calibrateNextUnverifiedNode();
    },
    advanceCycle() {
      gameState.advanceCycle();
    },
  };

  window.game = handle;
}

void bootstrap();
