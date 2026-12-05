import { Binary, SlidersHorizontal } from 'lucide-react';
import { NavLink } from 'react-router-dom';

export function BinarySearchModeTabs() {
  return (
    <nav aria-label="Binary Search modes" className="flex flex-wrap gap-2">
      <NavLink
        to="/workspace/binary-search"
        end
        className={({ isActive }) =>
          `inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors ${
            isActive
              ? 'border-transparent bg-accent text-accent-ink'
              : 'border-border bg-surface-elevated text-text-muted hover:bg-surface hover:text-text'
          }`
        }
      >
        <Binary className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Guided Demo</span>
      </NavLink>

      <NavLink
        to="/workspace/binary-search/playground"
        className={({ isActive }) =>
          `inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors ${
            isActive
              ? 'border-transparent bg-accent text-accent-ink'
              : 'border-border bg-surface-elevated text-text-muted hover:bg-surface hover:text-text'
          }`
        }
      >
        <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Custom Playground</span>
      </NavLink>
    </nav>
  );
}
