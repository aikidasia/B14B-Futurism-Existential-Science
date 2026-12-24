import Phaser from 'phaser';
import { createAudio } from '@pillowfort/web-kit/audio';
import { CityScene } from './scenes/CityScene';
import { DashboardUI } from './ui/DashboardUI';
import {
  advanceSimulationYear,
  createInitialState
} from './simulation';
import { TUTORIAL_STEPS } from './glossary';
import { PolicyConfig, ReferendumOption, SimulationState } from './types';

async function boot(): Promise<void> {
  // Wait briefly for offline OFL fonts so typography is crisp
  try {
    await Promise.race([
      document.fonts.ready,
      new Promise((resolve) => setTimeout(resolve, 600))
    ]);
  } catch {
    // Safe fallback
  }

  const audio = createAudio({
    bgmVolume: 0.34,
    sfxVolume: 0.62,
    muteStorageKey: 'prosperity_pilot_muted',
    defaultSfxMinGapMs: 45
  });

  let audioLoaded = false;
  let audioUnlocked = false;

  const ensureAudioStarted = async () => {
    if (!audioUnlocked) {
      audioUnlocked = true;
      audio.unlock();
      if (!audioLoaded) {
        audioLoaded = true;
        await audio.load({
          bgm: 'assets/audio/bgm_city.mp3',
          tick: 'assets/audio/sfx_tick.wav',
          click: 'assets/audio/sfx_click.wav',
          advance: 'assets/audio/sfx_advance.wav',
          gavel: 'assets/audio/sfx_gavel.wav',
          surplus: 'assets/audio/sfx_surplus.wav',
          warning: 'assets/audio/sfx_warning.wav',
          report: 'assets/audio/sfx_report.wav'
        });
      }
      audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  };

  window.addEventListener('pointerdown', () => { void ensureAudioStarted(); }, { once: true });
  window.addEventListener('keydown', () => { void ensureAudioStarted(); }, { once: true });

  const cityScene = new CityScene();

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#dcebf2',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight
    },
    render: {
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      antialias: true
    },
    scene: [cityScene]
  });

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  let state: SimulationState = createInitialState(true);
  const uiRoot = document.getElementById('ui-root')!;

  const syncWindowHandle = () => {
    const score = state.report
      ? state.report.score
      : Math.round(
          Math.max(0, (18 - state.metrics.povertyRate) * 2.5 + state.metrics.publicHealth * 0.5 + state.metrics.greenSpaces * 4)
        );
    window.game = {
      state: {
        screen: state.screen,
        score,
        lives: Math.max(0, state.maxYears - state.year + 1),
        year: state.year,
        metrics: { ...state.metrics },
        policy: { ...state.policy },
        player: { x: Math.round(window.innerWidth * 0.5), y: Math.round(window.innerHeight * 0.55) }
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.round(seconds * 60));
        for (let i = 0; i < steps; i++) {
          cityScene.update(performance.now(), 16.666);
        }
      },
      pause() {
        game.scene.pause('CityScene');
      },
      resume() {
        game.scene.resume('CityScene');
      },
      advanceYear() {
        handleAdvanceYear();
      },
      startGame(withTutorial = false) {
        handleStartGame(withTutorial);
      },
      restartGame() {
        handleRestart();
      }
    };
  };

  const renderAll = (celebrateCity = false) => {
    ui.setMutedState(audio.isMuted());
    ui.render(state);
    cityScene.syncWithState(state, celebrateCity);
    syncWindowHandle();
  };

  const handleStartGame = (withTutorial: boolean) => {
    void ensureAudioStarted();
    audio.playSfx('click');
    state.screen = 'playing';
    state.tutorialActive = withTutorial;
    state.tutorialStep = 0;
    renderAll(false);
  };

  const handlePolicyChange = (patch: Partial<PolicyConfig>) => {
    state.policy = { ...state.policy, ...patch };
    if (state.ubiCap !== null && state.policy.ubiMonthly > state.ubiCap) {
      state.policy.ubiMonthly = state.ubiCap;
    }
    renderAll(false);
  };

  const handleAdvanceYear = () => {
    if (state.screen !== 'playing' || state.activeReferendum) return;
    void ensureAudioStarted();

    // Auto-complete tutorial if the player jumps right in
    if (state.tutorialActive) {
      state.tutorialActive = false;
    }

    const result = advanceSimulationYear(state);

    if (result.completedExperiment) {
      audio.playSfx('report');
      cityScene.triggerCelebration(0xe6b85c);
    } else if (result.triggeredReferendum) {
      audio.playSfx('gavel');
    } else if (result.unlockedGreenSpace) {
      audio.playSfx('surplus');
      cityScene.triggerCelebration(0x5c996f);
    } else if (result.triggeredConcept?.badgeStyle === 'warn') {
      audio.playSfx('warning');
    } else {
      audio.playSfx('advance');
    }

    renderAll(true);
  };

  const handleResolveReferendum = (option: ReferendumOption) => {
    if (!state.activeReferendum) return;
    const headline = option.apply(state);
    state.headline = headline;
    state.activeReferendum = null;
    audio.playSfx('surplus');
    cityScene.triggerCelebration(0x558cb8);
    renderAll(true);
  };

  const handleRestart = () => {
    state = createInitialState(false);
    state.screen = 'playing';
    renderAll(false);
  };

  const ui = new DashboardUI(uiRoot, {
    onStartGame: handleStartGame,
    onPolicyChange: handlePolicyChange,
    onAdvanceYear: handleAdvanceYear,
    onResolveReferendum: handleResolveReferendum,
    onDismissConcept: () => {
      state.pendingConcept = null;
      renderAll(false);
    },
    onTutorialNext: () => {
      if (state.tutorialStep < TUTORIAL_STEPS.length - 1) {
        state.tutorialStep += 1;
      } else {
        state.tutorialActive = false;
      }
      renderAll(false);
    },
    onTutorialPrev: () => {
      state.tutorialStep = Math.max(0, state.tutorialStep - 1);
      renderAll(false);
    },
    onTutorialSkip: () => {
      state.tutorialActive = false;
      renderAll(false);
    },
    onRestart: handleRestart,
    onToggleMute: () => {
      void ensureAudioStarted();
      const muted = audio.toggleMute();
      if (!muted) audio.playSfx('click');
      return muted;
    },
    onUiClick: () => {
      void ensureAudioStarted();
      audio.playSfx('click');
    },
    onSliderTick: () => {
      void ensureAudioStarted();
      audio.playSfx('tick', { minGapMs: 55 });
    }
  });

  // Keyboard & Gamepad convenience (Enter/Space to start or advance when no modal is open)
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && state.screen === 'title') {
      handleStartGame(true);
    }
  });

  // Initial render once DOM is ready
  renderAll(false);
}

void boot();
