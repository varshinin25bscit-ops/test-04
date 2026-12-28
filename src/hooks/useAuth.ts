import { useCallback, useState } from 'react';
import type { DifficultyLevel, UserProfile } from '../types';
import {
  changeUserPassword,
  clearActiveSession,
  confirmPasswordReset,
  createPasswordResetChallenge,
  deleteUserAccount,
  getBrowserAuthStorage,
  loginUser,
  readStoredAccounts,
  resolveCurrentUser,
  signUpUser,
  updateUserProfile,
} from '../utils/authService';

export const DEMO_ACCOUNT = {
  fullName: 'Elena Scholar',
  email: 'scholar@readora.app',
  password: 'Readora2026!',
};

export function useAuth() {
  const [user, setUser] = useState<UserProfile | null>(() => {
    const ctx = getBrowserAuthStorage();
    return ctx ? resolveCurrentUser(ctx) : null;
  });

  const signUp = useCallback(
    async (input: {
      fullName: string;
      email: string;
      password: string;
      preferredLevel?: DifficultyLevel;
      rememberMe?: boolean;
    }) => {
      const ctx = getBrowserAuthStorage();
      if (!ctx) return { ok: false as const, error: 'Browser storage unavailable.' };
      const res = await signUpUser(ctx, input);
      if (res.ok) setUser(res.user);
      return res;
    },
    []
  );

  const login = useCallback(
    async (input: { email: string; password: string; rememberMe?: boolean }) => {
      const ctx = getBrowserAuthStorage();
      if (!ctx) return { ok: false as const, error: 'Browser storage unavailable.' };
      const res = await loginUser(ctx, input);
      if (res.ok) setUser(res.user);
      return res;
    },
    []
  );

  const loginWithDemo = useCallback(async () => {
    const ctx = getBrowserAuthStorage();
    if (!ctx) return { ok: false as const, error: 'Browser storage unavailable.' };
    const existing = readStoredAccounts(ctx.local).some(
      (a) => a.profile.email.toLowerCase() === DEMO_ACCOUNT.email
    );
    if (!existing) {
      const created = await signUpUser(ctx, {
        ...DEMO_ACCOUNT,
        preferredLevel: 'Intermediate',
        rememberMe: true,
      });
      if (created.ok) setUser(created.user);
      return created;
    }
    const signedIn = await loginUser(ctx, {
      email: DEMO_ACCOUNT.email,
      password: DEMO_ACCOUNT.password,
      rememberMe: true,
    });
    if (signedIn.ok) setUser(signedIn.user);
    return signedIn;
  }, []);

  const logout = useCallback(() => {
    const ctx = getBrowserAuthStorage();
    if (ctx) clearActiveSession(ctx);
    setUser(null);
  }, []);

  const requestPasswordReset = useCallback((email: string) => {
    const ctx = getBrowserAuthStorage();
    if (!ctx) return { ok: false as const, error: 'Browser storage unavailable.' };
    return createPasswordResetChallenge(ctx, email);
  }, []);

  const resetPassword = useCallback(
    async (input: { email: string; code: string; newPassword: string }) => {
      const ctx = getBrowserAuthStorage();
      if (!ctx) return { ok: false as const, error: 'Browser storage unavailable.' };
      return confirmPasswordReset(ctx, input);
    },
    []
  );

  const updateProfile = useCallback(
    (
      patch: Partial<
        Pick<UserProfile, 'fullName' | 'bio' | 'preferredLevel' | 'avatarColor'>
      >
    ) => {
      const ctx = getBrowserAuthStorage();
      if (!ctx || !user) {
        return { ok: false as const, error: 'You must be signed in.' };
      }
      const res = updateUserProfile(ctx, user.id, patch);
      if (res.ok) setUser(res.user);
      return res;
    },
    [user]
  );

  const changePassword = useCallback(
    async (input: { currentPassword: string; newPassword: string }) => {
      const ctx = getBrowserAuthStorage();
      if (!ctx || !user) {
        return { ok: false as const, error: 'You must be signed in.' };
      }
      return changeUserPassword(ctx, user.id, input);
    },
    [user]
  );

  const deleteAccount = useCallback(
    async (password: string) => {
      const ctx = getBrowserAuthStorage();
      if (!ctx || !user) {
        return { ok: false as const, error: 'You must be signed in.' };
      }
      const res = await deleteUserAccount(ctx, user.id, password);
      if (res.ok) setUser(null);
      return res;
    },
    [user]
  );

  return {
    user,
    isAuthenticated: user !== null,
    signUp,
    login,
    loginWithDemo,
    logout,
    requestPasswordReset,
    resetPassword,
    updateProfile,
    changePassword,
    deleteAccount,
  };
}
