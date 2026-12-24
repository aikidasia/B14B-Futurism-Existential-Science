import { createAudio } from '@pillowfort/web-kit/audio';
import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { DEFAULT_SAVE, TOOL_ORDER } from './config';
import { WatershedRenderer } from './renderer';
import { WatershedSimulation } from './simulation';
import { GameHandle, SaveRecord, ToolId } from './types';
import { GameUiController } from './ui';

async function bootstrap(): Promise<void> {
  // Wait briefly for local OFL fonts so Canvas labels render cleanly
  try {
    await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 800))]);
  } catch {
    // Ignore font readiness issues
  }

  const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
  const sim = new WatershedSimulation();
  const renderer = new WatershedRenderer(canvas);

  const audio = createAudio({
    bgmVolume: 0.34,
    sfxVolume: 0.55,
    muteStorageKey: 'upstream_ocean_mute',
  });

  let audioLoaded = false;
  let audioUnlocked = false;

  const ensureAudioStarted = async () => {
    if (!audioUnlocked) {
      audioUnlocked = true;
      try {
        await audio.unlock();
      } catch {
        // Headless browsers may block audio unlock
      }
    }
    if (!audioLoaded) {
      audioLoaded = true;
      try {
        await audio.load({
          bgm: 'assets/audio/bgm_watershed.mp3',
          place: 'assets/audio/sfx_place.wav',
          collect: 'assets/audio/sfx_collect.wav',
          click: 'assets/audio/sfx_click.wav',
          error: 'assets/audio/sfx_error.wav',
          storm: 'assets/audio/sfx_storm.wav',
          grant: 'assets/audio/sfx_grant.wav',
          victory: 'assets/audio/sfx_victory.wav',
        });
        audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
      } catch {
        // Continue silently if audio decoding fails in headless environment
      }
    }
  };

  let saveRecord: SaveRecord = { ...DEFAULT_SAVE };
  try {
    const loaded = await loadState<Partial<SaveRecord>>('watershed_record', DEFAULT_SAVE);
    saveRecord = {
      ...DEFAULT_SAVE,
      ...loaded,
      bestTonsPrevented: Number.isFinite(loaded?.bestTonsPrevented) ? loaded!.bestTonsPrevented! : 0,
      bestRoi: Number.isFinite(loaded?.bestRoi) ? loaded!.bestRoi! : 0,
      campaignsWon: Number.isFinite(loaded?.campaignsWon) ? loaded!.campaignsWon! : 0,
      tutorialCompleted: Boolean(loaded?.tutorialCompleted),
    };
  } catch {
    saveRecord = { ...DEFAULT_SAVE };
  }

  const ui = new GameUiController({
    onStart: () => {
      void ensureAudioStarted();
      ui.hideEndModal();
      sim.startCampaign(true);
    },
    onRestart: () => {
      void ensureAudioStarted();
      ui.hideEndModal();
      sim.startCampaign(false);
    },
    onSelectTool: (tool) => {
      void ensureAudioStarted();
      sim.selectTool(tool);
    },
    onDragStart: (tool, clientX, clientY) => {
      void ensureAudioStarted();
      sim.selectedTool = tool;
      renderer.dragTool = tool;
      renderer.dragPointerLogical = renderer.screenToLogical(clientX, clientY);
      ui.sync(sim);
    },
    onToggleSpeed: () => {
      void ensureAudioStarted();
      sim.speedMultiplier = sim.speedMultiplier === 1 ? 2 : 1;
      audio.playSfx('click');
      ui.sync(sim);
    },
    onTogglePause: () => {
      void ensureAudioStarted();
      sim.paused = !sim.paused;
      audio.playSfx('click');
      ui.sync(sim);
    },
    onToggleMute: () => {
      void ensureAudioStarted();
      audio.toggleMute();
      return audio.isMuted();
    },
    onOpenGuide: () => {
      void ensureAudioStarted();
      sim.triggerEduPopup('field_guide', true);
    },
    onCloseEdu: () => {
      sim.dismissEduPopup();
    },
    onSkipTutorial: () => {
      sim.skipTutorial();
    },
    onFinishTutorial: () => {
      sim.advanceTutorialFinal();
      saveRecord.tutorialCompleted = true;
      void saveState('watershed_record', saveRecord);
    },
  });

  ui.setMuteVisual(audio.isMuted());
  ui.showBestRecord(saveRecord);

  // Wire simulation events
  sim.on('stateChanged', () => ui.sync(sim));
  sim.on('sfx', (name) => {
    if (audioLoaded) audio.playSfx(name);
  });
  sim.on('eduPopup', (popup) => ui.showEduPopup(popup));
  sim.on('grantBanner', (text) => ui.showGrantBanner(text));
  sim.on('campaignEnd', (won, stars) => {
    const roi = sim.getRoiTonsPer1k();
    saveRecord.bestTonsPrevented = Math.max(saveRecord.bestTonsPrevented, sim.tonsPrevented);
    saveRecord.bestRoi = Math.max(saveRecord.bestRoi, roi);
    if (won) saveRecord.campaignsWon += 1;
    void saveState('watershed_record', saveRecord);
    ui.showBestRecord(saveRecord);
    ui.showEndModal(sim, won, stars);
  });

  // Periodic & tab-close autosave of lifetime record
  registerAutoSave(
    () => ({
      watershed_record: {
        ...saveRecord,
        bestTonsPrevented: Math.max(saveRecord.bestTonsPrevented, sim.tonsPrevented),
        bestRoi: Math.max(saveRecord.bestRoi, sim.getRoiTonsPer1k()),
      },
    }),
    { intervalMs: 12000 }
  );

  // Canvas pointer interactions (hover, click-to-place, and drag-and-drop finish)
  const updateHover = (clientX: number, clientY: number) => {
    const logical = renderer.screenToLogical(clientX, clientY);
    const slot = renderer.findSlotAt(logical, sim, renderer.dragTool ? 12 : 0);
    renderer.hoveredSlotId = slot ? slot.id : null;
    if (renderer.dragTool) {
      renderer.dragPointerLogical = logical;
    }
  };

  window.addEventListener('pointermove', (e) => {
    if (sim.screen !== 'playing') return;
    updateHover(e.clientX, e.clientY);
  });

  window.addEventListener('pointerup', (e) => {
    if (!renderer.dragTool) return;
    const tool = renderer.dragTool;
    const logical = renderer.screenToLogical(e.clientX, e.clientY);
    const slot = renderer.findSlotAt(logical, sim, 18);
    renderer.dragTool = null;
    renderer.dragPointerLogical = null;
    if (slot) {
      sim.placeAtSlot(slot.id, tool);
    }
    ui.sync(sim);
  });

  canvas.addEventListener('pointerdown', (e) => {
    void ensureAudioStarted();
    if (sim.screen !== 'playing' || sim.modalPaused) return;
    const logical = renderer.screenToLogical(e.clientX, e.clientY);
    const slot = renderer.findSlotAt(logical, sim, 10);
    if (slot) {
      sim.placeAtSlot(slot.id);
    } else {
      renderer.hoveredSlotId = null;
    }
  });

  // Keyboard shortcuts for desktop accessibility
  window.addEventListener('keydown', (e) => {
    if (sim.screen !== 'playing') return;
    if (e.key === '1' || e.key === '2' || e.key === '3' || e.key === '4') {
      const idx = Number(e.key) - 1;
      const tool: ToolId | undefined = TOOL_ORDER[idx];
      if (tool) sim.selectTool(tool);
    } else if (e.key === ' ') {
      e.preventDefault();
      if (sim.modalPaused) {
        ui.hideEduPopup();
        sim.dismissEduPopup();
      } else {
        sim.paused = !sim.paused;
        ui.sync(sim);
      }
    } else if (e.key === 'Escape') {
      if (sim.modalPaused) {
        ui.hideEduPopup();
        sim.dismissEduPopup();
      } else {
        sim.selectedTool = null;
        ui.sync(sim);
      }
    }
  });

  // Responsive viewport resize
  window.addEventListener('resize', () => renderer.resize());

  // Main requestAnimationFrame loop
  let lastTs = performance.now();
  let hudAccum = 0;

  const tick = (ts: number) => {
    const dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1000));
    lastTs = ts;
    sim.update(dt);
    renderer.render(sim);

    hudAccum += dt;
    if (hudAccum >= 0.15) {
      hudAccum = 0;
      if (sim.screen === 'playing') ui.sync(sim);
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);

  // Expose deterministic window.game handle for playtesting and inspection
  const handle: GameHandle = {
    get state() {
      return sim.getSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const stepDt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        sim.update(stepDt);
      }
      renderer.render(sim);
      ui.sync(sim);
    },
    pause() {
      sim.paused = true;
      ui.sync(sim);
    },
    resume() {
      sim.paused = false;
      ui.sync(sim);
    },
    startGame() {
      ui.hideEndModal();
      sim.startCampaign(true);
      renderer.render(sim);
      ui.sync(sim);
    },
    selectTool(tool: ToolId | null) {
      sim.selectTool(tool);
      renderer.render(sim);
    },
    placeAtSlot(slotId: string, tool?: ToolId) {
      const ok = sim.placeAtSlot(slotId, tool);
      renderer.render(sim);
      ui.sync(sim);
      return ok;
    },
    dismissModal() {
      ui.hideEduPopup();
      sim.dismissEduPopup();
      renderer.render(sim);
    },
  };
  window.game = handle;
}

void bootstrap();
