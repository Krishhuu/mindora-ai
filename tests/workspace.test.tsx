import { fireEvent, render, screen, within } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ThemeProvider } from '@/app/ThemeProvider';
import { appRoutes } from '@/app/router';

function renderWorkspace(initialEntry = '/workspace') {
  const router = createMemoryRouter(appRoutes, {
    initialEntries: [initialEntry],
  });

  return render(
    <ThemeProvider>
      <RouterProvider router={router} />
    </ThemeProvider>,
  );
}

describe('Student Workspace', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
  });

  it('renders all six workspace sections with honest empty states', () => {
    renderWorkspace();

    expect(
      screen.getByRole('heading', { name: 'Welcome to your study space' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Learn through conversation' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Continue learning' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Explore subjects' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Quick actions' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Learning overview' })).toBeInTheDocument();

    expect(screen.getByText(/No recent sessions yet/i)).toBeInTheDocument();
    expect(screen.getByText(/No learning evidence recorded yet/i)).toBeInTheDocument();
  });

  it('navigates to AI Tutor from the welcome and tutor entry actions', () => {
    renderWorkspace();

    fireEvent.click(screen.getByRole('link', { name: /Open AI Tutor/i }));
    expect(screen.getByRole('heading', { name: 'AI Tutor' })).toBeInTheDocument();
  });

  it('navigates to Subjects from the subject discovery section', () => {
    renderWorkspace();

    const exploreLinks = screen.getAllByRole('link', { name: /Explore subjects/i });
    const sectionLink = exploreLinks.find(
      (link) =>
        link.getAttribute('href') === '/workspace/subjects' &&
        !link.textContent?.includes('Curricula'),
    );
    expect(sectionLink).toBeDefined();
    fireEvent.click(sectionLink!);
    expect(screen.getByRole('heading', { name: 'Subjects' })).toBeInTheDocument();
  });

  it.each([
    [/Start learning/i, 'AI Tutor'],
    [/Explore subjects/i, 'Subjects'],
    [/Practise/i, 'Practice'],
    [/Learning library/i, 'Free Learning Resources'],
  ])('navigates via quick action %s to %s', (actionPattern, expectedHeading) => {
    renderWorkspace();

    const quickActions = screen.getByRole('region', { name: 'Quick actions' });
    fireEvent.click(within(quickActions).getByRole('link', { name: actionPattern }));
    expect(screen.getByRole('heading', { name: expectedHeading })).toBeInTheDocument();
  });

  it('toggles responsive mobile navigation menu and closes on selection', () => {
    renderWorkspace();

    const toggleButton = screen.getByRole('button', { name: 'Open navigation menu' });
    expect(toggleButton).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(toggleButton);
    expect(screen.getByRole('button', { name: 'Close navigation menu' })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
    expect(document.getElementById('mobile-workspace-nav')).toBeInTheDocument();

    const mobileNav = document.getElementById('mobile-workspace-nav')!;
    const mobilePracticeLink = Array.from(mobileNav.querySelectorAll('a')).find((a) =>
      a.textContent?.includes('Practice'),
    );
    expect(mobilePracticeLink).toBeDefined();
    fireEvent.click(mobilePracticeLink!);

    expect(screen.getByRole('heading', { name: 'Practice' })).toBeInTheDocument();
    expect(document.getElementById('mobile-workspace-nav')).not.toBeInTheDocument();
  });

  it('supports switching all themes inside the workspace', () => {
    renderWorkspace();

    for (const [label, expected] of [
      ['Dark', 'dark'],
      ['Light', 'light'],
      ['Warm', 'warm'],
    ] as const) {
      const btn = screen.getByRole('button', { name: label });
      fireEvent.click(btn);
      expect(document.documentElement.getAttribute('data-theme')).toBe(expected);
      expect(btn).toHaveAttribute('aria-pressed', 'true');
    }
  });
});
