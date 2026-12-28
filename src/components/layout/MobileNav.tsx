import {
  BarChart3,
  BookOpen,
  Compass,
  Flame,
  Layers,
  LogIn,
  Sparkles,
} from 'lucide-react';
import type { AppView, UserProfile } from '../../types';
import { ReadoraLogo } from '../common/ReadoraLogo';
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
  { id: 'vocabulary', label: 'Vocab', icon: Layers },
  { id: 'progress', label: 'Progress', icon: BarChart3 },
];

export function MobileHeader({
  streakDays,
  user,
  onGoHome,
  onOpenProfile,
  onOpenAuth,
}: {
  streakDays: number;
  user: UserProfile | null;
  onGoHome: () => void;
  onOpenProfile: () => void;
  onOpenAuth: () => void;
}) {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-zinc-200/80 bg-[#FAF8F5]/95 px-4 py-3 backdrop-blur-md md:hidden">
      <button
        type="button"
        onClick={onGoHome}
        className="text-left"
        title="Return to Readora overview"
      >
        <ReadoraLogo size="sm" />
      </button>
      <div className="flex items-center gap-2">
        <div className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">
          <Flame className="h-3.5 w-3.5 text-amber-500" />
          <span>{streakDays}d</span>
        </div>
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
            className="inline-flex items-center gap-1 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700"
          >
            <LogIn className="h-3.5 w-3.5" />
            Sign In
          </button>
        )}
      </div>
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
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-zinc-200 bg-white/95 px-2 py-1.5 backdrop-blur-md md:hidden"
    >
      {ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive = activeView === item.id;
        return (
          <button
            key={item.id}
            type="button"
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
