import Phaser from 'phaser';
import { createAudio } from '@pillowfort/web-kit/audio';
import { SYSTEM_POPUPS } from './education';
import { ArchipelagoScene } from './scenes/ArchipelagoScene';
import {
  createInitialState,
  finalizeSeason,
  MONITORING_COST_PER_FLEET,
  resolveTreatyVotes,
  SEASON_DURATION_SECONDS,
} from './simulation';
import { SimulationState } from './types';
import { UIController } from './ui';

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
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const audio = createAudio({
    bgmVolume: 0.36,
    sfxVolume: 0.75,
    muteStorageKey: 'tides_commons_muted',
  });

  // Preload audio tracks asynchronously without blocking boot
  audio
    .load({
      bgm_coastal: 'assets/audio/bgm_coastal.mp3',
      bgm_jubilee: 'assets/audio/bgm_jubilee.mp3',
      click: 'assets/audio/sfx_click.wav',
      splash: 'assets/audio/sfx_splash.wav',
      catch: 'assets/audio/sfx_catch.wav',
      horn: 'assets/audio/sfx_horn.wav',
      warning: 'assets/audio/sfx_warning.wav',
      treaty: 'assets/audio/sfx_treaty.wav',
      jubilee: 'assets/audio/sfx_jubilee.wav',
    })
    .catch(() => {
      // Ignore audio load failures in headless environments
    });

  let state: SimulationState = createInitialState();
  let seasonStartStock = state.stock;
  let currentBgm: 'coastal' | 'jubilee' | null = null;

  const scene = new ArchipelagoScene();
  let ui!: UIController;

  const ensureBgm = () => {
    const desired = state.jubileeActive ? 'jubilee' : 'coastal';
    if (currentBgm === desired) return;
    currentBgm = desired;
    audio.playBgm(desired === 'jubilee' ? 'bgm_jubilee' : 'bgm_coastal', {
      loop: true,
      fadeMs: 600,
    });
  };

  const enterTreatyPhase = () => {
    state.screen = 'treaty';
    state.players[0].ready = false;
    state.players[1].ready = false;
    resolveTreatyVotes(state);
    ui.syncScreenVisibility();

    // Auto-trigger educational popups when new governance systems unlock!
    if (state.season === 2) {
      ui.enqueuePopup(SYSTEM_POPUPS.monitoring);
    } else if (state.season === 3) {
      ui.enqueuePopup(SYSTEM_POPUPS.sanctuary);
    }
  };

  const launchSeason = () => {
    resolveTreatyVotes(state);
    // Deduct community monitoring upkeep if enabled
    if (state.treaty.monitoringEnabled) {
      const [p1, p2] = state.players;
      if (
        p1.coins >= MONITORING_COST_PER_FLEET &&
        p2.coins >= MONITORING_COST_PER_FLEET
      ) {
        p1.coins -= MONITORING_COST_PER_FLEET;
        p2.coins -= MONITORING_COST_PER_FLEET;
      } else {
        state.treaty.monitoringEnabled = false;
      }
    }

    seasonStartStock = state.stock;
    state.seasonTimeLeft = SEASON_DURATION_SECONDS;
    state.players[0].seasonCatch = 0;
    state.players[1].seasonCatch = 0;
    state.players[0].violatedThisSeason = false;
    state.players[1].violatedThisSeason = false;
    state.screen = 'playing';

    ensureBgm();
    scene.startFishingSeason();
    ui.syncScreenVisibility();
  };

  const finishSeason = () => {
    if (state.screen !== 'playing') return;
    const res = finalizeSeason(state, seasonStartStock);
    state.screen = res.collapsed ? 'gameover' : 'summary';

    if (res.collapsed) {
      audio.playSfx('warning', { volume: 0.85 });
    } else if (res.triggeredJubilee) {
      audio.playSfx('jubilee', { volume: 0.8 });
      ensureBgm();
      ui.enqueuePopup(SYSTEM_POPUPS.jubilee);
    } else {
      audio.playSfx('treaty', { volume: 0.65 });
    }

    ui.showSeasonSummary({
      startStock: res.record.startStock,
      endStockBeforeGrowth: res.record.endStockBeforeGrowth,
      regrowth: res.record.regrowth,
      endStockAfterGrowth: res.record.endStockAfterGrowth,
      sanctionMessages: res.sanctionMessages,
      insight: res.insight,
      insightTone: res.insightTone,
      collapsed: res.collapsed,
      triggeredJubilee: res.triggeredJubilee,
    });
  };

  const startGame = () => {
    audio.unlock();
    ensureBgm();
    enterTreatyPhase();
    if (!state.seenPopups['tut_1']) {
      state.seenPopups['tut_1'] = true;
      ui.enqueueTutorial();
    }
  };

  const restartGame = () => {
    const fresh = createInitialState();
    // Preserve already-seen tutorial so restarts jump straight into Season 1 Treaty Table
    fresh.seenPopups = { tut_1: true };
    Object.assign(state, fresh);
    currentBgm = null;
    ensureBgm();
    enterTreatyPhase();
  };

  scene.configure({
    simState: state,
    audio,
    onSeasonFinish: finishSeason,
    onLiveViolation: () => {
      ui.enqueuePopup(SYSTEM_POPUPS.sanction);
    },
    onLowStockWarning: () => {
      ui.enqueuePopup(SYSTEM_POPUPS.murky);
    },
    onStateTick: () => {
      ui.updateTopHud();
      ui.updateFishingHud();
    },
  });

  ui = new UIController({
    state,
    audio,
    onStartGame: startGame,
    onLaunchSeason: launchSeason,
    onEndSeasonEarly: finishSeason,
    onContinueFromSummary: () => {
      state.season += 1;
      enterTreatyPhase();
    },
    onRestartGame: restartGame,
    onCastTouchNet: () => scene.triggerCastForActiveTouchFleet(),
    onPauseToggle: (paused) => scene.setPaused(paused),
  });

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#0e7f93',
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
    scene: [scene],
  };

  const game = new Phaser.Game(config);

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  // Expose deterministic debug/state handle on window.game
  window.game = {
    get state() {
      return {
        screen:
          state.screen === 'title'
            ? 'title'
            : state.screen === 'gameover'
            ? 'gameover'
            : 'playing',
        phase: state.screen,
        score: state.score,
        lives: state.stock > 0 ? Math.max(1, Math.ceil(state.trust / 34)) : 0,
        season: state.season,
        stock: Math.round(state.stock),
        trust: state.trust,
        jubileeActive: state.jubileeActive,
        player: {
          x: Math.round(state.players[0].x),
          y: Math.round(state.players[0].y),
        },
      };
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        scene.stepSimulation(dt);
      }
    },
    pause() {
      scene.setPaused(true);
    },
    resume() {
      scene.setPaused(false);
    },
    startGame,
    launchSeason,
    triggerJubileeForTest() {
      state.season = 10;
      state.stock = 640;
      state.treaty.sanctuaries = 2;
      state.screen = 'playing';
      finishSeason();
    },
  };

  ui.syncScreenVisibility();
}

bootstrap();
