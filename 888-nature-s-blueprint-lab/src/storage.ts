import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import type { MissionId, SaveData } from './types';

const SAVE_KEY = 'natures_blueprint_lab_v1';

const VALID_MISSIONS: Set<MissionId> = new Set(['train', 'ship', 'tower', 'solar']);

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  earnedBadges: [],
  unlockedMissions: [0],
  seenConcepts: [],
  tutorialDone: false,
  muted: false,
};

export async function loadLabSave(): Promise<SaveData> {
  const raw = await loadState<Partial<SaveData> | null>(SAVE_KEY, null);
  if (!raw || typeof raw !== 'object') {
    return structuredClone(DEFAULT_SAVE);
  }
  const earned = Array.isArray(raw.earnedBadges)
    ? raw.earnedBadges.filter((id): id is MissionId => VALID_MISSIONS.has(id as MissionId))
    : [];
  const unlockedRaw = Array.isArray(raw.unlockedMissions)
    ? raw.unlockedMissions.filter((n): n is number => Number.isFinite(n) && n >= 0 && n <= 3)
    : [0];
  if (!unlockedRaw.includes(0)) unlockedRaw.unshift(0);

  return {
    schemaVersion: 1,
    earnedBadges: Array.from(new Set(earned)),
    unlockedMissions: Array.from(new Set(unlockedRaw)).sort((a, b) => a - b),
    seenConcepts: Array.isArray(raw.seenConcepts)
      ? raw.seenConcepts.filter((s): s is string => typeof s === 'string')
      : [],
    tutorialDone: Boolean(raw.tutorialDone),
    muted: Boolean(raw.muted),
  };
}

export async function persistLabSave(data: SaveData): Promise<void> {
  await saveState(SAVE_KEY, data);
}

export function bindLabAutoSave(getSnapshot: () => SaveData): () => void {
  return registerAutoSave(() => ({ [SAVE_KEY]: getSnapshot() }), {
    intervalMs: 12000,
  });
}
