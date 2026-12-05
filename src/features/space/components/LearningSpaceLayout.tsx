import {
  BookMarked,
  Compass,
  FileText,
  FolderKanban,
  History,
  ListChecks,
  type LucideIcon,
} from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';

interface SpaceNavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
}

const SPACE_NAV_ITEMS: readonly SpaceNavItem[] = [
  { to: '/workspace/space', label: 'Overview', icon: Compass, end: true },
  { to: '/workspace/space/notes', label: 'My Notes', icon: FileText },
  { to: '/workspace/space/explanations', label: 'Saved Explanations', icon: BookMarked },
  { to: '/workspace/space/collections', label: 'Study Collections', icon: FolderKanban },
  { to: '/workspace/space/revision', label: 'Revision Space', icon: ListChecks },
  { to: '/workspace/space/history', label: 'Learning History', icon: History },
];

export function LearningSpaceLayout() {
  return (
    <div className="space-y-6">
      <div className="space-y-3 border-b border-border pb-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-text sm:text-3xl">
            My Learning Space
          </h1>
          <p className="text-sm text-text-muted">
            Organise your study notes, saved explanations, collections, and revision lists. All data
            is stored locally on this device.
          </p>
        </div>

        <nav
          aria-label="My Learning Space navigation"
          className="flex flex-wrap items-center gap-1.5"
        >
          {SPACE_NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                  isActive
                    ? 'border-transparent bg-accent text-accent-ink'
                    : 'border-border bg-surface-elevated text-text-muted hover:bg-surface hover:text-text'
                }`
              }
            >
              <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      <Outlet />
    </div>
  );
}
