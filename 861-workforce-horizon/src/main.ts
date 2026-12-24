import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { AudioController } from './audio';
import { DashboardCanvas } from './renderer';
import { EconomySim } from './simulation';
import type { GameHandle, PolicySettings, SectorId } from './types';
import { DashboardUI } from './ui';

async function boot(): Promise<void> {
  // Wait for bundled OFL fonts before first canvas draw
  if (document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed gracefully if font loading promise rejects
    }
  }

  const canvas = document.getElementById('game-canvas') as HTMLCanvasElement | null;
  const uiRoot = document.getElementById('ui-root') as HTMLElement | null;
  if (!canvas || !uiRoot) {
    throw new Error('Missing #game-canvas or #ui-root elements');
  }

  // Hydrate persistent high score cleanly via Pillowfort platform storage
  const savedHigh = await loadState<number>('high_score', 0);
  const validHigh = Number.isFinite(savedHigh) ? savedHigh : 0;

  const sim = new EconomySim(validHigh);
  const audio = new AudioController();
  const renderer = new DashboardCanvas(canvas, (sectorId) => {
    audio.unlockAndStartBgm();
    audio.playClick();
    sim.selectSector(sectorId);
  });

  // Preload images & audio concurrently
  const iconMap = sim.state.sectors.reduce((acc, s) => {
    acc[s.id] = s.iconPath;
    return acc;
  }, {} as Record<SectorId, string>);

  void Promise.all([renderer.preloadImages(iconMap), audio.preload()]);

  const ui = new DashboardUI(uiRoot, sim, audio);

  // Connect simulation events to audio & UI updates
  sim.on('change', () => ui.sync());
  sim.on('quarter', () => audio.playQuarter());
  sim.on('milestone', () => audio.playMilestone());
  sim.on('disruption', () => audio.playAlert());
  sim.on('grant', () => audio.playGrant());
  sim.on('gameover', () => {
    audio.playVictory();
    void saveState('high_score', sim.state.highScore);
  });

  // Auto-save high score on tab close / periodic intervals
  registerAutoSave(() => ({ high_score: sim.state.highScore }), { intervalMs: 12000 });

  // First-gesture audio unlock
  const unlockOnce = () => {
    audio.unlockAndStartBgm();
    window.removeEventListener('pointerdown', unlockOnce);
    window.removeEventListener('keydown', unlockOnce);
  };
  window.addEventListener('pointerdown', unlockOnce, { passive: true });
  window.addEventListener('keydown', unlockOnce, { passive: true });

  // Keyboard shortcuts for desktop accessibility
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && sim.state.screen === 'playing') {
      e.preventDefault();
      sim.togglePause();
    } else if (e.key === 'g' || e.key === 'G') {
      if (sim.state.screen === 'playing') sim.toggleGlossary();
    } else if (e.key === 'e' || e.key === 'E') {
      if (sim.state.screen === 'playing') sim.triggerEmergencyGrant();
    } else if (e.key === 'm' || e.key === 'M') {
      audio.toggleMute();
      ui.sync();
    } else if (e.key === '1' && sim.state.screen === 'playing') {
      sim.state.speed = 1;
      ui.sync();
    } else if (e.key === '2' && sim.state.screen === 'playing') {
      sim.state.speed = 2;
      ui.sync();
    }
  });

  // Expose deterministic window.game handle for playtesting & inspection
  const gameHandle: GameHandle = {
    get state() {
      const s = sim.state;
      return {
        screen: s.screen,
        score: s.score,
        lives: Math.max(0, Math.round(s.livingStandards)),
        player: {
          quarter: s.quarter,
          livingStandards: Math.round(s.livingStandards * 10) / 10,
          productivityDividend: Math.round(s.productivityDividend * 10) / 10,
          workforceReadiness: Math.round(s.workforceReadiness * 10) / 10,
          inequalityIndex: Math.round(s.inequalityIndex * 10) / 10,
          paused: s.paused,
        },
      };
    },
    sim(seconds: number) {
      sim.simSeconds(seconds);
      renderer.render(sim.state, 0.016);
    },
    pause() {
      sim.setPaused(true);
    },
    resume() {
      sim.setPaused(false);
    },
    start(skipTutorial = false) {
      sim.startNewGame(skipTutorial);
    },
    restart() {
      sim.startNewGame(true);
    },
    setPolicy(key: keyof PolicySettings, value: number) {
      sim.setPolicy(key, value);
    },
    triggerEmergencyGrant() {
      return sim.triggerEmergencyGrant();
    },
  };
  window.game = gameHandle;

  // Main animation loop
  let lastTs = performance.now();
  const frame = (now: number) => {
    const dt = Math.min(0.1, Math.max(0.001, (now - lastTs) / 1000));
    lastTs = now;
    sim.step(dt);
    renderer.render(sim.state, dt);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

void boot();
