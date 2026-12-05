import { fireEvent, render, screen, within } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ThemeProvider } from '@/app/ThemeProvider';
import { appRoutes } from '@/app/router';
import {
  DEFAULT_BINARY_SEARCH_ARRAY,
  DEFAULT_BINARY_SEARCH_TARGET,
  computeBinarySearchTrace,
} from '@/features/binary-search/lib/binarySearch';

function renderBinarySearchRoute() {
  const router = createMemoryRouter(appRoutes, {
    initialEntries: ['/workspace/binary-search'],
  });

  return render(
    <ThemeProvider>
      <RouterProvider router={router} />
    </ThemeProvider>,
  );
}

describe('computeBinarySearchTrace', () => {
  it('produces the exact 3-step trace for finding 31 in [3, 8, 12, 17, 23, 31, 38, 42, 56]', () => {
    const trace = computeBinarySearchTrace(
      DEFAULT_BINARY_SEARCH_ARRAY,
      DEFAULT_BINARY_SEARCH_TARGET,
    );

    expect(trace.found).toBe(true);
    expect(trace.foundIndex).toBe(5);
    expect(trace.inspectedCount).toBe(3);

    expect(trace.steps).toHaveLength(3);
    expect(trace.steps[0]).toMatchObject({
      stepNumber: 1,
      low: 0,
      high: 8,
      mid: 4,
      midValue: 23,
      decision: 'search-right',
    });
    expect(trace.steps[1]).toMatchObject({
      stepNumber: 2,
      low: 5,
      high: 8,
      mid: 6,
      midValue: 38,
      decision: 'search-left',
    });
    expect(trace.steps[2]).toMatchObject({
      stepNumber: 3,
      low: 5,
      high: 5,
      mid: 5,
      midValue: 31,
      decision: 'found',
    });
  });

  it('handles target not found and boundary cases', () => {
    const miss = computeBinarySearchTrace(DEFAULT_BINARY_SEARCH_ARRAY, 25);
    expect(miss.found).toBe(false);
    expect(miss.foundIndex).toBeNull();

    expect(computeBinarySearchTrace([], 31).steps).toHaveLength(0);
    expect(computeBinarySearchTrace([31], 31).foundIndex).toBe(0);
    expect(computeBinarySearchTrace([10], 31).found).toBe(false);
    expect(computeBinarySearchTrace(DEFAULT_BINARY_SEARCH_ARRAY, 3).foundIndex).toBe(0);
    expect(computeBinarySearchTrace(DEFAULT_BINARY_SEARCH_ARRAY, 56).foundIndex).toBe(8);
  });
});

describe('BinarySearchTutorPage synchronisation & UI', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
  });

  it('synchronises the tutor with Previous Step, Next Step, and Reset without consuming turns or hints', () => {
    renderBinarySearchRoute();

    const syncBanner = screen.getByLabelText('Synchronised active step');
    expect(within(syncBanner).getByText('Synced to Step 1 of 3')).toBeInTheDocument();
    expect(within(syncBanner).getByText('low=0, high=8, mid=4, val=23')).toBeInTheDocument();

    const prevBtn = screen.getByRole('button', { name: /Previous Step/i });
    const nextBtn = screen.getByRole('button', { name: /Next Step/i });
    expect(prevBtn).toBeDisabled();

    // Advance to Step 2 via Next Step
    fireEvent.click(nextBtn);
    expect(screen.getByText('Step 2 of 3')).toBeInTheDocument();
    expect(within(syncBanner).getByText('Synced to Step 2 of 3')).toBeInTheDocument();
    expect(within(syncBanner).getByText('low=5, high=8, mid=6, val=38')).toBeInTheDocument();
    // Limits untouched
    expect(screen.getByRole('button', { name: /Request hint \(2\)/i })).toBeEnabled();
    expect(screen.getByRole('button', { name: /Ask clarification \(1\)/i })).toBeEnabled();

    // Advance to Step 3 via Next Step
    fireEvent.click(nextBtn);
    expect(screen.getByText('Step 3 of 3')).toBeInTheDocument();
    expect(within(syncBanner).getByText('Synced to Step 3 of 3')).toBeInTheDocument();
    expect(within(syncBanner).getByText('low=5, high=5, mid=5, val=31')).toBeInTheDocument();
    expect(
      screen.getByText(/Success: Target 31 found at index 5 \(3 middle elements inspected\)/i),
    ).toBeInTheDocument();
    expect(nextBtn).toBeDisabled();

    // Go back to Step 2
    fireEvent.click(prevBtn);
    expect(within(syncBanner).getByText('Synced to Step 2 of 3')).toBeInTheDocument();

    // Reset restores Step 1 and initial state
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(within(syncBanner).getByText('Synced to Step 1 of 3')).toBeInTheDocument();
    expect(screen.getByText('Step 1 of 3')).toBeInTheDocument();
  });

  it('guides the student through Step 1 -> Step 2 -> Step 3 success and prevents stale step re-answering', () => {
    renderBinarySearchRoute();

    const syncBanner = screen.getByLabelText('Synchronised active step');

    // Step 1: correct answer -> Search right half
    fireEvent.click(screen.getByRole('button', { name: /Search right half/i }));
    expect(within(syncBanner).getByText('Synced to Step 2 of 3')).toBeInTheDocument();

    // Navigate back to Step 1 to verify stale answer prevention
    fireEvent.click(screen.getByRole('button', { name: /Previous Step/i }));
    expect(within(syncBanner).getByText('Synced to Step 1 of 3')).toBeInTheDocument();
    expect(
      screen.getByText('Step 1 is already solved. Use Next Step to continue.'),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Search right half/i })).not.toBeInTheDocument();

    // Return to Step 2 and answer Search left half -> completes on Step 3
    fireEvent.click(screen.getByRole('button', { name: /Next Step/i }));
    fireEvent.click(screen.getByRole('button', { name: /Search left half/i }));

    expect(within(syncBanner).getByText('Synced to Step 3 of 3')).toBeInTheDocument();
    expect(
      screen.getByText(/Final result: Found 31 at index 5 after inspecting 3 middle elements\./i),
    ).toBeInTheDocument();
    expect(window.localStorage.length).toBe(0);
  });

  it('provides step-specific hints, clarifications, mistake guidance, and enforces 3/2/1 limits', () => {
    renderBinarySearchRoute();

    // Hint on Step 1
    fireEvent.click(screen.getByRole('button', { name: /Request hint \(2\)/i }));
    expect(screen.getByText(/Hint \(Step 1\):/i)).toBeInTheDocument();

    // Clarification on Step 1
    fireEvent.click(screen.getByRole('button', { name: /Ask clarification \(1\)/i }));
    expect(screen.getByText(/Clarification \(Step 1\):/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Ask clarification \(0\)/i })).toBeDisabled();

    // Wrong answer on Step 1 explains misconception without revealing full solution
    fireEvent.click(screen.getByRole('button', { name: /Search left half/i }));
    expect(
      screen.getByText(/Not quite: compare array\[4\] \(23\) with target 31/i),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Final result:/i)).not.toBeInTheDocument();

    // Advance to Step 2 and request second hint (now Step 2 specific)
    fireEvent.click(screen.getByRole('button', { name: /Next Step/i }));
    fireEvent.click(screen.getByRole('button', { name: /Request hint \(1\)/i }));
    expect(screen.getByText(/Hint \(Step 2\):/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Request hint \(0\)/i })).toBeDisabled();

    // Exhaust remaining 2 turns with wrong answers -> reveals worked solution
    fireEvent.click(screen.getByRole('button', { name: /Search right half/i }));
    fireEvent.click(screen.getByRole('button', { name: /Search right half/i }));
    expect(screen.getByText(/You have reached the 3-turn demo limit/i)).toBeInTheDocument();
  });
});
