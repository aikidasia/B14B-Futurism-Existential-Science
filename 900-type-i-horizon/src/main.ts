import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { SoundEngine } from './audio/soundEngine';
import { EarthRenderer } from './render/earthRenderer';
import { HorizonSimulation } from './sim/simulation';
import { HudController } from './ui/hudController';
import type { PersistentRecord } from './types';

const RECORD_KEY = 'type1_horizon_record_v1';

const DEFAULT_RECORD: PersistentRecord = {
  schemaVersion: 1,
  bestKardashev: 0.73,
  wins: 0,
  unlockedConcepts: ['kardashev'],
  tutorialCompleted: false,
};

async function bootstrap(): Promise<void> {
  const canvas = document.getElementById('earth-canvas') as HTMLCanvasElement | null;
  if (!canvas) throw new Error('Missing #earth-canvas');

  const sound = new SoundEngine();
  void sound.preload();

  const sim = new HorizonSimulation();
  const renderer = new EarthRenderer(canvas);

  let record: PersistentRecord = structuredClone(DEFAULT_RECORD);
  try {
    const loaded = await loadState<Partial<PersistentRecord>>(RECORD_KEY, DEFAULT_RECORD);
    if (loaded && typeof loaded === 'object') {
      record = {
        ...DEFAULT_RECORD,
        ...loaded,
        bestKardashev: Number.isFinite(loaded.bestKardashev)
          ? Math.max(0.73, loaded.bestKardashev!)
          : 0.73,
        wins: Number.isFinite(loaded.wins) ? Math.max(0, loaded.wins!) : 0,
        unlockedConcepts: Array.isArray(loaded.unlockedConcepts)
          ? loaded.unlockedConcepts
          : ['kardashev'],
      };
    }
  } catch {
    // Fallback cleanly to default record
  }

  sim.hydrateUnlockedConcepts(record.unlockedConcepts);

  const persistRecord = (): void => {
    record.bestKardashev = Math.max(record.bestKardashev, sim.state.kardashev);
    record.unlockedConcepts = Array.from(
      new Set([...record.unlockedConcepts, ...sim.state.unlockedConcepts])
    );
    if (!sim.state.tutorialActive && sim.state.screen === 'playing') {
      record.tutorialCompleted = true;
    }
    void saveState(RECORD_KEY, record);
  };

  const hud = new HudController(sim, sound, persistRecord);
  hud.showRecord(record);

  // Wire audio feedback to simulation events
  sim.on('policyEnacted', () => sound.playPolicy());
  sim.on('conceptUnlocked', () => {
    sound.playConcept();
    persistRecord();
  });
  sim.on('crisisTriggered', () => sound.playCrisis());
  sim.on('spaceUnlocked', () => sound.playSpaceUnlock());
  sim.on('outcomeReached', (outcome) => {
    if (outcome === 'win') {
      record.wins += 1;
      sound.playWin();
    } else {
      sound.playGreatFilter();
    }
    persistRecord();
  });

  // Throttle DOM HUD updates during continuous ticks while responding immediately to discrete events
  let hudDirty = true;
  sim.on('stateChanged', () => {
    hudDirty = true;
  });

  window.addEventListener('resize', () => renderer.resize());
  window.addEventListener('keydown', (ev) => {
    if (ev.code === 'Space' && sim.state.screen === 'playing' && !hud.isGuideOpen()) {
      ev.preventDefault();
      sound.unlockAndStartBgm();
      sound.playClick();
      sim.togglePause();
    } else if (ev.code === 'Escape' && hud.isGuideOpen()) {
      hud.closeGuide();
    } else if (ev.key === '1' && sim.state.screen === 'playing') {
      sim.state.speed = 1;
      hudDirty = true;
    } else if (ev.key === '2' && sim.state.screen === 'playing') {
      sim.state.speed = 2;
      hudDirty = true;
    }
  });

  // Expose deterministic window.game handle for automated testing & inspection
  window.game = {
    get state() {
      const s = sim.state;
      return {
        screen: s.screen,
        score: s.score,
        lives: s.outcome === 'none' ? 1 : 0,
        kardashev: Number(s.kardashev.toFixed(4)),
        year: s.year,
        energy: Math.round(s.energy),
        innovation: Math.round(s.innovation),
        carbon: Math.round(s.carbon),
        bio: Math.round(s.bio),
        trust: Math.round(s.trust),
        ai: Math.round(s.ai),
        spaceUnlocked: s.spaceUnlocked,
        outcome: s.outcome,
        paused: s.paused,
        activeCrisisId: s.activeCrisis?.id ?? null,
        tutorialActive: s.tutorialActive,
        player: { x: Math.round(window.innerWidth * 0.5), y: Math.round(window.innerHeight * 0.5) },
      };
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / 0.1));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        sim.step(dt);
      }
      renderer.render(seconds, sim.state);
      hud.render();
      hudDirty = false;
    },
    pause() {
      sim.setPaused(true);
    },
    resume() {
      sim.setPaused(false);
    },
    startMission(skipTutorial = true) {
      sim.startNewMission(!skipTutorial);
      hud.render();
    },
    enactPolicy(policyId: string) {
      const ok = sim.enactPolicy(policyId);
      hud.render();
      return ok;
    },
    triggerCrisis(crisisId?: string) {
      const ok = sim.triggerCrisisNow(crisisId);
      hud.render();
      return ok;
    },
  };

  // Main render & simulation loop
  let lastTime = performance.now();
  let hudAccum = 0;

  const frame = (now: number): void => {
    const dt = Math.min(0.1, Math.max(0, (now - lastTime) / 1000));
    lastTime = now;

    sim.step(dt);
    renderer.render(dt, sim.state);

    hudAccum += dt;
    if (hudDirty && (hudAccum >= 0.08 || sim.state.paused)) {
      hud.render();
      hudDirty = false;
      hudAccum = 0;
    }

    requestAnimationFrame(frame);
  };

  hud.render();
  requestAnimationFrame(frame);
}

void bootstrap();
