import type { ReactNode } from 'react';
import { Lock, LogIn, UserPlus } from 'lucide-react';

interface ProtectedRouteProps {
  isAuthenticated: boolean;
  title?: string;
  description?: string;
  onLogin: () => void;
  onSignUp: () => void;
  children: ReactNode;
}

export function ProtectedRoute({
  isAuthenticated,
  title = 'Sign in required',
  description = 'Please log in to your Readora account to access this protected workspace.',
  onLogin,
  onSignUp,
  children,
}: ProtectedRouteProps) {
  if (isAuthenticated) {
    return <>{children}</>;
  }

  return (
    <div className="mx-auto max-w-xl rounded-3xl border border-zinc-200/90 bg-white p-8 text-center shadow-sm">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-700">
        <Lock className="h-7 w-7" />
      </div>
      <h2 className="font-editorial mt-4 text-2xl font-bold text-zinc-900">
        {title}
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-zinc-600">{description}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={onLogin}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-800"
        >
          <LogIn className="h-4 w-4" />
          Log In
        </button>
        <button
          type="button"
          onClick={onSignUp}
          className="inline-flex items-center gap-2 rounded-xl border border-zinc-300 bg-white px-5 py-2.5 text-sm font-semibold text-zinc-800 hover:bg-zinc-50"
        >
          <UserPlus className="h-4 w-4" />
          Create Account
        </button>
      </div>
    </div>
  );
}
