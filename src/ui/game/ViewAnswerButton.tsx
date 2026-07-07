interface ViewAnswerButtonProps {
  onClick: () => void;
}

export function ViewAnswerButton({ onClick }: ViewAnswerButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex-1 py-2 px-4 rounded font-medium text-[var(--color-muted)] bg-gray-100 hover:bg-gray-200 transition-colors"
    >
      查看答案
    </button>
  );
}
