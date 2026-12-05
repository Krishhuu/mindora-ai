import type {
  BinarySearchStep,
  BinarySearchTrace,
  SearchDecision,
} from '@/features/binary-search/types/binarySearch';

export const DEFAULT_BINARY_SEARCH_ARRAY: readonly number[] = [3, 8, 12, 17, 23, 31, 38, 42, 56];
export const DEFAULT_BINARY_SEARCH_TARGET = 31;

/**
 * Computes a deterministic, zero-based Binary Search trace.
 * Uses mid = Math.floor((low + high) / 2).
 */
export function computeBinarySearchTrace(
  array: readonly number[],
  target: number,
): BinarySearchTrace {
  const steps: BinarySearchStep[] = [];
  let low = 0;
  let high = array.length - 1;
  let foundIndex: number | null = null;

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const midValue = array[mid]!;

    let decision: SearchDecision;
    let nextLow = low;
    let nextHigh = high;
    let explanation: string;

    if (midValue === target) {
      decision = 'found';
      foundIndex = mid;
      explanation = `array[${mid}] = ${midValue} matches target ${target}. Search succeeds at index ${mid}.`;
      steps.push({
        stepNumber: steps.length + 1,
        low,
        high,
        mid,
        midValue,
        decision,
        nextLow,
        nextHigh,
        explanation,
      });
      break;
    } else if (midValue < target) {
      decision = 'search-right';
      nextLow = mid + 1;
      explanation = `array[${mid}] = ${midValue} is less than ${target}, so discard indices 0..${mid} and move low to ${nextLow}.`;
    } else {
      decision = 'search-left';
      nextHigh = mid - 1;
      explanation = `array[${mid}] = ${midValue} is greater than ${target}, so discard indices ${mid}..${high} and move high to ${nextHigh}.`;
    }

    steps.push({
      stepNumber: steps.length + 1,
      low,
      high,
      mid,
      midValue,
      decision,
      nextLow,
      nextHigh,
      explanation,
    });

    low = nextLow;
    high = nextHigh;
  }

  return {
    array,
    target,
    steps,
    found: foundIndex !== null,
    foundIndex,
    inspectedCount: steps.length,
  };
}
