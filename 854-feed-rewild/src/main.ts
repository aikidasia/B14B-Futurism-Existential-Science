import Phaser from 'phaser';
import { GameAudio } from './audio';
import { FeedRewildSim } from './simulation';
import { WorldScene } from './scenes/WorldScene';
import { HudController } from './ui/HudController';
import type { ToolId } from './types';

function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const nodes = (game.renderer as unknown as { renderNodes?: { getNode?: (name: string) => Record<string, unknown> | undefined } })?.renderNodes;
  const submitter = nodes?.getNode?.('SubmitterTileSprite') as { _renderOptions?: { wrapFrame: boolean } } | undefined;
  const texturer = nodes?.getNode?.('TexturerTileSprite') as {
    _hwRepeatPatched?: boolean;
    run?: (ctx: unknown, go: { isCropped?: boolean }, el: unknown) => void;
    frame?: { source?: { glTexture?: { wrapS: number; wrapT: number } }; u0: number; v0: number; u1: number; v1: number };
    uvMatrix?: { quad: number[] };
  } | undefined;
  if (!submitter || !texturer || texturer._hwRepeatPatched || !texturer.run) return;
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
      f?.u0 === 0 &&
      f?.v0 === 1 &&
      f?.u1 === 1 &&
      f?.v1 === 0;
    if (submitter._renderOptions) {
      submitter._renderOptions.wrapFrame = !hwRepeat;
    }
    if (hwRepeat && this.uvMatrix) {
      const q = this.uvMatrix.quad;
      q[1] = 1 - q[1];
      q[3] = 1 - q[3];
      q[5] = 1 - q[5];
      q[7] = 1 - q[7];
    }
  };
}

async function boot(): Promise<void> {
  try {
    await document.fonts.ready;
  } catch {
    // Fallback gracefully if fonts API is unavailable
  }

  const audio = new GameAudio();
  void audio.preload();

  const sim = new FeedRewildSim();
  const hud = new HudController(sim, audio);
  const worldScene = new WorldScene(sim, audio, () => {
    hud.attachScene(worldScene);
  });

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#9bb57b',
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    callbacks: {
      postBoot: enableTileSpriteHardwareRepeat,
    },
    scene: [worldScene],
  });

  // Handle WebGL context loss cleanly
  game.canvas?.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    sim.setPaused(true);
  });

  // Expose deterministic window.game handle for playtesting and inspection
  window.game = {
    get state() {
      const snap = sim.getSnapshot();
      return {
        screen: snap.screen,
        score: snap.sustainabilityScore,
        populationB: Number(snap.populationB.toFixed(2)),
        proteinRatio: Number(snap.proteinRatio.toFixed(2)),
        forestPct: snap.forestPct,
        ecoCredits: snap.ecoCredits,
        famineActive: snap.famineActive,
        activeShift: snap.activeShift?.title ?? null,
        tutorialStep: snap.tutorialStep,
        selectedTool: snap.selectedTool,
      };
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / 0.1));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        sim.step(dt);
      }
      worldScene.syncAllTiles();
    },
    pause() {
      sim.setPaused(true);
    },
    resume() {
      sim.setPaused(false);
    },
    startGame() {
      hud.startFromExternal();
    },
    selectTool(tool: ToolId) {
      sim.selectTool(tool);
    },
    applyToolAt(col: number, row: number) {
      return sim.applyToolAt(col, row);
    },
  };
}

void boot();
