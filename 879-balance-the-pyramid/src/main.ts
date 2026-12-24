import { createAudio } from '@pillowfort/web-kit/audio';
import { DemographicSimulation } from './sim/demographics';
import { GLOSSARY_TOOLTIPS, NATION_PROFILES, TUTORIAL_STEPS } from './sim/content';
import { PyramidRenderer } from './render/pyramidCanvas';
import { ChartsRenderer } from './render/chartsCanvas';
import type { BudgetAllocation, ScreenState, WizardEvent } from './types';

const audio = createAudio({
  bgmVolume: 0.24,
  sfxVolume: 0.65,
  muteStorageKey: 'btp_muted',
  defaultSfxMinGapMs: 65,
});

class BalanceThePyramidApp {
  private sim: DemographicSimulation;
  private pyramidRenderer: PyramidRenderer;
  private chartsRenderer: ChartsRenderer;
  private screen: ScreenState = 'title';
  private selectedNationId = 'savanna';
  private paused = true;
  private speed = 1; // 1x, 2x, 4x
  private tutorialIndex = -1;
  private tutorialSeen = false;
  private activeWizard: WizardEvent | null = null;
  private audioLoaded = false;
  private audioUnlocked = false;
  private lastRafMs = 0;
  private titlePreviewClock = 0;
  private toastTimer = 0;
  private prevStage = 1;

  // DOM elements
  private el = {
    appShell: document.getElementById('app')!,
    tutorialBar: document.getElementById('tutorial-bar')!,
    tutBadge: document.getElementById('tut-badge')!,
    tutTitle: document.getElementById('tut-title')!,
    tutBody: document.getElementById('tut-body')!,
    tutSkip: document.getElementById('tut-skip') as HTMLButtonElement,
    tutNext: document.getElementById('tut-next') as HTMLButtonElement,
    hudNation: document.getElementById('hud-nation')!,
    hudStagePill: document.getElementById('hud-stage-pill')!,
    kpiFertility: document.getElementById('kpi-fertility')!,
    kpiGlobal: document.getElementById('kpi-global')!,
    kpiStability: document.getElementById('kpi-stability')!,
    kpiYear: document.getElementById('kpi-year')!,
    btnPlayPause: document.getElementById('btn-play-pause') as HTMLButtonElement,
    btnStepDecade: document.getElementById('btn-step-decade') as HTMLButtonElement,
    btnHelp: document.getElementById('btn-help') as HTMLButtonElement,
    btnMute: document.getElementById('btn-mute') as HTMLButtonElement,
    pyramidShapeBadge: document.getElementById('pyramid-shape-badge')!,
    legYouth: document.getElementById('leg-youth')!,
    legWorking: document.getElementById('leg-working')!,
    legSenior: document.getElementById('leg-senior')!,
    growthBadge: document.getElementById('growth-badge')!,
    stage4GoalBadge: document.getElementById('stage4-goal-badge')!,
    toolLife: document.getElementById('tool-life')!,
    toolLifeSub: document.getElementById('tool-life-sub')!,
    tileDependency: document.getElementById('tile-dependency')!,
    toolYouthDep: document.getElementById('tool-youth-dep')!,
    toolYouthSub: document.getElementById('tool-youth-sub')!,
    tileDividend: document.getElementById('tile-dividend')!,
    toolWorkforce: document.getElementById('tool-workforce')!,
    toolWorkforceSub: document.getElementById('tool-workforce-sub')!,
    tileSolvency: document.getElementById('tile-solvency')!,
    toolSolvency: document.getElementById('tool-solvency')!,
    toolSolvencySub: document.getElementById('tool-solvency-sub')!,
    stage4ProgressWrap: document.getElementById('stage4-progress-wrap')!,
    stage4YearsText: document.getElementById('stage4-years-text')!,
    stage4ProgressFill: document.getElementById('stage4-progress-fill')!,
    valReserve: document.getElementById('val-reserve')!,
    valSchoolStrain: document.getElementById('val-school-strain')!,
    barSchoolStrain: document.getElementById('bar-school-strain')!,
    valPensionStrain: document.getElementById('val-pension-strain')!,
    barPensionStrain: document.getElementById('bar-pension-strain')!,
    btnCoreSchools: document.getElementById('btn-core-schools') as HTMLButtonElement,
    statusCoreSchools: document.getElementById('status-core-schools')!,
    btnCatchUp: document.getElementById('btn-catch-up') as HTMLButtonElement,
    statusCatchUp: document.getElementById('status-catch-up')!,
    btnStudentSupport: document.getElementById('btn-student-support') as HTMLButtonElement,
    statusStudentSupport: document.getElementById('status-student-support')!,
    titleOverlay: document.getElementById('title-overlay')!,
    nationCards: document.getElementById('nation-cards')!,
    startBtn: document.getElementById('start-btn') as HTMLButtonElement,
    wizardOverlay: document.getElementById('wizard-overlay')!,
    wizardBadge: document.getElementById('wizard-badge')!,
    wizardTitle: document.getElementById('wizard-title')!,
    wizardBody: document.getElementById('wizard-body')!,
    wizardCallout: document.getElementById('wizard-callout')!,
    wizardTakeaway: document.getElementById('wizard-takeaway')!,
    wizardTip: document.getElementById('wizard-tip')!,
    wizardSkip: document.getElementById('wizard-skip') as HTMLButtonElement,
    wizardNext: document.getElementById('wizard-next') as HTMLButtonElement,
    endOverlay: document.getElementById('end-overlay')!,
    endBadge: document.getElementById('end-badge')!,
    endTitle: document.getElementById('end-title')!,
    endDesc: document.getElementById('end-desc')!,
    endStats: document.getElementById('end-stats')!,
    btnReplay: document.getElementById('btn-replay') as HTMLButtonElement,
    btnChooseNation: document.getElementById('btn-choose-nation') as HTMLButtonElement,
    tooltipPopover: document.getElementById('tooltip-popover')!,
    tooltipTitle: document.getElementById('tooltip-title')!,
    tooltipText: document.getElementById('tooltip-text')!,
    toastBanner: document.getElementById('toast-banner')!,
    panelPyramid: document.getElementById('panel-pyramid')!,
    panelControls: document.getElementById('panel-controls')!,
    panelToolkit: document.getElementById('panel-toolkit')!,
  };

  private sliders: Record<keyof BudgetAllocation, HTMLInputElement>;

  constructor() {
    this.sim = new DemographicSimulation(this.selectedNationId);
    const pyramidCanvas = document.getElementById('pyramid-canvas') as HTMLCanvasElement;
    const chartsCanvas = document.getElementById('charts-canvas') as HTMLCanvasElement;
    this.pyramidRenderer = new PyramidRenderer(pyramidCanvas);
    this.chartsRenderer = new ChartsRenderer(chartsCanvas);

    this.sliders = {
      healthcare: document.getElementById('slider-healthcare') as HTMLInputElement,
      education: document.getElementById('slider-education') as HTMLInputElement,
      pensions: document.getElementById('slider-pensions') as HTMLInputElement,
      economy: document.getElementById('slider-economy') as HTMLInputElement,
    };

    this.buildNationCards();
    this.bindEvents();
    this.registerWindowHandle();
    this.updateMuteIcon();
    this.el.appShell.classList.add('modal-active');
    this.resizeAll();
    this.syncUI();

    document.fonts?.ready?.then(() => {
      this.resizeAll();
      this.pyramidRenderer.render(this.sim.cohorts, this.sim.metrics, 0.016);
      this.chartsRenderer.render(this.sim.history, this.sim.metrics);
    });

    requestAnimationFrame((ms) => this.loop(ms));
  }

  private async ensureAudio(): Promise<void> {
    if (!this.audioUnlocked) {
      this.audioUnlocked = true;
      await audio.unlock();
    }
    if (!this.audioLoaded) {
      this.audioLoaded = true;
      await audio.load({
        bgm: 'assets/audio/bgm_ambient.mp3',
        click: 'assets/audio/sfx_click.wav',
        slider: 'assets/audio/sfx_slider.wav',
        stage_up: 'assets/audio/sfx_stage_up.wav',
        grant: 'assets/audio/sfx_grant.wav',
        alert: 'assets/audio/sfx_alert.wav',
        victory: 'assets/audio/sfx_victory.wav',
      });
      if (!audio.isMuted()) {
        audio.playBgm('bgm', { loop: true, volume: 0.24, fadeMs: 600 });
      }
    }
  }

  private playSfx(name: string): void {
    if (!this.audioLoaded || audio.isMuted()) return;
    audio.playSfx(name);
  }

  private buildNationCards(): void {
    this.el.nationCards.innerHTML = '';
    for (const profile of NATION_PROFILES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `nation-card${profile.id === this.selectedNationId ? ' selected' : ''}`;
      btn.dataset.nation = profile.id;
      btn.innerHTML = `
        <div class="nation-card-top">
          <h3>${profile.name}</h3>
          <span class="diff-tag">${profile.difficulty}</span>
        </div>
        <div class="nation-sub">${profile.subtitle}</div>
        <p class="nation-desc">${profile.description}</p>
      `;
      btn.addEventListener('click', () => {
        this.ensureAudio();
        this.playSfx('click');
        this.selectedNationId = profile.id;
        this.sim.reset(profile.id);
        this.prevStage = this.sim.metrics.stage;
        this.el.nationCards.querySelectorAll('.nation-card').forEach((c) => {
          c.classList.toggle('selected', (c as HTMLElement).dataset.nation === profile.id);
        });
        this.syncUI();
      });
      this.el.nationCards.appendChild(btn);
    }
  }

  private bindEvents(): void {
    window.addEventListener('resize', () => this.resizeAll());

    this.el.startBtn.addEventListener('click', () => {
      this.ensureAudio();
      this.playSfx('stage_up');
      this.startGame(this.selectedNationId);
    });

    this.el.btnPlayPause.addEventListener('click', () => {
      this.ensureAudio();
      this.playSfx('click');
      this.togglePause();
    });

    document.querySelectorAll('.speed-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.ensureAudio();
        this.playSfx('click');
        const spd = Number((btn as HTMLElement).dataset.speed || 1);
        this.setSpeed(spd);
      });
    });

    this.el.btnStepDecade.addEventListener('click', () => {
      this.ensureAudio();
      this.playSfx('click');
      this.stepDecade();
    });

    this.el.btnHelp.addEventListener('click', () => {
      this.ensureAudio();
      this.playSfx('click');
      if (this.screen === 'playing') {
        this.openTutorial(0);
      }
    });

    this.el.btnMute.addEventListener('click', () => {
      this.ensureAudio();
      audio.toggleMute();
      this.updateMuteIcon();
      if (!audio.isMuted() && this.audioLoaded) {
        audio.playBgm('bgm', { loop: true, volume: 0.24, fadeMs: 400 });
      }
    });

    (['healthcare', 'education', 'pensions', 'economy'] as (keyof BudgetAllocation)[]).forEach((key) => {
      this.sliders[key].addEventListener('input', () => {
        this.ensureAudio();
        this.playSfx('slider');
        this.sim.setBudgetKey(key, Number(this.sliders[key].value));
        this.syncBudgetSliders();
        this.syncWindowState();
      });
    });

    document.querySelectorAll('.nudge-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.ensureAudio();
        this.playSfx('slider');
        const el = btn as HTMLElement;
        const key = el.dataset.nudge as keyof BudgetAllocation;
        const delta = Number(el.dataset.delta || 0);
        this.sim.setBudgetKey(key, this.sim.budget[key] + delta);
        this.syncBudgetSliders();
        this.syncWindowState();
      });
    });

    this.el.btnCoreSchools.addEventListener('click', () => {
      this.ensureAudio();
      const active = this.sim.toggleCoreSchools();
      this.playSfx('grant');
      this.showToast(active ? 'Core Schools prioritized! School strain reduced.' : 'Core Schools returned to standard mode.');
      this.syncUI();
    });

    this.el.btnCatchUp.addEventListener('click', () => {
      this.ensureAudio();
      if (this.sim.activateCatchUpGrants()) {
        this.playSfx('grant');
        this.pyramidRenderer.triggerCelebration('#F59E0B');
        this.showToast('Catch-Up Grants deployed! Momentum boosted.');
        this.syncUI();
      }
    });

    this.el.btnStudentSupport.addEventListener('click', () => {
      this.ensureAudio();
      if (this.sim.activateStudentSupport()) {
        this.playSfx('grant');
        this.pyramidRenderer.triggerCelebration('#0D9488');
        this.showToast('Intensive Student Support active! Literacy surging.');
        this.syncUI();
      }
    });

    // Docked Tutorial Bar buttons
    this.el.tutNext.addEventListener('click', () => {
      this.ensureAudio();
      this.playSfx('click');
      this.advanceWizard();
    });

    this.el.tutSkip.addEventListener('click', () => {
      this.ensureAudio();
      this.playSfx('click');
      this.closeWizard();
    });

    // Stage/Crisis Wizard Modal buttons
    this.el.wizardNext.addEventListener('click', () => {
      this.ensureAudio();
      this.playSfx('click');
      this.advanceWizard();
    });

    this.el.wizardSkip.addEventListener('click', () => {
      this.ensureAudio();
      this.playSfx('click');
      this.closeWizard();
    });

    this.el.btnReplay.addEventListener('click', () => {
      this.ensureAudio();
      this.playSfx('click');
      this.el.endOverlay.classList.add('hidden');
      this.startGame(this.selectedNationId);
    });

    this.el.btnChooseNation.addEventListener('click', () => {
      this.ensureAudio();
      this.playSfx('click');
      this.el.endOverlay.classList.add('hidden');
      this.screen = 'title';
      this.paused = true;
      this.el.titleOverlay.classList.remove('hidden');
      this.el.appShell.classList.add('modal-active');
      this.syncWindowState();
    });

    document.querySelectorAll('[data-tooltip]').forEach((el) => {
      const target = el as HTMLElement;
      const key = target.dataset.tooltip || '';
      const entry = GLOSSARY_TOOLTIPS[key];
      if (!entry) return;
      if (target.classList.contains('tip-btn')) {
        target.addEventListener('mouseenter', () => this.showTooltip(target, key));
        target.addEventListener('mouseleave', () => this.hideTooltip());
        target.addEventListener('blur', () => this.hideTooltip());
        target.addEventListener('click', (e) => {
          e.stopPropagation();
          this.showTooltip(target, key);
        });
      } else {
        target.title = `${entry.title}: ${entry.text}`;
      }
    });

    document.addEventListener('click', () => this.hideTooltip());

    window.addEventListener('keydown', (e) => {
      if (this.screen !== 'playing') return;
      if (this.activeWizard) {
        if (e.code === 'Enter' || e.code === 'Space') {
          e.preventDefault();
          this.advanceWizard();
        }
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        this.togglePause();
      } else if (e.key === '1') {
        this.setSpeed(1);
      } else if (e.key === '2') {
        this.setSpeed(2);
      } else if (e.key === '3' || e.key === '4') {
        this.setSpeed(4);
      } else if (e.key === 'd' || e.key === 'D') {
        this.stepDecade();
      } else if (e.key === 'm' || e.key === 'M') {
        audio.toggleMute();
        this.updateMuteIcon();
      }
    });
  }

  private resizeAll(): void {
    this.pyramidRenderer.resize();
    this.chartsRenderer.resize();
  }

  private startGame(nationId: string): void {
    this.selectedNationId = nationId;
    this.sim.reset(nationId);
    this.prevStage = this.sim.metrics.stage;
    this.screen = 'playing';
    this.el.titleOverlay.classList.add('hidden');
    this.el.endOverlay.classList.add('hidden');
    this.el.wizardOverlay.classList.add('hidden');
    this.el.appShell.classList.remove('modal-active');
    this.paused = false;

    if (!this.tutorialSeen) {
      this.tutorialSeen = true;
      this.openTutorial(0);
    } else {
      this.el.tutorialBar.classList.add('hidden');
    }
    this.resizeAll();
    this.syncUI();
    this.syncWindowState();
  }

  private openTutorial(stepIdx: number): void {
    this.tutorialIndex = stepIdx;
    this.activeWizard = null;
    const step = TUTORIAL_STEPS[stepIdx];
    this.el.tutBadge.textContent = `TUTORIAL ${step.step} / ${TUTORIAL_STEPS.length}`;
    this.el.tutTitle.textContent = step.title;
    this.el.tutBody.textContent = step.body;
    this.el.tutNext.textContent = stepIdx === TUTORIAL_STEPS.length - 1 ? 'Got It!' : 'Next';
    this.el.tutorialBar.classList.remove('hidden');

    this.clearTutorialHighlights();
    if (step.highlight === 'pyramid') this.el.panelPyramid.classList.add('tutorial-highlight');
    else if (step.highlight === 'controls') this.el.panelControls.classList.add('tutorial-highlight');
    else if (step.highlight === 'toolkit') this.el.panelToolkit.classList.add('tutorial-highlight');
    requestAnimationFrame(() => this.resizeAll());
  }

  private openStageWizard(event: WizardEvent): void {
    this.paused = true;
    this.syncPlayPauseButton();
    this.activeWizard = event;
    this.tutorialIndex = -1;
    this.el.tutorialBar.classList.add('hidden');
    this.clearTutorialHighlights();

    this.el.wizardBadge.textContent = event.badge;
    this.el.wizardBadge.className = `wizard-badge ${event.accent}`;
    this.el.wizardTitle.textContent = event.title;
    this.el.wizardBody.textContent = event.summary;
    this.el.wizardTakeaway.textContent = `Key Idea: ${event.keyTakeaway}`;
    this.el.wizardTip.textContent = `Demographer Tip: ${event.actionTip}`;
    this.el.wizardCallout.classList.remove('hidden');
    this.el.wizardSkip.classList.add('hidden');
    this.el.wizardNext.textContent = 'Got it! Continue';
    this.el.wizardOverlay.classList.remove('hidden');
    this.el.appShell.classList.add('modal-active');

    if (event.id.startsWith('stage_')) {
      this.playSfx('stage_up');
      this.pyramidRenderer.triggerCelebration(event.accent === 'indigo' ? '#4F46E5' : '#0D9488');
    } else {
      this.playSfx('alert');
    }
  }

  private advanceWizard(): void {
    if (this.tutorialIndex >= 0) {
      if (this.tutorialIndex < TUTORIAL_STEPS.length - 1) {
        this.openTutorial(this.tutorialIndex + 1);
      } else {
        this.closeWizard();
      }
      return;
    }
    this.closeWizard();
  }

  private closeWizard(): void {
    this.tutorialIndex = -1;
    this.activeWizard = null;
    this.sim.pendingWizard = null;
    this.clearTutorialHighlights();
    this.el.tutorialBar.classList.add('hidden');
    this.el.wizardOverlay.classList.add('hidden');
    this.el.appShell.classList.remove('modal-active');
    if (this.screen === 'playing') {
      this.paused = false;
      this.syncPlayPauseButton();
    }
    requestAnimationFrame(() => this.resizeAll());
    this.syncWindowState();
  }

  private clearTutorialHighlights(): void {
    this.el.panelPyramid.classList.remove('tutorial-highlight');
    this.el.panelControls.classList.remove('tutorial-highlight');
    this.el.panelToolkit.classList.remove('tutorial-highlight');
  }

  private togglePause(): void {
    if (this.screen !== 'playing') return;
    this.paused = !this.paused;
    this.syncPlayPauseButton();
    this.syncWindowState();
  }

  private setSpeed(spd: number): void {
    this.speed = spd;
    document.querySelectorAll('.speed-btn').forEach((b) => {
      b.classList.toggle('active', Number((b as HTMLElement).dataset.speed) === spd);
    });
    this.syncWindowState();
  }

  private stepDecade(): void {
    if (this.screen !== 'playing' || this.tutorialIndex >= 0 || this.activeWizard) return;
    const outcome = this.sim.stepYears(10, true);
    this.handlePostStep(outcome);
  }

  private handlePostStep(outcome: 'victory' | 'gameover' | null): void {
    if (this.sim.metrics.stage > this.prevStage) {
      this.prevStage = this.sim.metrics.stage;
      this.pyramidRenderer.triggerCelebration('#0D9488');
    }
    if (outcome === 'victory') {
      this.showEndScreen(true);
    } else if (outcome === 'gameover') {
      this.showEndScreen(false);
    } else if (this.sim.pendingWizard && !this.activeWizard) {
      const ev = this.sim.pendingWizard;
      this.sim.pendingWizard = null;
      this.openStageWizard(ev);
    }
    this.syncUI();
  }

  private showEndScreen(victory: boolean): void {
    this.paused = true;
    this.screen = victory ? 'victory' : 'gameover';
    this.syncPlayPauseButton();
    const m = this.sim.metrics;

    if (victory) {
      this.playSfx('victory');
      this.pyramidRenderer.triggerCelebration('#4F46E5');
      this.el.endBadge.textContent = 'MILESTONE ACHIEVED';
      this.el.endBadge.className = 'wizard-badge';
      this.el.endTitle.textContent = '10 Billion Peak & Stabilization!';
      this.el.endDesc.textContent = `You guided ${this.sim.profile.name} smoothly through the 4-Stage Demographic Transition! By investing in child survival, women’s education, and senior care, family size shifted naturally to ~${m.fertilityRate.toFixed(1)} kids and the pyramid transformed into a stable rectangle.`;
    } else {
      this.playSfx('alert');
      this.el.endBadge.textContent = 'BUDGET CRISIS';
      this.el.endBadge.className = 'wizard-badge coral';
      this.el.endTitle.textContent = 'National Stability Dropped!';
      this.el.endDesc.textContent = `Prolonged strain on schools or pensions overwhelmed ${this.sim.profile.name}'s budget. Try balancing Education during Stage 2 Youth Booms, shifting funds to Pensions in Stage 4, and using Catch-Up Grants early!`;
    }

    const stars = victory
      ? m.stability >= 80 && m.eduIndex >= 78 ? '★★★' : m.stability >= 62 ? '★★☆' : '★☆☆'
      : '☆☆☆';

    this.el.endStats.innerHTML = `
      <div class="end-stat-box">
        <div class="end-stat-label">Peak Global Equivalent</div>
        <div class="end-stat-val">${m.peakGlobalEquivB.toFixed(1)} Billion</div>
      </div>
      <div class="end-stat-box">
        <div class="end-stat-label">Final Fertility Rate</div>
        <div class="end-stat-val">${m.fertilityRate.toFixed(2)} kids</div>
      </div>
      <div class="end-stat-box">
        <div class="end-stat-label">Life Expectancy</div>
        <div class="end-stat-val">${Math.round(m.lifeExpectancy)} years</div>
      </div>
      <div class="end-stat-box">
        <div class="end-stat-label">Demographer Rating</div>
        <div class="end-stat-val">${stars} (${m.score})</div>
      </div>
    `;

    this.el.endOverlay.classList.remove('hidden');
    this.syncWindowState();
  }

  private showTooltip(target: HTMLElement, key: string): void {
    const entry = GLOSSARY_TOOLTIPS[key];
    if (!entry) return;
    this.el.tooltipTitle.textContent = entry.title;
    this.el.tooltipText.textContent = entry.text;
    this.el.tooltipPopover.classList.remove('hidden');

    const rect = target.getBoundingClientRect();
    const popRect = this.el.tooltipPopover.getBoundingClientRect();
    let left = rect.left + rect.width / 2 - popRect.width / 2;
    let top = rect.bottom + 8;
    if (left < 10) left = 10;
    if (left + popRect.width > window.innerWidth - 10) {
      left = window.innerWidth - popRect.width - 10;
    }
    if (top + popRect.height > window.innerHeight - 10) {
      top = rect.top - popRect.height - 8;
    }
    this.el.tooltipPopover.style.left = `${Math.round(left)}px`;
    this.el.tooltipPopover.style.top = `${Math.round(Math.max(10, top))}px`;
  }

  private hideTooltip(): void {
    this.el.tooltipPopover.classList.add('hidden');
  }

  private showToast(msg: string): void {
    this.el.toastBanner.textContent = msg;
    this.el.toastBanner.classList.remove('hidden');
    this.toastTimer = 2.8;
  }

  private updateMuteIcon(): void {
    this.el.btnMute.textContent = audio.isMuted() ? '🔇' : '🔊';
  }

  private syncPlayPauseButton(): void {
    this.el.btnPlayPause.textContent = this.paused ? 'Play' : 'Pause';
  }

  private syncBudgetSliders(): void {
    const b = this.sim.budget;
    (['healthcare', 'education', 'pensions', 'economy'] as (keyof BudgetAllocation)[]).forEach((k) => {
      this.sliders[k].value = String(b[k]);
      const valEl = document.getElementById(`val-${k}`);
      if (valEl) valEl.textContent = `${b[k]}%`;
    });
  }

  private syncUI(): void {
    const m = this.sim.metrics;
    const p = this.sim.policy;

    this.el.hudNation.textContent = this.sim.profile.name;
    this.el.hudStagePill.textContent = m.stageName;
    this.el.hudStagePill.className = `stage-pill stage-${m.stage}`;
    this.el.kpiFertility.textContent = m.fertilityRate.toFixed(1);
    this.el.kpiGlobal.textContent = `${m.globalEquivB.toFixed(1)}B`;
    this.el.kpiStability.textContent = `${m.stability}%`;
    this.el.kpiYear.textContent = String(m.year);

    this.el.pyramidShapeBadge.textContent = m.pyramidShapeName;
    this.el.legYouth.textContent = `${Math.round(m.youthPct)}%`;
    this.el.legWorking.textContent = `${Math.round(m.workingPct)}%`;
    this.el.legSenior.textContent = `${Math.round(m.seniorPct)}%`;

    const sign = m.growthRatePct >= 0 ? '+' : '';
    this.el.growthBadge.textContent = `${sign}${m.growthRatePct.toFixed(1)}%/yr`;

    // Demographer Toolkit progressive unlocks
    this.el.toolLife.textContent = `${Math.round(m.lifeExpectancy)} yrs`;
    this.el.toolLifeSub.textContent = `Nation: ${Math.round(m.populationM)}M`;

    const s2 = m.stage >= 2;
    this.el.tileDependency.classList.toggle('unlocked', s2);
    this.el.tileDependency.classList.toggle('locked', !s2);
    this.el.toolYouthDep.textContent = s2 ? `${m.youthDependencyRatio} / 100` : 'Locked';
    this.el.toolYouthSub.textContent = s2 ? 'Kids per 100 workers' : 'Unlocks in Stage 2';

    const s3 = m.stage >= 3;
    this.el.tileDividend.classList.toggle('unlocked', s3);
    this.el.tileDividend.classList.toggle('locked', !s3);
    this.el.toolWorkforce.textContent = s3 ? `${m.workforceReadiness}%` : 'Locked';
    this.el.toolWorkforceSub.textContent = s3 ? 'Literacy & Dividend' : 'Unlocks in Stage 3';

    const s4 = m.stage >= 4;
    this.el.tileSolvency.classList.toggle('unlocked', s4);
    this.el.tileSolvency.classList.toggle('locked', !s4);
    this.el.toolSolvency.textContent = s4 ? `${m.pensionSolvencyYears} yrs` : 'Locked';
    this.el.toolSolvencySub.textContent = s4 ? `${m.workersPerSenior} workers / senior` : 'Unlocks in Stage 4';

    this.el.stage4GoalBadge.textContent = s4
      ? `Hold Steady: ${m.stage4StableYears.toFixed(0)}/10 yr`
      : `Goal: Stage ${Math.min(4, m.stage + 1)}`;
    this.el.stage4ProgressWrap.classList.toggle('hidden', !s4);
    if (s4) {
      this.el.stage4YearsText.textContent = `${m.stage4StableYears.toFixed(1)} / 10 yrs`;
      this.el.stage4ProgressFill.style.width = `${Math.min(100, (m.stage4StableYears / 10) * 100)}%`;
    }

    // Budget & pillar scores
    this.syncBudgetSliders();
    document.getElementById('idx-healthcare')!.textContent = `Health ${m.healthIndex}`;
    document.getElementById('idx-education')!.textContent = `Edu ${m.eduIndex}`;
    document.getElementById('idx-pensions')!.textContent = `Care ${m.pensionIndex}`;
    document.getElementById('idx-economy')!.textContent = `Econ ${m.econIndex}`;
    this.el.valReserve.textContent = `${m.fiscalReserve}%`;

    // Strain meters
    this.el.valSchoolStrain.textContent = `${m.schoolStrain}%`;
    this.el.barSchoolStrain.style.width = `${m.schoolStrain}%`;
    this.el.barSchoolStrain.className = `mini-fill ${m.schoolStrain >= 55 ? 'danger' : 'amber'}`;

    this.el.valPensionStrain.textContent = `${m.pensionStrain}%`;
    this.el.barPensionStrain.style.width = `${m.pensionStrain}%`;
    this.el.barPensionStrain.className = `mini-fill ${m.pensionStrain >= 55 ? 'danger' : 'indigo'}`;

    // Policy Action buttons
    this.el.btnCoreSchools.classList.toggle('active', p.coreSchoolsActive);
    this.el.statusCoreSchools.textContent = p.coreSchoolsActive ? 'Active' : 'Off';

    const cuCd = Math.ceil(p.catchUpCooldownYears);
    this.el.btnCatchUp.disabled = cuCd > 0;
    this.el.statusCatchUp.textContent = cuCd > 0 ? `${cuCd}y cd` : 'Ready';

    const ssCd = Math.ceil(p.studentSupportCooldownYears);
    this.el.btnStudentSupport.disabled = ssCd > 0;
    this.el.statusStudentSupport.textContent = ssCd > 0 ? `${ssCd}y cd` : 'Ready';

    this.syncPlayPauseButton();
    this.syncWindowState();
  }

  private loop(nowMs: number): void {
    const dtSec = this.lastRafMs > 0 ? Math.min(0.1, (nowMs - this.lastRafMs) / 1000) : 0.016;
    this.lastRafMs = nowMs;

    if (this.toastTimer > 0) {
      this.toastTimer -= dtSec;
      if (this.toastTimer <= 0) {
        this.el.toastBanner.classList.add('hidden');
      }
    }

    if (this.screen === 'title') {
      // Gentle live breathing preview behind title screen
      this.titlePreviewClock += dtSec;
      this.pyramidRenderer.render(this.sim.cohorts, this.sim.metrics, dtSec);
      this.chartsRenderer.render(this.sim.history, this.sim.metrics);
    } else if (this.screen === 'playing') {
      if (!this.paused && !this.activeWizard) {
        // 1x = 1.6 simulated years per real second, 2x = 3.2, 4x = 6.4
        const dtYears = dtSec * 1.6 * this.speed;
        const outcome = this.sim.stepYears(dtYears, true);
        this.handlePostStep(outcome);
      }
      this.pyramidRenderer.render(this.sim.cohorts, this.sim.metrics, dtSec);
      this.chartsRenderer.render(this.sim.history, this.sim.metrics);
    }

    requestAnimationFrame((ms) => this.loop(ms));
  }

  private registerWindowHandle(): void {
    const self = this;
    window.game = {
      state: {
        screen: this.screen,
        score: this.sim.metrics.score,
        lives: 1,
        year: this.sim.metrics.year,
        stage: this.sim.metrics.stage,
        fertilityRate: this.sim.metrics.fertilityRate,
        globalEquivB: this.sim.metrics.globalEquivB,
        stability: this.sim.metrics.stability,
        paused: this.paused,
        speed: this.speed,
        player: {
          nationId: this.selectedNationId,
          budget: { ...this.sim.budget },
          coreSchoolsActive: this.sim.policy.coreSchoolsActive,
        },
      },
      sim(seconds: number): void {
        if (self.screen === 'title') {
          self.startGame(self.selectedNationId);
          self.closeWizard();
        }
        const dtYears = seconds * 1.6 * self.speed;
        const outcome = self.sim.stepYears(dtYears, false);
        self.handlePostStep(outcome);
        self.pyramidRenderer.render(self.sim.cohorts, self.sim.metrics, 0.016);
        self.chartsRenderer.render(self.sim.history, self.sim.metrics);
      },
      pause(): void {
        self.paused = true;
        self.syncPlayPauseButton();
        self.syncWindowState();
      },
      resume(): void {
        if (self.tutorialIndex >= 0 || self.activeWizard) self.closeWizard();
        self.paused = false;
        self.syncPlayPauseButton();
        self.syncWindowState();
      },
      setBudget(budget: Partial<BudgetAllocation>): void {
        self.sim.setBudgetPartial(budget);
        self.syncUI();
      },
      triggerAction(action): void {
        if (action === 'core_schools') self.sim.toggleCoreSchools();
        else if (action === 'catch_up') self.sim.activateCatchUpGrants();
        else if (action === 'student_support') self.sim.activateStudentSupport();
        else if (action === 'step_decade') {
          const outcome = self.sim.stepYears(10, false);
          self.handlePostStep(outcome);
        }
        self.syncUI();
      },
    };
  }

  private syncWindowState(): void {
    if (!window.game) return;
    window.game.state = {
      screen: this.screen,
      score: this.sim.metrics.score,
      lives: this.sim.metrics.stability > 0 ? 1 : 0,
      year: this.sim.metrics.year,
      stage: this.sim.metrics.stage,
      fertilityRate: Number(this.sim.metrics.fertilityRate.toFixed(2)),
      globalEquivB: Number(this.sim.metrics.globalEquivB.toFixed(2)),
      stability: this.sim.metrics.stability,
      paused: this.paused,
      speed: this.speed,
      player: {
        nationId: this.selectedNationId,
        budget: { ...this.sim.budget },
        coreSchoolsActive: this.sim.policy.coreSchoolsActive,
      },
    };
  }
}

new BalanceThePyramidApp();
