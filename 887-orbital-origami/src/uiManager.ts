import { CONCEPTS, MISSIONS, ONBOARDING_SEQUENCE } from './concepts';
import type {
  ConceptId,
  FairingCheckResult,
  GamePhase,
  MissionId,
  OrigamiParams,
  OrigamiSolution,
} from './types';

export interface UICallbacks {
  onStart: () => void;
  onMissionChange: (mission: MissionId) => void;
  onParamsChange: (partial: Partial<Omit<OrigamiParams, 'flippedCreases'>>) => void;
  onToggleCreaseFlip: (creaseId: string) => void;
  onResetCreases: () => void;
  onToggleXray: () => void;
  onToggleMute: () => void;
  onStartFairingTest: () => void;
  onBackToStudio: () => void;
  onActuatorHoldChange: (holding: boolean) => void;
  onNextMission: () => void;
  onUiClick: () => void;
}

export class UIManager {
  private titleOverlay = document.getElementById('title-overlay')!;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private topHud = document.getElementById('top-hud')!;
  private studioPanel = document.getElementById('studio-panel')!;
  private fairingPanel = document.getElementById('fairing-panel')!;
  private orbitPanel = document.getElementById('orbit-panel')!;
  private guideModal = document.getElementById('guide-modal')!;
  private cameraHint = document.getElementById('camera-hint')!;

  private btnMissionTelescope = document.getElementById('btn-mission-telescope')!;
  private btnMissionSail = document.getElementById('btn-mission-sail')!;

  private chipKawasaki = document.getElementById('chip-kawasaki')!;
  private hudKawasakiVal = document.getElementById('hud-kawasaki-val')!;
  private chipDiameter = document.getElementById('chip-diameter')!;
  private hudDiameterVal = document.getElementById('hud-diameter-val')!;
  private chipStress = document.getElementById('chip-stress')!;
  private hudStressVal = document.getElementById('hud-stress-val')!;

  private btnXray = document.getElementById('btn-xray')!;
  private btnGuide = document.getElementById('btn-guide')!;
  private btnMute = document.getElementById('btn-mute')!;
  private btnToggleDrawer = document.getElementById('btn-toggle-drawer')!;

  private panelKicker = document.getElementById('panel-mission-kicker')!;
  private panelTitle = document.getElementById('panel-mission-title')!;
  private sliderFold = document.getElementById('slider-fold') as HTMLInputElement;
  private valFold = document.getElementById('val-fold')!;
  private sliderKawasaki = document.getElementById('slider-kawasaki') as HTMLInputElement;
  private valKawasaki = document.getElementById('val-kawasaki')!;
  private captionKawasaki = document.getElementById('caption-kawasaki')!;
  private sliderAlpha = document.getElementById('slider-alpha') as HTMLInputElement;
  private valAlpha = document.getElementById('val-alpha')!;
  private valGrid = document.getElementById('val-grid')!;
  private gridBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('.grid-btn'));
  private creaseSvg = document.getElementById('crease-svg') as unknown as SVGSVGElement;
  private btnFixCreases = document.getElementById('btn-fix-creases')!;
  private btnTestFairing = document.getElementById('btn-test-fairing')!;

  private fairingTitle = document.getElementById('fairing-title')!;
  private fairingDesc = document.getElementById('fairing-desc')!;
  private fairingDiam = document.getElementById('fairing-diam')!;
  private fairingHeight = document.getElementById('fairing-height')!;
  private fairingStress = document.getElementById('fairing-stress')!;
  private fairingActions = document.getElementById('fairing-actions')!;
  private btnBackStudio = document.getElementById('btn-back-studio')!;

  private orbitKicker = document.getElementById('orbit-kicker')!;
  private orbitTitle = document.getElementById('orbit-title')!;
  private orbitDesc = document.getElementById('orbit-desc')!;
  private orbitProgressVal = document.getElementById('orbit-progress-val')!;
  private orbitProgressFill = document.getElementById('orbit-progress-fill')!;
  private orbitControls = document.getElementById('orbit-controls')!;
  private btnActuatorPull = document.getElementById('btn-actuator-pull')!;
  private orbitCompleteActions = document.getElementById('orbit-complete-actions')!;
  private orbitScoreSummary = document.getElementById('orbit-score-summary')!;
  private btnNextMission = document.getElementById('btn-next-mission')!;
  private btnOrbitStudio = document.getElementById('btn-orbit-studio')!;

  private guideTag = document.getElementById('guide-tag')!;
  private guideStep = document.getElementById('guide-step')!;
  private guideTitle = document.getElementById('guide-title')!;
  private guideBody = document.getElementById('guide-body')!;
  private guideTip = document.getElementById('guide-tip')!;
  private btnGuideSkip = document.getElementById('btn-guide-skip')!;
  private btnGuideNext = document.getElementById('btn-guide-next')!;

  private modalQueue: ConceptId[] = [];
  private modalIndex = 0;
  private seenConcepts = new Set<ConceptId>();

  constructor(private cb: UICallbacks) {
    this.bindEvents();
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => {
      this.cb.onUiClick();
      this.cb.onStart();
    });

    this.btnMissionTelescope.addEventListener('click', () => {
      this.cb.onUiClick();
      this.cb.onMissionChange('telescope');
    });

    this.btnMissionSail.addEventListener('click', () => {
      this.cb.onUiClick();
      this.cb.onMissionChange('sail');
    });

    this.sliderFold.addEventListener('input', () => {
      this.cb.onParamsChange({ foldProgress: Number(this.sliderFold.value) / 100 });
    });

    this.sliderKawasaki.addEventListener('input', () => {
      this.cb.onParamsChange({ kawasakiOffsetDeg: Number(this.sliderKawasaki.value) });
    });

    this.sliderAlpha.addEventListener('input', () => {
      this.cb.onParamsChange({ alphaDeg: Number(this.sliderAlpha.value) });
    });

    for (const btn of this.gridBtns) {
      btn.addEventListener('click', () => {
        this.cb.onUiClick();
        const cols = Number(btn.dataset.cols || 4);
        const rows = Number(btn.dataset.rows || 4);
        this.cb.onParamsChange({ cols, rows });
      });
    }

    this.btnFixCreases.addEventListener('click', () => {
      this.cb.onUiClick();
      this.cb.onResetCreases();
    });

    this.btnXray.addEventListener('click', () => {
      this.cb.onUiClick();
      this.cb.onToggleXray();
    });

    this.btnGuide.addEventListener('click', () => {
      this.cb.onUiClick();
      this.openTutorialSequence(ONBOARDING_SEQUENCE, true);
    });

    this.btnMute.addEventListener('click', () => {
      this.cb.onToggleMute();
    });

    this.btnToggleDrawer.addEventListener('click', () => {
      this.cb.onUiClick();
      const collapsed = this.studioPanel.classList.toggle('collapsed');
      this.btnToggleDrawer.textContent = collapsed ? 'Controls ▴' : 'Controls ▾';
    });

    this.btnTestFairing.addEventListener('click', () => {
      this.cb.onUiClick();
      this.cb.onStartFairingTest();
    });

    this.btnBackStudio.addEventListener('click', () => {
      this.cb.onUiClick();
      this.cb.onBackToStudio();
    });

    const startPull = (e: Event) => {
      e.preventDefault();
      this.btnActuatorPull.classList.add('pulling');
      this.cb.onActuatorHoldChange(true);
    };
    const stopPull = () => {
      this.btnActuatorPull.classList.remove('pulling');
      this.cb.onActuatorHoldChange(false);
    };
    this.btnActuatorPull.addEventListener('pointerdown', startPull);
    window.addEventListener('pointerup', stopPull);
    window.addEventListener('pointercancel', stopPull);

    this.btnNextMission.addEventListener('click', () => {
      this.cb.onUiClick();
      this.cb.onNextMission();
    });

    this.btnOrbitStudio.addEventListener('click', () => {
      this.cb.onUiClick();
      this.cb.onBackToStudio();
    });

    this.btnGuideSkip.addEventListener('click', () => {
      this.cb.onUiClick();
      this.closeModal();
    });

    this.btnGuideNext.addEventListener('click', () => {
      this.cb.onUiClick();
      this.modalIndex++;
      if (this.modalIndex < this.modalQueue.length) {
        this.renderCurrentModal();
      } else {
        this.closeModal();
      }
    });
  }

  public setReady(): void {
    this.btnStart.disabled = false;
    this.btnStart.setAttribute('data-gate', 'ready');
    this.btnStart.textContent = 'Start Engineering';
  }

  public setMuteIcon(muted: boolean): void {
    this.btnMute.textContent = muted ? '🔇' : '🔊';
  }

  public setXrayButton(enabled: boolean): void {
    this.btnXray.setAttribute('aria-pressed', enabled ? 'true' : 'false');
  }

  public setPhase(phase: GamePhase, missionId: MissionId): void {
    this.titleOverlay.classList.toggle('hidden', phase !== 'title');
    this.topHud.classList.toggle('hidden', phase === 'title');
    this.studioPanel.classList.toggle('hidden', phase !== 'studio');
    this.fairingPanel.classList.toggle(
      'hidden',
      phase !== 'fairing_test' && phase !== 'launching'
    );
    this.orbitPanel.classList.toggle(
      'hidden',
      phase !== 'orbit' && phase !== 'mission_complete'
    );
    this.cameraHint.classList.toggle('hidden', phase === 'title');

    this.btnMissionTelescope.classList.toggle('active', missionId === 'telescope');
    this.btnMissionSail.classList.toggle('active', missionId === 'sail');

    const mission = MISSIONS[missionId];
    this.panelKicker.textContent = mission.code;
    this.panelTitle.textContent = mission.name;

    if (phase === 'studio') {
      const compact = window.innerWidth <= 900 || window.innerHeight <= 460;
      this.studioPanel.classList.toggle('collapsed', compact);
      this.btnToggleDrawer.textContent = compact ? 'Controls ▴' : 'Controls ▾';
    }

    if (phase === 'orbit') {
      this.orbitPanel.classList.remove('success');
      this.orbitKicker.textContent = `${mission.code} • 1-DOF ACTUATOR READY`;
      this.orbitTitle.textContent = `Deploy ${mission.shortName}`;
      this.orbitDesc.innerHTML =
        'Hold the <strong>Single Actuator Motor Pull</strong> button (or Spacebar) to unfurl all gold panels together in one smooth motion.';
      this.orbitControls.classList.remove('hidden');
      this.orbitCompleteActions.classList.add('hidden');
    }
  }

  public syncControls(params: OrigamiParams, solution: OrigamiSolution, missionId: MissionId): void {
    const mission = MISSIONS[missionId];

    this.sliderFold.value = String(Math.round(params.foldProgress * 100));
    this.valFold.textContent = `${Math.round(params.foldProgress * 100)}%`;

    this.sliderKawasaki.value = String(params.kawasakiOffsetDeg);
    this.valKawasaki.textContent = `θ₁+θ₃ = ${solution.kawasakiSumDeg.toFixed(1)}°`;
    this.valKawasaki.classList.toggle('ok', solution.kawasakiValid);
    this.valKawasaki.classList.toggle('err', !solution.kawasakiValid);
    this.captionKawasaki.textContent = solution.kawasakiValid
      ? 'Kawasaki’s Theorem satisfied! Alternating vertex angles sum to 180°.'
      : 'Skewed! Slide until θ₁+θ₃ equals 180.0° to eliminate binding stress.';

    this.sliderAlpha.value = String(params.alphaDeg);
    this.valAlpha.textContent = `${params.alphaDeg}°`;

    this.valGrid.textContent = `${params.cols}×${params.rows}`;
    for (const btn of this.gridBtns) {
      const match =
        Number(btn.dataset.cols) === params.cols && Number(btn.dataset.rows) === params.rows;
      btn.classList.toggle('active', match);
    }

    // Top HUD telemetry chips
    this.hudKawasakiVal.textContent = `${solution.kawasakiSumDeg.toFixed(1)}°`;
    this.chipKawasaki.classList.toggle('ok', solution.kawasakiValid);
    this.chipKawasaki.classList.toggle('warn', !solution.kawasakiValid);

    const fitsDiam = solution.packedDiameterM <= mission.fairingBayDiameterM;
    this.hudDiameterVal.textContent = `${solution.packedDiameterM.toFixed(2)}m / ${mission.fairingBayDiameterM.toFixed(2)}m`;
    this.chipDiameter.classList.toggle('ok', fitsDiam);
    this.chipDiameter.classList.toggle('warn', !fitsDiam);

    const stressLow = solution.maxStress < 0.25;
    this.hudStressVal.textContent = stressLow
      ? 'LOW'
      : solution.maxStress > 0.65
        ? 'CRITICAL'
        : 'HIGH';
    this.chipStress.classList.toggle('ok', stressLow);
    this.chipStress.classList.toggle('warn', !stressLow);

    this.renderCreaseBlueprint(solution);
  }

  private renderCreaseBlueprint(solution: OrigamiSolution): void {
    const svg = this.creaseSvg;
    svg.innerHTML = '';
    const ns = 'http://www.w3.org/2000/svg';
    const padX = 16;
    const padY = 12;
    const w = 240 - padX * 2;
    const h = 120 - padY * 2;

    for (const seg of solution.creases) {
      const line = document.createElementNS(ns, 'line');
      line.setAttribute('x1', (padX + seg.u1 * w).toFixed(1));
      line.setAttribute('y1', (padY + seg.v1 * h).toFixed(1));
      line.setAttribute('x2', (padX + seg.u2 * w).toFixed(1));
      line.setAttribute('y2', (padY + seg.v2 * h).toFixed(1));

      let stroke = seg.isMountain ? '#f5c85c' : '#38d6f5';
      if (seg.isBorder) stroke = 'rgba(158, 180, 207, 0.55)';
      if (seg.stress > 0.25) stroke = '#ff4757';

      line.setAttribute('stroke', stroke);
      line.setAttribute('stroke-width', seg.isBorder ? '1.8' : seg.isFlipped ? '3.4' : '2.4');
      if (!seg.isBorder && !seg.isMountain) {
        line.setAttribute('stroke-dasharray', '4 3');
      }

      if (!seg.isBorder) {
        line.style.cursor = 'pointer';
        // Wider invisible hit target for easy tapping on mobile
        const hit = document.createElementNS(ns, 'line');
        hit.setAttribute('x1', (padX + seg.u1 * w).toFixed(1));
        hit.setAttribute('y1', (padY + seg.v1 * h).toFixed(1));
        hit.setAttribute('x2', (padX + seg.u2 * w).toFixed(1));
        hit.setAttribute('y2', (padY + seg.v2 * h).toFixed(1));
        hit.setAttribute('stroke', 'transparent');
        hit.setAttribute('stroke-width', '12');
        hit.style.cursor = 'pointer';
        hit.addEventListener('click', () => {
          this.cb.onUiClick();
          this.cb.onToggleCreaseFlip(seg.id);
        });
        svg.appendChild(line);
        svg.appendChild(hit);
      } else {
        svg.appendChild(line);
      }
    }
  }

  public updateFairingStatus(
    state: 'lowering' | 'crunch' | 'pass' | 'launching',
    result: FairingCheckResult,
    missionId: MissionId
  ): void {
    const mission = MISSIONS[missionId];
    this.fairingPanel.classList.toggle('crunch', state === 'crunch');
    this.fairingPanel.classList.toggle('success', state === 'pass' || state === 'launching');

    this.fairingDiam.textContent = `${result.packedDiameterM.toFixed(2)}m / ${mission.fairingBayDiameterM.toFixed(2)}m`;
    this.fairingDiam.className = `metric-val ${result.fitsDiameter ? 'ok' : 'err'}`;

    this.fairingHeight.textContent = `${result.packedHeightM.toFixed(2)}m / ${mission.fairingBayHeightM.toFixed(2)}m`;
    this.fairingHeight.className = `metric-val ${result.fitsHeight ? 'ok' : 'err'}`;

    this.fairingStress.textContent = result.stressSafe ? 'VALID' : 'STRESS JAM';
    this.fairingStress.className = `metric-val ${result.stressSafe ? 'ok' : 'err'}`;

    if (state === 'lowering') {
      this.fairingTitle.textContent = 'Lowering Into 5m Rocket Fairing...';
      this.fairingDesc.textContent =
        'Scanning packed volume envelope and crease structural integrity.';
      this.fairingActions.classList.add('hidden');
    } else if (state === 'crunch') {
      this.fairingTitle.textContent = 'FAIRING CRUNCH — LAUNCH ABORTED!';
      this.fairingDesc.textContent = result.reason;
      this.fairingActions.classList.remove('hidden');
    } else if (state === 'pass') {
      this.fairingTitle.textContent = 'FAIRING FIT VERIFIED!';
      this.fairingDesc.textContent =
        'Zero interference and zero Kawasaki stress. Fairing latches locked—initiating launch!';
      this.fairingActions.classList.add('hidden');
    } else {
      this.fairingTitle.textContent = 'LIFTOFF — ASCENDING TO ORBIT!';
      this.fairingDesc.textContent =
        'Payload fairing protecting folded gold array through max-Q ascent...';
      this.fairingActions.classList.add('hidden');
    }
  }

  public updateOrbitProgress(progress: number): void {
    const pct = Math.round(progress * 100);
    this.orbitProgressVal.textContent = `${pct}%`;
    this.orbitProgressFill.style.width = `${pct}%`;
  }

  public showOrbitComplete(missionId: MissionId, score: number, compressionPercent: number): void {
    const mission = MISSIONS[missionId];
    this.orbitPanel.classList.add('success');
    this.orbitKicker.textContent = `${mission.code} • STRUCTURAL LOCK CONFIRMED`;
    this.orbitTitle.textContent = 'ORBITAL DEPLOYMENT COMPLETE!';
    this.orbitDesc.textContent =
      missionId === 'telescope'
        ? 'All gold mirror segments locked into precision optical alignment with a single actuator pull!'
        : 'The 100-meter solar sail is fully unfurled and catching sunlight photons across deep space!';
    this.orbitControls.classList.add('hidden');
    this.orbitCompleteActions.classList.remove('hidden');
    this.orbitScoreSummary.textContent = `PACKING EFFICIENCY: ${compressionPercent}% REDUCTION • MISSION SCORE: ${score}`;

    this.btnNextMission.textContent =
      missionId === 'telescope' ? 'Next: 100m Solar Sail →' : 'Replay 6.5m Telescope Mirror';
  }

  public openTutorialSequence(concepts: ConceptId[], force = false): void {
    const list = force ? concepts : concepts.filter((c) => !this.seenConcepts.has(c));
    if (list.length === 0) return;
    this.modalQueue = [...list];
    this.modalIndex = 0;
    this.renderCurrentModal();
    this.guideModal.classList.remove('hidden');
    this.cameraHint.classList.add('hidden');
  }

  public showConceptOnce(id: ConceptId): void {
    if (this.seenConcepts.has(id)) return;
    this.openTutorialSequence([id], false);
  }

  private renderCurrentModal(): void {
    const id = this.modalQueue[this.modalIndex];
    this.seenConcepts.add(id);
    const info = CONCEPTS[id];
    this.guideTag.textContent = info.tag;
    this.guideStep.textContent =
      this.modalQueue.length > 1 ? `${this.modalIndex + 1} / ${this.modalQueue.length}` : 'GUIDE';
    this.guideTitle.textContent = info.title;
    this.guideBody.textContent = info.body;
    this.guideTip.textContent = info.tip;

    const isLast = this.modalIndex >= this.modalQueue.length - 1;
    this.btnGuideNext.textContent = isLast ? 'Got It!' : 'Next →';
    this.btnGuideSkip.classList.toggle('hidden', this.modalQueue.length <= 1);
  }

  public closeModal(): void {
    this.guideModal.classList.add('hidden');
    this.modalQueue = [];
    this.cameraHint.classList.remove('hidden');
  }
}
