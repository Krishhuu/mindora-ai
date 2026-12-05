import { AlertCircle, Award, Eye, Loader2, RotateCcw, Send, Sparkles } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { OrbMark } from '@/components/OrbMark';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import {
  LIVE_TUTOR_LIMITS,
  getEffectiveMaxHints,
  type LiveTutorRunState,
} from '@/features/binary-search/lib/liveTutorState';
import type { BinarySearchStep } from '@/features/binary-search/types/binarySearch';

interface LiveGeminiTutorProps {
  currentStep: BinarySearchStep;
  totalSteps: number;
  target: number;
  runState: LiveTutorRunState;
  isLoading: boolean;
  error: string | null;
  onSendMessage: (message: string) => void;
  onShowSolution: () => void;
  onStartNewRun: () => void;
  onSwitchToDemo: () => void;
}

export function LiveGeminiTutor({
  currentStep,
  totalSteps,
  target,
  runState,
  isLoading,
  error,
  onSendMessage,
  onShowSolution,
  onStartNewRun,
  onSwitchToDemo,
}: LiveGeminiTutorProps) {
  const [draft, setDraft] = useState('');

  const turnsRemaining = Math.max(0, LIVE_TUTOR_LIMITS.maxTurns - runState.turnsUsed);
  const effectiveMaxHints = getEffectiveMaxHints(runState.clarificationsUsed);
  const hintsRemaining = Math.max(0, effectiveMaxHints - runState.hintsUsed);
  const clarificationsRemaining = Math.max(
    0,
    LIVE_TUTOR_LIMITS.maxClarifications - runState.clarificationsUsed,
  );
  const canSubmitTurn = !runState.isComplete && turnsRemaining > 0 && !isLoading;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!canSubmitTurn) {
      return;
    }
    const submitted = draft;
    setDraft('');
    onSendMessage(submitted);
  };

  return (
    <Card className="flex flex-col justify-between gap-4 p-5">
      <div className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-2 border-b border-border pb-3">
          <div className="flex items-center gap-2.5">
            <OrbMark size="sm" />
            <div>
              <h2 className="text-sm font-semibold text-text">Binary Search AI Tutor</h2>
              <p className="text-[11px] text-text-muted">Live Gemini AI · Teach, Don&apos;t Tell</p>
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
            Explain how Binary Search finds target {target} in [3, 8, 12, 17, 23, 31, 38, 42, 56]
            using zero-based indexing (low, mid, high, and why halves are discarded).
          </p>
        </div>

        {/* Application-enforced counters */}
        <div
          aria-label="Live AI run limits"
          className="flex flex-wrap gap-2 text-[11px] text-text-muted"
        >
          <span className="rounded-lg border border-border bg-surface px-2 py-1">
            Turns left: <strong className="text-text">{turnsRemaining}</strong> /{' '}
            {LIVE_TUTOR_LIMITS.maxTurns}
          </span>
          <span className="rounded-lg border border-border bg-surface px-2 py-1">
            Hints left: <strong className="text-text">{hintsRemaining}</strong> /{' '}
            {effectiveMaxHints}
          </span>
          <span className="rounded-lg border border-border bg-surface px-2 py-1">
            Clarifications left: <strong className="text-text">{clarificationsRemaining}</strong> /{' '}
            {LIVE_TUTOR_LIMITS.maxClarifications}
          </span>
        </div>

        <div
          aria-label="Live AI conversation"
          className="max-h-72 space-y-2.5 overflow-y-auto pr-1"
        >
          {runState.messages.length === 0 ? (
            <div className="rounded-xl border border-border bg-surface p-3 text-xs leading-relaxed text-text-muted">
              Submit your Binary Search trace or explanation below (up to 3 turns). Every submitted
              message uses 1 turn.
            </div>
          ) : (
            runState.messages.map((msg) => (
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
              <span>Assessing with Gemini...</span>
            </div>
          ) : null}
        </div>

        {runState.summary ? (
          <div
            aria-label="Understanding Summary"
            className="space-y-2 rounded-xl border border-accent/50 bg-accent-soft/30 p-3.5 text-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-semibold text-text">
                <Award className="h-4 w-4 text-accent" aria-hidden="true" />
                <span>Understanding Summary</span>
              </span>
              <Badge tone="accent">{runState.summary.level}</Badge>
            </div>
            <p className="text-text-muted">
              <strong className="text-text">Evidence:</strong> {runState.summary.evidence}
            </p>
            <p className="text-text-muted">
              <strong className="text-text">Next step:</strong> {runState.summary.nextStep}
            </p>
          </div>
        ) : null}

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
        {!runState.isComplete && turnsRemaining > 0 ? (
          <form onSubmit={handleSubmit} className="space-y-2">
            <label className="sr-only" htmlFor="live-gemini-tutor-input">
              Ask or answer the Binary Search AI Tutor
            </label>
            <textarea
              id="live-gemini-tutor-input"
              aria-label="Ask or answer the Binary Search AI Tutor"
              rows={2}
              value={draft}
              disabled={isLoading}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Enter your Binary Search trace (initial low/high, mids 4→6→5, values 23→38→31, final index 5)..."
              className="w-full resize-none rounded-xl border border-border bg-surface px-3 py-2 text-xs text-text placeholder:text-text-muted disabled:opacity-60"
            />

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Button type="submit" variant="primary" size="sm" disabled={!canSubmitTurn}>
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isLoading ? 'Sending...' : 'Submit Turn'}</span>
                </Button>

                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={isLoading}
                  onClick={onShowSolution}
                >
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Show Solution</span>
                </Button>
              </div>

              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={isLoading}
                onClick={() => {
                  setDraft('');
                  onStartNewRun();
                }}
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Start New Run</span>
              </Button>
            </div>
          </form>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-text-muted">
              Run complete. Start a new run to try again.
            </span>
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => {
                setDraft('');
                onStartNewRun();
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Start New Run</span>
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
}
