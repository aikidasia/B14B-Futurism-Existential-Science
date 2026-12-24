import Phaser from 'phaser';
import { createAudio } from '@pillowfort/web-kit/audio';
import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { TUTORIAL_STEPS } from './education';
import { MetroScene } from './scenes/MetroScene';
import { CitySimulation } from './simulation';
import type { ActionResult, ConceptId, OverlayMode, ToolId } from './types';
import { HudController } from './ui';

interface SavedRecords {
  bestCarbon: number;
  bestLivability: number;
  districtsCertified: number;
}

const DEFAULT_RECORDS: SavedRecords = {
  bestCarbon: 12.0,
  bestLivability: 34,
  districtsCertified: 0,
};

async function bootstrap(): Promise<void> {
  // Wait briefly for offline OFL fonts so canvas floating text uses LilitaOne
  try {
    await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 600))]);
  } catch {
    // proceed with fallback font
  }

  const sim = new CitySimulation();
  const hud = new HudController();
  const audio = createAudio({
    bgmVolume: 0.34,
    sfxVolume: 0.72,
    muteStorageKey: 'metro15_muted',
  });

  let records = await loadState<SavedRecords>('metro15_records', DEFAULT_RECORDS);
  if (!records || typeof records !== 'object') {
    records = { ...DEFAULT_RECORDS };
  }

  let screen: 'title' | 'playing' | 'gameover' = 'title';
  let audioLoaded = false;

  const ensureAudioReady = async () => {
    audio.unlock();
    if (!audioLoaded) {
      audioLoaded = true;
      await audio.load({
        bgm: 'assets/audio/bgm_metro.mp3',
        place: 'assets/audio/sfx_place.wav',
        chime: 'assets/audio/sfx_chime.wav',
        tram: 'assets/audio/sfx_tram.wav',
        demolish: 'assets/audio/sfx_demolish.wav',
        alert: 'assets/audio/sfx_alert.wav',
        fanfare: 'assets/audio/sfx_fanfare.wav',
        ui: 'assets/audio/sfx_ui.wav',
      });
    }
    if (!audio.isMuted()) {
      audio.playBgm('bgm', { loop: true, volume: 0.32, fadeMs: 400 });
    }
  };

  hud.setMuted(audio.isMuted());

  const scene = new MetroScene();

  const syncWindowState = () => {
    if (!window.game) return;
    const score = Math.max(
      0,
      Math.round((12 - sim.metrics.carbonPerCapita) * 100 + sim.metrics.livability * 10)
    );
    window.game.state = {
      screen,
      score,
      lives: 3,
      carbonPerCapita: sim.metrics.carbonPerCapita,
      livability: sim.metrics.livability,
      walkshedPct: sim.metrics.walkshedPct,
      population: sim.metrics.population,
      civicPoints: sim.metrics.civicPoints,
      tutorialStep: scene.tutorialStep,
      gridlockActive: sim.gridlock.active,
      selectedTool: scene.selectedTool,
      overlayMode: scene.overlayMode,
      victoryAchieved: sim.victoryAchieved,
      player: { x: 4, y: 4 },
    };
  };

  const advanceTutorialIfMatched = (gx: number, gy: number, tool: ToolId) => {
    if (scene.tutorialStep < 0 || scene.tutorialStep >= TUTORIAL_STEPS.length) return;
    const step = TUTORIAL_STEPS[scene.tutorialStep];
    if (step.autoAdvanceOnNext) return;

    const toolMatches = Array.isArray(step.requiredTool)
      ? step.requiredTool.includes(tool)
      : step.requiredTool === tool;

    const tileMatches =
      !step.targetTile ||
      (step.targetTile.gx === gx && step.targetTile.gy === gy) ||
      toolMatches;

    if (toolMatches && tileMatches) {
      scene.tutorialStep++;
      if (scene.tutorialStep >= TUTORIAL_STEPS.length) {
        scene.tutorialStep = -1;
        sim.metrics.civicPoints += 100;
        hud.updateTutorial(-1);
        hud.triggerEcoShimmer();
        audio.playSfx('fanfare');
        hud.showMilestoneToast({
          id: 'tut_done',
          title: 'Urbanist Ready!',
          reward: 100,
          description: 'Tutorial complete! Transform the district!',
        });
      } else {
        const nextStep = TUTORIAL_STEPS[scene.tutorialStep];
        hud.updateTutorial(scene.tutorialStep);
        if (nextStep.requiredTool) {
          const nextTool = Array.isArray(nextStep.requiredTool)
            ? nextStep.requiredTool[0]
            : nextStep.requiredTool;
          scene.selectedTool = nextTool;
          hud.setSelectedTool(nextTool);
        }
      }
    }
  };

  const handleAction = (gx: number, gy: number, tool: ToolId, result: ActionResult) => {
    if (!result.ok) {
      if (result.reason) hud.setTemporaryHint(result.reason);
      audio.playSfx('ui', { rate: 0.72 });
      return;
    }

    // Play crisp context-appropriate SFX
    if (tool === 'demolish') {
      audio.playSfx('demolish');
    } else if (tool === 'tram_station' || tool === 'tram_track') {
      audio.playSfx('tram');
    } else {
      audio.playSfx('place');
    }

    // Green flash screen-edge shimmer + cheerful chime whenever per-capita carbon drops!
    if (result.carbonDelta <= -0.15 || result.clearedGridlock) {
      hud.triggerEcoShimmer();
      audio.playSfx('chime');
    }

    if (result.newMilestones.length > 0) {
      audio.playSfx('fanfare');
      hud.showMilestoneToast(result.newMilestones[0]);
    }

    advanceTutorialIfMatched(gx, gy, tool);

    if (result.newConcept) {
      hud.showConcept(result.newConcept);
    }

    if (result.victoryTriggered) {
      audio.playSfx('fanfare');
      hud.triggerEcoShimmer();
      hud.showVictory(sim.metrics);
      records.districtsCertified++;
      records.bestCarbon = Math.min(records.bestCarbon, sim.metrics.carbonPerCapita);
      records.bestLivability = Math.max(records.bestLivability, sim.metrics.livability);
      void saveState('metro15_records', records);
    }

    hud.updateMetrics(sim.metrics);
    hud.updateGridlock(sim.gridlock);
    syncWindowState();
  };

  scene.configure(sim, {
    onReady: () => {
      hud.setReady();
      hud.updateMetrics(sim.metrics);
      hud.setSelectedTool(scene.selectedTool);
      hud.setOverlayMode(scene.overlayMode);
      syncWindowState();
    },
    onAction: handleAction,
    onSimTick: (tick) => {
      if (tick.gridlockStarted) {
        audio.playSfx('alert');
        hud.updateGridlock(sim.gridlock);
      }
      if (tick.newConcept) {
        hud.showConcept(tick.newConcept as ConceptId);
      }
      hud.updateMetrics(sim.metrics);
      syncWindowState();
    },
    onTileHover: () => {
      // Hover feedback is rendered crisply in canvas
    },
  });

  const startGameplay = () => {
    void ensureAudioReady();
    screen = 'playing';
    scene.gameplayActive = true;
    scene.paused = false;
    scene.tutorialStep = 0;
    hud.showGameplay();
    hud.updateMetrics(sim.metrics);
    hud.updateTutorial(0);
    hud.updateGridlock(sim.gridlock);
    audio.playSfx('chime');
    syncWindowState();
  };

  const restartDistrict = () => {
    sim.reset();
    scene.selectedTool = 'tram_station';
    scene.overlayMode = 'off';
    scene.tutorialStep = -1;
    scene.gameplayActive = true;
    scene.paused = false;
    scene.rebuildAllVisuals();
    scene.fitCameraToCity();
    hud.setSelectedTool(scene.selectedTool);
    hud.setOverlayMode(scene.overlayMode);
    hud.updateTutorial(-1);
    hud.updateMetrics(sim.metrics);
    hud.updateGridlock(sim.gridlock);
    audio.playSfx('ui');
    syncWindowState();
  };

  hud.on('start', startGameplay);
  hud.on('restart', restartDistrict);

  hud.on('toolSelect', (tool: ToolId) => {
    void ensureAudioReady();
    scene.selectedTool = tool;
    hud.setSelectedTool(tool);
    audio.playSfx('ui');
    syncWindowState();
  });

  hud.on('overlayCycle', () => {
    void ensureAudioReady();
    const order: OverlayMode[] = ['off', 'walkshed', 'carbon'];
    const idx = order.indexOf(scene.overlayMode);
    scene.overlayMode = order[(idx + 1) % order.length];
    hud.setOverlayMode(scene.overlayMode);
    scene.drawOverlayLayer();
    audio.playSfx('ui');
    syncWindowState();
  });

  hud.on('muteToggle', () => {
    audio.unlock();
    const muted = audio.toggleMute();
    hud.setMuted(muted);
    if (!muted && audioLoaded) {
      audio.playBgm('bgm', { loop: true, volume: 0.32, fadeMs: 200 });
    }
  });

  hud.on('tutorialNext', () => {
    void ensureAudioReady();
    audio.playSfx('ui');
    scene.tutorialStep = 1;
    scene.selectedTool = 'tram_station';
    hud.setSelectedTool('tram_station');
    hud.updateTutorial(1);
    const target = TUTORIAL_STEPS[1].targetTile;
    if (target) scene.focusTile(target.gx, target.gy);
    syncWindowState();
  });

  hud.on('tutorialSkip', () => {
    void ensureAudioReady();
    audio.playSfx('ui');
    scene.tutorialStep = -1;
    hud.updateTutorial(-1);
    syncWindowState();
  });

  hud.on('focusGridlock', () => {
    if (sim.gridlock.active && sim.gridlock.tiles.length > 0) {
      const jt = sim.gridlock.tiles[0];
      scene.focusTile(jt.gx, jt.gy);
      audio.playSfx('ui');
    }
  });

  hud.on('modalState', (open: boolean) => {
    scene.paused = open;
    syncWindowState();
  });

  // Keyboard shortcuts (1-6 tools, O overlay, M mute)
  window.addEventListener('keydown', (e) => {
    if (screen !== 'playing' || hud.isAnyModalOpen()) return;
    const toolKeys: Record<string, ToolId> = {
      '1': 'tram_station',
      '2': 'tram_track',
      '3': 'mixed_use',
      '4': 'bike_lane',
      '5': 'pocket_park',
      '6': 'demolish',
    };
    if (toolKeys[e.key]) {
      scene.selectedTool = toolKeys[e.key];
      hud.setSelectedTool(scene.selectedTool);
      audio.playSfx('ui');
      syncWindowState();
    } else if (e.key === 'o' || e.key === 'O') {
      hud.emit('overlayCycle');
    } else if (e.key === 'm' || e.key === 'M') {
      hud.emit('muteToggle');
    }
  });

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    transparent: true,
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [scene],
  };

  const phaserGame = new Phaser.Game(config);

  // Handle WebGL context loss gracefully
  phaserGame.canvas?.addEventListener('webglcontextlost', (ev) => {
    ev.preventDefault();
  });

  registerAutoSave(
    () => ({
      metro15_records: {
        bestCarbon: Math.min(records.bestCarbon, sim.metrics.carbonPerCapita),
        bestLivability: Math.max(records.bestLivability, sim.metrics.livability),
        districtsCertified: records.districtsCertified,
      },
    }),
    { intervalMs: 15000 }
  );

  // Expose deterministic window.game handle for playtesting and inspection
  window.game = {
    state: {
      screen: 'title',
      score: 0,
      lives: 3,
      carbonPerCapita: sim.metrics.carbonPerCapita,
      livability: sim.metrics.livability,
      walkshedPct: sim.metrics.walkshedPct,
      population: sim.metrics.population,
      civicPoints: sim.metrics.civicPoints,
      tutorialStep: 0,
      gridlockActive: false,
      selectedTool: 'tram_station',
      overlayMode: 'off',
      victoryAchieved: false,
      player: { x: 4, y: 4 },
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        scene.stepSimulation(dt);
      }
      hud.updateMetrics(sim.metrics);
      hud.updateGridlock(sim.gridlock);
      syncWindowState();
    },
    pause() {
      scene.paused = true;
    },
    resume() {
      scene.paused = false;
    },
    placeTile(gx: number, gy: number, tool?: ToolId) {
      return scene.handleTileTap(gx, gy, tool);
    },
    startGame: startGameplay,
    restartGame: restartDistrict,
  };
}

void bootstrap();
