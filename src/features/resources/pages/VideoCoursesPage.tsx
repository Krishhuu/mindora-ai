import { PlaySquare } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { CreatorLearningHubSection } from '@/features/resources/components/CreatorLearningHubSection';
import { ResourceCard } from '@/features/resources/components/ResourceCard';
import { VIDEO_COURSE_CATEGORIES } from '@/features/resources/data/resources';
import { useSavedResources } from '@/features/resources/hooks/useSavedResources';
import { getVideoResourcesByCategory } from '@/features/resources/lib/searchResources';

export function VideoCoursesPage() {
  const { isSaved, toggleSave } = useSavedResources();

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight text-text sm:text-3xl">
          Free Video Courses
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-text-muted sm:text-base">
          Explore official video learning platforms and university lecture channels organised by
          study area. Links open directly on the official provider’s site or channel.
        </p>
      </header>

      <Card className="flex items-start gap-3">
        <PlaySquare className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
        <p className="text-xs leading-relaxed text-text-muted">
          Mindora does not embed or re-host third-party video streams. Selecting any course link
          opens the verified official provider in a new tab.
        </p>
      </Card>

      <div className="space-y-10">
        {VIDEO_COURSE_CATEGORIES.map((category) => {
          const items = getVideoResourcesByCategory(category);
          if (items.length === 0) {
            return null;
          }

          return (
            <section
              key={category}
              aria-labelledby={`video-cat-${category.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
              className="space-y-4"
            >
              <h2
                id={`video-cat-${category.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                className="text-lg font-semibold tracking-tight text-text"
              >
                {category}
              </h2>
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {items.map((resource) => (
                  <ResourceCard
                    key={`${category}-${resource.id}`}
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

      <CreatorLearningHubSection />
    </div>
  );
}
