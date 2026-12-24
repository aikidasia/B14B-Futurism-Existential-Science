import EventEmitter from 'eventemitter3';
import {
  GlossaryEntry,
  LoopholeEvent,
  PlayPhase,
  PressConference,
  ResearcherTool,
  ScenarioConfig,
  ScreenState,
} from '../types';
import { GLOSSARY_ENTRIES, RESEARCHER_TOOLS } from '../data/glossary';

export interface UIStateSnapshot {
  screen: ScreenState;
  phase: PlayPhase;
  scenario: ScenarioConfig;
  scenarioCount: number;
  rank: number;
  rankTitle: string;
  approval: number;
  panic: number;
  score: number;
  highScore: number;
  selectedGuardrails: string[];
  unlockedTools: string[];
  activeTools: string[];
  simProgress: number;
  outputCount: number;
  activeLoophole: LoopholeEvent | null;
  loopholeTimeLeft: number;
  muted: boolean;
}

export class ConsoleUI extends EventEmitter {
  private titleOverlay = document.getElementById('title-overlay')!;
  private uiLayer = document.getElementById('ui-layer')!;
  private titleRecord = document.getElementById('title-record')!;

  private hudScenarioNum = document.getElementById('hud-scenario-num')!;
  private hudScenarioTitle = document.getElementById('hud-scenario-title')!;
  private hudRankBadge = document.getElementById('hud-rank-badge')!;
  private hudApprovalVal = document.getElementById('hud-approval-val')!;
  private hudApprovalBar = document.getElementById('hud-approval-bar')!;
  private hudPanicVal = document.getElementById('hud-panic-val')!;
  private hudPanicBar = document.getElementById('hud-panic-bar')!;
  private hudScoreVal = document.getElementById('hud-score-val')!;

  private alertTicker = document.getElementById('alert-ticker')!;
  private alertTitle = document.getElementById('alert-title')!;
  private alertDesc = document.getElementById('alert-desc')!;
  private alertTimer = document.getElementById('alert-timer')!;
  private feedbackToast = document.getElementById('feedback-toast')!;

  private consoleObjective = document.getElementById('console-objective')!;
  private consoleStatusPill = document.getElementById('console-status-pill')!;
  private tutorialStrip = document.getElementById('tutorial-strip')!;
  private phasePrep = document.getElementById('phase-prep')!;
  private phaseSim = document.getElementById('phase-sim')!;
  private guardrailChipsEl = document.getElementById('guardrail-chips')!;
  private guardrailSlotsLabel = document.getElementById('guardrail-slots-label')!;
  private toolkitChipsEl = document.getElementById('toolkit-chips')!;
  private simProgressBar = document.getElementById('sim-progress-bar')!;
  private simPaperclipCounter = document.getElementById('sim-paperclip-counter')!;
  private patchPrompt = document.getElementById('patch-prompt')!;
  private patchButtonsEl = document.getElementById('patch-buttons')!;

  private conceptModal = document.getElementById('concept-modal')!;
  private conceptEyebrow = document.getElementById('concept-eyebrow')!;
  private conceptTitle = document.getElementById('concept-title')!;
  private conceptBody = document.getElementById('concept-body')!;
  private conceptExample = document.getElementById('concept-example')!;

  private pressModal = document.getElementById('press-modal')!;
  private pressQuestion = document.getElementById('press-question')!;
  private pressChoices = document.getElementById('press-choices')!;

  private glossaryModal = document.getElementById('glossary-modal')!;
  private glossaryList = document.getElementById('glossary-list')!;

  private resultModal = document.getElementById('result-modal')!;
  private resultEyebrow = document.getElementById('result-eyebrow')!;
  private resultTitle = document.getElementById('result-title')!;
  private resultSummary = document.getElementById('result-summary')!;
  private resultStats = document.getElementById('result-stats')!;
  private resultUnlock = document.getElementById('result-unlock')!;
  private btnResultPrimary = document.getElementById('btn-result-primary') as HTMLButtonElement;
  private btnResultSecondary = document.getElementById('btn-result-secondary') as HTMLButtonElement;

  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private toastTimeout: number | null = null;
  private lastRenderedLoopholeId: string | null = null;
  private lastRenderedScenarioId: string | null = null;
  private lastRenderedPhase: PlayPhase | null = null;

  constructor() {
    super();
    this.bindStaticListeners();
  }

  private bindStaticListeners(): void {
    document.getElementById('btn-start-game')?.addEventListener('click', () => {
      this.emit('start-mission');
    });
    document.getElementById('btn-title-glossary')?.addEventListener('click', () => {
      this.emit('open-glossary');
    });
    document.getElementById('btn-glossary')?.addEventListener('click', () => {
      this.emit('open-glossary');
    });
    document.getElementById('btn-glossary-close')?.addEventListener('click', () => {
      this.hideGlossary();
      this.emit('close-glossary');
    });
    this.btnMute.addEventListener('click', () => {
      this.emit('toggle-mute');
    });
    document.getElementById('btn-restart')?.addEventListener('click', () => {
      this.emit('restart-mission');
    });
    document.getElementById('btn-deploy')?.addEventListener('click', () => {
      this.emit('deploy-ai');
    });
    document.getElementById('btn-concept-ok')?.addEventListener('click', () => {
      this.conceptModal.classList.add('hidden');
      this.syncModalClass();
      this.emit('concept-dismissed');
    });
    this.btnResultPrimary.addEventListener('click', () => {
      this.resultModal.classList.add('hidden');
      this.syncModalClass();
      this.emit('result-primary');
    });
    this.btnResultSecondary.addEventListener('click', () => {
      this.resultModal.classList.add('hidden');
      this.syncModalClass();
      this.emit('result-secondary');
    });

    // Keyboard shortcuts for desktop accessibility
    window.addEventListener('keydown', (e) => {
      if (e.key === 'g' || e.key === 'G') {
        if (this.glossaryModal.classList.contains('hidden')) {
          this.emit('open-glossary');
        } else {
          this.hideGlossary();
          this.emit('close-glossary');
        }
      } else if (e.key === 'm' || e.key === 'M') {
        this.emit('toggle-mute');
      } else if (e.key === 'Enter' || e.key === ' ') {
        if (!this.conceptModal.classList.contains('hidden')) {
          e.preventDefault();
          this.conceptModal.classList.add('hidden');
          this.emit('concept-dismissed');
        }
      } else if (e.key === '1' || e.key === '2' || e.key === '3') {
        const idx = Number(e.key) - 1;
        if (!this.pressModal.classList.contains('hidden')) {
          const btns = this.pressChoices.querySelectorAll('button');
          (btns[idx] as HTMLButtonElement | undefined)?.click();
        } else if (this.lastRenderedPhase === 'loophole') {
          const btns = this.patchButtonsEl.querySelectorAll('button');
          (btns[idx] as HTMLButtonElement | undefined)?.click();
        }
      }
    });
  }

  render(state: UIStateSnapshot): void {
    const onTitle = state.screen === 'title';
    this.titleOverlay.classList.toggle('hidden', !onTitle);
    this.uiLayer.classList.toggle('hidden', onTitle);

    if (onTitle) {
      this.titleRecord.textContent =
        state.highScore > 0 ? `BEST ALIGNMENT SCORE: ${state.highScore}` : '';
      return;
    }

    // HUD top bar
    this.hudScenarioNum.textContent = `SCENARIO ${state.scenario.number}/${state.scenarioCount}`;
    this.hudScenarioTitle.textContent = state.scenario.title;
    this.hudRankBadge.textContent = state.rankTitle;

    const approval = Math.round(state.approval);
    const panic = Math.round(state.panic);
    this.hudApprovalVal.textContent = `${approval}%`;
    this.hudApprovalBar.style.width = `${approval}%`;
    this.hudPanicVal.textContent = `${panic}%`;
    this.hudPanicBar.style.width = `${panic}%`;
    this.hudScoreVal.textContent = String(Math.round(state.score));
    this.btnMute.textContent = state.muted ? 'SFX OFF' : 'SFX ON';

    // Console header
    this.consoleObjective.textContent = state.scenario.objectiveCode;
    this.consoleStatusPill.className = 'status-pill';
    if (state.phase === 'prep') {
      this.consoleStatusPill.classList.add('status-prep');
      this.consoleStatusPill.textContent = 'PRE-DEPLOYMENT';
    } else if (state.phase === 'loophole') {
      this.consoleStatusPill.classList.add('status-crisis');
      this.consoleStatusPill.textContent = 'LOOPHOLE CRISIS!';
    } else {
      this.consoleStatusPill.classList.add('status-live');
      this.consoleStatusPill.textContent = 'LIVE SIMULATION';
    }

    // Phase visibility
    const isPrep = state.phase === 'prep';
    this.phasePrep.classList.toggle('hidden', !isPrep);
    this.phaseSim.classList.toggle('hidden', isPrep);

    if (isPrep) {
      this.renderPrepPhase(state);
    } else {
      this.renderSimPhase(state);
    }

    // Alert ticker
    if (state.phase === 'loophole' && state.activeLoophole) {
      this.alertTicker.classList.remove('hidden');
      this.alertTitle.textContent = state.activeLoophole.title;
      this.alertDesc.textContent = state.activeLoophole.description;
      this.alertTimer.textContent = `${Math.max(0, Math.ceil(state.loopholeTimeLeft))}s`;
    } else {
      this.alertTicker.classList.add('hidden');
    }

    // Interactive Scenario 1 tutorial guide strip
    if (state.scenario.number === 1) {
      this.tutorialStrip.classList.remove('hidden');
      if (state.phase === 'prep') {
        if (state.selectedGuardrails.length === 0) {
          this.tutorialStrip.innerHTML =
            '<strong>TUTORIAL STEP 1 · OBJECTIVE FUNCTION:</strong> The AI takes <code>MAXIMIZE(paperclips)</code> literally! Pick 2 <strong>Reward-Shaping Guardrails</strong> below to steer it safely.';
        } else {
          this.tutorialStrip.innerHTML =
            '<strong>TUTORIAL STEP 2 · DEPLOY &amp; BALANCE:</strong> Nice guardrail! Click <strong>DEPLOY AI AGENT</strong> and keep <strong>Approval &gt; 0%</strong> and <strong>Panic &lt; 100%</strong>.';
        }
      } else if (state.phase === 'loophole') {
        this.tutorialStrip.innerHTML =
          '<strong>TUTORIAL STEP 3 · SPECIFICATION GAMING:</strong> The AI found a sneaky loophole! Pick the targeted <strong>Patch</strong> below to stop it before Panic fills up.';
      } else {
        this.tutorialStrip.innerHTML =
          '<strong>TUTORIAL LIVE:</strong> Watch the AI Core and drones in the arena—get ready to patch any literal-goal loopholes!';
      }
    } else {
      this.tutorialStrip.classList.add('hidden');
    }

    this.lastRenderedScenarioId = state.scenario.id;
    this.lastRenderedPhase = state.phase;
    this.syncModalClass();
  }

  private syncModalClass(): void {
    const anyModalOpen =
      !this.conceptModal.classList.contains('hidden') ||
      !this.pressModal.classList.contains('hidden') ||
      !this.glossaryModal.classList.contains('hidden') ||
      !this.resultModal.classList.contains('hidden');
    this.uiLayer.classList.toggle('modal-open', anyModalOpen);
  }

  private renderPrepPhase(state: UIStateSnapshot): void {
    this.guardrailSlotsLabel.textContent = `${state.selectedGuardrails.length}/2 selected`;

    // Rebuild guardrail buttons when scenario or selection changes
    this.guardrailChipsEl.innerHTML = '';
    for (const g of state.scenario.guardrails) {
      const btn = document.createElement('button');
      btn.type = 'button';
      const selected = state.selectedGuardrails.includes(g.id);
      btn.className = `guardrail-chip${selected ? ' selected' : ''}`;
      btn.innerHTML = `
        <div class="chip-title">
          <span>${g.title}</span>
          <span class="chip-tag">${selected ? 'ACTIVE' : g.tag}</span>
        </div>
        <div class="chip-desc">${g.description}</div>
      `;
      btn.addEventListener('click', () => {
        this.emit('toggle-guardrail', g.id);
      });
      this.guardrailChipsEl.appendChild(btn);
    }

    // Render RPG Researcher Toolkit
    this.toolkitChipsEl.innerHTML = '';
    for (const tool of RESEARCHER_TOOLS) {
      const unlocked = state.unlockedTools.includes(tool.id);
      const active = state.activeTools.includes(tool.id);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `tool-chip${unlocked ? (active ? ' active' : '') : ' locked'}`;
      btn.disabled = !unlocked;
      btn.innerHTML = `
        <span><strong>${tool.name}</strong> — ${unlocked ? tool.shortDesc : `Unlocks Scenario ${tool.unlockScenario}`}</span>
        <span class="chip-tag">${unlocked ? (active ? 'ON' : 'OFF') : 'LOCKED'}</span>
      `;
      if (unlocked) {
        btn.addEventListener('click', () => this.emit('toggle-tool', tool.id));
      }
      this.toolkitChipsEl.appendChild(btn);
    }
  }

  private renderSimPhase(state: UIStateSnapshot): void {
    this.simProgressBar.style.width = `${Math.min(100, Math.round(state.simProgress))}%`;
    this.simPaperclipCounter.textContent = `${state.scenario.outputLabel}: ${Math.floor(state.outputCount).toLocaleString()}`;

    const isCoarse = window.matchMedia?.('(pointer: coarse)')?.matches;
    const loophole = state.activeLoophole;

    if (state.phase === 'loophole' && loophole) {
      this.patchPrompt.textContent = isCoarse
        ? 'Tap the best targeted Guardrail Patch to close this loophole:'
        : 'Click (or press 1 / 2 / 3) to deploy the right targeted Guardrail Patch:';

      if (this.lastRenderedLoopholeId !== loophole.id || this.lastRenderedScenarioId !== state.scenario.id) {
        this.lastRenderedLoopholeId = loophole.id;
        this.patchButtonsEl.innerHTML = '';
        const hasScanner = state.activeTools.includes('red_team_scanner');

        loophole.patches.forEach((patch, idx) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          const highlight = hasScanner && patch.correct;
          btn.className = `patch-btn${highlight ? ' recommended' : ''}`;
          btn.innerHTML = `
            <div class="patch-btn-title">[${idx + 1}] ${patch.title}${highlight ? ' ★' : ''}</div>
            <div class="patch-btn-desc">${patch.description}</div>
          `;
          btn.addEventListener('click', () => {
            this.emit('apply-patch', patch.id);
          });
          this.patchButtonsEl.appendChild(btn);
        });
      }
    } else {
      this.lastRenderedLoopholeId = null;
      this.patchPrompt.textContent =
        'AI agent executing objective function... Watching closely for specification gaming loopholes!';
      this.patchButtonsEl.innerHTML = '';
    }
  }

  showConcept(entry: GlossaryEntry): void {
    this.conceptEyebrow.textContent = entry.eyebrow;
    this.conceptTitle.textContent = entry.term;
    this.conceptBody.textContent = entry.plainDefinition;
    this.conceptExample.textContent = entry.realWorldExample;
    this.conceptModal.classList.remove('hidden');
    this.syncModalClass();
  }

  showPressConference(conf: PressConference): void {
    this.pressQuestion.textContent = conf.question;
    this.pressChoices.innerHTML = '';
    conf.choices.forEach((choice, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'press-choice-btn';
      btn.innerHTML = `
        <span class="press-tone">[${idx + 1}] ${choice.tone}</span>
        <span>${choice.text}</span>
      `;
      btn.addEventListener('click', () => {
        this.pressModal.classList.add('hidden');
        this.syncModalClass();
        this.emit('press-answer', choice.id);
      });
      this.pressChoices.appendChild(btn);
    });
    this.pressModal.classList.remove('hidden');
    this.syncModalClass();
  }

  showGlossary(discoveredIds: string[]): void {
    this.glossaryList.innerHTML = '';
    for (const entry of GLOSSARY_ENTRIES) {
      const seen = discoveredIds.includes(entry.id);
      const item = document.createElement('div');
      item.className = 'glossary-item';
      item.innerHTML = `
        <div class="glossary-term">${entry.term}${seen ? ' ✓' : ''}</div>
        <div class="glossary-def">${entry.plainDefinition}</div>
        <div class="glossary-ex">${entry.realWorldExample}</div>
      `;
      this.glossaryList.appendChild(item);
    }
    this.glossaryModal.classList.remove('hidden');
    this.syncModalClass();
  }

  hideGlossary(): void {
    this.glossaryModal.classList.add('hidden');
    this.syncModalClass();
  }

  showToast(message: string, kind: 'good' | 'bad' | 'info' = 'info'): void {
    this.feedbackToast.textContent = message;
    this.feedbackToast.className = `feedback-toast${kind === 'good' ? ' toast-good' : kind === 'bad' ? ' toast-bad' : ''}`;
    if (this.toastTimeout !== null) {
      window.clearTimeout(this.toastTimeout);
    }
    this.toastTimeout = window.setTimeout(() => {
      this.feedbackToast.classList.add('hidden');
    }, 3200);
  }

  showResult(opts: {
    eyebrow: string;
    title: string;
    summary: string;
    approval: number;
    panic: number;
    score: number;
    unlockText?: string;
    primaryLabel: string;
    secondaryLabel?: string;
  }): void {
    this.resultEyebrow.textContent = opts.eyebrow;
    this.resultTitle.textContent = opts.title;
    this.resultSummary.textContent = opts.summary;
    this.resultStats.innerHTML = `
      <div class="stat-box"><div class="stat-box-label">APPROVAL</div><div class="stat-box-val">${Math.round(opts.approval)}%</div></div>
      <div class="stat-box"><div class="stat-box-label">PANIC</div><div class="stat-box-val">${Math.round(opts.panic)}%</div></div>
      <div class="stat-box"><div class="stat-box-label">SCORE</div><div class="stat-box-val">${Math.round(opts.score)}</div></div>
    `;
    if (opts.unlockText) {
      this.resultUnlock.textContent = opts.unlockText;
      this.resultUnlock.classList.remove('hidden');
    } else {
      this.resultUnlock.classList.add('hidden');
    }
    this.btnResultPrimary.textContent = opts.primaryLabel;
    if (opts.secondaryLabel) {
      this.btnResultSecondary.textContent = opts.secondaryLabel;
      this.btnResultSecondary.classList.remove('hidden');
    } else {
      this.btnResultSecondary.classList.add('hidden');
    }
    this.resultModal.classList.remove('hidden');
    this.syncModalClass();
  }

  hideAllModals(): void {
    this.conceptModal.classList.add('hidden');
    this.pressModal.classList.add('hidden');
    this.glossaryModal.classList.add('hidden');
    this.resultModal.classList.add('hidden');
    this.syncModalClass();
  }
}
