import { RESOURCE_CATALOGUE } from '@/features/resources/data/resources';
import type {
  CollectionItemRef,
  CollectionItemType,
  LearningActivity,
  LearningActivityType,
  RevisionItem,
  RevisionList,
  SavedExplanation,
  StudyCollection,
  StudyNote,
} from '@/features/space/types/space';

export const SPACE_STORAGE_KEYS = {
  notes: 'mindora-study-notes',
  explanations: 'mindora-saved-explanations',
  collections: 'mindora-study-collections',
  revisionLists: 'mindora-revision-lists',
  history: 'mindora-learning-history',
} as const;

const VALID_COLLECTION_ITEM_TYPES: ReadonlySet<CollectionItemType> = new Set([
  'note',
  'explanation',
  'resource',
]);

const VALID_ACTIVITY_TYPES: ReadonlySet<LearningActivityType> = new Set([
  'note_created',
  'note_updated',
  'note_deleted',
  'explanation_saved',
  'explanation_removed',
  'collection_created',
  'collection_updated',
  'collection_deleted',
  'revision_list_created',
  'revision_item_reviewed',
]);

const VALID_RESOURCE_IDS = new Set(RESOURCE_CATALOGUE.map((r) => r.id));

export function createSpaceId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function readJsonArray(key: string): unknown[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeJsonArray(key: string, data: readonly unknown[]): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // Ignore storage errors (e.g. private browsing restrictions).
  }
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isObjectRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function loadStudyNotes(): StudyNote[] {
  const raw = readJsonArray(SPACE_STORAGE_KEYS.notes);
  const notes: StudyNote[] = [];
  for (const item of raw) {
    if (!isObjectRecord(item)) continue;
    if (
      !isNonEmptyString(item.id) ||
      !isNonEmptyString(item.title) ||
      typeof item.content !== 'string' ||
      !isNonEmptyString(item.createdAt) ||
      !isNonEmptyString(item.updatedAt)
    ) {
      continue;
    }
    notes.push({
      id: item.id,
      title: item.title,
      content: item.content,
      subject: typeof item.subject === 'string' ? item.subject : '',
      collectionId: typeof item.collectionId === 'string' ? item.collectionId : null,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
    });
  }
  return notes;
}

export function saveStudyNotes(notes: readonly StudyNote[]): void {
  writeJsonArray(SPACE_STORAGE_KEYS.notes, notes);
}

export function loadSavedExplanations(): SavedExplanation[] {
  const raw = readJsonArray(SPACE_STORAGE_KEYS.explanations);
  const explanations: SavedExplanation[] = [];
  for (const item of raw) {
    if (!isObjectRecord(item)) continue;
    if (
      !isNonEmptyString(item.id) ||
      !isNonEmptyString(item.title) ||
      !isNonEmptyString(item.content) ||
      !isNonEmptyString(item.savedAt)
    ) {
      continue;
    }
    explanations.push({
      id: item.id,
      title: item.title,
      content: item.content,
      subject: typeof item.subject === 'string' ? item.subject : '',
      topic: typeof item.topic === 'string' ? item.topic : '',
      sourceType: item.sourceType === 'tutor' ? 'tutor' : 'manual',
      savedAt: item.savedAt,
    });
  }
  return explanations;
}

export function saveSavedExplanations(explanations: readonly SavedExplanation[]): void {
  writeJsonArray(SPACE_STORAGE_KEYS.explanations, explanations);
}

export function loadStudyCollections(
  validNoteIds?: ReadonlySet<string>,
  validExplanationIds?: ReadonlySet<string>,
): StudyCollection[] {
  const raw = readJsonArray(SPACE_STORAGE_KEYS.collections);
  const collections: StudyCollection[] = [];

  for (const item of raw) {
    if (!isObjectRecord(item)) continue;
    if (
      !isNonEmptyString(item.id) ||
      !isNonEmptyString(item.name) ||
      !isNonEmptyString(item.createdAt) ||
      !isNonEmptyString(item.updatedAt)
    ) {
      continue;
    }

    const items: CollectionItemRef[] = [];
    if (Array.isArray(item.items)) {
      for (const ref of item.items) {
        if (!isObjectRecord(ref)) continue;
        if (
          typeof ref.type !== 'string' ||
          !VALID_COLLECTION_ITEM_TYPES.has(ref.type as CollectionItemType) ||
          !isNonEmptyString(ref.itemId)
        ) {
          continue;
        }
        const type = ref.type as CollectionItemType;
        if (type === 'note' && validNoteIds && !validNoteIds.has(ref.itemId)) continue;
        if (type === 'explanation' && validExplanationIds && !validExplanationIds.has(ref.itemId)) {
          continue;
        }
        if (type === 'resource' && !VALID_RESOURCE_IDS.has(ref.itemId)) continue;

        if (!items.some((existing) => existing.type === type && existing.itemId === ref.itemId)) {
          items.push({ type, itemId: ref.itemId });
        }
      }
    }

    collections.push({
      id: item.id,
      name: item.name,
      description: typeof item.description === 'string' ? item.description : '',
      items,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
    });
  }

  return collections;
}

export function saveStudyCollections(collections: readonly StudyCollection[]): void {
  writeJsonArray(SPACE_STORAGE_KEYS.collections, collections);
}

export function loadRevisionLists(
  validNoteIds?: ReadonlySet<string>,
  validExplanationIds?: ReadonlySet<string>,
): RevisionList[] {
  const raw = readJsonArray(SPACE_STORAGE_KEYS.revisionLists);
  const lists: RevisionList[] = [];

  for (const item of raw) {
    if (!isObjectRecord(item)) continue;
    if (
      !isNonEmptyString(item.id) ||
      !isNonEmptyString(item.name) ||
      !isNonEmptyString(item.createdAt) ||
      !isNonEmptyString(item.updatedAt)
    ) {
      continue;
    }

    const revisionItems: RevisionItem[] = [];
    if (Array.isArray(item.items)) {
      for (const rev of item.items) {
        if (!isObjectRecord(rev)) continue;
        if (
          !isNonEmptyString(rev.id) ||
          (rev.itemType !== 'note' && rev.itemType !== 'explanation') ||
          !isNonEmptyString(rev.itemId) ||
          !isNonEmptyString(rev.addedAt)
        ) {
          continue;
        }
        if (rev.itemType === 'note' && validNoteIds && !validNoteIds.has(rev.itemId)) continue;
        if (
          rev.itemType === 'explanation' &&
          validExplanationIds &&
          !validExplanationIds.has(rev.itemId)
        ) {
          continue;
        }
        const status = rev.status === 'reviewed' ? 'reviewed' : 'pending';
        revisionItems.push({
          id: rev.id,
          itemType: rev.itemType,
          itemId: rev.itemId,
          status,
          addedAt: rev.addedAt,
          reviewedAt: typeof rev.reviewedAt === 'string' ? rev.reviewedAt : undefined,
        });
      }
    }

    lists.push({
      id: item.id,
      name: item.name,
      items: revisionItems,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
    });
  }

  return lists;
}

export function saveRevisionLists(lists: readonly RevisionList[]): void {
  writeJsonArray(SPACE_STORAGE_KEYS.revisionLists, lists);
}

export function loadLearningHistory(): LearningActivity[] {
  const raw = readJsonArray(SPACE_STORAGE_KEYS.history);
  const history: LearningActivity[] = [];
  for (const item of raw) {
    if (!isObjectRecord(item)) continue;
    if (
      !isNonEmptyString(item.id) ||
      typeof item.type !== 'string' ||
      !VALID_ACTIVITY_TYPES.has(item.type as LearningActivityType) ||
      !isNonEmptyString(item.title) ||
      !isNonEmptyString(item.timestamp)
    ) {
      continue;
    }
    history.push({
      id: item.id,
      type: item.type as LearningActivityType,
      title: item.title,
      timestamp: item.timestamp,
    });
  }
  return history;
}

export function saveLearningHistory(history: readonly LearningActivity[]): void {
  writeJsonArray(SPACE_STORAGE_KEYS.history, history);
}
