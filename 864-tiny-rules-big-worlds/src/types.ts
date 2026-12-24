export type ScenarioId = 'murmuration' | 'traffic' | 'cells';

export type ScreenState = 'title' | 'playing' | 'gameover';

export interface RuleSpec {
  key: string;
  label: string;
  shortHint: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
  unit?: string;
}

export interface ScenarioMeta {
  id: ScenarioId;
  name: string;
  shortName: string;
  tagline: string;
  metricLabel: string;
  interactionHintDesktop: string;
  interactionHintTouch: string;
  rules: [RuleSpec, RuleSpec, RuleSpec];
}

export interface GlossaryItem {
  term: string;
  definition: string;
}

export interface ConceptGuideContent {
  id: string;
  badge: string;
  title: string;
  summary: string;
  glossary: GlossaryItem[];
  tryThis: string[];
  realWorld: string;
}

export interface TutorialStep {
  id: number;
  badge: string;
  title: string;
  body: string;
  actionHint: string;
  highlightElement?: 'alignment' | 'links' | 'scenarios';
  ctaLabel: string;
}

export interface SimulationStepContext {
  width: number;
  height: number;
  dt: number;
  showLinks: boolean;
  rules: Record<string, number>;
  pointer: {
    x: number;
    y: number;
    down: boolean;
    justClicked: boolean;
  };
}

export interface Simulation {
  readonly id: ScenarioId;
  init(width: number, height: number): void;
  resize(width: number, height: number): void;
  reset(preset?: string): void;
  step(ctx: SimulationStepContext): void;
  render(canvasCtx: CanvasRenderingContext2D, width: number, height: number, showLinks: boolean): void;
  getHarmony(): number;
  getAgentCount(): number;
  getStatusDetail(): string;
  triggerAction?(action: string): void;
}

export interface GameStateSnapshot {
  screen: ScreenState;
  score: number;
  lives: number;
  player: { x: number; y: number };
  scenario: ScenarioId;
  harmony: number;
  agentCount: number;
  showLinks: boolean;
  paused: boolean;
  muted: boolean;
  tutorialStep: number; // -1 when completed/dismissed, 0..2 during tutorial
  guideOpen: boolean;
  rules: Record<string, number>;
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  start(): void;
  setScenario(id: ScenarioId, showGuide?: boolean): void;
  setRule(key: string, value: number): void;
  toggleLinks(): void;
  resetScenario(preset?: string): void;
  openGuide(id?: string): void;
  closeGuide(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
