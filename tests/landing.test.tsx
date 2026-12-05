import { render, screen, within } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ThemeProvider } from '@/app/ThemeProvider';
import { appRoutes } from '@/app/router';

function renderLandingRoute() {
  const router = createMemoryRouter(appRoutes, {
    initialEntries: ['/'],
  });

  return render(
    <ThemeProvider>
      <RouterProvider router={router} />
    </ThemeProvider>,
  );
}

describe('Redesigned 3D Landing Page', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
  });

  it('renders the 3D neural brain, hero headlines, CTAs, and floating capability cards', () => {
    renderLandingRoute();

    expect(
      screen.getByRole('heading', { name: /Think Deeper\.\s*Learn Smarter\./i }),
    ).toBeInTheDocument();
    expect(
      screen.getAllByRole('img', {
        name: /Interactive 3D anatomical neural brain representing Mindora AI/i,
      }),
    ).toHaveLength(2);

    expect(screen.getByRole('link', { name: /Explore Mindora/i })).toHaveAttribute(
      'href',
      '/workspace',
    );
    expect(screen.getByRole('link', { name: /Meet Your AI Tutor/i })).toHaveAttribute(
      'href',
      '/workspace/binary-search',
    );

    const hero = screen.getByRole('region', { name: 'Mindora AI Hero' });
    expect(within(hero).getByText('AI Tutor')).toBeInTheDocument();
    expect(within(hero).getByText('Learning Progress')).toBeInTheDocument();
    expect(within(hero).getByText('Practice Session')).toBeInTheDocument();
    expect(within(hero).getByText('Personalized Learning')).toBeInTheDocument();
  });

  it('renders editorial sections, 7-stage ecosystem, real product showcase links, and final CTA', () => {
    renderLandingRoute();

    expect(
      screen.getByRole('heading', {
        name: 'Learning should be about understanding, not memorising.',
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Meet Your Binary Search AI Tutor.' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Teach, Don’t Tell')).toBeInTheDocument();

    for (const stage of ['DISCOVER', 'UNDERSTAND', 'PREPARE', 'LEARN', 'APPLY', 'TRACK', 'GROW']) {
      expect(screen.getByText(stage)).toBeInTheDocument();
    }

    expect(screen.getByRole('link', { name: /Binary Search AI Tutor/i })).toHaveAttribute(
      'href',
      '/workspace/binary-search',
    );
    expect(screen.getByRole('link', { name: /Custom Binary Search Playground/i })).toHaveAttribute(
      'href',
      '/workspace/binary-search/playground',
    );
    expect(screen.getByRole('link', { name: /Creator Learning Hub/i })).toHaveAttribute(
      'href',
      '/workspace/video-courses',
    );

    expect(
      screen.getByRole('heading', {
        name: 'Your next breakthrough starts with understanding.',
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Start Learning/i })).toHaveAttribute(
      'href',
      '/workspace',
    );
  });

  it('respects prefers-reduced-motion cleanly', () => {
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));

    renderLandingRoute();
    expect(
      screen.getByRole('heading', { name: /Think Deeper\.\s*Learn Smarter\./i }),
    ).toBeInTheDocument();
  });
});
