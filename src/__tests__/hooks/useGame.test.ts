import { describe, it, expect, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';

// Mock all dependencies
vi.mock('../../game/generator', () => ({
  generatePuzzle: vi.fn(() => ({ numbers: [3, 3, 8, 8] })),
}));
vi.mock('../../hooks/useSolver', () => ({
  useSolver: () => ({
    solveAsync: vi.fn(),
    cancel: vi.fn(),
    isSolving: false,
    lastResult: null,
    lastError: null,
  }),
}));
vi.mock('../../store/settings', () => ({
  useSettings: () => ({
    settings: {
      operatorToggles: { add: true, sub: true, mul: true, div: true, pow: true },
      numberToggles: {} as Record<number, boolean>,
    },
  }),
}));

import { useGame } from '../../hooks/useGame';

describe('useGame', () => {
  it('should initialize with numbers from generator', () => {
    const { result } = renderHook(() => useGame());

    // startNewPuzzle runs synchronously in the mount effect
    expect(result.current.numbers).toEqual([3, 3, 8, 8]);
  });

  it('should handle expression input', () => {
    const { result } = renderHook(() => useGame());

    act(() => {
      result.current.setExpression('8/(3-8/3)');
    });
    expect(result.current.expression).toBe('8/(3-8/3)');
  });

  it('should start with zero streak', () => {
    const { result } = renderHook(() => useGame());

    expect(result.current.streak).toBe(0);
  });

  it('should start with generationFailed false', () => {
    const { result } = renderHook(() => useGame());

    expect(result.current.generationFailed).toBe(false);
  });
});
