import { createAudio } from '@pillowfort/web-kit/audio';
import {
  loadState,
  registerAutoSave,
  saveState,
} from '@pillowfort/web-kit/platform';
import {
  EXPLANATION_TOPICS,
  LEVER_ORDER,
  LEVERS,
  TUTORIAL_STEPS,
} from './data';
import { renderCharts, WorldRenderer } from './renderer';
import {
  advanceQuarter,
  applyInvestment,
  canInvest,
  createInitialState,
  getLeverCost,
} from './simulation';
import type {
  CelebrationState,
  LeverId,
  MascotId,
  SimState,
} from './types';

interface SavedRecords {
  bestWarming: number;
  bestScore: number;
}

const DEFAULT_RECORDS: SavedRecords = {
  bestWarming: 3.5,
  bestScore: 0,
};

const MASCOT_IMG: Record<MascotId, string> = {
  fox: 'assets/sprites/mascot_fox.png',
  owl: 'assets/sprites/mascot_owl.png',
  beaver: 'assets/sprites/mascot_beaver.png',
};

const audio = createAudio({
  bgmVolume: 0.34,
  sfxVolume: 0.6,
  muteStorageKey: 'bend_warming_curve_muted',
});

let audioLoaded = false;
let bgmStarted = false;

async function ensureAudioStarted(): Promise<void> {
  audio.unlock();
  if (!audioLoaded) {
    audioLoaded = true;
    await audio.load({
      bgm: 'assets/audio/bgm_optimistic.mp3',
      click: 'assets/audio/sfx_click.wav',
      invest: 'assets/audio/sfx_invest.wav',
      milestone: 'assets/audio/sfx_milestone.wav',
      warning: 'assets/audio/sfx_warning.wav',
      tick: 'assets/audio/sfx_tick.wav',
      victory: 'assets/audio/sfx_victory.wav',
    });
  }
  if (!bgmStarted) {
    bgmStarted = true;
    audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
  }
  updateMuteIcon();
}

// DOM References
const worldCanvas = document.getElementById('world-canvas') as HTMLCanvasElement;
const worldCtx = worldCanvas.getContext('2d')!;
const chartWarming = document.getElementById('chart-warming') as HTMLCanvasElement;
const chartCost = document.getElementById('chart-cost') as HTMLCanvasElement;
const chartMix = document.getElementById('chart-mix') as HTMLCanvasElement;

const titleOverlay = document.getElementById('title-overlay')!;
const hudShell = document.getElementById('hud-shell')!;
const btnStartGame = document.getElementById('btn-start-game') as HTMLButtonElement;
const btnStartQuick = document.getElementById('btn-start-quick') as HTMLButtonElement;

const hudDate = document.getElementById('hud-date')!;
const btnPlayPause = document.getElementById('btn-play-pause') as HTMLButtonElement;
const btnStep = document.getElementById('btn-step') as HTMLButtonElement;
const btnSpeed = document.getElementById('btn-speed') as HTMLButtonElement;
const pillWarming = document.getElementById('pill-warming')!;
const hudWarming = document.getElementById('hud-warming')!;
const hudBudget = document.getElementById('hud-budget')!;
const hudGoodwill = document.getElementById('hud-goodwill')!;
const hudCost = document.getElementById('hud-cost')!;
const btnGlossary = document.getElementById('btn-glossary') as HTMLButtonElement;
const btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

const eventStrip = document.getElementById('event-strip')!;
const valleyLeftBadge = document.getElementById('valley-left-badge')!;
const valleyRightBadge = document.getElementById('valley-right-badge')!;
const chartWarmingPill = document.getElementById('chart-warming-pill')!;
const chartCostPill = document.getElementById('chart-cost-pill')!;
const chartMixPill = document.getElementById('chart-mix-pill')!;
const leverDock = document.getElementById('lever-dock')!;

const milestoneBanner = document.getElementById('milestone-banner')!;
const milestoneTitle = document.getElementById('milestone-title')!;
const milestoneSub = document.getElementById('milestone-sub')!;

const tutorialBanner = document.getElementById('tutorial-banner')!;
const tutMascot = document.getElementById('tut-mascot') as HTMLImageElement;
const tutStepKicker = document.getElementById('tut-step-kicker')!;
const tutTitle = document.getElementById('tut-title')!;
const tutBody = document.getElementById('tut-body')!;
const btnTutSkip = document.getElementById('btn-tut-skip') as HTMLButtonElement;
const btnTutNext = document.getElementById('btn-tut-next') as HTMLButtonElement;

const explainModal = document.getElementById('explain-modal')!;
const expMascot = document.getElementById('exp-mascot') as HTMLImageElement;
const expCategory = document.getElementById('exp-category')!;
const expTitle = document.getElementById('exp-title')!;
const expPlain = document.getElementById('exp-plain')!;
const expHow = document.getElementById('exp-how')!;
const expReal = document.getElementById('exp-real')!;
const expTip = document.getElementById('exp-tip')!;
const btnExpOk = document.getElementById('btn-exp-ok') as HTMLButtonElement;

const glossaryModal = document.getElementById('glossary-modal')!;
const glossaryList = document.getElementById('glossary-list')!;
const btnGlossaryClose = document.getElementById('btn-glossary-close') as HTMLButtonElement;

const gameoverModal = document.getElementById('gameover-modal')!;
const goMascot = document.getElementById('go-mascot') as HTMLImageElement;
const goKicker = document.getElementById('go-kicker')!;
const goTitle = document.getElementById('go-title')!;
const goSummary = document.getElementById('go-summary')!;
const goWarming = document.getElementById('go-warming')!;
const goCostdrop = document.getElementById('go-costdrop')!;
const goCleanshare = document.getElementById('go-cleanshare')!;
const goScore = document.getElementById('go-score')!;
const goBest = document.getElementById('go-best')!;
const btnPlayAgain = document.getElementById('btn-play-again') as HTMLButtonElement;

// App State
const renderer = new WorldRenderer();
let state: SimState = createInitialState();
let tutorialIndex = -1; // -1 means inactive
let explainQueue: string[] = [];
let wasRunningBeforeModal = false;
let celebration: CelebrationState | null = null;
let quarterAccumSec = 0;
let lastTimestamp = 0;

function updateMuteIcon(): void {
  btnMute.textContent = audio.isMuted() ? '🔇' : '🔊';
}

function resizeWorldCanvas(): void {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.max(1, window.innerWidth);
  const h = Math.max(1, window.innerHeight);
  worldCanvas.width = Math.round(w * dpr);
  worldCanvas.height = Math.round(h * dpr);
  worldCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (state.screen === 'playing') {
    renderCharts(chartWarming, chartCost, chartMix, state);
  }
}

function buildLeverDock(): void {
  leverDock.innerHTML = '';
  LEVER_ORDER.forEach((id, idx) => {
    const cfg = LEVERS[id];
    const card = document.createElement('div');
    card.className = 'lever-card';
    card.id = `lever-${id}`;
    card.innerHTML = `
      <div class="lever-top">
        <div>
          <div class="lever-name">${cfg.icon} ${cfg.name}</div>
          <div class="lever-sub">${cfg.subtitle}</div>
        </div>
        <span class="lever-lvl" id="lvl-${id}">Lv 0/${cfg.maxLevel}</span>
      </div>
      <div class="lever-bar-track">
        <div class="lever-bar-fill" id="bar-${id}" style="width:0%"></div>
      </div>
      <button class="lever-btn" id="btn-invest-${id}" type="button" data-lever="${id}">
        <span>[${idx + 1}] Invest</span>
        <span id="cost-${id}">$${cfg.baseCost}B</span>
      </button>
    `;
    leverDock.appendChild(card);

    const btn = card.querySelector('button') as HTMLButtonElement;
    btn.addEventListener('click', () => {
      void ensureAudioStarted();
      handleInvest(id);
    });
  });
}

function buildGlossaryContent(): void {
  glossaryList.innerHTML = '';
  Object.values(EXPLANATION_TOPICS).forEach((topic) => {
    const div = document.createElement('div');
    div.className = 'glossary-item';
    div.innerHTML = `
      <h4>${topic.title} <span style="font-size:11px;color:#0284c7;">(${topic.category})</span></h4>
      <p><strong>Plain meaning:</strong> ${topic.plainSummary}</p>
      <p style="margin-top:4px;"><strong>Real world:</strong> ${topic.realWorldFact}</p>
    `;
    glossaryList.appendChild(div);
  });
}

function syncHUD(): void {
  hudDate.textContent = `${state.year} Q${state.quarter}`;
  hudWarming.textContent = `+${state.projectedWarming.toFixed(2)}°C`;
  hudBudget.textContent = `$${Math.floor(state.budget)}B`;
  hudGoodwill.textContent = `${Math.round(state.goodwill)}%`;
  hudCost.textContent = `$${Math.round(state.cleanCostPerMWh)}/MWh`;

  pillWarming.classList.toggle('warming-good', state.projectedWarming <= 2.1);
  pillWarming.classList.toggle('warming-high', state.projectedWarming > 2.1);

  btnPlayPause.textContent = state.paused ? '▶ Play' : '⏸ Pause';
  btnPlayPause.classList.toggle('active', !state.paused);
  btnSpeed.textContent = `${state.speed}×`;

  valleyLeftBadge.textContent = `Clean Grid: ${state.cleanSharePct}% · ${state.emissionsGt.toFixed(1)} Gt CO₂/yr`;
  valleyRightBadge.textContent = state.projectedWarming <= 1.85
    ? '🎉 Target Reached! (≤ +1.8°C)'
    : `Goal: ≤ +1.80°C · Score ${state.score}`;

  chartWarmingPill.textContent =
    state.projectedWarming <= 1.85
      ? 'Target Bent!'
      : `+${state.projectedWarming.toFixed(2)}°C`;
  chartCostPill.textContent = state.parityReached
    ? `-${state.costDropPct}% · Parity!`
    : `-${state.costDropPct}% drop`;
  chartMixPill.textContent = `Cap: ${state.transmissionCapGW} GW · Dem: ${state.demandGW} GW`;

  // Update levers
  LEVER_ORDER.forEach((id) => {
    const cfg = LEVERS[id];
    const lvl = state.levers[id];
    const cost = getLeverCost(state, id);
    const lvlEl = document.getElementById(`lvl-${id}`);
    const barEl = document.getElementById(`bar-${id}`) as HTMLElement | null;
    const costEl = document.getElementById(`cost-${id}`);
    const btnEl = document.getElementById(`btn-invest-${id}`) as HTMLButtonElement | null;

    if (lvlEl) lvlEl.textContent = `Lv ${lvl}/${cfg.maxLevel}`;
    if (barEl) barEl.style.width = `${(lvl / cfg.maxLevel) * 100}%`;
    if (costEl) {
      costEl.textContent = lvl >= cfg.maxLevel ? 'MAX' : `$${cost}B`;
    }
    if (btnEl) {
      btnEl.disabled = !canInvest(state, id);
    }
  });

  // Update active event strip
  eventStrip.innerHTML = '';
  state.activeEvents.forEach((ev) => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = `event-chip ${ev.severity}`;
    chip.textContent = `⚠ ${ev.title}: ${ev.badge} (Info)`;
    chip.addEventListener('click', () => {
      audio.playSfx('click');
      openExplanationTopic(ev.id);
    });
    eventStrip.appendChild(chip);
  });

  renderCharts(chartWarming, chartCost, chartMix, state);
}

function handleInvest(id: LeverId): boolean {
  if (state.screen !== 'playing') return false;
  const res = applyInvestment(state, id);
  if (!res.ok) return false;

  audio.playSfx('invest');

  // If player is on Tutorial Step 4 ("Make Your First Investment!"), complete tutorial!
  if (tutorialIndex === TUTORIAL_STEPS.length - 1) {
    closeTutorial(true);
  } else if (res.topicToExplain) {
    queueExplanation(res.topicToExplain);
  }

  syncHUD();
  return true;
}

function triggerQuarterStep(): void {
  const res = advanceQuarter(state);
  audio.playSfx('tick', { volume: 0.35 });

  if (res.newWarnings.length > 0) {
    audio.playSfx('warning');
  }

  if (res.newMilestones.length > 0) {
    const m = res.newMilestones[0];
    celebration = { milestone: m, timer: 4.5, duration: 4.5 };
    milestoneTitle.textContent = `🎉 ${m.title}`;
    milestoneSub.textContent = `${m.mascotName}: ${m.subtitle} (+$${m.bonusBudget}B)`;
    milestoneBanner.classList.remove('hidden');
    renderer.spawnCelebrationBurst(window.innerWidth, window.innerHeight);
    audio.playSfx('milestone');
  }

  for (const topicId of res.newTopics) {
    queueExplanation(topicId);
  }

  if (res.gameEnded) {
    showGameOver();
    void persistRecords();
  }

  syncHUD();
}

function queueExplanation(topicId: string): void {
  if (!EXPLANATION_TOPICS[topicId]) return;
  if (tutorialIndex >= 0) return; // Don't stack over active tutorial
  if (!explainQueue.includes(topicId)) {
    explainQueue.push(topicId);
  }
  if (explainModal.classList.contains('hidden')) {
    showNextExplanation();
  }
}

function openExplanationTopic(topicId: string): void {
  if (!EXPLANATION_TOPICS[topicId]) return;
  explainQueue.unshift(topicId);
  showNextExplanation();
}

function showNextExplanation(): void {
  const nextId = explainQueue.shift();
  if (!nextId) {
    explainModal.classList.add('hidden');
    if (wasRunningBeforeModal && state.screen === 'playing') {
      state.paused = false;
    }
    syncHUD();
    return;
  }

  const topic = EXPLANATION_TOPICS[nextId];
  if (!topic) return;

  if (explainModal.classList.contains('hidden')) {
    wasRunningBeforeModal = !state.paused;
    state.paused = true;
  }

  expMascot.src = MASCOT_IMG[topic.mascot];
  expCategory.textContent = topic.category;
  expTitle.textContent = topic.title;
  expPlain.textContent = topic.plainSummary;
  expHow.innerHTML = `<strong>How it works:</strong> ${topic.howItWorks}`;
  expReal.innerHTML = `<strong>Real-world connection:</strong> ${topic.realWorldFact}`;
  expTip.textContent = `💡 Strategist Tip: ${topic.actionTip}`;
  explainModal.classList.remove('hidden');
  syncHUD();
}

function showTutorialStep(index: number): void {
  tutorialIndex = index;
  clearHighlights();
  if (index < 0 || index >= TUTORIAL_STEPS.length) {
    closeTutorial(true);
    return;
  }

  const step = TUTORIAL_STEPS[index];
  tutMascot.src = MASCOT_IMG[step.mascot];
  tutStepKicker.textContent = `Tutorial · Step ${index + 1}/${TUTORIAL_STEPS.length}`;
  tutTitle.textContent = step.title;
  tutBody.textContent = `${step.body} 💡 ${step.tip}`;

  btnTutNext.textContent =
    step.requireAction === 'invest' ? 'Start Playing →' : 'Next →';

  if (step.highlightSelector) {
    const el = document.querySelector(step.highlightSelector);
    if (el) el.classList.add('highlighted');
  }

  tutorialBanner.classList.remove('hidden');
  state.paused = true;
  syncHUD();
}

function clearHighlights(): void {
  document.querySelectorAll('.highlighted').forEach((el) => {
    el.classList.remove('highlighted');
  });
}

function closeTutorial(autoPlay: boolean): void {
  tutorialIndex = -1;
  clearHighlights();
  tutorialBanner.classList.add('hidden');
  if (autoPlay && state.screen === 'playing') {
    state.paused = false;
  }
  syncHUD();
}

function showGameOver(): void {
  explainModal.classList.add('hidden');
  tutorialBanner.classList.add('hidden');
  glossaryModal.classList.add('hidden');

  if (state.outcome === 'victory') {
    goMascot.src = MASCOT_IMG.fox;
    goKicker.textContent = '2050 CLIMATE REPORT CARD · GRADE A+';
    goTitle.textContent = 'You Bent the Warming Curve!';
    goSummary.textContent =
      'Outstanding strategy! By investing early in clean-tech learning curves, smart grids, heat pumps, and green industry, you proved that pragmatic systemic action beats fatalism.';
    audio.playSfx('victory');
    renderer.spawnCelebrationBurst(window.innerWidth, window.innerHeight);
  } else if (state.outcome === 'partial') {
    goMascot.src = MASCOT_IMG.owl;
    goKicker.textContent = '2050 CLIMATE REPORT CARD · GRADE B';
    goTitle.textContent = 'Strong Progress—Almost at +1.8°C!';
    goSummary.textContent =
      'You cut warming significantly from +3.5°C! Try pushing R&D Subsidies even earlier to hit Grid Parity faster and pair it with Green Industry to reach +1.8°C.';
    audio.playSfx('milestone');
  } else {
    goMascot.src = MASCOT_IMG.beaver;
    goKicker.textContent = '2050 CLIMATE REPORT CARD · TRY AGAIN';
    goTitle.textContent =
      state.goodwill <= 0 ? 'Grid Stability & Goodwill Lost' : 'Stalled by Delay';
    goSummary.textContent =
      'Waiting too long or letting brownouts erode Public Goodwill stalls the energy transition. Restart and trigger Wright’s Law early!';
    audio.playSfx('warning');
  }

  goWarming.textContent = `+${state.projectedWarming.toFixed(2)}°C`;
  goCostdrop.textContent = `-${state.costDropPct}%`;
  goCleanshare.textContent = `${state.cleanSharePct}%`;
  goScore.textContent = `${state.score}`;
  goBest.innerHTML = `<strong>Personal Best:</strong> Lowest Warming <strong>+${state.bestWarming.toFixed(2)}°C</strong> · High Score <strong>${state.bestScore}</strong>`;
  gameoverModal.classList.remove('hidden');
}

async function persistRecords(): Promise<void> {
  await saveState<SavedRecords>('records', {
    bestWarming: state.bestWarming,
    bestScore: state.bestScore,
  });
}

function startNewRun(withTutorial: boolean): void {
  const bestW = state.bestWarming;
  const bestS = state.bestScore;
  state = createInitialState(bestW, bestS);
  state.screen = 'playing';
  state.paused = withTutorial;
  explainQueue = [];
  celebration = null;
  quarterAccumSec = 0;

  titleOverlay.classList.add('hidden');
  gameoverModal.classList.add('hidden');
  explainModal.classList.add('hidden');
  milestoneBanner.classList.add('hidden');
  hudShell.classList.remove('hidden');

  syncHUD();

  if (withTutorial) {
    showTutorialStep(0);
  } else {
    closeTutorial(true);
  }
}

// Wire UI Controls
btnStartGame.addEventListener('click', () => {
  void ensureAudioStarted();
  audio.playSfx('click');
  startNewRun(true);
});

btnStartQuick.addEventListener('click', () => {
  void ensureAudioStarted();
  audio.playSfx('click');
  startNewRun(false);
});

btnPlayPause.addEventListener('click', () => {
  void ensureAudioStarted();
  audio.playSfx('click');
  if (state.screen === 'playing') {
    state.paused = !state.paused;
    syncHUD();
  }
});

btnStep.addEventListener('click', () => {
  void ensureAudioStarted();
  if (state.screen === 'playing') {
    state.paused = true;
    triggerQuarterStep();
  }
});

btnSpeed.addEventListener('click', () => {
  void ensureAudioStarted();
  audio.playSfx('click');
  state.speed = state.speed === 1 ? 2 : 1;
  syncHUD();
});

btnGlossary.addEventListener('click', () => {
  void ensureAudioStarted();
  audio.playSfx('click');
  wasRunningBeforeModal = !state.paused;
  state.paused = true;
  glossaryModal.classList.remove('hidden');
  syncHUD();
});

btnGlossaryClose.addEventListener('click', () => {
  audio.playSfx('click');
  glossaryModal.classList.add('hidden');
  if (wasRunningBeforeModal && state.screen === 'playing') {
    state.paused = false;
  }
  syncHUD();
});

btnMute.addEventListener('click', () => {
  void ensureAudioStarted();
  audio.toggleMute();
  updateMuteIcon();
});

btnTutSkip.addEventListener('click', () => {
  audio.playSfx('click');
  closeTutorial(true);
});

btnTutNext.addEventListener('click', () => {
  audio.playSfx('click');
  showTutorialStep(tutorialIndex + 1);
});

btnExpOk.addEventListener('click', () => {
  audio.playSfx('click');
  showNextExplanation();
});

btnPlayAgain.addEventListener('click', () => {
  void ensureAudioStarted();
  audio.playSfx('click');
  startNewRun(false);
});

// Keyboard Shortcuts
window.addEventListener('keydown', (e) => {
  if (state.screen !== 'playing') {
    if (state.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      void ensureAudioStarted();
      startNewRun(true);
    }
    return;
  }

  if (e.key === ' ') {
    e.preventDefault();
    state.paused = !state.paused;
    syncHUD();
  } else if (e.key.toLowerCase() === 's') {
    state.paused = true;
    triggerQuarterStep();
  } else if (e.key.toLowerCase() === 'm') {
    audio.toggleMute();
    updateMuteIcon();
  } else if (e.key.toLowerCase() === 'g') {
    glossaryModal.classList.toggle('hidden');
  } else if (e.key >= '1' && e.key <= '4') {
    const idx = Number(e.key) - 1;
    const id = LEVER_ORDER[idx];
    if (id) handleInvest(id);
  }
});

function stepSimulation(dtSec: number): void {
  const clampedDt = Math.min(dtSec, 0.1);
  renderer.update(clampedDt);

  if (celebration) {
    celebration.timer -= clampedDt;
    if (celebration.timer <= 0) {
      celebration = null;
      milestoneBanner.classList.add('hidden');
    }
  }

  if (state.screen === 'playing' && !state.paused) {
    const secPerQuarter = state.speed === 2 ? 0.95 : 1.85;
    quarterAccumSec += clampedDt;
    while (quarterAccumSec >= secPerQuarter && state.screen === 'playing' && !state.paused) {
      quarterAccumSec -= secPerQuarter;
      triggerQuarterStep();
    }
  }
}

function frameLoop(ts: number): void {
  if (lastTimestamp === 0) lastTimestamp = ts;
  const dt = Math.max(0, (ts - lastTimestamp) / 1000);
  lastTimestamp = ts;

  stepSimulation(dt);
  renderer.renderWorld(
    worldCtx,
    window.innerWidth,
    window.innerHeight,
    state,
    celebration,
  );
  requestAnimationFrame(frameLoop);
}

// Expose deterministic window.game handle for automated playtesting
window.game = {
  get state() {
    return {
      screen: state.screen,
      score: state.score,
      lives: state.lives,
      year: state.year,
      quarter: state.quarter,
      turn: state.turn,
      warming: state.projectedWarming,
      budget: state.budget,
      goodwill: state.goodwill,
      cleanCost: state.cleanCostPerMWh,
      cleanShare: state.cleanSharePct,
      parityReached: state.parityReached,
      activeEvents: state.activeEvents.map((e) => e.id),
      player: {
        levers: { ...state.levers },
        score: state.score,
        goodwill: state.goodwill,
      },
    };
  },
  sim(seconds: number) {
    const step = 1 / 30;
    let rem = Math.max(0, seconds);
    while (rem > 0) {
      const dt = Math.min(step, rem);
      stepSimulation(dt);
      rem -= dt;
    }
    renderer.renderWorld(
      worldCtx,
      window.innerWidth,
      window.innerHeight,
      state,
      celebration,
    );
    if (state.screen === 'playing') {
      syncHUD();
    }
  },
  pause() {
    state.paused = true;
    syncHUD();
  },
  resume() {
    state.paused = false;
    syncHUD();
  },
  step() {
    if (state.screen === 'playing') {
      triggerQuarterStep();
    }
  },
  invest(id: LeverId) {
    return handleInvest(id);
  },
  start() {
    startNewRun(false);
  },
  reset() {
    startNewRun(false);
  },
};

// Bootstrap
async function init(): Promise<void> {
  buildLeverDock();
  buildGlossaryContent();
  updateMuteIcon();

  const saved = await loadState<SavedRecords>('records', DEFAULT_RECORDS);
  if (saved && Number.isFinite(saved.bestWarming)) {
    state.bestWarming = saved.bestWarming;
  }
  if (saved && Number.isFinite(saved.bestScore)) {
    state.bestScore = saved.bestScore;
  }

  registerAutoSave(
    () => ({
      records: {
        bestWarming: state.bestWarming,
        bestScore: state.bestScore,
      },
    }),
    { intervalMs: 15000 },
  );

  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  resizeWorldCanvas();
  window.addEventListener('resize', resizeWorldCanvas);
  requestAnimationFrame(frameLoop);
}

void init();
