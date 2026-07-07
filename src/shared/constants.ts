import type { NumberCard, OperatorType, OperatorToggles, NumberToggles } from './types';

export const OPERATORS: OperatorType[] = ['add', 'sub', 'mul', 'div', 'pow'];

export const NUMBER_CARDS: NumberCard[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];

export const DEFAULT_OPERATOR_TOGGLES: OperatorToggles = {
  add: true, sub: true, mul: true, div: true, pow: true,
};

export const DEFAULT_NUMBER_TOGGLES: NumberToggles = {} as NumberToggles;
// Initialize all number toggles to true
for (const n of NUMBER_CARDS) {
  DEFAULT_NUMBER_TOGGLES[n] = true;
}

export const OPERATOR_SYMBOL: Record<OperatorType, string> = {
  add: '+', sub: '−', mul: '×', div: '÷', pow: '^',
};

export const OPERATOR_LABEL: Record<OperatorType, string> = {
  add: '加', sub: '减', mul: '乘', div: '除', pow: '幂',
};

export const MAX_EXPONENT_BASE = 13;
export const MAX_EXPONENT_VALUE = 5;
export const MAX_INTERMEDIATE = Math.pow(2, 20);
export const SOLVER_TIMEOUT_MS = 5000;
export const GENERATOR_MAX_RETRIES = 100;
export const TARGET_VALUE = 24;
export const EPSILON = 1e-6;
