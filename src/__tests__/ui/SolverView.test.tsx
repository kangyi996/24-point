import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { SolverView } from '../../ui/solver/SolverView';
import type { SolverResult } from '../../shared/types';

// Mock useSettings
vi.mock('../../store/settings', () => ({
  useSettings: vi.fn(),
}));

// Mock useSolver
vi.mock('../../hooks/useSolver', () => ({
  useSolver: vi.fn(),
}));

import { useSettings } from '../../store/settings';
import { useSolver } from '../../hooks/useSolver';

const mockUseSettings = vi.mocked(useSettings);
const mockUseSolver = vi.mocked(useSolver);

function setupDefaults() {
  mockUseSettings.mockReturnValue({
    settings: {
      operatorToggles: { add: true, sub: true, mul: true, div: true, pow: true },
      numberToggles: Object.fromEntries(
        Array.from({ length: 13 }, (_, i) => [i + 1, true]),
      ) as Record<number, boolean>,
    },
    setOperatorToggle: vi.fn(),
    setNumberToggle: vi.fn(),
    resetToDefaults: vi.fn(),
  });

  mockUseSolver.mockReturnValue({
    solveAsync: vi.fn().mockResolvedValue({
      solutions: [],
      timedOut: false,
      truncated: false,
      elapsedMs: 10,
    } satisfies SolverResult),
    cancel: vi.fn(),
    isSolving: false,
    lastResult: null,
    lastError: null,
  });
}

describe('SolverView', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    setupDefaults();
  });

  it('disables SolveButton when fewer than 4 numbers are entered', () => {
    render(<SolverView />);
    const btn = screen.getByText('求解');
    expect(btn).toBeDisabled();
  });

  it('enables SolveButton when all 4 numbers are filled', () => {
    render(<SolverView />);
    const inputs = screen.getAllByRole('spinbutton');

    fireEvent.change(inputs[0]!, { target: { value: '1' } });
    fireEvent.change(inputs[1]!, { target: { value: '2' } });
    fireEvent.change(inputs[2]!, { target: { value: '3' } });
    fireEvent.change(inputs[3]!, { target: { value: '4' } });

    const btn = screen.getByText('求解');
    expect(btn).not.toBeDisabled();
  });

  it('shows validation error for input > 13', () => {
    render(<SolverView />);
    const inputs = screen.getAllByRole('spinbutton');

    fireEvent.change(inputs[0]!, { target: { value: '14' } });

    expect(screen.getByText('请输入 1-13 之间的数字')).toBeDefined();
  });

  it('shows 1 solution collapsed, expand reveals all', async () => {
    const twoSolutions: SolverResult = {
      solutions: [
        { expression: '(1+2+3)*4', displayExpression: '(1 + 2 + 3) × 4 = 24', usesOperators: ['add', 'mul'] },
        { expression: '1*2*3*4', displayExpression: '1 × 2 × 3 × 4 = 24', usesOperators: ['mul'] },
      ],
      timedOut: false,
      truncated: false,
      elapsedMs: 5,
    };

    const solveAsyncMock = vi.fn().mockResolvedValue(twoSolutions);
    mockUseSolver.mockReturnValue({
      solveAsync: solveAsyncMock,
      cancel: vi.fn(),
      isSolving: false,
      lastResult: null,
      lastError: null,
    });

    render(<SolverView />);
    const inputs = screen.getAllByRole('spinbutton');

    fireEvent.change(inputs[0]!, { target: { value: '1' } });
    fireEvent.change(inputs[1]!, { target: { value: '2' } });
    fireEvent.change(inputs[2]!, { target: { value: '3' } });
    fireEvent.change(inputs[3]!, { target: { value: '4' } });

    const btn = screen.getByText('求解');
    fireEvent.click(btn);

    // Wait for async solve
    await vi.waitFor(() => {
      expect(screen.getByText('(1 + 2 + 3) × 4 = 24')).toBeDefined();
    });

    // Collapsed: only first solution visible
    expect(screen.queryByText('1 × 2 × 3 × 4 = 24')).toBeNull();

    // Expand
    const expandBtn = screen.getByText('展开全部 2 个');
    fireEvent.click(expandBtn);

    // Now both visible
    expect(screen.getByText('1 × 2 × 3 × 4 = 24')).toBeDefined();
  });
});
