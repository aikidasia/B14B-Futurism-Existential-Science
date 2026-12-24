import { GLOSSARY } from './data';
import type { AudioController } from './audio';
import type { GameState } from './state';
import type { ConceptExplanation } from './types';

const TUTORIAL_COPY: Record<
  number,
  { badge: string; title: string; body: string; hint: string }
> = {
  1: {
    badge: 'GUIDE 1/4',
    title: 'Explore the Atmospheric Soot Model',
    body: 'Urban firestorms lift black-carbon soot into the stratosphere, where there is no rain to wash it out. Drag the "Stratospheric Soot" slider to at least 15 Tg to see how sunlight and global grain harvests react.',
    hint: 'Action: Drag the Stratospheric Soot slider to 15 Tg or higher.',
  },
  2: {
    badge: 'GUIDE 2/4',
    title: 'False-Alarm Radar Walkthrough',
    body: 'A bright infrared flash just appeared over the Northern Bloc! Early-warning radars can mistake cloud reflections for attacks ("false positives"). Never escalate blindly—verify first.',
    hint: 'Action: Click "Verify Radar Alert" in the Diplomacy panel.',
  },
  3: {
    badge: 'GUIDE 3/4',
    title: 'De-Escalate via Direct Hotline',
    body: 'Great catch! Independent satellites confirmed it was harmless sunlight on high clouds. Now use the Direct Channel to share your findings and calm tensions.',
    hint: 'Action: Click "Open Direct Channel" in the Diplomacy panel.',
  },
  4: {
    badge: 'GUIDE 4/4',
    title: 'Ratify Your First Deterrence Treaty',
    body: 'Calm communication built mutual trust. Now lock in permanent safeguards by signing the Direct Hotline & Launch-Notice Accord.',
    hint: 'Action: Click "Negotiate & Sign Treaty" to seal the agreement.',
  },
};

export class UIController {
  private state: GameState;
  private audio: AudioController;
  private mobileTab: 'map' | 'climate' | 'diplomacy' = 'map';

  // Cached DOM references
  private topBar = document.getElementById('top-bar')!;
  private bannerSlot = document.getElementById('banner-slot')!;
  private workspace = document.getElementById('hud-workspace')!;
  private mobileTabs = document.getElementById('mobile-tabs')!;
  private titleOverlay = document.getElementById('title-overlay')!;
  private conceptModal = document.getElementById('concept-modal')!;
  private glossaryModal = document.getElementById('glossary-modal')!;
  private gameoverOverlay = document.getElementById('gameover-overlay')!;

  private statusDot = document.getElementById('status-dot')!;
  private phaseLabel = document.getElementById('phase-label')!;
  private hudTension = document.getElementById('hud-tension')!;
  private hudHarvest = document.getElementById('hud-harvest')!;
  private hudScore = document.getElementById('hud-score')!;
  private hudTreaties = document.getElementById('hud-treaties')!;

  private tutorialBanner = document.getElementById('tutorial-banner')!;
  private tutorialStepBadge = document.getElementById('tutorial-step-badge')!;
  private tutorialTitle = document.getElementById('tutorial-title')!;
  private tutorialBody = document.getElementById('tutorial-body')!;
  private tutorialHint = document.getElementById('tutorial-hint')!;

  private telemetryAlert = document.getElementById('telemetry-alert')!;
  private telemetryProgress = document.getElementById('telemetry-progress')!;

  private sootSlider = document.getElementById('soot-slider') as HTMLInputElement;
  private sootValue = document.getElementById('soot-value')!;
  private valSunlight = document.getElementById('val-sunlight')!;
  private valCooling = document.getElementById('val-cooling')!;
  private barCrop = document.getElementById('bar-crop')!;
  private valCrop = document.getElementById('val-crop')!;
  private valSeverity = document.getElementById('val-severity')!;
  private valRiskSoot = document.getElementById('val-risk-soot')!;
  private projectionChart = document.getElementById('projection-chart')!;

  private turnBadge = document.getElementById('turn-badge')!;
  private valTensionLabel = document.getElementById('val-tension-label')!;
  private barTension = document.getElementById('bar-tension')!;
  private valTrust = document.getElementById('val-trust')!;
  private valWindow = document.getElementById('val-window')!;

  private eventTag = document.getElementById('event-tag')!;
  private eventTimer = document.getElementById('event-timer')!;
  private eventTitle = document.getElementById('event-title')!;
  private eventDesc = document.getElementById('event-desc')!;

  private btnVerifyRadar = document.getElementById('btn-verify-radar') as HTMLButtonElement;
  private btnDirectChannel = document.getElementById('btn-direct-channel') as HTMLButtonElement;
  private btnDeescalate = document.getElementById('btn-deescalate') as HTMLButtonElement;
  private btnNegotiateTreaty = document.getElementById('btn-negotiate-treaty') as HTMLButtonElement;
  private btnNextCycle = document.getElementById('btn-next-cycle') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private treatyName = document.getElementById('treaty-name')!;
  private treatyReq = document.getElementById('treaty-req')!;

  private conceptKicker = document.getElementById('concept-kicker')!;
  private conceptTitle = document.getElementById('concept-title')!;
  private conceptBody = document.getElementById('concept-body')!;
  private conceptTakeaway = document.getElementById('concept-takeaway')!;

  private gameoverKicker = document.getElementById('gameover-kicker')!;
  private gameoverTitle = document.getElementById('gameover-title')!;
  private gameoverSummary = document.getElementById('gameover-summary')!;
  private gameoverStats = document.getElementById('gameover-stats')!;

  constructor(state: GameState, audio: AudioController) {
    this.state = state;
    this.audio = audio;

    this.populateGlossary();
    this.bindEvents();
    this.render();
  }

  private populateGlossary(): void {
    const list = document.getElementById('glossary-list')!;
    list.innerHTML = GLOSSARY.map(
      (item) => `
      <div class="glossary-item">
        <h4>${item.term}</h4>
        <p>${item.definition}</p>
      </div>`
    ).join('');
  }

  private bindEvents(): void {
    const startBtn = document.getElementById('btn-start-game')!;
    startBtn.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.state.startNewGame();
    });

    document.getElementById('btn-restart')!.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.state.startNewGame();
    });

    document.getElementById('btn-skip-tutorial')!.addEventListener('click', () => {
      this.audio.playClick();
      this.state.skipTutorial();
    });

    this.sootSlider.addEventListener('input', () => {
      this.audio.unlockAndStartBgm();
      this.state.setModeledSoot(Number(this.sootSlider.value));
    });

    document.getElementById('btn-explain-soot')!.addEventListener('click', () => {
      this.audio.playClick();
      this.state.forceShowConcept('stratospheric_soot');
    });

    this.btnVerifyRadar.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.state.verifyRadarAlert();
    });

    this.btnDirectChannel.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.state.openDirectChannel();
    });

    this.btnDeescalate.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.state.deescalatePosture();
    });

    this.btnNegotiateTreaty.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.state.negotiateTreaty();
    });

    this.btnNextCycle.addEventListener('click', () => {
      this.audio.playClick();
      this.state.advanceCycle();
    });

    document.getElementById('btn-quick-calibrate')!.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.state.calibrateNextUnverifiedNode();
    });

    this.btnMute.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      const muted = this.audio.toggleMute();
      this.btnMute.textContent = muted ? 'Sound: Off' : 'Sound: On';
    });

    // Glossary modal controls
    document.getElementById('btn-glossary')!.addEventListener('click', () => {
      this.audio.playClick();
      this.glossaryModal.classList.remove('hidden');
      this.state.paused = true;
    });

    document.getElementById('btn-glossary-close')!.addEventListener('click', () => {
      this.audio.playClick();
      this.glossaryModal.classList.add('hidden');
      this.state.paused = false;
    });

    // Concept modal controls
    document.getElementById('btn-concept-close')!.addEventListener('click', () => {
      this.audio.playClick();
      this.state.dismissConcept();
    });

    document.getElementById('btn-concept-glossary')!.addEventListener('click', () => {
      this.audio.playClick();
      this.state.dismissConcept();
      this.glossaryModal.classList.remove('hidden');
      this.state.paused = true;
    });

    // Mobile tab switcher
    this.mobileTabs.querySelectorAll<HTMLButtonElement>('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.audio.playClick();
        const tab = btn.dataset.tab as 'map' | 'climate' | 'diplomacy';
        this.setMobileTab(tab);
      });
    });

    // State listeners
    this.state.on('changed', () => this.render());
    this.state.on('concept', (exp) => this.showConceptModal(exp));
    this.state.on('sfx', (name) => {
      if (name === 'click') this.audio.playClick();
      else if (name === 'radar') this.audio.playRadarPing();
      else if (name === 'telemetry') this.audio.playTelemetryBeep();
      else if (name === 'treaty') this.audio.playTreatyChime();
      else if (name === 'alert') this.audio.playAlertChime();
      else if (name === 'tick') this.audio.playSliderTick();
    });
  }

  private setMobileTab(tab: 'map' | 'climate' | 'diplomacy'): void {
    this.mobileTab = tab;
    this.workspace.dataset.mobileTab = tab;
    this.mobileTabs.querySelectorAll<HTMLButtonElement>('.tab-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.tab === tab);
    });
  }

  private showConceptModal(exp: ConceptExplanation): void {
    this.conceptKicker.textContent = exp.kicker;
    this.conceptTitle.textContent = exp.title;
    this.conceptBody.textContent = exp.body;
    this.conceptTakeaway.textContent = exp.takeaway;
    this.conceptModal.classList.remove('hidden');
  }

  public render(): void {
    const s = this.state;
    const isPlaying = s.screen === 'playing';
    const isTitle = s.screen === 'title';
    const isOver = s.screen === 'gameover';

    this.titleOverlay.classList.toggle('hidden', !isTitle);
    this.topBar.classList.toggle('hidden', isTitle);
    this.bannerSlot.classList.toggle('hidden', !isPlaying);
    this.workspace.classList.toggle('hidden', isTitle);
    this.mobileTabs.classList.toggle('hidden', !isPlaying);
    this.gameoverOverlay.classList.toggle('hidden', !isOver);

    if (!s.activeConcept) {
      this.conceptModal.classList.add('hidden');
    }

    // Mute label sync
    this.btnMute.textContent = this.audio.isMuted() ? 'Sound: Off' : 'Sound: On';

    // Top metrics
    const tensionRounded = Math.round(s.tension);
    this.hudTension.textContent = `${tensionRounded}%`;
    this.hudHarvest.textContent = `${s.atmosphere.cropYieldPct}%`;
    this.hudScore.textContent = String(s.score);
    this.hudTreaties.textContent = `${s.signedTreatyIds.length}/3`;
    this.phaseLabel.textContent =
      s.tutorialStep > 0 ? `GUIDED WALKTHROUGH ${s.tutorialStep}/4` : `CYCLE ${s.cycle}/${s.maxCycles}`;

    const dotColor =
      tensionRounded >= 70 ? '#ef4444' : tensionRounded >= 45 ? '#f59e0b' : '#2dd4bf';
    this.statusDot.style.background = dotColor;
    this.statusDot.style.boxShadow = `0 0 8px ${dotColor}`;

    // Guided Tutorial Banner
    if (isPlaying && s.tutorialStep > 0 && TUTORIAL_COPY[s.tutorialStep]) {
      const copy = TUTORIAL_COPY[s.tutorialStep];
      this.tutorialBanner.classList.remove('hidden');
      this.tutorialStepBadge.textContent = copy.badge;
      this.tutorialTitle.textContent = copy.title;
      this.tutorialBody.textContent = copy.body;
      this.tutorialHint.textContent = copy.hint;
    } else {
      this.tutorialBanner.classList.add('hidden');
    }

    // Telemetry Gap Banner
    if (isPlaying && s.telemetryGapActive) {
      const verified = s.telemetryNodes.filter((n) => n.verified).length;
      this.telemetryAlert.classList.remove('hidden');
      this.telemetryProgress.textContent = `${verified}/${s.telemetryNodes.length} VERIFIED`;
    } else {
      this.telemetryAlert.classList.add('hidden');
    }

    // Atmospheric Model Panel
    this.sootSlider.value = String(s.modeledSootTg);
    this.sootValue.textContent = `${s.modeledSootTg} Tg`;
    this.valSunlight.textContent = `-${s.atmosphere.sunlightReductionPct}%`;
    this.valCooling.textContent = `-${s.atmosphere.tempDropC.toFixed(1)}°C`;
    this.valCrop.textContent = `${s.atmosphere.cropYieldPct}%`;
    this.valSeverity.textContent = s.atmosphere.severityLabel;
    this.valSeverity.style.color = s.atmosphere.severityColor;
    this.barCrop.style.width = `${s.atmosphere.cropYieldPct}%`;
    this.barCrop.style.background = s.atmosphere.severityColor;
    this.valRiskSoot.textContent = `${s.scenarioRiskSootTg} Tg`;
    this.renderProjectionChart();

    // Diplomatic Panel
    this.turnBadge.textContent =
      s.tutorialStep > 0 ? 'TUTORIAL' : `CYCLE ${s.cycle}/${s.maxCycles}`;
    const tensionWord =
      tensionRounded >= 75
        ? 'CRITICAL'
        : tensionRounded >= 50
          ? 'HIGH'
          : tensionRounded >= 30
            ? 'ELEVATED'
            : 'CALM';
    this.valTensionLabel.textContent = `${tensionRounded}% — ${tensionWord}`;
    this.barTension.style.width = `${tensionRounded}%`;
    this.valTrust.textContent = `${Math.round(s.trust)}%`;
    this.valWindow.textContent = `${s.decisionWindowMin} min`;

    if (s.activeEvent) {
      this.eventTag.textContent = s.activeEvent.tag;
      this.eventTitle.textContent = s.activeEvent.title;
      this.eventDesc.textContent = s.activeEvent.description;
      this.eventTimer.textContent =
        s.eventTimerSec > 0 && !s.eventResolved
          ? `${Math.ceil(s.eventTimerSec)}s`
          : s.eventResolved
            ? 'RESOLVED'
            : 'DRILL';
    }

    // Action button states & tutorial highlights
    this.btnVerifyRadar.disabled = !isPlaying || s.eventResolved || s.tutorialStep === 1 || s.tutorialStep === 3 || s.tutorialStep === 4;
    this.btnVerifyRadar.classList.toggle('highlight-pulse', s.tutorialStep === 2);

    this.btnDirectChannel.disabled =
      !isPlaying ||
      (s.tutorialStep > 0 && s.tutorialStep !== 3) ||
      (s.tutorialStep === 0 && s.channelUsedThisCycle);
    this.btnDirectChannel.classList.toggle('highlight-pulse', s.tutorialStep === 3);

    this.btnDeescalate.disabled =
      !isPlaying || s.tutorialStep > 0 || s.deescalateUsedThisCycle;

    // Treaty Card
    const nextTreaty = s.getNextTreaty();
    if (nextTreaty) {
      this.treatyName.textContent = nextTreaty.name;
      this.treatyReq.textContent =
        s.tutorialStep === 4
          ? 'Ready to ratify! Click below to apply diplomatic seal.'
          : `Needs Tension ≤ ${nextTreaty.maxTension}%, Trust ≥ ${nextTreaty.minTrust}% & Clear Telemetry`;
      this.btnNegotiateTreaty.disabled = !s.canNegotiateTreaty();
      this.btnNegotiateTreaty.textContent = 'Negotiate & Sign Treaty';
      this.btnNegotiateTreaty.classList.toggle('highlight-pulse', s.tutorialStep === 4);
    } else {
      this.treatyName.textContent = 'All 3 Global Treaties Ratified';
      this.treatyReq.textContent = 'Maximum verification & deterrence safeguards active.';
      this.btnNegotiateTreaty.disabled = true;
      this.btnNegotiateTreaty.textContent = 'All Treaties Active';
      this.btnNegotiateTreaty.classList.remove('highlight-pulse');
    }

    this.btnNextCycle.disabled = !isPlaying || s.tutorialStep > 0;
    this.btnNextCycle.textContent =
      s.cycle >= s.maxCycles ? 'Complete Assessment →' : 'Advance Timeline →';

    // Game Over Summary
    if (isOver) {
      this.gameoverKicker.textContent = s.gameOverWon
        ? 'SIMULATION COMPLETE — DETERRENCE HELD'
        : 'SIMULATION ENDED — ESCALATION THRESHOLD';
      this.gameoverTitle.textContent = s.gameOverHeadline;
      this.gameoverSummary.textContent = s.gameOverSummary;
      this.gameoverStats.innerHTML = `
        <div class="summary-stat-box"><span>STABILITY SCORE</span><strong>${s.score}</strong></div>
        <div class="summary-stat-box"><span>TREATIES RATIFIED</span><strong>${s.signedTreatyIds.length} / 3</strong></div>
        <div class="summary-stat-box"><span>FINAL TENSION</span><strong>${tensionRounded}%</strong></div>
        <div class="summary-stat-box"><span>HARVEST FORECAST</span><strong>${s.atmosphere.cropYieldPct}%</strong></div>
      `;
    }
  }

  private renderProjectionChart(): void {
    const timeline = this.state.atmosphere.timeline;
    const W = 280;
    const H = 105;
    const padL = 24;
    const padR = 8;
    const padT = 10;
    const padB = 20;
    const innerW = W - padL - padR;
    const innerH = H - padT - padB;

    const xFor = (idx: number) => padL + (idx / (timeline.length - 1)) * innerW;
    const yPct = (pct: number) => padT + innerH - (pct / 100) * innerH;

    // Build soot area & crop yield polyline
    const sootPts = timeline.map((pt, i) => {
      const sootPct = Math.min(100, (pt.sootTg / 150) * 100);
      return `${xFor(i).toFixed(1)},${yPct(sootPct).toFixed(1)}`;
    });
    const sootArea = `${padL},${padT + innerH} ${sootPts.join(' ')} ${xFor(timeline.length - 1).toFixed(1)},${padT + innerH}`;

    const cropPts = timeline
      .map((pt, i) => `${xFor(i).toFixed(1)},${yPct(pt.cropYieldPct).toFixed(1)}`)
      .join(' ');

    this.projectionChart.innerHTML = `
      <line x1="${padL}" y1="${padT}" x2="${W - padR}" y2="${padT}" stroke="rgba(148,184,210,0.16)" stroke-dasharray="3,3" />
      <line x1="${padL}" y1="${padT + innerH * 0.5}" x2="${W - padR}" y2="${padT + innerH * 0.5}" stroke="rgba(148,184,210,0.16)" stroke-dasharray="3,3" />
      <line x1="${padL}" y1="${padT + innerH}" x2="${W - padR}" y2="${padT + innerH}" stroke="rgba(148,184,210,0.35)" />
      <polygon points="${sootArea}" fill="rgba(148,163,184,0.32)" />
      <polyline points="${sootPts.join(' ')}" fill="none" stroke="#94a3b8" stroke-width="1.8" />
      <polyline points="${cropPts}" fill="none" stroke="${this.state.atmosphere.severityColor}" stroke-width="2.4" />
      <text x="2" y="${padT + 4}" fill="#9bb3c8" font-size="8.5" font-family="Space Mono, monospace">100%</text>
      <text x="8" y="${padT + innerH * 0.5 + 3}" fill="#9bb3c8" font-size="8.5" font-family="Space Mono, monospace">50%</text>
      <text x="${padL}" y="${H - 4}" fill="#9bb3c8" font-size="8.5" font-family="Space Mono, monospace">Yr 1</text>
      <text x="${xFor(4) - 10}" y="${H - 4}" fill="#9bb3c8" font-size="8.5" font-family="Space Mono, monospace">Yr 5</text>
      <text x="${W - 30}" y="${H - 4}" fill="#9bb3c8" font-size="8.5" font-family="Space Mono, monospace">Yr 10</text>
    `;
  }
}
