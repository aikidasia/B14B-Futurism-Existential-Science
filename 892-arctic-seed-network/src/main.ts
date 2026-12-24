import Phaser from 'phaser';
import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { MAX_CYCLES } from './data/content';
import { MapScene } from './scenes/MapScene';
import { AudioSystem } from './systems/AudioSystem';
import { Simulation } from './systems/Simulation';
import type { SaveRecord } from './types';
import { HudController } from './ui/HudController';

const DEFAULT_SAVE: SaveRecord = {
  schemaVersion: 1,
  highScore: 0,
  completedTutorial: false,
  runsCompleted: 0,
};

async function bootstrap(): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const audio = new AudioSystem();
  const sim = new Simulation();

  // Hydrate persistent high score safely
  try {
    const saved = await loadState<SaveRecord>('arctic_seed_save', DEFAULT_SAVE);
    if (saved && Number.isFinite(saved.highScore)) {
      sim.setHighScore(saved.highScore);
    }
  } catch {
    // Fallback cleanly to default
  }

  const saveProgress = (score: number) => {
    const payload: SaveRecord = {
      schemaVersion: 1,
      highScore: Math.max(sim.highScore, score),
      completedTutorial: !sim.tutorialEnabled,
      runsCompleted: 1,
    };
    void saveState('arctic_seed_save', payload);
  };

  registerAutoSave(
    () => ({
      arctic_seed_save: {
        schemaVersion: 1,
        highScore: sim.highScore,
        completedTutorial: !sim.tutorialEnabled,
        runsCompleted: 1,
      },
    }),
    { intervalMs: 15000 }
  );

  const hud = new HudController(sim, audio, saveProgress);

  const mapScene = new MapScene();
  mapScene.bindSimulation(sim);

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#07131f',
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

  // Handle WebGL context loss gracefully
  game.events.once('ready', () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        sim.setPaused(true);
      });
      canvas.addEventListener('webglcontextrestored', () => {
        sim.setPaused(false);
      });
    }
  });

  // Unlock audio on first pointer or key interaction
  const unlockOnce = () => {
    audio.unlockAndStartBgm();
    window.removeEventListener('pointerdown', unlockOnce);
    window.removeEventListener('keydown', unlockOnce);
  };
  window.addEventListener('pointerdown', unlockOnce, { passive: true });
  window.addEventListener('keydown', unlockOnce, { passive: true });

  // Expose typed window.game handle for deterministic testing & pf-playtest
  window.game = {
    get state() {
      const m = sim.getMetrics();
      return {
        screen: sim.screen,
        score: sim.score,
        lives: m.activeVaults,
        cycle: sim.cycle,
        maxCycles: MAX_CYCLES,
        phase: sim.phase,
        phaseTimer: Math.round(sim.phaseTimer * 10) / 10,
        victory: sim.victory,
        paused: sim.paused || sim.modalPaused,
        tutorialStep: sim.tutorialStep,
        selectedNodeId: sim.selectedNodeId,
        survivalPct: m.survivalPct,
        seedsPct: m.seedsPct,
        knowledgePct: m.knowledgePct,
        resources: { ...sim.resources },
        player: {
          activeVaults: m.activeVaults,
          frozenVaults: m.frozenVaults,
        },
      };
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
      hud.dismissConceptModal();
    },
    start(withTutorial = true) {
      sim.startNewRun(withTutorial);
    },
    selectNode(nodeId: string | null) {
      sim.selectNode(nodeId);
    },
    dismissModal() {
      hud.dismissConceptModal();
    },
    advancePrep() {
      sim.advancePrep();
    },
  };
}

void bootstrap();
