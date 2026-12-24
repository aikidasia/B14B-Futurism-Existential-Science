import Phaser from 'phaser';
import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { SoundSystem } from './audio/SoundSystem';
import { TOOLS, TUTORIAL_STEPS } from './data/education';
import { MapScene } from './scenes/MapScene';
import { RegionalSim } from './sim/RegionalSim';
import { GameScreen, SavedState, ToolId } from './types';
import { HudController } from './ui/HudController';

const DEFAULT_SAVE: SavedState = {
  schemaVersion: 1,
  bestScore: 0,
  bestRisk: 90,
  completedRuns: 0,
  muted: false,
};

function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const nodes = (game.renderer as unknown as { renderNodes?: { getNode?: (k: string) => unknown } })
    ?.renderNodes;
  const submitter = nodes?.getNode?.('SubmitterTileSprite') as
    | { _renderOptions: { wrapFrame: boolean } }
    | undefined;
  const texturer = nodes?.getNode?.('TexturerTileSprite') as
    | {
        _hwRepeatPatched?: boolean;
        run: (ctx: unknown, go: { isCropped?: boolean }, el: unknown) => void;
        frame?: {
          source?: { glTexture?: { wrapS: number; wrapT: number } };
          u0: number;
          v0: number;
          u1: number;
          v1: number;
        };
        uvMatrix: { quad: number[] };
      }
    | undefined;

  if (!submitter || !texturer || texturer._hwRepeatPatched) return;
  texturer._hwRepeatPatched = true;
  const origRun = texturer.run;
  texturer.run = function (ctx: unknown, go: { isCropped?: boolean }, el: unknown) {
    origRun.call(this, ctx, go, el);
    const f = this.frame;
    const glTex = f?.source?.glTexture;
    const hwRepeat =
      !go.isCropped &&
      glTex?.wrapS === Phaser.Textures.WrapMode.REPEAT &&
      glTex?.wrapT === Phaser.Textures.WrapMode.REPEAT &&
      f.u0 === 0 &&
      f.v0 === 1 &&
      f.u1 === 1 &&
      f.v1 === 0;
    submitter._renderOptions.wrapFrame = !hwRepeat;
    if (hwRepeat) {
      const q = this.uvMatrix.quad;
      q[1] = 1 - q[1];
      q[3] = 1 - q[3];
      q[5] = 1 - q[5];
      q[7] = 1 - q[7];
    }
  };
}

async function bootstrap(): Promise<void> {
  try {
    await document.fonts.ready;
  } catch {
    // Proceed cleanly even if fonts API rejects
  }

  const savedRaw = await loadState<SavedState>('spillover_shield_save', DEFAULT_SAVE);
  const saveData: SavedState = {
    ...DEFAULT_SAVE,
    ...(savedRaw && typeof savedRaw === 'object' ? savedRaw : {}),
  };

  const sim = new RegionalSim();
  const sound = new SoundSystem(Boolean(saveData.muted));
  void sound.preload();

  let screen: GameScreen = 'title';
  let tutorialStep = 0; // 0..3 active, -1 done
  let paused = false;

  const mapScene = new MapScene();

  const syncWindowState = () => {
    if (!window.game) return;
    const m = sim.metrics;
    window.game.state.screen = screen;
    window.game.state.score = m.score;
    window.game.state.lives = Math.max(1, 100 - m.spilloverRisk);
    window.game.state.spilloverRisk = m.spilloverRisk;
    window.game.state.foodSupply = m.foodSupply;
    window.game.state.wildlifeHealth = m.wildlifeHealth;
    window.game.state.budget = m.budget;
    window.game.state.corridorConnected = m.corridorConnected;
    window.game.state.selectedTool = sim.selectedTool;
    window.game.state.tutorialStep = tutorialStep;
    window.game.state.won = sim.won;
  };

  const selectTool = (tool: ToolId) => {
    sim.selectedTool = tool;
    sound.playSfx('ui_click');
    hud.sync(sim, tutorialStep);
    syncWindowState();
  };

  const startNewGame = (skipTutorial = false) => {
    sound.unlockAndStartBgm();
    sound.playSfx('ui_click');
    sim.reset();
    screen = 'playing';
    tutorialStep = skipTutorial ? -1 : 0;
    sim.selectedTool = 'forest_buffer';
    hud.showGameplay();
    hud.sync(sim, tutorialStep);
    mapScene.rebuildTileSprites();
    syncWindowState();
  };

  const handleTileTap = (col: number, row: number) => {
    sound.unlockAndStartBgm();
    const res = sim.applyTool(col, row);

    if (!res.ok) {
      sound.playSfx('error');
      if (res.reason) hud.showToast(res.reason, 2200);
      return res;
    }

    if (sim.selectedTool === 'inspect' && res.tile) {
      sound.playSfx('ui_click');
      const info = sim.describeTile(res.tile);
      hud.showInspect(info.title, info.summary);
      if (res.tile.kind === 'factory_farm' && !sim.seenConcepts.has('zoonosis')) {
        sim.seenConcepts.add('zoonosis');
        sound.playSfx('popup_open');
        hud.openConceptModal('zoonosis');
      }
      return res;
    }

    // Play action-specific SFX
    if (sim.selectedTool === 'forest_buffer') sound.playSfx('place_forest');
    else if (sim.selectedTool === 'clean_upgrade') sound.playSfx('upgrade_clean');
    else if (sim.selectedTool === 'clinic') sound.playSfx('place_clinic');
    else if (sim.selectedTool === 'sustainable_farm') sound.playSfx('place_farm');
    else sound.playSfx('ui_click');

    if (navigator.vibrate) {
      try {
        navigator.vibrate(14);
      } catch {
        // Ignore on unsupported devices
      }
    }

    mapScene.rebuildTileSprites();
    mapScene.playTileFeedback(col, row, res);

    // Advance interactive tutorial steps automatically on matching player actions
    if (tutorialStep === 1 && res.tile?.kind === 'forest_buffer') {
      tutorialStep = 2;
      sim.selectedTool = 'clean_upgrade';
    } else if (tutorialStep === 2 && res.tile?.kind === 'clean_farm') {
      tutorialStep = 3;
    }

    // Notify milestones
    if (res.newMilestones && res.newMilestones.length > 0) {
      sound.playSfx('milestone');
      for (const ms of res.newMilestones) {
        if (ms !== 'spillover_shield') {
          hud.notifyMilestone(ms);
        }
      }
    }

    // Show Victory modal or automatic K-12 concept pop-up
    if (res.wonNow) {
      screen = 'gameover';
      saveData.completedRuns += 1;
      saveData.bestScore = Math.max(saveData.bestScore, sim.metrics.score);
      saveData.bestRisk = Math.min(saveData.bestRisk, sim.metrics.spilloverRisk);
      void saveState('spillover_shield_save', saveData);
      hud.openVictoryModal(sim);
    } else if (res.newConcept) {
      sound.playSfx('popup_open');
      hud.openConceptModal(res.newConcept);
    }

    hud.sync(sim, tutorialStep);
    syncWindowState();
    return res;
  };

  const hud = new HudController({
    onStart: () => startNewGame(false),
    onSelectTool: (tool) => selectTool(tool),
    onToggleMute: () => {
      const muted = sound.toggleMute();
      hud.setMutedLabel(muted);
      saveData.muted = muted;
      void saveState('spillover_shield_save', saveData);
    },
    onRestart: () => startNewGame(true),
    onTutorialNext: () => {
      sound.playSfx('ui_click');
      if (tutorialStep === 0) {
        tutorialStep = 1;
        sim.selectedTool = 'forest_buffer';
        if (!sim.seenConcepts.has('zoonosis')) {
          sim.seenConcepts.add('zoonosis');
          sound.playSfx('popup_open');
          hud.openConceptModal('zoonosis');
        }
      } else if (tutorialStep >= TUTORIAL_STEPS.length - 1) {
        tutorialStep = -1;
        hud.showToast('Free Planning Active! Cut Spillover Risk to <= 10%!', 2800);
      } else {
        tutorialStep += 1;
      }
      hud.sync(sim, tutorialStep);
      syncWindowState();
    },
    onTutorialSkip: () => {
      sound.playSfx('ui_click');
      tutorialStep = -1;
      hud.sync(sim, tutorialStep);
      syncWindowState();
    },
    onModalClosed: () => {
      sound.playSfx('ui_click');
      hud.sync(sim, tutorialStep);
    },
    onContinueSandbox: () => {
      sim.sandboxContinue = true;
      screen = 'playing';
      hud.sync(sim, tutorialStep);
      syncWindowState();
    },
  });

  hud.setMutedLabel(sound.isMuted());

  mapScene.configure(sim, {
    onTileTap: (col, row) => {
      handleTileTap(col, row);
    },
    onTick: (dtSeconds) => {
      if (paused) return;
      const { incomeAwarded } = sim.tick(dtSeconds);
      if (incomeAwarded > 0) {
        hud.sync(sim, tutorialStep);
        syncWindowState();
      }
    },
    getTutorialStep: () => tutorialStep,
    isGameplayActive: () => screen === 'playing',
    isModalOpen: () => hud.isModalOpen,
  });

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-root',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#9fb89d',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    callbacks: {
      postBoot: enableTileSpriteHardwareRepeat,
    },
    scene: [mapScene],
  });

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  // Desktop keyboard shortcuts (1-6 tools, M mute, Escape/Enter close modal)
  window.addEventListener('keydown', (e) => {
    if (screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      startNewGame(false);
      return;
    }
    if (hud.isModalOpen && (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      hud.closeModal();
      return;
    }
    if (screen !== 'playing') return;

    const toolMatch = TOOLS.find((t) => t.hotkey === e.key);
    if (toolMatch) {
      selectTool(toolMatch.id);
    } else if (e.key === 'm' || e.key === 'M') {
      const muted = sound.toggleMute();
      hud.setMutedLabel(muted);
      saveData.muted = muted;
      void saveState('spillover_shield_save', saveData);
    }
  });

  // Register periodic / tab-close auto-save
  registerAutoSave(
    () => {
      saveData.bestScore = Math.max(saveData.bestScore, sim.metrics.score);
      saveData.bestRisk = Math.min(saveData.bestRisk, sim.metrics.spilloverRisk);
      return { spillover_shield_save: saveData };
    },
    { intervalMs: 12000 }
  );

  // Expose typed window.game handle for deterministic playtesting
  window.game = {
    state: {
      screen,
      score: sim.metrics.score,
      lives: Math.max(1, 100 - sim.metrics.spilloverRisk),
      player: { x: 4, y: 3 },
      spilloverRisk: sim.metrics.spilloverRisk,
      foodSupply: sim.metrics.foodSupply,
      wildlifeHealth: sim.metrics.wildlifeHealth,
      budget: sim.metrics.budget,
      corridorConnected: sim.metrics.corridorConnected,
      selectedTool: sim.selectedTool,
      tutorialStep,
      won: sim.won,
    },
    sim(seconds: number) {
      if (screen !== 'playing' || paused) return;
      sim.tick(seconds);
      hud.sync(sim, tutorialStep);
      syncWindowState();
    },
    pause() {
      paused = true;
    },
    resume() {
      paused = false;
    },
    selectTool(tool: ToolId) {
      selectTool(tool);
    },
    applyAt(col: number, row: number) {
      return handleTileTap(col, row);
    },
    startNewGame(skipTutorial?: boolean) {
      startNewGame(Boolean(skipTutorial));
    },
  };
}

void bootstrap();
