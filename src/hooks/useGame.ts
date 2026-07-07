import { useState, useEffect, useCallback, useRef } from 'react';
import { useSettings } from '../store/settings';
import { useSolver } from './useSolver';
import { generatePuzzle } from '../game/generator';
import { evaluateExpression } from '../solver/evaluator';
import type { NumberCard, SolverResult } from '../shared/types';
import { TARGET_VALUE, EPSILON } from '../shared/constants';

export function useGame() {
  const { settings } = useSettings();
  const { solveAsync } = useSolver();

  const [numbers, setNumbers] = useState<NumberCard[]>([]);
  const [expression, setExpression] = useState('');
  const [streak, setStreak] = useState(0);
  const [perPuzzleMs, setPerPuzzleMs] = useState(0);
  const [cumulativeMs, setCumulativeMs] = useState(0);
  const [showToast, setShowToast] = useState(false);
  const [solutions, setSolutions] = useState<SolverResult | null>(null);
  const [generationFailed, setGenerationFailed] = useState(false);

  const startTimeRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setInterval>>(undefined);

  const startNewPuzzle = useCallback(() => {
    const puzzle = generatePuzzle(settings);
    if (!puzzle) {
      setGenerationFailed(true);
      return;
    }
    setGenerationFailed(false);
    setNumbers([...puzzle.numbers]);
    setExpression('');
    setPerPuzzleMs(0);
    setSolutions(null);
    startTimeRef.current = Date.now();
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setPerPuzzleMs(Date.now() - startTimeRef.current);
    }, 200);
  }, [settings]);

  useEffect(() => {
    startNewPuzzle();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
    // only run on mount
  }, []);

  const stopTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    const elapsed = Date.now() - startTimeRef.current;
    setPerPuzzleMs(elapsed);
    setCumulativeMs((prev) => prev + elapsed);
  }, []);

  const submitAnswer = useCallback(() => {
    const value = evaluateExpression(expression);
    if (value === null) return;
    stopTimer();
    if (Math.abs(value - TARGET_VALUE) < EPSILON) {
      setStreak((s) => s + 1);
    } else {
      setStreak(0);
      setShowToast(true);
      setTimeout(() => setShowToast(false), 2000);
    }
  }, [expression, stopTimer]);

  const viewAnswer = useCallback(async () => {
    stopTimer();
    setStreak(0);
    const result = await solveAsync({
      numbers: numbers as [NumberCard, NumberCard, NumberCard, NumberCard],
      operatorToggles: settings.operatorToggles,
    });
    setSolutions(result);
  }, [numbers, settings.operatorToggles, solveAsync, stopTimer]);

  return {
    numbers,
    expression,
    setExpression,
    streak,
    perPuzzleMs,
    cumulativeMs,
    showToast,
    setShowToast,
    solutions,
    generationFailed,
    powEnabled: settings.operatorToggles.pow,
    startNewPuzzle,
    submitAnswer,
    viewAnswer,
    stopTimer,
  };
}
