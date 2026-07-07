import type { KeyboardEvent } from 'react';

interface GameExpressionInputProps {
  value: string;
  powEnabled: boolean;
  externalError?: string | null;
  onChange: (value: string) => void;
  onSubmit: () => void;
}

function getExpressionError(value: string, powEnabled: boolean): string | null {
  let open = 0;
  for (const ch of value) {
    if (ch === '(') open++;
    else if (ch === ')') open--;
    if (open < 0) break;
  }
  if (open !== 0) return '括号不匹配';
  if (!powEnabled && value.includes('^')) return '该运算符未启用';
  return null;
}

export function GameExpressionInput({
  value,
  powEnabled,
  externalError,
  onChange,
  onSubmit,
}: GameExpressionInputProps) {
  const computedError = getExpressionError(value, powEnabled);
  const error = externalError ?? computedError;

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      onSubmit();
    }
  };

  return (
    <div className="w-full">
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="输入表达式，如 (1+2+3)*4"
        className={`w-full border rounded p-2 text-[var(--color-fg)] bg-[var(--color-surface)] font-mono focus:outline-none ${
          error ? 'border-[var(--color-error)]' : 'border-gray-200 focus:border-[var(--color-brand)]'
        }`}
      />
      {error && <span className="text-xs text-[var(--color-error)] mt-1 block">{error}</span>}
    </div>
  );
}
