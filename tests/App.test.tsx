import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '@/app/App';

describe('App entry', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.history.pushState({}, '', '/');
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
  });

  it('renders the public landing page on /', () => {
    render(<App />);
    expect(
      screen.getByRole('heading', { name: /Think Deeper\.\s*Learn Smarter\./i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Explore Mindora/i })).toHaveAttribute(
      'href',
      '/workspace',
    );
    expect(screen.getByRole('link', { name: /Meet Your AI Tutor/i })).toHaveAttribute(
      'href',
      '/workspace/binary-search',
    );
  });

  it('switches themes from the public layout', () => {
    render(<App />);

    const warmButton = screen.getByRole('button', { name: 'Warm' });
    fireEvent.click(warmButton);
    expect(document.documentElement.getAttribute('data-theme')).toBe('warm');
    expect(warmButton).toHaveAttribute('aria-pressed', 'true');

    const darkButton = screen.getByRole('button', { name: 'Dark' });
    fireEvent.click(darkButton);
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(darkButton).toHaveAttribute('aria-pressed', 'true');
  });
});
