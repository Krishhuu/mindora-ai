import { CheckCircle2, ListChecks, Plus, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useLearningSpace } from '@/features/space/hooks/useLearningSpace';

export function RevisionSpacePage() {
  const {
    notes,
    explanations,
    revisionLists,
    createRevisionList,
    addRevisionItem,
    removeRevisionItem,
    markRevisionItemReviewed,
  } = useLearningSpace();

  const [listName, setListName] = useState('');
  const [selectedItemByList, setSelectedItemByList] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<string | null>(null);

  const availableItems = [
    ...notes.map((n) => ({
      key: `note:${n.id}`,
      type: 'note' as const,
      id: n.id,
      title: n.title,
      label: `Note: ${n.title}`,
    })),
    ...explanations.map((e) => ({
      key: `explanation:${e.id}`,
      type: 'explanation' as const,
      id: e.id,
      title: e.title,
      label: `Explanation: ${e.title}`,
    })),
  ];

  const handleCreateList = (event: FormEvent) => {
    event.preventDefault();
    if (!listName.trim()) {
      setFeedback('Please enter a revision list name.');
      return;
    }
    createRevisionList(listName);
    setListName('');
    setFeedback('Revision list created.');
  };

  const resolveTitle = (itemType: 'note' | 'explanation', itemId: string): string => {
    if (itemType === 'note') {
      return notes.find((n) => n.id === itemId)?.title ?? 'Note';
    }
    return explanations.find((e) => e.id === itemId)?.title ?? 'Explanation';
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-lg font-semibold tracking-tight text-text">Revision Space</h2>
        <p className="text-xs text-text-muted">
          Organise notes and saved explanations into simple revision lists and track what you have
          reviewed on this device.
        </p>
      </div>

      <Card>
        <form onSubmit={handleCreateList} className="flex flex-wrap items-end gap-3">
          <label className="min-w-56 flex-1 space-y-1 text-xs font-medium text-text-muted">
            <span>New revision list name</span>
            <input
              type="text"
              value={listName}
              onChange={(e) => setListName(e.target.value)}
              placeholder="e.g. Week 1 Physics Review"
              className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm text-text"
            />
          </label>
          <Button type="submit" variant="primary" size="sm">
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Create revision list</span>
          </Button>
        </form>
        {feedback ? (
          <p role="status" className="mt-2 text-xs text-accent">
            {feedback}
          </p>
        ) : null}
      </Card>

      {revisionLists.length > 0 ? (
        <div className="space-y-4">
          {revisionLists.map((list) => {
            const pendingItems = list.items.filter((i) => i.status === 'pending');
            const reviewedItems = list.items.filter((i) => i.status === 'reviewed');
            const selectedKey = selectedItemByList[list.id] ?? '';

            return (
              <Card key={list.id} className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-semibold text-text">{list.name}</h3>
                  <div className="flex items-center gap-2">
                    <Badge tone="accent">{pendingItems.length} pending</Badge>
                    <Badge tone="neutral">{reviewedItems.length} reviewed</Badge>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label={`Add item to ${list.name}`}
                    value={selectedKey}
                    onChange={(e) =>
                      setSelectedItemByList((prev) => ({ ...prev, [list.id]: e.target.value }))
                    }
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
                    disabled={!selectedKey}
                    onClick={() => {
                      const [itemType, itemId] = selectedKey.split(':') as [
                        'note' | 'explanation',
                        string,
                      ];
                      if (!itemType || !itemId) return;
                      addRevisionItem(list.id, itemType, itemId);
                      setSelectedItemByList((prev) => ({ ...prev, [list.id]: '' }));
                    }}
                  >
                    Add item
                  </Button>
                </div>

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                  <div className="space-y-2">
                    <h4 className="text-xs font-semibold tracking-wide text-text-muted uppercase">
                      Pending ({pendingItems.length})
                    </h4>
                    {pendingItems.length > 0 ? (
                      <ul className="space-y-2">
                        {pendingItems.map((item) => {
                          const title = resolveTitle(item.itemType, item.itemId);
                          const originRoute =
                            item.itemType === 'note'
                              ? '/workspace/space/notes'
                              : '/workspace/space/explanations';
                          return (
                            <li
                              key={item.id}
                              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-surface p-2.5"
                            >
                              <div className="min-w-0">
                                <Link
                                  to={originRoute}
                                  className="text-sm font-medium text-text hover:text-accent"
                                >
                                  {title}
                                </Link>
                                <div className="text-[11px] text-text-muted">{item.itemType}</div>
                              </div>
                              <div className="flex items-center gap-1">
                                <Button
                                  variant="secondary"
                                  size="sm"
                                  onClick={() => markRevisionItemReviewed(list.id, item.id, title)}
                                >
                                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Mark reviewed</span>
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  aria-label={`Remove ${title} from revision`}
                                  onClick={() => removeRevisionItem(list.id, item.id)}
                                >
                                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                </Button>
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    ) : (
                      <p className="text-xs text-text-muted">No pending items in this list.</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <h4 className="text-xs font-semibold tracking-wide text-text-muted uppercase">
                      Reviewed ({reviewedItems.length})
                    </h4>
                    {reviewedItems.length > 0 ? (
                      <ul className="space-y-2">
                        {reviewedItems.map((item) => {
                          const title = resolveTitle(item.itemType, item.itemId);
                          const originRoute =
                            item.itemType === 'note'
                              ? '/workspace/space/notes'
                              : '/workspace/space/explanations';
                          return (
                            <li
                              key={item.id}
                              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-surface p-2.5"
                            >
                              <div className="min-w-0">
                                <Link
                                  to={originRoute}
                                  className="text-sm font-medium text-text hover:text-accent"
                                >
                                  {title}
                                </Link>
                                <div className="text-[11px] text-text-muted">
                                  Reviewed{' '}
                                  {item.reviewedAt
                                    ? new Date(item.reviewedAt).toLocaleDateString()
                                    : ''}
                                </div>
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                aria-label={`Remove ${title} from revision`}
                                onClick={() => removeRevisionItem(list.id, item.id)}
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              </Button>
                            </li>
                          );
                        })}
                      </ul>
                    ) : (
                      <p className="text-xs text-text-muted">No reviewed items yet.</p>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card className="flex items-start gap-3 py-6">
          <ListChecks className="mt-0.5 h-4 w-4 text-accent" aria-hidden="true" />
          <p className="text-sm text-text-muted">
            No revision lists yet. Create a list above to organise notes and explanations you want
            to revisit.
          </p>
        </Card>
      )}
    </div>
  );
}
