import { LabAudio } from '../audio';
import { CONCEPT_CARDS, CONCEPT_ORDER } from '../data/education';
import { MISSIONS } from '../data/missions';
import { NeuralDecoderSim, PRIVACY_SYMBOLS } from '../simulation';
import type { ConceptId } from '../types';

export class HudController {
  private readonly sim: NeuralDecoderSim;
  private readonly audio: LabAudio;

  // Containers
  private readonly hudLayer = document.getElementById('hud-layer')!;
  private readonly overlayTitle = document.getElementById('overlay-title')!;
  private readonly overlayConcept = document.getElementById('overlay-concept')!;
  private readonly overlaySummary = document.getElementById('overlay-summary')!;
  private readonly overlayGlossary = document.getElementById('overlay-glossary')!;
  private readonly alertBanner = document.getElementById('alert-banner')!;

  // Top telemetry
  private readonly missionTag = document.getElementById('hud-mission-tag')!;
  private readonly missionTitle = document.getElementById('hud-mission-title')!;
  private readonly objectiveEl = document.getElementById('hud-objective')!;
  private readonly clarityFill = document.getElementById('meter-clarity-fill')!;
  private readonly clarityVal = document.getElementById('meter-clarity-val')!;
  private readonly privacyBox = document.getElementById('meter-privacy-box')!;
  private readonly privacyFill = document.getElementById('meter-privacy-fill')!;
  private readonly privacyVal = document.getElementById('meter-privacy-val')!;
  private readonly scoreEl = document.getElementById('hud-score')!;
  private readonly btnMute = document.getElementById('btn-mute')!;
  private readonly btnGlossary = document.getElementById('btn-glossary')!;
  private readonly btnRecalibrate = document.getElementById('btn-recalibrate')!;

  // Filter sliders
  private readonly sliderLow = document.getElementById('slider-low') as HTMLInputElement;
  private readonly sliderHigh = document.getElementById('slider-high') as HTMLInputElement;
  private readonly valLow = document.getElementById('val-low')!;
  private readonly valHigh = document.getElementById('val-high')!;
  private readonly targetLowMarker = document.getElementById('target-low-marker')!;
  private readonly targetHighMarker = document.getElementById('target-high-marker')!;

  // Privacy UI
  private readonly privacyActiveUi = document.getElementById('privacy-active-ui')!;
  private readonly privacyStandbyUi = document.getElementById('privacy-standby-ui')!;
  private readonly privacyTokensLayer = document.getElementById('privacy-tokens')!;

  // Concept modal
  private readonly conceptTag = document.getElementById('concept-tag')!;
  private readonly conceptTitle = document.getElementById('concept-title')!;
  private readonly conceptBody = document.getElementById('concept-body')!;
  private readonly conceptRealworld = document.getElementById('concept-realworld')!;
  private readonly btnConceptContinue = document.getElementById('btn-concept-continue')!;

  // Summary modal
  private readonly summaryEyebrow = document.getElementById('summary-eyebrow')!;
  private readonly summaryTitle = document.getElementById('summary-title')!;
  private readonly summaryDesc = document.getElementById('summary-desc')!;
  private readonly statClarity = document.getElementById('stat-clarity')!;
  private readonly statPrivacy = document.getElementById('stat-privacy')!;
  private readonly statScore = document.getElementById('stat-score')!;
  private readonly btnSummaryNext = document.getElementById('btn-summary-next')!;

  // Glossary
  private readonly glossaryList = document.getElementById('glossary-list')!;
  private readonly btnGlossaryClose = document.getElementById('btn-glossary-close')!;
  private readonly btnStartGame = document.getElementById('btn-start-game')!;

  private glossaryOpen = false;

  constructor(sim: NeuralDecoderSim, audio: LabAudio) {
    this.sim = sim;
    this.audio = audio;
    this.populateGlossary();
    this.bindEvents();
    this.syncStaticUi();
  }

  private populateGlossary(): void {
    this.glossaryList.innerHTML = '';
    for (const id of CONCEPT_ORDER) {
      const card = CONCEPT_CARDS[id];
      const item = document.createElement('div');
      item.className = 'glossary-item';
      item.innerHTML = `<h4>${card.title}</h4><p>${card.glossarySummary}</p>`;
      this.glossaryList.appendChild(item);
    }
  }

  private bindEvents(): void {
    this.btnStartGame.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playSpikeChime();
      this.sim.startMission(0);
      this.syncStaticUi();
    });

    this.sliderLow.addEventListener('input', () => {
      this.audio.unlockAndStartBgm();
      const val = Number(this.sliderLow.value);
      this.sim.setLowCut(val);
      this.audio.playSliderTick(val);
    });

    this.sliderHigh.addEventListener('input', () => {
      this.audio.unlockAndStartBgm();
      const val = Number(this.sliderHigh.value);
      this.sim.setHighCut(val);
      this.audio.playSliderTick(val);
    });

    this.btnRecalibrate.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.sim.recalibrateAll();
    });

    document.querySelectorAll<HTMLButtonElement>('.key-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.audio.unlockAndStartBgm();
        const idx = Number(btn.dataset.keyIdx ?? '0');
        this.sim.tryPrivacyKey(idx);
      });
    });

    this.btnConceptContinue.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playSpikeChime();
      this.sim.dismissConcept();
      this.syncStaticUi();
    });

    this.btnSummaryNext.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playSpikeChime();
      if (this.sim.missionIndex + 1 < MISSIONS.length) {
        this.sim.startMission(this.sim.missionIndex + 1);
      } else {
        this.sim.score = 0;
        this.sim.startMission(0);
      }
      this.syncStaticUi();
    });

    this.btnMute.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      const muted = this.audio.toggleMute();
      this.btnMute.textContent = muted ? 'SFX Off' : 'SFX On';
    });

    this.btnGlossary.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.glossaryOpen = true;
      this.sim.manualPause = true;
      this.overlayGlossary.classList.remove('hud-hidden');
    });

    this.btnGlossaryClose.addEventListener('click', () => {
      this.glossaryOpen = false;
      this.sim.manualPause = false;
      this.overlayGlossary.classList.add('hud-hidden');
    });

    // Sim event hooks
    this.sim.events.on('concept', (id: ConceptId) => {
      this.showConcept(id);
    });

    this.sim.events.on('amberAlert', () => {
      this.audio.playAmberAlert();
    });

    this.sim.events.on('recalibrateDone', () => {
      this.audio.playRecalibrate();
    });

    this.sim.events.on('encryptLock', () => {
      this.audio.playEncryptLock();
    });

    this.sim.events.on('encryptMiss', () => {
      this.audio.playEncryptMiss();
    });

    this.sim.events.on('targetComplete', () => {
      this.audio.playTargetSuccess();
    });

    this.sim.events.on('letterLocked', () => {
      this.audio.playLetterLock();
    });

    this.sim.events.on('missionComplete', () => {
      this.audio.playMissionFanfare();
      this.showSummary();
    });

    this.sim.events.on('stateChanged', () => {
      this.syncStaticUi();
    });
  }

  private showConcept(id: ConceptId): void {
    const card = CONCEPT_CARDS[id];
    this.conceptTag.textContent = card.tag;
    this.conceptTitle.textContent = card.title;
    this.conceptBody.textContent = card.body;
    this.conceptRealworld.innerHTML = card.realWorld;
    this.overlayConcept.classList.remove('hud-hidden');
  }

  private showSummary(): void {
    const m = this.sim.mission;
    const isFinal = this.sim.missionIndex >= MISSIONS.length - 1;
    this.summaryEyebrow.textContent = isFinal ? 'CLINICAL TRIAL COMPLETE' : 'MISSION COMPLETE';
    this.summaryTitle.innerHTML = isFinal
      ? 'Neuro-Engineer <span>Certified!</span>'
      : `${m.title} <span>Complete!</span>`;
    this.summaryDesc.textContent = m.completionText;
    this.statClarity.textContent = `${this.sim.avgClarity}%`;
    this.statPrivacy.textContent = `${Math.round(this.sim.privacy)}%`;
    this.statScore.textContent = `${this.sim.score}`;
    this.btnSummaryNext.textContent = isFinal ? 'Replay Clinical Trial' : 'Next Mission';
    this.overlaySummary.classList.remove('hud-hidden');
  }

  public syncStaticUi(): void {
    const screen = this.sim.screen;
    const m = this.sim.mission;

    this.overlayTitle.classList.toggle('hud-hidden', screen !== 'title');
    this.hudLayer.classList.toggle('hud-hidden', screen === 'title');
    this.overlaySummary.classList.toggle('hud-hidden', screen !== 'mission_complete');

    if (!this.sim.activeConcept) {
      this.overlayConcept.classList.add('hud-hidden');
    }

    this.missionTag.textContent = m.tag;
    this.missionTitle.textContent = m.title;

    if (m.stageType === 'combined') {
      this.objectiveEl.textContent =
        this.sim.activeSubStage === 'prosthetic'
          ? 'Phase 1: Guide Robotic Hand to Cup & Button'
          : 'Phase 2: Thought-Type "I CAN MOVE" with Privacy Locked';
    } else {
      this.objectiveEl.textContent = m.objectiveText;
    }

    this.privacyBox.classList.toggle('hud-hidden', !m.enablePrivacy);
    this.privacyActiveUi.classList.toggle('hud-hidden', !m.enablePrivacy);
    this.privacyStandbyUi.classList.toggle('hud-hidden', m.enablePrivacy);

    this.btnMute.textContent = this.audio.isMuted() ? 'SFX Off' : 'SFX On';
  }

  public updateFrame(): void {
    if (this.sim.screen === 'title') return;

    // Sliders & target markers
    if (document.activeElement !== this.sliderLow) {
      this.sliderLow.value = String(this.sim.lowCutHz);
    }
    if (document.activeElement !== this.sliderHigh) {
      this.sliderHigh.value = String(this.sim.highCutHz);
    }
    this.valLow.textContent = `${this.sim.lowCutHz} Hz`;
    this.valHigh.textContent = `${this.sim.highCutHz} Hz`;

    const lowPct = (this.sim.targetLowHz / 500) * 100;
    const highPct = ((this.sim.targetHighHz - 300) / 700) * 100;
    this.targetLowMarker.style.left = `${lowPct}%`;
    this.targetHighMarker.style.left = `${highPct}%`;

    // Clarity meter
    const c = this.sim.clarity;
    this.clarityVal.textContent = `${c}%`;
    this.clarityFill.style.width = `${c}%`;
    this.clarityFill.style.backgroundColor =
      c >= 72 ? '#06d6a0' : c >= 45 ? '#ffd166' : '#ef476f';

    // Privacy meter
    const p = Math.round(this.sim.privacy);
    this.privacyVal.textContent = `${p}%`;
    this.privacyFill.style.width = `${p}%`;
    this.privacyFill.style.backgroundColor =
      p >= 65 ? '#06d6a0' : p >= 35 ? '#ffb703' : '#ef476f';

    // Score
    this.scoreEl.textContent = String(this.sim.score);

    // Recalibration alert banner
    const hasUnstable = this.sim.nodes.some((n) => n.unstable);
    const showAlert = this.sim.recalibrating || (hasUnstable && this.sim.interference > 45);
    this.alertBanner.classList.toggle('hud-hidden', !showAlert);
    const alertText = document.getElementById('alert-text');
    if (alertText && showAlert) {
      alertText.textContent = this.sim.recalibrating
        ? 'RECALIBRATION PAUSE! Tap amber electrode node(s) or press Recalibrate.'
        : 'ELECTRODE DRIFT DETECTED! Tap the glowing amber node to stabilize.';
    }

    // Privacy stream tokens
    if (this.sim.mission.enablePrivacy) {
      let html = '';
      for (const token of this.sim.privacyTokens) {
        const leftPct = (token.x * 100).toFixed(1);
        const inZone = token.x >= 0.04 && token.x <= 0.30;
        html += `<div class="privacy-token${inZone ? ' in-zone' : ''}" style="left:${leftPct}%">${PRIVACY_SYMBOLS[token.symbolIndex]}</div>`;
      }
      this.privacyTokensLayer.innerHTML = html;
    }

    if (this.glossaryOpen) {
      this.overlayGlossary.classList.remove('hud-hidden');
    }
  }
}
