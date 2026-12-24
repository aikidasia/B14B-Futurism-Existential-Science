import { CONCEPTS, TACTICS, TOOL_COSTS, WAVES } from '../data/education';
import { isMuted, playSfx, toggleMute, unlockAndStartBgm } from '../audio';
import { NetworkSimulation } from '../sim/network';
import { ToolType } from '../types';

interface ToolMeta {
  tool: ToolType;
  label: string;
  cost: number;
  dotColor: string;
  keyHint: string;
  isFactCheck?: boolean;
}

const TOOL_CATALOG: ToolMeta[] = [
  {
    tool: 'prebunk_emotion',
    label: 'Emotion Check',
    cost: TOOL_COSTS.prebunk,
    dotColor: TACTICS.emotion.colorHex,
    keyHint: '1',
  },
  {
    tool: 'prebunk_dilemma',
    label: 'Spot Dilemma',
    cost: TOOL_COSTS.prebunk,
    dotColor: TACTICS.dilemma.colorHex,
    keyHint: '2',
  },
  {
    tool: 'prebunk_expert',
    label: 'Verify Expert',
    cost: TOOL_COSTS.prebunk,
    dotColor: TACTICS.expert.colorHex,
    keyHint: '3',
  },
  {
    tool: 'factcheck',
    label: 'Fact-Check',
    cost: TOOL_COSTS.factcheck,
    dotColor: '#34d399',
    keyHint: '4',
    isFactCheck: true,
  },
  {
    tool: 'broadcast',
    label: 'Broadcast',
    cost: TOOL_COSTS.broadcast,
    dotColor: '#38bdf8',
    keyHint: '5',
  },
];

export class OverlayUI {
  private sim: NetworkSimulation;
  private conceptQueue: string[] = [];
  private modalOpen = false;
  private lastWaveWon = false;

  private titleOverlay = document.getElementById('title-overlay')!;
  private hudTop = document.getElementById('hud-top')!;
  private hudBottom = document.getElementById('hud-bottom')!;
  private toolDock = document.getElementById('tool-dock')!;
  private tutorialBanner = document.getElementById('tutorial-banner')!;
  private tutorialStepTag = document.getElementById('tutorial-step-tag')!;
  private tutorialText = document.getElementById('tutorial-text')!;
  private btnTutorialNext = document.getElementById('btn-tutorial-next')!;

  private hudWave = document.getElementById('hud-wave')!;
  private hudWaveTimer = document.getElementById('hud-wave-timer')!;
  private pillR0 = document.getElementById('pill-r0')!;
  private hudR0 = document.getElementById('hud-r0')!;
  private hudR0Desc = document.getElementById('hud-r0-desc')!;
  private hudHoaxTimer = document.getElementById('hud-hoax-timer')!;
  private hudHoaxType = document.getElementById('hud-hoax-type')!;
  private hudInfected = document.getElementById('hud-infected')!;
  private hudInfectedBar = document.getElementById('hud-infected-bar')!;
  private hudEnergy = document.getElementById('hud-energy')!;
  private hudScore = document.getElementById('hud-score')!;

  private btnStart = document.getElementById('btn-start-game')!;
  private btnMute = document.getElementById('btn-mute')!;
  private btnGlossary = document.getElementById('btn-glossary')!;
  private titleControlHint = document.getElementById('title-control-hint')!;

  private conceptModal = document.getElementById('concept-modal')!;
  private conceptKicker = document.getElementById('concept-kicker')!;
  private conceptTitle = document.getElementById('concept-title')!;
  private conceptBody = document.getElementById('concept-body')!;
  private conceptTip = document.getElementById('concept-tip')!;
  private btnConceptOk = document.getElementById('btn-concept-ok')!;

  private summaryModal = document.getElementById('summary-modal')!;
  private summaryKicker = document.getElementById('summary-kicker')!;
  private summaryTitle = document.getElementById('summary-title')!;
  private summaryBody = document.getElementById('summary-body')!;
  private sumPrebunks = document.getElementById('sum-prebunks')!;
  private sumBlocks = document.getElementById('sum-blocks')!;
  private sumPrebunkCost = document.getElementById('sum-prebunk-cost')!;
  private sumFactchecks = document.getElementById('sum-factchecks')!;
  private sumR0 = document.getElementById('sum-r0')!;
  private sumFactCost = document.getElementById('sum-fact-cost')!;
  private summaryTakeaway = document.getElementById('summary-takeaway')!;
  private btnSummaryRetry = document.getElementById('btn-summary-retry')!;
  private btnSummaryNext = document.getElementById('btn-summary-next')!;

  private glossaryModal = document.getElementById('glossary-modal')!;
  private glossaryList = document.getElementById('glossary-list')!;
  private btnGlossaryClose = document.getElementById('btn-glossary-close')!;

  private toolButtons = new Map<ToolType, HTMLButtonElement>();

  constructor(sim: NetworkSimulation) {
    this.sim = sim;
    this.bindEvents();
    this.updatePointerCopy();
    this.updateMuteLabel();
    this.populateGlossary();
  }

  private updatePointerCopy(): void {
    const coarse = window.matchMedia?.('(pointer: coarse)').matches;
    this.titleControlHint.textContent = coarse
      ? 'Tap any glowing node to deploy calming blue shields or fact-checks'
      : 'Click nodes to deploy shields • Press 1–5 to switch tools';
  }

  private bindEvents(): void {
    const startAction = () => {
      unlockAndStartBgm();
      playSfx('click');
      this.titleOverlay.classList.add('hidden');
      this.hudTop.classList.remove('hidden');
      this.hudBottom.classList.remove('hidden');
      this.sim.lives = 3;
      this.sim.score = 0;
      this.sim.startWave(1);
      this.rebuildToolDock();
      this.sync();
    };

    this.btnStart.addEventListener('click', startAction);

    // Allow Enter/Space on title screen to start cleanly
    window.addEventListener('keydown', (e) => {
      if (this.sim.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        startAction();
        return;
      }
      if (this.sim.screen === 'playing' && !this.modalOpen) {
        const idx = Number(e.key) - 1;
        if (idx >= 0 && idx < TOOL_CATALOG.length) {
          const tool = TOOL_CATALOG[idx].tool;
          if (this.sim.waveConfig.unlockedTools.includes(tool)) {
            this.sim.setTool(tool);
            this.syncToolDockState();
          }
        }
      }
    });

    this.btnMute.addEventListener('click', () => {
      unlockAndStartBgm();
      toggleMute();
      this.updateMuteLabel();
      playSfx('click');
    });

    this.btnGlossary.addEventListener('click', () => {
      playSfx('click');
      this.openGlossary();
    });

    this.btnGlossaryClose.addEventListener('click', () => {
      playSfx('click');
      this.glossaryModal.classList.add('hidden');
      this.modalOpen = false;
      if (this.sim.screen === 'playing' && this.conceptQueue.length === 0) {
        this.sim.paused = false;
      }
    });

    this.btnConceptOk.addEventListener('click', () => {
      playSfx('click');
      this.closeCurrentConcept();
    });

    this.btnTutorialNext.addEventListener('click', () => {
      playSfx('click');
      this.sim.tutorialStep = 0;
      this.updateTutorialBanner(0);
    });

    this.btnSummaryRetry.addEventListener('click', () => {
      playSfx('click');
      this.summaryModal.classList.add('hidden');
      this.modalOpen = false;
      if (this.sim.lives <= 0) this.sim.lives = 3;
      this.sim.startWave(this.sim.waveConfig.waveNumber);
      this.rebuildToolDock();
      this.sync();
    });

    this.btnSummaryNext.addEventListener('click', () => {
      playSfx('click');
      this.summaryModal.classList.add('hidden');
      this.modalOpen = false;
      const nextWave =
        this.lastWaveWon && this.sim.waveConfig.waveNumber < WAVES.length
          ? this.sim.waveConfig.waveNumber + 1
          : 1;
      if (nextWave === 1) {
        this.sim.lives = 3;
        this.sim.score = 0;
      }
      this.sim.startWave(nextWave);
      this.rebuildToolDock();
      this.sync();
    });

    // Listen to simulation events
    this.sim.on('concept', (id) => {
      this.enqueueConcept(id);
    });

    this.sim.on('tutorialChanged', (step) => {
      this.updateTutorialBanner(step);
    });

    this.sim.on('waveEnd', (won, reason) => {
      this.showWaveSummary(won, reason);
    });

    this.sim.on('stateChanged', () => {
      this.sync();
    });
  }

  private updateMuteLabel(): void {
    this.btnMute.textContent = isMuted() ? 'Muted' : 'Audio';
  }

  public rebuildToolDock(): void {
    this.toolDock.innerHTML = '';
    this.toolButtons.clear();

    for (const item of TOOL_CATALOG) {
      if (!this.sim.waveConfig.unlockedTools.includes(item.tool)) continue;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `tool-btn${item.isFactCheck ? ' factcheck-btn' : ''}`;
      btn.innerHTML = `
        <span class="tool-key">${item.keyHint}</span>
        <span class="tool-top">
          <span class="tool-dot" style="background:${item.dotColor}; box-shadow: 0 0 8px ${item.dotColor};"></span>
          <span>${item.label}</span>
        </span>
        <span class="tool-meta">${item.cost} ⚡ ${item.isFactCheck ? '• Slow Cure' : item.tool === 'broadcast' ? '• Group Shield' : '• Instant Shield'}</span>
      `;
      btn.addEventListener('click', () => {
        unlockAndStartBgm();
        this.sim.setTool(item.tool);
        this.syncToolDockState();
      });
      this.toolDock.appendChild(btn);
      this.toolButtons.set(item.tool, btn);
    }

    this.syncToolDockState();
  }

  private syncToolDockState(): void {
    for (const [tool, btn] of this.toolButtons.entries()) {
      const isSelected = this.sim.selectedTool === tool;
      btn.classList.toggle('active', isSelected);
      const cost = this.sim.getToolCost(tool);
      btn.disabled = this.sim.energy < cost;
    }
  }

  private enqueueConcept(conceptId: string): void {
    if (!CONCEPTS[conceptId]) return;
    this.conceptQueue.push(conceptId);
    if (!this.modalOpen && this.sim.screen === 'playing') {
      this.showNextConcept();
    }
  }

  private showNextConcept(): void {
    const id = this.conceptQueue.shift();
    if (!id) {
      this.conceptModal.classList.add('hidden');
      this.modalOpen = false;
      if (this.sim.screen === 'playing') {
        this.sim.paused = false;
      }
      return;
    }
    const entry = CONCEPTS[id];
    if (!entry) return;

    this.modalOpen = true;
    this.sim.paused = true;
    this.conceptKicker.textContent = entry.kicker;
    this.conceptTitle.textContent = entry.title;
    this.conceptBody.innerHTML = entry.body;
    this.conceptTip.innerHTML = entry.realLifeTip;
    this.conceptModal.classList.remove('hidden');
  }

  private closeCurrentConcept(): void {
    if (this.conceptQueue.length > 0) {
      this.showNextConcept();
    } else {
      this.conceptModal.classList.add('hidden');
      this.modalOpen = false;
      if (this.sim.screen === 'playing') {
        this.sim.paused = false;
      }
    }
  }

  public dismissAllModals(): void {
    this.conceptQueue = [];
    this.conceptModal.classList.add('hidden');
    this.glossaryModal.classList.add('hidden');
    this.modalOpen = false;
    if (this.sim.screen === 'playing') {
      this.sim.paused = false;
    }
  }

  private updateTutorialBanner(step: number): void {
    if (step <= 0 || this.sim.screen !== 'playing') {
      this.tutorialBanner.classList.add('hidden');
      return;
    }
    this.tutorialBanner.classList.remove('hidden');
    this.btnTutorialNext.classList.add('hidden');

    if (step === 1) {
      this.tutorialStepTag.textContent = 'Interactive Tutorial • Step 1 of 3';
      this.tutorialText.innerHTML =
        'Tap the pulsing <strong>Hub node</strong> (bright outer ring) to place a calming blue <strong>Emotion Check Shield</strong> before the hoax arrives!';
    } else if (step === 2) {
      this.tutorialStepTag.textContent = 'Interactive Tutorial • Step 2 of 3';
      this.tutorialText.innerHTML =
        'Awesome! Bright cyan lines are <strong>Close Friends</strong> (rumors spread 2× faster!). Shield <strong>2 more nodes</strong> before the countdown hits zero.';
    } else if (step === 3) {
      this.tutorialStepTag.textContent = 'Interactive Tutorial • Step 3 of 3';
      this.tutorialText.innerHTML =
        'Watch the <strong>blue ripples</strong> block the hoax! If any node turns coral-red, switch to <strong>Fact-Check</strong> to cure it—and drive <strong>R0 below 1.0</strong>!';
      this.btnTutorialNext.classList.remove('hidden');
      this.btnTutorialNext.textContent = 'Got It';
    }
  }

  private showWaveSummary(won: boolean, reason: string): void {
    this.lastWaveWon = won;
    this.modalOpen = true;
    this.conceptQueue = [];
    this.conceptModal.classList.add('hidden');
    this.tutorialBanner.classList.add('hidden');

    const cfg = this.sim.waveConfig;
    const isFinalWin = won && cfg.waveNumber >= WAVES.length;

    this.summaryKicker.textContent = won
      ? isFinalWin
        ? 'Campaign Victory!'
        : `Wave ${cfg.waveNumber} Complete`
      : 'Hoax Went Viral';
    this.summaryTitle.textContent = won
      ? isFinalWin
        ? 'Network Immunity Achieved!'
        : `${cfg.title} Contained!`
      : 'Try Prebunking Earlier!';
    this.summaryBody.textContent = reason;

    const st = this.sim.stats;
    this.sumPrebunks.textContent = String(st.prebunksDeployed);
    this.sumBlocks.textContent = String(st.prebunkBlocks);
    this.sumPrebunkCost.textContent = `${st.prebunkEnergySpent} ⚡`;
    this.sumFactchecks.textContent = String(st.factChecksCompleted);
    this.sumR0.textContent = st.finalR0.toFixed(2);
    this.sumFactCost.textContent = `${st.factCheckEnergySpent} ⚡`;

    if (st.prebunkBlocks >= st.factChecksCompleted && st.prebunkBlocks > 0) {
      this.summaryTakeaway.innerHTML =
        '<strong>Science Takeaway:</strong> Your proactive <strong>Prebunk Shields</strong> stopped hoaxes for half the energy and zero delay—proving why teaching media literacy before a hoax spreads beats chasing rumors afterward!';
    } else {
      this.summaryTakeaway.innerHTML =
        '<strong>Strategy Tip:</strong> Reactive Fact-Checking costs 30 ⚡ and takes nearly 3 seconds. Next round, place <strong>15 ⚡ Prebunk Shields</strong> on bright Hub nodes during the countdown to watch blue ripples stop the rumor cold!';
    }

    this.btnSummaryNext.textContent = won
      ? isFinalWin
        ? 'Play Again'
        : `Start Wave ${cfg.waveNumber + 1}`
      : 'Restart Campaign';
    this.btnSummaryNext.classList.toggle('hidden', !won && this.sim.lives > 0);
    this.btnSummaryRetry.textContent = won ? 'Replay Wave' : 'Retry Wave';

    this.summaryModal.classList.remove('hidden');
  }

  private openGlossary(): void {
    this.modalOpen = true;
    this.sim.paused = true;
    this.glossaryModal.classList.remove('hidden');
  }

  private populateGlossary(): void {
    this.glossaryList.innerHTML = '';
    for (const entry of Object.values(CONCEPTS)) {
      const div = document.createElement('div');
      div.className = 'glossary-item';
      div.innerHTML = `
        <h4>${entry.title}</h4>
        <p>${entry.body}</p>
      `;
      this.glossaryList.appendChild(div);
    }
  }

  public sync(): void {
    if (this.sim.screen === 'title') return;

    const cfg = this.sim.waveConfig;
    const remaining = Math.max(0, Math.ceil(cfg.durationSeconds - this.sim.waveElapsed));
    this.hudWave.textContent = `Wave ${cfg.waveNumber}/${WAVES.length}`;
    this.hudWaveTimer.textContent = `${cfg.title} • ${remaining}s`;

    // Live R0 readout with plain-language meaning
    this.hudR0.textContent = this.sim.r0.toFixed(1);
    this.pillR0.classList.remove('r0-safe', 'r0-warn', 'r0-danger');
    if (this.sim.r0 < 1.0) {
      this.pillR0.classList.add('r0-safe');
      this.hudR0Desc.textContent = 'Below 1.0: dying out!';
    } else if (this.sim.r0 < 1.6) {
      this.pillR0.classList.add('r0-warn');
      this.hudR0Desc.textContent = 'Above 1.0: spreading!';
    } else {
      this.pillR0.classList.add('r0-danger');
      this.hudR0Desc.textContent = 'High spread — shield hubs!';
    }

    // Incoming Hoax countdown
    if (this.sim.scheduledHoax) {
      const t = Math.max(0, Math.ceil(this.sim.scheduledHoax.timeRemaining));
      const tacticInfo = TACTICS[this.sim.scheduledHoax.tactic];
      this.hudHoaxTimer.textContent = `In ${t}s`;
      this.hudHoaxTimer.style.color = tacticInfo.colorHex;
      this.hudHoaxType.textContent = tacticInfo.name;
    } else {
      this.hudHoaxTimer.textContent = 'Final Clear';
      this.hudHoaxTimer.style.color = '#34d399';
      this.hudHoaxType.textContent = 'No more hoaxes';
    }

    // Infection %
    const infPct = Math.round(this.sim.getInfectedRatio() * 100);
    this.hudInfected.textContent = `${infPct}%`;
    this.hudInfectedBar.style.width = `${Math.min(100, infPct)}%`;
    this.hudInfectedBar.style.background =
      infPct >= 45 ? '#fb7185' : infPct >= 25 ? '#fbbf24' : '#38bdf8';

    // Energy & Score
    this.hudEnergy.textContent = `${Math.floor(this.sim.energy)} ⚡`;
    this.hudScore.textContent = `Score: ${this.sim.score}`;

    this.syncToolDockState();
  }
}
