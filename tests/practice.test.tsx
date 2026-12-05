import { fireEvent, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ThemeProvider } from '@/app/ThemeProvider';
import { appRoutes } from '@/app/router';
import { PRACTICE_QUESTIONS } from '@/features/practice/data/questions';
import { filterPracticeQuestions } from '@/features/practice/lib/practiceHelpers';
import {
  PRACTICE_STORAGE_KEYS,
  loadAnswerEvidence,
  loadAssessmentAttempts,
  loadPracticeSessions,
} from '@/features/practice/lib/practiceStorage';
import { loadRevisionLists, loadStudyNotes } from '@/features/space/lib/spaceStorage';
import { getSubjectById, getTopicById } from '@/features/subjects/lib/searchSubjects';

function renderPracticeRoute(initialEntry = '/workspace/practice') {
  const router = createMemoryRouter(appRoutes, {
    initialEntries: [initialEntry],
  });

  return render(
    <ThemeProvider>
      <RouterProvider router={router} />
    </ThemeProvider>,
  );
}

describe('Practice catalogue and storage validation', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('references valid subjects, topics, and correctOptionIds across all starter questions', () => {
    expect(PRACTICE_QUESTIONS.length).toBeGreaterThanOrEqual(14);
    for (const q of PRACTICE_QUESTIONS) {
      const subject = getSubjectById(q.subjectId);
      expect(subject).toBeDefined();
      const topic = getTopicById(subject!, q.topicId);
      expect(topic).toBeDefined();
      expect(q.options.some((opt) => opt.id === q.correctOptionId)).toBe(true);
    }
  });

  it('filters questions by subject, topic, difficulty, and search query', () => {
    expect(filterPracticeQuestions(PRACTICE_QUESTIONS, { subjectId: 'physics' })).toHaveLength(2);
    expect(
      filterPracticeQuestions(PRACTICE_QUESTIONS, {
        subjectId: 'computer-science',
        topicId: 'algorithms',
      }).map((q) => q.id),
    ).toEqual(['cs-algo-1']);
    expect(
      filterPracticeQuestions(PRACTICE_QUESTIONS, { difficulty: 'Advanced' }).map((q) => q.id),
    ).toEqual(['econ-macro-1']);
    expect(filterPracticeQuestions(PRACTICE_QUESTIONS, { query: 'binary search' })).toHaveLength(1);
    expect(filterPracticeQuestions(PRACTICE_QUESTIONS, { query: 'no-match-xyz' })).toHaveLength(0);
  });

  it('handles malformed JSON and stale references safely in localStorage', () => {
    for (const key of Object.values(PRACTICE_STORAGE_KEYS)) {
      window.localStorage.setItem(key, '{bad json');
    }
    expect(loadPracticeSessions()).toEqual([]);
    expect(loadAssessmentAttempts()).toEqual([]);
    expect(loadAnswerEvidence()).toEqual([]);

    window.localStorage.setItem(
      PRACTICE_STORAGE_KEYS.evidence,
      JSON.stringify([
        {
          id: 'ev-1',
          questionId: 'math-alg-1',
          selectedOptionId: 'a',
          isCorrect: true,
          timestamp: '2026-12-05T00:00:00Z',
          attemptId: 'prac-1',
          attemptKind: 'practice',
        },
        {
          id: 'ev-stale',
          questionId: 'nonexistent-q',
          selectedOptionId: 'a',
          isCorrect: true,
          timestamp: '2026-12-05T00:00:00Z',
          attemptId: 'prac-1',
          attemptKind: 'practice',
        },
      ]),
    );

    const evidence = loadAnswerEvidence();
    expect(evidence).toHaveLength(1);
    expect(evidence[0]?.questionId).toBe('math-alg-1');
  });
});

describe('Practice & Assessments UI', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
  });

  it('filters questions and shows empty state when no questions match', () => {
    renderPracticeRoute();

    expect(screen.getByRole('heading', { name: 'Practice' })).toBeInTheDocument();
    expect(screen.getByText(/0 submitted answers/i)).toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText('Search questions...'), {
      target: { value: 'nonexistent-topic-xyz' },
    });
    expect(screen.getByText('No matching questions')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Reset filters' }));
    expect(screen.getByRole('button', { name: /Start practice/i })).toBeInTheDocument();
  });

  it('runs a practice session, reveals feedback only after submit, records evidence, and saves to Learning Space', () => {
    renderPracticeRoute();

    // Filter to 1 question (Computer Science -> Algorithms)
    fireEvent.change(screen.getByLabelText('Filter by subject'), {
      target: { value: 'computer-science' },
    });
    fireEvent.change(screen.getByLabelText('Filter by topic'), {
      target: { value: 'algorithms' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Start practice \(1 question\)/i }));
    expect(screen.getByText('Question 1 of 1')).toBeInTheDocument();

    // Explanation is not shown before submission
    expect(
      screen.queryByText(/Because binary search halves the search range/i),
    ).not.toBeInTheDocument();

    // No evidence created before submission
    expect(loadAnswerEvidence()).toHaveLength(0);

    // Select correct option O(log n)
    fireEvent.click(screen.getByLabelText('O(log n)'));
    fireEvent.click(screen.getByRole('button', { name: 'Submit answer' }));

    expect(screen.getByText('Correct')).toBeInTheDocument();
    expect(screen.getByText(/Because binary search halves the search range/i)).toBeInTheDocument();

    // Evidence created upon submission
    const evidence = loadAnswerEvidence();
    expect(evidence).toHaveLength(1);
    expect(evidence[0]?.isCorrect).toBe(true);
    expect(evidence[0]?.attemptKind).toBe('practice');

    // Finish session -> review screen -> save to revision list
    fireEvent.click(screen.getByRole('button', { name: 'Finish session' }));
    expect(screen.getByText('1 of 1 answered correctly')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Add to revision list/i }));
    expect(loadStudyNotes()).toHaveLength(1);
    expect(loadRevisionLists()).toHaveLength(1);
  });

  it('runs an assessment, scores actual submitted answers, and renders review', () => {
    renderPracticeRoute();

    // Filter to Physics (2 questions)
    fireEvent.change(screen.getByLabelText('Filter by subject'), {
      target: { value: 'physics' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Start assessment' }));
    expect(screen.getByText('Assessment · Question 1 of 2')).toBeInTheDocument();

    // Q1: 3 m/s² (correct)
    fireEvent.click(screen.getByLabelText('3 m/s²'));
    fireEvent.click(screen.getByRole('button', { name: /Submit & next/i }));

    // Q2: Halves (incorrect, correct is Quadruples)
    expect(screen.getByText('Assessment · Question 2 of 2')).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText('Halves'));
    fireEvent.click(screen.getByRole('button', { name: 'Submit assessment' }));

    expect(screen.getByText('Result: 1 / 2 correct')).toBeInTheDocument();
    expect(screen.getByLabelText('Submitted answers review')).toBeInTheDocument();
    expect(loadAnswerEvidence()).toHaveLength(2);
  });
});
