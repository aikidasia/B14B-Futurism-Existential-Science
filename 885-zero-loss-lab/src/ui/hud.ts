import type { LabAudio } from '../audio';
import { CONCEPTS, CONCEPT_LIST } from '../data/concepts';
import { MATERIALS, RIGS, getMaterialById, getRigByTier } from '../data/materials';
import type { LabSimulation } from '../simulation';
import type { CoolantType, SaveData } from '../types';

export interface HudCallbacks {
  onStartGame: () => void;
  onSaveChanged: () => void;
  onResetChamber: () => void;
}

export class HudController {
  private sim: LabSimulation;
  private audio: LabAudio;
  private save: SaveData;
  private callbacks: HudCallbacks;

  private titleOverlay = document.getElementById('title-overlay')!;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;

  private hudSampleName = document.getElementById('hud-sample-name')!;
  private hudRigName = document.getElementById('hud-rig-name')!;
  private hudRp = document.getElementById('hud-rp')!;
  private hudJournalBadge = document.getElementById('hud-journal-badge')!;
  private hudTcTarget = document.getElementById('hud-tc-target')!;

  private valTemp = document.getElementById('val-temp')!;
  private barTemp = document.getElementById('bar-temp')!;
  private markerTc = document.getElementById('marker-tc')!;

  private valField = document.getElementById('val-field')!;
  private barField = document.getElementById('bar-field')!;
  private markerHc = document.getElementById('marker-hc')!;

  private valResist = document.getElementById('val-resist')!;
  private barResist = document.getElementById('bar-resist')!;

  private valStability = document.getElementById('val-stability')!;
  private barStability = document.getElementById('bar-stability')!;
  private hudPhaseBadge = document.getElementById('hud-phase-badge')!;

  private hudCheckCount = document.getElementById('hud-check-count')!;
  private chkResist = document.getElementById('chk-resist')!;
  private chkResistBox = document.getElementById('chk-resist-box')!;
  private chkResistSub = document.getElementById('chk-resist-sub')!;
  private chkMeissner = document.getElementById('chk-meissner')!;
  private chkMeissnerBox = document.getElementById('chk-meissner-box')!;
  private chkMeissnerSub = document.getElementById('chk-meissner-sub')!;
  private chkStability = document.getElementById('chk-stability')!;
  private chkStabilityBox = document.getElementById('chk-stability-box')!;
  private chkStabilitySub = document.getElementById('chk-stability-sub')!;
  private btnSubmitClaim = document.getElementById('btn-submit-claim') as HTMLButtonElement;

  private btnLn2 = document.getElementById('btn-ln2') as HTMLButtonElement;
  private btnLhe = document.getElementById('btn-lhe') as HTMLButtonElement;
  private lblCoolantFloor = document.getElementById('lbl-coolant-floor')!;
  private sliderCool = document.getElementById('slider-cool') as HTMLInputElement;
  private lblCoolRate = document.getElementById('lbl-cool-rate')!;
  private sliderField = document.getElementById('slider-field') as HTMLInputElement;
  private lblMagField = document.getElementById('lbl-mag-field')!;
  private btnStabilize = document.getElementById('btn-stabilize') as HTMLButtonElement;
  private btnResetChamber = document.getElementById('btn-reset-chamber') as HTMLButtonElement;

  private btnDatabase = document.getElementById('btn-database') as HTMLButtonElement;
  private btnJournal = document.getElementById('btn-journal') as HTMLButtonElement;
  private btnGlossary = document.getElementById('btn-glossary') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private assistantBanner = document.getElementById('assistant-banner')!;
  private assistantTag = document.getElementById('assistant-tag')!;
  private assistantText = document.getElementById('assistant-text')!;
  private btnAssistantDismiss = document.getElementById('btn-assistant-dismiss') as HTMLButtonElement;

  private modalConcept = document.getElementById('modal-concept')!;
  private conceptTitle = document.getElementById('concept-title')!;
  private conceptPlain = document.getElementById('concept-plain')!;
  private conceptRealworld = document.getElementById('concept-realworld')!;

  private modalDatabase = document.getElementById('modal-database')!;
  private dbGrid = document.getElementById('db-grid')!;

  private modalJournal = document.getElementById('modal-journal')!;
  private journalContent = document.getElementById('journal-content')!;

  private modalGlossary = document.getElementById('modal-glossary')!;
  private glossaryContent = document.getElementById('glossary-content')!;

  private bannerAutoHideTimer = 0;

  constructor(sim: LabSimulation, audio: LabAudio, save: SaveData, callbacks: HudCallbacks) {
    this.sim = sim;
    this.audio = audio;
    this.save = save;
    this.callbacks = callbacks;
    this.bindEvents();
    this.renderGlossary();
    this.syncStaticUi();
  }

  public enableStartButton(): void {
    this.btnStart.disabled = false;
    this.btnStart.textContent = 'Enter Lab';
  }

  public hideTitleOverlay(): void {
    this.titleOverlay.classList.add('hidden');
    document.getElementById('hud-root')?.classList.remove('hidden-on-title');
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('ui_click');
      this.callbacks.onStartGame();
    });

    this.btnLn2.addEventListener('click', () => this.selectCoolant('LN2'));
    this.btnLhe.addEventListener('click', () => this.selectCoolant('LHe'));

    this.sliderCool.addEventListener('input', () => {
      this.audio.unlockAndStartBgm();
      const val = Number(this.sliderCool.value);
      this.sim.setCoolingValve(val);
      this.lblCoolRate.textContent = `${val}%`;
      if (val > 15) this.audio.playSfx('cryo_hiss', { volume: 0.28, minGapMs: 320 });
    });

    this.sliderField.addEventListener('input', () => {
      this.audio.unlockAndStartBgm();
      const val = Number(this.sliderField.value);
      this.sim.setTargetField(val);
      this.lblMagField.textContent = `${val.toFixed(1)} T`;
      if (val > 0.5) this.audio.playSfx('mag_hum', { volume: 0.26, minGapMs: 320 });
    });

    this.btnStabilize.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('check_stamp', { volume: 0.4 });
      this.sim.triggerStabilizePulse();
    });

    this.btnResetChamber.addEventListener('click', () => {
      this.audio.playSfx('ui_click');
      this.callbacks.onResetChamber();
      this.syncSlidersFromSim();
    });

    this.btnSubmitClaim.addEventListener('click', () => {
      this.handleSubmitFinding();
    });

    this.btnDatabase.addEventListener('click', () => {
      this.audio.playSfx('ui_click');
      this.renderDatabase();
      this.modalDatabase.classList.add('open');
    });
    document.getElementById('btn-db-close')!.addEventListener('click', () => {
      this.audio.playSfx('ui_click');
      this.modalDatabase.classList.remove('open');
    });

    this.btnJournal.addEventListener('click', () => {
      this.audio.playSfx('ui_click');
      this.renderJournal();
      this.modalJournal.classList.add('open');
    });
    document.getElementById('btn-journal-close')!.addEventListener('click', () => {
      this.audio.playSfx('ui_click');
      this.modalJournal.classList.remove('open');
    });

    this.btnGlossary.addEventListener('click', () => {
      this.audio.playSfx('ui_click');
      this.modalGlossary.classList.add('open');
    });
    document.getElementById('btn-glossary-close')!.addEventListener('click', () => {
      this.audio.playSfx('ui_click');
      this.modalGlossary.classList.remove('open');
    });

    const closeConcept = () => {
      this.audio.playSfx('ui_click');
      this.modalConcept.classList.remove('open');
    };
    document.getElementById('btn-concept-close')!.addEventListener('click', closeConcept);
    document.getElementById('btn-concept-ok')!.addEventListener('click', closeConcept);

    this.btnAssistantDismiss.addEventListener('click', () => {
      this.audio.playSfx('ui_click');
      this.assistantBanner.classList.remove('visible');
    });

    this.btnMute.addEventListener('click', () => {
      const muted = this.audio.toggleMute();
      this.save.muted = muted;
      this.btnMute.textContent = muted ? 'SFX Off' : 'SFX On';
      this.callbacks.onSaveChanged();
    });

    // Keyboard shortcuts for desktop accessibility
    window.addEventListener('keydown', (e) => {
      if (this.sim.state.screen !== 'playing') return;
      if (e.code === 'Space') {
        e.preventDefault();
        this.sim.triggerStabilizePulse();
        this.audio.playSfx('check_stamp', { volume: 0.35 });
      } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        this.sim.setCoolingValve(this.sim.state.coolingValve - 10);
        this.syncSlidersFromSim();
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        this.sim.setCoolingValve(this.sim.state.coolingValve + 10);
        this.syncSlidersFromSim();
      } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        this.sim.setTargetField(this.sim.state.targetFieldT + 0.5);
        this.syncSlidersFromSim();
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        this.sim.setTargetField(this.sim.state.targetFieldT - 0.5);
        this.syncSlidersFromSim();
      }
    });
  }

  public selectCoolant(coolant: CoolantType): void {
    this.audio.unlockAndStartBgm();
    this.audio.playSfx('ui_click');
    this.sim.setCoolant(coolant);
    this.btnLn2.classList.toggle('active', coolant === 'LN2');
    this.btnLhe.classList.toggle('active', coolant === 'LHe');
    this.lblCoolantFloor.textContent = coolant === 'LN2' ? 'Floor: 77 K' : 'Floor: 4 K';
    if (coolant === 'LHe') {
      this.maybeShowConcept('coolants');
    }
  }

  public syncSlidersFromSim(): void {
    const s = this.sim.state;
    const rig = this.sim.getRig();
    this.sliderCool.value = String(Math.round(s.coolingValve));
    this.lblCoolRate.textContent = `${Math.round(s.coolingValve)}%`;
    this.sliderField.max = String(rig.maxFieldT);
    this.sliderField.value = s.targetFieldT.toFixed(1);
    this.lblMagField.textContent = `${s.targetFieldT.toFixed(1)} T`;
    this.btnLn2.classList.toggle('active', s.coolant === 'LN2');
    this.btnLhe.classList.toggle('active', s.coolant === 'LHe');
    this.lblCoolantFloor.textContent = s.coolant === 'LN2' ? 'Floor: 77 K' : 'Floor: 4 K';
  }

  public syncStaticUi(): void {
    const mat = this.sim.getMaterial();
    const rig = this.sim.getRig();
    this.hudSampleName.textContent = mat.name;
    this.hudRigName.textContent = rig.shortName;
    this.hudRp.textContent = `${this.save.researchPoints} RP`;
    this.hudTcTarget.textContent = mat.isTrueSuperconductor ? `Tc: ${mat.tcK} K` : 'Claimed Tc: 295 K';
    this.btnMute.textContent = this.audio.isMuted() ? 'SFX Off' : 'SFX On';

    // Next peer review milestone indicator
    const nextRig = RIGS.find((r) => r.tier === this.save.rigTier + 1);
    const pendingToPublish = Math.max(0, this.save.completedMaterials.length - this.save.publishedCount);
    if (nextRig) {
      this.hudJournalBadge.textContent = `${this.save.publishedCount}/${nextRig.requiredPublished}`;
    } else {
      this.hudJournalBadge.textContent = `${this.save.publishedCount} Pub`;
    }
    this.hudJournalBadge.classList.toggle('pulse', pendingToPublish > 0);

    // Marker for Tc along temperature track (4..295 K)
    const tcPct = mat.isTrueSuperconductor ? ((mat.tcK - 4) / 291) * 100 : 100;
    this.markerTc.style.left = `${Math.max(2, Math.min(98, tcPct))}%`;

    this.syncSlidersFromSim();
  }

  public showAssistantMessage(tag: string, message: string, autoHideSec = 0): void {
    this.assistantTag.textContent = tag;
    this.assistantText.textContent = message;
    this.assistantBanner.classList.add('visible');
    this.bannerAutoHideTimer = autoHideSec;
  }

  public showTutorialStep(): void {
    if (this.save.tutorialStep === 0) {
      this.showAssistantMessage(
        'NOVA-7 • TUTORIAL 1/3',
        'Welcome to Zero-Loss Lab! Drag the Cryo Nozzle onto the chamber—or slide Cryo Valve Flow to ~65%—to cool YBCO Ceramic below 92 K.',
      );
    } else if (this.save.tutorialStep === 1) {
      this.showAssistantMessage(
        'NOVA-7 • TUTORIAL 2/3',
        'Awesome! Resistance dropped to 0.000 Ω! Now slide Magnetic Field to ~3.0 T (or drag the Flux Probe) to trigger Meissner Levitation!',
      );
    } else if (this.save.tutorialStep === 2) {
      this.showAssistantMessage(
        'NOVA-7 • TUTORIAL 3/3',
        'Look at that frictionless Maglev glide! Hold steady until all 3 Replication Checklist boxes check off, then click "Verify & Log Finding"!',
      );
    }
  }

  public maybeShowConcept(conceptId: string): void {
    if (this.save.seenConcepts.includes(conceptId)) return;
    const entry = CONCEPTS[conceptId];
    if (!entry) return;
    this.save.seenConcepts.push(conceptId);
    this.callbacks.onSaveChanged();

    this.conceptTitle.textContent = entry.title;
    this.conceptPlain.textContent = entry.plainSummary;
    this.conceptRealworld.innerHTML = `<strong>Why It Matters:</strong> ${entry.realWorldConnection.replace('Real-World Link: ', '')}`;
    this.modalConcept.classList.add('open');
  }

  public handleSubmitFinding(): boolean {
    const s = this.sim.state;
    const mat = this.sim.getMaterial();
    if (!s.checklist.readyToSubmit) return false;

    const firstTime = !this.save.completedMaterials.includes(mat.id);
    const reward = firstTime ? mat.rewardRp : Math.round(mat.rewardRp * 0.35);
    this.save.researchPoints += reward;
    if (firstTime) {
      this.save.completedMaterials.push(mat.id);
    }
    if (this.save.tutorialStep < 3) {
      this.save.tutorialStep = 3;
    }

    this.audio.playSfx('publish_fanfare', { volume: 0.6 });
    this.callbacks.onSaveChanged();
    this.syncStaticUi();

    if (mat.isHypedClaim) {
      this.showAssistantMessage(
        'NOVA-7 • CLAIM DEBUNKED!',
        `Great scientific rigor! You proved ${mat.name} never reaches 0.000 Ω (+${reward} RP). Open Journal to publish your replication report!`,
        9,
      );
    } else {
      this.showAssistantMessage(
        'NOVA-7 • FINDING LOGGED!',
        `Verified ${mat.name} superconductivity (+${reward} RP)! Open Database to order new compounds or Journal to publish for Peer Review.`,
        9,
      );
    }

    if (this.save.completedMaterials.length >= 1) {
      this.maybeShowConcept('peer_review');
    }

    // Reset checklist for next run or repeat test
    this.sim.resetChamber(false);
    this.syncSlidersFromSim();
    return true;
  }

  public updateFrame(dt: number): void {
    if (this.bannerAutoHideTimer > 0) {
      this.bannerAutoHideTimer -= dt;
      if (this.bannerAutoHideTimer <= 0) {
        this.assistantBanner.classList.remove('visible');
      }
    }

    const s = this.sim.state;
    const mat = this.sim.getMaterial();
    const rig = this.sim.getRig();

    // Advance interactive tutorial steps automatically
    if (s.screen === 'playing' && this.save.tutorialStep === 0 && s.isSuperconducting) {
      this.save.tutorialStep = 1;
      this.callbacks.onSaveChanged();
      this.showTutorialStep();
    } else if (s.screen === 'playing' && this.save.tutorialStep === 1 && s.isSuperconducting && s.magneticFieldT >= 1.5) {
      this.save.tutorialStep = 2;
      this.callbacks.onSaveChanged();
      this.showTutorialStep();
    }

    // Telemetry values & progress bars
    this.valTemp.textContent = `${s.temperatureK.toFixed(1)} K`;
    const tempPct = ((s.temperatureK - 4) / 291) * 100;
    this.barTemp.style.width = `${Math.max(1, Math.min(100, tempPct))}%`;

    this.valField.textContent = `${s.magneticFieldT.toFixed(2)} T`;
    const fieldPct = (s.magneticFieldT / rig.maxFieldT) * 100;
    this.barField.style.width = `${Math.max(0, Math.min(100, fieldPct))}%`;
    const hcPct = Math.min(100, (s.currentHcT / rig.maxFieldT) * 100);
    this.markerHc.style.left = `${Math.max(1, Math.min(99, hcPct))}%`;
    this.markerHc.style.opacity = s.currentHcT > 0.1 ? '1' : '0.2';

    this.valResist.textContent = s.resistanceOhm < 0.001 ? '0.000 Ω' : `${s.resistanceOhm.toFixed(1)} Ω`;
    this.valResist.className = s.resistanceOhm < 0.001 ? 'meter-val zero' : 'meter-val';
    const resPct = Math.min(100, (s.resistanceOhm / Math.max(1, mat.baseResistanceOhm)) * 100);
    this.barResist.style.width = `${resPct}%`;

    this.valStability.textContent = `${Math.round(s.thermalStability)}%`;
    this.valStability.className =
      s.thermalStability < 30 ? 'meter-val crit' : s.thermalStability < 65 ? 'meter-val warn' : 'meter-val';
    this.barStability.style.width = `${Math.round(s.thermalStability)}%`;

    // Phase badge
    if (s.thermalStability < 35) {
      this.hudPhaseBadge.textContent = 'WARNING: THERMAL SHOCK RISK!';
      this.hudPhaseBadge.className = 'phase-badge warning';
    } else if (s.isSuperconducting) {
      this.hudPhaseBadge.textContent =
        s.magneticFieldT >= 1.5 ? 'MEISSNER LEVITATION LOCKED' : 'SUPERCONDUCTING (0.000 Ω)';
      this.hudPhaseBadge.className = 'phase-badge super';
    } else if (!mat.isTrueSuperconductor && s.temperatureK < 100) {
      this.hudPhaseBadge.textContent = 'RESISTANCE PERSISTS (NON-SC)';
      this.hudPhaseBadge.className = 'phase-badge warning';
    } else {
      this.hudPhaseBadge.textContent = 'NORMAL CONDUCTING STATE';
      this.hudPhaseBadge.className = 'phase-badge';
    }

    // Scientific Replication Checklist update
    const c = s.checklist;
    if (mat.isTrueSuperconductor) {
      const doneCount =
        (c.zeroResistancePassed ? 1 : 0) + (c.meissnerPassed ? 1 : 0) + (c.stabilityPassed ? 1 : 0);
      this.hudCheckCount.textContent = `${doneCount}/3`;

      this.chkResist.className = c.zeroResistancePassed ? 'check-item passed' : 'check-item';
      this.chkResistBox.textContent = c.zeroResistancePassed ? '✓' : '';
      this.chkResistSub.textContent = c.zeroResistancePassed
        ? 'Verified 0.000 Ω Cooper-pair flow!'
        : `Cool below ${mat.tcK} K (${mat.tcK < 77 ? 'use LHe 4 K' : 'LN₂ or LHe'})`;

      this.chkMeissner.className = c.meissnerPassed ? 'check-item passed' : 'check-item';
      this.chkMeissnerBox.textContent = c.meissnerPassed ? '✓' : '';
      this.chkMeissnerSub.textContent = c.meissnerPassed
        ? 'Flux expelled & carriage levitating!'
        : 'Apply ≥ 1.5 T while superconducting';

      this.chkStability.className = c.stabilityPassed ? 'check-item passed' : 'check-item';
      this.chkStabilityBox.textContent = c.stabilityPassed ? '✓' : '';
      this.chkStabilitySub.textContent = c.stabilityPassed
        ? 'Thermal stability confirmed ≥ 70%'
        : 'Keep cooling smooth & stability ≥ 70%';

      this.btnSubmitClaim.disabled = !c.readyToSubmit;
      this.btnSubmitClaim.className = 'btn btn-success';
      this.btnSubmitClaim.textContent = c.readyToSubmit ? 'Verify & Log Finding' : 'Complete Checklist';
    } else {
      // Hyped room-temp claim skepticism checklist!
      const doneCount = (c.testedColdEnough ? 1 : 0) + (c.testedHighField ? 1 : 0) + (c.stabilityPassed ? 1 : 0);
      this.hudCheckCount.textContent = `${doneCount}/3`;

      this.chkResist.className = c.testedColdEnough ? 'check-item failed-claim' : 'check-item';
      this.chkResistBox.textContent = c.testedColdEnough ? '!' : '';
      this.chkResistSub.textContent = c.testedColdEnough
        ? `Failed! Resistance stayed ≥ ${mat.minFakeResistanceOhm} Ω`
        : 'Cool below 80 K to test 0.000 Ω claim';

      this.chkMeissner.className = c.testedHighField ? 'check-item failed-claim' : 'check-item';
      this.chkMeissnerBox.textContent = c.testedHighField ? '!' : '';
      this.chkMeissnerSub.textContent = c.testedHighField
        ? 'Failed! Weak diamagnetic tilt only'
        : 'Apply ≥ 2.0 T to test Meissner lift';

      this.chkStability.className = c.stabilityPassed ? 'check-item passed' : 'check-item';
      this.chkStabilityBox.textContent = c.stabilityPassed ? '✓' : '';
      this.chkStabilitySub.textContent = c.stabilityPassed
        ? 'Replication data cleanly recorded'
        : 'Maintain ≥ 70% stability during test';

      this.btnSubmitClaim.disabled = !c.readyToSubmit;
      this.btnSubmitClaim.className = 'btn btn-amber';
      this.btnSubmitClaim.textContent = c.readyToSubmit ? 'Debunk Hyped Claim' : 'Gather Evidence';
    }
  }

  private renderDatabase(): void {
    this.dbGrid.innerHTML = '';
    for (const mat of MATERIALS) {
      const unlocked = this.save.unlockedMaterials.includes(mat.id);
      const completed = this.save.completedMaterials.includes(mat.id);
      const active = this.sim.state.materialId === mat.id;
      const rigLocked = this.save.rigTier < mat.requiredRigTier;

      const card = document.createElement('div');
      card.className = `db-card${active ? ' active' : ''}${completed ? ' verified' : ''}`;

      const chips = [
        `<span class="db-chip">${mat.isTrueSuperconductor ? `Tc: ${mat.tcK} K` : 'Claimed: 295 K'}</span>`,
        `<span class="db-chip">Hc: ${mat.hcT} T</span>`,
        mat.isHypedClaim ? `<span class="db-chip hyped">Hyped Claim</span>` : '',
        completed ? `<span class="db-chip done">${mat.isHypedClaim ? 'Debunked' : 'Verified'}</span>` : '',
      ].join('');

      card.innerHTML = `
        <div class="db-card-head">
          <div>
            <div class="db-name">${mat.name}</div>
            <div class="db-formula">${mat.formula}</div>
          </div>
          <span class="db-chip" style="color: var(--amber);">+${mat.rewardRp} RP</span>
        </div>
        <div class="db-stats">${chips}</div>
        <div class="db-desc">${mat.description}</div>
      `;

      const actionBtn = document.createElement('button');
      actionBtn.className = active ? 'btn' : unlocked ? 'btn btn-primary' : 'btn btn-amber';
      actionBtn.style.width = '100%';

      if (active) {
        actionBtn.textContent = 'Loaded in Chamber';
        actionBtn.disabled = true;
      } else if (rigLocked) {
        const reqRig = getRigByTier(mat.requiredRigTier);
        actionBtn.textContent = `Needs ${reqRig.shortName}`;
        actionBtn.disabled = true;
      } else if (unlocked) {
        actionBtn.textContent = 'Load into Chamber';
        actionBtn.addEventListener('click', () => {
          this.audio.playSfx('ui_click');
          this.sim.selectMaterial(mat.id);
          this.syncStaticUi();
          this.modalDatabase.classList.remove('open');
          if (mat.isHypedClaim) {
            this.maybeShowConcept('skepticism');
          } else if (mat.tcK < 77) {
            this.maybeShowConcept('coolants');
          }
          this.showAssistantMessage('NOVA-7 • SAMPLE LOADED', mat.claimNote, 7);
        });
      } else {
        const canAfford = this.save.researchPoints >= mat.costRp;
        actionBtn.textContent = `Order Formula (${mat.costRp} RP)`;
        actionBtn.disabled = !canAfford;
        actionBtn.addEventListener('click', () => {
          if (this.save.researchPoints < mat.costRp) return;
          this.save.researchPoints -= mat.costRp;
          this.save.unlockedMaterials.push(mat.id);
          this.sim.selectMaterial(mat.id);
          this.audio.playSfx('check_stamp');
          this.callbacks.onSaveChanged();
          this.syncStaticUi();
          this.modalDatabase.classList.remove('open');
          if (mat.isHypedClaim) {
            this.maybeShowConcept('skepticism');
          }
          this.showAssistantMessage('NOVA-7 • FORMULA DELIVERED', mat.claimNote, 7);
        });
      }

      card.appendChild(actionBtn);
      this.dbGrid.appendChild(card);
    }
  }

  private renderJournal(): void {
    const unpublished = Math.max(0, this.save.completedMaterials.length - this.save.publishedCount);
    const verifiedList = this.save.completedMaterials
      .map((id) => {
        const m = getMaterialById(id);
        return `<span class="db-chip done">${m.name} (${m.isHypedClaim ? 'Debunked' : 'Verified'})</span>`;
      })
      .join(' ');

    this.journalContent.innerHTML = `
      <div class="db-card">
        <div class="db-card-head">
          <div class="db-name">Peer-Reviewed Publications</div>
          <span class="db-chip done">${this.save.publishedCount} Published</span>
        </div>
        <div class="db-desc">
          Completed lab replications ready for peer review: <strong style="color: var(--cyan);">${unpublished}</strong>
        </div>
        <div class="db-stats">${verifiedList || '<span class="db-chip">No logged findings yet</span>'}</div>
        <button class="btn btn-primary" id="btn-publish-paper" ${unpublished <= 0 ? 'disabled' : ''}>
          ${unpublished > 0 ? `Publish ${unpublished} Finding${unpublished > 1 ? 's' : ''} to Journal` : 'Verify or Debunk a Sample First'}
        </button>
      </div>
    `;

    const rigList = document.createElement('div');
    rigList.className = 'db-grid';
    for (const rig of RIGS) {
      const unlocked = this.save.rigTier >= rig.tier;
      const card = document.createElement('div');
      card.className = `db-card${unlocked ? ' verified' : ''}`;
      card.innerHTML = `
        <div class="db-card-head">
          <div class="db-name">${rig.name}</div>
          <span class="db-chip ${unlocked ? 'done' : ''}">${unlocked ? 'Unlocked' : `Need ${rig.requiredPublished} Pub`}</span>
        </div>
        <div class="db-stats">
          <span class="db-chip">Max Field: ${rig.maxFieldT} T</span>
          <span class="db-chip">Cooling: ${rig.coolingPower.toFixed(1)}×</span>
        </div>
        <div class="db-desc">${rig.description}<br><em style="color: var(--cyan);">${rig.realWorldNote}</em></div>
      `;
      rigList.appendChild(card);
    }
    this.journalContent.appendChild(rigList);

    const publishBtn = document.getElementById('btn-publish-paper');
    publishBtn?.addEventListener('click', () => {
      if (unpublished <= 0) return;
      this.save.publishedCount += unpublished;
      let upgradedRigName = '';
      for (const rig of RIGS) {
        if (this.save.publishedCount >= rig.requiredPublished && this.save.rigTier < rig.tier) {
          this.save.rigTier = rig.tier;
          this.sim.setRigTier(rig.tier);
          upgradedRigName = rig.name;
        }
      }
      this.audio.playSfx('publish_fanfare', { volume: 0.75 });
      this.callbacks.onSaveChanged();
      this.syncStaticUi();
      this.renderJournal();
      if (upgradedRigName) {
        this.showAssistantMessage(
          'NOVA-7 • RIG UPGRADE UNLOCKED!',
          `Your peer-reviewed papers unlocked the ${upgradedRigName}! Higher Tesla fields and new materials are now available in the Database.`,
          9,
        );
      }
    });
  }

  private renderGlossary(): void {
    this.glossaryContent.innerHTML = CONCEPT_LIST.map(
      (c) => `
      <div class="db-card">
        <div class="db-name" style="color: var(--cyan);">${c.title}</div>
        <div class="db-desc" style="color: var(--text-main);">${c.plainSummary}</div>
        <div class="concept-realworld">${c.realWorldConnection}</div>
      </div>
    `,
    ).join('');
  }
}
