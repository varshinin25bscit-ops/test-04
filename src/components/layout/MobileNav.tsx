import { useState } from 'react';
import {
  BarChart3,
  BookOpen,
  ClipboardCheck,
  Compass,
  Flame,
  Layers,
  LogIn,
  Menu,
  ShieldCheck,
  Sparkles,
  Trophy,
  UserCircle2,
  X,
} from 'lucide-react';
import type { AppTheme } from '../../hooks/useTheme';
import type { AppView, UserProfile } from '../../types';
import { ReadoraLogo } from '../common/ReadoraLogo';
import { ThemeToggle } from '../common/ThemeToggle';
import { UserAvatar } from '../common/UserAvatar';

interface MobileNavProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  dueFlashcards: number;
  streakDays: number;
}

const ITEMS: Array<{ id: AppView; label: string; icon: typeof Compass }> = [
  { id: 'dashboard', label: 'Today', icon: Compass },
  { id: 'library', label: 'Library', icon: BookOpen },
  { id: 'reader', label: 'Reader', icon: Sparkles },
  { id: 'challenges', label: 'Goals', icon: Trophy },
  { id: 'progress', label: 'Progress', icon: BarChart3 },
];

const DRAWER_ITEMS: Array<{ id: AppView; label: string; icon: typeof Compass }> = [
  { id: 'dashboard', label: 'Today Dashboard', icon: Compass },
  { id: 'library', label: 'Reading Library', icon: BookOpen },
  { id: 'reader', label: 'Studio Reader', icon: Sparkles },
  { id: 'vocabulary', label: 'Vocabulary Flashcards', icon: Layers },
  { id: 'challenges', label: 'Daily Challenges', icon: Trophy },
  { id: 'quiz-results', label: 'Quiz Results', icon: ClipboardCheck },
  { id: 'progress', label: 'Progress & Charts', icon: BarChart3 },
  { id: 'admin', label: 'Admin Dashboard', icon: ShieldCheck },
  { id: 'profile', label: 'Profile & Security', icon: UserCircle2 },
];

export function MobileHeader({
  streakDays,
  user,
  theme,
  activeView,
  onToggleTheme,
  onNavigate,
  onGoHome,
  onOpenProfile,
  onOpenAuth,
}: {
  streakDays: number;
  user: UserProfile | null;
  theme: AppTheme;
  activeView: AppView;
  onToggleTheme: () => void;
  onNavigate: (view: AppView) => void;
  onGoHome: () => void;
  onOpenProfile: () => void;
  onOpenAuth: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-zinc-200/80 bg-[#FAF8F5]/95 backdrop-blur-md md:hidden">
      <div className="flex items-center justify-between gap-2 px-4 py-2.5">
        <button
          type="button"
          onClick={onGoHome}
          className="text-left"
          title="Return to Readora overview"
        >
          <ReadoraLogo size="sm" darkText={theme !== 'dark'} />
        </button>

        <div className="flex items-center gap-1.5">
          <div className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-800">
            <Flame className="h-3.5 w-3.5 text-amber-500" />
            <span>{streakDays}d</span>
          </div>
          <ThemeToggle theme={theme} onToggle={onToggleTheme} compact />
          {user ? (
            <button
              type="button"
              onClick={onOpenProfile}
              aria-label="Open profile"
              title={user.fullName}
            >
              <UserAvatar
                name={user.fullName}
                color={user.avatarColor}
                size="sm"
              />
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="inline-flex items-center gap-1 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-700"
            >
              <LogIn className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-700"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          aria-label="Mobile full navigation"
          className="border-t border-zinc-200 bg-white px-3 py-2.5 shadow-lg"
        >
          <div className="grid grid-cols-2 gap-1.5">
            {DRAWER_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => {
                    onNavigate(item.id);
                    setMenuOpen(false);
                  }}
                  className={`flex items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold transition ${
                    isActive
                      ? 'bg-indigo-700 text-white'
                      : 'text-zinc-700 hover:bg-zinc-100'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}

export function MobileBottomNav({
  activeView,
  onNavigate,
  dueFlashcards,
}: MobileNavProps) {
  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-zinc-200 bg-white/95 px-2 py-1.5 backdrop-blur-md md:hidden"
    >
      {ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive = activeView === item.id;
        return (
          <button
            key={item.id}
            type="button"
            aria-current={isActive ? 'page' : undefined}
            onClick={() => onNavigate(item.id)}
            className={`relative flex flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 text-[11px] font-medium transition ${
              isActive ? 'text-indigo-700' : 'text-zinc-500 hover:text-zinc-900'
            }`}
          >
            <Icon className={`h-5 w-5 ${isActive ? 'stroke-[2.3]' : ''}`} />
            <span>{item.label}</span>
            {item.id === 'vocabulary' && dueFlashcards > 0 && (
              <span className="absolute top-1 right-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-bold text-white">
                {dueFlashcards}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
}
