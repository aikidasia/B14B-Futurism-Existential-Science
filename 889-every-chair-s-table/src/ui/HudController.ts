import type { SoundController } from '../audio';
import {
  COMPACT_POLICIES,
  DIGNITY_GOAL_PCT,
  GLOSSARY,
  STAKEHOLDER_ORDER,
  STAKEHOLDERS,
  TRUST_GOAL_PCT,
  TUTORIAL_STEPS,
} from '../data/scenario';
import type { GameState } from '../state';
import type { StakeholderId } from '../types';

export class HudController {
  private root: HTMLElement;
  private state: GameState;
  private sound: SoundController;
  private isCoarsePointer: boolean;

  constructor(root: HTMLElement, state: GameState, sound: SoundController) {
    this.root = root;
    this.state = state;
    this.sound = sound;
    this.isCoarsePointer =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(pointer: coarse)').matches;

    this.state.on('change', () => this.render());
    this.render();
  }

  public render(): void {
    const snap = this.state.getSnapshot();

    // Title screen overlay
    if (snap.screen === 'title') {
      const hint = this.isCoarsePointer
        ? 'Tap chairs & sliders to explore every perspective'
        : 'Click chairs around the table (or press 1, 2, 3) to shift perspectives';

      this.root.innerHTML = `
        <div id="title-overlay">
          <div class="title-card interactive">
            <div class="title-eyebrow">Suncrest Valley • Water Rights Empathy Lab</div>
            <h1>Every Chair's Table</h1>
            <p class="title-subtitle">
              A summer drought has shrunk the valley river. Step sequentially into each neighbor's chair,
              feel their real resource limits, and design a Win-Win Water Compact that protects everyone's dignity.
            </p>
            <div class="title-portraits">
              <div class="title-portrait-chip">
                <img src="assets/sprites/portrait_farmer.png" alt="Lead Farmer" />
                <span>Lead Farmer</span>
              </div>
              <div class="title-portrait-chip">
                <img src="assets/sprites/portrait_steward.png" alt="River Steward" />
                <span>River Steward</span>
              </div>
              <div class="title-portrait-chip">
                <img src="assets/sprites/portrait_neighbor.png" alt="Downstream Neighbor" />
                <span>Village</span>
              </div>
            </div>
            <button id="btn-start" class="btn btn-primary title-cta" type="button">
              Begin Journey
            </button>
            <div class="title-hint">${hint}</div>
          </div>
        </div>
      `;

      const startBtn = this.root.querySelector<HTMLButtonElement>('#btn-start');
      startBtn?.addEventListener('click', () => {
        this.sound.unlockAndStartBgm();
        this.state.startGame();
      });
      return;
    }

    // Playing or Signed UI
    const m = snap.metrics;
    const doneCount = this.state.completedChairs.size;
    const objectiveText =
      this.state.treatySigned
        ? 'Compact Signed!'
        : doneCount < 3
        ? `Chairs Heard: ${doneCount} / 3`
        : 'Draft Win-Win Compact';

    const muteLabel = this.sound.isMuted() ? 'Sound: Off' : 'Sound: On';

    this.root.innerHTML = `
      <div id="top-hud">
        <div class="hud-group">
          <div class="hud-pill interactive">
            <span class="hud-label">Goal</span>
            <span class="hud-value">${objectiveText}</span>
          </div>
          <div class="hud-pill interactive">
            <span class="hud-label">Empathy</span>
            <span class="hud-value">${snap.score}</span>
          </div>
          <div class="hud-pill interactive">
            <span class="hud-label">Trust</span>
            <span class="hud-value">${m.communityTrust}%</span>
          </div>
        </div>
        <div class="hud-group">
          <button id="btn-glossary" class="btn btn-pill interactive" type="button">Terms</button>
          <button id="btn-tutorial" class="btn btn-pill interactive" type="button">Guide</button>
          <button id="btn-mute" class="btn btn-pill interactive" type="button">${muteLabel}</button>
        </div>
      </div>

      <div id="hud-body">
        ${this.renderSidePanel()}
      </div>

      <div id="bottom-bar">
        ${this.renderTutorialBanner()}
        ${this.renderQuickChairBar()}
      </div>

      ${this.renderExplanationModal()}
      ${this.renderGlossaryModal()}
      ${this.renderSignedModal()}
    `;

    this.bindEvents();
  }

  private renderSidePanel(): string {
    const active = this.state.activeChair;
    if (!active || this.state.treatySigned) return '';

    if (active === 'table') {
      return this.renderTreatyPanel();
    }
    return this.renderStakeholderPanel(active);
  }

  private renderStakeholderPanel(id: StakeholderId): string {
    const cfg = STAKEHOLDERS[id];
    const done = this.state.completedChairs.has(id);
    const feedback = this.state.lastFeedbackByChair[id];
    const m = this.state.computeMetrics().stakeholders[id];

    const decisionsHtml = cfg.decisions
      .map((dec) => {
        const chosenId = this.state.decisionsMade[dec.id];
        const choicesHtml = dec.choices
          .map((ch) => {
            const isSel = chosenId === ch.id;
            const disabledAttr = chosenId ? 'disabled' : '';
            return `
              <button
                class="choice-card ${isSel ? 'selected' : ''}"
                data-decision="${dec.id}"
                data-choice="${ch.id}"
                data-chair="${id}"
                ${disabledAttr}
                type="button"
              >
                <span class="choice-title">${isSel ? '✓ ' : ''}${ch.title}</span>
                <span class="choice-desc">${ch.description}</span>
                <span class="choice-impact">${ch.impactLabel}</span>
              </button>
            `;
          })
          .join('');
        return `
          <div class="decision-section">
            <div class="decision-prompt">${dec.prompt}</div>
            ${choicesHtml}
          </div>
        `;
      })
      .join('');

    const nextTarget = this.state.getNextRecommendedChair();
    const nextBtnLabel =
      nextTarget === 'table'
        ? 'Go to Treaty Table →'
        : `Next Chair: ${STAKEHOLDERS[nextTarget].role} →`;

    return `
      <aside id="side-panel" class="interactive" aria-label="${cfg.name} Perspective">
        <div class="panel-header">
          <img class="panel-portrait" src="${cfg.portraitUrl}" alt="${cfg.name}" style="border-color:${cfg.color};" />
          <div class="panel-title-wrap">
            <span class="panel-role-tag" style="color:${cfg.color};">${cfg.role}</span>
            <h2>${cfg.name}</h2>
          </div>
          <button id="btn-close-panel" class="btn btn-pill" type="button" aria-label="Close panel">✕</button>
        </div>

        <p class="panel-quote">“${cfg.quote}”</p>

        <div class="ledger-box">
          <div class="ledger-title">
            <span>Personal Resource Ledger</span>
            <span>${cfg.livelihoodLabel}</span>
          </div>
          <div class="ledger-stats">
            <div class="stat-tile">
              <div class="stat-tile-label">Water Needed to Thrive</div>
              <div class="stat-tile-val">${cfg.minWaterNeed} Water Units</div>
            </div>
            <div class="stat-tile">
              <div class="stat-tile-label">Current Share</div>
              <div class="stat-tile-val">${m.waterAllocated} WU (${m.dignityPct}%)</div>
            </div>
          </div>
          <div style="font-size:12.5px; color:var(--muted); line-height:1.4;">
            <strong style="color:var(--cream);">At Stake:</strong> ${cfg.fearSummary}
          </div>
        </div>

        ${decisionsHtml}

        ${
          feedback
            ? `<div class="real-world-box"><strong>Reflection:</strong> ${feedback}</div>`
            : ''
        }

        ${
          done
            ? `
          <div class="insight-banner">
            <strong>★ ${cfg.insightTitle}</strong>
            <p>${cfg.insightSummary}</p>
          </div>
          <button id="btn-next-chair" class="btn btn-primary" data-next="${nextTarget}" type="button">
            ${nextBtnLabel}
          </button>
        `
            : ''
        }
      </aside>
    `;
  }

  private renderTreatyPanel(): string {
    const m = this.state.computeMetrics();
    const tab = this.state.treatyTab;

    const allocRows = STAKEHOLDER_ORDER.map((id) => {
      const cfg = STAKEHOLDERS[id];
      const sm = m.stakeholders[id];
      const statusClass =
        sm.status === 'thriving'
          ? 'status-ok'
          : sm.status === 'struggling'
          ? 'status-warn'
          : 'status-danger';
      const statusLabel =
        sm.status === 'thriving'
          ? 'Thriving'
          : sm.status === 'struggling'
          ? 'Struggling'
          : 'At Risk';
      const barColor =
        sm.status === 'thriving'
          ? 'var(--ok)'
          : sm.status === 'struggling'
          ? 'var(--warn)'
          : 'var(--danger)';

      return `
        <div class="alloc-row">
          <div class="alloc-top">
            <span class="alloc-name">
              <span class="dot" style="background:${cfg.color};"></span>
              ${cfg.role}
            </span>
            <span class="status-tag ${statusClass}">${statusLabel} • ${sm.dignityPct}%</span>
          </div>
          <div class="meter-track" title="Dignity Threshold is 75%">
            <div class="meter-fill" style="width:${sm.dignityPct}%; background:${barColor};"></div>
            <div class="meter-threshold"></div>
          </div>
          <div class="slider-controls">
            <button class="step-btn" data-alloc-step="${id}" data-delta="-2" type="button" aria-label="Decrease ${cfg.role} water">−</button>
            <input
              type="range"
              min="15"
              max="60"
              value="${sm.waterAllocated}"
              data-alloc-slider="${id}"
              aria-label="${cfg.role} water allocation"
            />
            <button class="step-btn" data-alloc-step="${id}" data-delta="2" type="button" aria-label="Increase ${cfg.role} water">+</button>
            <span style="min-width:52px; text-align:right; font-size:13px; color:var(--gold-bright); font-weight:700;">
              ${sm.waterAllocated} WU
            </span>
          </div>
        </div>
      `;
    }).join('');

    const policyCards = COMPACT_POLICIES.map((p) => {
      const unlocked = this.state.unlockedPolicies.has(p.id);
      const active = this.state.activePolicies.has(p.id);
      const overBudget =
        !active && m.civicBudgetUsed + p.civicCost > m.civicBudgetMax;

      return `
        <button
          class="policy-card ${active ? 'active' : ''} ${!unlocked || overBudget ? 'locked' : ''}"
          data-policy="${p.id}"
          type="button"
        >
          <div class="policy-head">
            <span>${active ? '✓ ' : '+ '}${p.title}</span>
            <span style="font-size:12px; color:var(--muted);">${p.civicCost} Civic</span>
          </div>
          <div class="choice-desc">${p.plainSummary}</div>
          <div class="policy-meta">
            +${p.waterBonus} Effective WU • +${p.trustBonus}% Trust
            ${overBudget ? ' • (Needs free Civic Effort)' : ''}
          </div>
        </button>
      `;
    }).join('');

    let signHint = 'All 3 chairs are thriving and Community Trust is strong — ready to sign!';
    if (!m.allThriving) {
      signHint = `Goal: Raise every chair's Dignity meter to ${DIGNITY_GOAL_PCT}%+. Activate Compact ideas to expand the Water Pool!`;
    } else if (m.communityTrust < TRUST_GOAL_PCT) {
      signHint = `Goal: Raise Community Trust to ${TRUST_GOAL_PCT}%+ by adding a Cooperative Compact policy.`;
    }

    return `
      <aside id="side-panel" class="interactive" aria-label="Diplomacy Treaty Table">
        <div class="panel-header">
          <div class="panel-title-wrap">
            <span class="panel-role-tag">Diplomacy Treaty Table</span>
            <h2>Suncrest Water Compact</h2>
          </div>
          <button id="btn-close-panel" class="btn btn-pill" type="button" aria-label="Close panel">✕</button>
        </div>

        <div class="pool-summary">
          <span>Water Pool: <strong style="color:var(--gold-bright);">${m.allocatedWater} / ${m.effectiveWaterPool} WU</strong></span>
          <span>Free: <strong style="color:#8be6ae;">${m.remainingWater} WU</strong></span>
          <span>Civic Effort: <strong style="color:var(--gold-bright);">${m.civicBudgetUsed}/${m.civicBudgetMax}</strong></span>
        </div>

        <div class="tab-row">
          <button class="tab-btn ${tab === 'ledger' ? 'active' : ''}" data-tab="ledger" type="button">
            1. Water Allocation
          </button>
          <button class="tab-btn ${tab === 'compact' ? 'active' : ''}" data-tab="compact" type="button">
            2. Compact Ideas (${this.state.activePolicies.size})
          </button>
        </div>

        ${
          tab === 'ledger'
            ? `<div style="display:flex; flex-direction:column; gap:8px;">${allocRows}</div>`
            : `<div style="display:flex; flex-direction:column; gap:8px;">${policyCards}</div>`
        }

        <div style="font-size:12.5px; color:var(--muted); line-height:1.4;">
          ${signHint}
        </div>

        <button
          id="btn-sign-treaty"
          class="btn btn-primary"
          type="button"
          ${m.canSignTreaty ? '' : 'disabled'}
        >
          Sign Community Compact
        </button>
      </aside>
    `;
  }

  private renderTutorialBanner(): string {
    if (!this.state.tutorialActive || this.state.treatySigned) {
      return '<div></div>';
    }
    const step = TUTORIAL_STEPS[this.state.tutorialStep] ?? TUTORIAL_STEPS[0];
    return `
      <div class="tutorial-banner interactive">
        <div class="tutorial-step-tag">${step.tag}</div>
        <p class="tutorial-text">${step.text}</p>
        <div class="tutorial-actions">
          <button id="btn-tut-skip" class="btn btn-pill" type="button">Skip Guide</button>
          <button id="btn-tut-next" class="btn btn-primary btn-pill" type="button">${step.cta}</button>
        </div>
      </div>
    `;
  }

  private renderQuickChairBar(): string {
    if (this.state.treatySigned) return '';
    const chips = STAKEHOLDER_ORDER.map((id, idx) => {
      const cfg = STAKEHOLDERS[id];
      const done = this.state.completedChairs.has(id);
      const active = this.state.activeChair === id;
      const unlocked = this.state.isChairUnlocked(id);
      return `
        <button
          class="chair-chip interactive ${active ? 'active' : ''} ${done ? 'done' : ''}"
          data-quick-chair="${id}"
          type="button"
          ${unlocked ? '' : 'disabled style="opacity:0.45;"'}
        >
          <span class="dot" style="background:${cfg.color};"></span>
          ${idx + 1}. ${cfg.shortRole} ${done ? '✓' : ''}
        </button>
      `;
    }).join('');

    const tableUnlocked = this.state.isChairUnlocked('table');
    const tableActive = this.state.activeChair === 'table';

    return `
      <div class="chair-quick-bar">
        ${chips}
        <button
          class="chair-chip interactive ${tableActive ? 'active' : ''}"
          data-quick-chair="table"
          type="button"
          ${tableUnlocked ? '' : 'disabled style="opacity:0.45;"'}
        >
          ★ Treaty Table
        </button>
      </div>
    `;
  }

  private renderExplanationModal(): string {
    const exp = this.state.activeExplanation;
    if (!exp) return '';
    return `
      <div class="modal-backdrop">
        <div class="modal-card interactive" role="dialog" aria-modal="true">
          <span class="modal-badge">${exp.badge}</span>
          <h2>${exp.title}</h2>
          <p>${exp.body}</p>
          <div class="real-world-box">
            <strong>Real-World Connection:</strong> ${exp.realWorldExample}
          </div>
          <button id="btn-dismiss-exp" class="btn btn-primary" type="button">Got It</button>
        </div>
      </div>
    `;
  }

  private renderGlossaryModal(): string {
    if (!this.state.glossaryOpen) return '';
    const items = GLOSSARY.map(
      (g) => `
      <div class="glossary-item">
        <div class="glossary-term">${g.term}</div>
        <div class="glossary-def">${g.definition}</div>
      </div>
    `
    ).join('');

    return `
      <div class="modal-backdrop">
        <div class="modal-card interactive" role="dialog" aria-modal="true">
          <span class="modal-badge">Plain-Language Dictionary</span>
          <h2>Empathy &amp; Diplomacy Terms</h2>
          <div style="display:flex; flex-direction:column; gap:10px;">
            ${items}
          </div>
          <button id="btn-close-glossary" class="btn btn-primary" type="button">Close Terms</button>
        </div>
      </div>
    `;
  }

  private renderSignedModal(): string {
    if (!this.state.treatySigned) return '';
    const m = this.state.computeMetrics();
    const quotes = STAKEHOLDER_ORDER.map((id) => {
      const cfg = STAKEHOLDERS[id];
      const sm = m.stakeholders[id];
      return `
        <div style="display:flex; gap:10px; align-items:center; background:rgba(255,255,255,0.04); padding:9px 11px; border-radius:12px;">
          <img src="${cfg.portraitUrl}" alt="${cfg.name}" style="width:46px; height:46px; border-radius:50%; border:2px solid ${cfg.color}; object-fit:cover; flex-shrink:0;" />
          <div style="font-size:13px; line-height:1.38;">
            <strong style="color:${cfg.color};">${cfg.name} (${sm.dignityPct}% Dignity • ${sm.waterAllocated} WU)</strong>
            <div style="color:var(--cream);">“${cfg.signedQuote}”</div>
          </div>
        </div>
      `;
    }).join('');

    return `
      <div class="modal-backdrop">
        <div class="modal-card interactive" role="dialog" aria-modal="true">
          <span class="modal-badge">Win-Win Agreement Ratified ★</span>
          <h2>Suncrest Valley Water Compact</h2>
          <p>
            By stepping into every chair first, you turned a 100-unit drought conflict into a
            <strong>${m.effectiveWaterPool}-unit cooperative system</strong> with
            <strong>${m.communityTrust}% Community Trust</strong> and an Empathy Score of
            <strong>${this.state.empathyScore}</strong>!
          </p>
          <div style="display:flex; flex-direction:column; gap:8px;">
            ${quotes}
          </div>
          <div class="real-world-box">
            <strong>Real-World Takeaway:</strong> In real towns, schools, and watersheds, lasting peace rarely comes from forcing one side to lose. Listening to every constraint reveals shared designs where neighbors help each other thrive.
          </div>
          <button id="btn-play-again" class="btn btn-primary" type="button">
            Play Again / Try Another Design
          </button>
        </div>
      </div>
    `;
  }

  private bindEvents(): void {
    const unlock = () => this.sound.unlockAndStartBgm();

    this.root.querySelector('#btn-glossary')?.addEventListener('click', () => {
      unlock();
      this.state.setGlossaryOpen(true);
    });
    this.root.querySelector('#btn-close-glossary')?.addEventListener('click', () => {
      this.state.setGlossaryOpen(false);
    });
    this.root.querySelector('#btn-tutorial')?.addEventListener('click', () => {
      unlock();
      this.state.reopenTutorial();
    });
    this.root.querySelector('#btn-mute')?.addEventListener('click', () => {
      this.sound.toggleMute();
      this.render();
    });
    this.root.querySelector('#btn-tut-next')?.addEventListener('click', () => {
      unlock();
      this.state.advanceTutorial();
    });
    this.root.querySelector('#btn-tut-skip')?.addEventListener('click', () => {
      unlock();
      this.state.completeTutorial();
    });
    this.root.querySelector('#btn-close-panel')?.addEventListener('click', () => {
      this.state.selectChair(null);
    });
    this.root.querySelector('#btn-dismiss-exp')?.addEventListener('click', () => {
      this.state.dismissExplanation();
    });
    this.root.querySelector('#btn-play-again')?.addEventListener('click', () => {
      unlock();
      this.state.restart();
    });

    const nextBtn = this.root.querySelector<HTMLButtonElement>('#btn-next-chair');
    nextBtn?.addEventListener('click', () => {
      unlock();
      const target = nextBtn.dataset.next as StakeholderId | 'table' | undefined;
      if (target) this.state.selectChair(target);
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-quick-chair]').forEach((btn) => {
      btn.addEventListener('click', () => {
        unlock();
        const target = btn.dataset.quickChair as StakeholderId | 'table';
        this.state.selectChair(target);
      });
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-decision]').forEach((btn) => {
      btn.addEventListener('click', () => {
        unlock();
        const chair = btn.dataset.chair as StakeholderId;
        const dec = btn.dataset.decision!;
        const choice = btn.dataset.choice!;
        this.state.makeDecision(chair, dec, choice);
      });
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tab = btn.dataset.tab as 'ledger' | 'compact';
        this.state.setTreatyTab(tab);
      });
    });

    this.root.querySelectorAll<HTMLInputElement>('[data-alloc-slider]').forEach((input) => {
      input.addEventListener('input', () => {
        const id = input.dataset.allocSlider as StakeholderId;
        this.state.setAllocation(id, Number(input.value));
      });
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-alloc-step]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.allocStep as StakeholderId;
        const delta = Number(btn.dataset.delta ?? 0);
        this.state.setAllocation(id, this.state.allocations[id] + delta);
      });
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-policy]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.policy!;
        this.state.togglePolicy(id);
      });
    });

    this.root.querySelector('#btn-sign-treaty')?.addEventListener('click', () => {
      unlock();
      this.state.signTreaty();
    });
  }
}
