import { useState, useCallback } from 'react';
import { useGame } from '../../hooks/useGame';
import { GameTimer } from './GameTimer';
import { StreakCounter } from './StreakCounter';
import { GameCards } from './GameCards';
import { GameExpressionInput } from './GameExpressionInput';
import { SubmitAnswerButton } from './SubmitAnswerButton';
import { ViewAnswerButton } from './ViewAnswerButton';
import { NextPuzzleButton } from './NextPuzzleButton';
import { StreakLostToast } from './StreakLostToast';

export function GameView() {
  const {
    numbers,
    expression,
    setExpression,
    streak,
    perPuzzleMs,
    cumulativeMs,
    showToast,
    solutions,
    generationFailed,
    powEnabled,
    startNewPuzzle,
    submitAnswer,
    viewAnswer,
  } = useGame();

  const [showConfirm, setShowConfirm] = useState(false);

  const handleSubmit = useCallback(() => {
    submitAnswer();
  }, [submitAnswer]);

  const handleViewAnswer = useCallback(async () => {
    setShowConfirm(false);
    await viewAnswer();
  }, [viewAnswer]);

  const handleNextPuzzle = useCallback(() => {
    startNewPuzzle();
  }, [startNewPuzzle]);

  if (generationFailed) {
    return (
      <div className="text-center py-12 text-[var(--color-muted)]">
        未能生成有解题目，请放宽设置
      </div>
    );
  }

  return (
    <div className="space-y-6 relative">
      <div className="flex justify-between items-start">
        <GameTimer perPuzzleMs={perPuzzleMs} cumulativeMs={cumulativeMs} />
        <StreakCounter streak={streak} />
      </div>

      <GameCards numbers={numbers} />

      <GameExpressionInput
        value={expression}
        powEnabled={powEnabled}
        onChange={setExpression}
        onSubmit={handleSubmit}
      />

      <div className="flex gap-3">
        <SubmitAnswerButton disabled={!expression.trim()} onClick={handleSubmit} />
        <ViewAnswerButton onClick={() => setShowConfirm(true)} />
        <NextPuzzleButton onClick={handleNextPuzzle} />
      </div>

      {showConfirm && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
          <div className="bg-[var(--color-surface)] rounded-lg p-6 shadow-lg max-w-sm">
            <p className="mb-4">查看答案会清零连胜，确定吗？</p>
            <div className="flex gap-3 justify-end">
              <button
                type="button"
                onClick={() => setShowConfirm(false)}
                className="px-4 py-2 border border-gray-200 rounded text-[var(--color-fg)]"
              >
                取消
              </button>
              <button
                type="button"
                onClick={handleViewAnswer}
                className="px-4 py-2 bg-[var(--color-brand)] text-white rounded"
              >
                确定
              </button>
            </div>
          </div>
        </div>
      )}

      {solutions && solutions.solutions.length > 0 && (
        <div className="p-4 bg-[var(--color-surface)] rounded border border-gray-200">
          <p className="font-bold mb-2">答案：</p>
          <p className="text-lg font-mono">{solutions.solutions[0]?.displayExpression}</p>
        </div>
      )}

      {solutions && solutions.solutions.length === 0 && (
        <div className="p-4 bg-[var(--color-surface)] rounded border border-gray-200 text-[var(--color-muted)]">
          无解
        </div>
      )}

      {showToast && <StreakLostToast />}
    </div>
  );
}
