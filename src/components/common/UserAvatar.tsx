import type { AvatarColor } from '../../types';

const COLOR_MAP: Record<AvatarColor, string> = {
  indigo: 'bg-indigo-700 text-white',
  emerald: 'bg-emerald-700 text-white',
  amber: 'bg-amber-600 text-white',
  rose: 'bg-rose-600 text-white',
  slate: 'bg-zinc-800 text-white',
};

const SIZE_MAP = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-16 w-16 text-xl',
};

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'R';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

interface UserAvatarProps {
  name: string;
  color?: AvatarColor;
  size?: 'sm' | 'md' | 'lg';
}

export function UserAvatar({
  name,
  color = 'indigo',
  size = 'md',
}: UserAvatarProps) {
  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-full font-bold tracking-tight shadow-xs select-none ${COLOR_MAP[color]} ${SIZE_MAP[size]}`}
      aria-hidden="true"
    >
      {getInitials(name)}
    </div>
  );
}
