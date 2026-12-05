import { CheckCircle2, ChevronLeft, ChevronRight, RotateCcw, SearchX } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import type { BinarySearchStep } from '@/features/binary-search/types/binarySearch';

interface ArrayVisualiserProps {
  array: readonly number[];
  target: number;
  steps: readonly BinarySearchStep[];
  currentStepIndex: number;
  onPreviousStep: () => void;
  onNextStep: () => void;
  onReset: () => void;
  onNewSearch?: () => void;
  showComplexityOnFinish?: boolean;
}

export function ArrayVisualiser({
  array,
  target,
  steps,
  currentStepIndex,
  onPreviousStep,
  onNextStep,
  onReset,
  onNewSearch,
  showComplexityOnFinish = false,
}: ArrayVisualiserProps) {
  const step = steps[currentStepIndex];

  if (!step) {
    return (
      <Card>
        <p className="text-sm text-text-muted">No steps available for an empty array.</p>
      </Card>
    );
  }

  const isFirst = currentStepIndex === 0;
  const isLast = currentStepIndex >= steps.length - 1;
  const isFound = step.decision === 'found';
  const isNotFoundFinished = isLast && !isFound;

  return (
    <Card className="space-y-6 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="accent">
              Step {step.stepNumber} of {steps.length}
            </Badge>
            <Badge tone="neutral">Target: {target}</Badge>
            <Badge tone="neutral">Zero-based index</Badge>
          </div>
          <h2 className="text-base font-semibold text-text">Array Search Range</h2>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs">
          <span className="rounded-lg border border-border bg-surface px-2.5 py-1 text-text">
            low = {step.low}
          </span>
          <span className="rounded-lg border border-border bg-surface px-2.5 py-1 text-text">
            mid = {step.mid}
          </span>
          <span className="rounded-lg border border-border bg-surface px-2.5 py-1 text-text">
            high = {step.high}
          </span>
          <span className="rounded-lg border border-accent/40 bg-accent-soft px-2.5 py-1 font-semibold text-accent">
            array[{step.mid}] = {step.midValue}
          </span>
        </div>
      </div>

      {/* Array cells */}
      <div
        role="list"
        aria-label="Binary search array"
        className="grid grid-cols-3 gap-2.5 sm:grid-cols-5 lg:grid-cols-9"
      >
        {array.map((value, index) => {
          const isEliminated = index < step.low || index > step.high;
          const isMid = index === step.mid;
          const isLow = index === step.low;
          const isHigh = index === step.high;

          const pointers: Array<{ key: string; short: string; full: string; isMidPtr: boolean }> =
            [];
          if (isLow) pointers.push({ key: 'low', short: 'L', full: 'low', isMidPtr: false });
          if (isMid) pointers.push({ key: 'mid', short: 'M', full: 'mid', isMidPtr: true });
          if (isHigh) pointers.push({ key: 'high', short: 'H', full: 'high', isMidPtr: false });

          const useCompact = pointers.length >= 2;

          return (
            <div
              key={`${index}-${value}`}
              role="listitem"
              aria-label={`Index ${index}, value ${value}${isMid ? ', current mid' : ''}${isEliminated ? ', eliminated' : ''}`}
              className={`flex flex-col items-center justify-between gap-1.5 rounded-2xl border px-2 py-2.5 transition-all duration-200 motion-reduce:transition-none ${
                isEliminated
                  ? 'border-border/50 bg-surface/35 opacity-45'
                  : isMid && isFound
                    ? 'scale-[1.03] border-accent bg-accent text-accent-ink shadow-sm'
                    : isMid
                      ? 'scale-[1.03] border-accent bg-accent-soft text-text shadow-xs'
                      : 'border-border bg-surface-elevated text-text'
              }`}
            >
              <span
                className={`font-mono text-[10px] ${
                  isMid && isFound ? 'text-accent-ink/80' : 'text-text-muted'
                }`}
              >
                [{index}]
              </span>

              <span
                className={`text-lg font-semibold tabular-nums ${
                  isEliminated ? 'line-through decoration-text-muted/70' : ''
                }`}
              >
                {value}
              </span>

              <div
                className="flex min-h-5 items-center justify-center gap-0.5"
                title={pointers.map((p) => p.full).join(', ') || undefined}
              >
                {pointers.map((ptr) => (
                  <span
                    key={ptr.key}
                    className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] leading-none font-semibold ${
                      isMid && isFound
                        ? 'bg-accent-ink/20 text-accent-ink'
                        : ptr.isMidPtr
                          ? 'bg-accent text-accent-ink'
                          : 'bg-surface text-text-muted'
                    }`}
                  >
                    {useCompact ? ptr.short : ptr.full}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Transition explanation / result state */}
      <div
        className={`rounded-2xl border p-4 transition-colors duration-200 ${
          isFound ? 'border-accent/60 bg-accent-soft/60' : 'border-border bg-surface'
        }`}
      >
        {isFound ? (
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
            <div className="space-y-1">
              <div className="text-sm font-semibold text-text">
                Success: Target {target} found at index {step.mid} ({step.stepNumber}{' '}
                {step.stepNumber === 1 ? 'middle element' : 'middle elements'} inspected)
              </div>
              <p className="text-xs leading-relaxed text-text-muted">{step.explanation}</p>
            </div>
          </div>
        ) : isNotFoundFinished ? (
          <div className="flex items-start gap-3">
            <SearchX className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
            <div className="space-y-1">
              <div className="text-sm font-semibold text-text">
                Target {target} not found ({step.stepNumber}{' '}
                {step.stepNumber === 1 ? 'middle element' : 'middle elements'} inspected)
              </div>
              <p className="text-xs leading-relaxed text-text-muted">
                {step.explanation} The next search range has{' '}
                <code className="font-mono text-text">
                  low ({step.nextLow}) &gt; high ({step.nextHigh})
                </code>
                , so {target} is not in this array.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-1">
            <div className="text-xs font-semibold tracking-wide text-text-muted uppercase">
              Step {step.stepNumber} · Why mid = {step.mid}?
            </div>
            <p className="text-sm leading-relaxed text-text">
              <span className="font-mono text-xs text-accent">
                Math.floor(({step.low} + {step.high}) / 2) = {step.mid}
              </span>{' '}
              — {step.explanation}
            </p>
          </div>
        )}
      </div>

      {showComplexityOnFinish && isLast ? (
        <div
          aria-label="Algorithm complexity"
          className="grid grid-cols-1 gap-3 rounded-2xl border border-border bg-surface/60 p-4 sm:grid-cols-2"
        >
          <div className="space-y-1">
            <div className="text-xs font-semibold text-text">
              Time Complexity: <code className="font-mono text-accent">O(log n)</code>
            </div>
            <p className="text-xs leading-relaxed text-text-muted">
              Every comparison eliminates roughly half of the remaining elements, so even large
              sorted arrays take only a handful of steps.
            </p>
          </div>
          <div className="space-y-1">
            <div className="text-xs font-semibold text-text">
              Auxiliary Space: <code className="font-mono text-accent">O(1)</code>
            </div>
            <p className="text-xs leading-relaxed text-text-muted">
              Iterative Binary Search only tracks a few pointer variables (
              <code className="font-mono text-text">low</code>,{' '}
              <code className="font-mono text-text">mid</code>,{' '}
              <code className="font-mono text-text">high</code>) regardless of array size.
            </p>
          </div>
        </div>
      ) : null}

      {/* Navigation controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={onPreviousStep} disabled={isFirst}>
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Previous Step</span>
          </Button>

          <Button variant="primary" size="sm" onClick={onNextStep} disabled={isLast}>
            <span>Next Step</span>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={onReset}>
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </Button>
          {onNewSearch ? (
            <Button variant="secondary" size="sm" onClick={onNewSearch}>
              New Search
            </Button>
          ) : null}
        </div>
      </div>
    </Card>
  );
}
