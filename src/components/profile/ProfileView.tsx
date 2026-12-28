import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  KeyRound,
  LogIn,
  LogOut,
  ShieldAlert,
  Trash2,
  UserCheck,
} from 'lucide-react';
import type { AvatarColor, DifficultyLevel, UserProfile } from '../../types';
import type { AuthActionResult } from '../../utils/authService';
import { PasswordStrengthMeter } from '../auth/AuthModal';
import { Badge } from '../common/Badge';
import { UserAvatar } from '../common/UserAvatar';
import { PageHeader } from '../layout/PageHeader';

interface ProfileViewProps {
  user: UserProfile | null;
  metrics: {
    masteredPassages: number;
    totalMinutesRead: number;
    masteredFlashcards: number;
    streakDays: number;
  };
  onOpenAuth: (mode: 'login' | 'signup') => void;
  onUpdateProfile: (
    patch: Partial<
      Pick<UserProfile, 'fullName' | 'bio' | 'preferredLevel' | 'avatarColor'>
    >
  ) => AuthActionResult<unknown>;
  onChangePassword: (input: {
    currentPassword: string;
    newPassword: string;
  }) => Promise<AuthActionResult>;
  onLogout: () => void;
  onDeleteAccount: (password: string) => Promise<AuthActionResult>;
}

const AVATAR_SWATCHES: Array<{ id: AvatarColor; label: string; bg: string }> = [
  { id: 'indigo', label: 'Indigo', bg: 'bg-indigo-700' },
  { id: 'emerald', label: 'Emerald', bg: 'bg-emerald-700' },
  { id: 'amber', label: 'Amber', bg: 'bg-amber-600' },
  { id: 'rose', label: 'Rose', bg: 'bg-rose-600' },
  { id: 'slate', label: 'Ink', bg: 'bg-zinc-800' },
];

export function ProfileView({
  user,
  metrics,
  onOpenAuth,
  onUpdateProfile,
  onChangePassword,
  onLogout,
  onDeleteAccount,
}: ProfileViewProps) {
  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [bio, setBio] = useState(user?.bio ?? '');
  const [preferredLevel, setPreferredLevel] = useState<DifficultyLevel>(
    user?.preferredLevel ?? 'Intermediate'
  );
  const [avatarColor, setAvatarColor] = useState<AvatarColor>(
    user?.avatarColor ?? 'indigo'
  );
  const [profileNotice, setProfileNotice] = useState('');
  const [profileError, setProfileError] = useState('');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [passwordNotice, setPasswordNotice] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteError, setDeleteError] = useState('');

  useEffect(() => {
    setFullName(user?.fullName ?? '');
    setBio(user?.bio ?? '');
    setPreferredLevel(user?.preferredLevel ?? 'Intermediate');
    setAvatarColor(user?.avatarColor ?? 'indigo');
    setProfileNotice('');
    setProfileError('');
  }, [user]);

  if (!user) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Account & Profile"
          title="Guest Reading Session"
          description="Create a free Readora profile or log in to keep your reading progress, annotations, and flashcards separated per learner."
        />

        <div className="rounded-3xl border border-zinc-200/90 bg-white p-8 text-center shadow-xs">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-700">
            <UserCheck className="h-7 w-7" />
          </div>
          <h2 className="font-editorial mt-4 text-2xl font-bold text-zinc-900">
            You are currently reading as a Guest
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-zinc-600">
            Sign up for a personal profile to customize your reading level, save preferences, and protect your study workspace with a password.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => onOpenAuth('signup')}
              className="rounded-xl bg-indigo-700 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-800"
            >
              Create Account
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-300 bg-white px-6 py-2.5 text-sm font-semibold text-zinc-800 hover:bg-zinc-50"
            >
              <LogIn className="h-4 w-4" />
              Log In
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError('');
    setProfileNotice('');
    const res = onUpdateProfile({
      fullName,
      bio,
      preferredLevel,
      avatarColor,
    });
    if (!res.ok) {
      setProfileError(res.error);
    } else {
      setProfileNotice('Profile changes saved.');
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordNotice('');
    if (newPassword !== confirmNewPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }
    setChangingPassword(true);
    try {
      const res = await onChangePassword({ currentPassword, newPassword });
      if (!res.ok) {
        setPasswordError(res.error);
      } else {
        setCurrentPassword('');
        setNewPassword('');
        setConfirmNewPassword('');
        setPasswordNotice('Password updated securely.');
      }
    } finally {
      setChangingPassword(false);
    }
  };

  const handleDeleteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setDeleteError('');
    const res = await onDeleteAccount(deletePassword);
    if (!res.ok) {
      setDeleteError(res.error);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Learner Account"
        title="Profile & Security"
        description="Manage your personal reading profile, target comprehension difficulty, and account credentials."
        actions={
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-2 rounded-xl border border-zinc-300 bg-white px-4 py-2 text-xs font-semibold text-zinc-800 shadow-xs transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
          >
            <LogOut className="h-4 w-4" />
            Log Out
          </button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Summary Column */}
        <div className="space-y-6 lg:col-span-4">
          <div className="rounded-3xl border border-zinc-200/90 bg-white p-6 text-center shadow-xs">
            <div className="flex justify-center">
              <UserAvatar name={user.fullName} color={user.avatarColor} size="lg" />
            </div>
            <h2 className="font-editorial mt-4 text-2xl font-bold text-zinc-900">
              {user.fullName}
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500">{user.email}</p>
            <div className="mt-3 flex justify-center gap-2">
              <Badge tone="indigo">{user.preferredLevel}</Badge>
              <Badge tone="emerald">{metrics.streakDays}d streak</Badge>
            </div>

            {user.bio && (
              <p className="mt-4 rounded-2xl bg-[#FAF8F5] p-3 text-xs leading-relaxed text-zinc-600">
                {user.bio}
              </p>
            )}

            <div className="mt-5 grid grid-cols-3 gap-2 border-t border-zinc-100 pt-4 text-center">
              <div>
                <p className="text-lg font-bold text-zinc-900">
                  {metrics.masteredPassages}
                </p>
                <p className="text-[11px] text-zinc-500">Mastered</p>
              </div>
              <div>
                <p className="text-lg font-bold text-zinc-900">
                  {metrics.totalMinutesRead}m
                </p>
                <p className="text-[11px] text-zinc-500">Read Time</p>
              </div>
              <div>
                <p className="text-lg font-bold text-zinc-900">
                  {metrics.masteredFlashcards}
                </p>
                <p className="text-[11px] text-zinc-500">Words</p>
              </div>
            </div>

            <p className="mt-4 text-[11px] text-zinc-400">
              Member since {new Date(user.createdAt).toLocaleDateString()}
            </p>
          </div>

          {/* Danger Zone */}
          <div className="rounded-3xl border border-rose-200/80 bg-white p-5 shadow-xs">
            <div className="flex items-center gap-2 text-rose-700">
              <ShieldAlert className="h-4 w-4" />
              <h3 className="text-sm font-bold">Danger Zone</h3>
            </div>
            <p className="mt-1.5 text-xs text-zinc-600">
              Permanently delete this profile and all reading progress stored under it.
            </p>

            {!showDeleteConfirm ? (
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(true)}
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-rose-200 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete Account
              </button>
            ) : (
              <form onSubmit={handleDeleteSubmit} className="mt-3 space-y-2.5">
                <input
                  required
                  type="password"
                  value={deletePassword}
                  onChange={(e) => setDeletePassword(e.target.value)}
                  placeholder="Confirm password to delete"
                  className="w-full rounded-xl border border-rose-200 px-3 py-2 text-xs outline-none focus:border-rose-500"
                />
                {deleteError && (
                  <p className="text-xs font-medium text-rose-600">{deleteError}</p>
                )}
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="rounded-xl bg-rose-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
                  >
                    Confirm Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowDeleteConfirm(false);
                      setDeletePassword('');
                      setDeleteError('');
                    }}
                    className="rounded-xl border border-zinc-300 px-3 py-1.5 text-xs font-medium text-zinc-600"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Right Edit Forms */}
        <div className="space-y-6 lg:col-span-8">
          <form
            onSubmit={handleSaveProfile}
            className="rounded-3xl border border-zinc-200/90 bg-white p-6 shadow-xs"
          >
            <h3 className="text-base font-bold text-zinc-900">Personal Information</h3>
            <p className="mt-0.5 text-xs text-zinc-500">
              Customize your display name, study focus, and avatar accent.
            </p>

            {profileNotice && (
              <div className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-4 w-4" />
                {profileNotice}
              </div>
            )}
            {profileError && (
              <div className="mt-4 rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                {profileError}
              </div>
            )}

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-zinc-700">
                  Full Name
                </label>
                <input
                  required
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-zinc-700">
                  Preferred Reading Difficulty
                </label>
                <select
                  value={preferredLevel}
                  onChange={(e) =>
                    setPreferredLevel(e.target.value as DifficultyLevel)
                  }
                  className="w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                >
                  <option value="Foundational">Foundational (B1)</option>
                  <option value="Intermediate">Intermediate (B2)</option>
                  <option value="Advanced">Advanced (C1/C2)</option>
                </select>
              </div>
            </div>

            <div className="mt-4">
              <label className="mb-1.5 block text-xs font-semibold text-zinc-700">
                Reading Goal / Study Bio
              </label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="e.g., Preparing for analytical reading exams and building cross-disciplinary vocabulary."
                className="w-full rounded-2xl border border-zinc-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div className="mt-4">
              <p className="mb-2 text-xs font-semibold text-zinc-700">Avatar Theme</p>
              <div className="flex flex-wrap gap-2.5">
                {AVATAR_SWATCHES.map((swatch) => (
                  <button
                    key={swatch.id}
                    type="button"
                    onClick={() => setAvatarColor(swatch.id)}
                    className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                      avatarColor === swatch.id
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-800'
                        : 'border-zinc-200 text-zinc-600 hover:bg-zinc-50'
                    }`}
                  >
                    <span className={`h-3 w-3 rounded-full ${swatch.bg}`} />
                    {swatch.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="submit"
                className="rounded-xl bg-indigo-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-800"
              >
                Save Profile
              </button>
            </div>
          </form>

          {/* Password Update Form */}
          <form
            onSubmit={handlePasswordSubmit}
            className="rounded-3xl border border-zinc-200/90 bg-white p-6 shadow-xs"
          >
            <div className="flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-indigo-600" />
              <h3 className="text-base font-bold text-zinc-900">Change Password</h3>
            </div>
            <p className="mt-0.5 text-xs text-zinc-500">
              Update your account password using salted PBKDF2 hashing.
            </p>

            {passwordNotice && (
              <div className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-4 w-4" />
                {passwordNotice}
              </div>
            )}
            {passwordError && (
              <div className="mt-4 rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                {passwordError}
              </div>
            )}

            <div className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-zinc-700">
                  Current Password
                </label>
                <input
                  required
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-zinc-700">
                    New Password
                  </label>
                  <input
                    required
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                  />
                  <PasswordStrengthMeter password={newPassword} />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-zinc-700">
                    Confirm New Password
                  </label>
                  <input
                    required
                    type="password"
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    className="w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="submit"
                disabled={changingPassword}
                className="rounded-xl bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:bg-zinc-400"
              >
                {changingPassword ? 'Updating...' : 'Update Password'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
