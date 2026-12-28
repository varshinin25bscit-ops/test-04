import { Moon, Sun } from 'lucide-react';
import type { AppTheme } from '../../hooks/useTheme';

interface ThemeToggleProps {
  theme: AppTheme;
  onToggle: () => void;
  compact?: boolean;
}

export function ThemeToggle({
  theme,
  onToggle,
  compact = false,
}: ThemeToggleProps) {
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      aria-pressed={isDark}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className={`inline-flex items-center justify-center gap-1.5 rounded-xl border text-xs font-semibold transition-all duration-200 ${
        compact ? 'h-9 w-9 p-0' : 'px-3 py-2'
      } ${
        isDark
          ? 'border-zinc-700 bg-zinc-800 text-amber-300 hover:bg-zinc-700'
          : 'border-zinc-200 bg-white text-zinc-700 hover:border-indigo-300 hover:bg-indigo-50/60 hover:text-indigo-700'
      }`}
    >
      {isDark ? (
        <Sun className="h-4 w-4 transition-transform duration-300" />
      ) : (
        <Moon className="h-4 w-4 transition-transform duration-300" />
      )}
      {!compact && <span>{isDark ? 'Light' : 'Dark'}</span>}
    </button>
  );
}
