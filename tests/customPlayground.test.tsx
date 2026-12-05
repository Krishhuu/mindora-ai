import { fireEvent, render, screen, within } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ThemeProvider } from '@/app/ThemeProvider';
import { appRoutes } from '@/app/router';
import { validateCustomSearchInput } from '@/features/binary-search/lib/validateCustomInput';

function renderPlaygroundRoute() {
  const router = createMemoryRouter(appRoutes, {
    initialEntries: ['/workspace/binary-search/playground'],
  });

  return render(
    <ThemeProvider>
      <RouterProvider router={router} />
    </ThemeProvider>,
  );
}

describe('validateCustomSearchInput', () => {
  it('accepts valid ascending arrays, negatives, duplicates, and single-element arrays', () => {
    expect(validateCustomSearchInput('3, 8, 12, 17, 23, 31, 38, 42, 56', '31')).toEqual({
      ok: true,
      array: [3, 8, 12, 17, 23, 31, 38, 42, 56],
      target: 31,
      hasDuplicates: false,
    });

    expect(validateCustomSearchInput('-12, -5, 0, 4, 4, 9, 15, 22', '4')).toEqual({
      ok: true,
      array: [-12, -5, 0, 4, 4, 9, 15, 22],
      target: 4,
      hasDuplicates: true,
    });

    expect(validateCustomSearchInput('42', '42')).toEqual({
      ok: true,
      array: [42],
      target: 42,
      hasDuplicates: false,
    });
  });

  it('rejects empty array, missing target, invalid integers, and unsorted arrays', () => {
    const emptyArr = validateCustomSearchInput('   ', '31');
    expect(emptyArr.ok).toBe(false);

    const trailingComma = validateCustomSearchInput('1, 2, , 4', '2');
    expect(trailingComma.ok).toBe(false);

    const missingTarget = validateCustomSearchInput('1, 2, 3', ' ');
    expect(missingTarget.ok).toBe(false);

    const nonIntArray = validateCustomSearchInput('1, 2.5, 3', '2');
    expect(nonIntArray.ok).toBe(false);

    const nonIntTarget = validateCustomSearchInput('1, 2, 3', 'abc');
    expect(nonIntTarget.ok).toBe(false);

    const unsorted = validateCustomSearchInput('3, 12, 8, 17', '8');
    expect(unsorted.ok).toBe(false);
    if (!unsorted.ok) {
      expect(unsorted.error).toContain('sorted ascending array');
    }
  });
});

describe('CustomPlaygroundPage UI & flows', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
  });

  it('validates invalid input and shows an accessible alert without starting', () => {
    renderPlaygroundRoute();

    const arrayInput = screen.getByLabelText('Sorted integer array');
    const targetInput = screen.getByLabelText('Target integer');

    fireEvent.change(arrayInput, { target: { value: '10, 5, 20' } });
    fireEvent.change(targetInput, { target: { value: '5' } });
    fireEvent.click(screen.getByRole('button', { name: /Start Visualisation/i }));

    expect(screen.getByRole('alert')).toHaveTextContent(/sorted ascending array/i);
    expect(screen.queryByRole('button', { name: /Next Step/i })).not.toBeInTheDocument();
  });

  it('runs a successful search with presets, navigation, trace log, and complexity summary', () => {
    renderPlaygroundRoute();

    fireEvent.click(screen.getByRole('button', { name: 'Example (31 in [3..56])' }));
    fireEvent.click(screen.getByRole('button', { name: /Start Visualisation/i }));

    expect(screen.getByText('1 / 3')).toBeInTheDocument();
    expect(screen.queryByLabelText('Algorithm complexity')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Next Step/i }));
    expect(screen.getByText('2 / 3')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Next Step/i }));
    expect(screen.getByText('3 / 3')).toBeInTheDocument();
    expect(
      screen.getByText(/Success: Target 31 found at index 5 \(3 middle elements inspected\)/i),
    ).toBeInTheDocument();

    const complexity = screen.getByLabelText('Algorithm complexity');
    expect(within(complexity).getByText('O(log n)')).toBeInTheDocument();
    expect(within(complexity).getByText('O(1)')).toBeInTheDocument();

    const traceLog = screen.getByLabelText('Binary search trace log');
    expect(within(traceLog).getAllByRole('listitem')).toHaveLength(3);

    fireEvent.click(screen.getByRole('button', { name: /Previous Step/i }));
    expect(screen.getByText('2 / 3')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Reset/i }));
    expect(screen.getByText('1 / 3')).toBeInTheDocument();
  });

  it('handles duplicates notice, target-not-found state, and New Search reset', () => {
    renderPlaygroundRoute();

    fireEvent.click(screen.getByRole('button', { name: 'Negatives & Duplicates' }));
    fireEvent.change(screen.getByLabelText('Target integer'), { target: { value: '7' } });
    fireEvent.click(screen.getByRole('button', { name: /Start Visualisation/i }));

    expect(screen.getByText(/array contains duplicate values/i)).toBeInTheDocument();

    // Step through until finished
    const nextButton = screen.getByRole('button', { name: /Next Step/i });
    while (!nextButton.hasAttribute('disabled')) {
      fireEvent.click(nextButton);
    }

    expect(screen.getByText(/Target 7 not found/i)).toBeInTheDocument();
    expect(screen.getByLabelText('Algorithm complexity')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'New Search' }));
    expect(screen.getByRole('button', { name: /Start Visualisation/i })).toBeInTheDocument();
  });
});
