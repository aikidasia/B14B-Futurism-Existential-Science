import { GLOSSARY, getGlossaryById } from './glossary';
import { LEVELS } from './levels';
import type { GateType, LevelConfig, SaveProgress, SimulationResult, TutorialStep } from './types';

export interface UIHooks {
  onStartGame: () => void;
  onSelectGate: (gate: GateType) => void;
  onUndo: () => void;
  onReset: () => void;
  onHint: () => void;
  onCryoPulse: () => void;
  onToggleMute: () => void;
  onSelectLevel: (index: number) => void;
  onNextLevel: () => void;
  onReplayLevel: () => void;
  onCancelCnot: () => void;
  onConceptDismiss: () => void;
  onUiClick: () => void;
}

const GATE_META: Record<GateType, { name: string; sub: string; img: string; glyph: string }> = {
  H: { name: 'Hadamard', sub: '50/50 Split', img: 'assets/sprites/gate_h.png', glyph: 'H' },
  Z: { name: 'Phase Z', sub: 'Flip Phase −', img: 'assets/sprites/gate_z.png', glyph: 'Z' },
  S: { name: 'Phase S', sub: '90° Phase', img: 'assets/sprites/gate_z.png', glyph: 'S' },
  X: { name: 'Flip X', sub: 'Quantum NOT', img: 'assets/sprites/gate_x.png', glyph: 'X' },
  CNOT: { name: 'CNOT', sub: 'Entangle 2', img: 'assets/sprites/gate_cnot.png', glyph: '⊕' },
};

export class UIController {
  private hooks: UIHooks;
  private uiLayer = document.getElementById('ui-layer')!;
  private titleOverlay = document.getElementById('title-overlay')!;
  private conceptModal = document.getElementById('concept-modal')!;
  private victoryModal = document.getElementById('victory-modal')!;
  private glossaryModal = document.getElementById('glossary-modal')!;
  private levelsModal = document.getElementById('levels-modal')!;

  private levelCodeEl = document.getElementById('hud-level-code')!;
  private levelTitleEl = document.getElementById('hud-level-title')!;
  private missionSubEl = document.getElementById('hud-mission-sub')!;

  private cryoPanelEl = document.getElementById('cryo-panel')!;
  private tempValEl = document.getElementById('hud-temp')!;
  private tempBarEl = document.getElementById('hud-temp-bar')!;
  private tempStatusEl = document.getElementById('hud-temp-status')!;
  private cryoPulseBtn = document.getElementById('btn-cryo-pulse') as HTMLButtonElement;
  private fidelityValEl = document.getElementById('hud-fidelity')!;

  private targetSummaryEl = document.getElementById('target-summary')!;
  private stateBarsEl = document.getElementById('state-bars')!;
  private gatePaletteEl = document.getElementById('gate-palette')!;

  private guideBannerEl = document.getElementById('guide-banner')!;
  private guideTitleEl = document.getElementById('guide-title')!;
  private guideBodyEl = document.getElementById('guide-body')!;

  private cnotBannerEl = document.getElementById('cnot-banner')!;
  private cnotCtrlLabelEl = document.getElementById('cnot-ctrl-label')!;

  private undoBtn = document.getElementById('btn-undo') as HTMLButtonElement;
  private resetBtn = document.getElementById('btn-reset') as HTMLButtonElement;
  private hintBtn = document.getElementById('btn-hint') as HTMLButtonElement;
  private muteBtn = document.getElementById('btn-mute') as HTMLButtonElement;

  private conceptQueue: string[] = [];
  private activeModal: 'none' | 'concept' | 'victory' | 'glossary' | 'levels' = 'none';

  constructor(hooks: UIHooks) {
    this.hooks = hooks;
    this.bindEvents();
    this.populateGlossary();
    this.updateDeviceCopy();
  }

  private updateDeviceCopy(): void {
    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches;
    const note = document.getElementById('title-control-note');
    if (note && isCoarse) {
      note.textContent = 'Tap circuit slots to wire quantum gates • Interactive tutorial included';
    }
  }

  private bindEvents(): void {
    const startBtn = document.getElementById('btn-start')!;
    startBtn.addEventListener('click', () => {
      this.hooks.onStartGame();
    });

    this.undoBtn.addEventListener('click', () => this.hooks.onUndo());
    this.resetBtn.addEventListener('click', () => this.hooks.onReset());
    this.hintBtn.addEventListener('click', () => this.hooks.onHint());
    this.cryoPulseBtn.addEventListener('click', () => this.hooks.onCryoPulse());
    this.muteBtn.addEventListener('click', () => this.hooks.onToggleMute());

    document.getElementById('btn-cnot-cancel')!.addEventListener('click', () => {
      this.hooks.onCancelCnot();
    });

    document.getElementById('btn-glossary')!.addEventListener('click', () => {
      this.hooks.onUiClick();
      this.openGlossary();
    });
    document.getElementById('btn-glossary-close')!.addEventListener('click', () => {
      this.hooks.onUiClick();
      this.closeAllModals();
    });

    document.getElementById('btn-levels')!.addEventListener('click', () => {
      this.hooks.onUiClick();
      this.openLevelsModal();
    });
    document.getElementById('btn-levels-close')!.addEventListener('click', () => {
      this.hooks.onUiClick();
      this.closeAllModals();
    });

    document.getElementById('btn-concept-ok')!.addEventListener('click', () => {
      this.hooks.onUiClick();
      this.advanceConceptModal();
    });

    document.getElementById('btn-victory-next')!.addEventListener('click', () => {
      this.hooks.onUiClick();
      this.closeAllModals();
      this.hooks.onNextLevel();
    });
    document.getElementById('btn-victory-replay')!.addEventListener('click', () => {
      this.hooks.onUiClick();
      this.closeAllModals();
      this.hooks.onReplayLevel();
    });
  }

  public isModalOpen(): boolean {
    return this.activeModal !== 'none';
  }

  public showTitle(): void {
    this.titleOverlay.classList.remove('hidden');
    this.uiLayer.classList.add('hidden');
    this.closeAllModals();
  }

  public showGameplay(): void {
    this.titleOverlay.classList.add('hidden');
    this.uiLayer.classList.remove('hidden');
  }

  public setMutedIcon(muted: boolean): void {
    this.muteBtn.textContent = muted ? '🔇' : '🔊';
  }

  public renderLevelHeader(level: LevelConfig): void {
    this.levelCodeEl.textContent = level.code;
    this.levelTitleEl.textContent = level.title;
    this.missionSubEl.textContent = level.subtitle;

    const targetList = Object.entries(level.targetProbs)
      .filter(([, p]) => p > 0)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([bits, p]) => `${Math.round(p * 100)}% |${bits}⟩`)
      .join(' + ');
    this.targetSummaryEl.textContent = `TARGET: ${targetList}`;

    if (level.cryoEnabled) {
      this.cryoPulseBtn.classList.remove('hidden');
    } else {
      this.cryoPulseBtn.classList.add('hidden');
    }
  }

  public renderGatePalette(
    availableGates: GateType[],
    selectedGate: GateType,
    highlightGate?: GateType,
  ): void {
    this.gatePaletteEl.innerHTML = '';
    for (const gate of availableGates) {
      const meta = GATE_META[gate];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'gate-btn';
      if (gate === selectedGate) btn.classList.add('selected');
      if (gate === highlightGate) btn.classList.add('tutorial-pulse');

      btn.innerHTML = `
        <span class="gate-icon-wrap">
          <img src="${meta.img}" alt="${meta.name}" />
          <span class="gate-icon-letter">${meta.glyph}</span>
        </span>
        <span class="gate-btn-text">
          <span class="gate-btn-name">${meta.name}</span>
          <span class="gate-btn-sub">${meta.sub}</span>
        </span>
      `;
      btn.addEventListener('click', () => this.hooks.onSelectGate(gate));
      this.gatePaletteEl.appendChild(btn);
    }
  }

  public renderActionStates(canUndo: boolean, canReset: boolean): void {
    this.undoBtn.disabled = !canUndo;
    this.resetBtn.disabled = !canReset;
  }

  public renderCnotBanner(pendingCtrlQubit: number | null): void {
    if (pendingCtrlQubit === null) {
      this.cnotBannerEl.classList.add('hidden');
    } else {
      this.cnotCtrlLabelEl.textContent = `q${pendingCtrlQubit}`;
      this.cnotBannerEl.classList.remove('hidden');
    }
  }

  public renderGuideBanner(step: TutorialStep | { title: string; body: string } | null): void {
    if (!step) {
      this.guideBannerEl.classList.add('hidden');
      return;
    }
    this.guideTitleEl.textContent = step.title;
    this.guideBodyEl.textContent = step.body;
    this.guideBannerEl.classList.remove('hidden');
  }

  public renderTemperature(tempMk: number, cryoCooldownSec: number, cryoEnabled: boolean): void {
    this.tempValEl.textContent = `${tempMk.toFixed(1)} mK`;
    const pct = Math.min(100, Math.max(8, ((tempMk - 12) / 88) * 100));
    this.tempBarEl.style.width = `${pct}%`;

    this.cryoPanelEl.classList.remove('warn', 'critical');
    if (tempMk >= 60) {
      this.cryoPanelEl.classList.add('critical');
      this.tempBarEl.style.background = 'linear-gradient(90deg, #ff9f43, #ff4d6d)';
      this.tempStatusEl.textContent = 'DECOHERENCE RISK!';
      this.tempStatusEl.style.color = '#ff6b86';
    } else if (tempMk >= 30) {
      this.cryoPanelEl.classList.add('warn');
      this.tempBarEl.style.background = 'linear-gradient(90deg, #f5d061, #ff9f43)';
      this.tempStatusEl.textContent = 'THERMAL NOISE';
      this.tempStatusEl.style.color = '#ffbe76';
    } else {
      this.tempBarEl.style.background = 'linear-gradient(90deg, #00f0ff, #50ffca)';
      this.tempStatusEl.textContent = 'COHERENT';
      this.tempStatusEl.style.color = '#6ef7ff';
    }

    if (cryoEnabled) {
      const ready = cryoCooldownSec <= 0.05;
      this.cryoPulseBtn.disabled = !ready;
      this.cryoPulseBtn.classList.toggle('urgent', ready && tempMk >= 36);
      const label = this.cryoPulseBtn.querySelector('.pulse-text')!;
      label.textContent = ready ? 'CRYO PULSE' : `COOLING ${Math.ceil(cryoCooldownSec)}s`;
    }
  }

  public renderSimulation(sim: SimulationResult): void {
    const pct = Math.round(sim.fidelity * 100);
    this.fidelityValEl.textContent = `${pct}%`;
    this.fidelityValEl.style.color = pct >= 90 ? '#00f0ff' : '#f5d061';

    // For 4-qubit (16 states), show states that are either target or have prob >= 1% (plus top 6) so the visualizer stays clean & legible
    let visibleStates = sim.states;
    if (sim.states.length > 8) {
      const important = sim.states.filter((s) => s.targetProb > 0 || s.prob >= 0.02);
      visibleStates = important.length >= 4 ? important.slice(0, 8) : sim.states.slice(0, 8);
    }

    this.stateBarsEl.innerHTML = '';
    for (const st of visibleStates) {
      const row = document.createElement('div');
      row.className = 'state-row';

      const probPct = Math.round(st.prob * 100);
      const isNeg = st.pureProb > 0.02 && (st.amplitude.re < -0.05 || Math.abs(st.amplitude.im) > 0.05);
      let phaseText = '+';
      if (st.pureProb <= 0.01) {
        phaseText = '·';
      } else if (Math.abs(st.amplitude.im) > 0.25) {
        phaseText = st.amplitude.im > 0 ? '+i' : '−i';
      } else if (st.amplitude.re < -0.05) {
        phaseText = '−';
      }

      const targetMarkerHtml =
        st.targetProb > 0
          ? `<div class="bar-target-marker" style="left: ${Math.round(st.targetProb * 100)}%" title="Target ${Math.round(st.targetProb * 100)}%"></div>`
          : '';

      row.innerHTML = `
        <div class="state-row-top">
          <span class="ket-label ${st.targetProb > 0 ? 'is-target' : ''}">${st.label}</span>
          <span class="state-meta">
            <span class="phase-pill ${isNeg ? 'neg' : ''}">${phaseText}</span>
            <span>${probPct}%</span>
          </span>
        </div>
        <div class="bar-track">
          <div class="bar-fill ${isNeg ? 'neg-phase' : ''}" style="width: ${probPct}%"></div>
          ${targetMarkerHtml}
        </div>
      `;
      this.stateBarsEl.appendChild(row);
    }
  }

  public queueConceptPopups(conceptIds: string[]): void {
    const valid = conceptIds.filter((id) => Boolean(getGlossaryById(id)));
    if (valid.length === 0) return;
    this.conceptQueue = [...valid];
    this.showNextConcept();
  }

  private showNextConcept(): void {
    const nextId = this.conceptQueue.shift();
    if (!nextId) {
      this.closeAllModals();
      this.hooks.onConceptDismiss();
      return;
    }
    const entry = getGlossaryById(nextId);
    if (!entry) {
      this.showNextConcept();
      return;
    }
    document.getElementById('concept-badge')!.textContent = entry.badge;
    document.getElementById('concept-tag')!.textContent = `NEW CONCEPT • ${entry.shortTag.toUpperCase()}`;
    document.getElementById('concept-title')!.textContent = entry.term;
    document.getElementById('concept-summary')!.textContent = entry.summary;
    document.getElementById('concept-analogy')!.textContent = entry.analogy;
    document.getElementById('concept-realworld')!.textContent = entry.realWorld;
    document.getElementById('btn-concept-ok')!.textContent =
      this.conceptQueue.length > 0 ? 'NEXT CONCEPT →' : 'GOT IT — WIRE CIRCUIT';

    this.closeAllModals();
    this.conceptModal.classList.remove('hidden');
    this.activeModal = 'concept';
  }

  public advanceConceptModal(): void {
    if (this.activeModal === 'concept') {
      this.showNextConcept();
    } else {
      this.closeAllModals();
    }
  }

  public showVictoryModal(
    level: LevelConfig,
    fidelityPct: number,
    tempMk: number,
    score: number,
    hasNextLevel: boolean,
  ): void {
    document.getElementById('victory-title')!.textContent = `${level.code}: ${level.title} Complete!`;
    document.getElementById('victory-message')!.textContent = level.victoryMessage;
    document.getElementById('victory-fidelity')!.textContent = `${fidelityPct}%`;
    document.getElementById('victory-temp')!.textContent = `${tempMk.toFixed(1)} mK`;
    document.getElementById('victory-score')!.textContent = score.toLocaleString();

    const nextBtn = document.getElementById('btn-victory-next')!;
    nextBtn.textContent = hasNextLevel ? 'NEXT MISSION →' : 'REPLAY FROM LAB 01';

    this.closeAllModals();
    this.victoryModal.classList.remove('hidden');
    this.activeModal = 'victory';
  }

  public openGlossary(): void {
    this.closeAllModals();
    this.glossaryModal.classList.remove('hidden');
    this.activeModal = 'glossary';
  }

  public renderLevelsModal(currentIndex: number, progress: SaveProgress): void {
    const grid = document.getElementById('levels-grid')!;
    grid.innerHTML = '';
    LEVELS.forEach((lvl, idx) => {
      const done = progress.completedLevels.includes(lvl.id);
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `level-card ${idx === currentIndex ? 'active' : ''}`;
      card.innerHTML = `
        <div>
          <div class="level-card-title"><span class="mono gold">${lvl.code}</span> — ${lvl.title}</div>
          <div class="level-card-sub">${lvl.realWorldContext}</div>
        </div>
        <span class="level-status mono ${done ? 'done' : ''}">${done ? '✓ SOLVED' : `${lvl.numQubits} QUBITS`}</span>
      `;
      card.addEventListener('click', () => {
        this.hooks.onUiClick();
        this.closeAllModals();
        this.hooks.onSelectLevel(idx);
      });
      grid.appendChild(card);
    });
  }

  public openLevelsModal(): void {
    this.closeAllModals();
    this.levelsModal.classList.remove('hidden');
    this.activeModal = 'levels';
  }

  public closeAllModals(): void {
    this.conceptModal.classList.add('hidden');
    this.victoryModal.classList.add('hidden');
    this.glossaryModal.classList.add('hidden');
    this.levelsModal.classList.add('hidden');
    this.activeModal = 'none';
  }

  private populateGlossary(): void {
    const list = document.getElementById('glossary-list')!;
    list.innerHTML = '';
    for (const entry of GLOSSARY) {
      const card = document.createElement('div');
      card.className = 'glossary-item';
      card.innerHTML = `
        <div class="glossary-item-head">
          <span class="glossary-mini-badge mono">${entry.badge}</span>
          <h3>${entry.term}</h3>
        </div>
        <p>${entry.summary}</p>
        <p class="analogy-line"><strong>Analogy:</strong> ${entry.analogy}</p>
      `;
      list.appendChild(card);
    }
  }
}
