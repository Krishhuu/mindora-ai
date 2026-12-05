import { ArrowRight, Bookmark, BookMarked, FileText, FolderKanban, FolderOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { useLearningSpace } from '@/features/space/hooks/useLearningSpace';

export function SpaceOverviewPage() {
  const { notes, explanations, collections } = useLearningSpace();

  const recentNotes = [...notes].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 3);
  const recentExplanations = [...explanations]
    .sort((a, b) => b.savedAt.localeCompare(a.savedAt))
    .slice(0, 3);

  return (
    <div className="space-y-6">
      <section aria-labelledby="space-quick-actions" className="space-y-3">
        <h2 id="space-quick-actions" className="text-sm font-medium text-text-muted">
          Quick actions
        </h2>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/workspace/space/notes"
            className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2 text-sm font-medium text-accent-ink transition-opacity hover:opacity-90"
          >
            <FileText className="h-4 w-4" aria-hidden="true" />
            <span>Create or edit notes</span>
          </Link>
          <Link
            to="/workspace/space/collections"
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface-elevated px-4 py-2 text-sm font-medium text-text transition-colors hover:bg-surface"
          >
            <FolderKanban className="h-4 w-4 text-accent" aria-hidden="true" />
            <span>Manage collections</span>
          </Link>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-medium text-text">
              <FileText className="h-4 w-4 text-accent" aria-hidden="true" />
              <h2>Recently updated notes</h2>
            </div>
            <Link
              to="/workspace/space/notes"
              className="text-xs font-medium text-accent hover:opacity-80"
            >
              View all
            </Link>
          </div>

          {recentNotes.length > 0 ? (
            <ul className="space-y-2">
              {recentNotes.map((note) => (
                <li
                  key={note.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-border bg-surface px-3 py-2"
                >
                  <span className="truncate text-sm font-medium text-text">{note.title}</span>
                  {note.subject ? <Badge tone="neutral">{note.subject}</Badge> : null}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-text-muted">
              No notes yet. Create your first study note to keep ideas organised by subject.
            </p>
          )}
        </Card>

        <Card className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-medium text-text">
              <BookMarked className="h-4 w-4 text-accent" aria-hidden="true" />
              <h2>Recently saved explanations</h2>
            </div>
            <Link
              to="/workspace/space/explanations"
              className="text-xs font-medium text-accent hover:opacity-80"
            >
              View all
            </Link>
          </div>

          {recentExplanations.length > 0 ? (
            <ul className="space-y-2">
              {recentExplanations.map((exp) => (
                <li
                  key={exp.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-border bg-surface px-3 py-2"
                >
                  <span className="truncate text-sm font-medium text-text">{exp.title}</span>
                  {exp.subject ? <Badge tone="neutral">{exp.subject}</Badge> : null}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-text-muted">
              No saved explanations yet. Direct saving from the AI Tutor will connect here in a
              later task.
            </p>
          )}
        </Card>
      </div>

      <Card className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-medium text-text">
            <FolderKanban className="h-4 w-4 text-accent" aria-hidden="true" />
            <h2>Study collections</h2>
          </div>
          <Link
            to="/workspace/space/collections"
            className="text-xs font-medium text-accent hover:opacity-80"
          >
            Open collections
          </Link>
        </div>

        {collections.length > 0 ? (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {collections.slice(0, 3).map((col) => (
              <div key={col.id} className="rounded-xl border border-border bg-surface p-3 text-sm">
                <div className="font-medium text-text">{col.name}</div>
                <div className="text-xs text-text-muted">{col.items.length} items</div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-text-muted">
            No collections yet. Group notes, explanations, and resources into study collections.
          </p>
        )}
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Link
          to="/workspace/saved"
          className="flex items-center justify-between rounded-2xl border border-border bg-surface-elevated p-4 transition-colors hover:border-accent/40 hover:bg-surface"
        >
          <div className="flex items-center gap-3">
            <Bookmark className="h-4 w-4 text-accent" aria-hidden="true" />
            <div>
              <div className="text-sm font-medium text-text">Saved Resources</div>
              <div className="text-xs text-text-muted">Official providers saved on this device</div>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-text-muted" aria-hidden="true" />
        </Link>

        <Link
          to="/workspace/materials"
          className="flex items-center justify-between rounded-2xl border border-border bg-surface-elevated p-4 transition-colors hover:border-accent/40 hover:bg-surface"
        >
          <div className="flex items-center gap-3">
            <FolderOpen className="h-4 w-4 text-accent" aria-hidden="true" />
            <div>
              <div className="text-sm font-medium text-text">My Materials</div>
              <div className="text-xs text-text-muted">Uploaded PDFs and study files (Phase 4)</div>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-text-muted" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
