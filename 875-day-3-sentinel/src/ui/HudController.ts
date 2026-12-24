import { BiosurveillanceSim } from '../systems/simulation';
import { SoundController } from '../systems/audioManager';
import { GAME_COSTS, GLOSSARY, TRAITS, TUTORIAL_STEPS } from '../data/worldData';
import { ConceptKey, HubState, SimulationSnapshot } from '../types';

export class HudController {
  private sim: BiosurveillanceSim;
  private sound: SoundController;
  private toastTimer: number | null = null;
  private currentModal: 'none' | 'edu' | 'vaccine' | 'glossary' = 'none';

  // Cached DOM references
  private topHud = document.getElementById('top-hud')!;
  private bottomArea = document.getElementById('bottom-area')!;
  private titleOverlay = document.getElementById('title-overlay')!;
  private eduModal = document.getElementById('edu-modal')!;
  private vaccineModal = document.getElementById('vaccine-modal')!;
  private glossaryModal = document.getElementById('glossary-modal')!;
  private endModal = document.getElementById('end-modal')!;

  private hudDay = document.getElementById('hud-day')!;
  private hudSpread = document.getElementById('hud-spread')!;
  private hudSpreadFill = document.getElementById('hud-spread-fill')!;
  private hudBudget = document.getElementById('hud-budget')!;
  private hudRp = document.getElementById('hud-rp')!;

  private btnPause = document.getElementById('btn-pause') as HTMLButtonElement;
  private btnSpeed1 = document.getElementById('btn-speed1') as HTMLButtonElement;
  private btnSpeed2 = document.getElementById('btn-speed2') as HTMLButtonElement;
  private btnVaccineLab = document.getElementById('btn-vaccine-lab') as HTMLButtonElement;
  private btnGlossary = document.getElementById('btn-glossary') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private tutorialBanner = document.getElementById('tutorial-banner')!;
  private tutStepTag = document.getElementById('tut-step-tag')!;
  private tutStepText = document.getElementById('tut-step-text')!;
  private btnSkipTutorial = document.getElementById('btn-skip-tutorial') as HTMLButtonElement;
  private eventToast = document.getElementById('event-toast')!;

  private mapHint = document.getElementById('map-hint')!;
  private hubDock = document.getElementById('hub-dock')!;
  private dockHubName = document.getElementById('dock-hub-name')!;
  private dockHubRegion = document.getElementById('dock-hub-region')!;
  private dockBadges = document.getElementById('dock-badges')!;
  private dockActions = document.getElementById('dock-actions')!;
  private btnCloseDock = document.getElementById('btn-close-dock') as HTMLButtonElement;

  private eduTitle = document.getElementById('edu-title')!;
  private eduBody = document.getElementById('edu-body')!;
  private eduRealworld = document.getElementById('edu-realworld')!;
  private btnEduOk = document.getElementById('btn-edu-ok') as HTMLButtonElement;

  private vaccineStrainInfo = document.getElementById('vaccine-strain-info')!;
  private vaccineTraitGrid = document.getElementById('vaccine-trait-grid')!;
  private btnBoostGlobal = document.getElementById('btn-boost-global') as HTMLButtonElement;
  private btnCloseVaccine = document.getElementById('btn-close-vaccine') as HTMLButtonElement;

  private glossaryList = document.getElementById('glossary-list')!;
  private btnCloseGlossary = document.getElementById('btn-close-glossary') as HTMLButtonElement;

  private endKicker = document.getElementById('end-kicker')!;
  private endTitle = document.getElementById('end-title')!;
  private endBody = document.getElementById('end-body')!;
  private endStats = document.getElementById('end-stats')!;
  private btnRestart = document.getElementById('btn-restart') as HTMLButtonElement;
  private btnStartGame = document.getElementById('btn-start-game') as HTMLButtonElement;

  private lastSnap: SimulationSnapshot;
  private lastDockKey = '';

  constructor(sim: BiosurveillanceSim, sound: SoundController) {
    this.sim = sim;
    this.sound = sound;
    this.lastSnap = sim.getSnapshot();
    this.populateGlossary();
    this.bindControls();
    this.bindEvents();
    this.render(this.lastSnap);
  }

  private populateGlossary(): void {
    this.glossaryList.innerHTML = '';
    for (const entry of Object.values(GLOSSARY)) {
      const div = document.createElement('div');
      div.className = 'glossary-item';
      div.innerHTML = `<h4>${entry.title}</h4><p>${entry.plainExplanation}</p>`;
      this.glossaryList.appendChild(div);
    }
  }

  private bindControls(): void {
    this.btnStartGame.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.sim.startGame();
    });

    this.btnRestart.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.sim.startGame();
    });

    this.btnPause.addEventListener('click', () => {
      this.sim.setSpeed(this.lastSnap.speed === 0 ? 1 : 0);
    });
    this.btnSpeed1.addEventListener('click', () => this.sim.setSpeed(1));
    this.btnSpeed2.addEventListener('click', () => this.sim.setSpeed(2));

    this.btnVaccineLab.addEventListener('click', () => this.openVaccineModal());
    this.btnCloseVaccine.addEventListener('click', () => this.closeModal());
    this.btnBoostGlobal.addEventListener('click', () => {
      this.sim.boostRegionalImmunity();
      this.renderVaccineModal(this.sim.getSnapshot());
    });

    this.btnGlossary.addEventListener('click', () => this.openGlossaryModal());
    this.btnCloseGlossary.addEventListener('click', () => this.closeModal());

    this.btnEduOk.addEventListener('click', () => this.closeModal());
    this.btnSkipTutorial.addEventListener('click', () => this.sim.skipTutorial());
    this.btnCloseDock.addEventListener('click', () => this.sim.selectHub(null));

    this.btnMute.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      const muted = this.sound.toggleMute();
      this.btnMute.textContent = muted ? 'MUTE' : 'SFX';
    });
  }

  private bindEvents(): void {
    this.sim.on('state', (snap) => {
      this.lastSnap = snap;
      this.render(snap);
    });

    this.sim.on('concept', (key: ConceptKey) => {
      this.showConceptModal(key);
    });

    this.sim.on('toast', ({ text, tone }) => {
      this.showToast(text, tone);
    });

    this.sim.on('sfx', (key) => {
      this.sound.playSfx(key);
    });
  }

  private uiLayer = document.getElementById('ui-layer')!;

  public showConceptModal(key: ConceptKey): void {
    const entry = GLOSSARY[key];
    if (!entry) return;
    this.currentModal = 'edu';
    this.eduTitle.textContent = entry.title;
    this.eduBody.textContent = entry.plainExplanation;
    this.eduRealworld.textContent = entry.realWorldLink;
    this.uiLayer.classList.add('hidden');
    this.eduModal.classList.remove('hidden');
    this.vaccineModal.classList.add('hidden');
    this.glossaryModal.classList.add('hidden');
    this.sim.setModalPaused(true);
  }

  public openVaccineModal(): void {
    if (this.lastSnap.screen !== 'playing') return;
    this.sound.playSfx('click');
    this.currentModal = 'vaccine';
    this.uiLayer.classList.add('hidden');
    this.vaccineModal.classList.remove('hidden');
    this.eduModal.classList.add('hidden');
    this.glossaryModal.classList.add('hidden');
    this.sim.setModalPaused(true);
    this.renderVaccineModal(this.sim.getSnapshot());
  }

  public openGlossaryModal(): void {
    if (this.lastSnap.screen !== 'playing') return;
    this.sound.playSfx('click');
    this.currentModal = 'glossary';
    this.uiLayer.classList.add('hidden');
    this.glossaryModal.classList.remove('hidden');
    this.eduModal.classList.add('hidden');
    this.vaccineModal.classList.add('hidden');
    this.sim.setModalPaused(true);
  }

  public closeModal(): void {
    if (this.currentModal === 'none') return;
    this.sound.playSfx('click');
    this.currentModal = 'none';
    this.eduModal.classList.add('hidden');
    this.vaccineModal.classList.add('hidden');
    this.glossaryModal.classList.add('hidden');
    this.uiLayer.classList.remove('hidden');
    this.sim.setModalPaused(false);
  }

  private showToast(text: string, tone: 'amber' | 'crimson' | 'emerald'): void {
    if (this.lastSnap.tutorialStep > 0) return;
    this.eventToast.textContent = text;
    this.eventToast.className = tone === 'amber' ? '' : tone;
    this.eventToast.classList.remove('hidden');
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
    }
    this.toastTimer = window.setTimeout(() => {
      this.eventToast.classList.add('hidden');
    }, 5200);
  }

  private render(snap: SimulationSnapshot): void {
    // Screen visibility
    const isTitle = snap.screen === 'title';
    const isPlaying = snap.screen === 'playing';
    const isEnd = snap.screen === 'gameover';

    this.titleOverlay.classList.toggle('hidden', !isTitle);
    this.topHud.classList.toggle('hidden', !isPlaying);
    this.bottomArea.classList.toggle('hidden', !isPlaying);
    this.endModal.classList.toggle('hidden', !isEnd);

    if (isEnd) {
      this.renderEndModal(snap);
      return;
    }

    if (!isPlaying) return;

    // Top HUD stats
    const dayStr = String(snap.day).padStart(2, '0');
    this.hudDay.textContent = `DAY ${dayStr}/${snap.maxDays}`;
    this.hudSpread.textContent = `${snap.globalSpread}%`;
    this.hudSpread.className =
      snap.globalSpread >= 65
        ? 'stat-value crimson'
        : snap.globalSpread >= 30
          ? 'stat-value amber'
          : 'stat-value cyan';
    this.hudSpreadFill.style.width = `${snap.globalSpread}%`;

    this.hudBudget.textContent = `$${snap.budget}`;
    this.hudRp.textContent = `${snap.researchPoints} RP`;

    this.btnPause.classList.toggle('active', snap.speed === 0);
    this.btnSpeed1.classList.toggle('active', snap.speed === 1);
    this.btnSpeed2.classList.toggle('active', snap.speed === 2);
    this.btnMute.textContent = this.sound.isMuted() ? 'MUTE' : 'SFX';

    // Highlight Vaccine Lab when mutation mismatch exists
    this.btnVaccineLab.classList.toggle('alert-pulse', snap.formulaMismatch);
    this.btnVaccineLab.textContent = snap.formulaMismatch
      ? 'Adapt Vaccine!'
      : 'Vaccine Lab';

    // Tutorial banner
    const tut = TUTORIAL_STEPS.find((t) => t.step === snap.tutorialStep);
    if (tut) {
      this.tutorialBanner.classList.remove('hidden');
      this.eventToast.classList.add('hidden');
      this.tutStepTag.textContent = tut.tag;
      this.tutStepText.textContent = tut.text;
    } else {
      this.tutorialBanner.classList.add('hidden');
    }

    // Selected hub dock
    const hub = snap.hubs.find((h) => h.id === snap.selectedHubId) ?? null;
    if (hub) {
      this.mapHint.classList.add('hidden');
      this.hubDock.classList.remove('hidden');
      this.renderHubDock(hub, snap);
    } else {
      this.lastDockKey = '';
      this.hubDock.classList.add('hidden');
      this.mapHint.classList.remove('hidden');
    }

    if (this.currentModal === 'vaccine') {
      this.renderVaccineModal(snap);
    }
  }

  private renderHubDock(hub: HubState, snap: SimulationSnapshot): void {
    this.dockHubName.textContent = hub.name;
    this.dockHubRegion.textContent = hub.region;

    // Status badges
    const badges: string[] = [];
    if (hub.hasSensor) {
      if (hub.outageDays > 0) {
        badges.push(
          `<span class="badge crimson">${hub.reroutingPower ? 'REROUTING POWER' : `GRID OUTAGE (${Math.ceil(hub.outageDays)}d)`}</span>`
        );
      } else {
        badges.push('<span class="badge cyan">SENSOR ONLINE</span>');
      }
    } else {
      badges.push('<span class="badge dim">NO SENSOR</span>');
    }

    if (hub.infected && hub.detected) {
      const tag = hub.detectedEarly
        ? `DAY ${Math.max(3, Math.floor(hub.infectionAgeDays))} ALERT`
        : 'HOSPITAL OVERFLOW';
      badges.push(
        `<span class="badge ${hub.detectedEarly ? 'amber' : 'crimson'}">${tag} · ${Math.round(hub.severity)}%</span>`
      );
    }

    if (hub.immunity > 0) {
      badges.push(`<span class="badge emerald">IMMUNITY ${Math.round(hub.immunity)}%</span>`);
    }

    this.dockBadges.innerHTML = badges.join('');

    const anyDiscovered = snap.strains.some((s) => s.discovered);
    const dockKey = [
      hub.id,
      hub.hasSensor,
      hub.outageDays > 0,
      hub.reroutingPower,
      hub.infected,
      hub.detected,
      hub.diagnosed,
      hub.vaccinated,
      hub.immunity < 95,
      hub.immunity < 100,
      anyDiscovered,
      snap.budget >= GAME_COSTS.sensor,
      snap.budget >= GAME_COSTS.diagnostics,
      snap.budget >= GAME_COSTS.vaccine,
      snap.researchPoints >= GAME_COSTS.immunityBoostRP,
    ].join('|');

    if (dockKey === this.lastDockKey) {
      return;
    }
    this.lastDockKey = dockKey;

    // Build contextual actions
    this.dockActions.innerHTML = '';

    // 1. Reroute Emergency Power (highest urgency when grid failure occurs!)
    if (hub.hasSensor && hub.outageDays > 0) {
      const btn = this.createActionButton(
        'assets/sprites/generator_core.png',
        hub.reroutingPower ? 'Generators Active' : 'Reroute Power',
        hub.reroutingPower ? 'Restoring...' : 'FREE · Fast Restore',
        'urgent',
        hub.reroutingPower,
        () => this.sim.reroutePower(hub.id)
      );
      this.dockActions.appendChild(btn);
    }

    // 2. Deploy Wastewater Sensor
    if (!hub.hasSensor) {
      const canAfford = snap.budget >= GAME_COSTS.sensor;
      const btn = this.createActionButton(
        'assets/sprites/sensor_node.png',
        'Deploy Sensor',
        `$${GAME_COSTS.sensor} · Day 3 Radar`,
        'primary',
        !canAfford,
        () => this.sim.deploySensor(hub.id)
      );
      this.dockActions.appendChild(btn);
    }

    // 3. Run Point-of-Care Diagnostics
    if (hub.infected && hub.detected && !hub.diagnosed) {
      const canAfford = snap.budget >= GAME_COSTS.diagnostics;
      const btn = this.createActionButton(
        'assets/sprites/sensor_node.png',
        'Run Diagnostics',
        `$${GAME_COSTS.diagnostics} · +25 RP`,
        'primary',
        !canAfford,
        () => this.sim.runDiagnostics(hub.id)
      );
      this.dockActions.appendChild(btn);
    }

    // 4. Deploy Modular Platform Vaccine
    const canVaccinateHere =
      (hub.infected && hub.diagnosed) || (!hub.infected && anyDiscovered && hub.immunity < 95);
    if (canVaccinateHere) {
      const canAfford = snap.budget >= GAME_COSTS.vaccine;
      const btn = this.createActionButton(
        'assets/sprites/vaccine_pod.png',
        hub.vaccinated ? 'Re-Deploy Vaccine' : 'Deploy Vaccine',
        `$${GAME_COSTS.vaccine} · Build Immunity`,
        'vaccine',
        !canAfford,
        () => this.sim.deployVaccine(hub.id)
      );
      this.dockActions.appendChild(btn);
    }

    // 5. Instant Regional Immunity Upgrade (spend banked RP)
    if (hub.vaccinated || hub.hasSensor) {
      const canAffordRP = snap.researchPoints >= GAME_COSTS.immunityBoostRP && hub.immunity < 100;
      const btn = this.createActionButton(
        'assets/sprites/vaccine_pod.png',
        'Boost Immunity',
        `${GAME_COSTS.immunityBoostRP} RP · +45% Instant`,
        '',
        !canAffordRP,
        () => this.sim.boostRegionalImmunity(hub.id)
      );
      this.dockActions.appendChild(btn);
    }
  }

  private createActionButton(
    iconSrc: string,
    title: string,
    sub: string,
    extraClass: string,
    disabled: boolean,
    onClick: () => void
  ): HTMLButtonElement {
    const btn = document.createElement('button');
    btn.className = `action-btn ${extraClass}`.trim();
    btn.disabled = disabled;
    btn.innerHTML = `
      <img class="action-icon" src="${iconSrc}" alt="" />
      <span class="action-meta">
        <span class="action-title">${title}</span>
        <span class="action-sub">${sub}</span>
      </span>
    `;
    btn.addEventListener('click', onClick);
    return btn;
  }

  private renderVaccineModal(snap: SimulationSnapshot): void {
    const strain = snap.strains[0];
    const neededNames = strain.traits
      .map((id) => TRAITS.find((t) => t.id === id)?.name ?? id)
      .join(' + ');
    const matchCount = strain.traits.filter((t) => snap.activeFormula.includes(t)).length;
    const pct = Math.round((matchCount / Math.max(1, strain.traits.length)) * 100);

    this.vaccineStrainInfo.innerHTML = `
      Active Strain: <strong>${strain.name}</strong><br/>
      Required Traits: <strong style="color:#ffb84d">${neededNames}</strong> · Current Formula Match:
      <strong style="color:${pct === 100 ? '#34e0a1' : '#ff4d6d'}">${pct}%</strong>
    `;

    this.vaccineTraitGrid.innerHTML = '';
    for (const trait of TRAITS) {
      const selected = snap.activeFormula.includes(trait.id);
      const needed = strain.traits.includes(trait.id);
      const card = document.createElement('button');
      card.className = `trait-card ${selected ? 'selected' : ''} ${needed && !selected ? 'needed' : ''}`;
      card.innerHTML = `
        <span class="trait-name">
          <span>${trait.name}</span>
          <span>${selected ? '✓ ACTIVE' : needed ? '★ NEEDED' : '+'}</span>
        </span>
        <span class="trait-desc">${trait.shortDesc}</span>
      `;
      card.addEventListener('click', () => {
        this.sim.toggleFormulaTrait(trait.id);
      });
      this.vaccineTraitGrid.appendChild(card);
    }

    const hasVaccinated = snap.hubs.some((h) => h.vaccinated || h.immunity > 0);
    this.btnBoostGlobal.disabled =
      snap.researchPoints < GAME_COSTS.immunityBoostRP || !hasVaccinated;
    this.btnBoostGlobal.textContent = `Boost All Immunity (${GAME_COSTS.immunityBoostRP} RP)`;
  }

  private renderEndModal(snap: SimulationSnapshot): void {
    if (snap.victory) {
      this.endKicker.textContent = '90-Day Biosurveillance Mission Complete';
      this.endTitle.textContent = 'PANDEMIC PREVENTED';
      this.endBody.textContent =
        'Your global early-warning wastewater network intercepted novel spillovers at Day 3 and adapted modular vaccines faster than mutations could spread!';
    } else {
      this.endKicker.textContent = 'Global Spread Critical (100%)';
      this.endTitle.textContent = 'OUTBREAK UNCONTAINED';
      this.endBody.textContent =
        'Unmonitored outbreaks and power outages let the novel strain spread globally. Expand wastewater sensors early and keep emergency generators ready!';
    }

    const grade = !snap.victory
      ? 'C'
      : snap.peakSpread < 20 && snap.day3Intercepts >= 2
        ? 'S'
        : snap.peakSpread < 45
          ? 'A'
          : 'B';

    this.endStats.innerHTML = `
      <div class="summary-box"><div class="stat-label">Mission Grade</div><div class="stat-value emerald">${grade} (${snap.score} pts)</div></div>
      <div class="summary-box"><div class="stat-label">Day 3 Intercepts</div><div class="stat-value cyan">${snap.day3Intercepts}</div></div>
      <div class="summary-box"><div class="stat-label">Peak Global Spread</div><div class="stat-value amber">${snap.peakSpread}%</div></div>
      <div class="summary-box"><div class="stat-label">Outages Resolved</div><div class="stat-value cyan">${snap.outagesResolved}</div></div>
    `;
  }
}
