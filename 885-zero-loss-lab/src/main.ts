import Phaser from 'phaser';
import { LabAudio } from './audio';
import { LabScene } from './scenes/LabScene';
import { LabSimulation } from './simulation';
import { DEFAULT_SAVE, loadLabSave, saveLabState, startLabAutoSave } from './storage';
import type { CoolantType, SaveData } from './types';
import { HudController } from './ui/hud';

async function bootstrap(): Promise<void> {
  // Ensure offline ChakraPetch font finishes loading before canvas text draws
  try {
    await document.fonts.ready;
  } catch {
    // Fallback gracefully
  }

  const save: SaveData = await loadLabSave();
  const audio = new LabAudio(save.muted);
  void audio.init();

  let hud: HudController | null = null;
  let sceneRef: LabScene | null = null;

  const sim = new LabSimulation(save.rigTier, {
    onEnterSuperconducting: (mat) => {
      audio.playSfx('levitate_lock', { volume: 0.65 });
      hud?.maybeShowConcept('critical_temp');
      if (mat.isTrueSuperconductor && sim.state.magneticFieldT >= 1.2) {
        hud?.maybeShowConcept('meissner');
      }
    },
    onQuench: (reason) => {
      audio.playSfx('quench_alarm', { volume: 0.72 });
      sceneRef?.spawnQuenchBurst();
      hud?.syncSlidersFromSim();
      hud?.maybeShowConcept('quench');
      hud?.showAssistantMessage('NOVA-7 • THERMAL OVERLOAD (QUENCH!)', reason, 9);
    },
    onChecklistItemPassed: (item) => {
      audio.playSfx('check_stamp', { volume: 0.55 });
      if (item === 'meissner') {
        hud?.maybeShowConcept('meissner');
      }
    },
    onChecklistReady: (mat) => {
      audio.playSfx('levitate_lock', { volume: 0.6 });
      if (mat.isHypedClaim) {
        hud?.showAssistantMessage(
          'NOVA-7 • EVIDENCE READY',
          'You gathered full replication evidence! Click "Debunk Hyped Claim" in the Replication Checklist.',
          7,
        );
      }
    },
  });

  const labScene = new LabScene();
  sceneRef = labScene;

  const persistSave = () => {
    void saveLabState({ ...save });
  };

  hud = new HudController(sim, audio, save, {
    onStartGame: () => {
      sim.state.screen = 'playing';
      hud?.hideTitleOverlay();
      hud?.showTutorialStep();
      hud?.syncStaticUi();
    },
    onSaveChanged: persistSave,
    onResetChamber: () => {
      sim.resetChamber(false);
    },
  });

  labScene.bindSystems(sim, audio, () => {
    hud?.enableStartButton();
  });

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#050d1c',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [labScene],
  });

  // Handle WebGL context loss safely
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  // Sync HUD at smooth animation cadence
  let lastTs = performance.now();
  const hudLoop = (now: number) => {
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;
    hud?.updateFrame(dt);
    requestAnimationFrame(hudLoop);
  };
  requestAnimationFrame(hudLoop);

  // Auto-save lifecycle
  const stopAutoSave = startLabAutoSave(() => ({ ...save }));
  window.addEventListener('beforeunload', () => {
    stopAutoSave();
  });

  // Expose deterministic window.game handle for playtesting & debugging
  window.game = {
    get state() {
      const s = sim.state;
      return {
        screen: s.screen,
        score: save.researchPoints,
        lives: Math.max(0, Math.round(s.thermalStability)),
        player: {
          materialId: s.materialId,
          temperatureK: Number(s.temperatureK.toFixed(2)),
          magneticFieldT: Number(s.magneticFieldT.toFixed(2)),
          resistanceOhm: Number(s.resistanceOhm.toFixed(3)),
          thermalStability: Number(s.thermalStability.toFixed(1)),
          isSuperconducting: s.isSuperconducting,
          levitationHeight: Number(s.levitationHeight.toFixed(3)),
          rigTier: save.rigTier,
          publishedCount: save.publishedCount,
          tutorialStep: save.tutorialStep,
        },
      };
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const stepDt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        sim.step(stepDt);
      }
      hud?.updateFrame(0.016);
    },
    pause() {
      game.scene.pause('LabScene');
    },
    resume() {
      game.scene.resume('LabScene');
    },
    startLab() {
      sim.state.screen = 'playing';
      hud?.hideTitleOverlay();
      hud?.showTutorialStep();
      hud?.syncStaticUi();
    },
    selectMaterial(id: string) {
      if (!save.unlockedMaterials.includes(id)) {
        save.unlockedMaterials.push(id);
      }
      sim.selectMaterial(id);
      hud?.syncStaticUi();
    },
    setCooling(valve: number, coolant?: CoolantType) {
      if (coolant) hud?.selectCoolant(coolant);
      sim.setCoolingValve(valve);
      hud?.syncSlidersFromSim();
    },
    setField(tesla: number) {
      sim.setTargetField(tesla);
      hud?.syncSlidersFromSim();
    },
    submitFinding() {
      return hud?.handleSubmitFinding() ?? false;
    },
  };
}

// Guard against unused import warning if DEFAULT_SAVE is referenced externally
void DEFAULT_SAVE;

void bootstrap();
