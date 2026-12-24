import Phaser from 'phaser';
import { SoundController } from './audio';
import { TableScene } from './scenes/TableScene';
import { GameState } from './state';
import type { GameHandle, StakeholderId } from './types';
import { HudController } from './ui/HudController';

async function bootstrap(): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Continue with fallback fonts if font loading fails
    }
  }

  const gameState = new GameState();
  const sound = new SoundController();
  void sound.preload();

  gameState.on('sfx', (name) => {
    sound.playSfx(name);
  });

  const uiRoot = document.getElementById('ui-root');
  if (uiRoot) {
    new HudController(uiRoot, gameState, sound);
  }

  const tableScene = new TableScene();

  const phaserGame = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#120e1e',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      roundPixels: false,
    },
    scene: [tableScene],
  });

  phaserGame.scene.start('TableScene', { gameState });

  // Handle WebGL context loss gracefully
  phaserGame.events.once('ready', () => {
    const canvas = phaserGame.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        gameState.pause();
      });
      canvas.addEventListener('webglcontextrestored', () => {
        gameState.resume();
      });
    }
  });

  // Keyboard shortcuts for desktop accessibility
  window.addEventListener('keydown', (e) => {
    if (e.key === 'm' || e.key === 'M') {
      sound.toggleMute();
      return;
    }
    if (gameState.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
      sound.unlockAndStartBgm();
      gameState.startGame();
      return;
    }
    if (gameState.screen !== 'playing') return;
    if (gameState.activeExplanation && (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape')) {
      gameState.dismissExplanation();
      return;
    }
    if (gameState.glossaryOpen && e.key === 'Escape') {
      gameState.setGlossaryOpen(false);
      return;
    }
    if (e.key === '1') gameState.selectChair('farmer');
    else if (e.key === '2') gameState.selectChair('steward');
    else if (e.key === '3') gameState.selectChair('neighbor');
    else if (e.key === 't' || e.key === 'T') gameState.selectChair('table');
    else if (e.key === 'g' || e.key === 'G') gameState.setGlossaryOpen(!gameState.glossaryOpen);
  });

  // Hardware gamepad polling (A to confirm/start, LB/RB to cycle chairs)
  let lastGamepadPress = 0;
  function pollGamepad(): void {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads?.[0];
    const now = performance.now();
    if (pad && now - lastGamepadPress > 280) {
      if (pad.buttons[0]?.pressed) {
        lastGamepadPress = now;
        sound.unlockAndStartBgm();
        if (gameState.screen === 'title') {
          gameState.startGame();
        } else if (gameState.activeExplanation) {
          gameState.dismissExplanation();
        } else if (gameState.tutorialActive) {
          gameState.advanceTutorial();
        }
      } else if (pad.buttons[5]?.pressed && gameState.screen === 'playing') {
        lastGamepadPress = now;
        const next = gameState.getNextRecommendedChair();
        gameState.selectChair(next);
      }
    }
    requestAnimationFrame(pollGamepad);
  }
  requestAnimationFrame(pollGamepad);

  // Register deterministic window.game handle for playtesting & inspection
  const handle: GameHandle = {
    get state() {
      return gameState.getSnapshot();
    },
    sim(seconds: number) {
      gameState.sim(seconds);
    },
    pause() {
      gameState.pause();
    },
    resume() {
      gameState.resume();
    },
    startGame() {
      gameState.startGame();
    },
    selectChair(chair: StakeholderId | 'table') {
      gameState.selectChair(chair);
    },
    completeTutorial() {
      gameState.completeTutorial();
    },
    setAllocation(id: StakeholderId, value: number) {
      gameState.setAllocation(id, value);
    },
    togglePolicy(policyId: string) {
      gameState.togglePolicy(policyId);
    },
    signTreaty() {
      return gameState.signTreaty();
    },
    restart() {
      gameState.restart();
    },
  };

  window.game = handle;
}

void bootstrap();
