import { FolderKanban, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useLearningSpace } from '@/features/space/hooks/useLearningSpace';
import type { CollectionItemType } from '@/features/space/types/space';

export function StudyCollectionsPage() {
  const {
    notes,
    explanations,
    collections,
    createCollection,
    updateCollection,
    deleteCollection,
    addItemToCollection,
    removeItemFromCollection,
  } = useLearningSpace();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [activeCollectionId, setActiveCollectionId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [selectedItemKey, setSelectedItemKey] = useState<string>('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const resetForm = () => {
    setName('');
    setDescription('');
    setEditingId(null);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim()) {
      setFeedback('Please enter a collection name.');
      return;
    }

    if (editingId) {
      updateCollection(editingId, { name, description });
      setFeedback('Collection updated.');
    } else {
      const created = createCollection({ name, description });
      setActiveCollectionId(created.id);
      setFeedback('Collection created.');
    }
    resetForm();
  };

  const handleStartEdit = (collectionId: string) => {
    const target = collections.find((c) => c.id === collectionId);
    if (!target) return;
    setEditingId(target.id);
    setName(target.name);
    setDescription(target.description);
    setFeedback(null);
  };

  const activeCollection = collections.find((c) => c.id === activeCollectionId) ?? null;

  const availableItems = [
    ...notes.map((n) => ({
      key: `note:${n.id}`,
      type: 'note' as const,
      id: n.id,
      label: `Note: ${n.title}`,
    })),
    ...explanations.map((e) => ({
      key: `explanation:${e.id}`,
      type: 'explanation' as const,
      id: e.id,
      label: `Explanation: ${e.title}`,
    })),
  ];

  const handleAddItem = () => {
    if (!activeCollection || !selectedItemKey) return;
    const [type, itemId] = selectedItemKey.split(':') as [CollectionItemType, string];
    if (!type || !itemId) return;
    addItemToCollection(activeCollection.id, type, itemId);
    setSelectedItemKey('');
    setFeedback('Item added to collection.');
  };

  const resolveItemLabel = (type: CollectionItemType, itemId: string): string => {
    if (type === 'note') {
      return notes.find((n) => n.id === itemId)?.title ?? 'Unavailable note';
    }
    if (type === 'explanation') {
      return explanations.find((e) => e.id === itemId)?.title ?? 'Unavailable explanation';
    }
    return itemId;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-semibold tracking-tight text-text">Study Collections</h2>
        <span className="text-xs text-text-muted">{collections.length} collections</span>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-text">
              {editingId ? 'Edit collection' : 'Create collection'}
            </h3>
            {editingId ? (
              <Button variant="ghost" size="sm" onClick={resetForm}>
                Cancel edit
              </Button>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="space-y-1 text-xs font-medium text-text-muted">
              <span>Collection name</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Calculus Exam Prep"
                className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm text-text"
              />
            </label>

            <label className="space-y-1 text-xs font-medium text-text-muted">
              <span>Description</span>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Optional short description"
                className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm text-text"
              />
            </label>
          </div>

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
              <span>{editingId ? 'Save collection' : 'Create collection'}</span>
            </Button>
          </div>
        </form>
      </Card>

      {collections.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {collections.map((col) => {
            const isOpen = col.id === activeCollectionId;
            return (
              <Card key={col.id} className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1">
                    <button
                      type="button"
                      onClick={() => setActiveCollectionId(isOpen ? null : col.id)}
                      className="text-left text-base font-semibold text-text hover:text-accent"
                    >
                      {col.name}
                    </button>
                    {col.description ? (
                      <p className="text-xs text-text-muted">{col.description}</p>
                    ) : null}
                    <Badge tone="neutral">{col.items.length} items</Badge>
                  </div>

                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={`Open ${col.name}`}
                      onClick={() => setActiveCollectionId(isOpen ? null : col.id)}
                    >
                      <span>{isOpen ? 'Close' : 'Open'}</span>
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={`Edit ${col.name}`}
                      onClick={() => handleStartEdit(col.id)}
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>

                    {confirmDeleteId === col.id ? (
                      <div className="flex items-center gap-1">
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => {
                            deleteCollection(col.id);
                            if (activeCollectionId === col.id) setActiveCollectionId(null);
                            setConfirmDeleteId(null);
                            setFeedback('Collection deleted.');
                          }}
                        >
                          Confirm delete
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => setConfirmDeleteId(null)}>
                          Cancel
                        </Button>
                      </div>
                    ) : (
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label={`Delete ${col.name}`}
                        onClick={() => setConfirmDeleteId(col.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card className="flex items-start gap-3 py-6">
          <FolderKanban className="mt-0.5 h-4 w-4 text-accent" aria-hidden="true" />
          <p className="text-sm text-text-muted">
            No study collections yet. Create a collection above to group notes and saved
            explanations.
          </p>
        </Card>
      )}

      {activeCollection ? (
        <Card className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-semibold text-text">
              Contents of {activeCollection.name}
            </h3>
            <span className="text-xs text-text-muted">{activeCollection.items.length} items</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Select item to add to collection"
              value={selectedItemKey}
              onChange={(e) => setSelectedItemKey(e.target.value)}
              className="min-w-56 flex-1 rounded-xl border border-border bg-surface px-3 py-2 text-sm text-text"
            >
              <option value="">Select a note or explanation...</option>
              {availableItems.map((item) => (
                <option key={item.key} value={item.key}>
                  {item.label}
                </option>
              ))}
            </select>
            <Button
              variant="secondary"
              size="sm"
              disabled={!selectedItemKey}
              onClick={handleAddItem}
            >
              Add to collection
            </Button>
          </div>

          {activeCollection.items.length > 0 ? (
            <ul className="space-y-2">
              {activeCollection.items.map((item) => (
                <li
                  key={`${item.type}:${item.itemId}`}
                  className="flex items-center justify-between gap-2 rounded-xl border border-border bg-surface px-3 py-2"
                >
                  <div className="flex items-center gap-2">
                    <Badge tone="neutral">{item.type}</Badge>
                    <span className="text-sm text-text">
                      {resolveItemLabel(item.type, item.itemId)}
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      removeItemFromCollection(activeCollection.id, item.type, item.itemId)
                    }
                  >
                    Remove
                  </Button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-text-muted">
              This collection has no items yet. Add a note or saved explanation above.
            </p>
          )}
        </Card>
      ) : null}
    </div>
  );
}
