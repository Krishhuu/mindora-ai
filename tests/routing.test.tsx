import { fireEvent, render, screen, within } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ThemeProvider } from '@/app/ThemeProvider';
import { appRoutes } from '@/app/router';

function renderRoute(initialEntry: string) {
  const router = createMemoryRouter(appRoutes, {
    initialEntries: [initialEntry],
  });

  return render(
    <ThemeProvider>
      <RouterProvider router={router} />
    </ThemeProvider>,
  );
}

describe('application routing and layouts', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
  });

  it('renders the public landing route at /', () => {
    renderRoute('/');
    expect(
      screen.getByRole('heading', { name: /Think Deeper\.\s*Learn Smarter\./i }),
    ).toBeInTheDocument();
    expect(screen.getByText('YOUR PERSONAL AI LEARNING COMPANION')).toBeInTheDocument();
    expect(
      screen.queryByRole('navigation', { name: 'Workspace navigation' }),
    ).not.toBeInTheDocument();
  });

  it('renders the workspace overview at /workspace with active Overview link', () => {
    renderRoute('/workspace');
    expect(
      screen.getByRole('heading', { name: 'Welcome to your study space' }),
    ).toBeInTheDocument();
    const overviewLink = screen.getByRole('link', { name: 'Overview' });
    expect(overviewLink).toHaveAttribute('aria-current', 'page');
  });

  it('renders grouped sidebar headings in WorkspaceNav', () => {
    renderRoute('/workspace');
    expect(screen.getByText('LEARNING')).toBeInTheDocument();
    expect(screen.getByText('MY LEARNING SPACE')).toBeInTheDocument();
    expect(screen.getByText('RESOURCE HUB')).toBeInTheDocument();
    expect(screen.getByText('SETTINGS')).toBeInTheDocument();
  });

  it.each([
    ['/workspace/tutor', 'AI Tutor', 'AI Tutor'],
    ['/workspace/pathways', 'Readiness Pathways', 'Readiness Pathways'],
    ['/workspace/subjects', 'Subjects', 'Subjects & Topics'],
    ['/workspace/practice', 'Practice', 'Practice & Assessments'],
    ['/workspace/space', 'My Learning Space', 'My Learning Space'],
    ['/workspace/saved', 'Saved Resources', 'Saved Resources'],
    ['/workspace/materials', 'My Materials', 'My Materials'],
    ['/workspace/progress', 'Progress', 'Learning Progress'],
    ['/workspace/library', 'Free Learning Resources', 'Free Learning Resources'],
    ['/workspace/video-courses', 'Free Video Courses', 'Free Video Courses'],
    ['/workspace/settings', 'Settings', 'Settings'],
  ])('renders %s with heading "%s" and active nav link "%s"', (path, heading, navLabel) => {
    renderRoute(path);
    const sidebarNav = screen.getByRole('navigation', { name: 'Workspace navigation' });
    expect(screen.getByRole('heading', { name: heading })).toBeInTheDocument();
    expect(within(sidebarNav).getByRole('link', { name: navLabel })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(within(sidebarNav).getByRole('link', { name: 'Overview' })).not.toHaveAttribute(
      'aria-current',
    );
  });

  it('preserves the /workspace/notes route', () => {
    renderRoute('/workspace/notes');
    expect(screen.getByRole('heading', { name: 'My Notes' })).toBeInTheDocument();
  });

  it('navigates between workspace routes via sidebar links', () => {
    renderRoute('/workspace');
    fireEvent.click(screen.getByRole('link', { name: 'AI Tutor' }));
    expect(screen.getByRole('heading', { name: 'AI Tutor' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'AI Tutor' })).toHaveAttribute('aria-current', 'page');
  });

  it('renders 404 fallback for unknown public and workspace routes', () => {
    renderRoute('/does-not-exist');
    expect(screen.getByRole('heading', { name: 'This route does not exist' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Go to Home' })).toHaveAttribute('href', '/');
  });

  it('supports theme switching inside WorkspaceLayout', () => {
    renderRoute('/workspace');
    const warmButton = screen.getByRole('button', { name: 'Warm' });
    fireEvent.click(warmButton);
    expect(document.documentElement.getAttribute('data-theme')).toBe('warm');
    expect(warmButton).toHaveAttribute('aria-pressed', 'true');
  });
});
