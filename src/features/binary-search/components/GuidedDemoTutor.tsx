import { CheckCircle2, HelpCircle, Info, Lightbulb, RotateCcw } from 'lucide-react';
import { OrbMark } from '@/components/OrbMark';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { DECISION_LABELS, DEMO_TUTOR_LIMITS } from '@/features/binary-search/lib/demoTutor';
import type {
  BinarySearchStep,
  DemoTutorMessage,
  SearchDecision,
} from '@/features/binary-search/types/binarySearch';

interface GuidedDemoTutorProps {
  currentStep: BinarySearchStep;
  totalSteps: number;
  target: number;
  isCurrentStepSolved: boolean;
  messages: readonly DemoTutorMessage[];
  turnsUsed: number;
  hintsUsed: number;
  clarificationsUsed: number;
  isComplete: boolean;
  onSelectDecision: (decision: SearchDecision) => void;
  onRequestHint: () => void;
  onRequestClarification: () => void;
  onReset: () => void;
  onSwitchToLiveAi?: () => void;
}

const STEP_DECISION_OPTIONS: readonly SearchDecision[] = ['search-left', 'search-right'];

export function GuidedDemoTutor({
  currentStep,
  totalSteps,
  target,
  isCurrentStepSolved,
  messages,
  turnsUsed,
  hintsUsed,
  clarificationsUsed,
  isComplete,
  onSelectDecision,
  onRequestHint,
  onRequestClarification,
  onReset,
  onSwitchToLiveAi,
}: GuidedDemoTutorProps) {
  const turnsRemaining = Math.max(0, DEMO_TUTOR_LIMITS.maxTurns - turnsUsed);
  const hintsRemaining = Math.max(0, DEMO_TUTOR_LIMITS.maxHints - hintsUsed);
  const clarificationsRemaining = Math.max(
    0,
    DEMO_TUTOR_LIMITS.maxClarifications - clarificationsUsed,
  );

  const isTargetFoundStep = currentStep.decision === 'found';
  const canAnswerCurrentStep =
    !isComplete && !isTargetFoundStep && !isCurrentStepSolved && turnsRemaining > 0;

  return (
    <Card className="flex flex-col justify-between gap-4 p-5">
      <div className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-2 border-b border-border pb-3">
          <div className="flex items-center gap-2.5">
            <OrbMark size="sm" />
            <div>
              <h2 className="text-sm font-semibold text-text">Guided Binary Search Tutor</h2>
              <p className="text-[11px] text-text-muted">
                Deterministic local demo guidance (not a live AI model)
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <Badge tone="neutral">Demo Mode</Badge>
            {onSwitchToLiveAi ? (
              <Button variant="secondary" size="sm" onClick={onSwitchToLiveAi}>
                Live Gemini AI
              </Button>
            ) : null}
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
              ? `array[${currentStep.mid}] = ${currentStep.midValue} equals target ${target}. Target found!`
              : `Comparing array[${currentStep.mid}] (${currentStep.midValue}) with target ${target}. Should we search the left half or right half?`}
          </p>
        </div>

        <div
          aria-label="Demo interaction limits"
          className="flex flex-wrap gap-2 text-[11px] text-text-muted"
        >
          <span className="rounded-lg border border-border bg-surface px-2 py-1">
            Turns left: <strong className="text-text">{turnsRemaining}</strong> /{' '}
            {DEMO_TUTOR_LIMITS.maxTurns}
          </span>
          <span className="rounded-lg border border-border bg-surface px-2 py-1">
            Hints left: <strong className="text-text">{hintsRemaining}</strong> /{' '}
            {DEMO_TUTOR_LIMITS.maxHints}
          </span>
          <span className="rounded-lg border border-border bg-surface px-2 py-1">
            Clarifications left: <strong className="text-text">{clarificationsRemaining}</strong> /{' '}
            {DEMO_TUTOR_LIMITS.maxClarifications}
          </span>
        </div>

        <div aria-label="Tutor conversation" className="max-h-72 space-y-2.5 overflow-y-auto pr-1">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`rounded-xl border p-3 text-xs leading-relaxed ${
                msg.sender === 'student'
                  ? 'ml-6 border-accent/40 bg-accent-soft/50 text-text'
                  : msg.kind === 'solution'
                    ? 'border-accent/50 bg-surface text-text'
                    : 'mr-4 border-border bg-surface text-text-muted'
              }`}
            >
              <div className="mb-1 flex items-center justify-between gap-2 text-[10px] font-semibold tracking-wide uppercase">
                <span className={msg.sender === 'student' ? 'text-accent' : 'text-text'}>
                  {msg.sender === 'student' ? 'You' : 'Demo Tutor (Rule-based)'}
                </span>
                <span>{msg.kind}</span>
              </div>
              <p className="whitespace-pre-line text-text">{msg.content}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-3 border-t border-border pt-3">
        {canAnswerCurrentStep ? (
          <>
            <div className="space-y-1.5">
              <div className="text-xs font-medium text-text-muted">
                Step {currentStep.stepNumber}: Which half should we search next?
              </div>
              <div className="flex flex-col gap-1.5">
                {STEP_DECISION_OPTIONS.map((decision) => (
                  <Button
                    key={decision}
                    variant="secondary"
                    size="sm"
                    className="justify-start text-left"
                    onClick={() => onSelectDecision(decision)}
                  >
                    {DECISION_LABELS[decision]}
                  </Button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <Button
                variant="ghost"
                size="sm"
                disabled={hintsRemaining <= 0}
                onClick={onRequestHint}
              >
                <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Request hint ({hintsRemaining})</span>
              </Button>

              <Button
                variant="ghost"
                size="sm"
                disabled={clarificationsRemaining <= 0}
                onClick={onRequestClarification}
              >
                <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Ask clarification ({clarificationsRemaining})</span>
              </Button>
            </div>
          </>
        ) : isCurrentStepSolved && !isComplete && !isTargetFoundStep ? (
          <div className="flex items-center gap-2 rounded-xl border border-border bg-surface p-3 text-xs text-text-muted">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
            <span>Step {currentStep.stepNumber} is already solved. Use Next Step to continue.</span>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-surface p-3">
            <div className="flex items-center gap-2 text-xs text-text-muted">
              <Info className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
              <span>
                {isTargetFoundStep || isComplete
                  ? 'Target found! Review the worked solution above or reset to try again.'
                  : 'Demo turn limit reached. Review the worked solution above or reset to try again.'}
              </span>
            </div>
            <Button variant="secondary" size="sm" onClick={onReset}>
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset demo</span>
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
}
