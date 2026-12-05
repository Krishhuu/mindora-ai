import {
  createSpaceId,
  loadLearningHistory,
  loadSavedExplanations,
  loadStudyNotes,
  saveLearningHistory,
  saveSavedExplanations,
  saveStudyNotes,
} from '@/features/space/lib/spaceStorage';
import type { SavedExplanation, StudyNote } from '@/features/space/types/space';
import { getSubjectById, getTopicById } from '@/features/subjects/lib/searchSubjects';
import type { TutorContext, TutorMessage } from '@/features/tutor/types/tutor';

export function saveTutorMessageAsNote(message: TutorMessage, context: TutorContext): StudyNote {
  const now = new Date().toISOString();
  const subject = getSubjectById(context.subjectId);
  const topic = subject ? getTopicById(subject, context.topicId) : undefined;

  const title = topic
    ? `${topic.name} — Tutor note`
    : subject
      ? `${subject.name} — Tutor note`
      : message.content.slice(0, 48).trim() || 'Tutor note';

  const note: StudyNote = {
    id: createSpaceId('note'),
    title,
    content: message.content,
    subject: subject?.name ?? '',
    collectionId: null,
    createdAt: now,
    updatedAt: now,
  };

  const existingNotes = loadStudyNotes();
  saveStudyNotes([note, ...existingNotes]);

  const history = loadLearningHistory();
  saveLearningHistory([
    {
      id: createSpaceId('act'),
      type: 'note_created',
      title: note.title,
      timestamp: now,
    },
    ...history,
  ]);

  return note;
}

export function saveAssistantMessageAsExplanation(
  message: TutorMessage,
  context: TutorContext,
): SavedExplanation {
  if (message.role !== 'assistant') {
    throw new Error('Only real assistant explanations can be saved as tutor explanations.');
  }

  const now = new Date().toISOString();
  const subject = getSubjectById(context.subjectId);
  const topic = subject ? getTopicById(subject, context.topicId) : undefined;

  const explanation: SavedExplanation = {
    id: createSpaceId('exp'),
    title: topic ? topic.name : subject ? `${subject.name} explanation` : 'Tutor explanation',
    content: message.content,
    subject: subject?.name ?? '',
    topic: topic?.name ?? '',
    sourceType: 'tutor',
    savedAt: now,
  };

  const existing = loadSavedExplanations();
  saveSavedExplanations([explanation, ...existing]);

  const history = loadLearningHistory();
  saveLearningHistory([
    {
      id: createSpaceId('act'),
      type: 'explanation_saved',
      title: explanation.title,
      timestamp: now,
    },
    ...history,
  ]);

  return explanation;
}
