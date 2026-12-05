import { SUBJECT_CATALOGUE } from '@/features/subjects/data/subjects';
import type { Subject, SubjectCategory, Topic } from '@/features/subjects/types/subject';

export type CategoryFilter = SubjectCategory | 'All';

export interface SubjectSearchOptions {
  query?: string;
  category?: CategoryFilter;
}

export function filterSubjects(
  subjects: readonly Subject[],
  { query = '', category = 'All' }: SubjectSearchOptions = {},
): Subject[] {
  const normalizedQuery = query.trim().toLowerCase();

  return subjects.filter((subject) => {
    if (category !== 'All' && subject.category !== category) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    const matchesName = subject.name.toLowerCase().includes(normalizedQuery);
    const matchesDescription = subject.description.toLowerCase().includes(normalizedQuery);
    const matchesTopic = subject.topics.some((topic) =>
      topic.name.toLowerCase().includes(normalizedQuery),
    );

    return matchesName || matchesDescription || matchesTopic;
  });
}

export function getSubjectById(subjectId: string | undefined): Subject | undefined {
  if (!subjectId) {
    return undefined;
  }
  return SUBJECT_CATALOGUE.find((subject) => subject.id === subjectId);
}

export function getTopicById(subject: Subject, topicId: string | undefined): Topic | undefined {
  if (!topicId) {
    return undefined;
  }
  return subject.topics.find((topic) => topic.id === topicId);
}

export function buildTutorTopicPath(subject: Subject, topic?: Topic): string {
  const params = new URLSearchParams({ subject: subject.id });
  if (topic) {
    params.set('topic', topic.id);
  }
  return `/workspace/tutor?${params.toString()}`;
}
