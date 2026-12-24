import { CONCEPTS, TUTORIAL_STEPS } from './data';
import type { AudioController } from './audio';
import type { Simulation } from './simulation';
import type {
  ConceptId,
  CrisisEvent,
  SectorId,
  SimulationSnapshot,
  SinkId,
} from './types';

export class UIController {
  private sim: Simulation;
  private audio: AudioController;

  private titleOverlay: HTMLElement;
  private hudTop: HTMLElement;
  private hudBottom: HTMLElement;
  private modalLayer: HTMLElement;
  private modalCard: HTMLElement;
  private toastBanner: HTMLElement;

  private statYear: HTMLElement;
  private statWarming: HTMLElement;
  private statNetFlow: HTMLElement;
  private netZeroChip: HTMLElement;
  private statBudget: HTMLElement;
  private btnGrants: HTMLButtonElement;
  private grantCountBadge: HTMLElement;
  private btnPause: HTMLButtonElement;
  private btnSpeed1x: HTMLButtonElement;
  private btnSpeed2x: HTMLButtonElement;
  private btnGlossary: HTMLButtonElement;
  private btnMute: HTMLButtonElement;

  private totalInflowLabel: HTMLElement;
  private totalOutflowLabel: HTMLElement;
  private faucetCardsEl: HTMLElement;
  private drainCardsEl: HTMLElement;

  private activeModal: 'none' | 'tutorial' | 'concept' | 'grants' | 'crisis' | 'glossary' | 'debrief' = 'none';
  private tutorialIndex = 0;
  private pendingConcepts: ConceptId[] = [];
  private activeCrisis: CrisisEvent | null = null;
  private toastTimer: number | null = null;

  constructor(sim: Simulation, audio: AudioController) {
    this.sim = sim;
    this.audio = audio;

    this.titleOverlay = document.getElementById('title-overlay')!;
    this.hudTop = document.getElementById('hud-top')!;
    this.hudBottom = document.getElementById('hud-bottom')!;
    this.modalLayer = document.getElementById('modal-layer')!;
    this.modalCard = document.getElementById('modal-card')!;
    this.toastBanner = document.getElementById('toast-banner')!;

    this.statYear = document.getElementById('stat-year')!;
    this.statWarming = document.getElementById('stat-warming')!;
    this.statNetFlow = document.getElementById('stat-netflow')!;
    this.netZeroChip = document.getElementById('netzero-chip')!;
    this.statBudget = document.getElementById('stat-budget')!;
    this.btnGrants = document.getElementById('btn-grants') as HTMLButtonElement;
    this.grantCountBadge = document.getElementById('grant-count-badge')!;
    this.btnPause = document.getElementById('btn-pause') as HTMLButtonElement;
    this.btnSpeed1x = document.getElementById('btn-speed-1x') as HTMLButtonElement;
    this.btnSpeed2x = document.getElementById('btn-speed-2x') as HTMLButtonElement;
    this.btnGlossary = document.getElementById('btn-glossary') as HTMLButtonElement;
    this.btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

    this.totalInflowLabel = document.getElementById('total-inflow-label')!;
    this.totalOutflowLabel = document.getElementById('total-outflow-label')!;
    this.faucetCardsEl = document.getElementById('faucet-cards')!;
    this.drainCardsEl = document.getElementById('drain-cards')!;

    this.bindStaticButtons();
    this.bindSimEvents();
    this.buildControlCards();
    this.renderSnapshot(this.sim.getSnapshot());
    this.updateMuteLabel();
  }

  private bindStaticButtons(): void {
    document.getElementById('btn-start-game')?.addEventListener('click', () => {
      this.startFromTitle(true);
    });
    document.getElementById('btn-start-skip-tut')?.addEventListener('click', () => {
      this.startFromTitle(false);
    });

    this.btnPause.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.sim.setSpeed(0);
    });
    this.btnSpeed1x.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.sim.setSpeed(1);
    });
    this.btnSpeed2x.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.sim.setSpeed(2);
    });
    this.btnGrants.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.openGrantsModal();
    });
    this.btnGlossary.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.openGlossaryModal();
    });
    this.btnMute.addEventListener('click', () => {
      this.audio.toggleMute();
      this.updateMuteLabel();
    });
  }

  private bindSimEvents(): void {
    this.sim.on('update', (snap) => this.renderSnapshot(snap));
    this.sim.on('toast', (msg) => this.showToast(msg));
    this.sim.on('flowChanged', () => this.audio.playSfx('water', { volume: 0.55 }));
    this.sim.on('netZeroReached', () => {
      this.audio.playSfx('net_zero', { volume: 0.8 });
      this.showToast('NET ZERO REACHED! Water level is now held steady.');
    });
    this.sim.on('grantEarned', (reason) => {
      this.audio.playSfx('grant', { volume: 0.8 });
      this.showToast(`Tech Grant Ready: ${reason}`);
    });
    this.sim.on('warningPulse', () => {
      this.audio.playSfx('warning', { volume: 0.45 });
    });
    this.sim.on('concept', (id) => {
      if (this.activeModal === 'none') {
        this.openConceptModal(id);
      } else if (!this.pendingConcepts.includes(id)) {
        this.pendingConcepts.push(id);
      }
    });
    this.sim.on('crisis', (ev) => {
      this.audio.playSfx('crisis', { volume: 0.72 });
      this.openCrisisModal(ev);
    });
    this.sim.on('gameover', (snap) => {
      if (snap.outcome === 'overflow') {
        this.audio.playSfx('lose', { volume: 0.8 });
      } else {
        this.audio.playSfx('win', { volume: 0.8 });
      }
      this.openDebriefModal(snap);
    });
  }

  startFromTitle(withTutorial: boolean): void {
    this.audio.unlockAndStartBgm();
    this.audio.playSfx('click');
    this.titleOverlay.classList.add('hidden');
    this.hudTop.classList.remove('hidden');
    this.hudBottom.classList.remove('hidden');
    this.pendingConcepts = [];
    this.activeCrisis = null;
    this.closeModal();
    this.sim.startPlaying();

    if (withTutorial) {
      this.tutorialIndex = 0;
      this.openTutorialStep();
    }
  }

  showTitle(): void {
    this.closeModal();
    this.hudTop.classList.add('hidden');
    this.hudBottom.classList.add('hidden');
    this.titleOverlay.classList.remove('hidden');
  }

  private updateMuteLabel(): void {
    this.btnMute.textContent = this.audio.isMuted() ? 'Muted' : 'Sound';
  }

  private buildControlCards(): void {
    const snap = this.sim.getSnapshot();

    // Faucet sector cards
    this.faucetCardsEl.innerHTML = '';
    (['coal', 'industry', 'transport'] as SectorId[]).forEach((id) => {
      const s = snap.sectors[id];
      const card = document.createElement('div');
      card.className = 'sector-card';
      card.id = `card-sector-${id}`;
      card.innerHTML = `
        <div class="sector-top">
          <img class="sector-icon" src="${s.iconPath}" alt="${s.name}" />
          <div class="sector-meta">
            <div class="sector-name">${s.name}</div>
            <div class="sector-val" id="val-sector-${id}">${s.flow.toFixed(1)} Gt/yr</div>
          </div>
        </div>
        <div class="sector-actions">
          <button type="button" class="btn-step cut" id="btn-cut-${id}">Cut (-${s.cutCost}Cr)</button>
          <button type="button" class="btn-step raise" id="btn-raise-${id}" title="Increase output (+4Cr)">+</button>
        </div>
      `;
      this.faucetCardsEl.appendChild(card);

      document.getElementById(`btn-cut-${id}`)?.addEventListener('click', () => {
        if (this.sim.cutSector(id)) {
          this.audio.playSfx('click');
        }
      });
      document.getElementById(`btn-raise-${id}`)?.addEventListener('click', () => {
        if (this.sim.raiseSector(id)) {
          this.audio.playSfx('click');
        }
      });
    });

    // Drain sink cards
    this.drainCardsEl.innerHTML = '';
    (['forest', 'dac'] as SinkId[]).forEach((id) => {
      const s = snap.sinks[id];
      const card = document.createElement('div');
      card.className = 'sector-card';
      card.id = `card-sink-${id}`;
      card.innerHTML = `
        <div class="sector-top">
          <img class="sector-icon" src="${s.iconPath}" alt="${s.name}" />
          <div class="sector-meta">
            <div class="sector-name">${s.name}</div>
            <div class="sector-val" id="val-sink-${id}">${s.capacity.toFixed(1)} Gt/yr</div>
          </div>
        </div>
        <div class="sector-actions">
          <button type="button" class="btn-step boost" id="btn-expand-${id}">Expand (-${s.expandCost}Cr)</button>
        </div>
      `;
      this.drainCardsEl.appendChild(card);

      document.getElementById(`btn-expand-${id}`)?.addEventListener('click', () => {
        if (this.sim.expandSink(id)) {
          this.audio.playSfx('click');
        }
      });
    });
  }

  private renderSnapshot(snap: SimulationSnapshot): void {
    this.statYear.textContent = `${snap.year} / ${snap.endYear}`;

    this.statWarming.textContent = `${snap.warmingC.toFixed(2)}°C`;
    this.statWarming.className =
      'stat-val ' + (snap.warmingC >= 1.85 ? 'danger' : snap.warmingC >= 1.45 ? 'warn' : 'safe');

    const sign = snap.netFlowGt > 0 ? '+' : '';
    this.statNetFlow.textContent = `${sign}${snap.netFlowGt.toFixed(1)} Gt/yr`;
    this.statNetFlow.className =
      'stat-val ' +
      (snap.isNetZero || snap.isNetNegative ? 'netzero' : snap.netFlowGt > 12 ? 'danger' : 'warn');

    this.netZeroChip.classList.toggle('hidden', !snap.isNetZero);

    this.statBudget.textContent = `${snap.budget} Cr`;
    this.grantCountBadge.textContent = `(${snap.grantTokens})`;
    this.btnGrants.classList.toggle('grant-ready', snap.grantTokens > 0);

    this.btnPause.classList.toggle('active', snap.speed === 0);
    this.btnSpeed1x.classList.toggle('active', snap.speed === 1);
    this.btnSpeed2x.classList.toggle('active', snap.speed === 2);

    this.totalInflowLabel.textContent = `+${snap.inflowGt.toFixed(1)} Gt/yr`;
    this.totalOutflowLabel.textContent = `-${snap.outflowGt.toFixed(1)} Gt/yr`;

    // Update sector controls
    (['coal', 'industry', 'transport'] as SectorId[]).forEach((id) => {
      const s = snap.sectors[id];
      const eff = (s.flow * s.efficiencyMult).toFixed(1);
      const valEl = document.getElementById(`val-sector-${id}`);
      if (valEl) valEl.textContent = `${eff} Gt/yr`;

      const cutBtn = document.getElementById(`btn-cut-${id}`) as HTMLButtonElement | null;
      if (cutBtn) {
        cutBtn.textContent = s.flow <= s.minFlow ? 'Zero!' : `Cut (-${s.cutCost}Cr)`;
        cutBtn.disabled = s.flow <= s.minFlow || snap.budget < s.cutCost || snap.screen !== 'playing';
      }
      const raiseBtn = document.getElementById(`btn-raise-${id}`) as HTMLButtonElement | null;
      if (raiseBtn) {
        raiseBtn.disabled = s.flow >= s.maxFlow || snap.screen !== 'playing';
      }
    });

    // Update sink controls
    (['forest', 'dac'] as SinkId[]).forEach((id) => {
      const s = snap.sinks[id];
      const eff = (s.capacity * s.boostMult).toFixed(1);
      const valEl = document.getElementById(`val-sink-${id}`);
      if (valEl) valEl.textContent = `${eff} Gt/yr`;

      const expBtn = document.getElementById(`btn-expand-${id}`) as HTMLButtonElement | null;
      if (expBtn) {
        expBtn.textContent = s.capacity >= s.maxCapacity ? 'Maxed' : `Expand (-${s.expandCost}Cr)`;
        expBtn.disabled = s.capacity >= s.maxCapacity || snap.budget < s.expandCost || snap.screen !== 'playing';
      }
    });
  }

  private showToast(msg: string): void {
    this.toastBanner.textContent = msg;
    this.toastBanner.classList.add('visible');
    if (this.toastTimer !== null) window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.toastBanner.classList.remove('visible');
    }, 3400);
  }

  private openModalShell(kind: typeof this.activeModal, extraClass = ''): void {
    this.activeModal = kind;
    this.sim.setModalPaused(true);
    this.modalLayer.className = 'modal-layer' + (kind === 'tutorial' ? ' tutorial-mode' : '');
    this.modalCard.className = 'modal-card' + (extraClass ? ` ${extraClass}` : '');
  }

  private closeModal(): void {
    this.activeModal = 'none';
    this.modalLayer.classList.add('hidden');
    this.clearHighlights();
    this.sim.setModalPaused(false);

    // Pop any queued concept dialogue
    if (this.pendingConcepts.length > 0 && this.sim.screen === 'playing') {
      const next = this.pendingConcepts.shift()!;
      this.openConceptModal(next);
    }
  }

  private clearHighlights(): void {
    document.querySelectorAll('.sector-card.highlight').forEach((el) => el.classList.remove('highlight'));
  }

  private openTutorialStep(): void {
    const step = TUTORIAL_STEPS[this.tutorialIndex];
    this.openModalShell('tutorial');
    this.clearHighlights();

    if (step.highlight === 'faucet') {
      document.querySelectorAll('#faucet-cards .sector-card').forEach((el) => el.classList.add('highlight'));
    } else if (step.highlight === 'drain') {
      document.querySelectorAll('#drain-cards .sector-card').forEach((el) => el.classList.add('highlight'));
    }

    const isLast = this.tutorialIndex === TUTORIAL_STEPS.length - 1;
    this.modalCard.innerHTML = `
      <div class="modal-tag">${step.tag}</div>
      <h2 class="modal-title">${step.title}</h2>
      <p class="modal-body">${step.body}</p>
      <div class="modal-callout">${step.callout}</div>
      <div class="modal-actions">
        <button id="tut-skip" class="btn-secondary" type="button">Skip</button>
        ${this.tutorialIndex > 0 ? '<button id="tut-back" class="btn-secondary" type="button">Back</button>' : ''}
        <button id="tut-next" class="btn-primary" type="button">${isLast ? 'Start Managing!' : 'Next'}</button>
      </div>
    `;

    document.getElementById('tut-skip')?.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.closeModal();
    });
    document.getElementById('tut-back')?.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.tutorialIndex = Math.max(0, this.tutorialIndex - 1);
      this.openTutorialStep();
    });
    document.getElementById('tut-next')?.addEventListener('click', () => {
      this.audio.playSfx('click');
      if (isLast) {
        this.closeModal();
      } else {
        this.tutorialIndex += 1;
        this.openTutorialStep();
      }
    });
  }

  private openConceptModal(id: ConceptId): void {
    const c = CONCEPTS[id];
    if (!c) return;
    this.openModalShell('concept');
    this.modalCard.innerHTML = `
      <div class="modal-tag">${c.tag}</div>
      <h2 class="modal-title">${c.term}</h2>
      <p class="modal-body">${c.explanation}</p>
      <div class="modal-callout"><strong>Real-World Connection:</strong> ${c.realWorld}</div>
      <div class="modal-actions">
        <button id="concept-ok" class="btn-primary" type="button">Got It!</button>
      </div>
    `;
    document.getElementById('concept-ok')?.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.closeModal();
    });
  }

  private openGrantsModal(): void {
    const snap = this.sim.getSnapshot();
    this.openModalShell('grants', 'grant-card');

    const rows = this.sim.grants
      .map((g) => {
        const canUnlock = !g.unlocked && snap.grantTokens > 0;
        const badge = g.unlocked ? 'UNLOCKED' : canUnlock ? 'UNLOCK (1)' : 'LOCKED';
        return `
          <button type="button" class="choice-btn ${g.unlocked ? 'unlocked' : ''}" data-grant-id="${g.id}" ${
          canUnlock ? '' : 'disabled'
        }>
            <div>
              <div class="choice-title">${g.title}</div>
              <div class="choice-desc">${g.summary}</div>
            </div>
            <span class="choice-badge">${badge}</span>
          </button>
        `;
      })
      .join('');

    this.modalCard.innerHTML = `
      <div class="modal-tag">Tech Unlock Grants • Available Tokens: ${snap.grantTokens}</div>
      <h2 class="modal-title">Climate Innovation Grants</h2>
      <p class="modal-body">Earn permanent efficiency and drain upgrades as you hit decade milestones or reach Net Zero!</p>
      <div class="choice-list">${rows}</div>
      <div class="modal-actions">
        <button id="grants-close" class="btn-secondary" type="button">Close</button>
      </div>
    `;

    this.modalCard.querySelectorAll<HTMLButtonElement>('[data-grant-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const gid = btn.dataset.grantId as Parameters<Simulation['unlockGrant']>[0];
        if (this.sim.unlockGrant(gid)) {
          this.audio.playSfx('grant', { volume: 0.85 });
          this.closeModal();
        }
      });
    });

    document.getElementById('grants-close')?.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.closeModal();
    });
  }

  private openCrisisModal(ev: CrisisEvent): void {
    this.activeCrisis = ev;
    const snap = this.sim.getSnapshot();
    this.openModalShell('crisis', 'crisis-card');

    const optHtml = ev.options
      .map((opt, idx) => {
        const affordable = snap.budget >= opt.budgetCost;
        const costText = opt.budgetCost > 0 ? `-${opt.budgetCost} Cr` : 'Free (0 Cr)';
        return `
          <button type="button" class="choice-btn" data-crisis-opt="${idx}" ${affordable ? '' : 'disabled'}>
            <div>
              <div class="choice-title">${opt.label}</div>
              <div class="choice-desc">${opt.description}</div>
            </div>
            <span class="choice-badge">${costText}</span>
          </button>
        `;
      })
      .join('');

    this.modalCard.innerHTML = `
      <div class="modal-tag">${ev.badge}</div>
      <h2 class="modal-title">${ev.title}</h2>
      <p class="modal-body">${ev.description}</p>
      <div class="modal-callout"><strong>Science Note:</strong> ${ev.educationalNote}</div>
      <div class="choice-list">${optHtml}</div>
    `;

    this.modalCard.querySelectorAll<HTMLButtonElement>('[data-crisis-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.crisisOpt) as 0 | 1;
        if (this.activeCrisis && this.sim.resolveCrisisOption(this.activeCrisis, idx)) {
          this.audio.playSfx('click');
          this.activeCrisis = null;
          this.closeModal();
        }
      });
    });
  }

  private openGlossaryModal(): void {
    this.openModalShell('glossary');
    const items = this.sim
      .getAllConcepts()
      .map(
        (c) => `
        <div class="glossary-item">
          <div class="glossary-term">${c.term}</div>
          <div class="glossary-def">${c.explanation}</div>
        </div>
      `
      )
      .join('');

    this.modalCard.innerHTML = `
      <div class="modal-tag">K-12 Climate Systems Reference</div>
      <h2 class="modal-title">Climate Bathtub Glossary</h2>
      <div>${items}</div>
      <div class="modal-actions" style="margin-top: 14px;">
        <button id="glossary-close" class="btn-primary" type="button">Back to Sim</button>
      </div>
    `;
    document.getElementById('glossary-close')?.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.closeModal();
    });
  }

  private openDebriefModal(snap: SimulationSnapshot): void {
    const isLoss = snap.outcome === 'overflow';
    this.openModalShell('debrief', isLoss ? 'crisis-card' : 'grant-card');

    let heading = 'Climate Stabilized!';
    let summary =
      'You managed Earth\'s carbon bathtub through 2100 without overflowing the critical warming rim.';
    if (snap.outcome === 'paris_champion') {
      heading = 'Paris Rim Champion (≤ 1.5°C)!';
      summary =
        'Outstanding modeling! You turned down fossil faucets early and expanded carbon drains to hold global warming below the 1.5°C Paris threshold through 2100.';
    } else if (snap.outcome === 'stabilized') {
      heading = 'Warming Stabilized (< 2.0°C)!';
      summary =
        'Great job! You balanced the bathtub below the 2.0°C danger rim. Cutting fossil emissions even earlier next time can help stay under 1.5°C!';
    } else if (snap.outcome === 'narrow_recovery') {
      heading = 'Narrow Recovery (< 2.5°C)';
      summary =
        'You avoided a full 2.5°C overflow, though warming ran high. Try cutting Coal & Industry earlier and unlocking Tech Grants sooner!';
    } else {
      heading = 'Bathtub Overflowed (2.5°C)!';
      summary =
        'Cumulative emissions filled the atmospheric bathtub past the 2.5°C tipping rim. Remember: even slowing the faucet still adds water until Inflow equals Outflow (Net Zero)!';
    }

    this.modalCard.innerHTML = `
      <div class="modal-tag">${isLoss ? 'Simulation Ended • Overflow' : 'Year 2100 Reached • Debrief'}</div>
      <h2 class="modal-title">${heading}</h2>
      <p class="modal-body">${summary}</p>
      <div class="debrief-grid">
        <div class="debrief-stat">
          <div class="stat-label">Final Warming</div>
          <div class="stat-val ${snap.warmingC >= 2.0 ? 'danger' : snap.warmingC >= 1.5 ? 'warn' : 'netzero'}">${snap.warmingC.toFixed(2)}°C</div>
        </div>
        <div class="debrief-stat">
          <div class="stat-label">Peak Warming</div>
          <div class="stat-val">${snap.peakWarmingC.toFixed(2)}°C</div>
        </div>
        <div class="debrief-stat">
          <div class="stat-label">Net Zero Year</div>
          <div class="stat-val">${snap.firstNetZeroYear ?? 'Not Reached'}</div>
        </div>
        <div class="debrief-stat">
          <div class="stat-label">Score</div>
          <div class="stat-val safe">${snap.score}</div>
        </div>
      </div>
      <div class="modal-callout">
        <strong>Key Takeaway:</strong> Warming depends on <em>total water in the tub</em> (cumulative carbon). Reaching <strong>Net Zero</strong> stops the water from rising; going <strong>Net Negative</strong> slowly drains it back down.
      </div>
      <div class="modal-actions">
        <button id="debrief-replay" class="btn-primary" type="button">Play Again</button>
      </div>
    `;

    document.getElementById('debrief-replay')?.addEventListener('click', () => {
      this.startFromTitle(false);
    });
  }
}
