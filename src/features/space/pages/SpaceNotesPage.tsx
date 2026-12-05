import { FileText, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useLearningSpace } from '@/features/space/hooks/useLearningSpace';
import { SUBJECT_CATALOGUE } from '@/features/subjects/data/subjects';

export function SpaceNotesPage() {
  const { notes, collections, createNote, updateNote, deleteNote } = useLearningSpace();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [subject, setSubject] = useState('');
  const [collectionId, setCollectionId] = useState<string>('');
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('All');

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...notes]
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .filter((note) => {
        if (subjectFilter !== 'All' && note.subject !== subjectFilter) {
          return false;
        }
        if (!q) return true;
        return note.title.toLowerCase().includes(q) || note.content.toLowerCase().includes(q);
      });
  }, [notes, searchQuery, subjectFilter]);

  const resetForm = () => {
    setTitle('');
    setContent('');
    setSubject('');
    setCollectionId('');
    setEditingNoteId(null);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim()) {
      setFeedback('Please enter a note title.');
      return;
    }

    const payload = {
      title,
      content,
      subject,
      collectionId: collectionId || null,
    };

    if (editingNoteId) {
      updateNote(editingNoteId, payload);
      setFeedback('Note updated.');
    } else {
      createNote(payload);
      setFeedback('Note created.');
    }
    resetForm();
  };

  const handleStartEdit = (noteId: string) => {
    const target = notes.find((n) => n.id === noteId);
    if (!target) return;
    setEditingNoteId(target.id);
    setTitle(target.title);
    setContent(target.content);
    setSubject(target.subject);
    setCollectionId(target.collectionId ?? '');
    setFeedback(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-semibold tracking-tight text-text">My Notes</h2>
        <span className="text-xs text-text-muted">{notes.length} notes saved locally</span>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-text">
              {editingNoteId ? 'Edit note' : 'New note'}
            </h3>
            {editingNoteId ? (
              <Button variant="ghost" size="sm" onClick={resetForm}>
                Cancel edit
              </Button>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <label className="space-y-1 text-xs font-medium text-text-muted sm:col-span-1">
              <span>Title</span>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Note title"
                className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm text-text"
              />
            </label>

            <label className="space-y-1 text-xs font-medium text-text-muted">
              <span>Subject</span>
              <select
                aria-label="Note subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm text-text"
              >
                <option value="">General / Unassigned</option>
                {SUBJECT_CATALOGUE.map((s) => (
                  <option key={s.id} value={s.name}>
                    {s.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1 text-xs font-medium text-text-muted">
              <span>Collection</span>
              <select
                aria-label="Note collection"
                value={collectionId}
                onChange={(e) => setCollectionId(e.target.value)}
                className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm text-text"
              >
                <option value="">No collection</option>
                {collections.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="block space-y-1 text-xs font-medium text-text-muted">
            <span>Content</span>
            <textarea
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write your study notes here..."
              className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm text-text"
            />
          </label>

          <div className="flex flex-wrap items-center justify-between gap-3">
            {feedback ? (
              <p role="status" className="text-xs text-accent">
                {feedback}
              </p>
            ) : (
              <span />
            )}
            <Button type="submit" variant="primary" size="sm">
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{editingNoteId ? 'Save changes' : 'Create note'}</span>
            </Button>
          </div>
        </form>
      </Card>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="relative">
          <label htmlFor="notes-search-input" className="sr-only">
            Search notes
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-text-muted"
            aria-hidden="true"
          />
          <input
            id="notes-search-input"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search notes..."
            className="w-full rounded-xl border border-border bg-surface-elevated py-2 pr-3 pl-10 text-sm text-text"
          />
        </div>

        <select
          aria-label="Filter notes by subject"
          value={subjectFilter}
          onChange={(e) => setSubjectFilter(e.target.value)}
          className="rounded-xl border border-border bg-surface-elevated px-3 py-2 text-sm text-text"
        >
          <option value="All">All subjects</option>
          {SUBJECT_CATALOGUE.map((s) => (
            <option key={s.id} value={s.name}>
              {s.name}
            </option>
          ))}
        </select>
      </div>

      {filteredNotes.length > 0 ? (
        <ul className="space-y-3">
          {filteredNotes.map((note) => {
            const collection = collections.find((c) => c.id === note.collectionId);
            return (
              <li key={note.id}>
                <Card className="space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-1">
                      <h3 className="text-base font-semibold text-text">{note.title}</h3>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {note.subject ? <Badge tone="neutral">{note.subject}</Badge> : null}
                        {collection ? <Badge tone="accent">{collection.name}</Badge> : null}
                        <span className="text-[11px] text-text-muted">
                          Updated {new Date(note.updatedAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label={`Edit ${note.title}`}
                        onClick={() => handleStartEdit(note.id)}
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Edit</span>
                      </Button>

                      {confirmDeleteId === note.id ? (
                        <div className="flex items-center gap-1">
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => {
                              deleteNote(note.id);
                              setConfirmDeleteId(null);
                              setFeedback('Note deleted.');
                            }}
                          >
                            Confirm delete
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setConfirmDeleteId(null)}
                          >
                            Cancel
                          </Button>
                        </div>
                      ) : (
                        <Button
                          variant="ghost"
                          size="sm"
                          aria-label={`Delete ${note.title}`}
                          onClick={() => setConfirmDeleteId(note.id)}
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Delete</span>
                        </Button>
                      )}
                    </div>
                  </div>

                  {note.content ? (
                    <p className="whitespace-pre-wrap text-sm leading-relaxed text-text-muted">
                      {note.content}
                    </p>
                  ) : null}
                </Card>
              </li>
            );
          })}
        </ul>
      ) : (
        <Card className="flex items-start gap-3 py-6">
          <FileText className="mt-0.5 h-4 w-4 text-accent" aria-hidden="true" />
          <p className="text-sm text-text-muted">
            {notes.length === 0
              ? 'No notes yet. Use the form above to create your first study note.'
              : 'No notes matched your current search or subject filter.'}
          </p>
        </Card>
      )}
    </div>
  );
}
