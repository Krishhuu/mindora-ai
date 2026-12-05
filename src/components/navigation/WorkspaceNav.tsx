import {
  Binary,
  Bookmark,
  BookOpen,
  Compass,
  FolderOpen,
  LayoutDashboard,
  Library,
  MessageSquare,
  PlaySquare,
  Route,
  Settings,
  Target,
  TrendingUp,
  type LucideIcon,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';

interface WorkspaceNavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
}

interface WorkspaceNavGroup {
  heading: string;
  items: readonly WorkspaceNavItem[];
}

const WORKSPACE_NAV_GROUPS: readonly WorkspaceNavGroup[] = [
  {
    heading: 'LEARNING',
    items: [
      { to: '/workspace', label: 'Overview', icon: LayoutDashboard, end: true },
      { to: '/workspace/binary-search', label: 'Binary Search Demo', icon: Binary },
      { to: '/workspace/tutor', label: 'AI Tutor', icon: MessageSquare },
      { to: '/workspace/pathways', label: 'Readiness Pathways', icon: Route },
      { to: '/workspace/subjects', label: 'Subjects & Topics', icon: BookOpen },
      { to: '/workspace/practice', label: 'Practice & Assessments', icon: Target },
    ],
  },
  {
    heading: 'MY LEARNING SPACE',
    items: [
      { to: '/workspace/space', label: 'My Learning Space', icon: Compass },
      { to: '/workspace/saved', label: 'Saved Resources', icon: Bookmark },
      { to: '/workspace/materials', label: 'My Materials', icon: FolderOpen },
      { to: '/workspace/progress', label: 'Learning Progress', icon: TrendingUp },
    ],
  },
  {
    heading: 'RESOURCE HUB',
    items: [
      { to: '/workspace/library', label: 'Free Learning Resources', icon: Library },
      { to: '/workspace/video-courses', label: 'Free Video Courses', icon: PlaySquare },
    ],
  },
  {
    heading: 'SETTINGS',
    items: [{ to: '/workspace/settings', label: 'Settings', icon: Settings }],
  },
];

interface WorkspaceNavProps {
  onNavigate?: () => void;
}

export function WorkspaceNav({ onNavigate }: WorkspaceNavProps) {
  return (
    <nav aria-label="Workspace navigation" className="flex flex-col gap-5">
      {WORKSPACE_NAV_GROUPS.map((group) => (
        <div key={group.heading} className="space-y-1.5">
          <div className="px-3 text-[11px] font-semibold tracking-wider text-text-muted uppercase">
            {group.heading}
          </div>
          <div className="flex flex-col gap-0.5">
            {group.items.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={onNavigate}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-accent-soft text-accent'
                      : 'text-text-muted hover:bg-surface-elevated hover:text-text'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{label}</span>
              </NavLink>
            ))}
          </div>
        </div>
      ))}
    </nav>
  );
}
