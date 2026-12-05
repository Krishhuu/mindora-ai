import { PATHWAY_CATALOGUE } from '@/features/pathways/data/pathways';
import { loadPathwayProgress, savePathwayProgress } from '@/features/pathways/lib/pathwayStorage';
import type { ReadinessState } from '@/features/pathways/types/pathway';
import type { AnswerEvidence } from '@/features/practice/types/practice';

const MINIMUM_CORRECT_FOR_DEMONSTRATED = 2;

export function deriveTopicReadinessFromEvidence(
  topicEvidence: readonly AnswerEvidence[],
): ReadinessState {
  if (topicEvidence.length === 0) {
    return 'Not started';
  }

  const ordered = [...topicEvidence].sort((a, b) => a.timestamp.localeCompare(b.timestamp));
  const latest = ordered[ordered.length - 1]!;

  if (!latest.isCorrect) {
    return 'Needs revision';
  }

  const distinctCorrectIds = new Set(
    ordered.filter((item) => item.isCorrect).map((item) => item.id),
  );

  return distinctCorrectIds.size >= MINIMUM_CORRECT_FOR_DEMONSTRATED
    ? 'Demonstrated'
    : 'In progress';
}

/**
 * Connects newly submitted AnswerEvidence to enrolled Readiness Pathways
 * through explicit (subjectId, topicId) -> PathwayTopic relationships.
 * Deduplicates by evidence.id and never infers mastery from a single answer.
 */
export function syncEvidenceToEnrolledPathways(
  submittedEvidence: AnswerEvidence,
  allEvidence: readonly AnswerEvidence[],
): void {
  const progressMap = loadPathwayProgress();
  let changed = false;

  const combinedEvidence = allEvidence.some((e) => e.id === submittedEvidence.id)
    ? allEvidence
    : [submittedEvidence, ...allEvidence];

  for (const pathway of PATHWAY_CATALOGUE) {
    const record = progressMap[pathway.id];
    if (!record || !record.enrolled) {
      continue;
    }

    const appliedIds = record.appliedEvidenceIds ?? [];
    if (appliedIds.includes(submittedEvidence.id)) {
      continue;
    }

    const matchingTopics = pathway.milestones
      .flatMap((m) => m.topics)
      .filter(
        (topic) =>
          topic.subjectId === submittedEvidence.subjectId &&
          topic.topicId === submittedEvidence.topicId,
      );

    if (matchingTopics.length === 0) {
      continue;
    }

    const topicEvidence = combinedEvidence.filter(
      (ev) =>
        ev.subjectId === submittedEvidence.subjectId && ev.topicId === submittedEvidence.topicId,
    );
    const nextTopicState = deriveTopicReadinessFromEvidence(topicEvidence);

    const nextTopicStates = { ...record.topicStates };
    for (const topic of matchingTopics) {
      nextTopicStates[topic.id] = nextTopicState;
    }

    progressMap[pathway.id] = {
      ...record,
      topicStates: nextTopicStates,
      evidenceCount: record.evidenceCount + 1,
      appliedEvidenceIds: [...appliedIds, submittedEvidence.id],
    };
    changed = true;
  }

  if (changed) {
    savePathwayProgress(progressMap);
  }
}
