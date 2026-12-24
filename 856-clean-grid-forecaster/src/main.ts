import Phaser from 'phaser';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { GameAudio } from './audio/gameAudio';
import { GridMapScene } from './scenes/GridMapScene';
import { GridSim } from './sim/gridSim';
import type { EnergySourceId, SavedProgress } from './types';
import { HudController } from './ui/HudController';

const STORAGE_KEY = 'clean_grid_progress_v1';

const DEFAULT_PROGRESS: SavedProgress = {
  bestScore: 0,
  bestGrade: 'C',
  completedRuns: 0,
  seenPopups: [],
};

const GRADE_RANK: Record<string, number> = { S: 4, A: 3, B: 2, C: 1 };

async function boot(): Promise<void> {
  if (document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed if font loading fails in headless mode
    }
  }

  let progress: SavedProgress = { ...DEFAULT_PROGRESS };
  try {
    const raw = await loadState<Partial<SavedProgress>>(STORAGE_KEY, DEFAULT_PROGRESS);
    if (raw && typeof raw === 'object') {
      progress = {
        bestScore: Number.isFinite(raw.bestScore) ? Number(raw.bestScore) : 0,
        bestGrade: typeof raw.bestGrade === 'string' ? raw.bestGrade : 'C',
        completedRuns: Number.isFinite(raw.completedRuns) ? Number(raw.completedRuns) : 0,
        seenPopups: Array.isArray(raw.seenPopups) ? raw.seenPopups : [],
      };
    }
  } catch {
    progress = { ...DEFAULT_PROGRESS };
  }

  const audio = new GameAudio();
  void audio.preload();

  const sim = new GridSim();
  const mapScene = new GridMapScene();

  const hudRoot = document.getElementById('hud-overlay') as HTMLElement;
  let hud!: HudController;

  mapScene.bindExternal(
    sim,
    (slotId) => hud.onMapSlotClicked(slotId),
    () => hud.selectedBuildSource
  );

  hud = new HudController(
    hudRoot,
    sim,
    audio,
    () => mapScene,
    () => progress
  );

  sim.on('updated', () => {
    hud.render();
  });

  sim.on('sfx', (key) => {
    audio.playSfx(key);
  });

  sim.on('screenChanged', (screen) => {
    if (screen === 'gameover' && sim.metrics.endReason === 'certified') {
      progress.completedRuns += 1;
      if (sim.metrics.score > progress.bestScore) {
        progress.bestScore = sim.metrics.score;
      }
      if ((GRADE_RANK[sim.metrics.grade] ?? 0) > (GRADE_RANK[progress.bestGrade] ?? 0)) {
        progress.bestGrade = sim.metrics.grade;
      }
      progress.seenPopups = Array.from(sim.seenPopups);
      void saveState(STORAGE_KEY, progress);
    }
    hud.render();
  });

  // Boot Phaser 4 in full-viewport responsive mode
  const container = document.getElementById('phaser-container') as HTMLElement;
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: container,
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#86bac8',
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
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  // Expose deterministic window.game handle for playtesting & automation
  window.game = {
    get state() {
      return {
        screen: sim.screen,
        score: sim.metrics.score,
        lives: sim.metrics.endReason === 'collapse' ? 0 : 1,
        player: {
          budgetB: sim.metrics.budgetB,
          reliabilityPct: sim.metrics.reliabilityPct,
          deathsPerTWh: sim.metrics.deathsPerTWh,
          simHour: sim.metrics.simHour,
        },
        metrics: sim.metrics,
        slots: sim.slots,
        tutorialStep: sim.tutorialStep,
        activePopupId: sim.activePopup?.id ?? null,
        comparatorOpen: sim.comparatorOpen,
      };
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / 0.1));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        sim.step(dt, true);
      }
      mapScene.syncSlots();
      hud.render();
    },
    pause() {
      sim.setSpeed(0);
    },
    resume() {
      sim.setSpeed(1);
    },
    startGame() {
      sim.startGame();
    },
    placeSource(slotId: string, sourceId: EnergySourceId) {
      return sim.placeSource(slotId, sourceId);
    },
    removeSource(slotId: string) {
      return sim.removeSource(slotId);
    },
    openComparator(open: boolean) {
      sim.setComparatorOpen(open);
    },
    dismissPopup() {
      sim.dismissPopup();
    },
  };
}

void boot();
