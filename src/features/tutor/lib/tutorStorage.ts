import { getSubjectById, getTopicById } from '@/features/subjects/lib/searchSubjects';
import type {
  AttachmentMetadata,
  LearningLevel,
  MessageRole,
  TeachingModeId,
  TutorContext,
  TutorConversation,
  TutorMessage,
} from '@/features/tutor/types/tutor';

export const TUTOR_CONVERSATIONS_STORAGE_KEY = 'mindora-tutor-conversations';
export const TUTOR_DRAFT_STORAGE_KEY = 'mindora-tutor-draft';

const VALID_MODES: ReadonlySet<TeachingModeId> = new Set([
  'explain',
  'solve',
  'step-by-step',
  'quiz',
  'summarise',
]);

const VALID_LEVELS: ReadonlySet<LearningLevel> = new Set([
  'School',
  'College & University',
  'Independent',
]);

const VALID_ROLES: ReadonlySet<MessageRole> = new Set(['user', 'assistant', 'system']);

function isObjectRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function sanitizeContext(raw: unknown): TutorContext {
  if (!isObjectRecord(raw)) {
    return { learningLevel: 'Independent' };
  }

  const learningLevel: LearningLevel =
    typeof raw.learningLevel === 'string' && VALID_LEVELS.has(raw.learningLevel as LearningLevel)
      ? (raw.learningLevel as LearningLevel)
      : 'Independent';

  const subject = typeof raw.subjectId === 'string' ? getSubjectById(raw.subjectId) : undefined;
  const topic =
    subject && typeof raw.topicId === 'string' ? getTopicById(subject, raw.topicId) : undefined;

  return {
    learningLevel,
    subjectId: subject?.id,
    topicId: topic?.id,
  };
}

function sanitizeAttachments(raw: unknown): AttachmentMetadata[] | undefined {
  if (!Array.isArray(raw)) {
    return undefined;
  }
  const items: AttachmentMetadata[] = [];
  for (const entry of raw) {
    if (!isObjectRecord(entry)) continue;
    if (
      !isNonEmptyString(entry.id) ||
      !isNonEmptyString(entry.name) ||
      !isNonEmptyString(entry.mimeType) ||
      typeof entry.sizeBytes !== 'number' ||
      !Number.isFinite(entry.sizeBytes) ||
      entry.sizeBytes < 0 ||
      entry.kind !== 'image'
    ) {
      continue;
    }
    items.push({
      id: entry.id,
      name: entry.name,
      mimeType: entry.mimeType,
      sizeBytes: entry.sizeBytes,
      kind: 'image',
    });
  }
  return items.length > 0 ? items : undefined;
}

function sanitizeMessages(raw: unknown): TutorMessage[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  const messages: TutorMessage[] = [];
  for (const item of raw) {
    if (!isObjectRecord(item)) continue;
    if (
      !isNonEmptyString(item.id) ||
      typeof item.role !== 'string' ||
      !VALID_ROLES.has(item.role as MessageRole) ||
      !isNonEmptyString(item.content) ||
      typeof item.mode !== 'string' ||
      !VALID_MODES.has(item.mode as TeachingModeId) ||
      !isNonEmptyString(item.timestamp)
    ) {
      continue;
    }
    const attachments = sanitizeAttachments(item.attachments);
    messages.push({
      id: item.id,
      role: item.role as MessageRole,
      content: item.content,
      mode: item.mode as TeachingModeId,
      timestamp: item.timestamp,
      attachments,
    });
  }
  return messages;
}

export function loadTutorConversations(): TutorConversation[] {
  try {
    const raw = window.localStorage.getItem(TUTOR_CONVERSATIONS_STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    const conversations: TutorConversation[] = [];
    for (const item of parsed) {
      if (!isObjectRecord(item)) continue;
      if (
        !isNonEmptyString(item.id) ||
        !isNonEmptyString(item.title) ||
        !isNonEmptyString(item.createdAt) ||
        !isNonEmptyString(item.updatedAt)
      ) {
        continue;
      }
      const mode: TeachingModeId =
        typeof item.mode === 'string' && VALID_MODES.has(item.mode as TeachingModeId)
          ? (item.mode as TeachingModeId)
          : 'explain';

      conversations.push({
        id: item.id,
        title: item.title,
        mode,
        context: sanitizeContext(item.context),
        messages: sanitizeMessages(item.messages),
        createdAt: item.createdAt,
        updatedAt: item.updatedAt,
      });
    }
    return conversations;
  } catch {
    return [];
  }
}

export function saveTutorConversations(conversations: readonly TutorConversation[]): void {
  try {
    window.localStorage.setItem(TUTOR_CONVERSATIONS_STORAGE_KEY, JSON.stringify(conversations));
  } catch {
    // Ignore storage errors (e.g. private browsing restrictions).
  }
}

export function loadTutorDraft(): string {
  try {
    return window.localStorage.getItem(TUTOR_DRAFT_STORAGE_KEY) ?? '';
  } catch {
    return '';
  }
}

export function saveTutorDraft(draft: string): void {
  try {
    if (!draft) {
      window.localStorage.removeItem(TUTOR_DRAFT_STORAGE_KEY);
    } else {
      window.localStorage.setItem(TUTOR_DRAFT_STORAGE_KEY, draft);
    }
  } catch {
    // Ignore storage errors.
  }
}
