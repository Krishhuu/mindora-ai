import { Bookmark, CheckCircle2, ExternalLink } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { getExternalHostLabel } from '@/features/resources/lib/searchResources';
import type { LearningResource } from '@/features/resources/types/resource';

interface ResourceCardProps {
  resource: LearningResource;
  isSaved: boolean;
  onToggleSave: (resourceId: string) => void;
}

export function ResourceCard({ resource, isSaved, onToggleSave }: ResourceCardProps) {
  const hostLabel = getExternalHostLabel(resource.officialUrl);

  return (
    <Card className="flex flex-col justify-between gap-4 transition-colors hover:border-accent/40">
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge tone="accent">{resource.accessType}</Badge>
            <Badge tone="neutral">{resource.resourceType}</Badge>
          </div>

          <button
            type="button"
            onClick={() => onToggleSave(resource.id)}
            aria-pressed={isSaved}
            aria-label={isSaved ? `Remove ${resource.title} from saved` : `Save ${resource.title}`}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-2.5 py-1 text-xs font-medium transition-colors ${
              isSaved
                ? 'border-accent/40 bg-accent-soft text-accent'
                : 'border-border bg-surface text-text-muted hover:text-text'
            }`}
          >
            <Bookmark
              className={`h-3.5 w-3.5 ${isSaved ? 'fill-current' : ''}`}
              aria-hidden="true"
            />
            <span>{isSaved ? 'Saved' : 'Save'}</span>
          </button>
        </div>

        <div className="space-y-1">
          <div className="text-xs font-medium text-text-muted">
            {resource.provider} · {resource.providerGroup}
          </div>
          <h3 className="text-base font-semibold tracking-tight text-text">{resource.title}</h3>
          <p className="text-sm leading-relaxed text-text-muted">{resource.description}</p>
        </div>

        <dl className="space-y-1.5 border-t border-border pt-3 text-xs text-text-muted">
          <div className="flex flex-wrap gap-1.5">
            <dt className="font-medium text-text">Levels:</dt>
            <dd>{resource.educationLevels.join(', ')}</dd>
          </div>
          {resource.language ? (
            <div className="flex flex-wrap gap-1.5">
              <dt className="font-medium text-text">Language:</dt>
              <dd>{resource.language}</dd>
            </div>
          ) : null}
          <div className="flex flex-wrap gap-1.5">
            <dt className="font-medium text-text">Subjects:</dt>
            <dd>{resource.subjects.join(', ')}</dd>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <dt className="font-medium text-text">Download:</dt>
            <dd>{resource.downloadNote}</dd>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <dt className="font-medium text-text">Licence:</dt>
            <dd>{resource.licenceInfo}</dd>
          </div>
        </dl>
      </div>

      <div className="space-y-2 border-t border-border pt-3">
        <div className="flex items-center justify-between gap-2 text-[11px] text-text-muted">
          <span className="inline-flex items-center gap-1">
            <CheckCircle2 className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            <span>
              {resource.verificationStatus} ({resource.urlScope})
            </span>
          </span>
          <span>Checked {resource.lastChecked}</span>
        </div>

        <a
          href={resource.officialUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex w-full items-center justify-between gap-2 rounded-xl border border-border bg-surface px-3.5 py-2 text-xs font-medium text-text transition-colors hover:border-accent/40 hover:bg-accent-soft hover:text-accent"
        >
          <span>
            {resource.resourceType === 'YouTube Playlist'
              ? `Watch Playlist (${hostLabel})`
              : `Open official provider (${hostLabel})`}
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] text-text-muted">
            <span>Leaves Mindora</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </a>
      </div>
    </Card>
  );
}
