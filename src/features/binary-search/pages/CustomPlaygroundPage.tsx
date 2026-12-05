import { AlertCircle, Info, Play, SlidersHorizontal } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ArrayVisualiser } from '@/features/binary-search/components/ArrayVisualiser';
import { BinarySearchModeTabs } from '@/features/binary-search/components/BinarySearchModeTabs';
import { computeBinarySearchTrace } from '@/features/binary-search/lib/binarySearch';
import {
  CUSTOM_SEARCH_PRESETS,
  validateCustomSearchInput,
} from '@/features/binary-search/lib/validateCustomInput';
import type { BinarySearchTrace } from '@/features/binary-search/types/binarySearch';

interface ActiveCustomRun {
  trace: BinarySearchTrace;
  hasDuplicates: boolean;
}

export function CustomPlaygroundPage() {
  const [arrayInput, setArrayInput] = useState(CUSTOM_SEARCH_PRESETS[0]!.arrayInput);
  const [targetInput, setTargetInput] = useState(CUSTOM_SEARCH_PRESETS[0]!.targetInput);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [activeRun, setActiveRun] = useState<ActiveCustomRun | null>(null);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  const handleLoadPreset = (presetArray: string, presetTarget: string) => {
    setArrayInput(presetArray);
    setTargetInput(presetTarget);
    setValidationError(null);
  };

  const handleStartSearch = (event: FormEvent) => {
    event.preventDefault();
    const result = validateCustomSearchInput(arrayInput, targetInput);
    if (!result.ok) {
      setValidationError(result.error);
      setActiveRun(null);
      return;
    }

    const trace = computeBinarySearchTrace(result.array, result.target);
    setValidationError(null);
    setActiveRun({ trace, hasDuplicates: result.hasDuplicates });
    setCurrentStepIndex(0);
  };

  const handleNewSearch = () => {
    setActiveRun(null);
    setCurrentStepIndex(0);
    setValidationError(null);
  };

  return (
    <div className="space-y-6">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="accent">
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Custom Playground</span>
          </Badge>
          <Badge tone="neutral">Deterministic local engine</Badge>
        </div>

        <h1 className="text-2xl font-semibold tracking-tight text-text sm:text-3xl">
          Custom Binary Search Playground
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-text-muted sm:text-base">
          Experiment with your own ascending sorted integer array and target value. Step through
          every comparison, inspect pointer updates, and review time and space complexity.
        </p>

        <BinarySearchModeTabs />
      </header>

      {!activeRun ? (
        <Card className="max-w-3xl space-y-5 p-6">
          <div className="space-y-2">
            <div className="text-xs font-medium text-text-muted">Quick presets</div>
            <div className="flex flex-wrap gap-2">
              {CUSTOM_SEARCH_PRESETS.map((preset) => (
                <Button
                  key={preset.id}
                  variant="secondary"
                  size="sm"
                  onClick={() => handleLoadPreset(preset.arrayInput, preset.targetInput)}
                >
                  {preset.label}
                </Button>
              ))}
            </div>
          </div>

          <form onSubmit={handleStartSearch} className="space-y-4">
            <label className="block space-y-1.5 text-xs font-medium text-text-muted">
              <span>Sorted integer array (comma-separated, ascending)</span>
              <input
                type="text"
                aria-label="Sorted integer array"
                value={arrayInput}
                onChange={(e) => {
                  setArrayInput(e.target.value);
                  if (validationError) setValidationError(null);
                }}
                placeholder="e.g. 3, 8, 12, 17, 23, 31, 38, 42, 56"
                className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 font-mono text-sm text-text placeholder:text-text-muted"
              />
            </label>

            <label className="block max-w-xs space-y-1.5 text-xs font-medium text-text-muted">
              <span>Target integer</span>
              <input
                type="text"
                aria-label="Target integer"
                value={targetInput}
                onChange={(e) => {
                  setTargetInput(e.target.value);
                  if (validationError) setValidationError(null);
                }}
                placeholder="e.g. 31"
                className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 font-mono text-sm text-text placeholder:text-text-muted"
              />
            </label>

            {validationError ? (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-accent/50 bg-accent-soft/50 p-3 text-xs leading-relaxed text-text"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                <span>{validationError}</span>
              </div>
            ) : null}

            <div className="pt-1">
              <Button type="submit" variant="primary" size="md">
                <Play className="h-4 w-4" aria-hidden="true" />
                <span>Start Visualisation</span>
              </Button>
            </div>
          </form>
        </Card>
      ) : (
        <div className="space-y-4">
          {activeRun.hasDuplicates ? (
            <Card className="flex items-start gap-2.5 p-4 text-xs text-text-muted">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
              <span>
                This array contains duplicate values. Standard Binary Search returns a valid
                matching index, which may not be the first occurrence.
              </span>
            </Card>
          ) : null}

          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <ArrayVisualiser
                array={activeRun.trace.array}
                target={activeRun.trace.target}
                steps={activeRun.trace.steps}
                currentStepIndex={currentStepIndex}
                onPreviousStep={() => setCurrentStepIndex((prev) => Math.max(0, prev - 1))}
                onNextStep={() =>
                  setCurrentStepIndex((prev) =>
                    Math.min(activeRun.trace.steps.length - 1, prev + 1),
                  )
                }
                onReset={() => setCurrentStepIndex(0)}
                onNewSearch={handleNewSearch}
                showComplexityOnFinish
              />
            </div>

            <Card className="space-y-4 p-5 lg:col-span-4">
              <div className="space-y-1 border-b border-border pb-3">
                <h2 className="text-sm font-semibold text-text">Step-by-step Trace</h2>
                <p className="text-[11px] text-text-muted">
                  Deterministic local calculation (not live AI)
                </p>
              </div>

              <div className="flex items-center justify-between text-xs text-text-muted">
                <span>Current iteration</span>
                <span className="font-mono font-semibold text-text">
                  {currentStepIndex + 1} / {activeRun.trace.steps.length}
                </span>
              </div>

              <ol className="space-y-2" aria-label="Binary search trace log">
                {activeRun.trace.steps.slice(0, currentStepIndex + 1).map((step, idx) => (
                  <li
                    key={step.stepNumber}
                    className={`rounded-xl border p-2.5 text-xs ${
                      idx === currentStepIndex
                        ? 'border-accent/50 bg-accent-soft/40 text-text'
                        : 'border-border bg-surface text-text-muted'
                    }`}
                  >
                    <div className="font-mono text-[11px] font-semibold text-text">
                      Step {step.stepNumber}: low={step.low}, high={step.high}, mid={step.mid} (
                      {step.midValue})
                    </div>
                    <p className="mt-1 leading-relaxed">{step.explanation}</p>
                  </li>
                ))}
              </ol>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
