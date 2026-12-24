import {
  loadState,
  saveState,
  registerAutoSave,
} from '@pillowfort/web-kit/platform';
import type { SaveData } from './types';

const SAVE_KEY = 'wave_cloak_architect_save_v1';

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  unlockedStage: 1,
  starsByStage: {},
  unlockedInsights: [],
  seenPopups: [],
  bestScore: 0,
};

export async function hydrateSave(): Promise<SaveData> {
  const raw = await loadState<Partial<SaveData>>(SAVE_KEY, DEFAULT_SAVE);
  if (!raw || typeof raw !== 'object') {
    return structuredClone(DEFAULT_SAVE);
  }
  const starsByStage: Record<number, number> = {};
  if (raw.starsByStage && typeof raw.starsByStage === 'object') {
    for (const [k, v] of Object.entries(raw.starsByStage)) {
      const id = Number(k);
      if (Number.isFinite(id) && Number.isFinite(v)) {
        starsByStage[id] = Math.max(0, Math.min(3, Math.round(v)));
      }
    }
  }
  return {
    schemaVersion: 1,
    unlockedStage: Number.isFinite(raw.unlockedStage)
      ? Math.max(1, Math.min(5, Math.round(raw.unlockedStage!)))
      : 1,
    starsByStage,
    unlockedInsights: Array.isArray(raw.unlockedInsights)
      ? raw.unlockedInsights.filter((s): s is string => typeof s === 'string')
      : [],
    seenPopups: Array.isArray(raw.seenPopups)
      ? raw.seenPopups.filter((s): s is string => typeof s === 'string')
      : [],
    bestScore: Number.isFinite(raw.bestScore) ? Math.max(0, raw.bestScore!) : 0,
  };
}

export async function persistSave(data: SaveData): Promise<void> {
  await saveState(SAVE_KEY, data);
}

export function bindAutoSave(getSnapshot: () => SaveData): () => void {
  return registerAutoSave(() => getSnapshot(), {
    intervalMs: 12000,
    key: SAVE_KEY,
  });
}
