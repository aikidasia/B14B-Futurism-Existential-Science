import Phaser from 'phaser';
import { LabAudio } from './audio';
import { DecoderScene } from './scenes/DecoderScene';
import { NeuralDecoderSim } from './simulation';
import { HudController } from './ui/HudController';

async function boot(): Promise<void> {
  // Wait for curated OFL fonts to load before drawing canvas text
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Ignore font loading errors in headless environments
    }
  }

  const audio = new LabAudio();
  const sim = new NeuralDecoderSim();
  const hud = new HudController(sim, audio);
  const scene = new DecoderScene();

  // Keyboard & Gamepad input polling
  const keys = new Set<string>();
  const updateInputAxes = (): void => {
    let x = 0;
    let y = 0;
    if (keys.has('ArrowLeft') || keys.has('KeyA')) x -= 1;
    if (keys.has('ArrowRight') || keys.has('KeyD')) x += 1;
    if (keys.has('ArrowUp') || keys.has('KeyW')) y -= 1;
    if (keys.has('ArrowDown') || keys.has('KeyS')) y += 1;

    // Hardware gamepad support
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads && pads[0];
    if (pad) {
      if (Math.abs(pad.axes[0] ?? 0) > 0.25) x = pad.axes[0];
      if (Math.abs(pad.axes[1] ?? 0) > 0.25) y = pad.axes[1];
    }

    sim.inputX = x;
    sim.inputY = y;
    if (x !== 0 || y !== 0) {
      sim.pointerTarget = null;
    }
  };

  window.addEventListener('keydown', (e: KeyboardEvent) => {
    audio.unlockAndStartBgm();
    keys.add(e.code);

    // Privacy encryption quick keys 1-4
    if (e.key === '1') sim.tryPrivacyKey(0);
    else if (e.key === '2') sim.tryPrivacyKey(1);
    else if (e.key === '3') sim.tryPrivacyKey(2);
    else if (e.key === '4') sim.tryPrivacyKey(3);
    else if (e.code === 'KeyR' && sim.recalibrating) sim.recalibrateAll();
    else if (e.code === 'Space' && sim.activeSubStage === 'typing' && !sim.pausedByModal) {
      e.preventDefault();
      sim.boostTypingDirection(-1);
    } else if (e.code === 'Enter' && sim.pausedByModal) {
      sim.dismissConcept();
    }
  });

  window.addEventListener('keyup', (e: KeyboardEvent) => {
    keys.delete(e.code);
  });

  scene.bindSim(sim, () => {
    updateInputAxes();
    hud.updateFrame();
  });

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-root',
    backgroundColor: '#0a0f18',
    width: window.innerWidth,
    height: window.innerHeight,
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [scene],
  });

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  // Expose deterministic window.game debug/playtest handle
  window.game = {
    get state() {
      return sim.getSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        sim.step(dt);
      }
      hud.updateFrame();
    },
    pause() {
      sim.manualPause = true;
    },
    resume() {
      sim.manualPause = false;
    },
    startMission(index: number) {
      sim.startMission(index);
      hud.syncStaticUi();
      hud.updateFrame();
    },
    dismissConcept() {
      sim.dismissConcept();
      hud.syncStaticUi();
      hud.updateFrame();
    },
  };
}

void boot();
