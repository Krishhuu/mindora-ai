import { FileText } from 'lucide-react';
import { PlaceholderPage } from '@/components/ui/PlaceholderPage';

export function NotesPage() {
  return (
    <PlaceholderPage
      title="My Notes"
      badgeText="Study Notes"
      icon={FileText}
      description="Persistent study notes, bookmarks, and saved explanations organised by topic."
    >
      <p className="text-xs leading-relaxed text-text-muted">
        Route: <code className="font-mono text-text">/workspace/notes</code>. Note-taking and saved
        artefacts are scheduled for Phase 4.
      </p>
    </PlaceholderPage>
  );
}
