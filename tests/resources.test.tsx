import { fireEvent, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ThemeProvider } from '@/app/ThemeProvider';
import { appRoutes } from '@/app/router';
import { RESOURCE_CATALOGUE } from '@/features/resources/data/resources';
import {
  SAVED_RESOURCES_STORAGE_KEY,
  getSavedResourceIds,
} from '@/features/resources/lib/savedResources';
import { filterResources } from '@/features/resources/lib/searchResources';

function renderResourcesRoute(initialEntry = '/workspace/library') {
  const router = createMemoryRouter(appRoutes, {
    initialEntries: [initialEntry],
  });

  return render(
    <ThemeProvider>
      <RouterProvider router={router} />
    </ThemeProvider>,
  );
}

describe('Resource catalogue and helpers', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('contains verified official provider URLs and distinct access/resource types', () => {
    expect(RESOURCE_CATALOGUE.length).toBe(13);
    for (const resource of RESOURCE_CATALOGUE) {
      expect(resource.officialUrl).toMatch(/^https:\/\//);
      expect(resource.verificationStatus).toBe('Verified provider link');
      expect(['Free access', 'Free audit', 'Open access']).toContain(resource.accessType);
      expect([
        'Textbook',
        'PDF',
        'Online course',
        'Video course',
        'Lecture',
        'Study material',
      ]).toContain(resource.resourceType);
    }
  });

  it('filters resources by title, provider, education level, subject, and type', () => {
    expect(filterResources(RESOURCE_CATALOGUE, { query: 'openstax' }).map((r) => r.id)).toEqual([
      'openstax',
    ]);
    expect(
      filterResources(RESOURCE_CATALOGUE, {
        educationLevel: 'School',
        resourceType: 'PDF',
      }).map((r) => r.id),
    ).toEqual(['epathshala']);
    expect(filterResources(RESOURCE_CATALOGUE, { query: 'no-match-xyz' })).toHaveLength(0);
  });

  it('safely ignores invalid or stale saved resource IDs in localStorage', () => {
    window.localStorage.setItem(
      SAVED_RESOURCES_STORAGE_KEY,
      JSON.stringify(['ncert', 'stale-removed-id', 123, 'ncert']),
    );
    expect(getSavedResourceIds()).toEqual(['ncert']);

    window.localStorage.setItem(SAVED_RESOURCES_STORAGE_KEY, 'not-valid-json');
    expect(getSavedResourceIds()).toEqual([]);
  });
});

describe('Free Learning Resources, Video Courses, and Saved Resources UI', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
  });

  it('renders Free Learning Resources with safe external links', () => {
    renderResourcesRoute('/workspace/library');

    expect(screen.getByRole('heading', { name: 'Free Learning Resources' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Featured official providers' }),
    ).toBeInTheDocument();

    const ncertLinks = screen.getAllByRole('link', {
      name: /Open official provider \(ncert\.nic\.in\)/i,
    });
    expect(ncertLinks[0]).toHaveAttribute('href', 'https://ncert.nic.in/');
    expect(ncertLinks[0]).toHaveAttribute('target', '_blank');
    expect(ncertLinks[0]).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('searches, filters, and shows no-results state on /workspace/library', () => {
    renderResourcesRoute('/workspace/library');

    const searchInput = screen.getByLabelText('Search resources by title or provider');
    fireEvent.change(searchInput, { target: { value: 'MIT OpenCourseWare' } });
    expect(screen.getByRole('heading', { name: 'MIT OpenCourseWare' })).toBeInTheDocument();

    fireEvent.change(searchInput, { target: { value: 'nonexistent-provider-xyz' } });
    expect(screen.getByText('No matching resources found')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Reset all filters' }));
    expect(
      screen.getAllByRole('heading', { name: 'NCERT Official Portal & Textbooks' }).length,
    ).toBeGreaterThan(0);
  });

  it('saves and removes a resource locally and displays it on /workspace/saved', () => {
    renderResourcesRoute('/workspace/library');

    const saveButtons = screen.getAllByRole('button', {
      name: /Save NCERT Official Portal & Textbooks/i,
    });
    fireEvent.click(saveButtons[0]!);
    expect(getSavedResourceIds()).toEqual(['ncert']);

    fireEvent.click(screen.getByRole('link', { name: 'Saved Resources' }));
    expect(screen.getByRole('heading', { name: 'Saved Resources' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'NCERT Official Portal & Textbooks' }),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: /Remove NCERT Official Portal & Textbooks from saved/i }),
    );
    expect(screen.getByText('No saved resources yet')).toBeInTheDocument();
  });

  it('renders Free Video Courses organised by study category with safe external links', () => {
    renderResourcesRoute('/workspace/video-courses');

    expect(screen.getByRole('heading', { name: 'Free Video Courses' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'School subjects' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Engineering and technology' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Programming and computer science' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Mathematics and science' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'General learning' })).toBeInTheDocument();

    const freeCodeCampLinks = screen.getAllByRole('link', {
      name: /Open official provider \(freecodecamp\.org\)/i,
    });
    expect(freeCodeCampLinks[0]).toHaveAttribute('href', 'https://www.freecodecamp.org/');
    expect(freeCodeCampLinks[0]).toHaveAttribute('target', '_blank');
    expect(freeCodeCampLinks[0]).toHaveAttribute('rel', 'noopener noreferrer');
  });
});
