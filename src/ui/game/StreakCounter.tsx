interface StreakCounterProps {
  streak: number;
}

export function StreakCounter({ streak }: StreakCounterProps) {
  return (
    <div
      className={`text-2xl font-bold ${
        streak === 0 ? 'text-[var(--color-muted)]' : 'text-[var(--color-brand)]'
      }`}
    >
      连胜 {streak}
    </div>
  );
}
