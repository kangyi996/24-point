import type { NumberCard } from '../../shared/types';

const CARD_LABELS: Record<number, string> = { 1: 'A', 11: 'J', 12: 'Q', 13: 'K' };

interface GameCardsProps {
  numbers: NumberCard[];
  labels?: Record<number, string>;
}

const SLOTS = ['slot-0', 'slot-1', 'slot-2', 'slot-3'] as const;

export function GameCards({ numbers, labels = CARD_LABELS }: GameCardsProps) {
  return (
    <div className="flex justify-center gap-4">
      {numbers.map((num, i) => (
        <div
          key={SLOTS[i]}
          className="relative bg-[var(--color-surface)] border border-gray-200 rounded-lg p-4 w-16 h-20 flex flex-col items-center justify-center shadow-sm"
        >
          <span className="absolute top-1 left-1.5 text-xs text-[var(--color-muted)]">
            {labels[num] ?? num}
          </span>
          <span className="text-2xl font-bold text-[var(--color-fg)]">{num}</span>
        </div>
      ))}
    </div>
  );
}
