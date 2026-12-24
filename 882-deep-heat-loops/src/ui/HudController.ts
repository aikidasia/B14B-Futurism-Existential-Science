import { CONCEPT_CARDS, GLOSSARY_ENTRIES, TUTORIAL_STEPS, UPGRADES } from '../data/education';
import type { GameAudio } from '../game/audio';
import type { GeothermalScene } from '../game/GeothermalScene';
import type { ConceptId, HudSnapshot, ToolMode } from '../types';

export class HudController {
  private scene: GeothermalScene;
  private audio: GameAudio;
  private isTouch = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  private latestSnapshot: HudSnapshot | null = null;

  // DOM references
  private titleScreen = document.getElementById('title-screen')!;
  private uiLayer = document.getElementById('ui-layer')!;
  private btnStart = document.getElementById('btn-start-game')!;

  private hudSupply = document.getElementById('hud-supply')!;
  private hudDemand = document.getElementById('hud-demand')!;
  private hudSupplyBar = document.getElementById('hud-supply-bar')!;
  private hudCredits = document.getElementById('hud-credits')!;
  private hudCarbon = document.getElementById('hud-carbon')!;
  private hudMilestoneTag = document.getElementById('hud-milestone-tag')!;
  private hudMilestoneText = document.getElementById('hud-milestone-text')!;

  private btnGlossary = document.getElementById('btn-glossary')!;
  private btnMute = document.getElementById('btn-mute')!;
  private btnUpgrades = document.getElementById('btn-upgrades')!;
  private btnPanLeft = document.getElementById('btn-pan-left')!;
  private btnPanRight = document.getElementById('btn-pan-right')!;

  private tutorialBanner = document.getElementById('tutorial-banner')!;
  private tutorialStepTag = document.getElementById('tutorial-step-tag')!;
  private tutorialMsg = document.getElementById('tutorial-msg')!;
  private btnTutorialSkip = document.getElementById('btn-tutorial-skip')!;

  private alertBanner = document.getElementById('alert-banner')!;
  private alertMsg = document.getElementById('alert-msg')!;
  private btnAlertAction = document.getElementById('btn-alert-action')!;

  private depthSelector = document.getElementById('depth-selector')!;
  private depthSlider = document.getElementById('depth-slider') as HTMLInputElement;
  private depthReadout = document.getElementById('depth-readout')!;
  private drillCostReadout = document.getElementById('drill-cost-readout')!;

  private conceptModal = document.getElementById('concept-modal')!;
  private conceptKicker = document.getElementById('concept-kicker')!;
  private conceptTitle = document.getElementById('concept-title')!;
  private conceptBody = document.getElementById('concept-body')!;
  private conceptRealWorld = document.getElementById('concept-realworld')!;
  private btnConceptOk = document.getElementById('btn-concept-ok')!;

  private upgradesModal = document.getElementById('upgrades-modal')!;
  private upgradeList = document.getElementById('upgrade-list')!;
  private btnUpgradesClose = document.getElementById('btn-upgrades-close')!;

  private glossaryModal = document.getElementById('glossary-modal')!;
  private glossaryList = document.getElementById('glossary-list')!;
  private btnGlossaryClose = document.getElementById('btn-glossary-close')!;

  private victoryModal = document.getElementById('victory-modal')!;
  private victorySummary = document.getElementById('victory-summary')!;
  private btnVictoryContinue = document.getElementById('btn-victory-continue')!;
  private btnVictoryRestart = document.getElementById('btn-victory-restart')!;

  private toolButtons: HTMLButtonElement[] = [];

  constructor(scene: GeothermalScene, audio: GameAudio) {
    this.scene = scene;
    this.audio = audio;
    this.toolButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('.tool-btn[data-tool]'));

    this.populateGlossary();
    this.bindDomEvents();
    this.bindSceneEvents();
  }

  private populateGlossary(): void {
    this.glossaryList.innerHTML = '';
    for (const entry of GLOSSARY_ENTRIES) {
      const div = document.createElement('div');
      div.className = 'glossary-term';
      div.innerHTML = `<strong>${entry.term}</strong><p>${entry.definition}</p>`;
      this.glossaryList.appendChild(div);
    }
  }

  private bindDomEvents(): void {
    this.btnStart.addEventListener('click', () => {
      this.scene.startMission();
    });

    for (const btn of this.toolButtons) {
      btn.addEventListener('click', () => {
        const tool = btn.dataset.tool as ToolMode;
        if (tool) this.scene.setTool(tool);
      });
    }

    this.depthSlider.addEventListener('input', () => {
      this.scene.setTargetDepth(parseFloat(this.depthSlider.value));
    });

    this.btnMute.addEventListener('click', () => {
      const muted = this.audio.toggleMute();
      this.btnMute.textContent = muted ? 'Muted' : 'SFX On';
    });

    this.btnTutorialSkip.addEventListener('click', () => {
      this.audio.play('ui_click', { volume: 0.4 });
      this.scene.hideTutorial();
    });

    this.btnAlertAction.addEventListener('click', () => {
      const alert = this.latestSnapshot?.activeAlert;
      if (!alert) return;
      this.scene.focusSite(alert.siteIndex);
      if (alert.type === 'pressure') {
        this.scene.ventWell(alert.wellId);
      } else {
        this.scene.relocateWell(alert.wellId);
      }
    });

    // Camera pan buttons
    const bindPan = (el: HTMLElement, dir: number) => {
      const start = () => this.scene.setPanDirection(dir);
      const stop = () => this.scene.setPanDirection(0);
      el.addEventListener('pointerdown', start);
      el.addEventListener('pointerup', stop);
      el.addEventListener('pointerleave', stop);
      el.addEventListener('pointercancel', stop);
    };
    bindPan(this.btnPanLeft, -1);
    bindPan(this.btnPanRight, 1);

    // Concept Modal
    this.btnConceptOk.addEventListener('click', () => {
      this.audio.play('ui_click');
      this.conceptModal.classList.add('hidden');
      this.scene.setPaused(false);
    });

    // Upgrades Modal
    this.btnUpgrades.addEventListener('click', () => {
      this.audio.play('ui_click');
      this.renderUpgrades();
      this.upgradesModal.classList.remove('hidden');
      this.scene.setPaused(true);
    });

    this.btnUpgradesClose.addEventListener('click', () => {
      this.audio.play('ui_click');
      this.upgradesModal.classList.add('hidden');
      this.scene.setPaused(false);
    });

    // Glossary Modal
    this.btnGlossary.addEventListener('click', () => {
      this.audio.play('ui_click');
      this.glossaryModal.classList.remove('hidden');
      this.scene.setPaused(true);
    });

    this.btnGlossaryClose.addEventListener('click', () => {
      this.audio.play('ui_click');
      this.glossaryModal.classList.add('hidden');
      this.scene.setPaused(false);
    });

    // Victory Modal
    this.btnVictoryContinue.addEventListener('click', () => {
      this.audio.play('ui_click');
      this.victoryModal.classList.add('hidden');
      this.scene.setPaused(false);
    });

    this.btnVictoryRestart.addEventListener('click', () => {
      this.victoryModal.classList.add('hidden');
      this.scene.restartMission();
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (this.latestSnapshot?.screen !== 'playing') return;
      if (e.key === '1') this.scene.setTool('scan');
      else if (e.key === '2') this.scene.setTool('drill');
      else if (e.key === '3') this.scene.setTool('valve');
      else if (e.key.toLowerCase() === 'm') {
        const muted = this.audio.toggleMute();
        this.btnMute.textContent = muted ? 'Muted' : 'SFX On';
      }
    });
  }

  private bindSceneEvents(): void {
    this.scene.eventsBus.on('hud', (snap) => this.renderHud(snap));
    this.scene.eventsBus.on('concept', (id) => this.showConceptModal(id));
    this.scene.eventsBus.on('milestone', (_level, title, reward) => {
      this.showToast(`${title} reached! +$${reward} credits!`);
    });
    this.scene.eventsBus.on('toast', (msg) => this.showToast(msg));
    this.scene.eventsBus.on('victory', (summary) => {
      this.victorySummary.textContent = `Amazing engineering! Your ${summary.wellCount} closed-loop geothermal wells now supply ${summary.supplyMw} MW of steady 24/7 zero-carbon power and have prevented ${summary.carbonSavedTons} tonnes of CO₂ emissions.`;
      this.victoryModal.classList.remove('hidden');
      this.scene.setPaused(true);
    });
  }

  private renderHud(snap: HudSnapshot): void {
    this.latestSnapshot = snap;

    if (snap.screen === 'title') {
      this.titleScreen.classList.remove('hidden');
      this.uiLayer.classList.add('hidden');
      return;
    }

    this.titleScreen.classList.add('hidden');
    this.uiLayer.classList.remove('hidden');

    this.hudSupply.textContent = String(snap.supplyMw);
    this.hudDemand.textContent = String(snap.demandMw);
    const pct = Math.min(100, Math.round((snap.supplyMw / Math.max(1, snap.demandMw)) * 100));
    this.hudSupplyBar.style.width = `${pct}%`;
    this.hudSupplyBar.classList.toggle('ok', pct >= 100);

    this.hudCredits.textContent = `$${snap.credits}`;
    this.hudCarbon.textContent = `${snap.carbonSavedTons} t`;
    this.hudMilestoneTag.textContent = snap.milestoneTitle;
    this.hudMilestoneText.textContent = snap.milestoneDesc;
    this.btnMute.textContent = snap.muted ? 'Muted' : 'SFX On';

    // Active tool highlight
    for (const btn of this.toolButtons) {
      btn.classList.toggle('active', btn.dataset.tool === snap.activeTool);
    }

    // Depth slider when Drill tool is selected
    const showDepth = snap.activeTool === 'drill';
    this.depthSelector.classList.toggle('hidden', !showDepth);
    this.depthSlider.max = String(snap.maxDepthKm);
    this.depthSlider.value = String(snap.targetDepthKm);
    this.depthReadout.textContent = `${snap.targetDepthKm.toFixed(1)} km`;
    this.drillCostReadout.textContent = `$${snap.drillCost}`;

    // Tutorial banner
    if (!snap.tutorialHidden && snap.tutorialStep < TUTORIAL_STEPS.length) {
      const step = TUTORIAL_STEPS[snap.tutorialStep];
      this.tutorialStepTag.textContent = step.tag;
      this.tutorialMsg.textContent = this.isTouch ? step.touch : step.desktop;
      this.tutorialBanner.classList.remove('hidden');
    } else {
      this.tutorialBanner.classList.add('hidden');
    }

    // Dynamic Hazard Alert banner
    if (snap.activeAlert) {
      this.alertMsg.textContent = snap.activeAlert.message;
      this.btnAlertAction.textContent = snap.activeAlert.actionLabel;
      this.alertBanner.classList.remove('hidden');
    } else {
      this.alertBanner.classList.add('hidden');
    }

    // Refresh upgrades list if open
    if (!this.upgradesModal.classList.contains('hidden')) {
      this.renderUpgrades();
    }
  }

  private showConceptModal(id: ConceptId): void {
    const card = CONCEPT_CARDS[id];
    if (!card) return;
    this.conceptKicker.textContent = card.kicker;
    this.conceptTitle.textContent = card.title;
    this.conceptBody.textContent = card.body;
    this.conceptRealWorld.textContent = card.realWorld;
    this.conceptModal.classList.remove('hidden');
    this.scene.setPaused(true);
  }

  private renderUpgrades(): void {
    const snap = this.latestSnapshot;
    if (!snap) return;
    this.upgradeList.innerHTML = '';

    for (const u of UPGRADES) {
      const owned = snap.ownedUpgrades.includes(u.id);
      const missingReq = Boolean(u.requires && !snap.ownedUpgrades.includes(u.requires));
      const canAfford = snap.credits >= u.cost && !owned && !missingReq;

      const row = document.createElement('div');
      row.className = `upgrade-item${owned ? ' owned' : ''}`;

      const info = document.createElement('div');
      info.className = 'upgrade-info';
      info.innerHTML = `<h3>${u.name}</h3><p>${u.description}</p>`;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = owned ? 'btn-secondary' : 'btn-primary';
      btn.style.fontSize = '13px';
      btn.style.padding = '8px 14px';
      btn.style.minHeight = '42px';
      btn.style.whiteSpace = 'nowrap';

      if (owned) {
        btn.textContent = 'Installed';
        btn.disabled = true;
      } else if (missingReq) {
        btn.textContent = 'Locked';
        btn.disabled = true;
        btn.style.opacity = '0.5';
      } else {
        btn.textContent = `Buy $${u.cost}`;
        btn.disabled = !canAfford;
        if (!canAfford) btn.style.opacity = '0.55';
        btn.addEventListener('click', () => {
          this.scene.buyUpgrade(u.id);
          this.renderUpgrades();
        });
      }

      row.appendChild(info);
      row.appendChild(btn);
      this.upgradeList.appendChild(row);
    }
  }

  private showToast(msg: string): void {
    // Reuse tutorial banner briefly if tutorial is done, otherwise log softly
    if (this.latestSnapshot && (this.latestSnapshot.tutorialHidden || this.latestSnapshot.tutorialStep >= TUTORIAL_STEPS.length)) {
      this.tutorialStepTag.textContent = 'Mission Update';
      this.tutorialMsg.textContent = msg;
      this.tutorialBanner.classList.remove('hidden');
    }
  }
}
