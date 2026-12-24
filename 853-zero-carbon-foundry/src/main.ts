import Phaser from 'phaser';
import { FoundryAudio } from './audio/FoundryAudio';
import { BAY_ORDER } from './data/bays';
import { FoundryScene } from './scenes/FoundryScene';
import { FoundrySim } from './state/FoundrySim';
import { FoundryUI } from './ui/FoundryUI';
import type { BayId, GameHandle } from './types';

async function bootstrap(): Promise<void> {
  try {
    if (document.fonts && document.fonts.ready) {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 600)),
      ]);
    }
  } catch {
    // Continue even if font API is unavailable
  }

  const sim = new FoundrySim();
  const audio = new FoundryAudio();
  void audio.preload();

  const foundryScene = new FoundryScene();
  foundryScene.bindSystems(sim, audio);

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-root',
    backgroundColor: '#0b1118',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [foundryScene],
  });

  // Guard WebGL context loss
  game.events.once('ready', () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.style.touchAction = 'none';
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        sim.setPaused(true);
      });
      canvas.addEventListener('webglcontextrestored', () => {
        sim.setPaused(false);
      });
    }
  });

  // Mount HUD & educational overlays
  new FoundryUI(sim, audio);

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    const snap = sim.getSnapshot();
    if (snap.screen !== 'playing') {
      if (snap.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        audio.unlockAndStartBgm();
        sim.startGame(true);
      }
      return;
    }

    if (snap.tutorialActive) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        sim.nextTutorialStep();
      } else if (e.key === 'Escape') {
        sim.skipTutorial();
      }
      return;
    }

    if (snap.activePopup) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
        e.preventDefault();
        sim.dismissPopup();
      }
      return;
    }

    if (e.key === '1') sim.selectBay('cement');
    else if (e.key === '2') sim.selectBay('steel');
    else if (e.key === '3') sim.selectBay('ammonia');
    else if (e.key === '4') sim.selectBay('aviation');
    else if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      sim.runBatch();
    } else if (e.key === 'u' || e.key === 'U') {
      sim.upgradeBay();
    } else if (e.key === 'p' || e.key === 'P') {
      sim.clearSabotage();
    }
  });

  // Hardware gamepad support (D-pad left/right to select bay, A to run batch, X to upgrade, B to purge/dismiss)
  let lastPadButtons: boolean[] = [];
  const pollGamepad = (): void => {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads?.[0];
    if (pad) {
      const pressed = (idx: number): boolean =>
        Boolean(pad.buttons[idx]?.pressed) && !lastPadButtons[idx];
      const snap = sim.getSnapshot();
      if (snap.screen === 'title' && pressed(0)) {
        audio.unlockAndStartBgm();
        sim.startGame(true);
      } else if (snap.screen === 'playing') {
        if (snap.tutorialActive && pressed(0)) sim.nextTutorialStep();
        else if (snap.activePopup && pressed(0)) sim.dismissPopup();
        else {
          if (pressed(14)) {
            const idx = (BAY_ORDER.indexOf(snap.selectedBay) + 3) % 4;
            sim.selectBay(BAY_ORDER[idx]);
          } else if (pressed(15)) {
            const idx = (BAY_ORDER.indexOf(snap.selectedBay) + 1) % 4;
            sim.selectBay(BAY_ORDER[idx]);
          } else if (pressed(0)) {
            sim.runBatch();
          } else if (pressed(2)) {
            sim.upgradeBay();
          } else if (pressed(1)) {
            sim.clearSabotage();
          }
        }
      }
      lastPadButtons = pad.buttons.map((b) => Boolean(b?.pressed));
    }
    requestAnimationFrame(pollGamepad);
  };
  requestAnimationFrame(pollGamepad);

  // Expose deterministic window.game handle
  const handle: GameHandle = {
    get state() {
      return sim.getSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / 0.1));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        sim.step(dt, true);
      }
    },
    pause() {
      sim.setPaused(true);
    },
    resume() {
      sim.setPaused(false);
    },
    startGame() {
      sim.startGame(true);
    },
    selectBay(bayId: BayId) {
      sim.selectBay(bayId);
    },
    runBatch(bayId?: BayId) {
      return sim.runBatch(bayId);
    },
    upgradeBay(bayId?: BayId) {
      return sim.upgradeBay(bayId);
    },
    buyH2(kg: number) {
      return sim.buyH2(kg);
    },
    takeLoan(principal: number) {
      return sim.takeLoan(principal);
    },
    upgradeSecurity() {
      return sim.upgradeSecurity();
    },
    clearSabotage() {
      return sim.clearSabotage();
    },
    skipTutorial() {
      sim.skipTutorial();
    },
    dismissPopup() {
      sim.dismissPopup();
    },
    triggerSabotageForTest() {
      sim.triggerSabotageEvent(true);
    },
  };

  window.game = handle;
}

void bootstrap();
