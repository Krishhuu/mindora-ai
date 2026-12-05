import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ThemeProvider } from '@/app/ThemeProvider';
import { appRoutes } from '@/app/router';
import { loadStudyNotes } from '@/features/space/lib/spaceStorage';
import { saveAssistantMessageAsExplanation } from '@/features/tutor/lib/tutorLearningSpaceBridge';
import {
  TUTOR_CONVERSATIONS_STORAGE_KEY,
  loadTutorConversations,
} from '@/features/tutor/lib/tutorStorage';

function renderTutorRoute(initialEntry = '/workspace/tutor') {
  const router = createMemoryRouter(appRoutes, {
    initialEntries: [initialEntry],
  });

  return render(
    <ThemeProvider>
      <RouterProvider router={router} />
    </ThemeProvider>,
  );
}

describe('AI Tutor storage and Learning Space bridge', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('handles malformed JSON and invalid conversation records safely', () => {
    window.localStorage.setItem(TUTOR_CONVERSATIONS_STORAGE_KEY, '{invalid json');
    expect(loadTutorConversations()).toEqual([]);

    window.localStorage.setItem(
      TUTOR_CONVERSATIONS_STORAGE_KEY,
      JSON.stringify([
        {
          id: 'conv-1',
          title: 'Valid session',
          mode: 'unknown-mode',
          context: { subjectId: 'nonexistent-subject', learningLevel: 'InvalidLevel' },
          messages: [
            {
              id: 'm1',
              role: 'user',
              content: 'Hello',
              mode: 'explain',
              timestamp: '2026-12-05T00:00:00Z',
            },
            { id: '', role: 'user', content: 'Invalid' },
          ],
          createdAt: '2026-12-05T00:00:00Z',
          updatedAt: '2026-12-05T00:00:00Z',
        },
        { id: '', title: 'Missing id' },
      ]),
    );

    const loaded = loadTutorConversations();
    expect(loaded).toHaveLength(1);
    expect(loaded[0]?.mode).toBe('explain');
    expect(loaded[0]?.context).toEqual({
      learningLevel: 'Independent',
      subjectId: undefined,
      topicId: undefined,
    });
    expect(loaded[0]?.messages).toHaveLength(1);
  });

  it('prevents saving non-assistant messages as tutor explanations', () => {
    expect(() =>
      saveAssistantMessageAsExplanation(
        {
          id: 'm1',
          role: 'user',
          content: 'User question',
          mode: 'explain',
          timestamp: '2026-12-05T00:00:00Z',
        },
        { learningLevel: 'Independent' },
      ),
    ).toThrow(/Only real assistant explanations/i);
  });
});

describe('AI Tutor workspace UI', () => {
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

  it('renders tutor workspace, Live Gemini AI badge, teaching modes, and starter prompts', () => {
    renderTutorRoute();

    expect(screen.getByRole('heading', { name: 'AI Tutor' })).toBeInTheDocument();
    expect(screen.getByText('Live Gemini AI')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Image \(Coming soon\)/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /Voice \(Coming soon\)/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /Audio \(Coming soon\)/i })).toBeDisabled();

    // Switch teaching mode
    fireEvent.click(screen.getByRole('button', { name: 'Quiz me' }));
    expect(
      screen.getByText('Check your understanding with targeted questions and hints.'),
    ).toBeInTheDocument();

    // Starter prompt populates composer without generating fake AI reply
    fireEvent.click(screen.getByRole('button', { name: /Explain a difficult concept/i }));
    const composer = screen.getByLabelText('Ask the AI Tutor a question') as HTMLTextAreaElement;
    expect(composer.value).toContain('plain language');
  });

  it('supports subject, topic, and learning-level context selection and clearing', () => {
    renderTutorRoute();

    fireEvent.change(screen.getByLabelText('Tutor subject'), { target: { value: 'physics' } });
    expect(screen.getByText('Selected focus: Physics')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Tutor topic'), {
      target: { value: 'motion-mechanics' },
    });
    expect(screen.getByText('Selected focus: Physics — Motion & Mechanics')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Learning level'), { target: { value: 'School' } });
    expect((screen.getByLabelText('Learning level') as HTMLSelectElement).value).toBe('School');

    fireEvent.click(screen.getByRole('button', { name: /Clear focus/i }));
    expect(screen.getByText('Learning context: Open exploration')).toBeInTheDocument();
  });

  it('validates empty messages, handles Enter vs Shift+Enter, renders Markdown/code Gemini replies, and saves to Notes', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          ok: true,
          data: {
            reply:
              '### Recursion\nA function calling itself.\n```ts\nfunction f(n: number) {}\n```',
            model: 'gemini-3.5-flash-lite',
            provider: 'gemini',
            mode: 'explain',
          },
        }),
      } as Response),
    );

    renderTutorRoute();

    const composer = screen.getByLabelText('Ask the AI Tutor a question');
    fireEvent.click(screen.getByRole('button', { name: 'Send' }));
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Please enter a question or message before sending.',
    );

    // Shift+Enter does not send
    fireEvent.change(composer, { target: { value: 'Line 1' } });
    fireEvent.keyDown(composer, { key: 'Enter', shiftKey: true });
    expect(screen.queryByLabelText('Conversation messages')).not.toBeInTheDocument();

    // Enter sends message to Gemini and renders Markdown + code block
    fireEvent.change(composer, { target: { value: 'What is recursion?' } });
    fireEvent.keyDown(composer, { key: 'Enter', shiftKey: false });

    const messagesRegion = screen.getByLabelText('Conversation messages');
    expect(within(messagesRegion).getByText('What is recursion?')).toBeInTheDocument();

    await waitFor(() => {
      expect(within(messagesRegion).getByText('A function calling itself.')).toBeInTheDocument();
      expect(within(messagesRegion).getByText('function f(n: number) {}')).toBeInTheDocument();
    });

    // Save message as note in My Learning Space
    fireEvent.click(screen.getAllByRole('button', { name: /Save as note/i })[0]!);
    const notes = loadStudyNotes();
    expect(notes).toHaveLength(1);
    expect(notes[0]?.content).toBe('What is recursion?');
  });

  it('shows loading state and error with Retry without generating fake responses', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: false,
        json: async () => ({
          ok: false,
          error: { code: 'AI_PROVIDER_ERROR', message: 'Temporary Gemini error.' },
        }),
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          ok: true,
          data: {
            reply: 'Recovered answer from Gemini.',
            model: 'gemini-3.5-flash-lite',
            provider: 'gemini',
            mode: 'explain',
          },
        }),
      } as Response);
    vi.stubGlobal('fetch', fetchMock);

    renderTutorRoute();

    fireEvent.change(screen.getByLabelText('Ask the AI Tutor a question'), {
      target: { value: 'Explain closures' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Send' }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Temporary Gemini error.');
    });
    expect(screen.queryByText('Gemini Tutor')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    await waitFor(() => {
      expect(screen.getByText('Recovered answer from Gemini.')).toBeInTheDocument();
    });
  });

  it('creates, renames, switches, and deletes conversations with confirmation', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          ok: true,
          data: {
            reply: 'Gemini answer.',
            model: 'gemini-3.5-flash-lite',
            provider: 'gemini',
            mode: 'explain',
          },
        }),
      } as Response),
    );

    renderTutorRoute();

    // Create first conversation via message
    const composer = screen.getByLabelText('Ask the AI Tutor a question');
    fireEvent.change(composer, { target: { value: 'First question' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send' }));
    await waitFor(() => {
      expect(screen.getByText('Gemini answer.')).toBeInTheDocument();
    });

    // Create second conversation via New button
    fireEvent.click(screen.getByRole('button', { name: 'New' }));
    expect(
      screen.getByRole('heading', { name: 'Start a guided study session' }),
    ).toBeInTheDocument();

    // Switch back to first conversation
    fireEvent.click(screen.getByRole('button', { name: 'First question' }));
    expect(
      within(screen.getByLabelText('Conversation messages')).getByText('First question'),
    ).toBeInTheDocument();

    // Rename
    fireEvent.click(screen.getByRole('button', { name: 'Rename First question' }));
    fireEvent.change(screen.getByLabelText('Rename conversation'), {
      target: { value: 'Renamed session' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(screen.getByRole('button', { name: 'Renamed session' })).toBeInTheDocument();

    // Delete with confirmation
    fireEvent.click(screen.getByRole('button', { name: 'Delete Renamed session' }));
    fireEvent.click(screen.getByRole('button', { name: 'Confirm' }));
    expect(screen.queryByRole('button', { name: 'Renamed session' })).not.toBeInTheDocument();
  });
});
