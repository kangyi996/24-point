import { useState, useCallback } from 'react';
import type { NumberCard } from '../../shared/types';

interface NumberInputBarProps {
  numbers: (NumberCard | null)[];
  setNumber: (index: number, value: NumberCard | null) => void;
  onEnter: () => void;
  onFocusSlot?: (index: number) => void;
  selectedSlot?: number;
}

function isValidCard(value: number): value is NumberCard {
  return Number.isInteger(value) && value >= 1 && value <= 13;
}

const SLOT_IDS = ['slot-a', 'slot-b', 'slot-c', 'slot-d'] as const;
const PLACEHOLDERS = ['一', '二', '三', '四'] as const;
const ERROR_MESSAGE = '请输入 1-13 之间的数字';

export function NumberInputBar({ numbers, setNumber, onEnter, onFocusSlot, selectedSlot }: NumberInputBarProps) {
  const [errors, setErrors] = useState<(string | null)[]>([null, null, null, null]);
  const [touched, setTouched] = useState<boolean[]>([false, false, false, false]);

  const handleChange = useCallback(
    (index: number, raw: string) => {
      setTouched((prev) => {
        const next = [...prev];
        next[index] = true;
        return next;
      });

      if (raw === '') {
        setNumber(index, null);
        setErrors((prev) => {
          const next = [...prev];
          next[index] = null;
          return next;
        });
        return;
      }

      const parsed = Number(raw);
      if (!isValidCard(parsed)) {
        setErrors((prev) => {
          const next = [...prev];
          next[index] = ERROR_MESSAGE;
          return next;
        });
        setNumber(index, null);
        return;
      }

      setErrors((prev) => {
        const next = [...prev];
        next[index] = null;
        return next;
      });
      setNumber(index, parsed);
    },
    [setNumber],
  );

  const handleBlur = useCallback((index: number) => {
    setTouched((prev) => {
      const next = [...prev];
      next[index] = true;
      return next;
    });
  }, []);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter') onEnter();
    },
    [onEnter],
  );

  return (
    <div className="flex gap-3 justify-center">
      {numbers.map((num, i) => (
        <div key={SLOT_IDS[i]} className="flex flex-col items-center">
          <input
            type="number"
            min={1}
            max={13}
            value={num ?? ''}
            onChange={(e) => handleChange(i, e.target.value)}
            onBlur={() => handleBlur(i)}
            onFocus={() => onFocusSlot?.(i)}
            onKeyDown={handleKeyDown}
            placeholder={PLACEHOLDERS[i]}
            className={`w-24 h-16 px-3 py-2 rounded-xl border-2 text-center font-mono text-2xl bg-[var(--color-surface)] text-[var(--color-fg)] outline-none transition-all ${
              touched[i] && errors[i]
                ? 'border-[var(--color-error)] ring-2 ring-[var(--color-error)]/20'
                : selectedSlot === i
                  ? 'border-[var(--color-brand)] ring-2 ring-[var(--color-brand)]/20'
                  : 'border-gray-200 focus:border-[var(--color-brand)] focus:ring-2 focus:ring-[var(--color-brand)]/20'
            }`}
          />
          {touched[i] && errors[i] && (
            <span className="text-xs text-[var(--color-error)] mt-1">{errors[i]}</span>
          )}
        </div>
      ))}
    </div>
  );
}
