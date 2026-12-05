import { SearchX } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { CurriculumEntry } from '@/features/subjects/components/CurriculumEntry';
import { SubjectCard } from '@/features/subjects/components/SubjectCard';
import { SubjectSearch } from '@/features/subjects/components/SubjectSearch';
import { SUBJECT_CATALOGUE } from '@/features/subjects/data/subjects';
import { filterSubjects, type CategoryFilter } from '@/features/subjects/lib/searchSubjects';

export function SubjectsPage() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('All');

  const filteredSubjects = useMemo(
    () => filterSubjects(SUBJECT_CATALOGUE, { query, category }),
    [query, category],
  );

  const hasActiveFilters = query.trim().length > 0 || category !== 'All';

  const handleReset = () => {
    setQuery('');
    setCategory('All');
  };

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight text-text sm:text-3xl">Subjects</h1>
        <p className="max-w-2xl text-sm leading-relaxed text-text-muted sm:text-base">
          Explore starter subjects and topics independently, or prepare for structured
          curriculum-based learning.
        </p>
      </header>

      <CurriculumEntry />

      <section aria-labelledby="flexible-discovery-heading" className="space-y-5">
        <div className="space-y-1">
          <h2
            id="flexible-discovery-heading"
            className="text-lg font-semibold tracking-tight text-text"
          >
            Flexible topic exploration
          </h2>
          <p className="text-sm text-text-muted">
            Illustrative starter subjects—pick any subject to browse topics and start learning.
          </p>
        </div>

        <SubjectSearch
          query={query}
          onQueryChange={setQuery}
          category={category}
          onCategoryChange={setCategory}
        />

        {filteredSubjects.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredSubjects.map((subject) => (
              <SubjectCard key={subject.id} subject={subject} />
            ))}
          </div>
        ) : (
          <Card className="flex flex-col items-start gap-3 py-8">
            <div className="flex items-center gap-2 text-sm font-medium text-text">
              <SearchX className="h-4 w-4 text-accent" aria-hidden="true" />
              <span>No matching subjects or topics</span>
            </div>
            <p className="max-w-md text-sm text-text-muted">
              No subjects or topics matched
              {query.trim() ? ` “${query.trim()}”` : ''}
              {category !== 'All' ? ` in ${category}` : ''}. Try a different search term or reset
              your filters.
            </p>
            {hasActiveFilters ? (
              <Button variant="secondary" size="sm" onClick={handleReset}>
                Reset search &amp; filters
              </Button>
            ) : null}
          </Card>
        )}
      </section>
    </div>
  );
}
