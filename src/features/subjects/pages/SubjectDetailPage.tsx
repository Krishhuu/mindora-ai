import { ArrowLeft, ArrowRight, MessageSquare } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { SubjectIcon } from '@/features/subjects/components/SubjectIcon';
import { TopicList } from '@/features/subjects/components/TopicList';
import { buildTutorTopicPath, getSubjectById } from '@/features/subjects/lib/searchSubjects';
import type { Topic } from '@/features/subjects/types/subject';

export function SubjectDetailPage() {
  const { subjectId } = useParams<{ subjectId: string }>();
  const subject = getSubjectById(subjectId);
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);

  if (!subject) {
    return (
      <div className="space-y-4">
        <Link
          to="/workspace/subjects"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-text-muted transition-colors hover:text-text"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Subjects</span>
        </Link>

        <Card className="space-y-2">
          <h1 className="text-xl font-semibold text-text">Subject not found</h1>
          <p className="text-sm text-text-muted">
            The requested subject could not be found in the current starter catalogue.
          </p>
        </Card>
      </div>
    );
  }

  const selectedTopic: Topic | undefined = subject.topics.find(
    (topic) => topic.id === selectedTopicId,
  );
  const tutorPath = buildTutorTopicPath(subject, selectedTopic);

  const handleSelectTopic = (topic: Topic) => {
    setSelectedTopicId((current) => (current === topic.id ? null : topic.id));
  };

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <Link
          to="/workspace/subjects"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-text-muted transition-colors hover:text-text"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Subjects</span>
        </Link>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-accent">
              <SubjectIcon icon={subject.icon} className="h-6 w-6" />
            </span>
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-semibold tracking-tight text-text sm:text-3xl">
                  {subject.name}
                </h1>
                <Badge tone="neutral">{subject.category}</Badge>
              </div>
              <p className="max-w-2xl text-sm leading-relaxed text-text-muted sm:text-base">
                {subject.description}
              </p>
            </div>
          </div>
        </div>
      </div>

      <section aria-labelledby="topics-heading" className="space-y-4">
        <div className="space-y-1">
          <h2 id="topics-heading" className="text-lg font-semibold tracking-tight text-text">
            Starter topics
          </h2>
          <p className="text-sm text-text-muted">
            Select a topic to focus on, or open the AI Tutor with the subject as a whole.
          </p>
        </div>

        <TopicList
          topics={subject.topics}
          selectedTopicId={selectedTopicId}
          onSelectTopic={handleSelectTopic}
        />
      </section>

      <Card className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-sm font-medium text-text">
            <MessageSquare className="h-4 w-4 text-accent" aria-hidden="true" />
            <span>
              {selectedTopic ? `Selected topic: ${selectedTopic.name}` : `Subject: ${subject.name}`}
            </span>
          </div>
          <p className="text-xs text-text-muted">
            {selectedTopic
              ? selectedTopic.summary
              : 'Select any topic above to narrow your focus, or open the AI Tutor directly.'}
          </p>
        </div>

        <Link
          to={tutorPath}
          className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-medium text-accent-ink transition-opacity hover:opacity-90"
        >
          <span>Learn with AI Tutor</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </Card>
    </div>
  );
}
