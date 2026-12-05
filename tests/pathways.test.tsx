import { fireEvent, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ThemeProvider } from '@/app/ThemeProvider';
import { appRoutes } from '@/app/router';
import { PATHWAY_CATALOGUE } from '@/features/pathways/data/pathways';
import {
  computePathwayReadiness,
  filterPathways,
  getPathwayById,
} from '@/features/pathways/lib/pathwayHelpers';
import {
  PATHWAY_PROGRESS_STORAGE_KEY,
  loadPathwayProgress,
  savePathwayProgress,
} from '@/features/pathways/lib/pathwayStorage';

function renderPathwaysRoute(initialEntry = '/workspace/pathways') {
  const router = createMemoryRouter(appRoutes, {
    initialEntries: [initialEntry],
  });

  return render(
    <ThemeProvider>
      <RouterProvider router={router} />
    </ThemeProvider>,
  );
}

describe('Pathway catalogue and readiness rules', () => {
  it('contains all six required pathways with milestones, topics, and criteria', () => {
    const titles = PATHWAY_CATALOGUE.map((p) => p.title);
    expect(titles).toEqual([
      'JEE Preparation',
      'University Foundations',
      'Software Development',
      'Data Structures & Algorithms',
      'Placement Preparation',
      'Subject Mastery',
    ]);

    for (const pathway of PATHWAY_CATALOGUE) {
      expect(pathway.estimatedDuration).toContain('estimate');
      expect(pathway.prerequisites.length).toBeGreaterThan(0);
      expect(pathway.milestones.length).toBeGreaterThan(0);
      expect(pathway.readinessCriteria.length).toBeGreaterThan(0);
      for (const milestone of pathway.milestones) {
        expect(milestone.topics.length).toBeGreaterThan(0);
        expect(milestone.practiceActivities.length).toBeGreaterThan(0);
      }
    }
  });

  it('filters pathways by search query, category, and difficulty', () => {
    expect(filterPathways(PATHWAY_CATALOGUE, { query: '' })).toHaveLength(6);
    expect(
      filterPathways(PATHWAY_CATALOGUE, { query: 'dynamic programming' }).map((p) => p.id),
    ).toEqual(['data-structures-algorithms']);
    expect(
      filterPathways(PATHWAY_CATALOGUE, {
        category: 'Career & Technical',
        difficulty: 'Intermediate',
      }).length,
    ).toBe(3);
    expect(filterPathways(PATHWAY_CATALOGUE, { query: 'nonexistent-xyz' })).toHaveLength(0);
  });

  it('enforces evidence-based readiness rules', () => {
    const dsa = getPathwayById('data-structures-algorithms')!;
    const allTopicIds = dsa.milestones.flatMap((m) => m.topics.map((t) => t.id));

    // Not started when not enrolled
    expect(computePathwayReadiness(dsa, undefined)).toBe('Not started');

    // Enrolled with 0 evidence is In progress, never Demonstrated
    expect(
      computePathwayReadiness(dsa, {
        pathwayId: dsa.id,
        enrolled: true,
        topicStates: Object.fromEntries(allTopicIds.map((id) => [id, 'Demonstrated'])),
        evidenceCount: 0,
      }),
    ).toBe('In progress');

    // Needs revision takes precedence when evidence exists
    expect(
      computePathwayReadiness(dsa, {
        pathwayId: dsa.id,
        enrolled: true,
        topicStates: {
          [allTopicIds[0]!]: 'Needs revision',
        },
        evidenceCount: 1,
      }),
    ).toBe('Needs revision');

    // Demonstrated only when enrolled, evidenceCount > 0, and all topics Demonstrated
    expect(
      computePathwayReadiness(dsa, {
        pathwayId: dsa.id,
        enrolled: true,
        topicStates: Object.fromEntries(allTopicIds.map((id) => [id, 'Demonstrated'])),
        evidenceCount: 4,
      }),
    ).toBe('Demonstrated');
  });

  it('safely validates and sanitizes localStorage pathway data', () => {
    window.localStorage.clear();

    // Malformed JSON
    window.localStorage.setItem(PATHWAY_PROGRESS_STORAGE_KEY, '{bad json');
    expect(loadPathwayProgress()).toEqual({});

    // Array instead of object
    window.localStorage.setItem(PATHWAY_PROGRESS_STORAGE_KEY, '[]');
    expect(loadPathwayProgress()).toEqual({});

    // Mixed valid, stale, and invalid fields
    window.localStorage.setItem(
      PATHWAY_PROGRESS_STORAGE_KEY,
      JSON.stringify({
        'stale-pathway-id': { enrolled: true, evidenceCount: 2, topicStates: {} },
        'software-development': {
          enrolled: true,
          evidenceCount: -5,
          topicStates: {
            'sd-modularity': 'Demonstrated',
            'invalid-topic': 'Demonstrated',
            'sd-testing': 'InvalidState',
          },
        },
      }),
    );

    const loaded = loadPathwayProgress();
    expect(loaded['stale-pathway-id']).toBeUndefined();
    expect(loaded['software-development']).toEqual({
      pathwayId: 'software-development',
      enrolled: true,
      evidenceCount: 0,
      topicStates: { 'sd-modularity': 'Demonstrated' },
    });

    // Save ignores unknown keys
    savePathwayProgress({
      ...loaded,
      'unknown-pathway': {
        pathwayId: 'unknown-pathway',
        enrolled: true,
        evidenceCount: 1,
        topicStates: {},
      },
    });
    expect(loadPathwayProgress()['unknown-pathway']).toBeUndefined();
  });
});

describe('Readiness Pathways UI', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
  });

  it('renders /workspace/pathways and supports search, filtering, and empty state', () => {
    renderPathwaysRoute();

    expect(screen.getByRole('heading', { name: 'Readiness Pathways' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'JEE Preparation' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Subject Mastery' })).toBeInTheDocument();

    const searchInput = screen.getByLabelText('Search readiness pathways');
    fireEvent.change(searchInput, { target: { value: 'Software Development' } });
    expect(screen.getByRole('heading', { name: 'Software Development' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'JEE Preparation' })).not.toBeInTheDocument();

    fireEvent.change(searchInput, { target: { value: 'no-pathway-match' } });
    expect(screen.getByText('No matching pathways found')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Reset search & filters' }));
    expect(screen.getByRole('heading', { name: 'JEE Preparation' })).toBeInTheDocument();
  });

  it('renders pathway detail, starts pathway locally without faking mastery, and handles unknown IDs', () => {
    renderPathwaysRoute('/workspace/pathways/software-development');

    expect(screen.getByRole('heading', { name: 'Software Development' })).toBeInTheDocument();
    expect(screen.getByText('Ordered milestones (2)')).toBeInTheDocument();
    expect(screen.getByText(/No assessment evidence has been recorded yet/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Start pathway' }));
    expect(screen.getByRole('button', { name: 'Pause pathway' })).toBeInTheDocument();
    expect(screen.getByText('In progress')).toBeInTheDocument();

    const stored = loadPathwayProgress();
    expect(stored['software-development']?.enrolled).toBe(true);
    expect(stored['software-development']?.evidenceCount).toBe(0);
  });

  it('shows not-found state for invalid pathway IDs', () => {
    renderPathwaysRoute('/workspace/pathways/nonexistent-pathway');
    expect(screen.getByRole('heading', { name: 'Pathway not found' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Back to Readiness Pathways/i })).toHaveAttribute(
      'href',
      '/workspace/pathways',
    );
  });
});
