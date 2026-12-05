import {
  createSpaceId,
  loadLearningHistory,
  loadRevisionLists,
  loadStudyNotes,
  saveLearningHistory,
  saveRevisionLists,
  saveStudyNotes,
} from '@/features/space/lib/spaceStorage';
import type { StudyNote } from '@/features/space/types/space';
import { getSubjectById, getTopicById } from '@/features/subjects/lib/searchSubjects';
import type { PracticeQuestion } from '@/features/practice/types/practice';

export function saveQuestionExplanationAsNote(question: PracticeQuestion): StudyNote {
  const now = new Date().toISOString();
  const subject = getSubjectById(question.subjectId);
  const topic = subject ? getTopicById(subject, question.topicId) : undefined;

  const note: StudyNote = {
    id: createSpaceId('note'),
    title: `${question.title} (Practice explanation)`,
    content: `Question: ${question.prompt}\n\nExplanation: ${question.explanation}`,
    subject: subject?.name ?? '',
    collectionId: null,
    createdAt: now,
    updatedAt: now,
  };

  const existing = loadStudyNotes();
  saveStudyNotes([note, ...existing]);

  const history = loadLearningHistory();
  saveLearningHistory([
    {
      id: createSpaceId('act'),
      type: 'note_created',
      title: topic ? `${topic.name}: ${note.title}` : note.title,
      timestamp: now,
    },
    ...history,
  ]);

  return note;
}

export function addQuestionToRevisionSpace(question: PracticeQuestion): {
  noteTitle: string;
  listName: string;
} {
  const note = saveQuestionExplanationAsNote(question);
  const now = new Date().toISOString();

  const existingNotes = loadStudyNotes();
  const validNoteIds = new Set(existingNotes.map((n) => n.id));
  const lists = loadRevisionLists(validNoteIds);

  let targetList = lists.find((list) => list.name === 'Practice Revision');
  if (!targetList) {
    targetList = {
      id: createSpaceId('revlist'),
      name: 'Practice Revision',
      items: [],
      createdAt: now,
      updatedAt: now,
    };
    lists.unshift(targetList);
  }

  const updatedLists = lists.map((list) =>
    list.id === targetList!.id
      ? {
          ...list,
          items: [
            ...list.items,
            {
              id: createSpaceId('rev'),
              itemType: 'note' as const,
              itemId: note.id,
              status: 'pending' as const,
              addedAt: now,
            },
          ],
          updatedAt: now,
        }
      : list,
  );

  saveRevisionLists(updatedLists);

  return { noteTitle: note.title, listName: targetList.name };
}
