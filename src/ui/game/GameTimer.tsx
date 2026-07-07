function formatTime(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

interface GameTimerProps {
  perPuzzleMs: number;
  cumulativeMs: number;
}

export function GameTimer({ perPuzzleMs, cumulativeMs }: GameTimerProps) {
  return (
    <div className="text-sm text-[var(--color-muted)] space-y-0.5">
      <div>本题 {formatTime(perPuzzleMs)}</div>
      <div>总计 {formatTime(cumulativeMs)}</div>
    </div>
  );
}
