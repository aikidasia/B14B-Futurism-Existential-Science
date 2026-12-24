import {
  ActiveTestResult,
  ConceptDef,
  LabState,
  MaterialId,
  PropertyKey
} from '../types';
import {
  CONCEPTS,
  getMaterialById,
  MATERIALS,
  MISSIONS,
  PROPERTY_META
} from '../data/labData';

export interface LabUICallbacks {
  onStartLab: () => void;
  onSelectOrBuyMaterial: (id: MaterialId) => void;
  onSliderChange: (prop: PropertyKey, value: number) => void;
  onRunStressTest: () => void;
  onCryoVent: () => void;
  onToggleMute: () => void;
  onResetMissionCredits: () => void;
  onNextMission: () => void;
  onRestartCampaign: () => void;
}

const PROPERTY_ORDER: PropertyKey[] = ['tensile', 'toughness', 'density', 'thermal'];

export class LabUI {
  private cb: LabUICallbacks;

  private titleOverlay: HTMLElement;
  private uiRoot: HTMLElement;
  private btnStart: HTMLButtonElement;
  private hudMissionTag: HTMLElement;
  private hudMissionName: HTMLElement;
  private hudCredits: HTMLElement;
  private hudScore: HTMLElement;
  private btnMute: HTMLButtonElement;
  private btnGlossary: HTMLButtonElement;

  private hudTempVal: HTMLElement;
  private hudTempBar: HTMLElement;
  private hudBalanceVal: HTMLElement;
  private flareAlertWrap: HTMLElement;
  private btnCryoVent: HTMLButtonElement;

  private materialListEl: HTMLElement;
  private slidersBoxEl: HTMLElement;
  private activeMatLabelEl: HTMLElement;
  private specListEl: HTMLElement;
  private specMatchCountEl: HTMLElement;
  private btnRunTest: HTMLButtonElement;
  private graphCanvas: HTMLCanvasElement;

  private modalBackdrop: HTMLElement;
  private modalKicker: HTMLElement;
  private modalTitle: HTMLElement;
  private modalBody: HTMLElement;
  private modalActions: HTMLElement;

  private tutorialBanner: HTMLElement;
  private tutTextEl: HTMLElement;
  private btnTutNext: HTMLButtonElement;
  private btnTutSkip: HTMLButtonElement;
  private onTutNextCb: (() => void) | null = null;
  private onTutSkipCb: (() => void) | null = null;

  private sliderInputs: Partial<Record<PropertyKey, HTMLInputElement>> = {};
  private sliderValEls: Partial<Record<PropertyKey, HTMLElement>> = {};
  private sliderMarkEls: Partial<Record<PropertyKey, HTMLElement>> = {};

  private modalOpen = false;
  private modalPrimaryAction: (() => void) | null = null;

  constructor(callbacks: LabUICallbacks) {
    this.cb = callbacks;

    this.titleOverlay = document.getElementById('title-overlay')!;
    this.uiRoot = document.getElementById('ui-root')!;
    this.btnStart = document.getElementById('btn-start-lab') as HTMLButtonElement;
    this.hudMissionTag = document.getElementById('hud-mission-tag')!;
    this.hudMissionName = document.getElementById('hud-mission-name')!;
    this.hudCredits = document.getElementById('hud-credits')!;
    this.hudScore = document.getElementById('hud-score')!;
    this.btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
    this.btnGlossary = document.getElementById('btn-glossary') as HTMLButtonElement;

    this.hudTempVal = document.getElementById('hud-temp-val')!;
    this.hudTempBar = document.getElementById('hud-temp-bar')!;
    this.hudBalanceVal = document.getElementById('hud-balance-val')!;
    this.flareAlertWrap = document.getElementById('flare-alert-wrap')!;
    this.btnCryoVent = document.getElementById('btn-cryo-vent') as HTMLButtonElement;

    this.materialListEl = document.getElementById('material-list')!;
    this.slidersBoxEl = document.getElementById('sliders-box')!;
    this.activeMatLabelEl = document.getElementById('active-mat-label')!;
    this.specListEl = document.getElementById('spec-list')!;
    this.specMatchCountEl = document.getElementById('spec-match-count')!;
    this.btnRunTest = document.getElementById('btn-run-test') as HTMLButtonElement;
    this.graphCanvas = document.getElementById('stress-graph-canvas') as HTMLCanvasElement;

    this.modalBackdrop = document.getElementById('modal-backdrop')!;
    this.modalKicker = document.getElementById('modal-kicker')!;
    this.modalTitle = document.getElementById('modal-title')!;
    this.modalBody = document.getElementById('modal-body')!;
    this.modalActions = document.getElementById('modal-actions')!;

    this.tutorialBanner = document.getElementById('tutorial-banner')!;
    this.tutTextEl = document.getElementById('tut-text')!;
    this.btnTutNext = document.getElementById('btn-tut-next') as HTMLButtonElement;
    this.btnTutSkip = document.getElementById('btn-tut-skip') as HTMLButtonElement;

    this.buildSlidersDOM();
    this.bindEvents();
  }

  public setTutorialBanner(
    html: string | null,
    nextLabel: string,
    onNext: () => void,
    onSkip: () => void
  ): void {
    if (!html) {
      this.tutorialBanner.classList.remove('active');
      this.onTutNextCb = null;
      this.onTutSkipCb = null;
      return;
    }
    this.tutTextEl.innerHTML = html;
    this.btnTutNext.textContent = nextLabel;
    this.onTutNextCb = onNext;
    this.onTutSkipCb = onSkip;
    this.tutorialBanner.classList.add('active');
  }

  public isModalOpen(): boolean {
    return this.modalOpen;
  }

  public triggerPrimaryModalAction(): void {
    if (this.modalOpen && this.modalPrimaryAction) {
      this.modalPrimaryAction();
    }
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => this.cb.onStartLab());
    this.btnRunTest.addEventListener('click', () => this.cb.onRunStressTest());
    this.btnCryoVent.addEventListener('click', () => this.cb.onCryoVent());
    this.btnMute.addEventListener('click', () => this.cb.onToggleMute());
    this.btnGlossary.addEventListener('click', () => this.showGlossaryModal());
    this.btnTutNext.addEventListener('click', () => this.onTutNextCb?.());
    this.btnTutSkip.addEventListener('click', () => this.onTutSkipCb?.());

    // Mobile tab switcher
    const tabs = document.querySelectorAll<HTMLButtonElement>('.mob-tab');
    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const targetId = tab.dataset.tab;
        tabs.forEach((t) => t.classList.toggle('active', t === tab));
        document.querySelectorAll('.console-col').forEach((col) => {
          col.classList.toggle('mob-active', col.id === targetId);
        });
      });
    });
  }

  private buildSlidersDOM(): void {
    this.slidersBoxEl.innerHTML = '';
    for (const prop of PROPERTY_ORDER) {
      const meta = PROPERTY_META[prop];
      const row = document.createElement('div');
      row.className = 'slider-row';

      const top = document.createElement('div');
      top.className = 'slider-top';
      const lbl = document.createElement('span');
      lbl.className = 'slider-label';
      lbl.textContent = meta.name;
      const val = document.createElement('span');
      val.className = 'slider-val neutral';
      val.textContent = '--';
      top.append(lbl, val);

      const trackWrap = document.createElement('div');
      trackWrap.className = 'slider-track-wrap';
      const mark = document.createElement('div');
      mark.className = 'slider-target-mark';
      mark.style.display = 'none';

      const input = document.createElement('input');
      input.type = 'range';
      input.className = 'lab-slider';
      input.min = '0';
      input.max = '100';
      input.value = '50';
      input.disabled = true;
      input.addEventListener('input', () => {
        this.cb.onSliderChange(prop, Number(input.value));
      });

      trackWrap.append(mark, input);

      const hint = document.createElement('div');
      hint.className = 'slider-hint';
      hint.textContent = meta.shortDef;

      row.append(top, trackWrap, hint);
      this.slidersBoxEl.append(row);

      this.sliderInputs[prop] = input;
      this.sliderValEls[prop] = val;
      this.sliderMarkEls[prop] = mark;
    }
  }

  public setMutedLabel(muted: boolean): void {
    this.btnMute.textContent = muted ? 'Sound: OFF' : 'Sound: ON';
  }

  public render(state: LabState): void {
    const isPlaying = state.screen !== 'title';
    this.titleOverlay.classList.toggle('hidden', isPlaying);
    this.uiRoot.style.display = isPlaying ? 'flex' : 'none';
    if (!isPlaying) return;

    const mission = MISSIONS[state.missionIndex] || MISSIONS[0];
    this.hudMissionTag.textContent = `Mission ${mission.index + 1} of ${MISSIONS.length}`;
    this.hudMissionName.textContent = mission.title;
    this.hudCredits.textContent = `${state.credits} CR`;
    this.hudScore.textContent = `${state.score}`;

    // Thermal telemetry
    const temp = Math.round(state.chamberTempC);
    const tempLabel =
      temp >= 165 ? `${temp}°C (CRITICAL!)` : temp >= 95 ? `${temp}°C (Heating)` : `${temp}°C (Safe)`;
    this.hudTempVal.textContent = tempLabel;
    this.hudTempVal.style.color =
      temp >= 165 ? '#ff5566' : temp >= 95 ? '#ffb347' : '#5edbff';
    const pct = Math.min(100, Math.max(4, ((temp - 20) / 220) * 100));
    this.hudTempBar.style.width = `${pct}%`;

    // Balance readout
    if (!state.selectedMaterial) {
      this.hudBalanceVal.textContent = 'Mount a Material';
      this.hudBalanceVal.style.color = '#98bdd4';
    } else if (state.testPhase === 'passed') {
      this.hudBalanceVal.textContent = 'EQUILIBRIUM PASSED!';
      this.hudBalanceVal.style.color = '#38e59d';
    } else if (state.testPhase === 'failed') {
      this.hudBalanceVal.textContent = 'SPECIMEN FAILED';
      this.hudBalanceVal.style.color = '#ff5566';
    } else if (Math.abs(state.balanceAngleDeg) <= 3.5) {
      this.hudBalanceVal.textContent = 'Balanced • Ready!';
      this.hudBalanceVal.style.color = '#38e59d';
    } else {
      const dir = state.balanceAngleDeg > 0 ? 'Too Light' : 'Heavy Load';
      this.hudBalanceVal.textContent = `${dir} (${Math.abs(Math.round(state.balanceAngleDeg))}°)`;
      this.hudBalanceVal.style.color = '#ffb347';
    }

    // Flare reaction button
    this.flareAlertWrap.classList.toggle('active', state.flareActive);

    // Render Material Vault
    const isBusy = state.testPhase === 'testing' || state.testPhase === 'flare';
    this.materialListEl.innerHTML = '';
    for (const mat of MATERIALS) {
      const owned = state.ownedMaterials.includes(mat.id);
      const selected = state.selectedMaterial === mat.id;
      const canAfford = state.credits >= mat.cost;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mat-card';
      if (selected) btn.classList.add('selected');
      if (!owned) btn.classList.add('locked');
      if (!owned && !canAfford) btn.classList.add('unaffordable');
      btn.disabled = isBusy;

      btn.innerHTML = `
        <img class="mat-thumb" src="${mat.thumbPath}" alt="${mat.name}" />
        <div class="mat-info">
          <div class="mat-name">${mat.shortName}</div>
          <div class="mat-meta">
            ${
              owned
                ? `<span class="mat-owned">${selected ? 'Mounted' : 'Owned'}</span>`
                : `<span class="mat-cost">${mat.cost} CR</span>`
            }
            ${mat.brittle ? ' • Brittle' : ''}
          </div>
        </div>
      `;
      btn.addEventListener('click', () => this.cb.onSelectOrBuyMaterial(mat.id));
      this.materialListEl.append(btn);
    }

    // Render Sliders
    const matDef = getMaterialById(state.selectedMaterial);
    this.activeMatLabelEl.textContent = matDef ? matDef.name : 'No Sample Mounted';

    for (const prop of PROPERTY_ORDER) {
      const input = this.sliderInputs[prop]!;
      const valEl = this.sliderValEls[prop]!;
      const markEl = this.sliderMarkEls[prop]!;
      const rule = mission.specs.find((r) => r.prop === prop);

      if (matDef) {
        input.disabled = isBusy;
        input.min = String(matDef.min[prop]);
        input.max = String(matDef.max[prop]);
        input.value = String(Math.round(state.sliders[prop]));
        const curVal = Math.round(state.sliders[prop]);

        if (rule) {
          const met = rule.op === 'gte' ? curVal >= rule.target : curVal <= rule.target;
          valEl.textContent = `${curVal} (${rule.op === 'gte' ? '≥' : '≤'}${rule.target})`;
          valEl.className = `slider-val ${met ? 'ok' : 'warn'}`;

          // Position green target tick along slider range
          const span = Math.max(1, matDef.max[prop] - matDef.min[prop]);
          const ratio = (rule.target - matDef.min[prop]) / span;
          if (ratio >= 0 && ratio <= 1) {
            markEl.style.display = 'block';
            markEl.style.left = `${ratio * 100}%`;
          } else {
            markEl.style.display = 'none';
          }
        } else {
          valEl.textContent = `${curVal}`;
          valEl.className = 'slider-val neutral';
          markEl.style.display = 'none';
        }
      } else {
        input.disabled = true;
        input.min = '0';
        input.max = '100';
        input.value = '50';
        valEl.textContent = '--';
        valEl.className = 'slider-val neutral';
        markEl.style.display = 'none';
      }
    }

    // Render Mission Spec Sheet
    this.specListEl.innerHTML = '';
    let metCount = 0;
    for (const rule of mission.specs) {
      const curVal = state.selectedMaterial ? Math.round(state.sliders[rule.prop]) : 0;
      const met =
        state.selectedMaterial !== null &&
        (rule.op === 'gte' ? curVal >= rule.target : curVal <= rule.target);
      if (met) metCount++;

      const item = document.createElement('div');
      item.className = `spec-item ${met ? 'met' : 'unmet'}`;
      item.innerHTML = `<span>${rule.label}</span><strong>${met ? '✓' : '•'}</strong>`;
      this.specListEl.append(item);
    }
    this.specMatchCountEl.textContent = `${metCount}/${mission.specs.length} Met`;
    this.specMatchCountEl.style.color =
      metCount === mission.specs.length ? '#38e59d' : '#ffb347';

    // Run button state
    this.btnRunTest.disabled = !state.selectedMaterial || isBusy;
    this.btnRunTest.textContent = isBusy
      ? `TESTING... ${Math.round(state.testProgress * 100)}%`
      : 'RUN STRESS TEST';

    this.drawStressStrainGraph(state);
  }

  private drawStressStrainGraph(state: LabState): void {
    const ctx = this.graphCanvas.getContext('2d');
    if (!ctx) return;
    const w = this.graphCanvas.width;
    const h = this.graphCanvas.height;
    ctx.clearRect(0, 0, w, h);

    // Grid lines
    ctx.strokeStyle = 'rgba(94, 219, 255, 0.14)';
    ctx.lineWidth = 1;
    for (let x = 24; x < w; x += 36) {
      ctx.beginPath();
      ctx.moveTo(x, 4);
      ctx.lineTo(x, h - 6);
      ctx.stroke();
    }

    // Axes
    ctx.strokeStyle = 'rgba(152, 189, 212, 0.5)';
    ctx.beginPath();
    ctx.moveTo(14, 6);
    ctx.lineTo(14, h - 10);
    ctx.lineTo(w - 8, h - 10);
    ctx.stroke();

    ctx.fillStyle = '#98bdd4';
    ctx.font = 'bold 9px "Chakra Petch", sans-serif';
    ctx.fillText('STRESS-STRAIN', 20, 12);

    if (!state.selectedMaterial) return;
    const mat = getMaterialById(state.selectedMaterial);
    if (!mat) return;

    const strength = state.sliders.tensile / 100;
    const toughness = state.sliders.toughness / 100;

    // Curve width represents strain (stretch/toughness), height represents stress (tensile strength)
    const maxW = w - 34;
    const maxH = h - 20;
    const endX = 14 + Math.max(18, maxW * (mat.brittle ? 0.18 : 0.35 + toughness * 0.62));
    const peakY = h - 10 - Math.max(8, maxH * strength);

    // Area under curve = Toughness!
    ctx.fillStyle = mat.brittle ? 'rgba(255, 85, 102, 0.22)' : 'rgba(56, 217, 255, 0.22)';
    ctx.beginPath();
    ctx.moveTo(14, h - 10);
    ctx.quadraticCurveTo(14 + (endX - 14) * 0.35, peakY, endX, peakY + (mat.brittle ? 0 : 4));
    ctx.lineTo(endX, h - 10);
    ctx.closePath();
    ctx.fill();

    // Curve stroke
    ctx.strokeStyle = mat.brittle ? '#ff6b7a' : '#38d9ff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(14, h - 10);
    ctx.quadraticCurveTo(14 + (endX - 14) * 0.35, peakY, endX, peakY + (mat.brittle ? 0 : 4));
    ctx.stroke();

    // Fracture dot
    ctx.fillStyle = mat.brittle ? '#ff5566' : '#38e59d';
    ctx.beginPath();
    ctx.arc(endX, peakY + (mat.brittle ? 0 : 4), 3, 0, Math.PI * 2);
    ctx.fill();
  }

  public showModal(opts: {
    kicker: string;
    title: string;
    bodyHtml: string;
    factHtml?: string;
    buttons: { label: string; primary?: boolean; onClick: () => void }[];
  }): void {
    this.modalKicker.textContent = opts.kicker;
    this.modalTitle.textContent = opts.title;
    this.modalBody.innerHTML =
      opts.bodyHtml + (opts.factHtml ? `<div class="modal-fact">${opts.factHtml}</div>` : '');

    this.modalActions.innerHTML = '';
    this.modalPrimaryAction = null;

    opts.buttons.forEach((b) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = b.primary ? 'btn-primary' : 'btn-secondary';
      btn.textContent = b.label;
      btn.addEventListener('click', () => {
        b.onClick();
      });
      this.modalActions.append(btn);
      if (b.primary) {
        this.modalPrimaryAction = b.onClick;
      }
    });

    this.modalOpen = true;
    this.modalBackdrop.classList.add('open');
  }

  public closeModal(): void {
    this.modalOpen = false;
    this.modalPrimaryAction = null;
    this.modalBackdrop.classList.remove('open');
  }

  public showConceptPopup(concept: ConceptDef, onClose: () => void): void {
    this.showModal({
      kicker: concept.kicker,
      title: concept.title,
      bodyHtml: `<p>${concept.body}</p>`,
      factHtml: concept.fact,
      buttons: [
        {
          label: 'Got It!',
          primary: true,
          onClick: () => {
            this.closeModal();
            onClose();
          }
        }
      ]
    });
  }

  public showTestResultModal(
    result: ActiveTestResult,
    isFinalMission: boolean,
    lowCredits: boolean,
    onRetry: () => void
  ): void {
    if (result.passed) {
      const btns = isFinalMission
        ? [
            {
              label: 'Play Again',
              primary: true,
              onClick: () => {
                this.closeModal();
                this.cb.onRestartCampaign();
              }
            }
          ]
        : [
            {
              label: 'Next Mission →',
              primary: true,
              onClick: () => {
                this.closeModal();
                this.cb.onNextMission();
              }
            }
          ];

      this.showModal({
        kicker: isFinalMission ? 'All Missions Complete!' : 'Stress Test Passed!',
        title: result.reasonTitle,
        bodyHtml: `<p>${result.reasonBody}</p><p style="color:#38e59d;font-weight:700;">+${result.pointsEarned} Lab Score Earned!</p>`,
        factHtml: result.scienceNote,
        buttons: btns
      });
    } else {
      const btns: { label: string; primary?: boolean; onClick: () => void }[] = [
        {
          label: 'Adjust & Retry',
          primary: true,
          onClick: () => {
            this.closeModal();
            onRetry();
          }
        }
      ];
      if (lowCredits) {
        btns.unshift({
          label: 'Refund Mission Credits',
          primary: false,
          onClick: () => {
            this.closeModal();
            this.cb.onResetMissionCredits();
          }
        });
      }
      this.showModal({
        kicker: 'Stress Test Failed — Learn & Iterate',
        title: result.reasonTitle,
        bodyHtml: `<p>${result.reasonBody}</p>`,
        factHtml: result.scienceNote,
        buttons: btns
      });
    }
  }

  public showGlossaryModal(): void {
    const itemsHtml = Object.values(CONCEPTS)
      .map(
        (c) => `
        <div class="glossary-item">
          <strong>${c.title}</strong>
          <div>${c.body}</div>
        </div>
      `
      )
      .join('');

    this.showModal({
      kicker: 'K–12 Materials Science Reference',
      title: 'Lab Concept Guide',
      bodyHtml: itemsHtml,
      buttons: [
        {
          label: 'Back to Lab',
          primary: true,
          onClick: () => this.closeModal()
        }
      ]
    });
  }
}
