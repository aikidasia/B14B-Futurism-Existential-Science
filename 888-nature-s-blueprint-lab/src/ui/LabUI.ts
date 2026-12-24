import { BIO_SPECIMENS, CONCEPTS, MISSIONS } from '../data/missions';
import type { BioId, LabPhase, MissionConfig, SaveData, TunnelResult } from '../types';

export interface LabUICallbacks {
  onEnterLab: () => void;
  onSelectBio: (bioId: BioId) => void;
  onParamsChange: (p1: number, p2: number) => void;
  onRunPatentTest: () => void;
  onNextMission: () => void;
  onReplayMission: (missionIndex: number) => void;
  onToggleMute: () => void;
  onDismissConcept: (conceptId: string) => void;
  onUiClick: () => void;
}

export class LabUI {
  private cb: LabUICallbacks;
  private activeConceptId: string | null = null;

  // Cached DOM references
  private titleScreen = document.getElementById('title-screen') as HTMLElement;
  private startBtn = document.getElementById('start-btn') as HTMLButtonElement;
  private hudTop = document.getElementById('hud-top') as HTMLElement;
  private hudMissionTag = document.getElementById('hud-mission-tag') as HTMLElement;
  private hudMissionName = document.getElementById('hud-mission-name') as HTMLElement;
  private hudPatentsCount = document.getElementById('hud-patents-count') as HTMLElement;
  private muteIcon = document.getElementById('mute-icon') as HTMLElement;

  private tutorialBar = document.getElementById('tutorial-bar') as HTMLElement;
  private tutStepPill = document.getElementById('tut-step-pill') as HTMLElement;
  private tutStepText = document.getElementById('tut-step-text') as HTMLElement;

  private matchPanel = document.getElementById('match-panel') as HTMLElement;
  private bioCardsContainer = document.getElementById('bio-cards-container') as HTMLElement;
  private matchBottleneckTitle = document.getElementById('match-bottleneck-title') as HTMLElement;
  private matchTechImg = document.getElementById('match-tech-img') as HTMLImageElement;
  private matchBottleneckDesc = document.getElementById('match-bottleneck-desc') as HTMLElement;
  private matchBottleneckGoal = document.getElementById('match-bottleneck-goal') as HTMLElement;
  private matchFeedback = document.getElementById('match-feedback') as HTMLElement;

  private tunnelGauges = document.getElementById('tunnel-top-gauges') as HTMLElement;
  private gauge1Card = document.getElementById('gauge-1-card') as HTMLElement;
  private gauge1Label = document.getElementById('gauge-1-label') as HTMLElement;
  private gauge1Val = document.getElementById('gauge-1-val') as HTMLElement;
  private gauge1Fill = document.getElementById('gauge-1-fill') as HTMLElement;
  private gauge1Target = document.getElementById('gauge-1-target') as HTMLElement;
  private gauge2Card = document.getElementById('gauge-2-card') as HTMLElement;
  private gauge2Label = document.getElementById('gauge-2-label') as HTMLElement;
  private gauge2Val = document.getElementById('gauge-2-val') as HTMLElement;
  private gauge2Fill = document.getElementById('gauge-2-fill') as HTMLElement;
  private gauge2Target = document.getElementById('gauge-2-target') as HTMLElement;

  private tunnelControls = document.getElementById('tunnel-controls') as HTMLElement;
  private slider1Label = document.getElementById('slider-1-label') as HTMLElement;
  private slider1Val = document.getElementById('slider-1-val') as HTMLElement;
  private slider1 = document.getElementById('slider-1') as HTMLInputElement;
  private slider2Label = document.getElementById('slider-2-label') as HTMLElement;
  private slider2Val = document.getElementById('slider-2-val') as HTMLElement;
  private slider2 = document.getElementById('slider-2') as HTMLInputElement;
  private btnPatentTest = document.getElementById('btn-patent-test') as HTMLButtonElement;
  private tunnelTip = document.getElementById('tunnel-tip') as HTMLElement;

  private conceptModal = document.getElementById('concept-modal') as HTMLElement;
  private conceptEyebrow = document.getElementById('concept-eyebrow') as HTMLElement;
  private conceptTitle = document.getElementById('concept-title') as HTMLElement;
  private conceptBody = document.getElementById('concept-body') as HTMLElement;
  private conceptExample = document.getElementById('concept-example') as HTMLElement;

  private patentModal = document.getElementById('patent-modal') as HTMLElement;
  private patentModalImg = document.getElementById('patent-modal-img') as HTMLImageElement;
  private patentModalTitle = document.getElementById('patent-modal-title') as HTMLElement;
  private patentModalSummary = document.getElementById('patent-modal-summary') as HTMLElement;
  private patentModalFact = document.getElementById('patent-modal-fact') as HTMLElement;
  private btnPatentNext = document.getElementById('btn-patent-next') as HTMLButtonElement;

  private cabinetModal = document.getElementById('cabinet-modal') as HTMLElement;
  private cabinetGrid = document.getElementById('cabinet-grid') as HTMLElement;

  private glossaryModal = document.getElementById('glossary-modal') as HTMLElement;
  private glossaryList = document.getElementById('glossary-list') as HTMLElement;

  private currentMission: MissionConfig = MISSIONS[0];

  constructor(callbacks: LabUICallbacks) {
    this.cb = callbacks;
    this.bindEvents();
  }

  private setModalOpen(open: boolean): void {
    document.getElementById('ui-root')?.classList.toggle('modal-open', open);
  }

  private bindEvents(): void {
    this.startBtn.addEventListener('click', () => this.cb.onEnterLab());

    document.getElementById('btn-mute')?.addEventListener('click', () => {
      this.cb.onToggleMute();
    });

    document.getElementById('btn-patents')?.addEventListener('click', () => {
      this.cb.onUiClick();
      this.cabinetModal.classList.remove('hidden');
      this.setModalOpen(true);
    });

    document.getElementById('btn-cabinet-close')?.addEventListener('click', () => {
      this.cb.onUiClick();
      this.cabinetModal.classList.add('hidden');
      this.setModalOpen(false);
    });

    document.getElementById('btn-glossary')?.addEventListener('click', () => {
      this.cb.onUiClick();
      this.glossaryModal.classList.remove('hidden');
      this.setModalOpen(true);
    });

    document.getElementById('btn-glossary-close')?.addEventListener('click', () => {
      this.cb.onUiClick();
      this.glossaryModal.classList.add('hidden');
      this.setModalOpen(false);
    });

    document.getElementById('btn-concept-ok')?.addEventListener('click', () => {
      const id = this.activeConceptId;
      this.activeConceptId = null;
      this.conceptModal.classList.add('hidden');
      this.setModalOpen(false);
      if (id) this.cb.onDismissConcept(id);
    });

    this.slider1.addEventListener('input', () => {
      this.cb.onParamsChange(parseFloat(this.slider1.value), parseFloat(this.slider2.value));
    });

    this.slider2.addEventListener('input', () => {
      this.cb.onParamsChange(parseFloat(this.slider1.value), parseFloat(this.slider2.value));
    });

    this.btnPatentTest.addEventListener('click', () => {
      this.cb.onRunPatentTest();
    });

    document.getElementById('btn-patent-replay')?.addEventListener('click', () => {
      this.cb.onUiClick();
      this.patentModal.classList.add('hidden');
      this.setModalOpen(false);
    });

    this.btnPatentNext.addEventListener('click', () => {
      this.patentModal.classList.add('hidden');
      this.setModalOpen(false);
      this.cb.onNextMission();
    });
  }

  setReady(ready: boolean): void {
    this.startBtn.disabled = !ready;
  }

  updateMuteIcon(muted: boolean): void {
    this.muteIcon.innerHTML = muted ? '&#x1F507;' : '&#x1F50A;';
  }

  setPhase(phase: LabPhase, mission: MissionConfig, save: SaveData): void {
    this.currentMission = mission;
    const isTitle = phase === 'title';
    const isMatch = phase === 'match';
    const isTunnel = phase === 'tunnel' || phase === 'victory';

    this.titleScreen.classList.toggle('hidden', !isTitle);
    this.hudTop.classList.toggle('hidden', isTitle);
    this.matchPanel.classList.toggle('hidden', !isMatch);
    this.tunnelGauges.classList.toggle('hidden', !isTunnel);
    this.tunnelControls.classList.toggle('hidden', !isTunnel);
    document.getElementById('stage-spacer')?.classList.toggle('hidden', !isTunnel);

    this.hudMissionTag.textContent = `M${mission.index + 1}/4`;
    this.hudMissionName.textContent = mission.title;
    this.hudPatentsCount.textContent = `${save.earnedBadges.length}/4`;

    // Interactive onboarding tutorial bar during Mission 1 until tutorialDone
    const showTutorial = !isTitle && !save.tutorialDone && mission.index === 0;
    this.tutorialBar.classList.toggle('hidden', !showTutorial);
    if (showTutorial) {
      if (isMatch) {
        this.tutStepPill.textContent = 'STEP 1/3';
        this.tutStepText.textContent =
          'Read the engineering bottleneck, then tap the matching nature blueprint!';
      } else {
        this.tutStepPill.textContent = 'STEP 2/3';
        this.tutStepText.textContent =
          'Slide the controls until both gauges turn green, then click Run Patent Test!';
      }
    }

    if (isMatch) {
      this.renderMatchPanel(mission);
    } else if (isTunnel) {
      this.configureSliders(mission);
    }

    this.renderPatentCabinet(save);
    this.renderGlossary(save);
  }

  private renderMatchPanel(mission: MissionConfig): void {
    this.matchBottleneckTitle.textContent = mission.bottleneckTitle;
    this.matchTechImg.src = mission.techSpritePath;
    this.matchBottleneckDesc.textContent = mission.bottleneckDesc;
    this.matchBottleneckGoal.textContent = mission.bottleneckGoal;
    this.matchFeedback.className = 'match-feedback';
    this.matchFeedback.textContent =
      'Tap a nature blueprint on the left to match this clean-tech challenge!';

    this.bioCardsContainer.innerHTML = '';
    for (const bio of BIO_SPECIMENS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'bio-card';
      btn.dataset.bioId = bio.id;
      btn.innerHTML = `
        <img src="${bio.spritePath}" alt="${bio.name}" />
        <span class="bio-card-name">${bio.name}</span>
        <span class="bio-card-trait">${bio.shortTrait}</span>
      `;
      btn.addEventListener('click', () => this.cb.onSelectBio(bio.id));
      this.bioCardsContainer.appendChild(btn);
    }
  }

  showMatchResult(bioId: BioId, correct: boolean, message: string): void {
    const cards = this.bioCardsContainer.querySelectorAll<HTMLButtonElement>('.bio-card');
    cards.forEach((c) => {
      c.classList.remove('wrong', 'correct');
      if (c.dataset.bioId === bioId) {
        c.classList.add(correct ? 'correct' : 'wrong');
      }
    });
    this.matchFeedback.className = `match-feedback ${correct ? 'success' : 'hint'}`;
    this.matchFeedback.textContent = message;
  }

  private configureSliders(mission: MissionConfig): void {
    const p1 = mission.param1;
    const p2 = mission.param2;

    this.slider1Label.textContent = p1.label;
    this.slider1.min = String(p1.min);
    this.slider1.max = String(p1.max);
    this.slider1.step = String(p1.step);
    this.slider1.value = String(p1.initial);

    this.slider2Label.textContent = p2.label;
    this.slider2.min = String(p2.min);
    this.slider2.max = String(p2.max);
    this.slider2.step = String(p2.step);
    this.slider2.value = String(p2.initial);
  }

  syncTunnelTelemetry(p1: number, p2: number, res: TunnelResult, save: SaveData): void {
    const m = this.currentMission;
    this.slider1.value = String(p1);
    this.slider2.value = String(p2);
    this.slider1Val.textContent = `${p1}${m.param1.unit}`;
    this.slider2Val.textContent = `${p2}${m.param2.unit}`;

    this.updateGauge(
      this.gauge1Card,
      this.gauge1Label,
      this.gauge1Val,
      this.gauge1Fill,
      this.gauge1Target,
      res.metric1,
    );
    this.updateGauge(
      this.gauge2Card,
      this.gauge2Label,
      this.gauge2Val,
      this.gauge2Fill,
      this.gauge2Target,
      res.metric2,
    );

    this.btnPatentTest.classList.toggle('ready-pulse', res.allInTarget);
    this.tunnelTip.textContent = res.diagnosticTip;

    if (!save.tutorialDone && m.index === 0) {
      if (res.allInTarget) {
        this.tutStepPill.textContent = 'STEP 3/3';
        this.tutStepText.textContent =
          'Both gauges are in the green target zone! Click Run Patent Test to claim your Patent Badge!';
      } else {
        this.tutStepPill.textContent = 'STEP 2/3';
        this.tutStepText.textContent =
          'Adjust the sliders below and watch the live wind streamlines & gauges turn green!';
      }
    }
  }

  private updateGauge(
    card: HTMLElement,
    labelEl: HTMLElement,
    valEl: HTMLElement,
    fillEl: HTMLElement,
    targetEl: HTMLElement,
    metric: TunnelResult['metric1'],
  ): void {
    labelEl.textContent = metric.label;
    valEl.textContent = `${metric.value}${metric.unit}`;
    targetEl.textContent = metric.targetText;
    card.classList.toggle('in-target', metric.inTarget);

    const pct = Math.max(6, Math.min(100, Math.round(metric.quality * 100)));
    fillEl.style.width = `${pct}%`;
    fillEl.className = 'gauge-fill';
    if (!metric.inTarget) {
      fillEl.classList.add(metric.quality < 0.45 ? 'bad' : 'warn');
    }
  }

  showConceptCard(conceptId: string): void {
    const entry = CONCEPTS[conceptId];
    if (!entry) return;
    this.activeConceptId = conceptId;
    this.conceptEyebrow.textContent = entry.eyebrow;
    this.conceptTitle.textContent = entry.title;
    this.conceptBody.textContent = entry.definition;
    this.conceptExample.textContent = entry.realWorldExample;
    this.conceptModal.classList.remove('hidden');
    this.setModalOpen(true);
  }

  showPatentAwarded(mission: MissionConfig, allComplete: boolean): void {
    this.patentModalImg.src = mission.badgeImgPath;
    this.patentModalTitle.textContent = mission.badgeTitle;
    this.patentModalSummary.textContent = mission.badgeSummary;
    this.patentModalFact.textContent = mission.realWorldFact;
    this.btnPatentNext.textContent = allComplete
      ? 'View All 4 Patents'
      : `Mission ${mission.index + 2} →`;
    this.patentModal.classList.remove('hidden');
    this.setModalOpen(true);
  }

  openPatentCabinet(): void {
    this.cabinetModal.classList.remove('hidden');
    this.setModalOpen(true);
  }

  closeModals(): void {
    this.conceptModal.classList.add('hidden');
    this.cabinetModal.classList.add('hidden');
    this.glossaryModal.classList.add('hidden');
    this.patentModal.classList.add('hidden');
    this.activeConceptId = null;
    this.setModalOpen(false);
  }

  renderPatentCabinet(save: SaveData): void {
    this.cabinetGrid.innerHTML = '';
    for (const m of MISSIONS) {
      const earned = save.earnedBadges.includes(m.id);
      const unlocked = save.unlockedMissions.includes(m.index) || earned;
      const item = document.createElement('div');
      item.className = `cabinet-item ${earned ? 'earned' : unlocked ? '' : 'locked'}`;
      item.innerHTML = `
        <img src="${m.badgeImgPath}" alt="${m.badgeTitle}" />
        <div class="cabinet-name">${m.badgeTitle}</div>
        <div class="cabinet-sub">${earned ? 'Patent Earned ✓' : unlocked ? m.title : 'Locked'}</div>
      `;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cabinet-play-btn';
      btn.disabled = !unlocked;
      btn.textContent = earned ? 'Replay Lab' : unlocked ? 'Play Mission' : 'Locked';
      btn.addEventListener('click', () => {
        this.cabinetModal.classList.add('hidden');
        this.setModalOpen(false);
        this.cb.onReplayMission(m.index);
      });
      item.appendChild(btn);
      this.cabinetGrid.appendChild(item);
    }
  }

  renderGlossary(save: SaveData): void {
    this.glossaryList.innerHTML = '';
    const allIds = Object.keys(CONCEPTS);
    for (const id of allIds) {
      const entry = CONCEPTS[id];
      const unlocked = save.seenConcepts.includes(id) || id === 'biomimicry';
      const el = document.createElement('div');
      el.className = 'glossary-item';
      el.innerHTML = `
        <div class="glossary-term">${entry.title}${unlocked ? '' : ' (Upcoming)'}</div>
        <div class="glossary-def">${entry.definition}</div>
      `;
      this.glossaryList.appendChild(el);
    }
  }
}
