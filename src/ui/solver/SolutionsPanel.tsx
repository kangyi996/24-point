import type { SolverResult } from '../../shared/types';

interface SolutionsPanelProps {
  result: SolverResult;
  expanded: boolean;
  onToggle: () => void;
}

export function SolutionsPanel({ result, expanded, onToggle }: SolutionsPanelProps) {
  const { solutions, timedOut } = result;

  if (timedOut && solutions.length === 0) {
    return (
      <div className="p-5 rounded-xl bg-[var(--color-card-bg)] border border-[var(--color-error)]/20">
        <p className="text-[var(--color-error)] font-medium">求解超时（5s）</p>
        <p className="text-sm text-[var(--color-muted)] mt-1">
          尝试减少启用的运算符或换一组数字
        </p>
      </div>
    );
  }

  if (solutions.length === 0) {
    return (
      <div className="p-5 rounded-xl bg-[var(--color-card-bg)] border border-gray-200">
        <p className="text-[var(--color-muted)] font-medium">无解</p>
      </div>
    );
  }

  const visible = expanded ? solutions : [solutions[0]!];

  return (
    <div className="p-5 rounded-xl bg-[var(--color-card-bg)] border border-gray-200 space-y-3">
      {visible.map((sol) => (
        <div
          key={sol.expression}
          className="px-4 py-2 rounded-lg bg-[var(--color-surface)] shadow-sm"
        >
          <p className="font-mono text-lg text-[var(--color-fg)]">
            {sol.displayExpression}
          </p>
        </div>
      ))}

      {solutions.length > 1 && (
        <button
          type="button"
          onClick={onToggle}
          className="text-sm font-medium text-[var(--color-brand)] hover:text-[var(--color-brand-hover)] transition-colors hover:scale-[1.02] transition-transform"
        >
          {expanded ? '收起' : `展开全部 ${solutions.length} 个`}
        </button>
      )}
    </div>
  );
}
