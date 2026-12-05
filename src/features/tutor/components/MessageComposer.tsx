import { Send, Eraser } from 'lucide-react';
import { useState, type FormEvent, type KeyboardEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { MultimodalControls } from '@/features/tutor/components/MultimodalControls';

interface MessageComposerProps {
  draft: string;
  onDraftChange: (value: string) => void;
  onSend: (content: string) => { ok: true } | { ok: false; error: string };
  disabled?: boolean;
}

export function MessageComposer({
  draft,
  onDraftChange,
  onSend,
  disabled = false,
}: MessageComposerProps) {
  const [error, setError] = useState<string | null>(null);

  const attemptSend = () => {
    if (disabled) return;
    const result = onSend(draft);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setError(null);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    attemptSend();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      attemptSend();
    }
  };

  return (
    <Card className="space-y-3 p-4">
      <form onSubmit={handleSubmit} className="space-y-3">
        <label htmlFor="tutor-composer-input" className="sr-only">
          Ask the AI Tutor a question
        </label>
        <textarea
          id="tutor-composer-input"
          rows={3}
          value={draft}
          disabled={disabled}
          onChange={(e) => {
            onDraftChange(e.target.value);
            if (error) setError(null);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Ask a question, describe a problem, or paste what you are studying (Enter to send, Shift+Enter for new line)..."
          className="w-full resize-y rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-text placeholder:text-text-muted disabled:opacity-60"
        />

        {error ? (
          <p role="alert" className="text-xs text-accent">
            {error}
          </p>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <MultimodalControls />

          <div className="flex items-center gap-2">
            {draft ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  onDraftChange('');
                  setError(null);
                }}
              >
                <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Clear</span>
              </Button>
            ) : null}

            <Button type="submit" variant="primary" size="sm" disabled={disabled}>
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{disabled ? 'Thinking...' : 'Send'}</span>
            </Button>
          </div>
        </div>
      </form>
    </Card>
  );
}
