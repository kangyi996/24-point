import type { OperatorType, OperatorToggles as OperatorTogglesType } from '../../shared/types';
import { OPERATORS, OPERATOR_LABEL } from '../../shared/constants';

interface OperatorTogglesProps {
  toggles: OperatorTogglesType;
  onChange: (op: OperatorType, value: boolean) => void;
}

export function OperatorToggles({ toggles, onChange }: OperatorTogglesProps) {
  return (
    <div className="inline-flex items-center gap-1">
      {OPERATORS.map((op) => (
        <label key={op} className="inline-flex items-center gap-0.5 cursor-pointer">
          <input
            type="checkbox"
            checked={toggles[op]}
            onChange={(e) => onChange(op, e.target.checked)}
          />
          <span>{OPERATOR_LABEL[op]}</span>
        </label>
      ))}
    </div>
  );
}
