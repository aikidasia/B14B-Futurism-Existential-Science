import { CONCEPT_ORDER, CONCEPTS, TOOLS, TUTORIAL_STEPS } from './education';
import { sound } from './audio';
import type { EcosystemSim } from './sim';
import type { ConceptEntry, SimSnapshot, ToolId } from './types';

export class GameUI {
  private sim: EcosystemSim;
  private onStart: () => void;
  private onReset: () => void;

  private titleScreen = document.getElementById('title-screen')!;
  private uiRoot = document.getElementById('ui-root')!;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private titleHint = document.getElementById('title-hint')!;

  private valBio = document.getElementById('val-bio')!;
  private barBio = document.getElementById('bar-bio')!;
  private valCarbon = document.getElementById('val-carbon')!;
  private barCarbon = document.getElementById('bar-carbon')!;
  private valRes = document.getElementById('val-res')!;
  private barRes = document.getElementById('bar-res')!;
  private valEco = document.getElementById('val-eco')!;
  private guideCount = document.getElementById('guide-count')!;

  private btnGuide = document.getElementById('btn-guide') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnRestart = document.getElementById('btn-restart') as HTMLButtonElement;

  private objStepTag = document.getElementById('obj-step-tag')!;
  private objText = document.getElementById('obj-text')!;
  private toolInfoPill = document.getElementById('tool-info-pill')!;
  private toolDock = document.getElementById('tool-dock')!;
  private toastBanner = document.getElementById('toast-banner')!;

  private conceptModal = document.getElementById('concept-modal')!;
  private conceptTag = document.getElementById('concept-tag')!;
  private conceptTitle = document.getElementById('concept-title')!;
  private conceptImg = document.getElementById('concept-img') as HTMLImageElement;
  private conceptDef = document.getElementById('concept-def')!;
  private conceptWhy = document.getElementById('concept-why')!;
  private conceptRw = document.getElementById('concept-rw')!;
  private chkAutoPopups = document.getElementById('chk-auto-popups') as HTMLInputElement;
  private btnConceptOk = document.getElementById('btn-concept-ok') as HTMLButtonElement;

  private guideModal = document.getElementById('guide-modal')!;
  private guideList = document.getElementById('guide-list')!;
  private btnGuideClose = document.getElementById('btn-guide-close') as HTMLButtonElement;

  private victoryModal = document.getElementById('victory-modal')!;
  private vBio = document.getElementById('v-bio')!;
  private vCarbon = document.getElementById('v-carbon')!;
  private vRes = document.getElementById('v-res')!;
  private btnVictoryContinue = document.getElementById('btn-victory-continue') as HTMLButtonElement;
  private btnVictoryReplay = document.getElementById('btn-victory-replay') as HTMLButtonElement;

  private toolButtons = new Map<ToolId, HTMLButtonElement>();
  private toastTimer: number | null = null;

  constructor(sim: EcosystemSim, opts: { onStart: () => void; onReset: () => void }) {
    this.sim = sim;
    this.onStart = opts.onStart;
    this.onReset = opts.onReset;

    this.buildToolDock();
    this.bindControls();
    this.updatePointerCopy();
  }

  private updatePointerCopy(): void {
    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches;
    if (isCoarse) {
      this.titleHint.textContent = 'Tap tiles to build • Guided dry-riverbed tutorial included';
    }
  }

  private buildToolDock(): void {
    this.toolDock.innerHTML = '';
    this.toolButtons.clear();

    for (const tool of TOOLS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `tool-btn${tool.isMonoculture ? ' mono-warn' : ''}`;
      btn.dataset.toolId = tool.id;
      btn.title = `${tool.name} (${tool.cost} Eco) — ${tool.hint}`;
      btn.innerHTML = `
        <span class="tool-cost">${tool.cost}</span>
        <img class="tool-icon" src="${tool.icon}" alt="" />
        <span class="tool-name">${tool.shortName}</span>
      `;
      btn.addEventListener('click', () => {
        sound.play('ui', { volume: 0.45 });
        this.sim.selectedTool = tool.id;
        this.render(this.sim.getSnapshot());
      });
      this.toolDock.appendChild(btn);
      this.toolButtons.set(tool.id, btn);
    }
  }

  private bindControls(): void {
    this.btnStart.addEventListener('click', () => {
      sound.unlockAndStartBgm();
      sound.play('milestone', { volume: 0.55 });
      this.onStart();
    });

    this.btnGuide.addEventListener('click', () => {
      sound.play('ui', { volume: 0.5 });
      this.openFieldGuide();
    });

    this.btnGuideClose.addEventListener('click', () => {
      sound.play('ui', { volume: 0.4 });
      this.closeAllModals();
    });

    this.btnMute.addEventListener('click', () => {
      const muted = sound.toggleMute();
      this.btnMute.textContent = muted ? 'Muted' : 'Sound';
    });

    this.btnRestart.addEventListener('click', () => {
      sound.play('ui', { volume: 0.5 });
      this.onReset();
    });

    this.chkAutoPopups.addEventListener('change', () => {
      this.sim.autoPopups = this.chkAutoPopups.checked;
    });

    this.btnConceptOk.addEventListener('click', () => {
      sound.play('ui', { volume: 0.45 });
      this.closeAllModals();
    });

    this.conceptModal.addEventListener('click', (e) => {
      if (e.target === this.conceptModal) this.closeAllModals();
    });

    this.guideModal.addEventListener('click', (e) => {
      if (e.target === this.guideModal) this.closeAllModals();
    });

    this.btnVictoryContinue.addEventListener('click', () => {
      sound.play('ui', { volume: 0.45 });
      this.closeAllModals();
    });

    this.btnVictoryReplay.addEventListener('click', () => {
      sound.play('milestone', { volume: 0.55 });
      this.closeAllModals();
      this.onReset();
    });

    window.addEventListener('keydown', (e) => {
      if (this.sim.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.btnStart.click();
        return;
      }
      if (e.key === 'Escape' || e.key === ' ') {
        if (!this.conceptModal.classList.contains('hidden') || !this.guideModal.classList.contains('hidden')) {
          e.preventDefault();
          this.closeAllModals();
          return;
        }
      }
      if (this.sim.screen !== 'playing') return;
      if (e.key.toLowerCase() === 'g') {
        if (this.guideModal.classList.contains('hidden')) this.openFieldGuide();
        else this.closeAllModals();
      } else if (e.key.toLowerCase() === 'm') {
        this.btnMute.click();
      } else if (e.key >= '1' && e.key <= '9') {
        const idx = Number(e.key) - 1;
        if (TOOLS[idx]) {
          this.sim.selectedTool = TOOLS[idx].id;
          this.render(this.sim.getSnapshot());
        }
      }
    });
  }

  public showGameplay(): void {
    this.titleScreen.classList.add('hidden');
    this.uiRoot.classList.remove('hidden');
    this.btnMute.textContent = sound.isMuted() ? 'Muted' : 'Sound';
    this.render(this.sim.getSnapshot());
  }

  public render(snap: SimSnapshot): void {
    this.valBio.textContent = `${snap.biodiversity}%`;
    this.barBio.style.width = `${snap.biodiversity}%`;
    this.valCarbon.textContent = `${snap.carbon}%`;
    this.barCarbon.style.width = `${snap.carbon}%`;
    this.valRes.textContent = `${snap.resilience}%`;
    this.barRes.style.width = `${snap.resilience}%`;
    this.valEco.textContent = `${snap.ecoPoints}`;
    this.guideCount.textContent = `${snap.unlockedConcepts.length}/${CONCEPT_ORDER.length}`;

    const stepObj = TUTORIAL_STEPS[Math.min(snap.tutorialStep, TUTORIAL_STEPS.length - 1)];
    if (snap.victoryReached) {
      this.objStepTag.textContent = 'THRIVING';
      this.objText.textContent = 'Corridor restored! Keep experimenting with wetlands, polycultures & wildlife.';
    } else {
      this.objStepTag.textContent = stepObj.tag;
      this.objText.textContent = stepObj.instruction;
    }

    const activeSpec = TOOLS.find((t) => t.id === snap.selectedTool);
    if (activeSpec) {
      this.toolInfoPill.textContent = `${activeSpec.name} (${activeSpec.cost} Eco): ${activeSpec.hint}`;
    }

    for (const tool of TOOLS) {
      const btn = this.toolButtons.get(tool.id);
      if (!btn) continue;
      const check = this.sim.canUseTool(tool.id);
      btn.disabled = !check.ok && snap.selectedTool !== tool.id && tool.isWildlife === true;
      btn.classList.toggle('active', snap.selectedTool === tool.id);
      btn.classList.toggle('tutorial-focus', !snap.victoryReached && stepObj.focusTool === tool.id);
    }
  }

  public showToast(text: string, warn = false): void {
    this.toastBanner.textContent = text;
    this.toastBanner.classList.toggle('warn', warn);
    this.toastBanner.classList.add('show');
    if (this.toastTimer !== null) window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.toastBanner.classList.remove('show');
    }, 3400);
  }

  public showConceptModal(entry: ConceptEntry): void {
    this.sim.paused = true;
    this.conceptTag.textContent = entry.tag;
    this.conceptTitle.textContent = entry.title;
    this.conceptImg.src = entry.icon;
    this.conceptDef.textContent = entry.definition;
    this.conceptWhy.textContent = entry.whyItWorks;
    this.conceptRw.textContent = entry.realWorld;
    this.chkAutoPopups.checked = this.sim.autoPopups;
    this.conceptModal.classList.remove('hidden');
  }

  public openFieldGuide(): void {
    this.sim.paused = true;
    this.guideList.innerHTML = '';
    for (const id of CONCEPT_ORDER) {
      const c = CONCEPTS[id];
      const unlocked = this.sim.unlockedConcepts.has(id);
      const item = document.createElement('div');
      item.className = `guide-item${unlocked ? '' : ' locked'}`;
      if (unlocked) {
        item.innerHTML = `
          <h4>${c.title}</h4>
          <p>${c.definition}</p>
          <p class="guide-rw"><strong>Real-World:</strong> ${c.realWorld}</p>
        `;
      } else {
        item.innerHTML = `
          <h4>${c.title} (Locked)</h4>
          <p>Use related restoration tools in the valley to unlock this ecology concept.</p>
        `;
      }
      this.guideList.appendChild(item);
    }
    this.guideModal.classList.remove('hidden');
  }

  public showVictoryModal(snap: SimSnapshot): void {
    sound.play('milestone', { volume: 0.8 });
    this.vBio.textContent = `${snap.biodiversity}%`;
    this.vCarbon.textContent = `${snap.carbon}%`;
    this.vRes.textContent = `${snap.resilience}%`;
    this.victoryModal.classList.remove('hidden');
  }

  public closeAllModals(): void {
    this.conceptModal.classList.add('hidden');
    this.guideModal.classList.add('hidden');
    this.victoryModal.classList.add('hidden');
    this.sim.paused = false;
  }
}
