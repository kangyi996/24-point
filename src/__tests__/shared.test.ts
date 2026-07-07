import { describe, it, expect } from 'vitest';
import {
  OPERATORS,
  NUMBER_CARDS,
  DEFAULT_OPERATOR_TOGGLES,
  DEFAULT_NUMBER_TOGGLES,
  OPERATOR_SYMBOL,
  OPERATOR_LABEL,
  MAX_EXPONENT_BASE,
  MAX_EXPONENT_VALUE,
  MAX_INTERMEDIATE,
  SOLVER_TIMEOUT_MS,
  GENERATOR_MAX_RETRIES,
  TARGET_VALUE,
  EPSILON,
} from '../shared/constants';

describe('shared constants', () => {
  it('OPERATORS has 5 elements', () => {
    expect(OPERATORS).toHaveLength(5);
  });

  it('NUMBER_CARDS has 13 elements from 1 to 13', () => {
    expect(NUMBER_CARDS).toHaveLength(13);
    expect(NUMBER_CARDS[0]).toBe(1);
    expect(NUMBER_CARDS[12]).toBe(13);
  });

  it('DEFAULT_OPERATOR_TOGGLES are all true', () => {
    for (const op of OPERATORS) {
      expect(DEFAULT_OPERATOR_TOGGLES[op]).toBe(true);
    }
  });

  it('DEFAULT_NUMBER_TOGGLES are all true', () => {
    for (const n of NUMBER_CARDS) {
      expect(DEFAULT_NUMBER_TOGGLES[n]).toBe(true);
    }
  });

  it('OPERATOR_SYMBOL has all operators', () => {
    expect(OPERATOR_SYMBOL.add).toBe('+');
    expect(OPERATOR_SYMBOL.sub).toBe('−');
    expect(OPERATOR_SYMBOL.mul).toBe('×');
    expect(OPERATOR_SYMBOL.div).toBe('÷');
    expect(OPERATOR_SYMBOL.pow).toBe('^');
  });

  it('OPERATOR_LABEL has Chinese labels', () => {
    expect(OPERATOR_LABEL.add).toBe('加');
    expect(OPERATOR_LABEL.pow).toBe('幂');
  });

  it('MAX_EXPONENT_BASE is 13', () => {
    expect(MAX_EXPONENT_BASE).toBe(13);
  });

  it('MAX_EXPONENT_VALUE is 5', () => {
    expect(MAX_EXPONENT_VALUE).toBe(5);
  });

  it('MAX_INTERMEDIATE is 2^20', () => {
    expect(MAX_INTERMEDIATE).toBe(Math.pow(2, 20));
  });

  it('TARGET_VALUE is 24', () => {
    expect(TARGET_VALUE).toBe(24);
  });

  it('EPSILON is 1e-6', () => {
    expect(EPSILON).toBe(1e-6);
  });

  it('SOLVER_TIMEOUT_MS is 5000', () => {
    expect(SOLVER_TIMEOUT_MS).toBe(5000);
  });

  it('GENERATOR_MAX_RETRIES is 100', () => {
    expect(GENERATOR_MAX_RETRIES).toBe(100);
  });
});
