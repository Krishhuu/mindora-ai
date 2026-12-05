import { Search, X } from 'lucide-react';
import { SUBJECT_CATEGORIES } from '@/features/subjects/data/subjects';
import type { CategoryFilter } from '@/features/subjects/lib/searchSubjects';

interface SubjectSearchProps {
  query: string;
  onQueryChange: (nextQuery: string) => void;
  category: CategoryFilter;
  onCategoryChange: (nextCategory: CategoryFilter) => void;
}

const CATEGORIES: readonly CategoryFilter[] = ['All', ...SUBJECT_CATEGORIES];

export function SubjectSearch({
  query,
  onQueryChange,
  category,
  onCategoryChange,
}: SubjectSearchProps) {
  return (
    <div className="space-y-3">
      <div className="relative">
        <label htmlFor="subject-search-input" className="sr-only">
          Search subjects and topics
        </label>
        <Search
          className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-text-muted"
          aria-hidden="true"
        />
        <input
          id="subject-search-input"
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Search subjects or topics (e.g. Calculus, Algorithms, Genetics)..."
          className="w-full rounded-xl border border-border bg-surface-elevated py-2.5 pr-10 pl-10 text-sm text-text placeholder:text-text-muted focus:border-accent"
        />
        {query ? (
          <button
            type="button"
            onClick={() => onQueryChange('')}
            aria-label="Clear search"
            className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-lg p-1 text-text-muted transition-colors hover:bg-surface hover:text-text"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-2">
        {CATEGORIES.map((item) => {
          const isActive = category === item;
          return (
            <button
              key={item}
              type="button"
              onClick={() => onCategoryChange(item)}
              aria-pressed={isActive}
              className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                isActive
                  ? 'border-transparent bg-accent text-accent-ink'
                  : 'border-border bg-surface-elevated text-text-muted hover:bg-surface hover:text-text'
              }`}
            >
              {item}
            </button>
          );
        })}
      </div>
    </div>
  );
}
