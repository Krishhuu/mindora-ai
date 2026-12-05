import { Search, X } from 'lucide-react';
import { PATHWAY_CATEGORIES, PATHWAY_DIFFICULTIES } from '@/features/pathways/data/pathways';
import type { PathwayCategory, PathwayDifficulty } from '@/features/pathways/types/pathway';

interface PathwayFiltersProps {
  query: string;
  onQueryChange: (value: string) => void;
  category: PathwayCategory | 'All';
  onCategoryChange: (value: PathwayCategory | 'All') => void;
  difficulty: PathwayDifficulty | 'All';
  onDifficultyChange: (value: PathwayDifficulty | 'All') => void;
}

export function PathwayFilters({
  query,
  onQueryChange,
  category,
  onCategoryChange,
  difficulty,
  onDifficultyChange,
}: PathwayFiltersProps) {
  return (
    <div className="space-y-4">
      <div className="relative">
        <label htmlFor="pathway-search-input" className="sr-only">
          Search readiness pathways
        </label>
        <Search
          className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-text-muted"
          aria-hidden="true"
        />
        <input
          id="pathway-search-input"
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Search pathways, goals, or topics (e.g. Algorithms, JEE, Placement)..."
          className="w-full rounded-xl border border-border bg-surface-elevated py-2.5 pr-10 pl-10 text-sm text-text placeholder:text-text-muted focus:border-accent"
        />
        {query ? (
          <button
            type="button"
            onClick={() => onQueryChange('')}
            aria-label="Clear pathway search"
            className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-lg p-1 text-text-muted transition-colors hover:bg-surface hover:text-text"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="space-y-1 text-xs font-medium text-text-muted">
          <span>Category</span>
          <select
            aria-label="Filter by pathway category"
            value={category}
            onChange={(event) => onCategoryChange(event.target.value as PathwayCategory | 'All')}
            className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-sm text-text"
          >
            <option value="All">All categories</option>
            {PATHWAY_CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1 text-xs font-medium text-text-muted">
          <span>Difficulty</span>
          <select
            aria-label="Filter by difficulty level"
            value={difficulty}
            onChange={(event) =>
              onDifficultyChange(event.target.value as PathwayDifficulty | 'All')
            }
            className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-sm text-text"
          >
            <option value="All">All difficulties</option>
            {PATHWAY_DIFFICULTIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  );
}
