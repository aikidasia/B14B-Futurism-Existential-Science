import { SoundController } from './audio';
import { STAGES } from './data/stages';
import { WaveFieldRenderer } from './renderer';
import {
  createInitialSimState,
  dismissActivePopup,
  getActiveStage,
  loadStageIntoState,
  stepSimulation,
  type SimCallbacks,
} from './simulation';
import { bindAutoSave, DEFAULT_SAVE, hydrateSave, persistSave } from './storage';
import type { GameHandle, SaveData, SimState } from './types';
import { GameUI } from './ui';

async function boot(): Promise<void> {
  const canvas = document.getElementById('wave-canvas') as HTMLCanvasElement | null;
  if (!canvas) throw new Error('Missing #wave-canvas');

  // Wait briefly for offline OFL fonts before first canvas text draw
  if (document.fonts?.ready) {
    await Promise.race([
      document.fonts.ready,
      new Promise<void>((r) => setTimeout(r, 400)),
    ]);
  }

  const renderer = new WaveFieldRenderer(canvas);
  const sound = new SoundController();
  const state: SimState = createInitialSimState();
  let save: SaveData = structuredClone(DEFAULT_SAVE);
  let drawerPaused = false;
  let manualPaused = false;

  const heldKeys = new Set<string>();

  const simCallbacks: SimCallbacks = {
    onLockEntered: () => {
      sound.playLockChime();
      navigator.vibrate?.(15);
    },
    onWaveHit: () => {
      sound.playWaveHit();
    },
    onStageClear: (stage, stars, avgStability) => {
      sound.playStageClear();
      navigator.vibrate?.([15, 40, 25]);

      const prevStars = save.starsByStage[stage.id] ?? 0;
      save.starsByStage[stage.id] = Math.max(prevStars, stars);
      if (stage.id < STAGES.length) {
        save.unlockedStage = Math.max(save.unlockedStage, stage.id + 1);
      }
      if (!save.unlockedInsights.includes(stage.insightCard.id)) {
        save.unlockedInsights.push(stage.insightCard.id);
      }
      save.bestScore = Math.max(save.bestScore, state.score);
      void persistSave(save);

      ui.showStageClear(stage, stars, avgStability);
    },
    onGameOver: () => {
      sound.playWaveHit();
    },
  };

  const applySpacing = (rawVal: number): void => {
    const stage = getActiveStage(state);
    const clamped = Math.max(stage.spacingMin, Math.min(stage.spacingMax, rawVal));
    const rounded = Math.round(clamped * 10) / 10;
    if (rounded !== state.playerSpacing) {
      state.playerSpacing = rounded;
      const pitch =
        0.85 +
        ((rounded - stage.spacingMin) /
          Math.max(0.01, stage.spacingMax - stage.spacingMin)) *
          0.4;
      sound.playTick(pitch);
    }
  };

  const applyIndex = (rawVal: number): void => {
    const stage = getActiveStage(state);
    if (!stage.unlocksIndexControl) return;
    const clamped = Math.max(-2.2, Math.min(0.6, rawVal));
    const rounded = Math.round(clamped * 100) / 100;
    if (rounded !== state.playerIndex) {
      state.playerIndex = rounded;
      sound.playTick(0.95 + ((rounded + 2.2) / 2.8) * 0.3);
    }
  };

  const startStageAt = (index: number): void => {
    sound.unlockAndStartBgm();
    sound.playClick();
    drawerPaused = false;
    loadStageIntoState(state, index, save, true);
    ui.sync(state, save);
  };

  const ui = new GameUI({
    onStartCampaign: () => {
      const targetIdx = Math.max(0, Math.min(STAGES.length - 1, save.unlockedStage - 1));
      startStageAt(targetIdx);
    },
    onSelectStage: (idx) => {
      startStageAt(idx);
    },
    onSpacingChange: (val) => {
      sound.unlockAndStartBgm();
      applySpacing(val);
    },
    onIndexChange: (val) => {
      sound.unlockAndStartBgm();
      applyIndex(val);
    },
    onDismissPopup: () => {
      sound.unlockAndStartBgm();
      sound.playClick();
      if (dismissActivePopup(state, save)) {
        void persistSave(save);
      }
      ui.sync(state, save);
    },
    onNextStage: () => {
      const nextIdx =
        state.stageIndex + 1 < STAGES.length ? state.stageIndex + 1 : 0;
      startStageAt(nextIdx);
    },
    onRetryStage: () => {
      startStageAt(state.stageIndex);
    },
    onToggleMute: () => {
      sound.unlockAndStartBgm();
      return sound.toggleMute();
    },
    onOpenModalPause: (paused) => {
      sound.unlockAndStartBgm();
      sound.playClick();
      drawerPaused = paused;
      state.paused = drawerPaused || manualPaused || Boolean(state.activePopup);
    },
  });

  // Load visual assets, audio buffers, and persisted save in parallel
  const [, , loadedSave] = await Promise.all([
    renderer.loadAssets(),
    sound.preload(),
    hydrateSave(),
  ]);
  save = loadedSave;
  ui.updateMuteLabel(sound.isMuted());

  bindAutoSave(() => ({ ...save, bestScore: Math.max(save.bestScore, state.score) }));

  // Responsive canvas sizing
  const onResize = () => renderer.resize();
  window.addEventListener('resize', onResize);
  onResize();

  // Keyboard support (Arrows / WASD for tuning, Enter/Space for modals, M for mute)
  window.addEventListener('keydown', (e) => {
    if (e.key === 'm' || e.key === 'M') {
      sound.unlockAndStartBgm();
      ui.updateMuteLabel(sound.toggleMute());
      return;
    }
    if (e.key === 'Escape') {
      ui.closeDrawer();
      return;
    }
    if ((e.key === 'Enter' || e.key === ' ') && state.activePopup) {
      e.preventDefault();
      sound.unlockAndStartBgm();
      sound.playClick();
      if (dismissActivePopup(state, save)) {
        void persistSave(save);
      }
      ui.sync(state, save);
      return;
    }
    if (
      ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'a', 'd', 'w', 's', 'A', 'D', 'W', 'S'].includes(
        e.key,
      )
    ) {
      heldKeys.add(e.key);
    }
  });

  window.addEventListener('keyup', (e) => {
    heldKeys.delete(e.key);
  });

  // Expose typed window.game handle for deterministic testing & debugging
  const handle: GameHandle = {
    get state() {
      const stage = getActiveStage(state);
      return {
        screen: state.screen,
        score: state.score,
        lives: Math.ceil(state.coreIntegrity / 34),
        stageId: stage.id,
        stageName: stage.name,
        alignment: Math.round(state.alignment * 1000) / 1000,
        lockProgress: Math.round(state.lockProgress * 1000) / 1000,
        coreIntegrity: Math.round(state.coreIntegrity * 10) / 10,
        currentWavelength: state.currentWavelength,
        targetSpacing: state.targetSpacing,
        playerSpacing: state.playerSpacing,
        targetIndex: state.targetIndex,
        playerIndex: state.playerIndex,
        paused: state.paused,
        activePopupId: state.activePopup?.id ?? null,
        tutorialStep: state.tutorial.step,
        player: {
          spacing: state.playerSpacing,
          refractiveIndex: state.playerIndex,
        },
      };
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        stepSimulation(state, dt, simCallbacks);
      }
      ui.sync(state, save);
      renderer.render(state);
    },
    pause() {
      manualPaused = true;
      state.paused = true;
    },
    resume() {
      manualPaused = false;
      state.paused = drawerPaused || Boolean(state.activePopup);
    },
    startStage(stageId: number) {
      const idx = Math.max(0, Math.min(STAGES.length - 1, stageId - 1));
      loadStageIntoState(state, idx, save, true);
      ui.sync(state, save);
      renderer.render(state);
    },
    dismissPopup() {
      if (dismissActivePopup(state, save)) {
        void persistSave(save);
      }
      ui.sync(state, save);
    },
    setTuning(spacing: number, refractiveIndex?: number) {
      applySpacing(spacing);
      if (typeof refractiveIndex === 'number') {
        applyIndex(refractiveIndex);
      }
      ui.sync(state, save);
    },
    snapToOptimal() {
      state.playerSpacing = state.targetSpacing;
      state.playerIndex = state.targetIndex;
      ui.sync(state, save);
    },
  };
  window.game = handle;

  // Poll keyboard & hardware gamepad input during gameplay
  const processContinuousInputs = (dt: number): void => {
    if (state.screen !== 'playing' || state.paused) return;
    const stage = getActiveStage(state);
    const spSpan = stage.spacingMax - stage.spacingMin;
    let dSpacing = 0;
    let dIndex = 0;

    if (heldKeys.has('ArrowLeft') || heldKeys.has('a') || heldKeys.has('A')) dSpacing -= 1;
    if (heldKeys.has('ArrowRight') || heldKeys.has('d') || heldKeys.has('D')) dSpacing += 1;
    if (heldKeys.has('ArrowDown') || heldKeys.has('s') || heldKeys.has('S')) dIndex -= 1;
    if (heldKeys.has('ArrowUp') || heldKeys.has('w') || heldKeys.has('W')) dIndex += 1;

    // Hardware gamepad support (left stick X = spacing, left stick Y / right stick Y = refractive index)
    const pads = navigator.getGamepads?.();
    if (pads) {
      for (const pad of pads) {
        if (!pad) continue;
        const ax0 = pad.axes[0] ?? 0;
        const ax1 = pad.axes[1] ?? 0;
        if (Math.abs(ax0) > 0.18) dSpacing += ax0;
        if (Math.abs(ax1) > 0.18) dIndex -= ax1;
        break;
      }
    }

    if (dSpacing !== 0) {
      applySpacing(state.playerSpacing + dSpacing * spSpan * 0.42 * dt);
    }
    if (dIndex !== 0 && stage.unlocksIndexControl) {
      applyIndex(state.playerIndex + dIndex * 1.15 * dt);
    }
  };

  // Main requestAnimationFrame loop
  let lastTs = performance.now();
  const frame = (ts: number): void => {
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;

    processContinuousInputs(dt);
    stepSimulation(state, dt, simCallbacks);
    sound.updateResonanceHum(
      state.smoothAlignment,
      state.screen === 'playing' && !state.paused,
    );
    ui.sync(state, save);
    renderer.render(state);

    requestAnimationFrame(frame);
  };

  ui.sync(state, save);
  renderer.render(state);
  requestAnimationFrame(frame);
}

boot().catch((err) => {
  console.error('Wave Cloak Architect boot error:', err);
});
