export type PathwayCategory =
  'Exam Readiness' | 'Academic Foundations' | 'Career & Technical' | 'Deep Mastery';

export type PathwayDifficulty = 'Foundational' | 'Intermediate' | 'Advanced';

export type ReadinessState = 'Not started' | 'In progress' | 'Demonstrated' | 'Needs revision';

export interface PathwayTopic {
  id: string;
  title: string;
  summary: string;
  subjectId?: string;
  topicId?: string;
}

export interface PathwayMilestone {
  id: string;
  order: number;
  title: string;
  description: string;
  topics: readonly PathwayTopic[];
  practiceActivities: readonly string[];
}

export interface ReadinessPathway {
  id: string;
  title: string;
  description: string;
  category: PathwayCategory;
  targetAudience: string;
  learningGoal: string;
  difficulty: PathwayDifficulty;
  estimatedDuration: string;
  prerequisites: readonly string[];
  milestones: readonly PathwayMilestone[];
  readinessCriteria: readonly string[];
}

export interface PathwayProgressRecord {
  pathwayId: string;
  enrolled: boolean;
  startedAt?: string;
  topicStates: Record<string, ReadinessState>;
  evidenceCount: number;
  appliedEvidenceIds?: string[];
}

export type PathwayProgressMap = Record<string, PathwayProgressRecord>;
