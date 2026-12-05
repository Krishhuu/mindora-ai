import { Sparkles } from 'lucide-react';
import { OrbMark } from '@/components/OrbMark';
import { Card } from '@/components/ui/Card';
import { STARTER_PROMPTS } from '@/features/tutor/data/tutorModes';
import type { StarterPrompt } from '@/features/tutor/types/tutor';

interface TutorWelcomeProps {
  onSelectPrompt: (starter: StarterPrompt) => void;
}

export function TutorWelcome({ onSelectPrompt }: TutorWelcomeProps) {
  return (
    <Card className="space-y-5 p-6">
      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
        <OrbMark size="lg" />
        <div className="space-y-1.5">
          <h2 className="text-lg font-semibold tracking-tight text-text">
            Start a guided study session
          </h2>
          <p className="max-w-xl text-sm leading-relaxed text-text-muted">
            Choose a teaching mode and learning context, or pick a starter prompt below to populate
            your question. Live AI responses will be enabled once the server-side AI gateway is
            connected.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {STARTER_PROMPTS.map((starter) => (
          <button
            key={starter.id}
            type="button"
            onClick={() => onSelectPrompt(starter)}
            className="flex items-start gap-2.5 rounded-xl border border-border bg-surface p-3 text-left transition-colors hover:border-accent/40 hover:bg-surface-elevated"
          >
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
            <div className="space-y-0.5">
              <div className="text-xs font-semibold text-text">{starter.label}</div>
              <div className="text-xs text-text-muted">{starter.prompt}</div>
            </div>
          </button>
        ))}
      </div>
    </Card>
  );
}
