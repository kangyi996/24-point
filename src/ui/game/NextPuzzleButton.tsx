interface NextPuzzleButtonProps {
  onClick: () => void;
}

export function NextPuzzleButton({ onClick }: NextPuzzleButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex-1 py-2 px-4 rounded font-medium text-[var(--color-brand)] border border-[var(--color-brand)] hover:bg-[var(--color-brand)] hover:text-white transition-colors"
    >
      换一题
    </button>
  );
}
