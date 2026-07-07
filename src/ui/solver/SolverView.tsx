import { useState, useCallback } from 'react';
import { useSettings } from '../../store/settings';
import { useSolver } from '../../hooks/useSolver';
import { NumberInputBar } from './NumberInputBar';
import { CardPickArea } from './CardPickArea';
import { SolveButton } from './SolveButton';
import { CancelSolveButton } from './CancelSolveButton';
import { SolutionsPanel } from './SolutionsPanel';
import type { NumberCard, SolverResult } from '../../shared/types';
import { NUMBER_CARDS, OPERATORS } from '../../shared/constants';

export function SolverView() {
  const { settings } = useSettings();
  const { solveAsync, cancel, isSolving } = useSolver();

  const [numbers, setNumbers] = useState<(NumberCard | null)[]>([null, null, null, null]);
  const [expanded, setExpanded] = useState(false);
  const [solutions, setSolutions] = useState<SolverResult | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<number>(0);

  const setNumber = useCallback((index: number, value: NumberCard | null) => {
    setNumbers((prev) => {
      const next = [...prev];
      next[index] = value;
      return next;
    });
  }, []);

  const allFilled = numbers.every((n) => n !== null);
  const enabledOps = OPERATORS.filter((op) => settings.operatorToggles[op]);
  const anyOperatorEnabled = enabledOps.length > 0;
  const anyNumberEnabled = NUMBER_CARDS.some((n) => settings.numberToggles[n]);

  const handleSolve = useCallback(async () => {
    const filled = numbers.filter((n): n is NumberCard => n !== null);
    if (filled.length !== 4) return;
    const result = await solveAsync({
      numbers: filled as [NumberCard, NumberCard, NumberCard, NumberCard],
      operatorToggles: settings.operatorToggles,
    });
    setSolutions(result);
    setExpanded(false);
  }, [numbers, settings.operatorToggles, solveAsync]);

  return (
    <div className="bg-[var(--color-surface)] rounded-2xl shadow-lg p-8 space-y-6">
      {!anyOperatorEnabled && (
        <p className="text-sm text-[var(--color-error)]">请至少启用一个运算符</p>
      )}
      {!anyNumberEnabled && (
        <p className="text-sm text-[var(--color-muted)]">请至少启用一个数字</p>
      )}

      <NumberInputBar
        numbers={numbers}
        setNumber={setNumber}
        onEnter={handleSolve}
        onFocusSlot={setSelectedSlot}
        selectedSlot={selectedSlot}
      />
      <CardPickArea
        numbers={numbers}
        setNumber={setNumber}
        targetSlot={selectedSlot}
      />

      <div className="flex gap-3">
        <SolveButton disabled={!allFilled || isSolving || !anyOperatorEnabled} onClick={handleSolve} />
        {isSolving && <CancelSolveButton onClick={cancel} />}
      </div>

      {solutions && !isSolving && (
        <SolutionsPanel
          result={solutions}
          expanded={expanded}
          onToggle={() => setExpanded((e) => !e)}
        />
      )}
    </div>
  );
}
