import { loadState, saveState } from '@pillowfort/web-kit/platform';
import type { ConceptId, SavedProgress } from '../types';

const STORAGE_KEY = 'replication_desk_progress_v1';

const DEFAULT_PROGRESS: SavedProgress = {
  schemaVersion: 1,
  highScore: 0,
  bestStreak: 0,
  highestDay: 1,
  seenConcepts: [],
};

export async function loadProgress(): Promise<SavedProgress> {
  const raw = await loadState<Partial<SavedProgress>>(STORAGE_KEY, DEFAULT_PROGRESS);
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_PROGRESS, seenConcepts: [] };
  }
  return {
    schemaVersion: 1,
    highScore: Number.isFinite(raw.highScore) ? Number(raw.highScore) : 0,
    bestStreak: Number.isFinite(raw.bestStreak) ? Number(raw.bestStreak) : 0,
    highestDay: Number.isFinite(raw.highestDay) ? Math.max(1, Number(raw.highestDay)) : 1,
    seenConcepts: Array.isArray(raw.seenConcepts) ? (raw.seenConcepts as ConceptId[]) : [],
  };
}

export async function persistProgress(progress: SavedProgress): Promise<void> {
  await saveState(STORAGE_KEY, progress);
}
