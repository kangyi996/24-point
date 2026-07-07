interface SolveButtonProps {
  disabled: boolean;
  onClick: () => void;
}

export function SolveButton({ disabled, onClick }: SolveButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="px-8 py-3 rounded-xl text-lg font-medium text-white bg-[var(--color-brand)] hover:bg-[var(--color-brand-hover)] shadow-md hover:shadow-lg disabled:bg-[var(--color-disabled)] disabled:shadow-none disabled:cursor-not-allowed transition-all hover:scale-[1.02] disabled:hover:scale-100"
    >
      求解
    </button>
  );
}
