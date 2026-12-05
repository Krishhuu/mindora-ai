import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ThemeProvider } from '@/app/ThemeProvider';
import { appRoutes } from '@/app/router';

function renderBinarySearchRoute() {
  const router = createMemoryRouter(appRoutes, {
    initialEntries: ['/workspace/binary-search'],
  });

  return render(
    <ThemeProvider>
      <RouterProvider router={router} />
    </ThemeProvider>,
  );
}

describe('Binary Search Live Gemini AI Tutor UI', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows loading state, prevents duplicate submissions, and renders Gemini reply with history', async () => {
    let resolveFetch!: (value: Response) => void;
    const fetchMock = vi.fn().mockImplementation(
      () =>
        new Promise<Response>((resolve) => {
          resolveFetch = resolve;
        }),
    );
    vi.stubGlobal('fetch', fetchMock);

    renderBinarySearchRoute();

    // Switch from Demo Mode to Live Gemini AI
    fireEvent.click(screen.getByRole('button', { name: 'Live Gemini AI' }));
    expect(screen.getByText('Binary Search AI Tutor')).toBeInTheDocument();

    const input = screen.getByLabelText('Ask the Binary Search AI Tutor');
    fireEvent.change(input, { target: { value: 'Why is mid = 4?' } });
    fireEvent.click(screen.getByRole('button', { name: /Ask AI Tutor/i }));

    // Loading state and duplicate submission guard
    expect(screen.getByText('Thinking with Gemini...')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Sending.../i })).toBeDisabled();
    expect(fetchMock).toHaveBeenCalledTimes(1);

    resolveFetch({
      ok: true,
      json: async () => ({
        ok: true,
        data: {
          reply: 'Because Math.floor((0 + 8) / 2) = 4.',
          model: 'gemini-2.5-flash',
          provider: 'gemini',
        },
      }),
    } as Response);

    await waitFor(() => {
      expect(screen.getByText('Because Math.floor((0 + 8) / 2) = 4.')).toBeInTheDocument();
    });
    expect(screen.queryByText('Thinking with Gemini...')).not.toBeInTheDocument();
  });

  it('displays server error state and allows switching back to deterministic Demo Mode', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        json: async () => ({
          ok: false,
          error: {
            code: 'AI_NOT_CONFIGURED',
            message: 'Gemini AI tutor is not configured on the server.',
          },
        }),
      } as Response),
    );

    renderBinarySearchRoute();

    fireEvent.click(screen.getByRole('button', { name: 'Live Gemini AI' }));
    fireEvent.change(screen.getByLabelText('Ask the Binary Search AI Tutor'), {
      target: { value: 'Give me a hint' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Ask AI Tutor/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(
        'Gemini AI tutor is not configured on the server.',
      );
    });

    fireEvent.click(screen.getByRole('button', { name: 'Demo Mode' }));
    expect(screen.getByText('Guided Binary Search Tutor')).toBeInTheDocument();
  });
});
