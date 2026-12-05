import { History } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { useLearningSpace } from '@/features/space/hooks/useLearningSpace';
import type { LearningActivityType } from '@/features/space/types/space';

const ACTIVITY_LABELS: Record<LearningActivityType, string> = {
  note_created: 'Note created',
  note_updated: 'Note updated',
  note_deleted: 'Note deleted',
  explanation_saved: 'Explanation saved',
  explanation_removed: 'Explanation removed',
  collection_created: 'Collection created',
  collection_updated: 'Collection updated',
  collection_deleted: 'Collection deleted',
  revision_list_created: 'Revision list created',
  revision_item_reviewed: 'Revision item reviewed',
};

export function LearningHistoryPage() {
  const { history } = useLearningSpace();

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-lg font-semibold tracking-tight text-text">Learning History</h2>
        <p className="text-xs text-text-muted">
          A chronological log of real study actions recorded locally on this device.
        </p>
      </div>

      {history.length > 0 ? (
        <ul className="space-y-2.5">
          {history.map((entry) => (
            <li key={entry.id}>
              <Card className="flex flex-wrap items-center justify-between gap-2 py-3.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <Badge tone="accent">{ACTIVITY_LABELS[entry.type]}</Badge>
                  <span className="text-sm font-medium text-text">{entry.title}</span>
                </div>
                <span className="text-xs text-text-muted">
                  {new Date(entry.timestamp).toLocaleString()}
                </span>
              </Card>
            </li>
          ))}
        </ul>
      ) : (
        <Card className="flex items-start gap-3 py-6">
          <History className="mt-0.5 h-4 w-4 text-accent" aria-hidden="true" />
          <p className="text-sm text-text-muted">
            No learning activity recorded yet. Create a note, save an explanation, create a
            collection, or review a revision item to see real activity here.
          </p>
        </Card>
      )}
    </div>
  );
}
