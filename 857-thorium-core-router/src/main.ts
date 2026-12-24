import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { ReactorAudio } from './audio';
import { CONCEPT_CARDS, GLOSSARY_ENTRIES, STAGES, TUTORIAL_STEPS } from './education';
import { SchematicRenderer } from './renderer';
import {
  adjustNeutronFlux,
  createInitialState,
  cycleV3Coolant,
  getSafetyGrade,
  loadStage,
  SimCallbacks,
  stepSimulation,
  toggleV1Breed,
  toggleV2Feed,
  triggerConcept,
  triggerFreezeDrainOrRestart,
  triggerV4Flush
} from './simulation';
import { ConceptId, ReactorState } from './types';

const COOLANT_LABELS = ['0%', '33%', '66%', '100%'];

interface SavedProgress {
  bestScore: number;
  maxStage: number;
}

function el<T extends HTMLElement>(id: string): T {
  const node = document.getElementById(id);
  if (!node) throw new Error(`Missing DOM element #${id}`);
  return node as T;
}

async function bootstrap(): Promise<void> {
  const canvas = el<HTMLCanvasElement>('schematic-canvas');
  const renderer = new SchematicRenderer(canvas);
  const audio = new ReactorAudio();
  const state: ReactorState = createInitialState();

  // Populate Glossary entries once
  const glossaryList = el<HTMLDivElement>('glossary-list');
  glossaryList.innerHTML = GLOSSARY_ENTRIES.map(
    (entry) =>
      `<div class="glossary-item"><div class="glossary-term">${entry.term}</div><div class="glossary-def">${entry.definition}</div></div>`
  ).join('');

  // Load saved progress asynchronously
  let saved: SavedProgress = { bestScore: 0, maxStage: 0 };
  void loadState<SavedProgress>('thorium_core_router_save', saved).then((data) => {
    if (data && typeof data.bestScore === 'number') {
      saved = data;
    }
  });

  // Preload audio assets in background
  void audio.preload();

  // DOM References
  const hudLayer = el<HTMLDivElement>('hud-layer');
  const titleOverlay = el<HTMLDivElement>('title-overlay');
  const conceptModal = el<HTMLDivElement>('concept-modal');
  const glossaryModal = el<HTMLDivElement>('glossary-modal');
  const stageModal = el<HTMLDivElement>('stage-modal');
  const tutorialBanner = el<HTMLDivElement>('tutorial-banner');

  const btnStart = el<HTMLButtonElement>('btn-start-game');
  const btnConceptContinue = el<HTMLButtonElement>('btn-concept-continue');
  const btnGlossary = el<HTMLButtonElement>('btn-glossary');
  const btnGlossaryClose = el<HTMLButtonElement>('btn-glossary-close');
  const btnMute = el<HTMLButtonElement>('btn-mute');
  const btnPause = el<HTMLButtonElement>('btn-pause');
  const btnStageNext = el<HTMLButtonElement>('btn-stage-next');

  const btnFluxDown = el<HTMLButtonElement>('btn-flux-down');
  const btnFluxUp = el<HTMLButtonElement>('btn-flux-up');
  const btnV1 = el<HTMLButtonElement>('btn-v1');
  const btnV2 = el<HTMLButtonElement>('btn-v2');
  const btnV3 = el<HTMLButtonElement>('btn-v3');
  const btnV4 = el<HTMLButtonElement>('btn-v4');
  const btnDrain = el<HTMLButtonElement>('btn-drain');

  // HUD readouts
  const stageBadge = el<HTMLSpanElement>('stage-badge');
  const stageTitle = el<HTMLDivElement>('stage-title');
  const stageGoal = el<HTMLDivElement>('stage-goal');
  const tutStepTag = el<HTMLSpanElement>('tut-step-tag');
  const tutCopy = el<HTMLDivElement>('tut-copy');

  const chipTemp = el<HTMLDivElement>('chip-temp');
  const valTemp = el<HTMLSpanElement>('val-temp');
  const barTemp = el<HTMLDivElement>('bar-temp');
  const chipPower = el<HTMLDivElement>('chip-power');
  const valPower = el<HTMLSpanElement>('val-power');
  const barPower = el<HTMLDivElement>('bar-power');
  const chipFuel = el<HTMLDivElement>('chip-fuel');
  const valFuel = el<HTMLSpanElement>('val-fuel');
  const barFuel = el<HTMLDivElement>('bar-fuel');
  const chipScale = el<HTMLDivElement>('chip-scale');
  const valScale = el<HTMLSpanElement>('val-scale');
  const barScale = el<HTMLDivElement>('bar-scale');

  const valFlux = el<HTMLSpanElement>('val-flux');
  const subV1 = el<HTMLSpanElement>('sub-v1');
  const subV2 = el<HTMLSpanElement>('sub-v2');
  const subV3 = el<HTMLSpanElement>('sub-v3');
  const subV4 = el<HTMLSpanElement>('sub-v4');
  const lblDrain = el<HTMLSpanElement>('lbl-drain');
  const subDrain = el<HTMLSpanElement>('sub-drain');

  function showConceptModal(id: ConceptId): void {
    const card = CONCEPT_CARDS[id];
    el<HTMLDivElement>('concept-kicker').textContent = card.kicker;
    el<HTMLHeadingElement>('concept-title').textContent = card.title;
    el<HTMLParagraphElement>('concept-plain').textContent = card.plain;
    el<HTMLSpanElement>('concept-realworld').textContent = card.realWorld;
    el<HTMLSpanElement>('concept-action').textContent = card.action;
    conceptModal.classList.add('open');
  }

  function showStageModal(): void {
    const cfg = STAGES[state.stageIndex];
    const isFinal = state.stageIndex >= STAGES.length - 1;
    el<HTMLDivElement>('stage-modal-kicker').textContent = isFinal ? 'SANDBOX COMPLETE' : `${cfg.badge} COMPLETE`;
    el<HTMLHeadingElement>('stage-modal-title').textContent = cfg.completeTitle;
    el<HTMLParagraphElement>('stage-modal-desc').textContent = cfg.completeSummary;
    el<HTMLDivElement>('stat-mwh').textContent = `${state.zeroCarbonMWh.toFixed(1)} MWh`;
    el<HTMLDivElement>('stat-grade').textContent = getSafetyGrade(state);
    el<HTMLDivElement>('stat-waste').textContent = `${Math.max(0, Math.round(100 - state.wasteIndex))}%`;
    el<HTMLDivElement>('stat-score').textContent = String(state.score);
    btnStageNext.textContent = isFinal ? 'Continue Endless Sandbox' : `Start ${STAGES[state.stageIndex + 1].badge}`;
    stageModal.classList.add('open');

    if (state.score > saved.bestScore || state.stageIndex > saved.maxStage) {
      saved = {
        bestScore: Math.max(saved.bestScore, state.score),
        maxStage: Math.max(saved.maxStage, state.stageIndex)
      };
      void saveState('thorium_core_router_save', saved);
    }
  }

  function showGameOverModal(): void {
    el<HTMLDivElement>('stage-modal-kicker').textContent = 'MAINTENANCE OVERHAUL REQUIRED';
    el<HTMLHeadingElement>('stage-modal-title').textContent = 'Corrosion Limit Reached';
    el<HTMLParagraphElement>('stage-modal-desc').textContent =
      'High salt corrosion damaged the primary loop. Remember to run Chemical Flush (V4) whenever Scale & Corrosion climb, and keep Core Temp in the 620–740°C sweet spot!';
    el<HTMLDivElement>('stat-mwh').textContent = `${state.zeroCarbonMWh.toFixed(1)} MWh`;
    el<HTMLDivElement>('stat-grade').textContent = 'C';
    el<HTMLDivElement>('stat-waste').textContent = `${Math.max(0, Math.round(100 - state.wasteIndex))}%`;
    el<HTMLDivElement>('stat-score').textContent = String(state.score);
    btnStageNext.textContent = 'Restart Shift';
    stageModal.classList.add('open');
  }

  const callbacks: SimCallbacks = {
    onSfx: (name) => audio.playSfx(name),
    onConcept: (id) => showConceptModal(id),
    onStageComplete: () => showStageModal()
  };

  function startGame(): void {
    audio.unlockAndStartBgm();
    audio.playSfx('ui');
    titleOverlay.classList.remove('open');
    stageModal.classList.remove('open');
    glossaryModal.classList.remove('open');
    state.screen = 'playing';
    state.paused = false;
    state.score = 0;
    state.zeroCarbonMWh = 0;
    state.integrity = 100;
    state.lives = 3;
    loadStage(state, 0, callbacks);
    syncHud();
  }

  function dismissConcept(): void {
    audio.unlockAndStartBgm();
    audio.playSfx('ui');
    conceptModal.classList.remove('open');
    state.pendingConcept = null;
    state.paused = false;
    syncHud();
  }

  // Button listeners
  btnStart.addEventListener('click', () => startGame());
  btnConceptContinue.addEventListener('click', () => dismissConcept());

  btnGlossary.addEventListener('click', () => {
    audio.unlockAndStartBgm();
    audio.playSfx('ui');
    state.paused = true;
    glossaryModal.classList.add('open');
  });

  btnGlossaryClose.addEventListener('click', () => {
    audio.playSfx('ui');
    glossaryModal.classList.remove('open');
    if (!state.pendingConcept && !state.stageJustCompleted) {
      state.paused = false;
    }
  });

  btnMute.addEventListener('click', () => {
    audio.unlockAndStartBgm();
    const muted = audio.toggleMute();
    btnMute.textContent = muted ? 'Muted' : 'Sound';
  });

  btnPause.addEventListener('click', () => {
    if (state.screen !== 'playing' || state.pendingConcept) return;
    audio.unlockAndStartBgm();
    audio.playSfx('ui');
    state.paused = !state.paused;
    btnPause.textContent = state.paused ? 'Resume' : 'Pause';
  });

  btnStageNext.addEventListener('click', () => {
    audio.unlockAndStartBgm();
    audio.playSfx('ui');
    stageModal.classList.remove('open');
    if (state.screen === 'gameover') {
      state.screen = 'playing';
      state.integrity = 100;
      state.lives = 3;
      loadStage(state, state.stageIndex, callbacks);
    } else if (state.stageIndex < STAGES.length - 1) {
      loadStage(state, state.stageIndex + 1, callbacks);
    } else {
      // Endless sandbox continuation
      state.stageJustCompleted = false;
      state.steadySeconds = 0;
      state.stageProgress = 0;
    }
    syncHud();
  });

  btnFluxDown.addEventListener('click', () => {
    audio.unlockAndStartBgm();
    adjustNeutronFlux(state, -5, callbacks);
    syncHud();
  });

  btnFluxUp.addEventListener('click', () => {
    audio.unlockAndStartBgm();
    adjustNeutronFlux(state, 5, callbacks);
    syncHud();
  });

  btnV1.addEventListener('click', () => {
    audio.unlockAndStartBgm();
    toggleV1Breed(state, callbacks);
    syncHud();
  });

  btnV2.addEventListener('click', () => {
    audio.unlockAndStartBgm();
    toggleV2Feed(state, callbacks);
    syncHud();
  });

  btnV3.addEventListener('click', () => {
    audio.unlockAndStartBgm();
    cycleV3Coolant(state, 1, callbacks);
    syncHud();
  });

  btnV4.addEventListener('click', () => {
    audio.unlockAndStartBgm();
    triggerV4Flush(state, callbacks);
    syncHud();
  });

  btnDrain.addEventListener('click', () => {
    audio.unlockAndStartBgm();
    triggerFreezeDrainOrRestart(state, callbacks);
    syncHud();
  });

  // Direct Canvas Pointer Interaction (Click / Tap schematic valves & nodes)
  canvas.addEventListener('pointerdown', (e) => {
    audio.unlockAndStartBgm();
    if (state.screen !== 'playing' || state.pendingConcept || state.stageJustCompleted) return;
    const hit = renderer.hitTest(e.clientX, e.clientY);
    if (!hit) return;
    if (hit === 'v1') toggleV1Breed(state, callbacks);
    else if (hit === 'v2') toggleV2Feed(state, callbacks);
    else if (hit === 'v3') cycleV3Coolant(state, 1, callbacks);
    else if (hit === 'v4') triggerV4Flush(state, callbacks);
    else if (hit === 'core') adjustNeutronFlux(state, 5, callbacks);
    else if (hit === 'drain') triggerFreezeDrainOrRestart(state, callbacks);
    syncHud();
  });

  // Keyboard Controls
  window.addEventListener('keydown', (e) => {
    if (e.repeat && !['ArrowUp', 'ArrowDown', 'KeyW', 'KeyS'].includes(e.code)) return;
    if (state.screen === 'title' && (e.code === 'Enter' || e.code === 'Space')) {
      e.preventDefault();
      startGame();
      return;
    }
    if (state.pendingConcept && (e.code === 'Enter' || e.code === 'Space')) {
      e.preventDefault();
      dismissConcept();
      return;
    }
    if (state.screen !== 'playing') return;

    switch (e.code) {
      case 'ArrowUp':
      case 'KeyW':
        e.preventDefault();
        adjustNeutronFlux(state, 5, callbacks);
        break;
      case 'ArrowDown':
      case 'KeyS':
        e.preventDefault();
        adjustNeutronFlux(state, -5, callbacks);
        break;
      case 'ArrowRight':
      case 'KeyD':
        e.preventDefault();
        cycleV3Coolant(state, 1, callbacks);
        break;
      case 'ArrowLeft':
      case 'KeyA':
        e.preventDefault();
        cycleV3Coolant(state, -1, callbacks);
        break;
      case 'Digit1':
        toggleV1Breed(state, callbacks);
        break;
      case 'Digit2':
        toggleV2Feed(state, callbacks);
        break;
      case 'Digit3':
        cycleV3Coolant(state, 1, callbacks);
        break;
      case 'Digit4':
      case 'KeyF':
        triggerV4Flush(state, callbacks);
        break;
      case 'KeyR':
        triggerFreezeDrainOrRestart(state, callbacks);
        break;
      case 'KeyP':
      case 'Space':
        e.preventDefault();
        state.paused = !state.paused;
        btnPause.textContent = state.paused ? 'Resume' : 'Pause';
        break;
      case 'KeyM': {
        const muted = audio.toggleMute();
        btnMute.textContent = muted ? 'Muted' : 'Sound';
        break;
      }
    }
    syncHud();
  });

  // Hardware Gamepad Polling (standard mapping)
  let prevButtons: boolean[] = [];
  let padCooldown = 0;
  function pollGamepad(dt: number): void {
    padCooldown = Math.max(0, padCooldown - dt);
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads[0];
    if (!pad) return;

    const pressed = (idx: number) => Boolean(pad.buttons[idx]?.pressed);
    const justPressed = (idx: number) => pressed(idx) && !prevButtons[idx];

    if (state.screen === 'title' && (justPressed(0) || justPressed(9))) {
      startGame();
    } else if (state.pendingConcept && justPressed(0)) {
      dismissConcept();
    } else if (state.screen === 'playing' && !state.pendingConcept) {
      if (padCooldown <= 0) {
        const axisY = pad.axes[1] ?? 0;
        if (axisY < -0.5 || pressed(12)) {
          adjustNeutronFlux(state, 5, callbacks);
          padCooldown = 0.16;
        } else if (axisY > 0.5 || pressed(13)) {
          adjustNeutronFlux(state, -5, callbacks);
          padCooldown = 0.16;
        }
      }
      if (justPressed(0)) cycleV3Coolant(state, 1, callbacks);
      if (justPressed(1)) triggerV4Flush(state, callbacks);
      if (justPressed(2)) toggleV1Breed(state, callbacks);
      if (justPressed(3)) toggleV2Feed(state, callbacks);
    }

    prevButtons = pad.buttons.map((b) => b.pressed);
  }

  function syncHud(): void {
    const modalOpen =
      state.screen === 'title' ||
      conceptModal.classList.contains('open') ||
      glossaryModal.classList.contains('open') ||
      stageModal.classList.contains('open');
    hudLayer.classList.toggle('hud-hidden', modalOpen);

    const cfg = STAGES[state.stageIndex];
    stageBadge.textContent = cfg.badge;
    stageTitle.textContent = cfg.title;
    stageGoal.textContent = `${cfg.goalText} (${Math.round(state.stageProgress * 100)}%)`;

    // Core Temp gauge
    const temp = Math.round(state.coreTemp);
    valTemp.textContent = `${temp}°C`;
    const tempPct = Math.max(0, Math.min(100, ((state.coreTemp - 300) / 620) * 100));
    barTemp.style.width = `${tempPct}%`;
    barTemp.style.backgroundColor = temp > 820 ? '#ff4f64' : temp > 740 ? '#ff8b38' : '#ffb338';
    chipTemp.className = `gauge-chip ${temp > 820 ? 'danger' : temp > 750 ? 'warn' : ''}`;

    // Power / Grid Demand gauge
    const mw = Math.round(state.electricMW);
    valPower.textContent = `${mw} / ${state.targetMW} MW`;
    const mwPct = Math.max(0, Math.min(100, (state.electricMW / 80) * 100));
    barPower.style.width = `${mwPct}%`;
    const inBand = Math.abs(state.electricMW - state.targetMW) <= cfg.toleranceMW;
    barPower.style.backgroundColor = inBand ? '#46f09f' : '#26e8d5';
    chipPower.className = `gauge-chip ${inBand ? '' : 'warn'}`;

    // U-233 Fuel gauge
    const fuel = Math.round(state.u233Fuel);
    valFuel.textContent = `${fuel}%`;
    barFuel.style.width = `${fuel}%`;
    barFuel.style.backgroundColor = fuel < 30 ? '#ff4f64' : '#ffd166';
    chipFuel.className = `gauge-chip ${fuel < 30 ? 'danger' : fuel < 48 ? 'warn' : ''}`;

    // Scale / Corrosion gauge
    const scale = Math.round(state.pipeScale);
    const corr = Math.round(state.corrosion);
    valScale.textContent = `${scale}% / ${corr}%`;
    barScale.style.width = `${Math.max(scale, corr)}%`;
    barScale.style.backgroundColor = scale > 45 || corr > 55 ? '#ff4f64' : '#ff9838';
    chipScale.className = `gauge-chip ${scale > 50 || corr > 60 ? 'danger' : scale > 28 ? 'warn' : ''}`;

    // Bottom Dock readouts & active states
    valFlux.textContent = `${Math.round(state.neutronFlux)}%`;

    btnV1.disabled = !cfg.enableBreeding;
    btnV1.className = `valve-btn ${state.v1BreedOpen ? 'active-teal' : ''}`;
    subV1.textContent = state.v1BreedOpen ? 'OPEN' : 'SHUT';

    btnV2.disabled = !cfg.enableBreeding;
    btnV2.className = `valve-btn ${state.v2FeedOpen ? 'active-amber' : ''}`;
    subV2.textContent = state.v2FeedOpen ? 'OPEN' : 'SHUT';

    const tutStep = state.stageIndex === 0 && !state.tutorialDone ? TUTORIAL_STEPS[state.tutorialStep] : null;

    btnV3.className = `valve-btn ${state.v3CoolantLevel > 0 ? 'active-teal' : 'danger-btn'} ${tutStep?.highlightTarget === 'v3' ? 'pulse-highlight' : ''}`;
    subV3.textContent = COOLANT_LABELS[state.v3CoolantLevel] ?? '33%';

    btnV4.disabled = !cfg.enableScale || state.v4FlushActive || state.v4FlushCooldown > 0;
    btnV4.className = `valve-btn ${state.v4FlushActive ? 'active-teal' : state.pipeScale > 25 && cfg.enableScale ? 'active-amber pulse-highlight' : ''}`;
    subV4.textContent = state.v4FlushActive
      ? 'FLUSHING'
      : state.v4FlushCooldown > 0
        ? `${Math.ceil(state.v4FlushCooldown)}s`
        : 'READY';

    if (state.drained) {
      const ready = state.drainTankTemp <= 520;
      lblDrain.textContent = ready ? 'Pump Up' : 'Cooling';
      subDrain.textContent = `${Math.round(state.drainTankTemp)}°C`;
      btnDrain.className = `valve-btn ${ready ? 'active-teal pulse-highlight' : 'active-amber'}`;
    } else {
      lblDrain.textContent = 'Drain Test';
      subDrain.textContent = state.freezePlugMelt > 5 ? `MELT ${Math.round(state.freezePlugMelt)}%` : 'SOLID';
      btnDrain.className = 'valve-btn danger-btn';
    }

    // Highlight + flux button during Tutorial Step 0
    btnFluxUp.style.boxShadow =
      tutStep?.highlightTarget === 'flux' ? '0 0 14px rgba(255, 179, 56, 0.85)' : '';

    // Tutorial Banner visibility
    if (state.screen === 'playing' && tutStep && !state.pendingConcept) {
      tutStepTag.textContent = tutStep.badge;
      tutCopy.innerHTML = tutStep.text;
      tutorialBanner.classList.add('visible');
    } else {
      tutorialBanner.classList.remove('visible');
    }

    if (state.screen === 'gameover' && !stageModal.classList.contains('open')) {
      showGameOverModal();
    }
  }

  // Responsive Resize handling
  const onResize = () => renderer.resize();
  window.addEventListener('resize', onResize);
  renderer.resize();
  await document.fonts.ready;
  syncHud();

  // Main Animation Loop
  let lastTs = performance.now();
  let hudAccum = 0;

  function tick(ts: number): void {
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;

    pollGamepad(dt);
    stepSimulation(state, dt, callbacks);
    audio.updateReactorHum(state.electricMW, state.drained);
    renderer.render(state, dt);

    hudAccum += dt;
    if (hudAccum >= 0.08) {
      hudAccum = 0;
      syncHud();
    }

    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  // Expose deterministic window.game handle for playtesting & inspection
  window.game = {
    get state() {
      return {
        screen: state.screen,
        score: state.score,
        lives: state.lives,
        stage: state.stageIndex + 1,
        coreTemp: Math.round(state.coreTemp),
        electricMW: Math.round(state.electricMW),
        drained: state.drained,
        player: {
          neutronFlux: state.neutronFlux,
          v1BreedOpen: state.v1BreedOpen,
          v2FeedOpen: state.v2FeedOpen,
          v3CoolantLevel: state.v3CoolantLevel,
          pipeScale: Math.round(state.pipeScale)
        }
      };
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds / (1 / 60)));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        stepSimulation(state, dt, callbacks);
      }
      renderer.render(state, 0.016);
      syncHud();
    },
    pause() {
      state.paused = true;
      btnPause.textContent = 'Resume';
    },
    resume() {
      state.paused = false;
      btnPause.textContent = 'Pause';
    },
    start() {
      startGame();
    },
    triggerConcept(id: ConceptId) {
      triggerConcept(state, id, callbacks);
      syncHud();
    }
  };
}

void bootstrap();
