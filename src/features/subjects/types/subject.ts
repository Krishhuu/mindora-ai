export type LearningStructure = 'curriculum' | 'topic-exploration';

export type SubjectCategory = 'STEM' | 'Humanities' | 'Social Sciences';

export type SubjectIconKey =
  'calculator' | 'atom' | 'flask' | 'dna' | 'code' | 'book-open' | 'line-chart';

export interface Topic {
  id: string;
  name: string;
  summary: string;
}

export interface Subject {
  id: string;
  name: string;
  description: string;
  category: SubjectCategory;
  icon: SubjectIconKey;
  availableLearningStructures: readonly LearningStructure[];
  topics: readonly Topic[];
}

/**
 * Future-ready curriculum hierarchy types:
 * Education level -> Curriculum -> Class/Course -> Subject -> Topic
 * Official curriculum mappings are not yet configured.
 */
export interface EducationLevel {
  id: string;
  name: string;
}

export interface CurriculumFramework {
  id: string;
  name: string;
  levelId: string;
}

export interface CurriculumCourse {
  id: string;
  name: string;
  curriculumId: string;
}

export interface CurriculumSelection {
  levelId?: string;
  curriculumId?: string;
  courseId?: string;
  subjectId?: string;
  topicId?: string;
}
