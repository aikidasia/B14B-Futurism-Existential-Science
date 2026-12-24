import type { GameAudio } from './audio';
import { CONCEPT_CARDS, SHIFTS } from './levels';
import type { DesalSimulation } from './sim';
import type { ConceptCard } from './types';

export class UIController {
  private sim: DesalSimulation;
  private audio: GameAudio;
  private conceptQueue: ConceptCard[] = [];
  private activeConcept: ConceptCard | null = null;
  private ready = false;

  // Cached DOM references
  private titleOverlay: HTMLElement;
  private uiRoot: HTMLElement;
  private btnStart: HTMLButtonElement;

  private hudShiftLabel: HTMLElement;
  private hudShiftName: HTMLElement;
  private hudWaterVal: HTMLElement;
  private hudWaterBar: HTMLElement;
  private hudSeagrassVal: HTMLElement;
  private hudSeagrassBar: HTMLElement;
  private hudMineralsPill: HTMLElement;
  private hudMineralsVal: HTMLElement;
  private hudMineralsBar: HTMLElement;
  private hudSkyIcon: HTMLElement;
  private hudSkyLabel: HTMLElement;
  private hudSunVal: HTMLElement;

  private tutorialBanner: HTMLElement;
  private tutorialText: HTMLElement;

  private btnConnect: HTMLButtonElement;
  private btnRemove: HTMLButtonElement;
  private btnSpeed: HTMLButtonElement;
  private btnReset: HTMLButtonElement;
  private btnGuide: HTMLButtonElement;
  private btnMute: HTMLButtonElement;

  private panelExchanger: HTMLElement;
  private sliderRecovery: HTMLInputElement;
  private hudRecoveryVal: HTMLElement;

  private panelAcidWash: HTMLElement;
  private hudFoulingVal: HTMLElement;
  private hudFoulingBar: HTMLElement;
  private btnAcidWash: HTMLButtonElement;

  private mentorBackdrop: HTMLElement;
  private mentorTitle: HTMLElement;
  private mentorBody: HTMLElement;
  private mentorFact: HTMLElement;
  private btnMentorOk: HTMLButtonElement;

  private guideBackdrop: HTMLElement;
  private glossaryList: HTMLElement;
  private btnGuideClose: HTMLButtonElement;

  private summaryBackdrop: HTMLElement;
  private summaryTag: HTMLElement;
  private summaryTitle: HTMLElement;
  private summaryBody: HTMLElement;
  private summaryWater: HTMLElement;
  private summarySeagrass: HTMLElement;
  private summaryMinerals: HTMLElement;
  private btnSummaryReplay: HTMLButtonElement;
  private btnSummaryNext: HTMLButtonElement;

  constructor(sim: DesalSimulation, audio: GameAudio) {
    this.sim = sim;
    this.audio = audio;

    this.titleOverlay = document.getElementById('title-overlay')!;
    this.uiRoot = document.getElementById('ui-root')!;
    this.btnStart = document.getElementById('btn-start-game') as HTMLButtonElement;

    this.hudShiftLabel = document.getElementById('hud-shift-label')!;
    this.hudShiftName = document.getElementById('hud-shift-name')!;
    this.hudWaterVal = document.getElementById('hud-water-val')!;
    this.hudWaterBar = document.getElementById('hud-water-bar')!;
    this.hudSeagrassVal = document.getElementById('hud-seagrass-val')!;
    this.hudSeagrassBar = document.getElementById('hud-seagrass-bar')!;
    this.hudMineralsPill = document.getElementById('hud-minerals-pill')!;
    this.hudMineralsVal = document.getElementById('hud-minerals-val')!;
    this.hudMineralsBar = document.getElementById('hud-minerals-bar')!;
    this.hudSkyIcon = document.getElementById('hud-sky-icon')!;
    this.hudSkyLabel = document.getElementById('hud-sky-label')!;
    this.hudSunVal = document.getElementById('hud-sun-val')!;

    this.tutorialBanner = document.getElementById('tutorial-banner')!;
    this.tutorialText = document.getElementById('tutorial-text')!;

    this.btnConnect = document.getElementById('btn-tool-connect') as HTMLButtonElement;
    this.btnRemove = document.getElementById('btn-tool-remove') as HTMLButtonElement;
    this.btnSpeed = document.getElementById('btn-speed') as HTMLButtonElement;
    this.btnReset = document.getElementById('btn-reset-shift') as HTMLButtonElement;
    this.btnGuide = document.getElementById('btn-guide') as HTMLButtonElement;
    this.btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

    this.panelExchanger = document.getElementById('panel-exchanger')!;
    this.sliderRecovery = document.getElementById('slider-recovery') as HTMLInputElement;
    this.hudRecoveryVal = document.getElementById('hud-recovery-val')!;

    this.panelAcidWash = document.getElementById('panel-acid-wash')!;
    this.hudFoulingVal = document.getElementById('hud-fouling-val')!;
    this.hudFoulingBar = document.getElementById('hud-fouling-bar')!;
    this.btnAcidWash = document.getElementById('btn-acid-wash') as HTMLButtonElement;

    this.mentorBackdrop = document.getElementById('mentor-modal-backdrop')!;
    this.mentorTitle = document.getElementById('mentor-title')!;
    this.mentorBody = document.getElementById('mentor-body')!;
    this.mentorFact = document.getElementById('mentor-fact')!;
    this.btnMentorOk = document.getElementById('btn-mentor-ok') as HTMLButtonElement;

    this.guideBackdrop = document.getElementById('guide-modal-backdrop')!;
    this.glossaryList = document.getElementById('glossary-list')!;
    this.btnGuideClose = document.getElementById('btn-guide-close') as HTMLButtonElement;

    this.summaryBackdrop = document.getElementById('summary-modal-backdrop')!;
    this.summaryTag = document.getElementById('summary-tag')!;
    this.summaryTitle = document.getElementById('summary-title')!;
    this.summaryBody = document.getElementById('summary-body')!;
    this.summaryWater = document.getElementById('summary-water')!;
    this.summarySeagrass = document.getElementById('summary-seagrass')!;
    this.summaryMinerals = document.getElementById('summary-minerals')!;
    this.btnSummaryReplay = document.getElementById('btn-summary-replay') as HTMLButtonElement;
    this.btnSummaryNext = document.getElementById('btn-summary-next') as HTMLButtonElement;

    this.bindEvents();
    this.bindSimEvents();
    this.updateMuteButton();
  }

  public setSceneReady(): void {
    this.ready = true;
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => {
      if (!this.ready) return;
      this.startGame();
    });

    this.btnConnect.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('click');
      this.sim.toolMode = 'connect';
      this.syncToolButtons();
    });

    this.btnRemove.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('click');
      this.sim.toolMode = 'remove';
      this.syncToolButtons();
    });

    this.btnSpeed.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('click');
      this.sim.speedMultiplier = this.sim.speedMultiplier === 1 ? 2 : 1;
      this.btnSpeed.textContent = `${this.sim.speedMultiplier}× Speed`;
      this.btnSpeed.classList.toggle('active', this.sim.speedMultiplier === 2);
    });

    this.btnReset.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('click');
      this.summaryBackdrop.classList.add('hidden');
      this.sim.loadShift(this.sim.shiftIndex, false);
    });

    this.sliderRecovery.addEventListener('input', () => {
      this.audio.unlockAndStartBgm();
      const val = Number(this.sliderRecovery.value);
      this.sim.setPressureRecovery(val);
      this.updateRecoveryLabel();
    });

    this.btnAcidWash.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.sim.triggerAcidWash();
    });

    this.btnMentorOk.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('click');
      this.dismissActiveConcept();
    });

    this.btnGuide.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('click');
      this.openFieldGuide();
    });

    this.btnGuideClose.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.closeFieldGuide();
    });

    this.btnMute.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.toggleMute();
      this.updateMuteButton();
    });

    this.btnSummaryReplay.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.summaryBackdrop.classList.add('hidden');
      this.sim.loadShift(this.sim.shiftIndex, false);
    });

    this.btnSummaryNext.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.summaryBackdrop.classList.add('hidden');
      const nextIdx = (this.sim.shiftIndex + 1) % SHIFTS.length;
      this.sim.loadShift(nextIdx, true);
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        if (!this.titleOverlay.classList.contains('hidden')) {
          e.preventDefault();
          this.startGame();
        } else if (!this.mentorBackdrop.classList.contains('hidden')) {
          e.preventDefault();
          this.dismissActiveConcept();
        }
      } else if (e.key === 'Escape') {
        if (!this.guideBackdrop.classList.contains('hidden')) {
          this.closeFieldGuide();
        }
      } else if (e.key === '1' && this.sim.screen === 'playing') {
        this.sim.toolMode = 'connect';
        this.syncToolButtons();
      } else if (e.key === '2' && this.sim.screen === 'playing') {
        this.sim.toolMode = 'remove';
        this.syncToolButtons();
      } else if ((e.key === 'w' || e.key === 'W') && this.sim.screen === 'playing') {
        this.sim.triggerAcidWash();
      }
    });
  }

  private bindSimEvents(): void {
    this.sim.on('concept', (card) => {
      this.conceptQueue.push(card);
      if (!this.activeConcept) {
        this.showNextConcept();
      }
    });

    this.sim.on('connected', (conn) => {
      this.audio.playSfx(conn.flowType === 'power' ? 'power' : 'pipe');
    });

    this.sim.on('disconnected', () => {
      this.audio.playSfx('disconnect');
    });

    this.sim.on('acidWash', () => {
      this.audio.playSfx('acid');
    });

    this.sim.on('mineralChime', () => {
      this.audio.playSfx('mineral', { volume: 0.48, jitter: 0.06 });
    });

    this.sim.on('warning', () => {
      this.audio.playSfx('warning', { volume: 0.55 });
    });

    this.sim.on('shiftLoaded', () => {
      this.syncShiftPanels();
    });

    this.sim.on('shiftEnd', (won, reason) => {
      if (won) {
        this.audio.playSfx('win');
      } else {
        this.audio.playSfx('warning');
      }
      this.showSummaryModal(won, reason);
    });
  }

  public startGame(): void {
    this.audio.unlockAndStartBgm();
    this.audio.playSfx('click');
    this.titleOverlay.classList.add('hidden');
    this.uiRoot.classList.remove('hidden');
    this.sim.startFromTitle();
    this.syncShiftPanels();
  }

  public dismissModal(): void {
    if (!this.mentorBackdrop.classList.contains('hidden')) {
      this.dismissActiveConcept();
    }
    if (!this.guideBackdrop.classList.contains('hidden')) {
      this.closeFieldGuide();
    }
  }

  private showNextConcept(): void {
    const next = this.conceptQueue.shift();
    if (!next) {
      this.activeConcept = null;
      this.mentorBackdrop.classList.add('hidden');
      this.sim.modalPaused = false;
      return;
    }
    this.activeConcept = next;
    this.sim.modalPaused = true;
    this.mentorTitle.textContent = next.title;
    this.mentorBody.textContent = next.body;
    this.mentorFact.textContent = next.realWorldFact;
    this.mentorBackdrop.classList.remove('hidden');
    this.audio.playSfx('dialogue');
  }

  private dismissActiveConcept(): void {
    this.showNextConcept();
  }

  private openFieldGuide(): void {
    this.sim.modalPaused = true;
    this.glossaryList.innerHTML = '';
    const allCards = Object.values(CONCEPT_CARDS);
    for (const card of allCards) {
      const unlocked = this.sim.unlockedConcepts.has(card.id);
      const item = document.createElement('div');
      item.className = 'glossary-item';
      const title = document.createElement('h4');
      title.textContent = unlocked ? card.glossaryTerm : `🔒 ${card.glossaryTerm} (Upcoming Shift)`;
      const p = document.createElement('p');
      p.textContent = unlocked
        ? `${card.body} Real world: ${card.realWorldFact}`
        : 'Advance to the next coastal engineering shift to unlock this system!';
      item.appendChild(title);
      item.appendChild(p);
      this.glossaryList.appendChild(item);
    }
    this.guideBackdrop.classList.remove('hidden');
  }

  private closeFieldGuide(): void {
    this.guideBackdrop.classList.add('hidden');
    if (!this.activeConcept) {
      this.sim.modalPaused = false;
    }
  }

  private showSummaryModal(won: boolean, reason: string): void {
    const snap = this.sim.getSnapshot();
    const isFinalShift = this.sim.shiftIndex >= SHIFTS.length - 1;

    this.summaryTag.textContent = won ? `SHIFT ${snap.shiftNumber} COMPLETE` : `SHIFT ${snap.shiftNumber} ALERT`;
    this.summaryTitle.textContent = won
      ? isFinalShift
        ? 'Master Coastal Engineer!'
        : 'Zero-Harm Coastal Water!'
      : 'Seagrass Needs Protection';

    this.summaryBody.textContent = won
      ? isFinalShift
        ? 'Incredible work! You closed the entire coastal water-and-mineral loop—delivering drought-proof drinking water with solar power, hilltop gravity storage, pressure recovery, and zero-harm brine mining!'
        : `Great engineering! You met the city's fresh water demand while keeping coastal seagrass thriving at ${snap.seagrassHealth}%. Ready for the next coastal challenge?`
      : reason;

    this.summaryWater.textContent = `${snap.waterDelivered} gal`;
    this.summarySeagrass.textContent = `${snap.seagrassHealth}%`;
    this.summaryMinerals.textContent = `${snap.mineralsMined} kg`;

    if (won) {
      this.btnSummaryNext.classList.remove('hidden');
      this.btnSummaryNext.textContent = isFinalShift ? 'Play Shift 1 Again ↺' : `Start Shift ${snap.shiftNumber + 1} →`;
    } else {
      this.btnSummaryNext.classList.add('hidden');
    }

    this.summaryBackdrop.classList.remove('hidden');
  }

  private syncShiftPanels(): void {
    const s = this.sim.shift;
    this.hudShiftLabel.textContent = `SHIFT ${s.number} OF ${SHIFTS.length}`;
    this.hudShiftName.textContent = s.name;
    this.hudMineralsPill.classList.toggle('hidden', s.mineralGoal <= 0);
    this.panelExchanger.classList.toggle('hidden', !s.hasExchangerControl);
    this.panelAcidWash.classList.toggle('hidden', !s.hasAcidWashControl);
    this.sliderRecovery.value = String(this.sim.pressureRecovery);
    this.updateRecoveryLabel();
    this.syncToolButtons();
  }

  private syncToolButtons(): void {
    this.btnConnect.classList.toggle('active', this.sim.toolMode === 'connect');
    this.btnRemove.classList.toggle('danger-active', this.sim.toolMode === 'remove');
  }

  private updateRecoveryLabel(): void {
    const pct = this.sim.pressureRecovery;
    const saved = Math.round(pct * 0.58);
    const note = pct > 88 ? 'High Scale' : `−${saved}% Power`;
    this.hudRecoveryVal.textContent = `${pct}% (${note})`;
  }

  private updateMuteButton(): void {
    this.btnMute.textContent = this.audio.isMuted() ? '🔇' : '🔊';
  }

  public updateHud(): void {
    if (this.sim.screen === 'title') return;
    const snap = this.sim.getSnapshot();

    // Water meter
    const waterPct = Math.min(100, (snap.waterDelivered / Math.max(1, snap.waterGoal)) * 100);
    this.hudWaterVal.textContent = `${snap.waterDelivered} / ${snap.waterGoal} gal`;
    this.hudWaterBar.style.width = `${waterPct}%`;

    // Seagrass meter
    this.hudSeagrassVal.textContent = `${snap.seagrassHealth}%`;
    this.hudSeagrassBar.style.width = `${snap.seagrassHealth}%`;
    this.hudSeagrassBar.className =
      snap.seagrassHealth < 55
        ? 'meter-fill fill-danger'
        : snap.seagrassHealth < 85
          ? 'meter-fill fill-amber'
          : 'meter-fill fill-emerald';

    // Minerals meter
    if (snap.mineralGoal > 0) {
      const minPct = Math.min(100, (snap.mineralsMined / snap.mineralGoal) * 100);
      this.hudMineralsVal.textContent = `${snap.mineralsMined} / ${snap.mineralGoal} kg`;
      this.hudMineralsBar.style.width = `${minPct}%`;
    }

    // Sky / Solar clock
    const iconMap = { sunny: '☀️', cloudy: '⛅', dusk: '🌇', night: '🌙' } as const;
    const labelMap = { sunny: 'SUNNY', cloudy: 'CLOUDS', dusk: 'DUSK', night: 'NIGHT' } as const;
    this.hudSkyIcon.textContent = iconMap[snap.skyState];
    this.hudSkyLabel.textContent = `${labelMap[snap.skyState]} · ${snap.timeOfDayLabel}`;
    this.hudSunVal.textContent = `${Math.round(snap.sunlight * 100)}% Solar`;

    // Acid wash fouling readout
    if (this.sim.shift.hasAcidWashControl) {
      const f = snap.extractorFouling;
      this.hudFoulingBar.style.width = `${f}%`;
      this.hudFoulingBar.className =
        f >= 65 ? 'meter-fill fill-danger' : f >= 35 ? 'meter-fill fill-amber' : 'meter-fill fill-emerald';
      this.hudFoulingVal.textContent = snap.acidWashing
        ? 'Washing...'
        : f >= 65
          ? `${f}% Clogged!`
          : `${f}% Scale`;
      this.btnAcidWash.classList.toggle('pulse-cta', f >= 55 && !snap.acidWashing);
    }

    // Guided tutorial banner
    const tut = this.sim.getActiveTutorialStep();
    if (tut && !this.activeConcept && !snap.wonShift && !snap.lostShift) {
      this.tutorialBanner.classList.remove('hidden');
      this.tutorialText.innerHTML = tut.promptHtml;
    } else {
      this.tutorialBanner.classList.add('hidden');
    }
  }
}
