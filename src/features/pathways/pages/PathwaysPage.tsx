import { Info, SearchX } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PathwayCard } from '@/features/pathways/components/PathwayCard';
import { PathwayFilters } from '@/features/pathways/components/PathwayFilters';
import { PATHWAY_CATALOGUE } from '@/features/pathways/data/pathways';
import { usePathwayProgress } from '@/features/pathways/hooks/usePathwayProgress';
import { computePathwayReadiness, filterPathways } from '@/features/pathways/lib/pathwayHelpers';
import type { PathwayCategory, PathwayDifficulty } from '@/features/pathways/types/pathway';

export function PathwaysPage() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<PathwayCategory | 'All'>('All');
  const [difficulty, setDifficulty] = useState<PathwayDifficulty | 'All'>('All');

  const { getRecord } = usePathwayProgress();

  const filteredPathways = useMemo(
    () => filterPathways(PATHWAY_CATALOGUE, { query, category, difficulty }),
    [query, category, difficulty],
  );

  const handleReset = () => {
    setQuery('');
    setCategory('All');
    setDifficulty('All');
  };

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight text-text sm:text-3xl">
          Readiness Pathways
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-text-muted sm:text-base">
          Structured learning journeys built around clear goals, ordered milestones, and
          evidence-based readiness rather than passive reading.
        </p>
      </header>

      <Card className="flex items-start gap-3">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
        <p className="text-xs leading-relaxed text-text-muted">
          Pathway enrolment and progress are saved locally on this device. Opening a pathway or
          viewing topics does not mark them as mastered—readiness requires practice and assessment
          evidence.
        </p>
      </Card>

      <section aria-labelledby="pathway-directory-heading" className="space-y-5">
        <h2 id="pathway-directory-heading" className="sr-only">
          Pathway directory
        </h2>

        <PathwayFilters
          query={query}
          onQueryChange={setQuery}
          category={category}
          onCategoryChange={setCategory}
          difficulty={difficulty}
          onDifficultyChange={setDifficulty}
        />

        {filteredPathways.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {filteredPathways.map((pathway) => (
              <PathwayCard
                key={pathway.id}
                pathway={pathway}
                readiness={computePathwayReadiness(pathway, getRecord(pathway.id))}
              />
            ))}
          </div>
        ) : (
          <Card className="flex flex-col items-start gap-3 py-8">
            <div className="flex items-center gap-2 text-sm font-medium text-text">
              <SearchX className="h-4 w-4 text-accent" aria-hidden="true" />
              <span>No matching pathways found</span>
            </div>
            <p className="max-w-md text-sm text-text-muted">
              No readiness pathways matched your current search or filters.
            </p>
            <Button variant="secondary" size="sm" onClick={handleReset}>
              Reset search &amp; filters
            </Button>
          </Card>
        )}
      </section>
    </div>
  );
}
