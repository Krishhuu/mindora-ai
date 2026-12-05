import { beforeEach, describe, expect, it } from 'vitest';
import {
  PATHWAY_PROGRESS_STORAGE_KEY,
  loadPathwayProgress,
  savePathwayProgress,
} from '@/features/pathways/lib/pathwayStorage';
import {
  deriveTopicReadinessFromEvidence,
  syncEvidenceToEnrolledPathways,
} from '@/features/practice/lib/pathwayEvidenceSync';
import type { AnswerEvidence } from '@/features/practice/types/practice';

function makeEvidence(overrides: Partial<AnswerEvidence> = {}): AnswerEvidence {
  return {
    id: 'ev-1',
    questionId: 'cs-algo-1',
    subjectId: 'computer-science',
    topicId: 'algorithms',
    selectedOptionId: 'b',
    isCorrect: true,
    timestamp: '2026-12-05T10:00:00Z',
    attemptId: 'prac-1',
    attemptKind: 'practice',
    ...overrides,
  };
}

describe('AnswerEvidence -> Readiness Pathways integration', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('matches submitted evidence to an enrolled pathway topic without inferring mastery from one answer', () => {
    savePathwayProgress({
      'data-structures-algorithms': {
        pathwayId: 'data-structures-algorithms',
        enrolled: true,
        topicStates: {},
        evidenceCount: 0,
      },
    });

    const ev1 = makeEvidence({ id: 'ev-1', isCorrect: true });
    syncEvidenceToEnrolledPathways(ev1, [ev1]);

    const progress = loadPathwayProgress();
    const dsa = progress['data-structures-algorithms']!;
    expect(dsa.evidenceCount).toBe(1);
    expect(dsa.topicStates['dsa-complexity']).toBe('In progress');
    expect(dsa.appliedEvidenceIds).toEqual(['ev-1']);
  });

  it('advances topic to Demonstrated only after multiple distinct correct submissions', () => {
    savePathwayProgress({
      'data-structures-algorithms': {
        pathwayId: 'data-structures-algorithms',
        enrolled: true,
        topicStates: {},
        evidenceCount: 0,
      },
    });

    const ev1 = makeEvidence({ id: 'ev-1', timestamp: '2026-12-05T10:00:00Z', isCorrect: true });
    const ev2 = makeEvidence({ id: 'ev-2', timestamp: '2026-12-05T10:05:00Z', isCorrect: true });

    syncEvidenceToEnrolledPathways(ev1, [ev1]);
    syncEvidenceToEnrolledPathways(ev2, [ev2, ev1]);

    const dsa = loadPathwayProgress()['data-structures-algorithms']!;
    expect(dsa.evidenceCount).toBe(2);
    expect(dsa.topicStates['dsa-complexity']).toBe('Demonstrated');
  });

  it('marks matched topic as Needs revision when an incorrect answer is submitted', () => {
    savePathwayProgress({
      'data-structures-algorithms': {
        pathwayId: 'data-structures-algorithms',
        enrolled: true,
        topicStates: {},
        evidenceCount: 0,
      },
    });

    const wrong = makeEvidence({ id: 'ev-wrong', isCorrect: false });
    syncEvidenceToEnrolledPathways(wrong, [wrong]);

    const dsa = loadPathwayProgress()['data-structures-algorithms']!;
    expect(dsa.topicStates['dsa-complexity']).toBe('Needs revision');
  });

  it('excludes unrelated topics and unenrolled pathways', () => {
    savePathwayProgress({
      'data-structures-algorithms': {
        pathwayId: 'data-structures-algorithms',
        enrolled: true,
        topicStates: {},
        evidenceCount: 0,
      },
      'jee-preparation': {
        pathwayId: 'jee-preparation',
        enrolled: false,
        topicStates: {},
        evidenceCount: 0,
      },
    });

    // Economics evidence is unrelated to DSA
    const econEv = makeEvidence({
      id: 'ev-econ',
      questionId: 'econ-sd-1',
      subjectId: 'economics',
      topicId: 'supply-demand',
    });
    syncEvidenceToEnrolledPathways(econEv, [econEv]);

    // Physics evidence for unenrolled JEE pathway
    const physEv = makeEvidence({
      id: 'ev-phys',
      questionId: 'phys-mech-1',
      subjectId: 'physics',
      topicId: 'motion-mechanics',
    });
    syncEvidenceToEnrolledPathways(physEv, [physEv]);

    const progress = loadPathwayProgress();
    expect(progress['data-structures-algorithms']?.evidenceCount).toBe(0);
    expect(progress['jee-preparation']?.evidenceCount).toBe(0);
  });

  it('prevents double-counting the same submission ID', () => {
    savePathwayProgress({
      'data-structures-algorithms': {
        pathwayId: 'data-structures-algorithms',
        enrolled: true,
        topicStates: {},
        evidenceCount: 0,
      },
    });

    const ev1 = makeEvidence({ id: 'ev-dup' });
    syncEvidenceToEnrolledPathways(ev1, [ev1]);
    syncEvidenceToEnrolledPathways(ev1, [ev1]);

    const dsa = loadPathwayProgress()['data-structures-algorithms']!;
    expect(dsa.evidenceCount).toBe(1);
    expect(dsa.appliedEvidenceIds).toEqual(['ev-dup']);
  });

  it('remains compatible with legacy localStorage records missing appliedEvidenceIds', () => {
    window.localStorage.setItem(
      PATHWAY_PROGRESS_STORAGE_KEY,
      JSON.stringify({
        'data-structures-algorithms': {
          pathwayId: 'data-structures-algorithms',
          enrolled: true,
          topicStates: { 'dsa-linear': 'In progress' },
          evidenceCount: 1,
        },
      }),
    );

    const loaded = loadPathwayProgress();
    expect(loaded['data-structures-algorithms']?.evidenceCount).toBe(1);
    expect(loaded['data-structures-algorithms']?.appliedEvidenceIds).toBeUndefined();

    expect(deriveTopicReadinessFromEvidence([])).toBe('Not started');
  });
});
