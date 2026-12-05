import { PATHWAY_CATALOGUE } from '@/features/pathways/data/pathways';
import type {
  PathwayProgressMap,
  PathwayProgressRecord,
  ReadinessState,
} from '@/features/pathways/types/pathway';

export const PATHWAY_PROGRESS_STORAGE_KEY = 'mindora-pathway-progress';

const VALID_READINESS_STATES: ReadonlySet<ReadinessState> = new Set([
  'Not started',
  'In progress',
  'Demonstrated',
  'Needs revision',
]);

const PATHWAY_MAP = new Map(PATHWAY_CATALOGUE.map((pathway) => [pathway.id, pathway]));

function getValidTopicIds(pathwayId: string): Set<string> {
  const pathway = PATHWAY_MAP.get(pathwayId);
  if (!pathway) {
    return new Set();
  }
  return new Set(pathway.milestones.flatMap((m) => m.topics.map((t) => t.id)));
}

function sanitizeRecord(pathwayId: string, raw: unknown): PathwayProgressRecord | null {
  if (
    !PATHWAY_MAP.has(pathwayId) ||
    typeof raw !== 'object' ||
    raw === null ||
    Array.isArray(raw)
  ) {
    return null;
  }

  const candidate = raw as Record<string, unknown>;
  const enrolled = typeof candidate.enrolled === 'boolean' ? candidate.enrolled : false;
  const evidenceCount =
    typeof candidate.evidenceCount === 'number' &&
    Number.isFinite(candidate.evidenceCount) &&
    candidate.evidenceCount >= 0
      ? Math.floor(candidate.evidenceCount)
      : 0;

  const validTopicIds = getValidTopicIds(pathwayId);
  const topicStates: Record<string, ReadinessState> = {};

  if (
    typeof candidate.topicStates === 'object' &&
    candidate.topicStates !== null &&
    !Array.isArray(candidate.topicStates)
  ) {
    for (const [topicId, state] of Object.entries(
      candidate.topicStates as Record<string, unknown>,
    )) {
      if (
        validTopicIds.has(topicId) &&
        typeof state === 'string' &&
        VALID_READINESS_STATES.has(state as ReadinessState)
      ) {
        topicStates[topicId] = state as ReadinessState;
      }
    }
  }

  const record: PathwayProgressRecord = {
    pathwayId,
    enrolled,
    topicStates,
    evidenceCount,
  };

  if (typeof candidate.startedAt === 'string') {
    record.startedAt = candidate.startedAt;
  }

  if (Array.isArray(candidate.appliedEvidenceIds)) {
    const validIds = candidate.appliedEvidenceIds.filter(
      (id): id is string => typeof id === 'string' && id.trim().length > 0,
    );
    record.appliedEvidenceIds = Array.from(new Set(validIds));
  }

  return record;
}

/**
 * Loads pathway progress from local browser storage.
 * Validates pathway IDs, topic IDs, and readiness states; ignores malformed or stale records.
 */
export function loadPathwayProgress(): PathwayProgressMap {
  try {
    const raw = window.localStorage.getItem(PATHWAY_PROGRESS_STORAGE_KEY);
    if (!raw) {
      return {};
    }
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      return {};
    }

    const sanitized: PathwayProgressMap = {};
    for (const [pathwayId, value] of Object.entries(parsed as Record<string, unknown>)) {
      const record = sanitizeRecord(pathwayId, value);
      if (record) {
        sanitized[pathwayId] = record;
      }
    }
    return sanitized;
  } catch {
    return {};
  }
}

export function savePathwayProgress(progressMap: PathwayProgressMap): void {
  try {
    const sanitized: PathwayProgressMap = {};
    for (const [pathwayId, value] of Object.entries(progressMap)) {
      const record = sanitizeRecord(pathwayId, value);
      if (record) {
        sanitized[pathwayId] = record;
      }
    }
    window.localStorage.setItem(PATHWAY_PROGRESS_STORAGE_KEY, JSON.stringify(sanitized));
  } catch {
    // Ignore storage errors (e.g. private browsing restrictions).
  }
}
