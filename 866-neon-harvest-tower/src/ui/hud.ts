import {
  CONCEPTS,
  CROP_ORDER,
  CROPS,
  ROOFTOP_MODULES,
  ROOFTOP_ORDER,
  SPECTRUMS,
  TUTORIAL_STEPS,
} from '../data/gameData';
import type { GameAudio } from '../audio/sfx';
import type { Simulation } from '../sim/simulation';
import type { ConceptId, SimStateSnapshot, SpectrumId } from '../types';

export class HudController {
  private sim: Simulation;
  private audio: GameAudio;

  private titleOverlay = document.getElementById('title-overlay')!;
  private btnStart = document.getElementById('btn-start-game') as HTMLButtonElement;
  private hudRoot = document.getElementById('hud-root')!;

  private elWater = document.getElementById('hud-water')!;
  private elPower = document.getElementById('hud-power')!;
  private pillPower = document.getElementById('pill-power')!;
  private elFood = document.getElementById('hud-food')!;
  private elSat = document.getElementById('hud-sat')!;
  private elCredits = document.getElementById('hud-credits')!;
  private elScenario = document.getElementById('hud-scenario')!;

  private btnSpeed = document.getElementById('btn-speed') as HTMLButtonElement;
  private btnGlossary = document.getElementById('btn-glossary') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private spikeBanner = document.getElementById('grid-spike-banner')!;
  private spikeText = document.getElementById('spike-banner-text')!;
  private btnDimAll = document.getElementById('btn-dim-all') as HTMLButtonElement;
  private btnBattery = document.getElementById('btn-battery') as HTMLButtonElement;

  private tutBanner = document.getElementById('tutorial-banner')!;
  private tutBadge = document.getElementById('tut-badge')!;
  private tutText = document.getElementById('tut-text')!;
  private btnSkipTut = document.getElementById('btn-skip-tut') as HTMLButtonElement;

  private inspName = document.getElementById('insp-name')!;
  private inspTag = document.getElementById('insp-tag')!;
  private inspStatus = document.getElementById('insp-status')!;
  private inspControls = document.getElementById('insp-controls')!;

  private rooftopCount = document.getElementById('rooftop-count')!;
  private btnSchoolVisit = document.getElementById('btn-school-visit') as HTMLButtonElement;
  private btnRooftop = document.getElementById('btn-rooftop') as HTMLButtonElement;

  private toastArea = document.getElementById('toast-area')!;

  private modalBackdrop = document.getElementById('modal-backdrop')!;
  private modalBadge = document.getElementById('modal-badge')!;
  private modalTitle = document.getElementById('modal-title')!;
  private modalBody = document.getElementById('modal-body')!;
  private modalActions = document.getElementById('modal-actions')!;

  private lastInspectorSignature = '';
  private modalOpen = false;

  constructor(sim: Simulation, audio: GameAudio) {
    this.sim = sim;
    this.audio = audio;
    this.bindEvents();
    this.render(this.sim.getSnapshot());
  }

  private bindEvents(): void {
    const startHandler = () => {
      this.audio.initAndUnlock();
      this.audio.play('click');
      this.sim.startGame();
    };
    this.btnStart.addEventListener('click', startHandler);

    window.addEventListener('keydown', (e) => {
      if (this.sim.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        startHandler();
      } else if (e.key === 'Escape' && this.modalOpen) {
        this.closeModal();
      }
    });

    this.btnSpeed.addEventListener('click', () => {
      this.audio.play('click');
      this.sim.speedMultiplier = this.sim.speedMultiplier === 1 ? 2 : 1;
      this.btnSpeed.textContent = `${this.sim.speedMultiplier}x`;
    });

    this.btnGlossary.addEventListener('click', () => {
      this.audio.play('click');
      this.openGlossaryModal();
    });

    this.btnMute.addEventListener('click', () => {
      const muted = this.audio.toggleMute();
      this.btnMute.textContent = muted ? 'Muted' : 'SFX On';
    });

    this.btnDimAll.addEventListener('click', () => this.sim.dimAllIndoorFloors());
    this.btnBattery.addEventListener('click', () => this.sim.activateBatteryBoost());
    this.btnSkipTut.addEventListener('click', () => {
      this.audio.play('click');
      this.sim.skipTutorial();
    });

    this.btnSchoolVisit.addEventListener('click', () => this.sim.hostSchoolVisit());
    this.btnRooftop.addEventListener('click', () => {
      this.audio.play('click');
      this.openRooftopModal();
    });

    this.sim.on('stateChanged', (snap: SimStateSnapshot) => this.render(snap));
    this.sim.on('sfx', (key: any) => this.audio.play(key));
    this.sim.on('toast', (payload: { text: string; tone?: string }) => this.showToast(payload.text, payload.tone));
    this.sim.on('conceptTriggered', (conceptId: ConceptId) => this.openConceptModal(conceptId));
    this.sim.on('scenarioCleared', (data: { completed: { name: string }; next: { name: string; description: string } | null; allDone: boolean }) => {
      this.openScenarioModal(data.completed.name, data.next, data.allDone);
    });
  }

  private render(snap: SimStateSnapshot): void {
    const isPlaying = snap.screen === 'playing';
    this.titleOverlay.classList.toggle('hidden', isPlaying);
    this.hudRoot.classList.toggle('hidden', !isPlaying);
    if (!isPlaying) return;

    // Top stats
    this.elWater.textContent = `${snap.waterSavedPct}%`;
    this.elPower.textContent = `${snap.ledLoadKw} / ${snap.gridCapacityKw} kW`;
    this.pillPower.classList.toggle('danger', snap.isBrownout);
    this.pillPower.classList.toggle('warn', !snap.isBrownout && snap.ledLoadKw >= snap.gridCapacityKw * 0.8);
    this.elFood.textContent = snap.endlessMode ? `${snap.foodSecurity}` : `${snap.foodSecurity} / ${snap.targetFood}`;
    this.elSat.textContent = `${snap.satisfaction}%`;
    this.elCredits.textContent = `${snap.credits}c`;
    this.elScenario.textContent = snap.scenarioName;

    // Grid Spike banner
    this.spikeBanner.classList.toggle('hidden', !snap.gridSpike.active);
    if (snap.gridSpike.active) {
      const secs = Math.ceil(snap.gridSpike.timeRemaining);
      this.spikeText.textContent = snap.isBrownout
        ? `BROWNOUT! (${secs}s) LED load exceeds grid — dim lights or use battery!`
        : `GRID SPIKE (${secs}s) — Capacity reduced, staying stable!`;
    }

    // Tutorial banner
    const showTut = snap.tutorialStep < TUTORIAL_STEPS.length && !snap.gridSpike.active;
    this.tutBanner.classList.toggle('hidden', !showTut);
    if (showTut) {
      this.tutBadge.textContent = `Step ${snap.tutorialStep + 1}/${TUTORIAL_STEPS.length}`;
      this.tutText.textContent = TUTORIAL_STEPS[snap.tutorialStep];
    }

    // Community card
    this.rooftopCount.textContent = `${snap.unlockedModules.length}/3 Modules`;
    if (snap.schoolVisitCooldown > 0) {
      this.btnSchoolVisit.textContent = `School Visit (${snap.schoolVisitCooldown}s)`;
      this.btnSchoolVisit.disabled = true;
    } else {
      this.btnSchoolVisit.textContent = 'School Visit (20c • +12% Sat)';
      this.btnSchoolVisit.disabled = snap.credits < 20;
    }

    // Inspector header
    const slot = snap.slots.find((s) => s.id === snap.selectedSlotId) ?? snap.slots[0];
    this.inspName.textContent = slot.label;
    this.inspTag.textContent = slot.type === 'indoor' ? 'Aeroponic Tower' : 'Sunlit Soil Field';
    this.inspTag.className = `zone-tag ${slot.type}`;

    if (!slot.unlocked) {
      this.inspStatus.textContent = `Locked Floor • Expand for ${slot.unlockCost} Credits`;
    } else if (slot.cropId) {
      const crop = CROPS[slot.cropId];
      const pct = Math.round(slot.growth * 100);
      const pumpStr = slot.type === 'indoor' ? ` • Pump ${Math.round(slot.pumpHealth)}%` : ' • Free 0 kW Sunlight';
      this.inspStatus.textContent = `${crop.name} (${pct}%)${pumpStr}`;
    } else {
      this.inspStatus.textContent =
        slot.type === 'indoor'
          ? `Ready to plant • Ideal: Greens, Herbs & Berries • Pump ${Math.round(slot.pumpHealth)}%`
          : 'Ready to plant • Ideal: Golden Wheat & Sunlit Rice (0 kW LED)';
    }

    // Rebuild inspector controls only when structural state changes
    const readyFlag = slot.cropId && slot.growth >= 1 ? '1' : '0';
    const lowPumpFlag = slot.pumpHealth < 90 ? '1' : '0';
    const sig = `${slot.id}|${slot.unlocked}|${slot.cropId}|${readyFlag}|${slot.spectrum}|${slot.ecoUnlocked}|${lowPumpFlag}|${snap.credits >= 15}`;
    if (sig !== this.lastInspectorSignature) {
      this.lastInspectorSignature = sig;
      this.rebuildInspectorControls(slot, snap);
    }
  }

  private rebuildInspectorControls(slot: SimStateSnapshot['slots'][number], snap: SimStateSnapshot): void {
    this.inspControls.innerHTML = '';

    if (!slot.unlocked) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'action-btn';
      btn.textContent = `Unlock ${slot.label} (${slot.unlockCost}c)`;
      btn.addEventListener('click', () => this.sim.unlockSlot(slot.id));
      this.inspControls.appendChild(btn);
      return;
    }

    if (!slot.cropId) {
      // Show all 5 crops with clear ideal vs mismatch styling
      for (const cropId of CROP_ORDER) {
        const crop = CROPS[cropId];
        const isIdeal = crop.idealSystem === slot.type;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `crop-btn ${isIdeal ? 'ideal' : 'mismatch'}`;
        const powerNote = slot.type === 'indoor' ? `${crop.baseKwIndoor}kW` : '0kW Sun';
        btn.innerHTML = `
          <img src="${crop.spritePath}" alt="${crop.shortName}">
          <span>
            <span class="c-name">${crop.shortName} (${crop.plantCost}c)</span>
            <span class="c-meta">${isIdeal ? 'Ideal' : 'Mismatch'} • ${powerNote}</span>
          </span>
        `;
        btn.addEventListener('click', () => this.sim.plantCrop(slot.id, cropId));
        this.inspControls.appendChild(btn);
      }
      return;
    }

    // Crop is growing or ready
    if (slot.growth >= 1) {
      const harvestBtn = document.createElement('button');
      harvestBtn.type = 'button';
      harvestBtn.className = 'action-btn';
      harvestBtn.textContent = 'Harvest & Drone Deliver!';
      harvestBtn.addEventListener('click', () => this.sim.harvestSlot(slot.id));
      this.inspControls.appendChild(harvestBtn);
    }

    if (slot.type === 'indoor') {
      const specOrder: SpectrumId[] = ['standard', 'eco', 'turbo', 'dim'];
      for (const specId of specOrder) {
        const spec = SPECTRUMS[specId];
        const btn = document.createElement('button');
        btn.type = 'button';
        const isActive = slot.spectrum === specId;
        btn.className = `action-btn secondary ${isActive ? 'active-spec' : ''}`;
        if (specId === 'eco' && !slot.ecoUnlocked) {
          btn.textContent = `Upgrade Eco LED (${spec.upgradeCost}c)`;
        } else {
          btn.textContent = spec.shortName;
        }
        btn.addEventListener('click', () => this.sim.setSpectrum(slot.id, specId));
        this.inspControls.appendChild(btn);
      }

      const maintBtn = document.createElement('button');
      maintBtn.type = 'button';
      maintBtn.className = slot.pumpHealth < 55 ? 'action-btn amber' : 'action-btn secondary';
      maintBtn.textContent = `Pump Tune-Up (12c)`;
      maintBtn.addEventListener('click', () => this.sim.tuneUpSlot(slot.id));
      this.inspControls.appendChild(maintBtn);
    } else if (slot.growth < 1) {
      const note = document.createElement('span');
      note.className = 'inspector-sub';
      note.textContent = `Growing naturally in free outdoor sunlight (0 kW electricity).`;
      this.inspControls.appendChild(note);
    }

    // Also allow quick switching to other slots on mobile/desktop
    const otherHint = document.createElement('button');
    otherHint.type = 'button';
    otherHint.className = 'action-btn secondary';
    const nextIdx = (snap.slots.findIndex((s) => s.id === slot.id) + 1) % snap.slots.length;
    otherHint.textContent = `Next Zone →`;
    otherHint.addEventListener('click', () => {
      this.audio.play('click');
      this.sim.selectSlot(snap.slots[nextIdx].id);
    });
    this.inspControls.appendChild(otherHint);
  }

  private openConceptModal(conceptId: ConceptId): void {
    const def = CONCEPTS[conceptId];
    this.openModal(
      def.badge,
      def.title,
      `<p>${def.explanation}</p><div class="real-world-box"><strong>Real-World Connection:</strong> ${def.realWorld}</div>`,
      [{ label: 'Got It!', primary: true, onClick: () => this.closeModal() }]
    );
  }

  private openGlossaryModal(): void {
    const itemsHtml = Object.values(CONCEPTS)
      .map(
        (c) => `
        <div class="glossary-item">
          <h4>${c.title}</h4>
          <p>${c.explanation}</p>
        </div>`
      )
      .join('');
    this.openModal('K–12 Eco-Agritech Glossary', 'How Urban Vertical Farming Works', `<div class="glossary-list">${itemsHtml}</div>`, [
      { label: 'Back to Tower', primary: true, onClick: () => this.closeModal() },
    ]);
  }

  private openRooftopModal(): void {
    const snap = this.sim.getSnapshot();
    const rows = ROOFTOP_ORDER.map((modId) => {
      const def = ROOFTOP_MODULES[modId];
      const installed = snap.unlockedModules.includes(modId);
      const satMet = snap.satisfaction >= def.requiredSatisfaction;
      return `
        <div class="glossary-item" style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
          <div>
            <h4>${def.name} ${installed ? '(Installed)' : ''}</h4>
            <p>${def.benefitText}</p>
            <p style="font-size:12px;color:#99cbd4;margin-top:4px;">Requires ${def.requiredSatisfaction}% Satisfaction • Cost: ${def.cost} Credits</p>
          </div>
          <button class="action-btn ${installed ? 'secondary' : ''}" data-install-mod="${modId}" ${installed || !satMet || snap.credits < def.cost ? 'disabled' : ''}>
            ${installed ? 'Active' : satMet ? `Install (${def.cost}c)` : `Need ${def.requiredSatisfaction}% Sat`}
          </button>
        </div>`;
    }).join('');

    this.openModal('Rooftop Sustainability Bay', 'Unlock Clean-Tech Rooftop Modules', `<div class="glossary-list">${rows}</div>`, [
      { label: 'Close', primary: true, onClick: () => this.closeModal() },
    ]);

    this.modalBody.querySelectorAll('[data-install-mod]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const modId = (btn as HTMLElement).dataset.installMod as any;
        if (this.sim.installRooftopModule(modId)) {
          this.openRooftopModal();
        }
      });
    });
  }

  private openScenarioModal(
    completedName: string,
    next: { name: string; description: string } | null,
    allDone: boolean
  ): void {
    if (allDone) {
      this.openModal(
        'City Milestone Achieved!',
        'Zero-Runoff Food Hub Complete!',
        `<p>Amazing work, Urban Agritech Planner! You balanced neon LED energy math, saved water with aeroponics, grew sunlit staple grains, and rallied your community.</p>
         <div class="real-world-box"><strong>Continue Playing:</strong> Endless Mode is now unlocked so you can keep expanding your tower and experimenting!</div>`,
        [
          { label: 'Play Endless Mode', primary: true, onClick: () => this.closeModal() },
          {
            label: 'Restart Scenario 1',
            primary: false,
            onClick: () => {
              this.closeModal();
              this.sim.resetRun('playing');
            },
          },
        ]
      );
    } else {
      this.openModal(
        'Stage Complete! +45 Credits',
        `${completedName} Cleared!`,
        `<p>Next up: <strong>${next?.name}</strong></p><p>${next?.description}</p>`,
        [{ label: 'Continue!', primary: true, onClick: () => this.closeModal() }]
      );
    }
  }

  private openModal(
    badge: string,
    title: string,
    bodyHtml: string,
    buttons: Array<{ label: string; primary: boolean; onClick: () => void }>
  ): void {
    this.modalOpen = true;
    this.sim.paused = true;
    this.modalBadge.textContent = badge;
    this.modalTitle.textContent = title;
    this.modalBody.innerHTML = bodyHtml;
    this.modalActions.innerHTML = '';

    for (const b of buttons) {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = b.primary ? 'action-btn' : 'action-btn secondary';
      el.textContent = b.label;
      el.addEventListener('click', () => {
        this.audio.play('click');
        b.onClick();
      });
      this.modalActions.appendChild(el);
    }

    this.modalBackdrop.classList.remove('hidden');
  }

  private closeModal(): void {
    this.modalOpen = false;
    this.modalBackdrop.classList.add('hidden');
    this.sim.paused = false;
  }

  private showToast(text: string, tone = 'emerald'): void {
    const el = document.createElement('div');
    el.className = `toast-msg ${tone}`;
    el.textContent = text;
    this.toastArea.appendChild(el);
    window.setTimeout(() => {
      el.remove();
    }, 3600);
  }
}
