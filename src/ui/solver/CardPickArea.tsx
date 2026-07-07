import { useCallback } from 'react';
import { useSettings } from '../../store/settings';
import { NUMBER_CARDS } from '../../shared/constants';
import type { NumberCard } from '../../shared/types';

interface CardPickAreaProps {
  numbers: (NumberCard | null)[];
  setNumber: (index: number, value: NumberCard | null) => void;
  targetSlot: number;
}

const CARD_DISPLAY: Partial<Record<NumberCard, string>> = {
  1: 'A',
  11: 'J',
  12: 'Q',
  13: 'K',
};

function cardLabel(n: NumberCard): string {
  return CARD_DISPLAY[n] ?? String(n);
}

export function CardPickArea({ numbers, setNumber, targetSlot }: CardPickAreaProps) {
  const { settings } = useSettings();

  const handlePick = useCallback(
    (card: NumberCard) => {
      if (targetSlot === -1) return;
      setNumber(targetSlot, card);
    },
    [targetSlot, setNumber],
  );

  const enabledCards = NUMBER_CARDS.filter((n) => settings.numberToggles[n]);

  return (
    <div className="flex flex-wrap gap-2 justify-center">
      {enabledCards.map((card) => {
        const isSelected = numbers[targetSlot] === card;
        return (
          <button
            type="button"
            key={card}
            onClick={() => handlePick(card)}
            className={`inline-flex items-center justify-center w-12 h-14 rounded-xl font-mono text-sm shadow-sm transition-all hover:shadow-md hover:scale-[1.05] ${
              isSelected
                ? 'bg-[var(--color-brand)] text-white border-2 border-[var(--color-brand)]'
                : 'bg-[var(--color-card-bg)] text-[var(--color-fg)] border border-gray-200 hover:border-[var(--color-brand)] hover:text-[var(--color-brand)]'
            }`}
          >
            {cardLabel(card)}
          </button>
        );
      })}
    </div>
  );
}
