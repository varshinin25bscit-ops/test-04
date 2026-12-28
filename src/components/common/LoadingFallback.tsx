import { Loader2 } from 'lucide-react';

export function LoadingFallback({ label = 'Loading workspace...' }: { label?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[320px] flex-col items-center justify-center gap-3 rounded-3xl border border-zinc-200/80 bg-white/70 p-8 text-center"
    >
      <Loader2 className="h-7 w-7 animate-spin text-indigo-600" />
      <p className="text-xs font-semibold text-zinc-600">{label}</p>
    </div>
  );
}
