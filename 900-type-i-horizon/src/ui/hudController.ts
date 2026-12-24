import { CONCEPTS, PILLAR_META, POLICIES, TUTORIAL_STEPS } from '../sim/content';
import type { HorizonSimulation } from '../sim/simulation';
import type { SoundEngine } from '../audio/soundEngine';
import type { OutcomeType, PersistentRecord, PillarId, PolicyDef } from '../types';

export class HudController {
  private sim: HorizonSimulation;
  private sound: SoundEngine;
  private activeMobileTab: PillarId = 'power';
  private onSaveRecord: () => void;

  // Cached DOM references
  private titleOverlay = document.getElementById('title-overlay')!;
  private titleRecord = document.getElementById('title-record')!;
  private hudRoot = document.getElementById('hud-root')!;
  private hudYear = document.getElementById('hud-year')!;
  private hudKardashev = document.getElementById('hud-kardashev')!;
  private kardashevFill = document.getElementById('kardashev-fill')!;
  private btnPlayPause = document.getElementById('btn-play-pause')!;
  private btnSpeed = document.getElementById('btn-speed')!;
  private btnMute = document.getElementById('btn-mute')!;
  private guideCount = document.getElementById('guide-count')!;
  private tickerText = document.getElementById('ticker-text')!;
  private tagAtmosphere = document.getElementById('tag-atmosphere')!;
  private tagOrbit = document.getElementById('tag-orbit')!;

  private tooltipEl = document.getElementById('policy-tooltip')!;
  private tutorialOverlay = document.getElementById('tutorial-overlay')!;
  private tutStepBadge = document.getElementById('tut-step-badge')!;
  private tutTitle = document.getElementById('tut-title')!;
  private tutBody = document.getElementById('tut-body')!;
  private tutReal = document.getElementById('tut-realworld')!;
  private btnTutNext = document.getElementById('btn-tut-next')!;

  private conceptModal = document.getElementById('concept-modal')!;
  private conceptTitle = document.getElementById('concept-title')!;
  private conceptPlain = document.getElementById('concept-plain')!;
  private conceptReal = document.getElementById('concept-real')!;

  private crisisModal = document.getElementById('crisis-modal')!;
  private crisisPillarTag = document.getElementById('crisis-pillar-tag')!;
  private crisisTitle = document.getElementById('crisis-title')!;
  private crisisDesc = document.getElementById('crisis-desc')!;
  private crisisLearn = document.getElementById('crisis-learn')!;
  private crisisChoices = document.getElementById('crisis-choices')!;

  private guideModal = document.getElementById('guide-modal')!;
  private guideList = document.getElementById('guide-list')!;

  private endModal = document.getElementById('end-modal')!;
  private endCard = document.getElementById('end-card')!;
  private endKicker = document.getElementById('end-kicker')!;
  private endTitle = document.getElementById('end-title')!;
  private endDesc = document.getElementById('end-desc')!;
  private endLesson = document.getElementById('end-lesson')!;
  private endStats = document.getElementById('end-stats')!;
  private endActions = document.getElementById('end-actions')!;

  private panelEls: Record<PillarId, HTMLElement>;
  private lastHighlightedEl: Element | null = null;
  private lastCrisisRenderedId: string | null = null;
  private lastOutcomeRendered: OutcomeType = 'none';

  constructor(sim: HorizonSimulation, sound: SoundEngine, onSaveRecord: () => void) {
    this.sim = sim;
    this.sound = sound;
    this.onSaveRecord = onSaveRecord;

    this.panelEls = {
      power: document.getElementById('panel-power')!,
      bio: document.getElementById('panel-bio')!,
      ai: document.getElementById('panel-ai')!,
      space: document.getElementById('panel-space')!,
    };

    this.bindStaticEvents();
    this.buildPillarPanels();
    this.syncMobileTabs();
  }

  public showRecord(record: PersistentRecord): void {
    if (record.wins > 0 || record.bestKardashev > 0.731) {
      this.titleRecord.hidden = false;
      this.titleRecord.textContent = `Best: Type ${record.bestKardashev.toFixed(3)} | Type I Victories: ${record.wins} | Guide: ${record.unlockedConcepts.length}/${Object.keys(CONCEPTS).length}`;
    }
  }

  private bindStaticEvents(): void {
    document.getElementById('btn-start-mission')!.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.sound.playPolicy();
      this.sim.startNewMission(true);
    });

    document.getElementById('btn-start-skip-tut')!.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.sound.playClick();
      this.sim.startNewMission(false);
    });

    this.btnPlayPause.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.sound.playClick();
      this.sim.togglePause();
    });

    this.btnSpeed.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.sound.playClick();
      this.sim.toggleSpeed();
    });

    this.btnMute.addEventListener('click', () => {
      this.sound.toggleMute();
      this.updateMuteButton();
    });

    document.getElementById('btn-guide')!.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.sound.playClick();
      this.openGuide();
    });

    document.getElementById('btn-guide-close')!.addEventListener('click', () => {
      this.sound.playClick();
      this.closeGuide();
    });

    document.getElementById('kardashev-panel')!.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.sound.playConcept();
      this.openGuide();
    });

    document.getElementById('btn-tut-skip')!.addEventListener('click', () => {
      this.sound.playClick();
      this.sim.finishTutorial();
    });

    this.btnTutNext.addEventListener('click', () => {
      this.sound.playClick();
      this.sim.advanceTutorial();
    });

    document.getElementById('btn-concept-ok')!.addEventListener('click', () => {
      this.sound.playClick();
      this.sim.dismissCurrentConcept();
    });

    // Mobile tabs
    document.querySelectorAll<HTMLButtonElement>('#mobile-tabs .tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tab = btn.dataset.tab as PillarId | undefined;
        if (!tab) return;
        this.sound.unlockAndStartBgm();
        this.sound.playClick();
        this.activeMobileTab = tab;
        this.syncMobileTabs();
      });
    });

    // Hide tooltip on scroll/touch elsewhere
    window.addEventListener('pointerdown', (ev) => {
      const target = ev.target as HTMLElement | null;
      if (!target?.closest('.policy-btn')) {
        this.hideTooltip();
      }
    });
  }

  private buildPillarPanels(): void {
    const pillars: PillarId[] = ['power', 'bio', 'ai', 'space'];
    for (const pillar of pillars) {
      const el = this.panelEls[pillar];
      const meta = PILLAR_META[pillar];
      el.innerHTML = `
        <div class="pillar-head">
          <div class="pillar-title-wrap">
            <span class="pillar-icon">${meta.icon}</span>
            <span class="pillar-title">${meta.title}</span>
          </div>
          <span class="pillar-status" id="status-${pillar}">${meta.subtitle}</span>
        </div>
        <div class="policy-list" id="list-${pillar}"></div>
      `;

      const listEl = el.querySelector<HTMLElement>(`#list-${pillar}`)!;
      const policies = POLICIES.filter((p) => p.pillar === pillar);
      for (const policy of policies) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'policy-btn';
        btn.dataset.policyId = policy.id;
        btn.innerHTML = `
          <div class="policy-row-top">
            <span class="policy-name">${policy.name}</span>
            <span class="policy-lvl" data-lvl>Lv 0/${policy.maxLevel}</span>
          </div>
          <div class="policy-row-bottom">
            <span class="policy-effect">${policy.shortEffect}</span>
            <span class="policy-cost" data-cost></span>
          </div>
        `;

        btn.addEventListener('click', () => {
          this.sound.unlockAndStartBgm();
          if (this.sim.enactPolicy(policy.id)) {
            this.onSaveRecord();
          } else {
            this.showTooltip(policy, btn);
          }
        });

        btn.addEventListener('pointerenter', (ev) => {
          if (ev.pointerType !== 'touch') {
            this.showTooltip(policy, btn);
          }
        });
        btn.addEventListener('pointerleave', () => this.hideTooltip());

        listEl.appendChild(btn);
      }

      if (pillar === 'space') {
        const locked = document.createElement('div');
        locked.className = 'space-locked-box';
        locked.id = 'space-locked-box';
        locked.innerHTML = `
          <div class="space-locked-title">Orbital Frontier Locked</div>
          <div class="space-locked-req">
            Grow Clean Power &amp; Research (or enact 4 planetary upgrades) to unlock the Orbital Skyhook &amp; Dyson-Swarm Seed!
          </div>
        `;
        el.appendChild(locked);
      }
    }
  }

  private syncMobileTabs(): void {
    document.querySelectorAll<HTMLButtonElement>('#mobile-tabs .tab-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === this.activeMobileTab);
    });
    (['power', 'bio', 'ai', 'space'] as PillarId[]).forEach((p) => {
      this.panelEls[p].classList.toggle('mobile-active', p === this.activeMobileTab);
    });
  }

  public openGuide(): void {
    const unlocked = new Set(this.sim.state.unlockedConcepts);
    this.guideList.innerHTML = '';
    for (const c of Object.values(CONCEPTS)) {
      const isUnlocked = unlocked.has(c.id);
      const item = document.createElement('div');
      item.className = `guide-item${isUnlocked ? '' : ' locked'}`;
      item.innerHTML = isUnlocked
        ? `
          <div class="guide-item-title">${c.title}</div>
          <p class="guide-item-plain">${c.plainDefinition}</p>
          <p class="guide-item-real"><strong>Real Life:</strong> ${c.realWorldContext}</p>
        `
        : `
          <div class="guide-item-title">\uD83D\uDD12 ${c.title}</div>
          <p class="guide-item-plain">Explore policies and global events to unlock this real-world concept.</p>
        `;
      this.guideList.appendChild(item);
    }
    this.guideModal.hidden = false;
  }

  public closeGuide(): void {
    this.guideModal.hidden = true;
  }

  public isGuideOpen(): boolean {
    return !this.guideModal.hidden;
  }

  private showTooltip(policy: PolicyDef, anchor: HTMLElement): void {
    this.tooltipEl.innerHTML = `
      <div class="tt-title">${policy.name}</div>
      <div class="tt-desc">${policy.plainTooltip}</div>
      <div class="tt-real"><strong>In Real Life:</strong> ${policy.realWorldNote}</div>
    `;
    this.tooltipEl.hidden = false;

    const rect = anchor.getBoundingClientRect();
    const ttRect = this.tooltipEl.getBoundingClientRect();
    let left = rect.right + 10;
    if (left + ttRect.width > window.innerWidth - 12) {
      left = Math.max(12, rect.left - ttRect.width - 10);
    }
    let top = rect.top;
    if (top + ttRect.height > window.innerHeight - 12) {
      top = Math.max(12, window.innerHeight - ttRect.height - 12);
    }
    this.tooltipEl.style.left = `${Math.round(left)}px`;
    this.tooltipEl.style.top = `${Math.round(top)}px`;
  }

  private hideTooltip(): void {
    this.tooltipEl.hidden = true;
  }

  private updateMuteButton(): void {
    const muted = this.sound.isMuted();
    this.btnMute.setAttribute('aria-pressed', String(muted));
    this.btnMute.innerHTML = muted
      ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fda4af" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>'
      : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#7dd3fc" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';
  }

  public render(): void {
    const s = this.sim.state;

    // Screen visibility
    this.titleOverlay.hidden = s.screen !== 'title';
    this.hudRoot.hidden = s.screen === 'title';

    if (s.screen === 'title') {
      return;
    }

    // Top bar
    this.hudYear.textContent = `YEAR ${s.year}`;
    this.hudKardashev.textContent = `TYPE ${s.kardashev.toFixed(3)}`;
    const kPct = Math.max(0, Math.min(100, ((s.kardashev - 0.73) / 0.27) * 100));
    this.kardashevFill.style.width = `${kPct.toFixed(1)}%`;

    this.btnPlayPause.textContent = s.paused ? '\u25B6' : '\u275A\u275A';
    this.btnPlayPause.classList.toggle('active', s.paused);
    this.btnSpeed.textContent = `${s.speed}x`;
    this.btnSpeed.classList.toggle('active', s.speed === 2);
    this.updateMuteButton();

    const totalConcepts = Object.keys(CONCEPTS).length;
    this.guideCount.textContent = `${s.unlockedConcepts.length}/${totalConcepts}`;
    this.tickerText.textContent = s.tickerText;

    // Atmosphere & Orbit tags
    this.tagAtmosphere.textContent =
      s.carbon > 72 ? 'Warning: High Carbon' : s.carbon < 32 ? 'Crystal Cyan Sky' : 'Clearing Haze';
    const dysonLvl = s.policyLevels.dyson_seed ?? 0;
    const skyLvl = s.policyLevels.orbital_skyhook ?? 0;
    this.tagOrbit.textContent =
      dysonLvl > 0
        ? `Dyson Seed Ring Lv.${dysonLvl}`
        : skyLvl > 0
        ? `Skyhook Active Lv.${skyLvl}`
        : s.spaceUnlocked
        ? 'Orbit Ready!'
        : 'Low Orbit Idle';

    // Resource Telemetry Strip
    this.setStat('energy', `${Math.floor(s.energy)}`, `+${s.energyRate}/s`, false);
    this.setStat('innovation', `${Math.floor(s.innovation)}`, `+${s.innovationRate}/s`, false);
    this.setBarStat('carbon', s.carbon, s.carbon >= 72);
    this.setBarStat('bio', s.bio, s.bio <= 32);
    this.setBarStat('trust', s.trust, s.trust <= 32);
    this.setBarStat('ai', s.ai, s.ai <= 32);

    // Pillar statuses & policies
    document.getElementById('status-power')!.textContent = `${s.cleanPowerShare}% Clean`;
    document.getElementById('status-bio')!.textContent = `${Math.round(s.bio)}% Stable`;
    document.getElementById('status-ai')!.textContent = `${Math.round(s.ai)}% Aligned`;
    document.getElementById('status-space')!.textContent = s.spaceUnlocked ? 'Unlocked' : 'Locked';

    const spaceList = document.getElementById('list-space')!;
    const spaceLocked = document.getElementById('space-locked-box')!;
    spaceList.hidden = !s.spaceUnlocked;
    spaceLocked.hidden = s.spaceUnlocked;

    for (const p of POLICIES) {
      const btn = document.querySelector<HTMLButtonElement>(`.policy-btn[data-policy-id="${p.id}"]`);
      if (!btn) continue;
      const lvl = s.policyLevels[p.id] ?? 0;
      const maxed = lvl >= p.maxLevel;
      const affordable = this.sim.canAffordPolicy(p);
      const cost = this.sim.getPolicyCost(p);

      btn.querySelector('[data-lvl]')!.textContent = maxed ? 'MAX' : `Lv ${lvl}/${p.maxLevel}`;
      const costParts: string[] = [];
      if (!maxed) {
        if (cost.energy > 0) costParts.push(`${cost.energy}P`);
        if (cost.innovation > 0) costParts.push(`${cost.innovation}R`);
      }
      btn.querySelector('[data-cost]')!.textContent = maxed ? 'Active' : costParts.join(' ');
      btn.classList.toggle('affordable', affordable);
      btn.classList.toggle('maxed', maxed);
      btn.disabled = maxed || !affordable;
    }

    // 4-step Tutorial Spotlight
    this.renderTutorial();

    // Auto-triggered Concept Explanation Modal
    if (s.pendingConceptQueue.length > 0 && !s.activeCrisis && s.outcome === 'none') {
      const cId = s.pendingConceptQueue[0];
      const concept = CONCEPTS[cId];
      if (concept) {
        this.conceptTitle.textContent = concept.title;
        this.conceptPlain.textContent = concept.plainDefinition;
        this.conceptReal.textContent = concept.realWorldContext;
        this.conceptModal.hidden = false;
      }
    } else {
      this.conceptModal.hidden = true;
    }

    // Crisis Event Modal
    if (s.activeCrisis && s.outcome === 'none') {
      if (this.lastCrisisRenderedId !== s.activeCrisis.id) {
        this.lastCrisisRenderedId = s.activeCrisis.id;
        this.renderCrisisModal();
      }
      // Refresh choice affordability
      s.activeCrisis.choices.forEach((choice) => {
        const btn = this.crisisChoices.querySelector<HTMLButtonElement>(
          `[data-choice-id="${choice.id}"]`
        );
        if (btn) btn.disabled = !this.sim.canAffordChoice(choice);
      });
      this.crisisModal.hidden = false;
    } else {
      this.lastCrisisRenderedId = null;
      this.crisisModal.hidden = true;
    }

    // Outcome Modal (Win or Great Filter)
    if (s.outcome !== 'none') {
      if (this.lastOutcomeRendered !== s.outcome) {
        this.lastOutcomeRendered = s.outcome;
        this.renderOutcomeModal(s.outcome);
      }
      this.endModal.hidden = false;
    } else {
      this.lastOutcomeRendered = 'none';
      this.endModal.hidden = true;
    }
  }

  private setStat(key: string, val: string, rate: string, danger: boolean): void {
    document.getElementById(`val-${key}`)!.textContent = val;
    document.getElementById(`rate-${key}`)!.textContent = rate;
    document.querySelector(`.stat-pill[data-stat="${key}"]`)?.classList.toggle('danger', danger);
  }

  private setBarStat(key: string, pct: number, danger: boolean): void {
    const rounded = Math.round(pct);
    document.getElementById(`val-${key}`)!.textContent = `${rounded}%`;
    const bar = document.getElementById(`bar-${key}`) as HTMLElement | null;
    if (bar) bar.style.width = `${Math.max(0, Math.min(100, rounded))}%`;
    document.querySelector(`.stat-pill[data-stat="${key}"]`)?.classList.toggle('danger', danger);
  }

  private renderTutorial(): void {
    const s = this.sim.state;
    if (this.lastHighlightedEl) {
      this.lastHighlightedEl.classList.remove('tut-highlight');
      this.lastHighlightedEl = null;
    }

    if (!s.tutorialActive) {
      document.body.classList.remove('tutorial-open');
      this.tutorialOverlay.hidden = true;
      return;
    }

    document.body.classList.add('tutorial-open');
    const step = TUTORIAL_STEPS[s.tutorialStep] ?? TUTORIAL_STEPS[0];
    this.tutorialOverlay.hidden = false;
    this.tutStepBadge.textContent = `STEP ${s.tutorialStep + 1} OF ${TUTORIAL_STEPS.length}`;
    this.tutTitle.textContent = step.title;
    this.tutBody.textContent = step.body;
    this.tutReal.textContent = step.realWorldTip;
    this.btnTutNext.textContent =
      s.tutorialStep === TUTORIAL_STEPS.length - 1 ? 'Start Clock \u25B6' : 'Next \u2192';

    if (step.highlightSelector) {
      const target = document.querySelector(step.highlightSelector);
      if (target) {
        target.classList.add('tut-highlight');
        this.lastHighlightedEl = target;
      }
    }
  }

  private renderCrisisModal(): void {
    const c = this.sim.state.activeCrisis;
    if (!c) return;
    this.crisisPillarTag.textContent = PILLAR_META[c.pillar].title;
    this.crisisTitle.textContent = c.title;
    this.crisisDesc.textContent = c.description;
    this.crisisLearn.textContent = c.plainExplanation;
    this.crisisChoices.innerHTML = '';

    for (const choice of c.choices) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-btn';
      btn.dataset.choiceId = choice.id;
      btn.innerHTML = `
        <span class="choice-title">${choice.label}</span>
        <span class="choice-desc">${choice.description}</span>
        <span class="choice-tradeoff">${choice.tradeoffTag}</span>
      `;
      btn.addEventListener('click', () => {
        this.sound.playPolicy();
        this.sim.resolveCrisisChoice(choice.id);
        this.onSaveRecord();
      });
      this.crisisChoices.appendChild(btn);
    }
  }

  private renderOutcomeModal(outcome: OutcomeType): void {
    const s = this.sim.state;
    const isWin = outcome === 'win';
    this.endCard.classList.toggle('win', isWin);
    this.endCard.classList.toggle('loss', !isWin);

    if (isWin) {
      this.endKicker.textContent = 'COSMIC MILESTONE ACHIEVED';
      this.endTitle.textContent = 'Welcome to Type I Civilization!';
      this.endDesc.textContent =
        'Under your stewardship, humanity harmonized clean planetary energy, thriving ecosystems, aligned AI, and orbital engineering—stepping safely into the Solar System frontier!';
      this.endLesson.textContent =
        'Key Takeaway: Reaching Type I isn’t just about building bigger machines—it requires balancing energy, ecology, truth, and cooperation together.';
    } else if (outcome === 'filter_climate') {
      this.endKicker.textContent = 'GREAT FILTER DEBRIEF: CLIMATE COLLAPSE';
      this.endTitle.textContent = 'Carbon Budget Overwhelmed';
      this.endDesc.textContent =
        'Atmospheric carbon reached 100%, triggering runaway heatwaves and coastal collapse before clean power could scale up.';
      this.endLesson.textContent =
        'How to pass this filter: Pair Solar & Modular Thorium Reactors with Global Reforestation early so emissions drop below zero.';
    } else if (outcome === 'filter_bio') {
      this.endKicker.textContent = 'GREAT FILTER DEBRIEF: BIOSPHERE COLLAPSE';
      this.endTitle.textContent = 'Ecosystem & Health Breakdown';
      this.endDesc.textContent =
        'Biosphere stability fell to 0% as heat stress and biological outbreaks overwhelmed planetary life support.';
      this.endLesson.textContent =
        'How to pass this filter: Invest in Ocean Health, Reforestation, and Bio-Watch Early-Warning Labs before outbreaks compound.';
    } else {
      this.endKicker.textContent = 'GREAT FILTER DEBRIEF: AI & TRUST COLLAPSE';
      this.endTitle.textContent = 'Societal & Alignment Fracture';
      this.endDesc.textContent =
        'Public trust or AI safety fell to 0%, halting global cooperation and leaving critical infrastructure vulnerable.';
      this.endLesson.textContent =
        'How to pass this filter: Balance rapid Research with Media Literacy Hubs and AI Safety Audits so technology stays aligned with human values.';
    }

    this.endStats.innerHTML = `
      <div class="end-stat-box"><div class="end-stat-lbl">Kardashev Scale</div><div class="end-stat-num">Type ${s.kardashev.toFixed(3)}</div></div>
      <div class="end-stat-box"><div class="end-stat-lbl">Year Reached</div><div class="end-stat-num">${s.year}</div></div>
      <div class="end-stat-box"><div class="end-stat-lbl">Clean Power</div><div class="end-stat-num">${s.cleanPowerShare}%</div></div>
      <div class="end-stat-box"><div class="end-stat-lbl">Concepts Learned</div><div class="end-stat-num">${s.unlockedConcepts.length}/${Object.keys(CONCEPTS).length}</div></div>
    `;

    this.endActions.innerHTML = '';
    if (!isWin) {
      const rewindBtn = document.createElement('button');
      rewindBtn.type = 'button';
      rewindBtn.className = 'btn-primary';
      rewindBtn.textContent = '\u21BA Rewind & Recover';
      rewindBtn.addEventListener('click', () => {
        this.sound.playPolicy();
        this.sim.rewindCheckpoint();
      });
      this.endActions.appendChild(rewindBtn);
    } else {
      const contBtn = document.createElement('button');
      contBtn.type = 'button';
      contBtn.className = 'btn-secondary';
      contBtn.textContent = 'Continue Sandbox';
      contBtn.addEventListener('click', () => {
        this.sound.playClick();
        this.sim.continueSandbox();
      });
      this.endActions.appendChild(contBtn);
    }

    const restartBtn = document.createElement('button');
    restartBtn.type = 'button';
    restartBtn.className = isWin ? 'btn-primary' : 'btn-secondary';
    restartBtn.textContent = 'New Mission';
    restartBtn.addEventListener('click', () => {
      this.sound.playPolicy();
      this.sim.startNewMission(false);
    });
    this.endActions.appendChild(restartBtn);
  }
}
