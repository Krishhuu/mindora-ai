import {
  ArrowRight,
  BookOpen,
  Library,
  MessageSquare,
  Target,
  type LucideIcon,
} from 'lucide-react';
import { Link } from 'react-router-dom';

interface QuickActionItem {
  to: string;
  label: string;
  description: string;
  icon: LucideIcon;
}

const QUICK_ACTIONS: readonly QuickActionItem[] = [
  {
    to: '/workspace/tutor',
    label: 'Start learning',
    description: 'Open the AI Tutor',
    icon: MessageSquare,
  },
  {
    to: '/workspace/subjects',
    label: 'Explore subjects',
    description: 'Curricula & topics',
    icon: BookOpen,
  },
  {
    to: '/workspace/practice',
    label: 'Practise',
    description: 'Guided exercises',
    icon: Target,
  },
  {
    to: '/workspace/library',
    label: 'Learning library',
    description: 'Curated & saved sources',
    icon: Library,
  },
];

export function QuickActions() {
  return (
    <section aria-labelledby="quick-actions-heading" className="space-y-3">
      <h2 id="quick-actions-heading" className="text-sm font-medium text-text-muted">
        Quick actions
      </h2>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {QUICK_ACTIONS.map(({ to, label, description, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            className="group flex items-center justify-between gap-3 rounded-2xl border border-border bg-surface-elevated p-4 transition-colors hover:border-accent/40 hover:bg-surface"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <div className="text-sm font-medium text-text">{label}</div>
                <div className="text-xs text-text-muted">{description}</div>
              </div>
            </div>
            <ArrowRight
              className="h-4 w-4 shrink-0 text-text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-accent"
              aria-hidden="true"
            />
          </Link>
        ))}
      </div>
    </section>
  );
}
