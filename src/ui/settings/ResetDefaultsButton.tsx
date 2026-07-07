interface ResetDefaultsButtonProps {
  onClick: () => void;
}

export function ResetDefaultsButton({ onClick }: ResetDefaultsButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="px-2 py-0.5 text-xs border border-[var(--color-muted)] rounded text-[var(--color-muted)] hover:text-[var(--color-fg)] hover:border-[var(--color-fg)] cursor-pointer"
    >
      恢复默认
    </button>
  );
}
