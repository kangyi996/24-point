import { useSettings } from '../../store/settings';
import { NUMBER_CARDS, OPERATORS } from '../../shared/constants';
import { OperatorToggles } from './OperatorToggles';
import { NumberToggles } from './NumberToggles';
import { ResetDefaultsButton } from './ResetDefaultsButton';

export function SettingsBar() {
  const { settings, setOperatorToggle, setNumberToggle, resetToDefaults } = useSettings();

  const anyOperatorEnabled = OPERATORS.some((op) => settings.operatorToggles[op]);
  const anyNumberEnabled = NUMBER_CARDS.some((n) => settings.numberToggles[n]);

  return (
    <div className="flex flex-wrap items-center gap-4 text-sm">
      <div className="flex items-center gap-2">
        <OperatorToggles toggles={settings.operatorToggles} onChange={setOperatorToggle} />
        {!anyOperatorEnabled && (
          <span className="text-[var(--color-muted)]">请至少启用一个运算符</span>
        )}
      </div>
      <span className="text-[var(--color-muted)]">|</span>
      <div className="flex items-center gap-2">
        <NumberToggles toggles={settings.numberToggles} onChange={setNumberToggle} />
        {!anyNumberEnabled && (
          <span className="text-[var(--color-muted)]">请至少启用一个数字</span>
        )}
      </div>
      <ResetDefaultsButton onClick={resetToDefaults} />
    </div>
  );
}
