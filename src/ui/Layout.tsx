import type { ReactNode } from 'react';

interface LayoutProps {
  children: ReactNode;
  settingsBar?: ReactNode;
}

export function Layout({ children, settingsBar }: LayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-bg)]">
      {/* Header */}
      <header className="bg-[var(--color-surface)] border-b border-gray-200 px-6 py-4 flex items-center justify-between shadow-md">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-[var(--color-brand)] to-[var(--color-brand-hover)] bg-clip-text text-transparent">
            24点
          </h1>
          <p className="text-xs text-[var(--color-muted)] mt-0.5">四张牌算出24点</p>
        </div>
      </header>

      {/* Settings bar */}
      {settingsBar && (
        <div className="bg-[var(--color-surface)] border-b border-gray-100 px-6 py-2">
          {settingsBar}
        </div>
      )}

      {/* Main content */}
      <main className="flex-1 px-4 py-6">
        <div className="max-w-2xl mx-auto">
          {children}
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center text-xs text-[var(--color-muted)] py-3 border-t border-gray-100 opacity-60">
        24点计算器
      </footer>
    </div>
  );
}
