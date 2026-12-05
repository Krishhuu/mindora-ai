import { SearchX, ShieldCheck } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ResourceCard } from '@/features/resources/components/ResourceCard';
import { ResourceFilters } from '@/features/resources/components/ResourceFilters';
import { RESOURCE_CATALOGUE } from '@/features/resources/data/resources';
import { useSavedResources } from '@/features/resources/hooks/useSavedResources';
import {
  filterResources,
  getAvailableResourceSubjects,
} from '@/features/resources/lib/searchResources';
import type {
  ResourceEducationLevel,
  ResourceProviderGroup,
  ResourceType,
} from '@/features/resources/types/resource';

export function LibraryPage() {
  const [query, setQuery] = useState('');
  const [educationLevel, setEducationLevel] = useState<ResourceEducationLevel | 'All'>('All');
  const [subject, setSubject] = useState('All');
  const [resourceType, setResourceType] = useState<ResourceType | 'All'>('All');
  const [providerGroup, setProviderGroup] = useState<ResourceProviderGroup | 'All'>('All');

  const { isSaved, toggleSave } = useSavedResources();

  const availableSubjects = useMemo(() => getAvailableResourceSubjects(RESOURCE_CATALOGUE), []);

  const hasActiveFilters =
    query.trim().length > 0 ||
    educationLevel !== 'All' ||
    subject !== 'All' ||
    resourceType !== 'All' ||
    providerGroup !== 'All';

  const featuredResources = useMemo(
    () => RESOURCE_CATALOGUE.filter((resource) => resource.featured),
    [],
  );

  const filteredResources = useMemo(
    () =>
      filterResources(RESOURCE_CATALOGUE, {
        query,
        educationLevel,
        subject,
        resourceType,
        providerGroup,
      }),
    [query, educationLevel, subject, resourceType, providerGroup],
  );

  const handleResetFilters = () => {
    setQuery('');
    setEducationLevel('All');
    setSubject('All');
    setResourceType('All');
    setProviderGroup('All');
  };

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight text-text sm:text-3xl">
          Free Learning Resources
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-text-muted sm:text-base">
          Discover trusted, free educational providers for school and college study. Every link
          opens directly on the official provider’s website in a new tab.
        </p>
      </header>

      <Card className="flex items-start gap-3">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
        <p className="text-xs leading-relaxed text-text-muted">
          Mindora acts as a discovery hub and does not mirror, scrape, or host third-party
          materials. Saving a resource stores only its reference on this device.
        </p>
      </Card>

      {!hasActiveFilters ? (
        <section aria-labelledby="featured-resources-heading" className="space-y-4">
          <h2
            id="featured-resources-heading"
            className="text-lg font-semibold tracking-tight text-text"
          >
            Featured official providers
          </h2>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {featuredResources.map((resource) => (
              <ResourceCard
                key={resource.id}
                resource={resource}
                isSaved={isSaved(resource.id)}
                onToggleSave={toggleSave}
              />
            ))}
          </div>
        </section>
      ) : null}

      <section aria-labelledby="all-resources-heading" className="space-y-5">
        <div className="space-y-1">
          <h2 id="all-resources-heading" className="text-lg font-semibold tracking-tight text-text">
            Browse &amp; filter resource directory
          </h2>
          <p className="text-sm text-text-muted">
            Filter by provider group, education level, subject, or resource type.
          </p>
        </div>

        <ResourceFilters
          query={query}
          onQueryChange={setQuery}
          educationLevel={educationLevel}
          onEducationLevelChange={setEducationLevel}
          subject={subject}
          availableSubjects={availableSubjects}
          onSubjectChange={setSubject}
          resourceType={resourceType}
          onResourceTypeChange={setResourceType}
          providerGroup={providerGroup}
          onProviderGroupChange={setProviderGroup}
        />

        {filteredResources.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {filteredResources.map((resource) => (
              <ResourceCard
                key={resource.id}
                resource={resource}
                isSaved={isSaved(resource.id)}
                onToggleSave={toggleSave}
              />
            ))}
          </div>
        ) : (
          <Card className="flex flex-col items-start gap-3 py-8">
            <div className="flex items-center gap-2 text-sm font-medium text-text">
              <SearchX className="h-4 w-4 text-accent" aria-hidden="true" />
              <span>No matching resources found</span>
            </div>
            <p className="max-w-md text-sm text-text-muted">
              No verified providers matched your current search or filter combination.
            </p>
            <Button variant="secondary" size="sm" onClick={handleResetFilters}>
              Reset all filters
            </Button>
          </Card>
        )}
      </section>
    </div>
  );
}
