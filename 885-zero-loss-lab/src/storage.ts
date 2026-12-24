import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import type { SaveData } from './types';

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  researchPoints: 0,
  unlockedMaterials: ['ybco'],
  completedMaterials: [],
  publishedCount: 0,
  rigTier: 1,
  seenConcepts: [],
  tutorialStep: 0,
  muted: false,
};

const SAVE_KEY = 'zero_loss_lab_save_v1';

export async function loadLabSave(): Promise<SaveData> {
  try {
    const raw = await loadState<Partial<SaveData> | null>(SAVE_KEY, null);
    if (!raw || typeof raw !== 'object') {
      return structuredClone(DEFAULT_SAVE);
    }
    const unlocked = Array.isArray(raw.unlockedMaterials) && raw.unlockedMaterials.length > 0
      ? Array.from(new Set(['ybco', ...raw.unlockedMaterials.filter((x) => typeof x === 'string')]))
      : [...DEFAULT_SAVE.unlockedMaterials];
    const completed = Array.isArray(raw.completedMaterials)
      ? Array.from(new Set(raw.completedMaterials.filter((x) => typeof x === 'string')))
      : [];
    const seen = Array.isArray(raw.seenConcepts)
      ? Array.from(new Set(raw.seenConcepts.filter((x) => typeof x === 'string')))
      : [];

    return {
      schemaVersion: 1,
      researchPoints: Number.isFinite(raw.researchPoints) ? Math.max(0, Math.floor(raw.researchPoints!)) : 0,
      unlockedMaterials: unlocked,
      completedMaterials: completed,
      publishedCount: Number.isFinite(raw.publishedCount) ? Math.max(0, Math.floor(raw.publishedCount!)) : 0,
      rigTier: Number.isFinite(raw.rigTier) ? Math.min(3, Math.max(1, Math.floor(raw.rigTier!))) : 1,
      seenConcepts: seen,
      tutorialStep: Number.isFinite(raw.tutorialStep) ? Math.min(3, Math.max(0, Math.floor(raw.tutorialStep!))) : 0,
      muted: Boolean(raw.muted),
    };
  } catch {
    return structuredClone(DEFAULT_SAVE);
  }
}

export async function saveLabState(data: SaveData): Promise<void> {
  try {
    await saveState(SAVE_KEY, data);
  } catch {
    // Ignore storage quota / sandbox fallback errors
  }
}

export function startLabAutoSave(getSnapshot: () => SaveData): () => void {
  return registerAutoSave(() => getSnapshot(), { intervalMs: 12000, key: SAVE_KEY });
}
