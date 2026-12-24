import {
  GLOSSARY_ENTRIES,
  MAX_CYCLES,
  POWER_ROUTE_COST_ENERGY,
  REBOOT_COST_ENERGY,
  RESOURCE_TOOLTIPS,
  SHIELD_COST_ENERGY,
  TUTORIAL_STEPS,
  UPGRADE_SPECS,
} from '../data/content';
import type { AudioSystem } from '../systems/AudioSystem';
import type { Simulation } from '../systems/Simulation';
import type { ConceptCard } from '../types';

function byId<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing DOM element #${id}`);
  return el as T;
}

export class HudController {
  private sim: Simulation;
  private audio: AudioSystem;
  private onSaveHighScore: (score: number) => void;

  private topHud = byId<HTMLElement>('top-hud');
  private hudCycle = byId<HTMLElement>('hud-cycle');
  private hudPhase = byId<HTMLElement>('hud-phase');
  private btnReady = byId<HTMLButtonElement>('btn-ready');
  private hudEnergy = byId<HTMLElement>('hud-energy');
  private hudWater = byId<HTMLElement>('hud-water');
  private hudArchive = byId<HTMLElement>('hud-archive');
  private hudSurvival = byId<HTMLElement>('hud-survival');
  private hudScore = byId<HTMLElement>('hud-score');
  private btnMute = byId<HTMLButtonElement>('btn-mute');
  private btnPause = byId<HTMLButtonElement>('btn-pause');
  private btnGlossary = byId<HTMLButtonElement>('btn-glossary');

  private tutorialBanner = byId<HTMLElement>('tutorial-banner');
  private tutStepTag = byId<HTMLElement>('tut-step-tag');
  private tutText = byId<HTMLElement>('tut-text');
  private btnSkipTut = byId<HTMLButtonElement>('btn-skip-tut');

  private alertBanner = byId<HTMLElement>('alert-banner');
  private alertTag = byId<HTMLElement>('alert-tag');
  private alertText = byId<HTMLElement>('alert-text');

  private inspector = byId<HTMLElement>('node-inspector');
  private inspName = byId<HTMLElement>('insp-name');
  private inspRegion = byId<HTMLElement>('insp-region');
  private inspStatus = byId<HTMLElement>('insp-status');
  private inspIntegrityVal = byId<HTMLElement>('insp-integrity-val');
  private inspIntegrityFill = byId<HTMLElement>('insp-integrity-fill');
  private inspBatteryVal = byId<HTMLElement>('insp-battery-val');
  private inspBatteryFill = byId<HTMLElement>('insp-battery-fill');
  private btnCloseInsp = byId<HTMLButtonElement>('btn-close-insp');
  private btnShield = byId<HTMLButtonElement>('btn-shield');
  private costShield = byId<HTMLElement>('cost-shield');
  private btnRoutePower = byId<HTMLButtonElement>('btn-route-power');
  private labelRoutePower = byId<HTMLElement>('label-route-power');
  private costPower = byId<HTMLElement>('cost-power');
  private inspUpgrades = byId<HTMLElement>('insp-upgrades');

  private resourceToast = byId<HTMLElement>('resource-toast');
  private resourceToastText = byId<HTMLElement>('resource-toast-text');
  private btnCloseToast = byId<HTMLButtonElement>('btn-close-toast');

  private titleOverlay = byId<HTMLElement>('title-overlay');
  private chkTutorial = byId<HTMLInputElement>('chk-tutorial');
  private titleHighscore = byId<HTMLElement>('title-highscore');
  private btnStartGame = byId<HTMLButtonElement>('btn-start-game');

  private conceptModal = byId<HTMLElement>('concept-modal');
  private conceptBadge = byId<HTMLElement>('concept-badge');
  private conceptTitle = byId<HTMLElement>('concept-title');
  private conceptBody = byId<HTMLElement>('concept-body');
  private conceptRealworld = byId<HTMLElement>('concept-realworld');
  private btnConceptOk = byId<HTMLButtonElement>('btn-concept-ok');

  private helpModal = byId<HTMLElement>('help-modal');
  private helpBadge = byId<HTMLElement>('help-badge');
  private helpTitle = byId<HTMLElement>('help-title');
  private glossaryList = byId<HTMLElement>('glossary-list');
  private btnHelpRestart = byId<HTMLButtonElement>('btn-help-restart');
  private btnHelpResume = byId<HTMLButtonElement>('btn-help-resume');

  private endModal = byId<HTMLElement>('end-modal');
  private endBadge = byId<HTMLElement>('end-badge');
  private endTitle = byId<HTMLElement>('end-title');
  private endBody = byId<HTMLElement>('end-body');
  private endScore = byId<HTMLElement>('end-score');
  private endBest = byId<HTMLElement>('end-best');
  private endSeeds = byId<HTMLElement>('end-seeds');
  private endKnowledge = byId<HTMLElement>('end-knowledge');
  private endTakeaway = byId<HTMLElement>('end-takeaway');
  private btnPlayAgain = byId<HTMLButtonElement>('btn-play-again');

  private lastRenderedNodeId: string | null = null;
  private lastRenderedUpgradeHash = '';

  constructor(sim: Simulation, audio: AudioSystem, onSaveHighScore: (score: number) => void) {
    this.sim = sim;
    this.audio = audio;
    this.onSaveHighScore = onSaveHighScore;

    this.populateGlossary();
    this.bindControls();
    this.bindSimEvents();
    this.render();
  }

  private populateGlossary(): void {
    this.glossaryList.innerHTML = GLOSSARY_ENTRIES.map(
      (entry) => `
      <div class="glossary-item">
        <div class="glossary-term">${entry.term}</div>
        <div class="glossary-def">${entry.definition}</div>
      </div>`
    ).join('');
  }

  private bindControls(): void {
    this.btnStartGame.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('click');
      this.titleOverlay.classList.add('hidden');
      this.endModal.classList.add('hidden');
      this.sim.startNewRun(this.chkTutorial.checked);
    });

    this.btnReady.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('click');
      this.sim.advancePrep();
    });

    this.btnMute.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      const muted = this.audio.toggleMute();
      this.btnMute.textContent = muted ? 'SFX: OFF' : 'SFX: ON';
    });

    this.btnPause.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.openHelpModal(true);
    });

    this.btnGlossary.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.openHelpModal(false);
    });

    this.btnHelpResume.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.helpModal.classList.add('hidden');
      this.sim.setPaused(false);
    });

    this.btnHelpRestart.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.helpModal.classList.add('hidden');
      this.sim.startNewRun(false);
    });

    this.btnSkipTut.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.sim.skipTutorial();
    });

    this.btnCloseInsp.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.sim.selectNode(null);
    });

    this.btnShield.addEventListener('click', () => {
      if (this.sim.selectedNodeId) {
        this.sim.activateShield(this.sim.selectedNodeId);
      }
    });

    this.btnRoutePower.addEventListener('click', () => {
      if (this.sim.selectedNodeId) {
        this.sim.routeEmergencyPower(this.sim.selectedNodeId);
      }
    });

    this.btnConceptOk.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.dismissConceptModal();
    });

    this.btnPlayAgain.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.endModal.classList.add('hidden');
      this.sim.startNewRun(false);
    });

    this.btnCloseToast.addEventListener('click', () => {
      this.resourceToast.classList.add('hidden');
    });

    // Plain-language resource tooltip buttons
    document.querySelectorAll<HTMLElement>('[data-term]').forEach((el) => {
      el.addEventListener('click', () => {
        const key = el.dataset.term || '';
        const text = RESOURCE_TOOLTIPS[key];
        if (text) {
          this.audio.playSfx('click');
          this.resourceToastText.textContent = text;
          this.resourceToast.classList.remove('hidden');
        }
      });
    });
  }

  private bindSimEvents(): void {
    this.sim.on('stateChanged', () => this.render());
    this.sim.on('sfx', (key) => this.audio.playSfx(key));
    this.sim.on('conceptTriggered', (card) => this.showConceptModal(card));
    this.sim.on('gameOver', (victory) => this.showEndModal(victory));
  }

  private openHelpModal(isPause: boolean): void {
    this.sim.setPaused(true);
    this.helpBadge.textContent = isPause ? 'SIMULATION PAUSED' : 'ARCHIVIST FIELD GUIDE';
    this.helpTitle.textContent = isPause ? 'Paused & Plain-Language Glossary' : 'Plain-Language Glossary';
    this.helpModal.classList.remove('hidden');
  }

  private showConceptModal(card: ConceptCard): void {
    this.conceptBadge.textContent = card.badge;
    this.conceptTitle.textContent = card.title;
    this.conceptBody.textContent = card.body;
    this.conceptRealworld.textContent = card.realWorld;
    this.conceptModal.classList.remove('hidden');
  }

  public dismissConceptModal(): void {
    this.conceptModal.classList.add('hidden');
    this.sim.setModalPaused(false);
  }

  private showEndModal(victory: boolean): void {
    const metrics = this.sim.getMetrics();
    this.onSaveHighScore(this.sim.highScore);

    this.endBadge.textContent = victory ? 'MISSION ACCOMPLISHED' : 'RECOVERY REPORT';
    this.endTitle.textContent = victory
      ? 'Humanity’s Backup Network Endured!'
      : 'Critical Vaults Froze — Recovery Needed';
    this.endBody.textContent = victory
      ? `You guided the Arctic Seed Network through all ${MAX_CYCLES} global shocks with ${metrics.activeVaults} of 5 vaults operational.`
      : `Too many regional vaults froze or lost integrity during Cycle ${this.sim.cycle}. Watch amber Emergency Battery bars and use Faraday Shields before impact!`;

    this.endScore.textContent = String(this.sim.score);
    this.endBest.textContent = String(this.sim.highScore);
    this.endSeeds.textContent = `${metrics.seedsPct}%`;
    this.endKnowledge.textContent = `${metrics.knowledgePct}%`;
    this.endTakeaway.textContent = victory
      ? 'Distributed seed redundancy, air-gapped offline libraries, and local microgrids kept civilization’s knowledge and crops safe even when main grids failed.'
      : 'Real resilience depends on redundancy: upgrading local microgrids slows battery drain, and spreading upgrades across climates prevents a single shock from knocking out the network.';

    this.endModal.classList.remove('hidden');
  }

  public render(): void {
    this.titleHighscore.textContent = `Best Resilience Score: ${this.sim.highScore}`;
    this.btnMute.textContent = this.audio.isMuted() ? 'SFX: OFF' : 'SFX: ON';

    if (this.sim.screen === 'title') {
      this.topHud.classList.add('hidden');
      this.tutorialBanner.classList.add('hidden');
      this.alertBanner.classList.add('hidden');
      this.inspector.classList.add('hidden');
      this.titleOverlay.classList.remove('hidden');
      return;
    }

    this.titleOverlay.classList.add('hidden');
    this.topHud.classList.remove('hidden');

    const metrics = this.sim.getMetrics();
    this.hudCycle.textContent = `CYCLE ${this.sim.cycle} / ${MAX_CYCLES}`;
    this.hudEnergy.textContent = String(Math.floor(this.sim.resources.energy));
    this.hudWater.textContent = String(Math.floor(this.sim.resources.water));
    this.hudArchive.textContent = String(Math.floor(this.sim.resources.archive));
    this.hudSurvival.textContent = `${metrics.survivalPct}%`;
    this.hudScore.textContent = String(this.sim.score);

    // Phase pill & Skip Prep CTA
    const sec = Math.max(0, Math.ceil(this.sim.phaseTimer));
    this.hudPhase.classList.remove('warning', 'impact');
    if (this.sim.phase === 'prep') {
      this.hudPhase.textContent = `PREP ${sec}s`;
      this.btnReady.classList.remove('hidden');
    } else if (this.sim.phase === 'warning') {
      this.hudPhase.textContent = `WARNING ${sec}s`;
      this.hudPhase.classList.add('warning');
      this.btnReady.classList.add('hidden');
    } else {
      this.hudPhase.textContent = `SHOCK ${sec}s`;
      this.hudPhase.classList.add('impact');
      this.btnReady.classList.add('hidden');
    }

    const showAlert = (this.sim.phase === 'warning' || this.sim.phase === 'impact') && Boolean(this.sim.currentDisaster);

    // Show at most one banner strip at a time so the map stays unobstructed
    if (showAlert && this.sim.currentDisaster) {
      this.tutorialBanner.classList.add('hidden');
      if (this.sim.phase === 'warning') {
        this.alertBanner.classList.remove('hidden', 'impact');
        this.alertBanner.classList.add('warning');
        this.alertTag.textContent = `RADAR WARNING · ${sec}s`;
        this.alertText.textContent = `${this.sim.currentDisaster.title}: ${this.sim.currentDisaster.warningSummary}`;
      } else {
        this.alertBanner.classList.remove('hidden', 'warning');
        this.alertBanner.classList.add('impact');
        this.alertTag.textContent = `ACTIVE SHOCK · ${sec}s`;
        this.alertText.textContent = `${this.sim.currentDisaster.title} hitting targeted vaults! Route emergency power to any amber battery bar.`;
      }
    } else if (this.sim.tutorialEnabled && this.sim.tutorialStep < TUTORIAL_STEPS.length) {
      this.alertBanner.classList.add('hidden');
      const step = TUTORIAL_STEPS[this.sim.tutorialStep];
      this.tutStepTag.textContent = step.tag;
      this.tutText.textContent = step.text;
      this.tutorialBanner.classList.remove('hidden');
    } else {
      this.tutorialBanner.classList.add('hidden');
      this.alertBanner.classList.add('hidden');
    }

    this.renderInspector();
  }

  private renderInspector(): void {
    const vault = this.sim.getVault(this.sim.selectedNodeId);
    if (!vault) {
      this.inspector.classList.add('hidden');
      this.lastRenderedNodeId = null;
      return;
    }

    this.inspector.classList.remove('hidden');
    this.inspName.textContent = vault.name;
    this.inspRegion.textContent = `${vault.region} — ${vault.climateNote}`;

    this.inspStatus.className = 'status-chip';
    if (vault.powerState === 'frozen') {
      this.inspStatus.textContent = 'FROZEN · OFFLINE';
      this.inspStatus.classList.add('frozen');
    } else if (vault.powerState === 'battery') {
      this.inspStatus.textContent = 'EMERGENCY BATTERY RESERVE';
      this.inspStatus.classList.add('battery');
    } else if (vault.shielded) {
      this.inspStatus.textContent = 'FARADAY SHIELD ACTIVE';
      this.inspStatus.classList.add('shielded');
    } else {
      this.inspStatus.textContent = 'MAIN GRID ONLINE';
      this.inspStatus.classList.add('online');
    }

    const integ = Math.round(vault.integrity);
    this.inspIntegrityVal.textContent = `${integ}%`;
    this.inspIntegrityFill.style.width = `${integ}%`;
    this.inspIntegrityFill.style.background =
      integ > 60 ? '#4ee39c' : integ > 35 ? '#ffbe4f' : '#ff5c6c';

    const bat = Math.round(vault.battery);
    this.inspBatteryVal.textContent = `${bat}%`;
    this.inspBatteryFill.style.width = `${bat}%`;
    this.inspBatteryFill.style.background =
      vault.powerState === 'frozen' || bat < 35
        ? '#ff5c6c'
        : vault.powerState === 'battery'
          ? '#ffbe4f'
          : '#5ce6ff';

    // Crisis buttons
    this.costShield.textContent = `⚡ ${SHIELD_COST_ENERGY}`;
    this.btnShield.disabled =
      vault.powerState === 'frozen' ||
      vault.shielded ||
      this.sim.resources.energy < SHIELD_COST_ENERGY;

    if (vault.powerState === 'frozen') {
      this.labelRoutePower.textContent = '🔋 Emergency Reboot';
      this.costPower.textContent = `⚡ ${REBOOT_COST_ENERGY}`;
      this.btnRoutePower.disabled = this.sim.resources.energy < REBOOT_COST_ENERGY;
    } else {
      this.labelRoutePower.textContent = '⚡ Route Power';
      this.costPower.textContent = `⚡ ${POWER_ROUTE_COST_ENERGY}`;
      this.btnRoutePower.disabled =
        this.sim.resources.energy < POWER_ROUTE_COST_ENERGY ||
        (vault.powerState === 'online' && vault.battery >= 98);
    }

    // Rebuild upgrade cards only when node, upgrade levels, or affordability change
    const hash = `${vault.id}:${vault.powerState}:${vault.upgrades.seeds},${vault.upgrades.knowledge},${vault.upgrades.microgrid}:${Math.floor(this.sim.resources.energy)},${Math.floor(this.sim.resources.water)},${Math.floor(this.sim.resources.archive)}`;
    if (this.lastRenderedNodeId !== vault.id || this.lastRenderedUpgradeHash !== hash) {
      this.lastRenderedNodeId = vault.id;
      this.lastRenderedUpgradeHash = hash;
      this.inspUpgrades.innerHTML = '';

      for (const spec of UPGRADE_SPECS) {
        const lv = vault.upgrades[spec.key];
        const isMax = lv >= 3;
        const cost = isMax ? null : spec.costs[lv - 1];
        const affordable = cost ? this.sim.canAfford(cost) && vault.powerState !== 'frozen' : false;

        const card = document.createElement('div');
        card.className = 'upgrade-card';
        card.innerHTML = `
          <div class="upgrade-top">
            <span class="upgrade-name">${spec.name}</span>
            <div class="level-pips">
              <span class="pip ${lv >= 1 ? 'filled' : ''}"></span>
              <span class="pip ${lv >= 2 ? 'filled' : ''}"></span>
              <span class="pip ${lv >= 3 ? 'filled' : ''}"></span>
            </div>
          </div>
          <div class="upgrade-desc"><strong>${spec.workflowTag}:</strong> ${spec.description}</div>
          <div class="upgrade-footer">
            <div class="cost-tags">
              ${
                cost
                  ? `<span class="val-energy">⚡${cost.energy}</span><span class="val-water">💧${cost.water}</span><span class="val-archive">💾${cost.archive}</span>`
                  : `<span class="val-seeds">MAX FORTIFIED</span>`
              }
            </div>
            <button class="action-btn ${isMax ? 'green' : ''}" ${!affordable || isMax ? 'disabled' : ''}>
              ${isMax ? 'Lv.3 Max' : `Upgrade Lv.${lv + 1}`}
            </button>
          </div>
        `;
        const btn = card.querySelector('button');
        if (btn && !isMax) {
          btn.addEventListener('click', () => {
            this.sim.upgradeVault(vault.id, spec.key);
          });
        }
        this.inspUpgrades.appendChild(card);
      }
    }
  }
}
