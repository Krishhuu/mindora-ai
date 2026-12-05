import { ArrowRight, Bookmark } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card } from '@/components/ui/Card';
import { ResourceCard } from '@/features/resources/components/ResourceCard';
import { CREATOR_PLAYLISTS } from '@/features/resources/data/creatorPlaylists';
import { RESOURCE_CATALOGUE } from '@/features/resources/data/resources';
import { useSavedResources } from '@/features/resources/hooks/useSavedResources';

const ALL_SAVABLE_RESOURCES = [...RESOURCE_CATALOGUE, ...CREATOR_PLAYLISTS];

export function SavedResourcesPage() {
  const { savedIds, isSaved, toggleSave } = useSavedResources();
  const savedResources = ALL_SAVABLE_RESOURCES.filter((resource) => savedIds.includes(resource.id));

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight text-text sm:text-3xl">
          Saved Resources
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-text-muted sm:text-base">
          Quick access to official learning providers you have bookmarked. Saved items are stored
          locally on this device until account sync is added.
        </p>
      </header>

      {savedResources.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {savedResources.map((resource) => (
            <ResourceCard
              key={resource.id}
              resource={resource}
              isSaved={isSaved(resource.id)}
              onToggleSave={toggleSave}
            />
          ))}
        </div>
      ) : (
        <Card className="flex flex-col items-start gap-4 py-8">
          <div className="flex items-center gap-2 text-sm font-medium text-text">
            <Bookmark className="h-4 w-4 text-accent" aria-hidden="true" />
            <span>No saved resources yet</span>
          </div>
          <p className="max-w-md text-sm text-text-muted">
            Save any provider from Free Learning Resources or Free Video Courses to keep it handy
            here on this device.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/workspace/library"
              className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-medium text-accent-ink transition-opacity hover:opacity-90"
            >
              <span>Browse Free Learning Resources</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link
              to="/workspace/video-courses"
              className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-4 py-2 text-xs font-medium text-text transition-colors hover:bg-accent-soft hover:text-accent"
            >
              <span>Browse Free Video Courses</span>
            </Link>
          </div>
        </Card>
      )}
    </div>
  );
}
