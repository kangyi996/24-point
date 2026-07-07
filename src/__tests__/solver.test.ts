import { describe, it, expect } from 'vitest';
import { solve, createCancelSignal } from '../solver/engine';
import { DEFAULT_OPERATOR_TOGGLES } from '../shared/constants';
import type { SolverRequest, OperatorToggles } from '../shared/types';

const ALL_OPS: OperatorToggles = { ...DEFAULT_OPERATOR_TOGGLES };

function makeReq(
  numbers: [1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13, ...number[]],
  ops?: OperatorToggles,
): SolverRequest {
  return { numbers: numbers as SolverRequest['numbers'], operatorToggles: ops ?? ALL_OPS };
}

describe('solve', () => {
  it('should find solution for [3,3,8,8]', () => {
    const result = solve(makeReq([3, 3, 8, 8]));
    expect(result.solutions.length).toBeGreaterThan(0);
    const exprs = result.solutions.map((s) => s.displayExpression);
    const hasExpected = exprs.some((e) => e.includes('8') && e.includes('3') && e.includes('÷'));
    expect(hasExpected).toBe(true);
    expect(result.timedOut).toBe(false);
  });

  it('should return empty solutions for [1,1,1,1]', () => {
    const result = solve(makeReq([1, 1, 1, 1]));
    expect(result.solutions).toHaveLength(0);
    expect(result.timedOut).toBe(false);
  });

  it('should return multiple solutions for [1,2,3,4]', () => {
    const result = solve(makeReq([1, 2, 3, 4]));
    expect(result.solutions.length).toBeGreaterThan(1);
  });

  it('should NOT have structural duplicates in solutions', () => {
    const result = solve(makeReq([1, 2, 3, 4]));
    const exprs = result.solutions.map((s) => s.displayExpression);
    const unique = new Set(exprs.map((e) => e.replace(/\s+/g, '')));
    expect(unique.size).toBe(exprs.length);
  });

  it('should exclude pow solutions when pow is disabled', () => {
    const ops: OperatorToggles = { ...ALL_OPS, pow: false };
    const result = solve(makeReq([2, 2, 2, 2], ops));
    for (const s of result.solutions) {
      expect(s.usesOperators).not.toContain('pow');
    }
  });

  it('should exclude div solutions when div is disabled', () => {
    const ops: OperatorToggles = { ...ALL_OPS, div: false };
    const result = solve(makeReq([3, 3, 8, 8], ops));
    for (const s of result.solutions) {
      expect(s.usesOperators).not.toContain('div');
    }
  });

  it('should timeout with very low timeoutMs on hard input', () => {
    const req = makeReq([13, 13, 13, 13]);
    req.timeoutMs = 10;
    const result = solve(req);
    expect(result.timedOut).toBe(true);
  });

  it('should respect cancelSignal', () => {
    const cancel: { cancelled: boolean } = { cancelled: true };
    const result = solve({ ...makeReq([13, 13, 13, 13]), cancelSignal: cancel });
    expect(result.truncated).toBe(true);
    expect(result.elapsedMs).toBeLessThan(1000);
  });

  it('should use EPSILON for target comparison', () => {
    const result = solve(makeReq([6, 4, 1, 1]));
    expect(result.solutions.length).toBeGreaterThan(0);
    expect(result.timedOut).toBe(false);
  });

  it('should not crash on division by zero', () => {
    const result = solve(makeReq([5, 5, 5, 5]));
    expect(result.timedOut).toBe(false);
  });

  it('should not contain NaN in solutions', () => {
    const result = solve(makeReq([1, 1, 1, 8]));
    for (const s of result.solutions) {
      expect(s.displayExpression).not.toContain('NaN');
      expect(s.expression).not.toContain('NaN');
    }
  });

  it('should prune exponential explosion', () => {
    const result = solve(makeReq([13, 13, 13, 13]));
    expect(result.elapsedMs).toBeLessThan(6000);
  });

  it('should only use enabled operators', () => {
    const ops: OperatorToggles = { add: true, sub: false, mul: false, div: false, pow: false };
    const result = solve(makeReq([1, 2, 3, 4], ops));
    for (const s of result.solutions) {
      expect(s.usesOperators.every((op) => ops[op])).toBe(true);
    }
  });

  it('createCancelSignal should return object with cancelled false', () => {
    const signal = createCancelSignal();
    expect(signal.cancelled).toBe(false);
  });
});
