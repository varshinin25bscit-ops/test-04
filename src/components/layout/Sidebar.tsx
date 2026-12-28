import {
  BarChart3,
  BookOpen,
  ClipboardCheck,
  Compass,
  Flame,
  Layers,
  LogIn,
  LogOut,
  ShieldCheck,
  Sparkles,
  Trophy,
  UserCircle2,
} from 'lucide-react';
import type { AppTheme } from '../../hooks/useTheme';
import type { AppView, UserProfile } from '../../types';
import { isSupabaseConfigured } from '../../lib/supabaseClient';
import { ReadoraLogo } from '../common/ReadoraLogo';
import { ThemeToggle } from '../common/ThemeToggle';
import { UserAvatar } from '../common/UserAvatar';

interface SidebarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  user: UserProfile | null;
  theme: AppTheme;
  onToggleTheme: () => void;
  onOpenAuth: (mode: 'login' | 'signup') => void;
  onLogout: () => void;
  dueFlashcards: number;
  todayMinutes: number;
  dailyGoalMinutes: number;
  streakDays: number;
  activePassageTitle?: string;
}

const NAV_ITEMS: Array<{
  id: AppView;
  label: string;
  icon: typeof Compass;
}> = [
  { id: 'dashboard', label: 'Today', icon: Compass },
  { id: 'library', label: 'Library', icon: BookOpen },
  { id: 'reader', label: 'Studio Reader', icon: Sparkles },
  { id: 'vocabulary', label: 'Vocabulary', icon: Layers },
  { id: 'challenges', label: 'Challenges', icon: Trophy },
  { id: 'quiz-results', label: 'Quiz Results', icon: ClipboardCheck },
  { id: 'progress', label: 'Progress', icon: BarChart3 },
  { id: 'admin', label: 'Admin', icon: ShieldCheck },
  { id: 'profile', label: 'Profile', icon: UserCircle2 },
];

export function Sidebar({
  activeView,
  onNavigate,
  user,
  theme,
  onToggleTheme,
  onOpenAuth,
  onLogout,
  dueFlashcards,
  todayMinutes,
  dailyGoalMinutes,
  streakDays,
  activePassageTitle,
}: SidebarProps) {
  const goalPct = Math.min(100, Math.round((todayMinutes / dailyGoalMinutes) * 100));
  const cloudEnabled = isSupabaseConfigured();

  return (
    <aside className="hidden md:flex md:w-64 md:shrink-0 md:flex-col md:border-r md:border-zinc-200/80 md:bg-[#F5F2EC]/85 md:backdrop-blur-sm">
      {/* Brand + Theme Switcher */}
      <div className="flex items-center justify-between gap-2 px-4 py-5">
        <button
          type="button"
          onClick={() => onNavigate('landing')}
          className="rounded-xl text-left transition hover:opacity-85"
          title="Return to Readora overview"
        >
          <ReadoraLogo size="sm" showTagline darkText={theme !== 'dark'} />
        </button>
        <ThemeToggle theme={theme} onToggle={onToggleTheme} compact />
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-3 py-2" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`group flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition-all ${
                isActive
                  ? 'bg-indigo-700 text-white shadow-sm'
                  : 'text-zinc-700 hover:bg-zinc-200/60 hover:text-zinc-950'
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon
                  className={`h-4 w-4 ${
                    isActive ? 'text-indigo-100' : 'text-zinc-500 group-hover:text-zinc-800'
                  }`}
                />
                <span>{item.label}</span>
              </span>
              {item.id === 'vocabulary' && dueFlashcards > 0 && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {dueFlashcards}
                </span>
              )}
            </button>
          );
        })}

        {activePassageTitle && (
          <div className="mt-4 px-1 pt-4 border-t border-zinc-200/70">
            <p className="px-2.5 text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
              Active Reading
            </p>
            <button
              type="button"
              onClick={() => onNavigate('reader')}
              className="mt-1.5 w-full rounded-xl border border-zinc-200/80 bg-white/80 px-3 py-2.5 text-left transition hover:border-indigo-300 hover:bg-white"
            >
              <p className="line-clamp-2 text-xs font-semibold text-zinc-800">
                {activePassageTitle}
              </p>
              <p className="mt-1 text-[11px] font-medium text-indigo-600">
                Return to passage →
              </p>
            </button>
          </div>
        )}
      </nav>

      {/* Daily Goal Widget */}
      <div className="m-3 rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-zinc-700">Daily Goal</span>
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-700">
            <Flame className="h-3.5 w-3.5 text-amber-500" />
            {streakDays}d
          </span>
        </div>
        <div className="mt-2.5 flex items-baseline justify-between">
          <span className="text-lg font-bold text-zinc-900">
            {todayMinutes} <span className="text-xs font-normal text-zinc-500">/ {dailyGoalMinutes} min</span>
          </span>
          <span className="text-xs font-semibold text-indigo-600">{goalPct}%</span>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-zinc-100">
          <div
            className="h-full rounded-full bg-indigo-600 transition-all duration-500"
            style={{ width: `${goalPct}%` }}
          />
        </div>
      </div>

      {/* User Account Bar */}
      <div className="mx-3 mb-3 rounded-2xl border border-zinc-200/80 bg-white/90 p-3 shadow-xs">
        {user ? (
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="flex min-w-0 flex-1 items-center gap-2.5 text-left transition hover:opacity-80"
            >
              <UserAvatar
                name={user.fullName}
                color={user.avatarColor}
                size="sm"
              />
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-zinc-900">
                  {user.fullName}
                </p>
                <p className="truncate text-[11px] text-zinc-500">{user.email}</p>
              </div>
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-rose-50 hover:text-rose-600"
              aria-label="Log out"
              title="Log out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => onOpenAuth('login')}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-50 py-2 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100"
          >
            <LogIn className="h-3.5 w-3.5" />
            Sign In / Create Account
          </button>
        )}
        <p className="mt-2 text-center text-[10px] font-medium text-zinc-400">
          Storage: {cloudEnabled ? 'Supabase Cloud Sync' : 'Local Browser Vault'}
        </p>
      </div>
    </aside>
  );
}
