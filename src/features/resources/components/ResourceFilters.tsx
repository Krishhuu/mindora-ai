import { Search, X } from 'lucide-react';
import {
  RESOURCE_EDUCATION_LEVELS,
  RESOURCE_PROVIDER_GROUPS,
  RESOURCE_TYPES,
} from '@/features/resources/data/resources';
import type {
  ResourceEducationLevel,
  ResourceProviderGroup,
  ResourceType,
} from '@/features/resources/types/resource';

interface ResourceFiltersProps {
  query: string;
  onQueryChange: (value: string) => void;
  educationLevel: ResourceEducationLevel | 'All';
  onEducationLevelChange: (value: ResourceEducationLevel | 'All') => void;
  subject: string;
  availableSubjects: readonly string[];
  onSubjectChange: (value: string) => void;
  resourceType: ResourceType | 'All';
  onResourceTypeChange: (value: ResourceType | 'All') => void;
  providerGroup: ResourceProviderGroup | 'All';
  onProviderGroupChange: (value: ResourceProviderGroup | 'All') => void;
}

export function ResourceFilters({
  query,
  onQueryChange,
  educationLevel,
  onEducationLevelChange,
  subject,
  availableSubjects,
  onSubjectChange,
  resourceType,
  onResourceTypeChange,
  providerGroup,
  onProviderGroupChange,
}: ResourceFiltersProps) {
  return (
    <div className="space-y-4">
      <div className="relative">
        <label htmlFor="resource-search-input" className="sr-only">
          Search resources by title or provider
        </label>
        <Search
          className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-text-muted"
          aria-hidden="true"
        />
        <input
          id="resource-search-input"
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Search by resource title or provider (e.g. NCERT, OpenStax, MIT)..."
          className="w-full rounded-xl border border-border bg-surface-elevated py-2.5 pr-10 pl-10 text-sm text-text placeholder:text-text-muted focus:border-accent"
        />
        {query ? (
          <button
            type="button"
            onClick={() => onQueryChange('')}
            aria-label="Clear resource search"
            className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-lg p-1 text-text-muted transition-colors hover:bg-surface hover:text-text"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="space-y-1 text-xs font-medium text-text-muted">
          <span>Provider group</span>
          <select
            aria-label="Filter by provider group"
            value={providerGroup}
            onChange={(event) =>
              onProviderGroupChange(event.target.value as ResourceProviderGroup | 'All')
            }
            className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-sm text-text"
          >
            <option value="All">All providers</option>
            {RESOURCE_PROVIDER_GROUPS.map((group) => (
              <option key={group} value={group}>
                {group}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1 text-xs font-medium text-text-muted">
          <span>Education level</span>
          <select
            aria-label="Filter by education level"
            value={educationLevel}
            onChange={(event) =>
              onEducationLevelChange(event.target.value as ResourceEducationLevel | 'All')
            }
            className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-sm text-text"
          >
            <option value="All">All levels</option>
            {RESOURCE_EDUCATION_LEVELS.map((level) => (
              <option key={level} value={level}>
                {level}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1 text-xs font-medium text-text-muted">
          <span>Subject</span>
          <select
            aria-label="Filter by subject"
            value={subject}
            onChange={(event) => onSubjectChange(event.target.value)}
            className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-sm text-text"
          >
            <option value="All">All subjects</option>
            {availableSubjects.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1 text-xs font-medium text-text-muted">
          <span>Resource type</span>
          <select
            aria-label="Filter by resource type"
            value={resourceType}
            onChange={(event) => onResourceTypeChange(event.target.value as ResourceType | 'All')}
            className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-sm text-text"
          >
            <option value="All">All types</option>
            {RESOURCE_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  );
}
