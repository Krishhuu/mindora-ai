import { PATHWAY_CATALOGUE } from '@/features/pathways/data/pathways';
import type {
  PathwayCategory,
  PathwayDifficulty,
  PathwayProgressRecord,
  ReadinessPathway,
  ReadinessState,
} from '@/features/pathways/types/pathway';

export interface PathwayFilterOptions {
  query?: string;
  category?: PathwayCategory | 'All';
  difficulty?: PathwayDifficulty | 'All';
}

export function filterPathways(
  pathways: readonly ReadinessPathway[],
  { query = '', category = 'All', difficulty = 'All' }: PathwayFilterOptions = {},
): ReadinessPathway[] {
  const normalizedQuery = query.trim().toLowerCase();

  return pathways.filter((pathway) => {
    if (category !== 'All' && pathway.category !== category) {
      return false;
    }

    if (difficulty !== 'All' && pathway.difficulty !== difficulty) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    const matchesTitle = pathway.title.toLowerCase().includes(normalizedQuery);
    const matchesDescription = pathway.description.toLowerCase().includes(normalizedQuery);
    const matchesGoal = pathway.learningGoal.toLowerCase().includes(normalizedQuery);
    const matchesMilestoneOrTopic = pathway.milestones.some(
      (milestone) =>
        milestone.title.toLowerCase().includes(normalizedQuery) ||
        milestone.topics.some((topic) => topic.title.toLowerCase().includes(normalizedQuery)),
    );

    return matchesTitle || matchesDescription || matchesGoal || matchesMilestoneOrTopic;
  });
}

export function getPathwayById(pathwayId: string | undefined): ReadinessPathway | undefined {
  if (!pathwayId) {
    return undefined;
  }
  return PATHWAY_CATALOGUE.find((pathway) => pathway.id === pathwayId);
}

/**
 * Computes overall readiness strictly from recorded assessment evidence.
 * Opening a pathway or viewing a topic never grants Demonstrated status.
 */
export function computePathwayReadiness(
  pathway: ReadinessPathway,
  record: PathwayProgressRecord | undefined,
): ReadinessState {
  if (!record || !record.enrolled) {
    return 'Not started';
  }

  if (record.evidenceCount <= 0) {
    return 'In progress';
  }

  const allTopics = pathway.milestones.flatMap((milestone) => milestone.topics);
  if (allTopics.length === 0) {
    return 'In progress';
  }

  const states = allTopics.map((topic) => record.topicStates[topic.id] ?? 'Not started');
  if (states.some((state) => state === 'Needs revision')) {
    return 'Needs revision';
  }

  if (states.every((state) => state === 'Demonstrated')) {
    return 'Demonstrated';
  }

  return 'In progress';
}

export function getTopicReadiness(
  record: PathwayProgressRecord | undefined,
  topicId: string,
): ReadinessState {
  if (!record) {
    return 'Not started';
  }
  return record.topicStates[topicId] ?? 'Not started';
}
