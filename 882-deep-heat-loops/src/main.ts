import Phaser from 'phaser';
import { GameAudio } from './game/audio';
import { GeothermalScene } from './game/GeothermalScene';
import { HudController } from './ui/HudController';

function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const nodes = (game.renderer as any)?.renderNodes;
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
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const audio = new GameAudio();
  void audio.preload();

  const scene = new GeothermalScene();
  scene.bindAudio(audio);

  const hud = new HudController(scene, audio);
  void hud;

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#141821',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR'
    },
    callbacks: {
      postBoot: (bootedGame) => {
        enableTileSpriteHardwareRepeat(bootedGame);
        const canvas = bootedGame.canvas;
        canvas?.addEventListener('webglcontextlost', (e) => {
          e.preventDefault();
          scene.setPaused(true);
        });
        canvas?.addEventListener('webglcontextrestored', () => {
          scene.setPaused(false);
        });
      }
    },
    scene: [scene]
  });

  // Expose deterministic window.game handle for playtesting & inspection
  window.game = {
    get state() {
      const snap = scene.getHudSnapshot();
      return {
        screen: snap.screen,
        score: snap.supplyMw,
        lives: 3,
        player: {
          x: Math.round(scene.cameras?.main?.scrollX ?? 0),
          y: 240
        },
        supplyMw: snap.supplyMw,
        demandMw: snap.demandMw,
        credits: snap.credits,
        carbonSavedTons: snap.carbonSavedTons,
        milestoneIndex: snap.milestoneIndex,
        wellCount: snap.wellCount,
        scannedCount: snap.scannedCount,
        tutorialStep: snap.tutorialStep
      };
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        scene.stepSimulation(dt);
      }
      scene.emitHud();
    },
    pause() {
      scene.setPaused(true);
    },
    resume() {
      scene.setPaused(false);
    },
    startMission() {
      scene.startMission();
    },
    scanSite(siteIndex: number) {
      return scene.scanSite(siteIndex);
    },
    drillSite(siteIndex: number, depthKm?: number) {
      return scene.drillSite(siteIndex, depthKm);
    },
    ventWell(wellId: number) {
      return scene.ventWell(wellId);
    },
    relocateWell(wellId: number) {
      return scene.relocateWell(wellId);
    },
    buyUpgrade(upgradeId: string) {
      return scene.buyUpgrade(upgradeId);
    }
  };

  void game;
}

void bootstrap();
