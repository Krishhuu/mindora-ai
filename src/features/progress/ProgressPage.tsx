import { TrendingUp } from 'lucide-react';
import { PlaceholderPage } from '@/components/ui/PlaceholderPage';

export function ProgressPage() {
  return (
    <PlaceholderPage
      title="Progress"
      badgeText="Insights"
      icon={TrendingUp}
      description="Evidence-based summaries of topics studied, demonstrated understanding, and recommended next steps."
    >
      <p className="text-xs leading-relaxed text-text-muted">
        Route: <code className="font-mono text-text">/workspace/progress</code>. Progress insights
        and adaptive learning paths are scheduled for Phase 3.
      </p>
    </PlaceholderPage>
  );
}
