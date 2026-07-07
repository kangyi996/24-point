type Mode = 'solver' | 'game';

interface ModeTabsProps {
  active: Mode;
  onChange: (mode: Mode) => void;
}

export function ModeTabs({ active, onChange }: ModeTabsProps) {
  const tabs: { key: Mode; label: string }[] = [
    { key: 'solver', label: '求解器' },
    { key: 'game', label: '挑战' },
  ];
  
  return (
    <div className="flex gap-1 mb-4">
      {tabs.map(tab => (
        <button
          key={tab.key}
          onClick={() => onChange(tab.key)}
          className={`px-4 py-2 rounded-t-lg text-sm font-medium transition-colors ${
            active === tab.key
              ? 'bg-[var(--color-surface)] text-[var(--color-brand)] border-t border-x border-gray-200'
              : 'bg-transparent text-[var(--color-muted)] hover:text-[var(--color-fg)]'
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
