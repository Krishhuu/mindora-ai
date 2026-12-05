import { fireEvent, render, screen, within } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ThemeProvider } from '@/app/ThemeProvider';
import { appRoutes } from '@/app/router';
import { CREATOR_PLAYLISTS, FEATURED_CREATORS } from '@/features/resources/data/creatorPlaylists';
import { SAVED_RESOURCES_STORAGE_KEY } from '@/features/resources/lib/savedResources';

function renderRoute(initialEntry = '/workspace/video-courses') {
  const router = createMemoryRouter(appRoutes, {
    initialEntries: [initialEntry],
  });

  return render(
    <ThemeProvider>
      <RouterProvider router={router} />
    </ThemeProvider>,
  );
}

describe('Creator Learning Hub catalogue', () => {
  it('has unique IDs, valid YouTube URLs, Free access, and accurate Class 12 labels', () => {
    const ids = new Set<string>();
    expect(FEATURED_CREATORS).toHaveLength(4);
    expect(CREATOR_PLAYLISTS).toHaveLength(17);

    for (const item of CREATOR_PLAYLISTS) {
      expect(ids.has(item.id)).toBe(false);
      ids.add(item.id);
      expect(item.officialUrl).toMatch(/^https:\/\/www\.youtube\.com\//);
      expect(item.resourceType).toBe('YouTube Playlist');
      expect(item.accessType).toBe('Free access');
      expect(item.verificationStatus).toBe('Verified provider link');
      expect(item.lastChecked).toBe('2026-12-05');

      if (item.creatorId === 'magnet-brains') {
        expect(item.title).not.toMatch(/complete jee/i);
        expect(item.educationLevels).toEqual(['School']);
      }
    }
  });
});

describe('Creator Learning Hub UI & interactions', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
  });

  it('renders Creator Learning Hub sections and safe external Watch Playlist links', () => {
    renderRoute('/workspace/video-courses');

    expect(screen.getByRole('heading', { name: 'Creator Learning Hub' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Explore by Creator' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Programming Playlists' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Mathematics' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Physics' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Chemistry' })).toBeInTheDocument();

    const watchLinks = screen.getAllByRole('link', { name: /Watch Playlist \(youtube\.com\)/i });
    expect(watchLinks.length).toBe(CREATOR_PLAYLISTS.length);
    expect(watchLinks[0]).toHaveAttribute('target', '_blank');
    expect(watchLinks[0]).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('filters by creator, subject, education level, and search query', () => {
    renderRoute('/workspace/video-courses');

    const hub = screen.getByRole('region', { name: 'Creator Learning Hub' });

    fireEvent.change(within(hub).getByLabelText('Filter by creator'), {
      target: { value: 'codewithharry' },
    });
    expect(within(hub).getByText('Showing 5 of 17 curated playlists')).toBeInTheDocument();

    fireEvent.change(within(hub).getByLabelText('Filter creator playlists by subject'), {
      target: { value: 'Python' },
    });
    expect(within(hub).getByText('Showing 1 of 17 curated playlists')).toBeInTheDocument();
    expect(
      within(hub).getByRole('heading', {
        name: 'Python Tutorials For Absolute Beginners In Hindi',
      }),
    ).toBeInTheDocument();

    fireEvent.click(within(hub).getByRole('button', { name: 'Reset filters' }));
    expect(within(hub).getByText('Showing 17 of 17 curated playlists')).toBeInTheDocument();

    fireEvent.change(within(hub).getByLabelText('Filter creator playlists by education level'), {
      target: { value: 'School' },
    });
    expect(within(hub).getByText('Showing 12 of 17 curated playlists')).toBeInTheDocument();

    fireEvent.change(
      within(hub).getByLabelText('Search creator playlists by creator, title, or subject'),
      { target: { value: 'Isomerism' } },
    );
    expect(within(hub).getByText('Showing 1 of 17 curated playlists')).toBeInTheDocument();
  });

  it('saves and unsaves creator playlists in localStorage and displays them on /workspace/saved', () => {
    const { unmount } = renderRoute('/workspace/video-courses');

    const saveButton = screen.getByRole('button', {
      name: 'Save Python Language Full Course',
    });
    fireEvent.click(saveButton);

    expect(JSON.parse(window.localStorage.getItem(SAVED_RESOURCES_STORAGE_KEY) ?? '[]')).toContain(
      'apna-college-python',
    );

    unmount();
    renderRoute('/workspace/saved');
    expect(
      screen.getByRole('heading', { name: 'Python Language Full Course' }),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Remove Python Language Full Course from saved',
      }),
    );
    expect(
      JSON.parse(window.localStorage.getItem(SAVED_RESOURCES_STORAGE_KEY) ?? '[]'),
    ).not.toContain('apna-college-python');
  });
});
