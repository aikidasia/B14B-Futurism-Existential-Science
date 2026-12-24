import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { SoundManager } from './audio/soundManager';
import {
  CONCEPT_POPUPS,
  DECADES,
  GLOSSARY_TERMS,
  INTERVENTIONS,
  TUTORIAL_STEPS,
} from './data/content';
import {
  calculateEffectiveBiotechRisk,
  commitDecade,
  createInitialState,
  getUnlockedInterventions,
  previewNextDecade,
  toggleInterventionSelection,
} from './engine/simulation';
import { WaveformRenderer } from './render/waveformCanvas';
import type { Intervention, SavedRecords, SimState } from './types';

const DEFAULT_RECORDS: SavedRecords = {
  bestActiveYears: 0,
  bestSquareness: 0,
  runsCompleted: 0,
};

class HealthspanHorizonApp {
  private state: SimState = createInitialState(false);
  private records: SavedRecords = { ...DEFAULT_RECORDS };
  private sound = new SoundManager();
  private renderer!: WaveformRenderer;
  private rafId = 0;
  private lastTs = 0;
  private paused = false;

  // Cached DOM elements
  private elTitleOverlay!: HTMLElement;
  private elDashboard!: HTMLElement;
  private elCelebrationOverlay!: HTMLElement;
  private elTutorialModal!: HTMLElement;
  private elConceptModal!: HTMLElement;
  private elGlossaryModal!: HTMLElement;
  private elMuteBtn!: HTMLButtonElement;

  async init(): Promise<void> {
    await document.fonts.ready;

    this.elTitleOverlay = this.req('title-overlay');
    this.elDashboard = this.req('dashboard-shell');
    this.elCelebrationOverlay = this.req('celebration-overlay');
    this.elTutorialModal = this.req('tutorial-modal');
    this.elConceptModal = this.req('concept-modal');
    this.elGlossaryModal = this.req('glossary-modal');
    this.elMuteBtn = this.req('btn-mute') as HTMLButtonElement;

    const canvas = this.req('waveform-canvas') as HTMLCanvasElement;
    this.renderer = new WaveformRenderer(canvas);

    // Load saved lifetime records
    try {
      const saved = await loadState<SavedRecords>('healthspan_records_v1', DEFAULT_RECORDS);
      this.records = {
        bestActiveYears: Number.isFinite(saved.bestActiveYears) ? saved.bestActiveYears : 0,
        bestSquareness: Number.isFinite(saved.bestSquareness) ? saved.bestSquareness : 0,
        runsCompleted: Number.isFinite(saved.runsCompleted) ? saved.runsCompleted : 0,
      };
    } catch {
      this.records = { ...DEFAULT_RECORDS };
    }

    this.bindEvents();
    this.exposeWindowHandle();
    this.syncUI();

    window.addEventListener('resize', this.handleResize);
    this.lastTs = performance.now();
    this.rafId = requestAnimationFrame(this.loop);
  }

  private req(id: string): HTMLElement {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Missing required element #${id}`);
    return el;
  }

  private handleResize = (): void => {
    this.renderer.resize();
  };

  private bindEvents(): void {
    // Title CTA
    this.req('btn-start').addEventListener('click', () => {
      void this.sound.unlockAndStart();
      this.sound.play('decade');
      this.startRun(false);
    });

    // Top bar controls
    this.req('btn-glossary').addEventListener('click', () => {
      void this.sound.unlockAndStart();
      this.sound.play('click');
      this.openGlossary();
    });

    this.elMuteBtn.addEventListener('click', () => {
      const muted = this.sound.toggleMute();
      this.elMuteBtn.textContent = muted ? '🔇 Muted' : '🔊 Sound';
      this.elMuteBtn.setAttribute('aria-pressed', String(muted));
    });

    // Advance Decade CTA
    this.req('btn-advance').addEventListener('click', () => {
      void this.sound.unlockAndStart();
      this.advanceDecade();
    });

    // Tutorial Wizard buttons
    this.req('btn-tut-prev').addEventListener('click', () => {
      this.sound.play('click');
      if (this.state.tutorialStep > 0) {
        this.state.tutorialStep -= 1;
        this.syncUI();
      }
    });

    this.req('btn-tut-next').addEventListener('click', () => {
      this.sound.play('click');
      if (this.state.tutorialStep < TUTORIAL_STEPS.length - 1) {
        this.state.tutorialStep += 1;
      } else {
        this.state.tutorialActive = false;
        this.sound.play('milestone');
      }
      this.syncUI();
    });

    this.req('btn-tut-skip').addEventListener('click', () => {
      this.sound.play('click');
      this.state.tutorialActive = false;
      this.syncUI();
    });

    // Contextual Concept Popup buttons
    this.req('btn-concept-ok').addEventListener('click', () => {
      this.sound.play('click');
      this.state.activeConceptId = null;
      this.syncUI();
    });

    this.req('btn-concept-glossary').addEventListener('click', () => {
      this.sound.play('click');
      const popup = this.state.activeConceptId
        ? CONCEPT_POPUPS[this.state.activeConceptId]
        : undefined;
      this.state.activeConceptId = null;
      this.openGlossary(popup?.glossaryTermId);
    });

    // Glossary close
    this.req('btn-glossary-close').addEventListener('click', () => {
      this.sound.play('click');
      this.state.glossaryOpen = false;
      this.state.glossaryFocusId = null;
      this.syncUI();
    });

    // Centenarian Celebration Play Again
    this.req('btn-play-again').addEventListener('click', () => {
      void this.sound.unlockAndStart();
      this.sound.play('decade');
      this.startRun(true);
    });

    this.req('btn-celebrate-guide').addEventListener('click', () => {
      this.sound.play('click');
      this.openGlossary();
    });

    // Keyboard shortcuts (Escape closes modals, Space/Arrow/1-5 toggle cards, Enter advances)
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (this.state.glossaryOpen || this.state.activeConceptId || this.state.tutorialActive) {
          this.closeModals();
        }
        return;
      }
      if (this.state.screen === 'title') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          void this.sound.unlockAndStart();
          this.startRun(false);
        }
        return;
      }
      if (this.state.screen !== 'playing' || this.state.glossaryOpen || this.state.activeConceptId) {
        return;
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        this.advanceDecade();
      } else if (e.key === ' ' || e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        // Quick-select next available unlocked intervention
        const unlocked = getUnlockedInterventions(this.state.decadeIndex);
        const nextPick = unlocked.find(
          (item) =>
            !this.state.selectedIds.includes(item.id) &&
            item.cost <= this.state.energyRemaining
        );
        if (nextPick) {
          e.preventDefault();
          this.toggleIntervention(nextPick.id);
        } else if (e.key === ' ') {
          e.preventDefault();
          this.advanceDecade();
        }
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        // Deselect last chosen intervention
        if (this.state.selectedIds.length > 0) {
          e.preventDefault();
          this.toggleIntervention(this.state.selectedIds[this.state.selectedIds.length - 1]);
        }
      } else if (e.key >= '1' && e.key <= '9') {
        const idx = parseInt(e.key, 10) - 1;
        const unlocked = getUnlockedInterventions(this.state.decadeIndex);
        if (unlocked[idx]) {
          this.toggleIntervention(unlocked[idx].id);
        }
      }
    });
  }

  startRun(skipTutorial = false): void {
    this.state = createInitialState(skipTutorial);
    this.state.screen = 'playing';
    this.syncUI();
    this.renderer.resize();
    this.renderer.triggerDecadePulse();
  }

  toggleIntervention(id: string): boolean {
    const changed = toggleInterventionSelection(this.state, id);
    if (changed) {
      const item = INTERVENTIONS.find((x) => x.id === id);
      if (this.state.selectedIds.includes(id)) {
        this.sound.play(item?.category === 'biotech' ? 'biotech' : 'pillar');
      } else {
        this.sound.play('click');
      }
      this.syncUI();
    } else {
      this.sound.play('stress');
    }
    return changed;
  }

  advanceDecade(): void {
    if (this.state.screen !== 'playing') return;
    if (this.state.activeConceptId) return;
    if (this.state.tutorialActive) {
      this.state.tutorialActive = false;
    }

    const outcome = commitDecade(this.state);
    if (!outcome) return;

    if (this.state.decadeIndex >= DECADES.length) {
      this.sound.play('celebrate');
      this.renderer.triggerCelebrationConfetti();
      this.persistRecords();
    } else if (outcome.biotechSideEffects.length > 0) {
      this.sound.play('stress');
      this.renderer.triggerDecadePulse();
    } else if (this.state.activeConceptId) {
      this.sound.play('milestone');
      this.renderer.triggerDecadePulse();
    } else {
      this.sound.play('decade');
      this.renderer.triggerDecadePulse();
    }

    this.syncUI();
  }

  private persistRecords(): void {
    this.records.runsCompleted += 1;
    this.records.bestActiveYears = Math.max(
      this.records.bestActiveYears,
      this.state.activeHealthspanYears
    );
    this.records.bestSquareness = Math.max(
      this.records.bestSquareness,
      this.state.curveSquareness
    );
    void saveState('healthspan_records_v1', this.records).catch(() => {});
  }

  openGlossary(termId?: string): void {
    this.state.glossaryOpen = true;
    this.state.glossaryFocusId = termId ?? null;
    this.syncUI();
  }

  closeModals(): void {
    this.state.tutorialActive = false;
    this.state.activeConceptId = null;
    this.state.glossaryOpen = false;
    this.state.glossaryFocusId = null;
    this.syncUI();
  }

  private syncUI(): void {
    const s = this.state;

    // Screen visibility
    this.elTitleOverlay.classList.toggle('hidden', s.screen !== 'title');
    this.elDashboard.classList.toggle('hidden', s.screen === 'title');
    this.elCelebrationOverlay.classList.toggle('hidden', s.screen !== 'gameover');

    // Update title best record chip if available
    const titleBest = this.req('title-best-chip');
    if (this.records.runsCompleted > 0) {
      titleBest.textContent = `Personal Best: ${this.records.bestActiveYears} Active Years · ${this.records.bestSquareness}% Squared`;
      titleBest.classList.remove('hidden');
    } else {
      titleBest.classList.add('hidden');
    }

    // Current decade info
    const decadeIdx = Math.min(s.decadeIndex, DECADES.length - 1);
    const decade = DECADES[decadeIdx];

    // Header HUD
    this.req('hud-age-badge').textContent =
      s.screen === 'gameover' ? 'Age 100 · Centenarian!' : `Age ${s.currentAge} · ${decade.ageLabel}`;
    this.req('hud-stage-title').textContent =
      s.screen === 'gameover' ? 'Centenarian Horizon' : decade.stageTitle;
    this.req('hud-active-years').textContent = `${s.activeHealthspanYears} yrs`;
    this.req('hud-squareness').textContent = `${s.curveSquareness}%`;

    // Portrait avatar
    const portraitImg = this.req('hud-portrait') as HTMLImageElement;
    portraitImg.src = `assets/portrait_${decade.portraitIndex}.png`;
    portraitImg.alt = `Protagonist in ${decade.ageLabel}`;

    // Energy pips
    const energyEl = this.req('hud-energy-pips');
    const pips: string[] = [];
    for (let i = 0; i < s.energyMax; i++) {
      const filled = i < s.energyRemaining;
      pips.push(`<span class="energy-pip ${filled ? 'filled' : 'used'}" aria-hidden="true"></span>`);
    }
    energyEl.innerHTML = pips.join('');
    this.req('hud-energy-text').textContent = `${s.energyRemaining}/${s.energyMax} Energy`;

    // Waveform stat pills
    const preview = previewNextDecade(s);
    this.renderMetricPill('stat-vitality', 'Vitality', s.metrics.vitality, preview?.vitality);
    this.renderMetricPill('stat-cognition', 'Cognition', s.metrics.cognition, preview?.cognition);
    this.renderMetricPill('stat-mobility', 'Mobility', s.metrics.mobility, preview?.mobility);
    this.renderMetricPill('stat-healthspan', 'Healthspan', s.healthspan, preview?.healthspan);

    // Decade Life Workflow & Stress Card
    this.req('workflow-title').textContent = decade.workflowTitle;
    this.req('workflow-desc').textContent = decade.workflowDesc;
    this.req('stress-title').textContent = `Stress Event: ${decade.stressTitle}`;
    this.req('stress-desc').textContent = decade.stressDesc;

    // Outcome toast banner
    const outcomeBanner = this.req('outcome-banner');
    if (s.lastOutcome && s.screen === 'playing') {
      outcomeBanner.classList.remove('hidden');
      outcomeBanner.classList.toggle('warn', s.lastOutcome.biotechSideEffects.length > 0);
      this.req('outcome-text').textContent = s.lastOutcome.summaryNote;
    } else {
      outcomeBanner.classList.add('hidden');
    }

    // Intervention Cards (Proven Pillars & Experimental Biotech)
    this.renderInterventionDeck();

    // Advance button copy
    const advanceBtn = this.req('btn-advance') as HTMLButtonElement;
    if (s.decadeIndex === DECADES.length - 1) {
      advanceBtn.textContent = 'Reach Age 100! →';
    } else {
      advanceBtn.textContent = `Advance to Age ${decade.endAge} →`;
    }

    // Modals
    this.renderTutorialModal();
    this.renderConceptModal();
    this.renderGlossaryModal();
    if (s.screen === 'gameover') {
      this.renderCelebrationScreen();
    }

    // Keep window.game.state live
    this.updateWindowState();
    if (s.screen === 'playing') {
      requestAnimationFrame(() => this.renderer.resize());
    }
  }

  private renderMetricPill(
    id: string,
    label: string,
    current: number,
    nextVal?: number
  ): void {
    const el = this.req(id);
    let deltaHtml = '';
    if (nextVal !== undefined && this.state.screen === 'playing') {
      const diff = nextVal - current;
      const sign = diff > 0 ? '+' : '';
      const cls = diff > 0 ? 'pos' : diff < 0 ? 'neg' : 'flat';
      deltaHtml = `<span class="metric-delta ${cls}">${sign}${diff}</span>`;
    }
    el.innerHTML = `<span class="metric-label">${label}</span><span class="metric-val">${current}${deltaHtml}</span>`;
  }

  private renderInterventionDeck(): void {
    const pillarsContainer = this.req('deck-pillars');
    const biotechContainer = this.req('deck-biotech');
    const unlocked = getUnlockedInterventions(this.state.decadeIndex);

    const pillars = INTERVENTIONS.filter((i) => i.category === 'pillar');
    const biotechs = INTERVENTIONS.filter((i) => i.category === 'biotech');

    pillarsContainer.innerHTML = pillars
      .map((item) => this.buildCardHtml(item, true))
      .join('');

    biotechContainer.innerHTML = biotechs
      .map((item) => this.buildCardHtml(item, unlocked.some((u) => u.id === item.id)))
      .join('');

    // Wire click & keyboard handlers for cards & glossary "?" buttons
    document.querySelectorAll<HTMLElement>('.action-card[data-id]').forEach((card) => {
      const activate = (e: Event) => {
        const target = e.target as HTMLElement;
        if (target.closest('.card-help-btn')) return;
        const id = card.dataset.id;
        if (id) this.toggleIntervention(id);
      };
      card.addEventListener('click', activate);
      card.addEventListener('keydown', (e: KeyboardEvent) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          activate(e);
        }
      });
    });

    document.querySelectorAll<HTMLElement>('.card-help-btn[data-term]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.sound.play('click');
        const termId = btn.dataset.term;
        this.openGlossary(termId);
      });
    });
  }

  private buildCardHtml(item: Intervention, isUnlocked: boolean): string {
    const selected = this.state.selectedIds.includes(item.id);
    const canAfford = selected || this.state.energyRemaining >= item.cost;

    if (!isUnlocked) {
      const unlockAge = DECADES[item.unlockDecadeIndex]?.ageLabel ?? 'Later';
      return `
        <div class="action-card locked" aria-disabled="true">
          <div class="card-top">
            <span class="card-icon">🔒</span>
            <span class="card-title">${item.shortName}</span>
            <span class="card-cost-pill">Unlocks ${unlockAge}</span>
          </div>
          <p class="card-desc">${item.tagline}</p>
        </div>
      `;
    }

    const effRisk = calculateEffectiveBiotechRisk(
      this.state,
      item,
      selected ? this.state.selectedIds : [...this.state.selectedIds, item.id]
    );
    const riskBadge =
      item.category === 'biotech'
        ? `<span class="risk-pill ${effRisk <= 0.14 ? 'low' : 'med'}">Risk ${Math.round(effRisk * 100)}%</span>`
        : `<span class="safe-pill">Proven · 0% Risk</span>`;

    const helpBtn = item.glossaryTermId
      ? `<button type="button" class="card-help-btn" data-term="${item.glossaryTermId}" title="Plain-language definition" aria-label="Explain ${item.shortName}">?</button>`
      : '';

    return `
      <div role="button" tabindex="0"
        class="action-card ${item.category} ${selected ? 'selected' : ''} ${!canAfford ? 'unaffordable' : ''}"
        data-id="${item.id}"
        aria-pressed="${selected}">
        <div class="card-top">
          <span class="card-icon">${item.icon}</span>
          <span class="card-title">${item.shortName}</span>
          <span class="card-cost-pill">${item.cost}⚡</span>
          ${helpBtn}
        </div>
        <p class="card-desc">${item.tagline}</p>
        <div class="card-footer">
          ${riskBadge}
          <span class="card-bonus">${item.specialTag}</span>
        </div>
      </div>
    `;
  }

  private renderTutorialModal(): void {
    const show = this.state.screen === 'playing' && this.state.tutorialActive;
    this.elTutorialModal.classList.toggle('hidden', !show);
    if (!show) return;

    const step = TUTORIAL_STEPS[this.state.tutorialStep];
    this.req('tut-badge').textContent = step.badge;
    this.req('tut-title').textContent = step.title;
    this.req('tut-body').textContent = step.body;
    this.req('tut-tip').textContent = step.highlightTip;

    const prevBtn = this.req('btn-tut-prev') as HTMLButtonElement;
    const nextBtn = this.req('btn-tut-next') as HTMLButtonElement;
    prevBtn.disabled = this.state.tutorialStep === 0;
    nextBtn.textContent =
      this.state.tutorialStep === TUTORIAL_STEPS.length - 1 ? 'Start Planning! →' : 'Next →';
  }

  private renderConceptModal(): void {
    const show =
      this.state.screen === 'playing' &&
      !this.state.tutorialActive &&
      Boolean(this.state.activeConceptId);
    this.elConceptModal.classList.toggle('hidden', !show);
    if (!show || !this.state.activeConceptId) return;

    const popup = CONCEPT_POPUPS[this.state.activeConceptId];
    if (!popup) return;
    this.req('concept-badge').textContent = popup.badge;
    this.req('concept-title').textContent = popup.title;
    this.req('concept-summary').textContent = popup.summary;
    this.req('concept-how').textContent = popup.howItWorks;
    this.req('concept-real').textContent = popup.realLifeLink;
  }

  private renderGlossaryModal(): void {
    const show = this.state.glossaryOpen;
    this.elGlossaryModal.classList.toggle('hidden', !show);
    if (!show) return;

    const listEl = this.req('glossary-list');
    listEl.innerHTML = GLOSSARY_TERMS.map((t) => {
      const focused = this.state.glossaryFocusId === t.id;
      return `
        <article class="glossary-item ${focused ? 'focused' : ''}" id="gloss-${t.id}">
          <div class="glossary-item-head">
            <h4>${t.term}</h4>
            <span class="glossary-cat">${t.category}</span>
          </div>
          <p class="glossary-def">${t.plainDefinition}</p>
          <p class="glossary-why"><strong>Why it matters:</strong> ${t.whyItMatters}</p>
        </article>
      `;
    }).join('');

    if (this.state.glossaryFocusId) {
      const target = document.getElementById(`gloss-${this.state.glossaryFocusId}`);
      target?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  private renderCelebrationScreen(): void {
    const s = this.state;
    this.req('cel-archetype-title').textContent = s.archetype.title;
    this.req('cel-archetype-sub').textContent = s.archetype.subtitle;
    this.req('cel-active-years').textContent = `${s.activeHealthspanYears} / 80`;
    this.req('cel-squareness').textContent = `${s.curveSquareness}%`;
    this.req('cel-final-hs').textContent = `${s.healthspan}`;
    this.req('cel-pillars-biotech').textContent = `${s.pillarCount} Pillars · ${s.biotechCount} Biotech`;

    const badgesEl = this.req('cel-badges');
    badgesEl.innerHTML = s.milestones
      .map(
        (m) => `
        <div class="milestone-card">
          <span class="milestone-icon">${m.icon}</span>
          <div>
            <div class="milestone-title">${m.title}</div>
            <div class="milestone-desc">${m.description}</div>
          </div>
        </div>
      `
      )
      .join('');
  }

  private loop = (ts: number): void => {
    const dt = Math.min(0.1, Math.max(0.001, (ts - this.lastTs) / 1000));
    this.lastTs = ts;
    if (!this.paused) {
      this.stepSimulation(dt);
    }
    this.rafId = requestAnimationFrame(this.loop);
  };

  private stepSimulation(dt: number): void {
    this.renderer.step(dt);
    const preview = this.state.screen === 'playing' ? previewNextDecade(this.state) : null;
    this.renderer.render(this.state, preview);
  }

  private updateWindowState(): void {
    if (!window.game) return;
    window.game.state = {
      screen: this.state.screen,
      score: this.state.activeHealthspanYears,
      lives: this.state.energyRemaining,
      player: {
        age: this.state.currentAge,
        decadeIndex: this.state.decadeIndex,
        vitality: this.state.metrics.vitality,
        cognition: this.state.metrics.cognition,
        mobility: this.state.metrics.mobility,
        healthspan: this.state.healthspan,
        energyRemaining: this.state.energyRemaining,
        activeHealthspanYears: this.state.activeHealthspanYears,
        curveSquareness: this.state.curveSquareness,
      },
      tutorialActive: this.state.tutorialActive,
      activeConceptId: this.state.activeConceptId,
    };
  }

  private exposeWindowHandle(): void {
    window.game = {
      state: {
        screen: this.state.screen,
        score: this.state.activeHealthspanYears,
        lives: this.state.energyRemaining,
        player: {
          age: this.state.currentAge,
          decadeIndex: this.state.decadeIndex,
          vitality: this.state.metrics.vitality,
          cognition: this.state.metrics.cognition,
          mobility: this.state.metrics.mobility,
          healthspan: this.state.healthspan,
          energyRemaining: this.state.energyRemaining,
          activeHealthspanYears: this.state.activeHealthspanYears,
          curveSquareness: this.state.curveSquareness,
        },
        tutorialActive: this.state.tutorialActive,
        activeConceptId: this.state.activeConceptId,
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        const stepDt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.stepSimulation(stepDt);
        }
        this.updateWindowState();
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
        this.lastTs = performance.now();
      },
      startRun: (skipTutorial = true) => this.startRun(skipTutorial),
      toggleIntervention: (id: string) => this.toggleIntervention(id),
      advanceDecade: () => this.advanceDecade(),
      openGlossary: (termId?: string) => this.openGlossary(termId),
      closeModals: () => this.closeModals(),
    };
  }
}

const app = new HealthspanHorizonApp();
void app.init();
