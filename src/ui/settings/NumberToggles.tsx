import type { NumberCard, NumberToggles as NumberTogglesType } from '../../shared/types';
import { NUMBER_CARDS } from '../../shared/constants';

const NUMBER_LABEL: Record<number, string> = {
  1: 'A',
  11: 'J',
  12: 'Q',
  13: 'K',
};

interface NumberTogglesProps {
  toggles: NumberTogglesType;
  onChange: (num: NumberCard, value: boolean) => void;
}

export function NumberToggles({ toggles, onChange }: NumberTogglesProps) {
  return (
    <div className="inline-flex flex-wrap items-center gap-1">
      {NUMBER_CARDS.map((num) => (
        <label key={num} className="inline-flex items-center gap-0.5 cursor-pointer">
          <input
            type="checkbox"
            checked={toggles[num]}
            onChange={(e) => onChange(num, e.target.checked)}
          />
          <span>{NUMBER_LABEL[num] ?? String(num)}</span>
        </label>
      ))}
    </div>
  );
}
