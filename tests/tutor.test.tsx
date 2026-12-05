import { fireEvent, render, screen, within } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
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

  it('renders tutor workspace, teaching modes, starter prompts, and coming-soon multimodal controls', () => {
    renderTutorRoute();

    expect(screen.getByRole('heading', { name: 'AI Tutor' })).toBeInTheDocument();
    expect(screen.getByText('AI gateway not yet connected')).toBeInTheDocument();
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

  it('validates empty messages, handles Enter vs Shift+Enter, shows unavailable AI state, and saves to Notes', () => {
    renderTutorRoute();

    const composer = screen.getByLabelText('Ask the AI Tutor a question');
    fireEvent.click(screen.getByRole('button', { name: 'Send' }));
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Please enter a question or message before sending.',
    );

    // Shift+Enter does not send
    fireEvent.change(composer, { target: { value: 'Line 1' } });
    fireEvent.keyDown(composer, { key: 'Enter', shiftKey: true });
    expect(screen.queryByText('Live AI responses are unavailable')).not.toBeInTheDocument();

    // Enter sends message and shows honest unavailable AI notice
    fireEvent.change(composer, { target: { value: 'What is recursion?' } });
    fireEvent.keyDown(composer, { key: 'Enter', shiftKey: false });

    const messagesRegion = screen.getByLabelText('Conversation messages');
    expect(within(messagesRegion).getByText('What is recursion?')).toBeInTheDocument();
    expect(screen.getByText('Live AI responses are unavailable')).toBeInTheDocument();

    // Save message as note in My Learning Space
    fireEvent.click(screen.getByRole('button', { name: /Save as note/i }));
    const notes = loadStudyNotes();
    expect(notes).toHaveLength(1);
    expect(notes[0]?.content).toBe('What is recursion?');
  });

  it('creates, renames, switches, and deletes conversations with confirmation', () => {
    renderTutorRoute();

    // Create first conversation via message
    const composer = screen.getByLabelText('Ask the AI Tutor a question');
    fireEvent.change(composer, { target: { value: 'First question' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send' }));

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
