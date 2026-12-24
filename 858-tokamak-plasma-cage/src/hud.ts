import { BASE_GLOSSARY, CONCEPTS, TUTORIAL_STEPS } from './education';
import { ControlsState, SavedProgress, TokamakState } from './types';

export interface HudCallbacks {
  onStart: (skipTutorial: boolean) => void;
  onRestart: () => void;
  onControlChange: (key: keyof ControlsState, value: number) => void;
  onBoronize: () => void;
  onQuench: () => void;
  onDivertor: () => void;
  onTutorialNext: () => void;
  onTutorialSkip: () => void;
  onConceptClose: () => void;
  onToggleMute: () => boolean;
  onNotesOpenChange: (open: boolean) => void;
}

function el<T extends HTMLElement>(id: string): T {
  const node = document.getElementById(id);
  if (!node) throw new Error(`Missing DOM element #${id}`);
  return node as T;
}

export class TokamakHud {
  private cb: HudCallbacks;

  private topHud = el<HTMLDivElement>('top-hud');
  private hudTemp = el<HTMLSpanElement>('hud-temp');
  private hudStab = el<HTMLSpanElement>('hud-stab');
  private hudQ = el<HTMLSpanElement>('hud-q');
  private hudWall = el<HTMLSpanElement>('hud-wall');
  private hudEnergy = el<HTMLSpanElement>('hud-energy');
  private hudScore = el<HTMLSpanElement>('hud-score');
  private btnNotes = el<HTMLButtonElement>('btn-notes');
  private btnMute = el<HTMLButtonElement>('btn-mute');

  private statusBanner = el<HTMLDivElement>('status-banner');
  private controlConsole = el<HTMLDivElement>('control-console');

  private tutorialCard = el<HTMLDivElement>('tutorial-card');
  private tutStepBadge = el<HTMLSpanElement>('tut-step-badge');
  private tutTitle = el<HTMLHeadingElement>('tut-title');
  private tutBody = el<HTMLParagraphElement>('tut-body');
  private tutHint = el<HTMLSpanElement>('tut-hint');
  private btnTutNext = el<HTMLButtonElement>('btn-tut-next');
  private btnTutSkip = el<HTMLButtonElement>('btn-tut-skip');

  private lawsonBar = el<HTMLDivElement>('lawson-bar');
  private lawsonFill = el<HTMLDivElement>('lawson-fill');
  private lawsonVal = el<HTMLSpanElement>('lawson-val');

  private slidersGrid = el<HTMLDivElement>('sliders-grid');
  private groupToroidal = el<HTMLDivElement>('group-toroidal');
  private groupPoloidal = el<HTMLDivElement>('group-poloidal');
  private groupHeater = el<HTMLDivElement>('group-heater');
  private groupDt = el<HTMLDivElement>('group-dt');

  private sliderToroidal = el<HTMLInputElement>('slider-toroidal');
  private sliderPoloidal = el<HTMLInputElement>('slider-poloidal');
  private sliderHeater = el<HTMLInputElement>('slider-heater');
  private sliderDt = el<HTMLInputElement>('slider-dt');

  private valToroidal = el<HTMLSpanElement>('val-toroidal');
  private valPoloidal = el<HTMLSpanElement>('val-poloidal');
  private valHeater = el<HTMLSpanElement>('val-heater');
  private valDt = el<HTMLSpanElement>('val-dt');

  private targetToroidal = el<HTMLDivElement>('target-toroidal');
  private targetPoloidal = el<HTMLDivElement>('target-poloidal');

  private btnBoron = el<HTMLButtonElement>('btn-boron');
  private subBoron = el<HTMLSpanElement>('sub-boron');
  private btnDivertor = el<HTMLButtonElement>('btn-divertor');
  private subDivertor = el<HTMLSpanElement>('sub-divertor');
  private btnQuench = el<HTMLButtonElement>('btn-quench');
  private subQuench = el<HTMLSpanElement>('sub-quench');

  private titleOverlay = el<HTMLDivElement>('title-overlay');
  private titleBestRecord = el<HTMLDivElement>('title-best-record');
  private btnStartGame = el<HTMLButtonElement>('btn-start-game');
  private btnStartFree = el<HTMLButtonElement>('btn-start-free');

  private conceptOverlay = el<HTMLDivElement>('concept-overlay');
  private conceptKicker = el<HTMLDivElement>('concept-kicker');
  private conceptTitle = el<HTMLHeadingElement>('concept-title');
  private conceptBody = el<HTMLParagraphElement>('concept-body');
  private conceptScience = el<HTMLDivElement>('concept-science');
  private btnConceptClose = el<HTMLButtonElement>('btn-concept-close');

  private notesOverlay = el<HTMLDivElement>('notes-overlay');
  private notesList = el<HTMLDivElement>('notes-list');
  private btnNotesClose = el<HTMLButtonElement>('btn-notes-close');

  private gameoverOverlay = el<HTMLDivElement>('gameover-overlay');
  private goReason = el<HTMLParagraphElement>('go-reason');
  private goScore = el<HTMLDivElement>('go-score');
  private goPeakQ = el<HTMLDivElement>('go-peak-q');
  private goIgnTime = el<HTMLDivElement>('go-ign-time');
  private goTools = el<HTMLDivElement>('go-tools');
  private btnRestart = el<HTMLButtonElement>('btn-restart');

  private lastHighlightId: string | null = null;
  private lastShownConcept: string | null = null;

  constructor(callbacks: HudCallbacks) {
    this.cb = callbacks;
    this.bindEvents();
  }

  private bindEvents(): void {
    this.btnStartGame.addEventListener('click', () => this.cb.onStart(false));
    this.btnStartFree.addEventListener('click', () => this.cb.onStart(true));
    this.btnRestart.addEventListener('click', () => this.cb.onRestart());

    this.sliderToroidal.addEventListener('input', () => {
      this.cb.onControlChange('toroidalField', Number(this.sliderToroidal.value));
    });
    this.sliderPoloidal.addEventListener('input', () => {
      this.cb.onControlChange('poloidalField', Number(this.sliderPoloidal.value));
    });
    this.sliderHeater.addEventListener('input', () => {
      this.cb.onControlChange('neutralBeam', Number(this.sliderHeater.value));
    });
    this.sliderDt.addEventListener('input', () => {
      this.cb.onControlChange('dtRatio', Number(this.sliderDt.value));
    });

    this.btnBoron.addEventListener('click', () => this.cb.onBoronize());
    this.btnQuench.addEventListener('click', () => this.cb.onQuench());
    this.btnDivertor.addEventListener('click', () => this.cb.onDivertor());

    this.btnTutNext.addEventListener('click', () => this.cb.onTutorialNext());
    this.btnTutSkip.addEventListener('click', () => this.cb.onTutorialSkip());

    this.btnConceptClose.addEventListener('click', () => this.cb.onConceptClose());

    this.btnMute.addEventListener('click', () => {
      const muted = this.cb.onToggleMute();
      this.setMuteLabel(muted);
    });

    this.btnNotes.addEventListener('click', () => {
      this.notesOverlay.classList.remove('hidden');
      this.cb.onNotesOpenChange(true);
    });
    this.btnNotesClose.addEventListener('click', () => {
      this.notesOverlay.classList.add('hidden');
      this.cb.onNotesOpenChange(false);
    });
  }

  public setMuteLabel(muted: boolean): void {
    this.btnMute.textContent = muted ? 'Sound: OFF' : 'Sound: ON';
  }

  public setBestRecord(saved: SavedProgress): void {
    if (saved.bestScore > 0 || saved.bestQ > 0.2) {
      this.titleBestRecord.textContent = `Lab Record: ${Math.round(saved.bestScore)} MWh Clean Power • Peak Q ${saved.bestQ.toFixed(2)}`;
    } else {
      this.titleBestRecord.textContent = '';
    }
  }

  public rebuildLabNotes(state: TokamakState): void {
    this.notesList.innerHTML = '';
    for (const item of BASE_GLOSSARY) {
      const div = document.createElement('div');
      div.className = 'note-entry';
      div.innerHTML = `<h4>${item.title}</h4><p>${item.body}</p>`;
      this.notesList.appendChild(div);
    }
    for (const id of state.seenConcepts) {
      const c = CONCEPTS[id];
      const div = document.createElement('div');
      div.className = 'note-entry';
      div.innerHTML = `<h4>${c.title}</h4><p>${c.body} ${c.science}</p>`;
      this.notesList.appendChild(div);
    }
  }

  public sync(state: TokamakState): void {
    const isTitle = state.screen === 'title';
    const isPlaying = state.screen === 'playing';
    const isGameOver = state.screen === 'gameover';

    this.titleOverlay.classList.toggle('hidden', !isTitle);
    this.topHud.classList.toggle('hidden', !isPlaying);
    this.statusBanner.classList.toggle('hidden', !isPlaying);
    this.controlConsole.classList.toggle('hidden', !isPlaying);
    this.gameoverOverlay.classList.toggle('hidden', !isGameOver);

    if (isGameOver) {
      this.goReason.textContent = state.gameOverReason;
      this.goScore.textContent = `${Math.round(state.score)} MWh`;
      this.goPeakQ.textContent = state.peakQ.toFixed(2);
      this.goIgnTime.textContent = `${state.ignitionSeconds.toFixed(1)} s`;
      const toolCount =
        (state.unlocked.divertor ? 1 : 0) +
        (state.unlocked.dtMixer ? 1 : 0) +
        (state.unlocked.lawsonReadout ? 1 : 0);
      this.goTools.textContent = `${toolCount} / 3`;
      this.conceptOverlay.classList.add('hidden');
      return;
    }

    if (!isPlaying) return;

    // Telemetry values
    this.hudTemp.textContent = `${Math.round(state.temperatureMC)} M°C`;
    this.hudTemp.className =
      'stat-value ' +
      (state.temperatureMC >= 120 && state.temperatureMC <= 180
        ? 'ignition'
        : state.temperatureMC > 185
          ? 'warn'
          : '');

    const stab = Math.round(state.stability);
    this.hudStab.textContent = `${stab}%`;
    this.hudStab.className =
      'stat-value ' + (stab >= 70 ? 'good' : stab >= 42 ? 'warn' : 'danger');

    this.hudQ.textContent = state.qFactor.toFixed(2);
    this.hudQ.className = 'stat-value ' + (state.qFactor >= 1.0 ? 'ignition' : '');

    const wall = Math.round(state.wallIntegrity);
    this.hudWall.textContent = `${wall}%`;
    this.hudWall.className =
      'stat-value ' + (wall >= 65 ? 'good' : wall >= 35 ? 'warn' : 'danger');

    this.hudEnergy.textContent = `${Math.round(state.energyReserves)} MJ`;
    this.hudScore.textContent = `${Math.round(state.score)} MWh`;

    // Status banner
    if (state.quenchTimer > 0) {
      this.statusBanner.textContent = `Magnetic Quench Active — Safe Plasma Dump (${state.quenchTimer.toFixed(1)}s)`;
      this.statusBanner.className = 'alert';
    } else if (state.boronizationTimer > 0) {
      this.statusBanner.textContent = `Boronization Active — Coating Tungsten Walls & Scrubbing Debris (${state.boronizationTimer.toFixed(1)}s)`;
      this.statusBanner.className = 'ignition';
    } else if (state.wallTouching) {
      this.statusBanner.textContent = `WARNING: Plasma Grazing ${state.touchSide === 'outer' ? 'Outer' : 'Inner'} Tungsten Wall! Center Coils or Quench!`;
      this.statusBanner.className = 'alert';
    } else if (state.instabilityWave > 0.45) {
      this.statusBanner.textContent = 'Instability Rising — Align Toroidal & Poloidal Coils to Green Targets!';
      this.statusBanner.className = 'alert';
    } else if (state.qFactor >= 1.0) {
      this.statusBanner.textContent = `IGNITION SUSTAINED (Q = ${state.qFactor.toFixed(2)}) — Clean Fusion Power Flowing!`;
      this.statusBanner.className = 'ignition';
    } else {
      this.statusBanner.textContent = 'Plasma Confined — Raise Heaters Toward 150M °C to Reach Q > 1';
      this.statusBanner.className = '';
    }

    // Sliders & target markers
    const torVal = Math.round(state.controls.toroidalField);
    const polVal = Math.round(state.controls.poloidalField);
    const heatVal = Math.round(state.controls.neutralBeam);
    const dtVal = Math.round(state.controls.dtRatio);

    if (document.activeElement !== this.sliderToroidal) {
      this.sliderToroidal.value = String(torVal);
    }
    if (document.activeElement !== this.sliderPoloidal) {
      this.sliderPoloidal.value = String(polVal);
    }
    if (document.activeElement !== this.sliderHeater) {
      this.sliderHeater.value = String(heatVal);
    }
    if (document.activeElement !== this.sliderDt) {
      this.sliderDt.value = String(dtVal);
    }

    this.valToroidal.textContent = `${torVal}%`;
    this.valPoloidal.textContent = `${polVal}%`;
    this.valHeater.textContent = `${heatVal}%`;
    this.valDt.textContent = `${100 - dtVal}D / ${dtVal}T`;

    const torPct = ((state.idealToroidal - 10) / 90) * 100;
    const polPct = ((state.idealPoloidal - 10) / 90) * 100;
    this.targetToroidal.style.left = `${Math.max(5, Math.min(95, torPct))}%`;
    this.targetPoloidal.style.left = `${Math.max(5, Math.min(95, polPct))}%`;

    // Unlocked tools visibility
    this.groupDt.classList.toggle('hidden', !state.unlocked.dtMixer);
    this.slidersGrid.classList.toggle('has-dt', state.unlocked.dtMixer);

    this.btnDivertor.classList.toggle('hidden', !state.unlocked.divertor);
    if (state.unlocked.divertor) {
      this.subDivertor.textContent = `Ash: ${Math.round(state.heliumAsh)}%`;
      this.btnDivertor.disabled = state.heliumAsh < 5;
    }

    this.lawsonBar.classList.toggle('hidden', !state.unlocked.lawsonReadout);
    if (state.unlocked.lawsonReadout) {
      const pct = Math.min(100, (state.lawsonProduct / 3.0) * 100);
      this.lawsonFill.style.width = `${pct}%`;
      this.lawsonVal.textContent = `${state.lawsonProduct.toFixed(2)} / 3.00`;
    }

    // Boronization & Quench buttons
    if (state.boronizationTimer > 0) {
      this.btnBoron.disabled = true;
      this.subBoron.textContent = `Coating ${state.boronizationTimer.toFixed(1)}s`;
    } else {
      this.btnBoron.disabled = state.energyReserves < 35;
      this.subBoron.textContent =
        state.energyReserves >= 35 ? '35 MJ • Repair' : `Need 35 MJ`;
    }

    this.btnQuench.disabled = state.quenchTimer > 0;
    this.subQuench.textContent =
      state.quenchTimer > 0 ? `Reset ${state.quenchTimer.toFixed(1)}s` : 'Safe Dump';

    // Interactive Tutorial Card
    this.tutorialCard.classList.toggle('hidden', !state.tutorialActive);
    if (state.tutorialActive) {
      const step = TUTORIAL_STEPS[Math.min(state.tutorialStep, TUTORIAL_STEPS.length - 1)];
      this.tutStepBadge.textContent = `Guide ${state.tutorialStep + 1} / ${TUTORIAL_STEPS.length}`;
      this.tutTitle.textContent = step.title;
      this.tutBody.textContent = step.body;
      this.tutHint.textContent = step.hint;
      this.btnTutNext.textContent =
        state.tutorialStep >= TUTORIAL_STEPS.length - 1 ? 'Finish Guide' : 'Next';

      this.setHighlight(step.highlightElementId ?? null);
    } else {
      this.setHighlight(null);
    }

    // Concept Explanation Modal
    if (state.pendingConcept) {
      if (this.lastShownConcept !== state.pendingConcept) {
        const entry = CONCEPTS[state.pendingConcept];
        this.conceptKicker.textContent = entry.kicker;
        this.conceptTitle.textContent = entry.title;
        this.conceptBody.textContent = entry.body;
        this.conceptScience.textContent = entry.science;
        this.lastShownConcept = state.pendingConcept;
        this.rebuildLabNotes(state);
      }
      this.conceptOverlay.classList.remove('hidden');
    } else {
      this.lastShownConcept = null;
      this.conceptOverlay.classList.add('hidden');
    }
  }

  private setHighlight(elementId: string | null): void {
    if (this.lastHighlightId === elementId) return;
    if (this.lastHighlightId) {
      document.getElementById(this.lastHighlightId)?.classList.remove('highlight');
    }
    this.lastHighlightId = elementId;
    if (elementId) {
      document.getElementById(elementId)?.classList.add('highlight');
    }
  }
}
