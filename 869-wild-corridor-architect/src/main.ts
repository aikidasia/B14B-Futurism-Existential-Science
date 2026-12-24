import Phaser from 'phaser';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { sound } from './audio';
import { EcosystemSim } from './sim';
import { WorldScene } from './scenes/WorldScene';
import { GameUI } from './ui';
import type { ConceptEntry, ConceptId, SimSnapshot, ToolId } from './types';

interface SavedProgress {
  bestResilience: number;
  victories: number;
  unlockedConcepts: ConceptId[];
}

const DEFAULT_SAVE: SavedProgress = {
  bestResilience: 0,
  victories: 0,
  unlockedConcepts: [],
};

async function boot(): Promise<void> {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  void sound.preload();

  const sim = new EcosystemSim();
  const saved = await loadState<SavedProgress>('wca_progress_v1', DEFAULT_SAVE);
  if (saved && Array.isArray(saved.unlockedConcepts)) {
    for (const id of saved.unlockedConcepts) {
      sim.unlockedConcepts.add(id);
    }
  }

  const worldScene = new WorldScene();
  worldScene.setSim(sim);

  const phaserGame = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#233025',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [worldScene],
  });

  const persistProgress = () => {
    const snap = sim.getSnapshot();
    const next: SavedProgress = {
      bestResilience: Math.max(saved.bestResilience || 0, snap.resilience),
      victories: (saved.victories || 0) + (snap.victoryReached ? 1 : 0),
      unlockedConcepts: snap.unlockedConcepts,
    };
    void saveState('wca_progress_v1', next);
  };

  const ui = new GameUI(sim, {
    onStart: () => {
      sim.screen = 'playing';
      sim.paused = false;
      ui.showGameplay();
      worldScene.layoutBoard();
      syncHandle();
    },
    onReset: () => {
      sim.resetWorld();
      sim.screen = 'playing';
      sim.paused = false;
      ui.render(sim.getSnapshot());
      syncHandle();
    },
  });

  const syncHandle = () => {
    if (window.game) {
      window.game.state = sim.getSnapshot();
    }
  };

  sim.on('stateChanged', (snap: SimSnapshot) => {
    ui.render(snap);
    syncHandle();
  });

  sim.on('toast', (payload: { text: string; warn?: boolean }) => {
    ui.showToast(payload.text, Boolean(payload.warn));
  });

  sim.on('concept', (entry: ConceptEntry) => {
    ui.showConceptModal(entry);
    persistProgress();
  });

  sim.on('victory', (snap: SimSnapshot) => {
    ui.showVictoryModal(snap);
    persistProgress();
  });

  // Handle WebGL context loss gracefully
  phaserGame.canvas?.addEventListener('webglcontextlost', (ev) => {
    ev.preventDefault();
    sim.paused = true;
  });

  // Expose deterministic handle for automated playtests & inspection
  window.game = {
    state: sim.getSnapshot(),
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 10));
      const dt = seconds / steps;
      const wasPaused = sim.paused;
      sim.paused = false;
      for (let i = 0; i < steps; i++) {
        sim.step(dt);
      }
      sim.paused = wasPaused;
      syncHandle();
    },
    pause() {
      sim.paused = true;
    },
    resume() {
      sim.paused = false;
    },
    startGame() {
      sim.screen = 'playing';
      sim.paused = false;
      ui.showGameplay();
      worldScene.layoutBoard();
      syncHandle();
    },
    selectTool(id: ToolId) {
      sim.selectedTool = id;
      ui.render(sim.getSnapshot());
      syncHandle();
    },
    placeTool(id: ToolId, col: number, row: number) {
      const ok = sim.placeTool(id, col, row);
      syncHandle();
      return ok;
    },
    dismissModal() {
      ui.closeAllModals();
    },
  };
}

void boot();
