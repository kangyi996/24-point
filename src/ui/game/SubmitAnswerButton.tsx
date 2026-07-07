interface SubmitAnswerButtonProps {
  disabled?: boolean;
  onClick: () => void;
}

export function SubmitAnswerButton({ disabled, onClick }: SubmitAnswerButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex-1 py-2 px-4 rounded font-medium text-white bg-[var(--color-brand)] hover:opacity-90 disabled:bg-[var(--color-disabled)] disabled:cursor-not-allowed transition-opacity"
    >
      提交答案
    </button>
  );
}
