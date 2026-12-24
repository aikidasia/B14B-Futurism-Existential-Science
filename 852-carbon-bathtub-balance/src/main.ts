import Phaser from 'phaser';
import { AudioController } from './audio';
import { BathtubScene } from './scenes/BathtubScene';
import { Simulation } from './simulation';
import { UIController } from './ui';
import type { GameHandle } from './types';

async function bootstrap(): Promise<void> {
  // Wait for local offline fonts to load before rendering canvas text
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed cleanly even if font check rejects
    }
  }

  const audio = new AudioController();
  void audio.init();

  const sim = new Simulation();
  const ui = new UIController(sim, audio);

  const container = document.getElementById('phaser-container')!;
  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: container,
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#071522',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [],
  };

  const phaserGame = new Phaser.Game(config);
  phaserGame.scene.add('BathtubScene', BathtubScene, true, { sim });

  // Handle WebGL context loss gracefully
  phaserGame.events.once('ready', () => {
    const canvas = phaserGame.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        sim.setSpeed(0);
      });
    }
  });

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if (sim.screen !== 'playing') return;
    if (e.code === 'Space') {
      e.preventDefault();
      sim.setSpeed(sim.speed === 0 ? 1 : 0);
      audio.playSfx('click');
    } else if (e.key === '1') {
      sim.setSpeed(1);
      audio.playSfx('click');
    } else if (e.key === '2') {
      sim.setSpeed(2);
      audio.playSfx('click');
    } else if (e.key === 'm' || e.key === 'M') {
      audio.toggleMute();
    }
  });

  // Expose deterministic window.game handle for automated playtests & inspection
  const handle: GameHandle = {
    get state() {
      const snap = sim.getSnapshot();
      return {
        screen: snap.screen,
        score: snap.score,
        lives: snap.outcome === 'overflow' ? 0 : 1,
        year: snap.year,
        warmingC: snap.warmingC,
        netFlowGt: snap.netFlowGt,
        budget: snap.budget,
        isNetZero: snap.isNetZero,
        player: {
          warmingC: snap.warmingC,
          inflowGt: snap.inflowGt,
          outflowGt: snap.outflowGt,
          budget: snap.budget,
        },
      };
    },
    sim(seconds: number) {
      if (sim.screen !== 'playing') return;
      const prevModal = sim.modalPaused;
      const prevSpeed = sim.speed;
      sim.modalPaused = false;
      if (sim.speed === 0) sim.speed = 1;
      const steps = Math.max(1, Math.ceil(seconds / 0.1));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        sim.step(dt);
      }
      sim.modalPaused = prevModal;
      sim.speed = prevSpeed;
    },
    pause() {
      sim.setSpeed(0);
    },
    resume() {
      sim.setSpeed(1);
    },
    start(withTutorial = false) {
      ui.startFromTitle(withTutorial);
    },
    reset() {
      sim.reset('title');
      ui.showTitle();
    },
  };

  window.game = handle;
}

void bootstrap();
