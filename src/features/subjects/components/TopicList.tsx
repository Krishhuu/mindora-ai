import { Check } from 'lucide-react';
import type { Topic } from '@/features/subjects/types/subject';

interface TopicListProps {
  topics: readonly Topic[];
  selectedTopicId: string | null;
  onSelectTopic: (topic: Topic) => void;
}

export function TopicList({ topics, selectedTopicId, onSelectTopic }: TopicListProps) {
  return (
    <div role="list" aria-label="Subject topics" className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {topics.map((topic) => {
        const isSelected = topic.id === selectedTopicId;
        return (
          <div key={topic.id} role="listitem">
            <button
              type="button"
              onClick={() => onSelectTopic(topic)}
              aria-pressed={isSelected}
              className={`flex h-full w-full flex-col justify-between gap-2 rounded-2xl border p-4 text-left transition-colors ${
                isSelected
                  ? 'border-accent bg-accent-soft/60'
                  : 'border-border bg-surface-elevated hover:border-accent/40 hover:bg-surface'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-sm font-semibold text-text">{topic.name}</span>
                {isSelected ? (
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent text-accent-ink">
                    <Check className="h-3 w-3" aria-hidden="true" />
                  </span>
                ) : null}
              </div>
              <p className="text-xs leading-relaxed text-text-muted">{topic.summary}</p>
            </button>
          </div>
        );
      })}
    </div>
  );
}
