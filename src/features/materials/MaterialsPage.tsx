import { FolderOpen } from 'lucide-react';
import { PlaceholderPage } from '@/components/ui/PlaceholderPage';

export function MaterialsPage() {
  return (
    <PlaceholderPage
      title="My Materials"
      badgeText="Uploads"
      icon={FolderOpen}
      description="Upload and study from your own PDFs and notes with source-aware AI explanations."
    >
      <p className="text-xs leading-relaxed text-text-muted">
        Route: <code className="font-mono text-text">/workspace/materials</code>. Secure document
        upload and retrieval are scheduled for Phase 4.
      </p>
    </PlaceholderPage>
  );
}
