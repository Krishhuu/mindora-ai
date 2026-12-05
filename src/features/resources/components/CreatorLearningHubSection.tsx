import { ExternalLink, PlaySquare, Search, SearchX, Users, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ResourceCard } from '@/features/resources/components/ResourceCard';
import {
  CREATOR_PLAYLISTS,
  CREATOR_SECTION_CATEGORIES,
  FEATURED_CREATORS,
} from '@/features/resources/data/creatorPlaylists';
import { RESOURCE_EDUCATION_LEVELS } from '@/features/resources/data/resources';
import { useSavedResources } from '@/features/resources/hooks/useSavedResources';
import {
  filterResources,
  getAvailableResourceSubjects,
} from '@/features/resources/lib/searchResources';
import type {
  CreatorProfile,
  CreatorSectionCategory,
  ResourceEducationLevel,
} from '@/features/resources/types/resource';

const SECTION_HEADINGS: Record<CreatorSectionCategory, string> = {
  Programming: 'Programming Playlists',
  Mathematics: 'Mathematics',
  Physics: 'Physics',
  Chemistry: 'Chemistry',
};

export function CreatorLearningHubSection() {
  const [query, setQuery] = useState('');
  const [selectedCreator, setSelectedCreator] = useState<CreatorProfile['id'] | 'All'>('All');
  const [selectedSubject, setSelectedSubject] = useState('All');
  const [selectedLevel, setSelectedLevel] = useState<ResourceEducationLevel | 'All'>('All');

  const { isSaved, toggleSave } = useSavedResources();

  const availableSubjects = useMemo(() => getAvailableResourceSubjects(CREATOR_PLAYLISTS), []);

  const hasActiveFilters =
    query.trim().length > 0 ||
    selectedCreator !== 'All' ||
    selectedSubject !== 'All' ||
    selectedLevel !== 'All';

  const filteredPlaylists = useMemo(() => {
    const base = filterResources(CREATOR_PLAYLISTS, {
      query,
      subject: selectedSubject,
      educationLevel: selectedLevel,
    });
    if (selectedCreator === 'All') {
      return base;
    }
    return base.filter((item) => item.creatorId === selectedCreator);
  }, [query, selectedCreator, selectedSubject, selectedLevel]);

  const handleResetFilters = () => {
    setQuery('');
    setSelectedCreator('All');
    setSelectedSubject('All');
    setSelectedLevel('All');
  };

  return (
    <section
      aria-labelledby="creator-learning-hub-heading"
      className="space-y-8 border-t border-border pt-8"
    >
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="accent">
            <PlaySquare className="h-3.5 w-3.5" aria-hidden="true" />
            <span>YouTube Playlists</span>
          </Badge>
          <Badge tone="neutral">Free access · External links</Badge>
        </div>

        <h2
          id="creator-learning-hub-heading"
          className="text-xl font-semibold tracking-tight text-text sm:text-2xl"
        >
          Creator Learning Hub
        </h2>
        <p className="max-w-2xl text-sm leading-relaxed text-text-muted">
          Curated free YouTube playlists and official channel collections from Indian educational
          creators. All playlists belong to their respective creators and open directly on YouTube.
        </p>
      </div>

      {/* Search and filters */}
      <div className="space-y-4">
        <div className="relative">
          <label htmlFor="creator-hub-search" className="sr-only">
            Search creator playlists by creator, title, or subject
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-text-muted"
            aria-hidden="true"
          />
          <input
            id="creator-hub-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by creator, title, or subject (e.g. Apna College, Python, Chemistry)..."
            className="w-full rounded-xl border border-border bg-surface-elevated py-2.5 pr-10 pl-10 text-sm text-text placeholder:text-text-muted focus:border-accent"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear creator hub search"
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-lg p-1 text-text-muted transition-colors hover:bg-surface hover:text-text"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <label className="space-y-1 text-xs font-medium text-text-muted">
            <span>Creator</span>
            <select
              aria-label="Filter by creator"
              value={selectedCreator}
              onChange={(event) =>
                setSelectedCreator(event.target.value as CreatorProfile['id'] | 'All')
              }
              className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-sm text-text"
            >
              <option value="All">All creators</option>
              {FEATURED_CREATORS.map((creator) => (
                <option key={creator.id} value={creator.id}>
                  {creator.name}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1 text-xs font-medium text-text-muted">
            <span>Subject</span>
            <select
              aria-label="Filter creator playlists by subject"
              value={selectedSubject}
              onChange={(event) => setSelectedSubject(event.target.value)}
              className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-sm text-text"
            >
              <option value="All">All subjects</option>
              {availableSubjects.map((subject) => (
                <option key={subject} value={subject}>
                  {subject}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1 text-xs font-medium text-text-muted">
            <span>Education level</span>
            <select
              aria-label="Filter creator playlists by education level"
              value={selectedLevel}
              onChange={(event) =>
                setSelectedLevel(event.target.value as ResourceEducationLevel | 'All')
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
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-text-muted">
          <span>
            Showing {filteredPlaylists.length} of {CREATOR_PLAYLISTS.length} curated playlists
          </span>
          {hasActiveFilters ? (
            <Button variant="ghost" size="sm" onClick={handleResetFilters}>
              Reset filters
            </Button>
          ) : null}
        </div>
      </div>

      {/* Explore by Creator */}
      <section aria-labelledby="explore-by-creator-heading" className="space-y-4">
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4 text-accent" aria-hidden="true" />
          <h3
            id="explore-by-creator-heading"
            className="text-lg font-semibold tracking-tight text-text"
          >
            Explore by Creator
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURED_CREATORS.map((creator) => {
            const count = CREATOR_PLAYLISTS.filter((item) => item.creatorId === creator.id).length;
            const isSelected = selectedCreator === creator.id;

            return (
              <Card
                key={creator.id}
                className={`flex flex-col justify-between gap-4 transition-colors ${
                  isSelected ? 'border-accent bg-accent-soft/20' : 'hover:border-accent/40'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="text-sm font-semibold text-text">{creator.name}</h4>
                      <div className="text-[11px] text-text-muted">{creator.handle}</div>
                    </div>
                    <Badge
                      tone={isSelected ? 'accent' : 'neutral'}
                      className="shrink-0 whitespace-nowrap"
                    >
                      {count} items
                    </Badge>
                  </div>
                  <p className="text-xs leading-relaxed text-text-muted">{creator.focus}</p>
                  <div className="text-[11px] text-text-muted">
                    Levels: {creator.educationLevels.join(', ')}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
                  <Button
                    variant={isSelected ? 'primary' : 'secondary'}
                    size="sm"
                    onClick={() => setSelectedCreator(isSelected ? 'All' : creator.id)}
                  >
                    {isSelected ? 'Showing' : 'Filter'}
                  </Button>
                  <a
                    href={creator.channelUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-text-muted transition-colors hover:text-accent"
                  >
                    <span>YouTube</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Grouped Subject Sections */}
      {filteredPlaylists.length > 0 ? (
        <div className="space-y-10">
          {CREATOR_SECTION_CATEGORIES.map((category) => {
            const items = filteredPlaylists.filter((item) => item.creatorSection === category);
            if (items.length === 0) {
              return null;
            }

            const headingId = `creator-section-${category.toLowerCase()}`;

            return (
              <section key={category} aria-labelledby={headingId} className="space-y-4">
                <h3 id={headingId} className="text-lg font-semibold tracking-tight text-text">
                  {SECTION_HEADINGS[category]}
                </h3>
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                  {items.map((resource) => (
                    <ResourceCard
                      key={resource.id}
                      resource={resource}
                      isSaved={isSaved(resource.id)}
                      onToggleSave={toggleSave}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <Card className="flex flex-col items-start gap-3 py-8">
          <div className="flex items-center gap-2 text-sm font-medium text-text">
            <SearchX className="h-4 w-4 text-accent" aria-hidden="true" />
            <span>No creator playlists match your current filters</span>
          </div>
          <p className="text-sm text-text-muted">
            Try clearing the search query or resetting the creator, subject, and level filters.
          </p>
          <Button variant="secondary" size="sm" onClick={handleResetFilters}>
            Reset filters
          </Button>
        </Card>
      )}
    </section>
  );
}
