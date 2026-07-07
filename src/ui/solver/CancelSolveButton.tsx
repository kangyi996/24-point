interface CancelSolveButtonProps {
  onClick: () => void;
}

export function CancelSolveButton({ onClick }: CancelSolveButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="px-8 py-3 rounded-xl text-lg font-medium text-[var(--color-error)] border-2 border-[var(--color-error)] hover:bg-[var(--color-error)] hover:text-white shadow-sm hover:shadow-md transition-all hover:scale-[1.02]"
    >
      取消
    </button>
  );
}
