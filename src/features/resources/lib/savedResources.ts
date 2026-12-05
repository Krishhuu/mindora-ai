import { CREATOR_PLAYLISTS } from '@/features/resources/data/creatorPlaylists';
import { RESOURCE_CATALOGUE } from '@/features/resources/data/resources';

export const SAVED_RESOURCES_STORAGE_KEY = 'mindora-saved-resources';

const VALID_RESOURCE_IDS = new Set(
  [...RESOURCE_CATALOGUE, ...CREATOR_PLAYLISTS].map((resource) => resource.id),
);

/**
 * Reads saved resource IDs from local browser storage.
 * Filters out any invalid or stale IDs so corrupted storage never crashes the UI.
 * Designed to be replaced with account-based persistence in a later phase.
 */
export function getSavedResourceIds(): string[] {
  try {
    const raw = window.localStorage.getItem(SAVED_RESOURCES_STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    const seen = new Set<string>();
    const validIds: string[] = [];
    for (const item of parsed) {
      if (typeof item === 'string' && VALID_RESOURCE_IDS.has(item) && !seen.has(item)) {
        seen.add(item);
        validIds.push(item);
      }
    }
    return validIds;
  } catch {
    return [];
  }
}

export function saveResourceIds(ids: readonly string[]): void {
  try {
    const valid = ids.filter((id) => VALID_RESOURCE_IDS.has(id));
    window.localStorage.setItem(SAVED_RESOURCES_STORAGE_KEY, JSON.stringify(valid));
  } catch {
    // Ignore storage errors (e.g. private browsing restrictions).
  }
}

export function toggleSavedResourceId(currentIds: readonly string[], resourceId: string): string[] {
  if (!VALID_RESOURCE_IDS.has(resourceId)) {
    return [...currentIds];
  }
  if (currentIds.includes(resourceId)) {
    return currentIds.filter((id) => id !== resourceId);
  }
  return [...currentIds, resourceId];
}
