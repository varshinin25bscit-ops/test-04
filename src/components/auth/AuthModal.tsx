import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import type { AuthMode, DifficultyLevel, PasswordResetChallenge } from '../../types';
import { evaluatePasswordStrength } from '../../utils/authCrypto';
import type { AuthActionResult } from '../../utils/authService';
import { ReadoraLogo } from '../common/ReadoraLogo';

interface AuthModalProps {
  isOpen: boolean;
  initialMode?: AuthMode;
  onClose: () => void;
  onContinueAsGuest?: () => void;
  onLogin: (input: {
    email: string;
    password: string;
    rememberMe?: boolean;
  }) => Promise<AuthActionResult<unknown>>;
  onSignUp: (input: {
    fullName: string;
    email: string;
    password: string;
    preferredLevel?: DifficultyLevel;
    rememberMe?: boolean;
  }) => Promise<AuthActionResult<unknown>>;
  onDemoLogin: () => Promise<AuthActionResult<unknown>>;
  onRequestReset: (
    email: string
  ) => AuthActionResult<{ challenge: PasswordResetChallenge }>;
  onConfirmReset: (input: {
    email: string;
    code: string;
    newPassword: string;
  }) => Promise<AuthActionResult>;
}

const STRENGTH_COLORS = [
  'bg-zinc-200',
  'bg-rose-500',
  'bg-amber-500',
  'bg-indigo-500',
  'bg-emerald-500',
];

export function PasswordStrengthMeter({ password }: { password: string }) {
  if (!password) return null;
  const strength = evaluatePasswordStrength(password);

  return (
    <div className="mt-2 space-y-1.5">
      <div className="grid grid-cols-4 gap-1">
        {[1, 2, 3, 4].map((step) => (
          <div
            key={step}
            className={`h-1.5 rounded-full transition-colors ${
              strength.score >= step
                ? STRENGTH_COLORS[strength.score]
                : 'bg-zinc-200'
            }`}
          />
        ))}
      </div>
      <div className="flex items-center justify-between text-[11px]">
        <span className="font-semibold text-zinc-600">
          Strength: {strength.label}
        </span>
        {strength.issues.length > 0 && (
          <span className="text-zinc-500">Needs: {strength.issues[0]}</span>
        )}
      </div>
    </div>
  );
}

export function AuthModal({
  isOpen,
  initialMode = 'login',
  onClose,
  onContinueAsGuest,
  onLogin,
  onSignUp,
  onDemoLogin,
  onRequestReset,
  onConfirmReset,
}: AuthModalProps) {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [preferredLevel, setPreferredLevel] = useState<DifficultyLevel>('Intermediate');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);

  // Reset password workflow
  const [resetStep, setResetStep] = useState<'request' | 'verify'>('request');
  const [resetCodeInput, setResetCodeInput] = useState('');
  const [generatedChallenge, setGeneratedChallenge] =
    useState<PasswordResetChallenge | null>(null);

  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setMode(initialMode);
    setError('');
    setNotice('');
    setPassword('');
    setConfirmPassword('');
    setResetStep('request');
    setResetCodeInput('');
    setGeneratedChallenge(null);
  }, [isOpen, initialMode]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setError('');
    setNotice('');
    setPassword('');
    setConfirmPassword('');
    if (nextMode === 'forgot-password') {
      setResetStep('request');
      setResetCodeInput('');
      setGeneratedChallenge(null);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setSubmitting(true);
    try {
      const res = await onLogin({ email, password, rememberMe });
      if (!res.ok) {
        setError(res.error);
      } else {
        onClose();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await onSignUp({
        fullName,
        email,
        password,
        preferredLevel,
        rememberMe,
      });
      if (!res.ok) {
        setError(res.error);
      } else {
        onClose();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleRequestResetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    const res = onRequestReset(email);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setGeneratedChallenge(res.challenge);
    setResetStep('verify');
    setPassword('');
    setConfirmPassword('');
  };

  const handleConfirmResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await onConfirmReset({
        email,
        code: resetCodeInput,
        newPassword: password,
      });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setMode('login');
      setPassword('');
      setConfirmPassword('');
      setResetCodeInput('');
      setGeneratedChallenge(null);
      setNotice('Password updated! You can now sign in with your new password.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemo = async () => {
    setError('');
    setSubmitting(true);
    try {
      const res = await onDemoLogin();
      if (!res.ok) {
        setError(res.error);
      } else {
        onClose();
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-heading"
    >
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-100 bg-[#FAF8F5] px-6 py-4">
          <ReadoraLogo size="sm" />
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-zinc-400 transition hover:bg-zinc-200/70 hover:text-zinc-800"
            aria-label="Close authentication dialog"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[82vh] overflow-y-auto p-6">
          {/* Mode Tabs for Login / Signup */}
          {mode !== 'forgot-password' ? (
            <div className="mb-5 grid grid-cols-2 rounded-2xl bg-zinc-100 p-1">
              <button
                type="button"
                onClick={() => switchMode('login')}
                className={`rounded-xl py-2 text-xs font-bold transition ${
                  mode === 'login'
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                Log In
              </button>
              <button
                type="button"
                onClick={() => switchMode('signup')}
                className={`rounded-xl py-2 text-xs font-bold transition ${
                  mode === 'signup'
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                Create Account
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => switchMode('login')}
              className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-600 hover:text-indigo-700"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Log In
            </button>
          )}

          <h2
            id="auth-modal-heading"
            className="font-editorial text-2xl font-bold text-zinc-900"
          >
            {mode === 'login'
              ? 'Welcome back to Readora'
              : mode === 'signup'
              ? 'Create your study profile'
              : 'Reset your password'}
          </h2>
          <p className="mt-1 text-xs text-zinc-500">
            {mode === 'login'
              ? 'Sign in to access your reading progress, highlights, and flashcards.'
              : mode === 'signup'
              ? 'Your reading progress, annotations, and vocabulary deck are saved per profile in this browser.'
              : resetStep === 'request'
              ? 'Enter your account email to generate a time-limited 6-digit reset code.'
              : 'Enter the 6-digit verification code and choose a strong new password.'}
          </p>

          {notice && (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>{notice}</span>
            </div>
          )}

          {error && (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          {/* LOGIN FORM */}
          {mode === 'login' && (
            <form onSubmit={handleLoginSubmit} className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-zinc-700">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                  <input
                    required
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-zinc-300 py-2.5 pr-3.5 pl-10 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-xs font-semibold text-zinc-700">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => switchMode('forgot-password')}
                    className="text-xs font-semibold text-indigo-700 hover:text-indigo-900"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                  <input
                    required
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full rounded-xl border border-zinc-300 py-2.5 pr-10 pl-10 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute top-1/2 right-3 -translate-y-1/2 text-zinc-400 hover:text-zinc-700"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-xs text-zinc-600">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded accent-indigo-600"
                />
                Keep me signed in on this browser
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-indigo-700 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-800 disabled:bg-indigo-400"
              >
                {submitting ? 'Signing in...' : 'Log In'}
              </button>

              <button
                type="button"
                disabled={submitting}
                onClick={handleDemo}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-[#FAF8F5] py-2.5 text-xs font-semibold text-zinc-800 transition hover:border-indigo-300 hover:bg-indigo-50/50"
              >
                <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                Try Instant Demo Account
              </button>
            </form>
          )}

          {/* SIGN UP FORM */}
          {mode === 'signup' && (
            <form onSubmit={handleSignUpSubmit} className="mt-5 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-zinc-700">
                  Full Name
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                  <input
                    required
                    type="text"
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Alex Rivera"
                    className="w-full rounded-xl border border-zinc-300 py-2.5 pr-3.5 pl-10 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-zinc-700">
                    Email
                  </label>
                  <input
                    required
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-zinc-700">
                    Target Level
                  </label>
                  <select
                    value={preferredLevel}
                    onChange={(e) =>
                      setPreferredLevel(e.target.value as DifficultyLevel)
                    }
                    className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                  >
                    <option value="Foundational">Foundational (B1)</option>
                    <option value="Intermediate">Intermediate (B2)</option>
                    <option value="Advanced">Advanced (C1/C2)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-zinc-700">
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                  <input
                    required
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 8 chars, mixed case + number"
                    className="w-full rounded-xl border border-zinc-300 py-2.5 pr-10 pl-10 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute top-1/2 right-3 -translate-y-1/2 text-zinc-400 hover:text-zinc-700"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                <PasswordStrengthMeter password={password} />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-zinc-700">
                  Confirm Password
                </label>
                <input
                  required
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-indigo-700 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-800 disabled:bg-indigo-400"
              >
                {submitting ? 'Creating account...' : 'Create Free Account'}
              </button>
            </form>
          )}

          {/* PASSWORD RESET */}
          {mode === 'forgot-password' && resetStep === 'request' && (
            <form onSubmit={handleRequestResetSubmit} className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-zinc-700">
                  Registered Email Address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-zinc-300 py-2.5 pr-3.5 pl-10 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-indigo-700 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-800"
              >
                Generate Verification Code
              </button>
            </form>
          )}

          {mode === 'forgot-password' && resetStep === 'verify' && (
            <form onSubmit={handleConfirmResetSubmit} className="mt-5 space-y-4">
              {generatedChallenge && (
                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-950">
                  <p className="font-bold">Local Verification Code (15 min expiry)</p>
                  <p className="mt-1 text-amber-800">
                    Because Readora runs locally without a mail server, your 6-digit reset code for{' '}
                    <strong>{generatedChallenge.email}</strong> is:
                  </p>
                  <p className="mt-2 font-mono text-lg font-extrabold tracking-widest text-indigo-800">
                    {generatedChallenge.code}
                  </p>
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-semibold text-zinc-700">
                  6-Digit Verification Code
                </label>
                <div className="relative">
                  <KeyRound className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                  <input
                    required
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={resetCodeInput}
                    onChange={(e) => setResetCodeInput(e.target.value)}
                    placeholder="Enter 6-digit code"
                    className="w-full rounded-xl border border-zinc-300 py-2.5 pr-3.5 pl-10 font-mono text-sm tracking-widest outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-zinc-700">
                  New Password
                </label>
                <input
                  required
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Choose a strong new password"
                  className="w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                />
                <PasswordStrengthMeter password={password} />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-zinc-700">
                  Confirm New Password
                </label>
                <input
                  required
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-indigo-700 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-800"
              >
                {submitting ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          )}

          {onContinueAsGuest && (
            <div className="mt-5 border-t border-zinc-100 pt-4 text-center">
              <button
                type="button"
                onClick={onContinueAsGuest}
                className="text-xs font-semibold text-zinc-500 transition hover:text-zinc-900"
              >
                Continue as Guest (browse without an account) →
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
