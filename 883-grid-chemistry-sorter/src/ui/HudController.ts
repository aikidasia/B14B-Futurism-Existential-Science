import {
  CHEMISTRIES,
  CHEMISTRY_BY_ID,
  GLOSSARY,
} from '../data/chemistries';
import type {
  ActivePodInfo,
  BlackoutScenario,
  ChemistryDef,
  ChemistryId,
  GameStateSnapshot,
} from '../types';

export interface HudActions {
  onStartGame: () => void;
  onSkipTutorial: () => void;
  onTutorialNext: () => void;
  onToggleMute: () => void;
  onOpenLab: () => void;
  onOpenGlossary: () => void;
  onCloseModal: () => void;
  onUnlockChemistry: (chemId: ChemistryId) => void;
  onTryBlackoutSwap: (chemId: ChemistryId) => void;
  onFinishBlackout: () => void;
  onRestartGame: () => void;
}

export class HudController {
  private root: HTMLElement;
  private actions: HudActions;

  private hudTopEl!: HTMLDivElement;
  private telemetryEl!: HTMLDivElement;
  private toastEl!: HTMLDivElement;
  private tutorialEl!: HTMLDivElement;
  private modalHostEl!: HTMLDivElement;
  private toastTimeout: number | null = null;

  private isCoarsePointer = false;
  private isMuted = false;

  // Blackout UI state
  private activeBlackout: BlackoutScenario | null = null;
  private blackoutTriedWrong = new Set<ChemistryId>();
  private blackoutRestored = false;
  private blackoutMeterPct = 8;
  private blackoutFeedback = '';
  private blackoutFeedbackType: 'neutral' | 'wrong' | 'right' = 'neutral';

  constructor(root: HTMLElement, actions: HudActions) {
    this.root = root;
    this.actions = actions;
    this.isCoarsePointer =
      typeof window !== 'undefined' &&
      Boolean(window.matchMedia?.('(pointer: coarse)')?.matches);

    this.root.innerHTML = '';

    this.hudTopEl = document.createElement('div');
    this.hudTopEl.className = 'hud-top';
    this.hudTopEl.style.display = 'none';

    this.telemetryEl = document.createElement('div');
    this.telemetryEl.className = 'telemetry-bar';
    this.telemetryEl.style.display = 'none';

    this.toastEl = document.createElement('div');
    this.toastEl.className = 'sort-toast';

    this.tutorialEl = document.createElement('div');
    this.tutorialEl.className = 'tutorial-card interactive';
    this.tutorialEl.style.display = 'none';
    this.tutorialEl.addEventListener('pointerdown', (e) => e.stopPropagation());

    this.modalHostEl = document.createElement('div');

    this.root.append(
      this.hudTopEl,
      this.telemetryEl,
      this.toastEl,
      this.tutorialEl,
      this.modalHostEl,
    );
  }

  setMuted(muted: boolean): void {
    this.isMuted = muted;
  }

  renderHud(state: GameStateSnapshot, leadingPod: ActivePodInfo | null): void {
    const showHud = state.screen === 'playing';
    this.hudTopEl.style.display = showHud ? 'flex' : 'none';
    this.telemetryEl.style.display =
      showHud && (state.phase === 'conveyor' || state.phase === 'tutorial') ? 'grid' : 'none';

    if (!showHud) return;

    const nextLocked = CHEMISTRIES.find((c) => !state.unlockedChemistries.includes(c.id));
    const canUnlockNow = Boolean(nextLocked && state.blueprintPoints >= nextLocked.unlockCostBp);
    const windWarn = state.windCalmCountdown <= 2 && state.unlockedChemistries.length >= 3;

    this.hudTopEl.innerHTML = `
      <div class="hud-stats">
        <div class="stat-chip">
          <span class="label">Score</span>
          <span class="value">${state.score}</span>
        </div>
        <div class="stat-chip bp">
          <span class="label">Blueprint BP</span>
          <span class="value">${state.blueprintPoints}</span>
        </div>
        <div class="stat-chip lives ${state.lives <= 1 ? 'low' : ''}">
          <span class="label">Grid</span>
          <span class="value">${'⚡'.repeat(Math.max(0, state.lives))}${'·'.repeat(Math.max(0, state.maxLives - state.lives))}</span>
        </div>
        <div class="stat-chip wind ${windWarn ? 'warning' : ''}">
          <span class="label">Wind</span>
          <span class="value">${windWarn ? 'LULL SOON!' : 'Steady'}</span>
        </div>
      </div>
      <div class="hud-actions">
        <button class="btn btn-sm ${canUnlockNow ? 'btn-amber' : ''}" data-action="lab">
          ${canUnlockNow ? '★ Unlock!' : 'Lab'}
        </button>
        <button class="btn btn-sm" data-action="glossary">Guide</button>
        <button class="btn btn-sm" data-action="mute" aria-label="Toggle Mute">
          ${this.isMuted ? '🔇' : '🔊'}
        </button>
      </div>
    `;

    this.hudTopEl.querySelector('[data-action="lab"]')?.addEventListener('click', () => {
      this.actions.onOpenLab();
    });
    this.hudTopEl.querySelector('[data-action="glossary"]')?.addEventListener('click', () => {
      this.actions.onOpenGlossary();
    });
    this.hudTopEl.querySelector('[data-action="mute"]')?.addEventListener('click', () => {
      this.actions.onToggleMute();
    });

    this.renderTelemetry(leadingPod);
  }

  private renderTelemetry(leadingPod: ActivePodInfo | null): void {
    if (!leadingPod) {
      this.telemetryEl.innerHTML = `
        <div class="telemetry-left">
          <div class="telemetry-kicker">Conveyor Scanner</div>
          <div class="telemetry-title">Awaiting Next Storage Mission…</div>
          <div class="telemetry-desc">${
            this.isCoarsePointer
              ? 'Tap any unlocked battery bin below to swing its sorter gate open.'
              : 'Click a bin or press 1–5 / Arrow keys to switch gates. Press Space to boost pod.'
          }</div>
        </div>
        <div class="telemetry-gauges">
          ${this.gaugeHtml('Energy Density', '—', 0, '#38bdf8')}
          ${this.gaugeHtml('Low Cycle Cost', '—', 0, '#14b8a6')}
          ${this.gaugeHtml('Abundance', '—', 0, '#22c55e')}
          ${this.gaugeHtml('Duration', '—', 0, '#f59e0b')}
        </div>
      `;
      return;
    }

    const m = leadingPod.mission;
    this.telemetryEl.innerHTML = `
      <div class="telemetry-left">
        <div class="telemetry-kicker">Incoming Mission Pod</div>
        <div class="telemetry-title">${m.title}</div>
        <div class="telemetry-desc">${m.description}</div>
      </div>
      <div class="telemetry-gauges">
        ${this.gaugeHtml('Energy Density', m.energyDensityNeed >= 80 ? 'High' : m.energyDensityNeed >= 50 ? 'Mid' : 'Low', m.energyDensityNeed, '#38bdf8')}
        ${this.gaugeHtml('Low Cycle Cost', m.cycleCostNeed >= 80 ? 'Budget' : 'Standard', m.cycleCostNeed, '#14b8a6')}
        ${this.gaugeHtml('Abundance', m.abundanceNeed >= 85 ? 'Very High' : 'Moderate', m.abundanceNeed, '#22c55e')}
        ${this.gaugeHtml('Duration', m.durationDisplay, m.durationNeed, '#f59e0b')}
      </div>
    `;
  }

  private gaugeHtml(label: string, valText: string, pct: number, color: string): string {
    return `
      <div class="gauge-row">
        <div class="gauge-head">
          <span class="g-name">${label}</span>
          <span class="g-val">${valText}</span>
        </div>
        <div class="gauge-track">
          <div class="gauge-fill" style="width:${pct}%; background:${color};"></div>
        </div>
      </div>
    `;
  }

  showToast(message: string, good: boolean): void {
    if (this.toastTimeout !== null) {
      window.clearTimeout(this.toastTimeout);
    }
    this.toastEl.textContent = message;
    this.toastEl.className = `sort-toast visible ${good ? 'good' : 'bad'}`;
    this.toastTimeout = window.setTimeout(() => {
      this.toastEl.classList.remove('visible');
    }, 3200);
  }

  renderTutorial(step: number | null): void {
    if (step === null) {
      this.tutorialEl.style.display = 'none';
      return;
    }

    this.tutorialEl.style.display = 'flex';
    const inputTip = this.isCoarsePointer
      ? 'Tap the <strong>Lithium-Ion (1)</strong> bin'
      : 'Click <strong>Lithium-Ion (1)</strong> or press key <strong>1</strong>';

    if (step === 1) {
      this.tutorialEl.innerHTML = `
        <div class="tutorial-header">
          <span class="tutorial-step-badge">TUTORIAL · STEP 1 / 3</span>
          <button class="btn btn-sm" data-action="skip">Skip</button>
        </div>
        <div class="tutorial-body">
          Welcome, Energy Architect! Look at the <strong>Incoming Mission Pod</strong> scanner above:
          a <strong>Long-Range EV Sedan</strong> needs high <strong>Energy Density</strong> (lots of power in a light, compact pack) for <strong>2–4 hours</strong>.
        </div>
        <div class="tutorial-footer">
          <span style="font-size:12px;color:var(--text-muted);">No single battery fits every job!</span>
          <button class="btn btn-primary" data-action="next">Next: Aim Gate →</button>
        </div>
      `;
    } else if (step === 2) {
      this.tutorialEl.innerHTML = `
        <div class="tutorial-header">
          <span class="tutorial-step-badge">TUTORIAL · STEP 2 / 3</span>
          <button class="btn btn-sm" data-action="skip">Skip</button>
        </div>
        <div class="tutorial-body">
          ${inputTip} to swing its glowing diverter arm across the belt.
          Compare <strong>Lithium-Ion (Ultra-Light, 1–4 hrs)</strong> vs. <strong>Sodium-Ion (Low Cost, 2–6 hrs)</strong>!
        </div>
        <div class="tutorial-footer">
          <span style="font-size:12px;color:var(--accent-cyan);">Waiting for Gate 1 (Lithium-Ion)…</span>
          <button class="btn btn-primary" data-action="next">Select Gate 1</button>
        </div>
      `;
    } else {
      this.tutorialEl.innerHTML = `
        <div class="tutorial-header">
          <span class="tutorial-step-badge">TUTORIAL · STEP 3 / 3</span>
          <button class="btn btn-sm" data-action="skip">Skip</button>
        </div>
        <div class="tutorial-body">
          Awesome! Watch the EV pod glide into <strong>Lithium-Ion (1)</strong> to earn <strong>Blueprint Points (BP)</strong>.
          Spend BP to unlock grid-scale <strong>Pumped Hydro</strong>, <strong>Iron-Air</strong>, and <strong>Thermal Sand</strong>!
        </div>
        <div class="tutorial-footer">
          <span style="font-size:12px;color:var(--accent-emerald);">Sorting first mission pod…</span>
          <span></span>
        </div>
      `;
    }

    this.tutorialEl.querySelector('[data-action="skip"]')?.addEventListener('click', () => {
      this.actions.onSkipTutorial();
    });
    this.tutorialEl.querySelector('[data-action="next"]')?.addEventListener('click', () => {
      this.actions.onTutorialNext();
    });
  }

  showTitleOverlay(highScore: number): void {
    this.tutorialEl.style.display = 'none';
    this.modalHostEl.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-card title-card">
          <div class="title-badge">Climate &amp; Clean-Tech Simulation</div>
          <h1 class="title-heading">GRID CHEMISTRY SORTER</h1>
          <p class="title-sub">
            No single battery fits every job! Route EVs, city buses, and multi-day weather lulls to the ideal storage chemistry—and rescue the city grid when rolling wind lulls strike.
          </p>
          <div class="chem-preview-row">
            ${CHEMISTRIES.map(
              (c) => `
              <div class="chem-pill">
                <img src="${c.spritePath}" alt="${c.name}" />
                <span>${c.shortName}</span>
              </div>`,
            ).join('')}
          </div>
          ${
            highScore > 0
              ? `<div style="font-family:var(--font-mono);font-size:13px;color:var(--accent-cyan);">BEST ARCHITECT SCORE: ${highScore}</div>`
              : ''
          }
          <div style="display:flex;justify-content:center;gap:10px;margin-top:4px;">
            <button class="btn btn-primary" data-action="start" style="padding:12px 28px;font-size:16px;">
              Start Shift
            </button>
          </div>
        </div>
      </div>
    `;

    this.modalHostEl.querySelector('[data-action="start"]')?.addEventListener('click', () => {
      this.actions.onStartGame();
    });
  }

  showChemistryExplainer(chem: ChemistryDef, subtitle: string): void {
    this.modalHostEl.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-card">
          <div class="modal-header">
            <div>
              <div class="modal-kicker">${subtitle}</div>
              <h2 class="modal-title">${chem.name} (${chem.durationLabel})</h2>
            </div>
            <span class="tutorial-step-badge">KEY ${chem.keyNumber}</span>
          </div>
          <div class="explainer-hero">
            <img src="${chem.spritePath}" alt="${chem.name}" />
            <div>
              <div style="font-size:14.5px;line-height:1.42;margin-bottom:6px;">${chem.plainSummary}</div>
              <div style="font-size:12.5px;color:var(--accent-cyan);"><strong>Best For:</strong> ${chem.realWorldUse}</div>
            </div>
          </div>
          <div class="plain-box">
            <strong>Plain-Language Term — ${chem.keyTerm}:</strong> ${chem.keyTermDef}
          </div>
          <div style="display:flex;justify-content:flex-end;">
            <button class="btn btn-primary" data-action="close">Got It — Continue</button>
          </div>
        </div>
      </div>
    `;
    this.modalHostEl.querySelector('[data-action="close"]')?.addEventListener('click', () => {
      this.actions.onCloseModal();
    });
  }

  showLabModal(state: GameStateSnapshot): void {
    this.modalHostEl.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-card">
          <div class="modal-header">
            <div>
              <div class="modal-kicker">Blueprint Upgrade Lab</div>
              <h2 class="modal-title">Battery Portfolio (${state.blueprintPoints} BP)</h2>
            </div>
            <button class="btn btn-sm" data-action="close">Close</button>
          </div>
          <div class="lab-list">
            ${CHEMISTRIES.map((c) => {
              const unlocked = state.unlockedChemistries.includes(c.id);
              const canBuy = !unlocked && state.blueprintPoints >= c.unlockCostBp;
              return `
                <div class="lab-item">
                  <img src="${c.spritePath}" alt="${c.name}" />
                  <div class="lab-info">
                    <h4>${c.keyNumber}. ${c.name} <span style="color:${c.accentHex};font-family:var(--font-mono);font-size:12px;">· ${c.durationLabel}</span></h4>
                    <p>${c.plainSummary}</p>
                  </div>
                  <div>
                    ${
                      unlocked
                        ? `<span class="tutorial-step-badge" style="color:#4ade80;border-color:#4ade80;">ACTIVE</span>`
                        : `<button class="btn btn-sm ${canBuy ? 'btn-amber' : ''}" data-unlock="${c.id}" ${
                            canBuy ? '' : 'disabled'
                          }>${canBuy ? `Unlock ${c.unlockCostBp} BP` : `${c.unlockCostBp} BP`}</button>`
                    }
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;

    this.modalHostEl.querySelector('[data-action="close"]')?.addEventListener('click', () => {
      this.actions.onCloseModal();
    });
    this.modalHostEl.querySelectorAll<HTMLButtonElement>('[data-unlock]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.unlock as ChemistryId;
        this.actions.onUnlockChemistry(id);
      });
    });
  }

  showGlossaryModal(): void {
    this.modalHostEl.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-card">
          <div class="modal-header">
            <div>
              <div class="modal-kicker">K–12 Plain-Language Field Guide</div>
              <h2 class="modal-title">Energy Storage Terms</h2>
            </div>
            <button class="btn btn-sm" data-action="close">Close</button>
          </div>
          <div class="glossary-list">
            ${GLOSSARY.map(
              (g) => `
              <div class="glossary-item">
                <h4>${g.term}</h4>
                <p>${g.plainDefinition}</p>
                <p style="color:var(--accent-cyan);font-size:12px;">💡 ${g.realWorldTip}</p>
              </div>
            `,
            ).join('')}
          </div>
        </div>
      </div>
    `;
    this.modalHostEl.querySelector('[data-action="close"]')?.addEventListener('click', () => {
      this.actions.onCloseModal();
    });
  }

  startBlackoutModal(scenario: BlackoutScenario, unlocked: ChemistryId[]): void {
    this.activeBlackout = scenario;
    this.blackoutTriedWrong.clear();
    this.blackoutRestored = false;
    this.blackoutMeterPct = 8;
    this.blackoutFeedback =
      'Diagnose why the backup failed, then swap in a chemistry that can cover the full duration!';
    this.blackoutFeedbackType = 'neutral';
    this.renderBlackoutModal(unlocked);
  }

  updateBlackoutAttempt(
    chemId: ChemistryId,
    success: boolean,
    feedback: string,
    unlocked: ChemistryId[],
  ): void {
    if (!this.activeBlackout) return;
    if (success) {
      this.blackoutRestored = true;
      this.blackoutMeterPct = 100;
      this.blackoutFeedback = feedback;
      this.blackoutFeedbackType = 'right';
    } else {
      this.blackoutTriedWrong.add(chemId);
      this.blackoutMeterPct = Math.min(44, 18 + this.blackoutTriedWrong.size * 9);
      this.blackoutFeedback = feedback;
      this.blackoutFeedbackType = 'wrong';
    }
    this.renderBlackoutModal(unlocked);
  }

  private renderBlackoutModal(unlocked: ChemistryId[]): void {
    const s = this.activeBlackout;
    if (!s) return;
    const failedChem = CHEMISTRY_BY_ID[s.failedChemistry];

    this.modalHostEl.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-card blackout-card ${this.blackoutRestored ? 'restored' : ''}">
          <div class="modal-header">
            <div>
              <div class="modal-kicker" style="color:${this.blackoutRestored ? 'var(--accent-emerald)' : 'var(--accent-amber)'};">
                ${this.blackoutRestored ? 'GRID RESTORED · BACKUP ONLINE' : '⚠ ROLLING WIND LULL · BLACKOUT REPAIR'}
              </div>
              <h2 class="modal-title">${s.title}</h2>
            </div>
            <span class="tutorial-step-badge">${this.blackoutRestored ? 'ONLINE' : 'OFFLINE'}</span>
          </div>

          <div class="blackout-alert ${this.blackoutRestored ? 'restored' : ''}">
            <strong>Weather Event:</strong> ${s.weatherEvent}<br />
            <strong>Failure Diagnosis:</strong> ${s.failedSummary} (Installed: <strong>${failedChem.name}</strong>)<br />
            <strong>Grid Requirement:</strong> ${s.requiredDurationLabel}
          </div>

          <div class="power-meter-wrap">
            <div class="power-meter-head">
              <span>CITY GRID POWER METER</span>
              <span class="power-meter-pct">${this.blackoutMeterPct}%</span>
            </div>
            <div class="power-meter-track">
              <div class="power-meter-fill ${!this.blackoutRestored && this.blackoutMeterPct > 10 ? 'sputter' : ''}"
                   style="width:${this.blackoutMeterPct}%;"></div>
            </div>
          </div>

          <div class="diag-feedback ${this.blackoutFeedbackType}">
            ${this.blackoutFeedback}
          </div>

          <div class="swap-grid">
            ${unlocked
              .map((id) => {
                const c = CHEMISTRY_BY_ID[id];
                const isWrong = this.blackoutTriedWrong.has(id);
                const isRight = this.blackoutRestored && s.validSolutions.includes(id);
                return `
                  <button class="swap-option ${isWrong ? 'tried-wrong' : ''} ${isRight ? 'tried-right' : ''}"
                          data-swap="${id}" ${this.blackoutRestored || isWrong ? 'disabled' : ''}>
                    <img src="${c.spritePath}" alt="${c.name}" />
                    <span class="s-name">${c.name}</span>
                    <span class="s-dur">${c.durationLabel}</span>
                  </button>
                `;
              })
              .join('')}
          </div>

          ${
            this.blackoutRestored
              ? `<div style="display:flex;justify-content:flex-end;">
                   <button class="btn btn-emerald" data-action="finish-blackout">
                     Grid Restored! +${s.rewardBp} BP →
                   </button>
                 </div>`
              : ''
          }
        </div>
      </div>
    `;

    this.modalHostEl.querySelectorAll<HTMLButtonElement>('[data-swap]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.swap as ChemistryId;
        this.actions.onTryBlackoutSwap(id);
      });
    });

    this.modalHostEl
      .querySelector('[data-action="finish-blackout"]')
      ?.addEventListener('click', () => {
        this.activeBlackout = null;
        this.actions.onFinishBlackout();
      });
  }

  showGameOverModal(state: GameStateSnapshot): void {
    this.tutorialEl.style.display = 'none';
    this.modalHostEl.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-card title-card">
          <div class="title-badge">Shift Summary</div>
          <h2 class="modal-title" style="font-size:30px;">GRID SHIFT COMPLETE</h2>
          <p class="title-sub">
            Great work balancing short-duration EV packs and long-duration grid storage!
          </p>
          <div class="hud-stats" style="justify-content:center;">
            <div class="stat-chip"><span class="label">Score</span><span class="value">${state.score}</span></div>
            <div class="stat-chip bp"><span class="label">Best</span><span class="value">${state.highScore}</span></div>
            <div class="stat-chip"><span class="label">Sorted</span><span class="value">${state.sortedCount}</span></div>
            <div class="stat-chip"><span class="label">Repairs</span><span class="value">${state.blackoutsFixed}</span></div>
          </div>
          <div class="plain-box" style="text-align:left;">
            <strong>Key Takeaway:</strong> Lightweight Lithium-Ion powers EVs &amp; phones, abundant Sodium-Ion powers budget city transit, Pumped Hydro shifts daily solar, and 100-hour Iron-Air &amp; Thermal Sand carry whole cities through winter wind lulls!
          </div>
          <div style="display:flex;justify-content:center;margin-top:4px;">
            <button class="btn btn-primary" data-action="restart" style="padding:12px 26px;font-size:15px;">
              Play Again
            </button>
          </div>
        </div>
      </div>
    `;
    this.modalHostEl.querySelector('[data-action="restart"]')?.addEventListener('click', () => {
      this.actions.onRestartGame();
    });
  }

  clearModal(): void {
    this.modalHostEl.innerHTML = '';
  }
}
