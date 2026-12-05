import { AlertCircle, Loader2, RotateCcw, Send, Sparkles } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { OrbMark } from '@/components/OrbMark';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import type { LiveTutorTurn } from '@/features/binary-search/lib/tutorApi';
import type { BinarySearchStep } from '@/features/binary-search/types/binarySearch';

interface LiveGeminiTutorProps {
  currentStep: BinarySearchStep;
  totalSteps: number;
  target: number;
  messages: readonly LiveTutorTurn[];
  isLoading: boolean;
  error: string | null;
  onSendMessage: (message: string) => void;
  onReset: () => void;
  onSwitchToDemo: () => void;
}

export function LiveGeminiTutor({
  currentStep,
  totalSteps,
  target,
  messages,
  isLoading,
  error,
  onSendMessage,
  onReset,
  onSwitchToDemo,
}: LiveGeminiTutorProps) {
  const [draft, setDraft] = useState('');
  const isTargetFoundStep = currentStep.decision === 'found';

  const quickPrompts = [
    `Why is mid = ${currentStep.mid} at Step ${currentStep.stepNumber}?`,
    'Give me a hint for this step',
    'Show a worked solution',
  ];

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || isLoading) {
      return;
    }
    setDraft('');
    onSendMessage(trimmed);
  };

  return (
    <Card className="flex flex-col justify-between gap-4 p-5">
      <div className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-2 border-b border-border pb-3">
          <div className="flex items-center gap-2.5">
            <OrbMark size="sm" />
            <div>
              <h2 className="text-sm font-semibold text-text">Binary Search AI Tutor</h2>
              <p className="text-[11px] text-text-muted">Live Gemini AI via Mindora backend API</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <Badge tone="accent">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              <span>Live Gemini AI</span>
            </Badge>
            <Button variant="ghost" size="sm" onClick={onSwitchToDemo}>
              Demo Mode
            </Button>
          </div>
        </div>

        {/* Synchronised active step banner */}
        <div
          aria-label="Synchronised active step"
          className="rounded-xl border border-border bg-surface p-3 text-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-semibold text-text">
              Synced to Step {currentStep.stepNumber} of {totalSteps}
            </span>
            <span className="font-mono text-[11px] text-accent">
              low={currentStep.low}, high={currentStep.high}, mid={currentStep.mid}, val=
              {currentStep.midValue}
            </span>
          </div>
          <p className="mt-1 text-text-muted">
            {isTargetFoundStep
              ? `array[${currentStep.mid}] = ${currentStep.midValue} equals target ${target}. Ask Gemini any follow-up question!`
              : `Ask Gemini about low, mid, high, why the search range changes, or test your reasoning for Step ${currentStep.stepNumber}.`}
          </p>
        </div>

        <div
          aria-label="Live AI conversation"
          className="max-h-72 space-y-2.5 overflow-y-auto pr-1"
        >
          {messages.length === 0 ? (
            <div className="rounded-xl border border-border bg-surface p-3 text-xs leading-relaxed text-text-muted">
              Ask a question below or pick a quick prompt. Gemini sees your current{' '}
              <code className="font-mono text-text">low</code>,{' '}
              <code className="font-mono text-text">mid</code>, and{' '}
              <code className="font-mono text-text">high</code> pointers and remembers this
              session&apos;s conversation.
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`rounded-xl border p-3 text-xs leading-relaxed ${
                  msg.role === 'student'
                    ? 'ml-6 border-accent/40 bg-accent-soft/50 text-text'
                    : 'mr-4 border-border bg-surface text-text'
                }`}
              >
                <div className="mb-1 flex items-center justify-between gap-2 text-[10px] font-semibold tracking-wide uppercase">
                  <span className={msg.role === 'student' ? 'text-accent' : 'text-text'}>
                    {msg.role === 'student' ? 'You' : 'Gemini Tutor'}
                  </span>
                  {msg.model ? <span className="text-text-muted">{msg.model}</span> : null}
                </div>
                <p className="whitespace-pre-line text-text">{msg.content}</p>
              </div>
            ))
          )}

          {isLoading ? (
            <div
              role="status"
              aria-live="polite"
              className="mr-4 flex items-center gap-2 rounded-xl border border-border bg-surface p-3 text-xs text-text-muted"
            >
              <Loader2 className="h-3.5 w-3.5 animate-spin text-accent" aria-hidden="true" />
              <span>Thinking with Gemini...</span>
            </div>
          ) : null}
        </div>

        {error ? (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-accent/50 bg-accent-soft/40 p-3 text-xs leading-relaxed text-text"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
            <span>{error}</span>
          </div>
        ) : null}
      </div>

      <div className="space-y-3 border-t border-border pt-3">
        <div className="flex flex-wrap gap-1.5">
          {quickPrompts.map((prompt) => (
            <Button
              key={prompt}
              type="button"
              variant="secondary"
              size="sm"
              disabled={isLoading}
              onClick={() => onSendMessage(prompt)}
            >
              {prompt}
            </Button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-2">
          <label className="sr-only" htmlFor="live-gemini-tutor-input">
            Ask the Binary Search AI Tutor
          </label>
          <textarea
            id="live-gemini-tutor-input"
            aria-label="Ask the Binary Search AI Tutor"
            rows={2}
            value={draft}
            disabled={isLoading}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Ask a question about this step, e.g. Why do we move low to mid + 1?"
            className="w-full resize-none rounded-xl border border-border bg-surface px-3 py-2 text-xs text-text placeholder:text-text-muted disabled:opacity-60"
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <Button type="submit" variant="primary" size="sm" disabled={isLoading || !draft.trim()}>
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isLoading ? 'Sending...' : 'Ask AI Tutor'}</span>
            </Button>

            <Button type="button" variant="ghost" size="sm" disabled={isLoading} onClick={onReset}>
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear chat</span>
            </Button>
          </div>
        </form>
      </div>
    </Card>
  );
}
