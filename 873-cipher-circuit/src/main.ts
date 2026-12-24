import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import { GameAudio } from './audio';
import { CONCEPTS } from './concepts';
import { LEVELS } from './levels';
import { CircuitRenderer } from './renderer';
import { CipherSim } from './simulation';
import type { ConceptId, SaveData, ToolId } from './types';

const SAVE_KEY = 'cipher_circuit_save_v1';
const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  unlockedLevel: 1,
  highScore: 0,
  completedLevels: [],
  seenConcepts: [],
};

const TOOL_META: Record<ToolId, { label: string; glyph: string }> = {
  rotate: { label: 'Rotate', glyph: '⟳' },
  pipe_straight: { label: 'Straight', glyph: '━' },
  pipe_corner: { label: 'Corner', glyph: '┗' },
  pipe_tee: { label: 'T-Pipe', glyph: '┳' },
  e2ee: { label: 'E2EE Lock', glyph: '🔒' },
  warrant: { label: 'Warrant', glyph: '⚖' },
  backdoor: { label: 'Backdoor', glyph: '🗝' },
  flag: { label: 'Flag', glyph: '⚑' },
  quarantine: { label: 'Quarantine', glyph: '🛡' },
};

const isTouchDevice = () =>
  typeof window !== 'undefined' &&
  window.matchMedia &&
  window.matchMedia('(pointer: coarse)').matches;

class CipherCircuitApp {
  private canvas: HTMLCanvasElement;
  private renderer: CircuitRenderer;
  private audio: GameAudio;
  private sim: CipherSim;
  private saveData: SaveData = structuredClone(DEFAULT_SAVE);
  private selectedStartLevel = 0;
  private rafId = 0;
  private lastTime = 0;
  private gamepadCooldown = 0;

  // DOM elements
  private titleOverlay = document.getElementById('title-overlay')!;
  private startBtn = document.getElementById('start-btn') as HTMLButtonElement;
  private levelPicker = document.getElementById('level-picker')!;
  private hudLayer = document.getElementById('hud-layer')!;
  private hudLevelNum = document.getElementById('hud-level-num')!;
  private hudLevelName = document.getElementById('hud-level-name')!;
  private hudDelivered = document.getElementById('hud-delivered')!;
  private hudWarrantPill = document.getElementById('hud-warrant-pill')!;
  private hudWarrants = document.getElementById('hud-warrants')!;
  private hudBreachFill = document.getElementById('hud-breach-fill')!;
  private hudBreachText = document.getElementById('hud-breach-text')!;
  private hudScore = document.getElementById('hud-score')!;
  private btnGlossary = document.getElementById('btn-glossary') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnRestart = document.getElementById('btn-restart') as HTMLButtonElement;
  private tutorialBanner = document.getElementById('tutorial-banner')!;
  private tutorialTitle = document.getElementById('tutorial-title')!;
  private tutorialText = document.getElementById('tutorial-text')!;
  private warrantBanner = document.getElementById('warrant-banner')!;
  private warrantCode = document.getElementById('warrant-code')!;
  private warrantDesc = document.getElementById('warrant-desc')!;
  private warrantTimer = document.getElementById('warrant-timer')!;
  private toolDock = document.getElementById('tool-dock')!;

  private conceptModal = document.getElementById('concept-modal')!;
  private conceptBadge = document.getElementById('concept-badge')!;
  private conceptTitle = document.getElementById('concept-title')!;
  private conceptSummary = document.getElementById('concept-summary')!;
  private conceptRealworld = document.getElementById('concept-realworld')!;
  private conceptTip = document.getElementById('concept-tip')!;
  private conceptOkBtn = document.getElementById('concept-ok-btn') as HTMLButtonElement;

  private glossaryModal = document.getElementById('glossary-modal')!;
  private glossaryList = document.getElementById('glossary-list')!;
  private glossaryCloseBtn = document.getElementById('glossary-close-btn') as HTMLButtonElement;

  private resultModal = document.getElementById('result-modal')!;
  private resultBadge = document.getElementById('result-badge')!;
  private resultTitle = document.getElementById('result-title')!;
  private resultTakeaway = document.getElementById('result-takeaway')!;
  private resDelivered = document.getElementById('res-delivered')!;
  private resE2ee = document.getElementById('res-e2ee')!;
  private resScore = document.getElementById('res-score')!;
  private resultRetryBtn = document.getElementById('result-retry-btn') as HTMLButtonElement;
  private resultNextBtn = document.getElementById('result-next-btn') as HTMLButtonElement;

  constructor() {
    this.canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
    this.renderer = new CircuitRenderer(this.canvas);
    this.audio = new GameAudio();

    this.sim = new CipherSim({
      onSfx: (key, rate) => this.audio.play(key, rate),
      onConceptTrigger: (id) => this.showConceptModal(id),
      onStateChange: () => this.syncUI(),
      onLevelComplete: (levelId, score) => this.handleLevelComplete(levelId, score),
    });

    this.bindEvents();
    this.handleResize();
    this.renderLevelPicker();
    this.registerWindowHandle();
  }

  async init(): Promise<void> {
    if (document.fonts?.ready) {
      await document.fonts.ready.catch(() => undefined);
    }

    const raw = await loadState<Partial<SaveData>>(SAVE_KEY, DEFAULT_SAVE);
    this.saveData = {
      ...structuredClone(DEFAULT_SAVE),
      ...(raw && typeof raw === 'object' ? raw : {}),
      unlockedLevel: Number.isFinite(raw?.unlockedLevel) ? Math.max(1, raw.unlockedLevel!) : 1,
      highScore: Number.isFinite(raw?.highScore) ? Math.max(0, raw.highScore!) : 0,
      completedLevels: Array.isArray(raw?.completedLevels) ? raw.completedLevels : [],
      seenConcepts: Array.isArray(raw?.seenConcepts) ? raw.seenConcepts : [],
    };
    this.sim.setSeenConcepts(this.saveData.seenConcepts);
    this.renderLevelPicker();

    void this.audio.init();
    this.updateMuteIcon();

    registerAutoSave(() => ({ [SAVE_KEY]: this.buildSaveSnapshot() }), { intervalMs: 12000 });

    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  private buildSaveSnapshot(): SaveData {
    return {
      schemaVersion: 1,
      unlockedLevel: this.saveData.unlockedLevel,
      highScore: Math.max(this.saveData.highScore, Math.round(this.sim.score)),
      completedLevels: this.saveData.completedLevels,
      seenConcepts: this.sim.getSeenConcepts(),
    };
  }

  private handleLevelComplete(levelId: number, score: number): void {
    if (!this.saveData.completedLevels.includes(levelId)) {
      this.saveData.completedLevels.push(levelId);
    }
    this.saveData.unlockedLevel = Math.max(
      this.saveData.unlockedLevel,
      Math.min(LEVELS.length, levelId + 1)
    );
    this.saveData.highScore = Math.max(this.saveData.highScore, Math.round(score));
    void saveState(SAVE_KEY, this.buildSaveSnapshot());
  }

  private bindEvents(): void {
    window.addEventListener('resize', () => this.handleResize());

    this.startBtn.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.play('ui');
      this.startLevel(this.selectedStartLevel);
    });

    this.canvas.addEventListener('pointerdown', (e) => {
      this.audio.unlockAndStartBgm();
      if (this.sim.screen !== 'playing' || this.sim.activeConcept) return;
      const cell = this.renderer.screenToGrid(e.clientX, e.clientY);
      if (cell) {
        this.sim.clickTile(cell.x, cell.y);
        if (navigator.vibrate) navigator.vibrate(10);
      }
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (this.sim.screen !== 'playing') {
        this.renderer.hoverTile = null;
        return;
      }
      this.renderer.hoverTile = this.renderer.screenToGrid(e.clientX, e.clientY);
    });

    this.canvas.addEventListener('pointerleave', () => {
      this.renderer.hoverTile = null;
    });

    this.conceptOkBtn.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.sim.dismissConcept();
    });

    this.btnGlossary.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.play('ui');
      this.openGlossary();
    });

    this.glossaryCloseBtn.addEventListener('click', () => {
      this.audio.play('ui');
      this.glossaryModal.classList.add('hidden');
      this.sim.paused = false;
      this.syncUI();
    });

    this.btnMute.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.toggleMute();
      this.updateMuteIcon();
    });

    this.btnRestart.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.play('ui');
      this.startLevel(this.sim.levelIndex);
    });

    this.resultRetryBtn.addEventListener('click', () => {
      this.audio.play('ui');
      this.startLevel(this.sim.levelIndex);
    });

    this.resultNextBtn.addEventListener('click', () => {
      this.audio.play('ui');
      const nextIdx = (this.sim.levelIndex + 1) % LEVELS.length;
      this.startLevel(nextIdx);
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'm' || e.key === 'M') {
        this.audio.toggleMute();
        this.updateMuteIcon();
        return;
      }
      if (this.sim.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.audio.unlockAndStartBgm();
        this.startLevel(this.selectedStartLevel);
        return;
      }
      if (this.sim.activeConcept && (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape')) {
        e.preventDefault();
        this.sim.dismissConcept();
        return;
      }
      if (!this.glossaryModal.classList.contains('hidden') && e.key === 'Escape') {
        this.glossaryModal.classList.add('hidden');
        this.sim.paused = false;
        return;
      }
      if (this.sim.screen !== 'playing') return;

      // Number keys 1..9 select available tools
      const num = parseInt(e.key, 10);
      if (num >= 1 && num <= this.sim.level.availableTools.length) {
        this.sim.selectTool(this.sim.level.availableTools[num - 1]);
        return;
      }

      // Keyboard cursor navigation
      const cur = this.sim.selectedTile ?? { x: 1, y: 1 };
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        this.sim.selectedTile = { x: Math.min(this.sim.cols - 1, cur.x + 1), y: cur.y };
        this.renderer.hoverTile = this.sim.selectedTile;
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        this.sim.selectedTile = { x: Math.max(0, cur.x - 1), y: cur.y };
        this.renderer.hoverTile = this.sim.selectedTile;
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        this.sim.selectedTile = { x: cur.x, y: Math.min(this.sim.rows - 1, cur.y + 1) };
        this.renderer.hoverTile = this.sim.selectedTile;
      } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        this.sim.selectedTile = { x: cur.x, y: Math.max(0, cur.y - 1) };
        this.renderer.hoverTile = this.sim.selectedTile;
      } else if (e.key === ' ' || e.key === 'Enter' || e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        this.sim.clickTile(cur.x, cur.y);
      }
    });
  }

  private pollGamepad(dt: number): void {
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    const pad = pads[0];
    if (!pad) return;
    this.gamepadCooldown = Math.max(0, this.gamepadCooldown - dt);
    if (this.gamepadCooldown > 0) return;

    const aPressed = pad.buttons[0]?.pressed;
    if (this.sim.screen === 'title' && aPressed) {
      this.gamepadCooldown = 0.25;
      this.audio.unlockAndStartBgm();
      this.startLevel(this.selectedStartLevel);
      return;
    }
    if (this.sim.activeConcept && aPressed) {
      this.gamepadCooldown = 0.25;
      this.sim.dismissConcept();
      return;
    }
    if (this.sim.screen !== 'playing') return;

    const cur = this.sim.selectedTile ?? { x: 1, y: 1 };
    const ax = pad.axes[0] ?? 0;
    const ay = pad.axes[1] ?? 0;
    if (ax > 0.5 || pad.buttons[15]?.pressed) {
      this.sim.selectedTile = { x: Math.min(this.sim.cols - 1, cur.x + 1), y: cur.y };
      this.renderer.hoverTile = this.sim.selectedTile;
      this.gamepadCooldown = 0.16;
    } else if (ax < -0.5 || pad.buttons[14]?.pressed) {
      this.sim.selectedTile = { x: Math.max(0, cur.x - 1), y: cur.y };
      this.renderer.hoverTile = this.sim.selectedTile;
      this.gamepadCooldown = 0.16;
    } else if (ay > 0.5 || pad.buttons[13]?.pressed) {
      this.sim.selectedTile = { x: cur.x, y: Math.min(this.sim.rows - 1, cur.y + 1) };
      this.renderer.hoverTile = this.sim.selectedTile;
      this.gamepadCooldown = 0.16;
    } else if (ay < -0.5 || pad.buttons[12]?.pressed) {
      this.sim.selectedTile = { x: cur.x, y: Math.max(0, cur.y - 1) };
      this.renderer.hoverTile = this.sim.selectedTile;
      this.gamepadCooldown = 0.16;
    } else if (aPressed) {
      this.sim.clickTile(cur.x, cur.y);
      this.gamepadCooldown = 0.2;
    }
  }

  private renderLevelPicker(): void {
    this.levelPicker.innerHTML = '';
    LEVELS.forEach((lvl, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `level-chip${idx === this.selectedStartLevel ? ' active' : ''}`;
      const done = this.saveData.completedLevels.includes(lvl.id) ? ' ✓' : '';
      btn.textContent = `${lvl.id}. ${lvl.name}${done}`;
      btn.addEventListener('click', () => {
        this.selectedStartLevel = idx;
        this.audio.unlockAndStartBgm();
        this.audio.play('ui');
        this.renderLevelPicker();
      });
      this.levelPicker.appendChild(btn);
    });
  }

  startLevel(index: number): void {
    this.titleOverlay.classList.add('hidden');
    this.resultModal.classList.add('hidden');
    this.glossaryModal.classList.add('hidden');
    this.hudLayer.classList.remove('hidden');
    this.sim.loadLevel(index, true);
    this.buildToolDock();
    this.syncUI();
  }

  private buildToolDock(): void {
    this.toolDock.innerHTML = '';
    for (const tool of this.sim.level.availableTools) {
      const meta = TOOL_META[tool];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tool-btn';
      btn.dataset.tool = tool;
      btn.innerHTML = `<span class="tool-glyph">${meta.glyph}</span><span>${meta.label}</span>`;
      btn.addEventListener('click', () => {
        this.audio.unlockAndStartBgm();
        this.sim.selectTool(tool);
      });
      this.toolDock.appendChild(btn);
    }
  }

  private showConceptModal(id: ConceptId): void {
    const def = CONCEPTS[id];
    if (!def) return;
    this.conceptBadge.textContent = def.badge;
    this.conceptBadge.style.color = def.accent;
    this.conceptTitle.textContent = def.title;
    this.conceptSummary.textContent = def.summary;
    this.conceptRealworld.textContent = def.realWorld;
    this.conceptTip.textContent = `Tip: ${def.tip}`;
    this.conceptModal.classList.remove('hidden');
  }

  private openGlossary(): void {
    this.sim.paused = true;
    this.glossaryList.innerHTML = '';
    for (const def of Object.values(CONCEPTS)) {
      const item = document.createElement('div');
      item.className = 'glossary-item';
      item.innerHTML = `
        <h3 style="color:${def.accent}">${def.title}</h3>
        <p>${def.summary}</p>
        <p style="margin-top:4px;color:#94a3b8;font-size:13px;"><strong>Real world:</strong> ${def.realWorld}</p>
      `;
      this.glossaryList.appendChild(item);
    }
    this.glossaryModal.classList.remove('hidden');
  }

  private updateMuteIcon(): void {
    this.btnMute.textContent = this.audio.isMuted() ? '🔇' : '🔊';
  }

  private syncUI(): void {
    if (this.sim.screen === 'title') {
      this.titleOverlay.classList.remove('hidden');
      this.hudLayer.classList.add('hidden');
      return;
    }

    this.titleOverlay.classList.add('hidden');
    this.hudLayer.classList.remove('hidden');

    this.hudLevelNum.textContent = `LVL ${this.sim.level.id}`;
    this.hudLevelName.textContent = this.sim.level.name;
    this.hudDelivered.textContent = `${this.sim.delivered} / ${this.sim.level.targetDeliveries}`;

    if (this.sim.level.targetWarrants > 0) {
      this.hudWarrantPill.classList.remove('hidden');
      this.hudWarrants.textContent = `${this.sim.warrantsFulfilled} / ${this.sim.level.targetWarrants}`;
    } else {
      this.hudWarrantPill.classList.add('hidden');
    }

    const risk = Math.round(this.sim.breachRisk);
    this.hudBreachText.textContent = `${risk}%`;
    this.hudBreachFill.style.width = `${risk}%`;
    this.hudBreachFill.style.background =
      risk >= 65 ? '#fb7185' : risk >= 30 ? '#fbbf24' : '#10b981';

    this.hudScore.textContent = String(Math.round(this.sim.score));

    // Concept modal visibility
    if (!this.sim.activeConcept) {
      this.conceptModal.classList.add('hidden');
    }

    // Tutorial banner
    const tut = this.sim.getActiveTutorialStep();
    if (tut && !this.sim.activeConcept) {
      this.tutorialBanner.classList.remove('hidden');
      this.tutorialTitle.textContent = tut.title.toUpperCase();
      this.tutorialText.textContent = isTouchDevice() ? tut.touchInstruction : tut.instruction;
    } else {
      this.tutorialBanner.classList.add('hidden');
    }

    // Active Warrant banner
    const activeWarrant = this.sim.warrants.find((w) => !w.fulfilled && !w.expired);
    if (activeWarrant && !tut) {
      this.warrantBanner.classList.remove('hidden');
      this.warrantCode.textContent = `TARGETED WARRANT ${activeWarrant.code} (${activeWarrant.stream.toUpperCase()})`;
      this.warrantDesc.textContent = activeWarrant.description;
      this.warrantTimer.textContent = `${Math.ceil(activeWarrant.timeLeft)}s`;
    } else {
      this.warrantBanner.classList.add('hidden');
    }

    // Tool dock active & tutorial highlight
    const buttons = this.toolDock.querySelectorAll<HTMLButtonElement>('.tool-btn');
    buttons.forEach((btn) => {
      const t = btn.dataset.tool as ToolId;
      btn.classList.toggle('active', t === this.sim.activeTool);
      btn.classList.toggle('tool-pulse', Boolean(tut?.highlightTool === t && t !== this.sim.activeTool));
    });

    // Game over / Win modal
    if (this.sim.screen === 'gameover') {
      const won = this.sim.outcome === 'win';
      this.resultBadge.textContent = won ? 'SCENARIO COMPLETE' : 'NETWORK COMPROMISED';
      this.resultBadge.style.color = won ? '#34d399' : '#fb7185';
      this.resultTitle.textContent = won
        ? `${this.sim.level.name} Secured!`
        : 'Breach Threshold Exceeded';
      const e2eePct =
        this.sim.delivered > 0
          ? Math.round((this.sim.encryptedDelivered / this.sim.delivered) * 100)
          : 0;
      this.resultTakeaway.textContent = won
        ? 'Great architecture! Zero-Knowledge Encryption kept civic data private while targeted warrants and active defenses kept the network safe.'
        : 'Universal backdoors and unencrypted pipes let Rogue Interceptors spread breaches. Try replacing backdoors with Zero-Knowledge Locks and using Quarantine quickly!';
      this.resDelivered.textContent = `${this.sim.delivered} / ${this.sim.level.targetDeliveries}`;
      this.resE2ee.textContent = `${e2eePct}%`;
      this.resScore.textContent = String(Math.round(this.sim.score));
      this.resultNextBtn.textContent =
        this.sim.levelIndex + 1 < LEVELS.length ? 'NEXT SCENARIO' : 'PLAY AGAIN';
      this.resultNextBtn.classList.toggle('hidden', !won);
      this.resultModal.classList.remove('hidden');
    } else {
      this.resultModal.classList.add('hidden');
    }
  }

  private handleResize(): void {
    this.renderer.resize(window.innerWidth, window.innerHeight);
  }

  private loop = (now: number): void => {
    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;

    this.pollGamepad(dt);
    this.sim.step(dt);

    // Keep live timer/risk readouts smooth during active play
    if (this.sim.screen === 'playing' && !this.sim.paused && !this.sim.activeConcept) {
      const risk = Math.round(this.sim.breachRisk);
      this.hudBreachText.textContent = `${risk}%`;
      this.hudBreachFill.style.width = `${risk}%`;
      this.hudBreachFill.style.background =
        risk >= 65 ? '#fb7185' : risk >= 30 ? '#fbbf24' : '#10b981';

      const activeWarrant = this.sim.warrants.find((w) => !w.fulfilled && !w.expired);
      if (activeWarrant) {
        this.warrantTimer.textContent = `${Math.ceil(activeWarrant.timeLeft)}s`;
      }
    }

    this.renderer.render(this.sim);
    this.rafId = requestAnimationFrame(this.loop);
  };

  private registerWindowHandle(): void {
    const self = this;
    window.game = {
      get state() {
        return self.sim.getSnapshot();
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.sim.step(dt);
        }
        self.syncUI();
        self.renderer.render(self.sim);
      },
      pause() {
        self.sim.paused = true;
        self.syncUI();
      },
      resume() {
        self.sim.paused = false;
        self.syncUI();
      },
      startLevel(levelId?: number) {
        const idx = typeof levelId === 'number' ? Math.max(0, levelId - 1) : 0;
        self.startLevel(idx);
      },
      selectTool(tool: ToolId) {
        self.sim.selectTool(tool);
      },
      clickTile(x: number, y: number) {
        self.sim.clickTile(x, y);
      },
      dismissModal() {
        self.sim.dismissConcept();
      },
    };
  }
}

const app = new CipherCircuitApp();
void app.init();
