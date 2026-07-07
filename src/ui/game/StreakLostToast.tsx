export function StreakLostToast() {
  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-[var(--color-error)] text-white px-6 py-3 rounded-lg shadow-lg animate-[fade-in_0.2s_ease-out] z-50">
      连胜中断！
    </div>
  );
}
