import { fireEvent, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ThemeProvider } from '@/app/ThemeProvider';
import { appRoutes } from '@/app/router';
import { SUBJECT_CATALOGUE } from '@/features/subjects/data/subjects';
import { buildTutorTopicPath, filterSubjects } from '@/features/subjects/lib/searchSubjects';

function renderSubjectsRoute(initialEntry = '/workspace/subjects') {
  const router = createMemoryRouter(appRoutes, {
    initialEntries: [initialEntry],
  });

  return render(
    <ThemeProvider>
      <RouterProvider router={router} />
    </ThemeProvider>,
  );
}

describe('Subject catalogue and search helpers', () => {
  it('provides a structured starter catalogue with topics and learning structures', () => {
    expect(SUBJECT_CATALOGUE.length).toBeGreaterThanOrEqual(7);
    for (const subject of SUBJECT_CATALOGUE) {
      expect(subject.id).toBeTruthy();
      expect(subject.name).toBeTruthy();
      expect(subject.description).toBeTruthy();
      expect(subject.topics.length).toBeGreaterThan(0);
      expect(subject.availableLearningStructures).toContain('curriculum');
      expect(subject.availableLearningStructures).toContain('topic-exploration');
    }
  });

  it('matches subject names, descriptions, and topic names case-insensitively', () => {
    expect(filterSubjects(SUBJECT_CATALOGUE, { query: '' })).toHaveLength(SUBJECT_CATALOGUE.length);
    expect(filterSubjects(SUBJECT_CATALOGUE, { query: 'physics' }).map((s) => s.id)).toEqual([
      'physics',
    ]);
    expect(filterSubjects(SUBJECT_CATALOGUE, { query: 'ALGORITHMS' }).map((s) => s.id)).toEqual([
      'computer-science',
    ]);
    expect(filterSubjects(SUBJECT_CATALOGUE, { query: 'no-such-topic-xyz' })).toHaveLength(0);
  });

  it('builds a clean AI Tutor route with subject and optional topic query params', () => {
    const cs = SUBJECT_CATALOGUE.find((s) => s.id === 'computer-science')!;
    const algorithms = cs.topics.find((t) => t.id === 'algorithms')!;

    expect(buildTutorTopicPath(cs)).toBe('/workspace/tutor?subject=computer-science');
    expect(buildTutorTopicPath(cs, algorithms)).toBe(
      '/workspace/tutor?subject=computer-science&topic=algorithms',
    );
  });
});

describe('Subject and Topic Discovery UI', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
  });

  it('renders curriculum entry and all starter subjects on /workspace/subjects', () => {
    renderSubjectsRoute();

    expect(screen.getByRole('heading', { name: 'Subjects' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Curriculum-based learning' })).toBeInTheDocument();
    expect(screen.getByText('Not yet configured')).toBeInTheDocument();

    for (const subject of SUBJECT_CATALOGUE) {
      expect(screen.getByRole('heading', { name: subject.name })).toBeInTheDocument();
    }
  });

  it('filters subjects by name, topic name, category, and shows no-results state', () => {
    renderSubjectsRoute();

    const searchInput = screen.getByLabelText('Search subjects and topics');

    // Search by topic name (case-insensitive)
    fireEvent.change(searchInput, { target: { value: 'data structures' } });
    expect(screen.getByRole('heading', { name: 'Computer Science' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Mathematics' })).not.toBeInTheDocument();

    // Clear search
    fireEvent.click(screen.getByRole('button', { name: 'Clear search' }));
    expect(screen.getByRole('heading', { name: 'Mathematics' })).toBeInTheDocument();

    // Category filter
    fireEvent.click(screen.getByRole('button', { name: 'Humanities' }));
    expect(screen.getByRole('heading', { name: 'English' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Physics' })).not.toBeInTheDocument();

    // No-results state + reset
    fireEvent.change(searchInput, { target: { value: 'quantum-unicorn' } });
    expect(screen.getByText('No matching subjects or topics')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Reset search/i }));
    expect(screen.getByRole('heading', { name: 'Physics' })).toBeInTheDocument();
  });

  it('navigates to subject detail, selects a topic, and opens AI Tutor with topic context', () => {
    renderSubjectsRoute('/workspace/subjects/computer-science');

    expect(screen.getByRole('heading', { name: 'Computer Science' })).toBeInTheDocument();

    const algorithmsButton = screen.getByRole('button', { name: /Algorithms/i });
    fireEvent.click(algorithmsButton);
    expect(algorithmsButton).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('Selected topic: Algorithms')).toBeInTheDocument();

    const tutorLink = screen.getByRole('link', { name: /Learn with AI Tutor/i });
    expect(tutorLink).toHaveAttribute(
      'href',
      '/workspace/tutor?subject=computer-science&topic=algorithms',
    );

    fireEvent.click(tutorLink);
    expect(screen.getByRole('heading', { name: 'AI Tutor' })).toBeInTheDocument();
    expect(screen.getByText('Selected focus: Computer Science — Algorithms')).toBeInTheDocument();
  });

  it('shows an honest fallback when a subject ID is unknown', () => {
    renderSubjectsRoute('/workspace/subjects/unknown-subject');
    expect(screen.getByRole('heading', { name: 'Subject not found' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Back to Subjects/i })).toHaveAttribute(
      'href',
      '/workspace/subjects',
    );
  });
});
