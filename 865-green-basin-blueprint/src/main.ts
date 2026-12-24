import Phaser from 'phaser';
import { BlueprintAudio } from './audio';
import { BlueprintScene } from './scenes/BlueprintScene';
import { BlueprintSimulation } from './simulation';
import { ScenarioId } from './types';
import { BlueprintUI } from './ui';

async function bootstrap(): Promise<void> {
  // Ensure offline bundled blueprint fonts are loaded before Phaser draws text
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed with fallback fonts if browser rejects font promise
    }
  }

  const audio = new BlueprintAudio();
  void audio.preload();

  let ui: BlueprintUI | null = null;
  const scene = new BlueprintScene();

  const sim = new BlueprintSimulation({
    onConceptTriggered: (conceptId) => {
      ui?.openConceptModal(conceptId, false);
    },
    onCrisisSpawned: () => {
      audio.playAlert();
    },
    onCrisisExpired: () => {
      audio.playAlert();
    },
    onDredgerScrub: (dredger) => {
      scene.spawnScrubBurst(dredger.nx, dredger.ny);
      audio.playScrub();
    },
    onSaltCleared: (patch) => {
      scene.spawnScrubBurst(patch.nx, patch.ny);
      audio.playClick();
    },
    onAuditComplete: (report) => {
      ui?.showAuditReport(report);
    },
    onStatusToast: (headline, detail) => {
      ui?.setStatusToast(headline, detail);
    },
  });

  ui = new BlueprintUI(sim, audio);

  scene.bind(sim, {
    onFirstPointer: () => {
      audio.unlockAndStartBgm();
    },
    onSelectSaltPatch: (patch) => {
      if (sim.dispatchDredgerToPatch(patch.id)) {
        audio.playDispatch();
      }
    },
    onSelectCrisis: (crisis) => {
      audio.playClick();
      ui?.openCrisisModal(crisis);
    },
  });

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#061529',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [scene],
  });

  // Handle WebGL context loss gracefully
  game.events.once(Phaser.Core.Events.READY, () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
      });
    }
  });

  // Refresh DOM telemetry HUD at ~15Hz smoothly without thrashing layout
  let lastHudSync = 0;
  function hudLoop(ts: number): void {
    if (ts - lastHudSync >= 66) {
      lastHudSync = ts;
      ui?.refreshHud();
    }
    requestAnimationFrame(hudLoop);
  }
  requestAnimationFrame(hudLoop);

  // Keyboard shortcuts (Space = pause/resume, 1/2 = speed, G = glossary, M = mute)
  window.addEventListener('keydown', (e) => {
    if (sim.screen !== 'playing') return;
    if (e.code === 'Space') {
      e.preventDefault();
      sim.paused = !sim.paused;
    } else if (e.key === '1') {
      sim.paused = false;
      sim.speed = 1;
    } else if (e.key === '2') {
      sim.paused = false;
      sim.speed = 2;
    } else if (e.key.toLowerCase() === 'm') {
      audio.toggleMute();
    }
  });

  // Expose typed window.game handle for deterministic testing & inspection
  window.game = {
    get state() {
      const leadDredger = sim.dredgers[0];
      return {
        screen: sim.screen,
        score: Math.round(sim.metrics.energyMW),
        lives: Math.round(sim.metrics.ecoHealth),
        player: {
          x: leadDredger ? Math.round(leadDredger.nx * 100) : 0,
          y: leadDredger ? Math.round(leadDredger.ny * 100) : 0,
        },
        auditYear: Number(sim.auditYear.toFixed(2)),
        metrics: { ...sim.metrics },
        params: { ...sim.params },
        saltCount: sim.saltPatches.length,
        activeCrisisCount: sim.activeCrises.length,
        paused: sim.paused,
        speed: sim.speed,
      };
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        sim.step(dt);
      }
      ui?.refreshHud();
    },
    pause() {
      sim.paused = true;
    },
    resume() {
      sim.paused = false;
    },
    startAudit(scenarioId: ScenarioId = 'qattara', skipTutorial = true) {
      ui?.startAudit(scenarioId, skipTutorial);
    },
    skipTutorial() {
      ui?.closeTutorial();
    },
    triggerCrisis() {
      sim.triggerNextCrisis();
    },
    resolveCrisis(choiceIndex = 0) {
      if (sim.activeCrises.length > 0) {
        sim.resolveCrisis(sim.activeCrises[0].uid, choiceIndex);
        ui?.syncSlidersFromSim();
        ui?.refreshHud();
      }
    },
  };
}

void bootstrap();
