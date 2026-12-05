import { BookMarked, Plus, Search, Trash2 } from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useLearningSpace } from '@/features/space/hooks/useLearningSpace';
import { SUBJECT_CATALOGUE } from '@/features/subjects/data/subjects';

export function SavedExplanationsPage() {
  const { explanations, saveExplanation, removeExplanation } = useLearningSpace();

  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [topic, setTopic] = useState('');
  const [content, setContent] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('All');

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...explanations]
      .sort((a, b) => b.savedAt.localeCompare(a.savedAt))
      .filter((exp) => {
        if (subjectFilter !== 'All' && exp.subject !== subjectFilter) {
          return false;
        }
        if (!q) return true;
        return (
          exp.title.toLowerCase().includes(q) ||
          exp.topic.toLowerCase().includes(q) ||
          exp.content.toLowerCase().includes(q)
        );
      });
  }, [explanations, searchQuery, subjectFilter]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim() || !content.trim()) {
      setFeedback('Please enter both a title and explanation content.');
      return;
    }
    saveExplanation({ title, content, subject, topic });
    setTitle('');
    setSubject('');
    setTopic('');
    setContent('');
    setFeedback('Explanation saved locally.');
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-lg font-semibold tracking-tight text-text">Saved Explanations</h2>
        <p className="text-xs text-text-muted">
          Direct saving from the AI Tutor will connect here once the tutor is implemented. You can
          manually save an explanation below to organise and test your study space.
        </p>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          <h3 className="text-sm font-medium text-text">Save an explanation manually</h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <label className="space-y-1 text-xs font-medium text-text-muted">
              <span>Title</span>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Binary search invariant"
                className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm text-text"
              />
            </label>

            <label className="space-y-1 text-xs font-medium text-text-muted">
              <span>Subject</span>
              <select
                aria-label="Explanation subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm text-text"
              >
                <option value="">General</option>
                {SUBJECT_CATALOGUE.map((s) => (
                  <option key={s.id} value={s.name}>
                    {s.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1 text-xs font-medium text-text-muted">
              <span>Topic</span>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. Algorithms"
                className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm text-text"
              />
            </label>
          </div>

          <label className="block space-y-1 text-xs font-medium text-text-muted">
            <span>Explanation content</span>
            <textarea
              rows={3}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Paste or write an explanation to keep for revision..."
              className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm text-text"
            />
          </label>

          <div className="flex flex-wrap items-center justify-between gap-3">
            {feedback ? (
              <p role="status" className="text-xs text-accent">
                {feedback}
              </p>
            ) : (
              <span />
            )}
            <Button type="submit" variant="primary" size="sm">
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Save explanation</span>
            </Button>
          </div>
        </form>
      </Card>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="relative">
          <label htmlFor="explanations-search-input" className="sr-only">
            Search saved explanations
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-text-muted"
            aria-hidden="true"
          />
          <input
            id="explanations-search-input"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search saved explanations..."
            className="w-full rounded-xl border border-border bg-surface-elevated py-2 pr-3 pl-10 text-sm text-text"
          />
        </div>

        <select
          aria-label="Filter explanations by subject"
          value={subjectFilter}
          onChange={(e) => setSubjectFilter(e.target.value)}
          className="rounded-xl border border-border bg-surface-elevated px-3 py-2 text-sm text-text"
        >
          <option value="All">All subjects</option>
          {SUBJECT_CATALOGUE.map((s) => (
            <option key={s.id} value={s.name}>
              {s.name}
            </option>
          ))}
        </select>
      </div>

      {filtered.length > 0 ? (
        <ul className="space-y-3">
          {filtered.map((exp) => (
            <li key={exp.id}>
              <Card className="space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-1">
                    <h3 className="text-base font-semibold text-text">{exp.title}</h3>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {exp.subject ? <Badge tone="neutral">{exp.subject}</Badge> : null}
                      {exp.topic ? <Badge tone="accent">{exp.topic}</Badge> : null}
                      <Badge tone="neutral">
                        {exp.sourceType === 'tutor' ? 'AI Tutor' : 'Manual entry'}
                      </Badge>
                      <span className="text-[11px] text-text-muted">
                        Saved {new Date(exp.savedAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label={`Remove ${exp.title}`}
                    onClick={() => removeExplanation(exp.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Remove</span>
                  </Button>
                </div>

                <p className="whitespace-pre-wrap text-sm leading-relaxed text-text-muted">
                  {exp.content}
                </p>
              </Card>
            </li>
          ))}
        </ul>
      ) : (
        <Card className="flex items-start gap-3 py-6">
          <BookMarked className="mt-0.5 h-4 w-4 text-accent" aria-hidden="true" />
          <p className="text-sm text-text-muted">
            {explanations.length === 0
              ? 'No saved explanations yet. AI Tutor integration will enable direct saving later, or you can save one manually above.'
              : 'No saved explanations matched your current search or filter.'}
          </p>
        </Card>
      )}
    </div>
  );
}
