export interface CustomSearchPreset {
  id: string;
  label: string;
  arrayInput: string;
  targetInput: string;
}

export const CUSTOM_SEARCH_PRESETS: readonly CustomSearchPreset[] = [
  {
    id: 'curated-example',
    label: 'Example (31 in [3..56])',
    arrayInput: '3, 8, 12, 17, 23, 31, 38, 42, 56',
    targetInput: '31',
  },
  {
    id: 'negatives-duplicates',
    label: 'Negatives & Duplicates',
    arrayInput: '-12, -5, 0, 4, 4, 9, 15, 22',
    targetInput: '4',
  },
];

export type CustomInputValidationResult =
  | {
      ok: true;
      array: number[];
      target: number;
      hasDuplicates: boolean;
    }
  | {
      ok: false;
      error: string;
    };

const INTEGER_PATTERN = /^-?\d+$/;

export function validateCustomSearchInput(
  rawArray: string,
  rawTarget: string,
): CustomInputValidationResult {
  const trimmedArray = rawArray.trim();
  if (!trimmedArray) {
    return {
      ok: false,
      error: 'Please enter a comma-separated sorted array of integers.',
    };
  }

  const trimmedTarget = rawTarget.trim();
  if (!trimmedTarget) {
    return {
      ok: false,
      error: 'Please enter a target integer.',
    };
  }

  if (!INTEGER_PATTERN.test(trimmedTarget)) {
    return {
      ok: false,
      error: 'Target must be a whole integer (e.g. -5, 0, or 31).',
    };
  }

  const target = Number(trimmedTarget);
  if (!Number.isSafeInteger(target)) {
    return {
      ok: false,
      error: 'Target integer is outside the supported safe integer range.',
    };
  }

  const parts = trimmedArray.split(',').map((part) => part.trim());
  const parsed: number[] = [];

  for (const part of parts) {
    if (!part) {
      return {
        ok: false,
        error: 'Remove empty items between commas (e.g. 3, 8, 12).',
      };
    }
    if (!INTEGER_PATTERN.test(part)) {
      return {
        ok: false,
        error: `Invalid value "${part}". Every array item must be a whole integer (e.g. -5, 0, 12).`,
      };
    }
    const num = Number(part);
    if (!Number.isSafeInteger(num)) {
      return {
        ok: false,
        error: `Value "${part}" is outside the supported safe integer range.`,
      };
    }
    parsed.push(num);
  }

  let hasDuplicates = false;
  for (let i = 1; i < parsed.length; i++) {
    const prev = parsed[i - 1]!;
    const curr = parsed[i]!;
    if (curr < prev) {
      return {
        ok: false,
        error: `Array is not sorted: ${curr} appears after ${prev}. Binary Search requires an already sorted ascending array.`,
      };
    }
    if (curr === prev) {
      hasDuplicates = true;
    }
  }

  return {
    ok: true,
    array: parsed,
    target,
    hasDuplicates,
  };
}
