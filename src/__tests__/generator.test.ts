import { describe, expect, it } from 'vitest';
import { generatePuzzle } from '../game/generator';
import { DEFAULT_OPERATOR_TOGGLES, DEFAULT_NUMBER_TOGGLES } from '../shared/constants';
import type { NumberToggles, Settings } from '../shared/types';
import { solve } from '../solver/engine';

/**
 * Simple seeded LCG PRNG for deterministic random sequences.
 * Same seed → same output every time.
 */
function createSeededRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) & 0xffffffff;
    // Normalize to [0, 1) as unsigned 32-bit fraction
    return (state >>> 0) / 0xffffffff;
  };
}

const defaultSettings: Settings = {
  operatorToggles: { ...DEFAULT_OPERATOR_TOGGLES },
  numberToggles: { ...DEFAULT_NUMBER_TOGGLES },
};

describe('generatePuzzle', () => {
  // ── RED 1: Default settings should generate non-null puzzles ──────────
  it('should generate non-null puzzle with default Settings', () => {
    const puzzle = generatePuzzle(defaultSettings);
    expect(puzzle).not.toBeNull();
    expect(puzzle!.numbers).toHaveLength(4);
  });

  // ── RED 2: Deterministic output with injected randomFn ────────────────
  it('should produce deterministic output with seeded randomFn', () => {
    const rngA = createSeededRandom(42);
    const rngB = createSeededRandom(42);
    const puzzleA = generatePuzzle(defaultSettings, rngA);
    const puzzleB = generatePuzzle(defaultSettings, rngB);
    expect(puzzleA).not.toBeNull();
    expect(puzzleB).not.toBeNull();
    expect(puzzleA!.numbers).toEqual(puzzleB!.numbers);
  });

  // ── RED 3: All operators disabled → returns null ──────────────────────
  it('should return null when all operators are disabled', () => {
    const settings: Settings = {
      operatorToggles: { add: false, sub: false, mul: false, div: false, pow: false },
      numberToggles: { ...DEFAULT_NUMBER_TOGGLES },
    };
    const puzzle = generatePuzzle(settings);
    expect(puzzle).toBeNull();
  });

  // ── RED 4: Only number 1 enabled → all numbers are 1 → no solution ──
  it('should return null when only number 1 is enabled', () => {
    const numberToggles: NumberToggles = {
      1: true, 2: false, 3: false, 4: false, 5: false,
      6: false, 7: false, 8: false, 9: false, 10: false,
      11: false, 12: false, 13: false,
    };
    const settings: Settings = {
      operatorToggles: { ...DEFAULT_OPERATOR_TOGGLES },
      numberToggles,
    };
    const puzzle = generatePuzzle(settings);
    expect(puzzle).toBeNull();
  }, 30000);

  // ── RED 5: Monte Carlo — 100 generated puzzles all solvable ──────────
  it('should generate 100 puzzles all solvable by solver', () => {
    for (let i = 0; i < 100; i++) {
      const puzzle = generatePuzzle(defaultSettings);
      expect(puzzle).not.toBeNull();
      const result = solve({
        numbers: puzzle!.numbers,
        operatorToggles: defaultSettings.operatorToggles,
        timeoutMs: 2000,
      });
      expect(result.solutions.length).toBeGreaterThanOrEqual(1);
      expect(result.timedOut).toBe(false);
    }
  }, 60000);

  // ── RED 6: Performance — 100 generations under 30 seconds ────────────
  it('should generate 100 puzzles in under 30 seconds', () => {
    const start = Date.now();
    for (let i = 0; i < 100; i++) {
      generatePuzzle(defaultSettings);
    }
    const elapsed = Date.now() - start;
    expect(elapsed).toBeLessThan(30000);
  }, 60000);
});
