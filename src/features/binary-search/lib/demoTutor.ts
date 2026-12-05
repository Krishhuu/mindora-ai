import type {
  BinarySearchStep,
  BinarySearchTrace,
  DemoTutorLimits,
  SearchDecision,
} from '@/features/binary-search/types/binarySearch';

export const DEMO_TUTOR_LIMITS: DemoTutorLimits = {
  maxTurns: 3,
  maxHints: 2,
  maxClarifications: 1,
};

export const DECISION_LABELS: Record<SearchDecision, string> = {
  'search-right': 'Search right half (low = mid + 1)',
  'search-left': 'Search left half (high = mid - 1)',
  found: 'Target found at mid',
};

export function getStepPrompt(step: BinarySearchStep, target: number): string {
  if (step.decision === 'found') {
    return `Step ${step.stepNumber}: low = ${step.low}, high = ${step.high}, mid = ${step.mid}, array[${step.mid}] = ${step.midValue}. Target ${target} has been found at index ${step.mid}!`;
  }
  return `Step ${step.stepNumber}: low = ${step.low}, high = ${step.high}, mid = ${step.mid}, array[${step.mid}] = ${step.midValue}. Should we search the left half or the right half for ${target}?`;
}

export function getMistakeGuidance(step: BinarySearchStep, target: number): string {
  if (step.midValue < target) {
    return `Not quite: compare array[${step.mid}] (${step.midValue}) with target ${target}. Since ${step.midValue} < ${target}, all elements at or before index ${step.mid} are too small. Try again or request a hint.`;
  }
  if (step.midValue > target) {
    return `Not quite: compare array[${step.mid}] (${step.midValue}) with target ${target}. Since ${step.midValue} > ${target}, all elements at or after index ${step.mid} are too large. Try again or request a hint.`;
  }
  return `Look closely at array[${step.mid}] = ${step.midValue} and target ${target}—they match!`;
}

export function getStepHint(step: BinarySearchStep, target: number): string {
  if (step.midValue < target) {
    return `Hint (Step ${step.stepNumber}): Because the array is sorted ascending and ${step.midValue} < ${target}, the target can only be to the right of index ${step.mid}.`;
  }
  if (step.midValue > target) {
    return `Hint (Step ${step.stepNumber}): Because the array is sorted ascending and ${step.midValue} > ${target}, the target can only be to the left of index ${step.mid}.`;
  }
  return `Hint (Step ${step.stepNumber}): array[${step.mid}] (${step.midValue}) equals target ${target}.`;
}

export function getStepClarification(step: BinarySearchStep, target: number): string {
  const relation =
    step.midValue < target
      ? `${step.midValue} < ${target}`
      : step.midValue > target
        ? `${step.midValue} > ${target}`
        : `${step.midValue} = ${target}`;
  return `Clarification (Step ${step.stepNumber}): mid = Math.floor((${step.low} + ${step.high}) / 2) = ${step.mid}. Comparing array[${step.mid}] with ${target} gives ${relation} within active range [${step.low}..${step.high}].`;
}

export function formatWorkedSolution(trace: BinarySearchTrace): string {
  const lines = trace.steps.map(
    (s) =>
      `Step ${s.stepNumber}: low=${s.low}, high=${s.high}, mid=${s.mid}, array[${s.mid}]=${s.midValue} → ${s.explanation}`,
  );
  const summary = trace.found
    ? `Final result: Found ${trace.target} at index ${trace.foundIndex} after inspecting ${trace.inspectedCount} middle elements.`
    : `Final result: Target ${trace.target} not found after inspecting ${trace.inspectedCount} middle elements.`;
  return `${lines.join('\n')}\n${summary}`;
}
