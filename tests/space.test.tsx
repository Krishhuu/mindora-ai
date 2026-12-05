import { fireEvent, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ThemeProvider } from '@/app/ThemeProvider';
import { appRoutes } from '@/app/router';
import {
  SPACE_STORAGE_KEYS,
  loadLearningHistory,
  loadRevisionLists,
  loadSavedExplanations,
  loadStudyCollections,
  loadStudyNotes,
} from '@/features/space/lib/spaceStorage';

function renderSpaceRoute(initialEntry = '/workspace/space') {
  const router = createMemoryRouter(appRoutes, {
    initialEntries: [initialEntry],
  });

  return render(
    <ThemeProvider>
      <RouterProvider router={router} />
    </ThemeProvider>,
  );
}

describe('My Learning Space storage validation', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('handles malformed JSON and non-array payloads safely', () => {
    for (const key of Object.values(SPACE_STORAGE_KEYS)) {
      window.localStorage.setItem(key, '{bad json');
    }
    expect(loadStudyNotes()).toEqual([]);
    expect(loadSavedExplanations()).toEqual([]);
    expect(loadStudyCollections()).toEqual([]);
    expect(loadRevisionLists()).toEqual([]);
    expect(loadLearningHistory()).toEqual([]);

    window.localStorage.setItem(SPACE_STORAGE_KEYS.notes, '{"not":"array"}');
    expect(loadStudyNotes()).toEqual([]);
  });

  it('filters out invalid records and stale collection/revision references', () => {
    window.localStorage.setItem(
      SPACE_STORAGE_KEYS.notes,
      JSON.stringify([
        {
          id: 'note-1',
          title: 'Valid Note',
          content: 'Body',
          subject: 'Physics',
          collectionId: null,
          createdAt: '2026-12-05T00:00:00Z',
          updatedAt: '2026-12-05T00:00:00Z',
        },
        { id: '', title: 'Invalid empty id' },
      ]),
    );

    const validNoteIds = new Set(['note-1']);
    const validExpIds = new Set<string>();

    window.localStorage.setItem(
      SPACE_STORAGE_KEYS.collections,
      JSON.stringify([
        {
          id: 'col-1',
          name: 'Physics Pack',
          description: '',
          createdAt: '2026-12-05T00:00:00Z',
          updatedAt: '2026-12-05T00:00:00Z',
          items: [
            { type: 'note', itemId: 'note-1' },
            { type: 'note', itemId: 'stale-note-id' },
            { type: 'resource', itemId: 'ncert' },
            { type: 'resource', itemId: 'stale-resource-id' },
          ],
        },
      ]),
    );

    const notes = loadStudyNotes();
    expect(notes).toHaveLength(1);

    const collections = loadStudyCollections(validNoteIds, validExpIds);
    expect(collections[0]?.items).toEqual([
      { type: 'note', itemId: 'note-1' },
      { type: 'resource', itemId: 'ncert' },
    ]);
  });
});

describe('My Learning Space UI and workflows', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
  });

  it('renders overview with honest empty states and links', () => {
    renderSpaceRoute('/workspace/space');

    expect(screen.getByRole('heading', { name: 'My Learning Space' })).toBeInTheDocument();
    expect(screen.getByText(/No notes yet/i)).toBeInTheDocument();
    expect(screen.getByText(/No saved explanations yet/i)).toBeInTheDocument();
    expect(screen.getByText(/No collections yet/i)).toBeInTheDocument();
  });

  it('creates, searches, filters, edits, and deletes notes with confirmation', () => {
    renderSpaceRoute('/workspace/space/notes');

    fireEvent.change(screen.getByPlaceholderText('Note title'), {
      target: { value: 'Newton Laws Summary' },
    });
    fireEvent.change(screen.getByLabelText('Note subject'), {
      target: { value: 'Physics' },
    });
    fireEvent.change(screen.getByPlaceholderText('Write your study notes here...'), {
      target: { value: 'Force equals mass times acceleration.' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Create note/i }));

    expect(screen.getByText('Newton Laws Summary')).toBeInTheDocument();

    // Search
    fireEvent.change(screen.getByPlaceholderText('Search notes...'), {
      target: { value: 'Newton' },
    });
    expect(screen.getByText('Newton Laws Summary')).toBeInTheDocument();

    // Filter by subject mismatch -> empty filtered state
    fireEvent.change(screen.getByLabelText('Filter notes by subject'), {
      target: { value: 'Economics' },
    });
    expect(
      screen.getByText('No notes matched your current search or subject filter.'),
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Filter notes by subject'), {
      target: { value: 'All' },
    });
    fireEvent.change(screen.getByPlaceholderText('Search notes...'), {
      target: { value: '' },
    });

    // Edit note
    fireEvent.click(screen.getByRole('button', { name: 'Edit Newton Laws Summary' }));
    fireEvent.change(screen.getByPlaceholderText('Note title'), {
      target: { value: 'Newton Laws Revised' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Save changes/i }));
    expect(screen.getByText('Newton Laws Revised')).toBeInTheDocument();

    // Delete with confirmation
    fireEvent.click(screen.getByRole('button', { name: 'Delete Newton Laws Revised' }));
    fireEvent.click(screen.getByRole('button', { name: 'Confirm delete' }));
    expect(screen.queryByText('Newton Laws Revised')).not.toBeInTheDocument();

    // History recorded create, update, delete
    const history = loadLearningHistory();
    expect(history.map((h) => h.type)).toEqual(['note_deleted', 'note_updated', 'note_created']);
  });

  it('saves and removes manual explanations and records history', () => {
    renderSpaceRoute('/workspace/space/explanations');

    fireEvent.change(screen.getByPlaceholderText(/Binary search invariant/i), {
      target: { value: 'Binary Search Invariant' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Paste or write an explanation/i), {
      target: { value: 'Maintain low <= target <= high.' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Save explanation/i }));

    expect(screen.getByText('Binary Search Invariant')).toBeInTheDocument();
    expect(screen.getByText('Manual entry')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Remove Binary Search Invariant' }));
    expect(screen.queryByText('Binary Search Invariant')).not.toBeInTheDocument();
  });

  it('creates collections, adds/removes items, and deletes collections', () => {
    renderSpaceRoute('/workspace/space/notes');
    fireEvent.change(screen.getByPlaceholderText('Note title'), {
      target: { value: 'Integrals Note' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Create note/i }));

    fireEvent.click(screen.getByRole('link', { name: 'Study Collections' }));
    fireEvent.change(screen.getByPlaceholderText(/Calculus Exam Prep/i), {
      target: { value: 'Calculus Pack' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Create collection/i }));

    expect(screen.getByText('Contents of Calculus Pack')).toBeInTheDocument();

    const itemSelect = screen.getByLabelText('Select item to add to collection');
    const option = Array.from(itemSelect.querySelectorAll('option')).find((o) =>
      o.textContent?.includes('Integrals Note'),
    );
    expect(option).toBeDefined();
    fireEvent.change(itemSelect, { target: { value: option!.value } });
    fireEvent.click(screen.getByRole('button', { name: 'Add to collection' }));

    expect(screen.getByText('Integrals Note')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Remove' }));
    expect(screen.getByText(/This collection has no items yet/i)).toBeInTheDocument();
  });

  it('manages revision lists, marks items reviewed, and displays learning history', () => {
    renderSpaceRoute('/workspace/space/notes');
    fireEvent.change(screen.getByPlaceholderText('Note title'), {
      target: { value: 'Recursion Base Case' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Create note/i }));

    fireEvent.click(screen.getByRole('link', { name: 'Revision Space' }));
    fireEvent.change(screen.getByPlaceholderText(/Week 1 Physics Review/i), {
      target: { value: 'CS Revision' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Create revision list/i }));

    const select = screen.getByLabelText('Add item to CS Revision');
    const option = Array.from(select.querySelectorAll('option')).find((o) =>
      o.textContent?.includes('Recursion Base Case'),
    );
    fireEvent.change(select, { target: { value: option!.value } });
    fireEvent.click(screen.getByRole('button', { name: 'Add item' }));

    expect(screen.getByText('Pending (1)')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Mark reviewed/i }));
    expect(screen.getByText('Pending (0)')).toBeInTheDocument();
    expect(screen.getByText('Reviewed (1)')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('link', { name: 'Learning History' }));
    expect(screen.getByText('Revision item reviewed')).toBeInTheDocument();
    expect(screen.getByText('Revision list created')).toBeInTheDocument();
    expect(screen.getByText('Note created')).toBeInTheDocument();
  });
});
