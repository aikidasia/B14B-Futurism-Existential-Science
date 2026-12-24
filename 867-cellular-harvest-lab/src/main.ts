import Phaser from 'phaser';
import { loadState, registerAutoSave, saveState, deleteState } from '@pillowfort/web-kit/platform';
import { LabAudio } from './audio';
import { LabScene } from './scenes/LabScene';
import { LabSimulation } from './sim';
import { LabUI } from './ui';
import type { FacilitySaveData } from './types';

const SAVE_KEY = 'cellular_harvest_save_v1';

/**
 * Prevent WebGL1 mipmap UV seams on TileSprite when LINEAR_MIPMAP_LINEAR is active.
 */
function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const nodes = (game.renderer as unknown as { renderNodes?: { getNode?: (k: string) => any } })?.renderNodes;
  const submitter = nodes?.getNode?.('SubmitterTileSprite');
  const texturer = nodes?.getNode?.('TexturerTileSprite');
  if (!submitter || !texturer || texturer._hwRepeatPatched) return;
  texturer._hwRepeatPatched = true;
  const origRun = texturer.run;
  texturer.run = function (this: any, ctx: any, go: any, el: any) {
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
  // Wait for local OFL fonts to load before rendering canvas text
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const sim = new LabSimulation();
  const audio = new LabAudio();
  void audio.preload();

  const saved = await loadState<FacilitySaveData | null>(SAVE_KEY, null);
  const hasSaved = Boolean(saved && typeof saved === 'object' && saved.batchesHarvested > 0);

  const ui = new LabUI(sim, audio, {
    onNewRun: () => {
      void deleteState(SAVE_KEY);
      sim.resetNewRun();
      sim.screen = 'playing';
      sim.paused = false;
      ui.showGameplay();
    },
    onContinueSaved: () => {
      if (saved) {
        sim.hydrate(saved);
      }
      sim.screen = 'playing';
      sim.paused = false;
      ui.showGameplay();
    },
  });

  // Wire simulation events to audio, UI, and persistence
  sim.on('stateChanged', () => ui.render());
  sim.on('sfx', (key) => audio.play(key));
  sim.on('concept', (def) => ui.enqueueConcept(def));
  sim.on('parityVictory', () => ui.showVictoryModal());
  sim.on('saveNeeded', () => {
    void saveState(SAVE_KEY, sim.toSaveData());
  });

  registerAutoSave(() => (sim.screen === 'playing' ? sim.toSaveData() : undefined), {
    intervalMs: 12000,
    key: SAVE_KEY,
  });

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#0d1822',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    callbacks: {
      postBoot: enableTileSpriteHardwareRepeat,
    },
    scene: [LabScene],
  });

  // Handle WebGL context loss gracefully
  game.events.once(Phaser.Core.Events.READY, () => {
    game.canvas?.addEventListener('webglcontextlost', (ev) => {
      ev.preventDefault();
    });
  });

  // Start scene with simulation handle and unlock Start CTA once scene create() finishes
  game.scene.start('LabScene', {
    sim,
    onReady: () => {
      ui.setReady(hasSaved);
    },
  });

  // Expose deterministic window.game handle for playtesting and inspection
  window.game = {
    get state() {
      return {
        screen: sim.screen,
        score: Math.round((120 - sim.costPerKg) * 10 + sim.batchesHarvested * 100),
        lives: Math.max(1, Math.round(sim.getAvgSterility() / 33)),
        funds: Math.round(sim.funds),
        costPerKg: sim.costPerKg,
        totalYieldKg: sim.totalYieldKg,
        batchesHarvested: sim.batchesHarvested,
        sterilityAvg: sim.getAvgSterility(),
        selectedTankId: sim.selectedTankId,
        activeMicrobes: sim.microbes.length,
        parityReached: sim.parityReached,
        player: { x: sim.selectedTankId, y: 0 },
      };
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / 0.05));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        sim.step(dt);
      }
      ui.render();
    },
    pause() {
      sim.paused = true;
    },
    resume() {
      sim.paused = false;
    },
    triggerHarvestForTest() {
      sim.tanks[0].biomass = 100;
      sim.harvestTank(0);
    },
    spawnMicrobeForTest() {
      sim.spawnMicrobe(true);
    },
  };
}

void bootstrap();
