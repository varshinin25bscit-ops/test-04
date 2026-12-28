import type {
  AuthSession,
  AvatarColor,
  DifficultyLevel,
  PasswordResetChallenge,
  StoredUserAccount,
  UserProfile,
} from '../types';
import {
  evaluatePasswordStrength,
  generateResetCode,
  generateSalt,
  generateToken,
  hashPassword,
  validateEmail,
  verifyPassword,
} from './authCrypto';

export const USERS_STORAGE_KEY = 'readora.auth.users.v1';
export const SESSION_STORAGE_KEY = 'readora.auth.session.v1';
export const RESET_STORAGE_KEY = 'readora.auth.reset.v1';
export const RESET_CODE_TTL_MS = 15 * 60 * 1000;

export interface StorageLike {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
}

export interface AuthStorageContext {
  local: StorageLike;
  session: StorageLike;
}

export type AuthActionResult<T = undefined> =
  | (T extends undefined ? { ok: true } : { ok: true } & T)
  | { ok: false; error: string };

const AVATAR_COLORS: AvatarColor[] = ['indigo', 'emerald', 'amber', 'rose', 'slate'];

export function getBrowserAuthStorage(): AuthStorageContext | null {
  if (typeof window === 'undefined') return null;
  return {
    local: window.localStorage,
    session: window.sessionStorage,
  };
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function readStoredAccounts(storage: StorageLike): StoredUserAccount[] {
  try {
    const raw = storage.getItem(USERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StoredUserAccount[]) : [];
  } catch {
    return [];
  }
}

function writeStoredAccounts(storage: StorageLike, accounts: StoredUserAccount[]): void {
  storage.setItem(USERS_STORAGE_KEY, JSON.stringify(accounts));
}

export function readActiveSession(ctx: AuthStorageContext): AuthSession | null {
  try {
    const rawSession =
      ctx.session.getItem(SESSION_STORAGE_KEY) ??
      ctx.local.getItem(SESSION_STORAGE_KEY);
    if (!rawSession) return null;
    return JSON.parse(rawSession) as AuthSession;
  } catch {
    return null;
  }
}

export function writeActiveSession(ctx: AuthStorageContext, session: AuthSession): void {
  ctx.local.removeItem(SESSION_STORAGE_KEY);
  ctx.session.removeItem(SESSION_STORAGE_KEY);
  const serialized = JSON.stringify(session);
  if (session.rememberMe) {
    ctx.local.setItem(SESSION_STORAGE_KEY, serialized);
  } else {
    ctx.session.setItem(SESSION_STORAGE_KEY, serialized);
  }
}

export function clearActiveSession(ctx: AuthStorageContext): void {
  ctx.local.removeItem(SESSION_STORAGE_KEY);
  ctx.session.removeItem(SESSION_STORAGE_KEY);
}

export function resolveCurrentUser(ctx: AuthStorageContext): UserProfile | null {
  const session = readActiveSession(ctx);
  if (!session) return null;
  const accounts = readStoredAccounts(ctx.local);
  const found = accounts.find((acc) => acc.profile.id === session.userId);
  return found?.profile ?? null;
}

export async function signUpUser(
  ctx: AuthStorageContext,
  input: {
    fullName: string;
    email: string;
    password: string;
    preferredLevel?: DifficultyLevel;
    rememberMe?: boolean;
  }
): Promise<AuthActionResult<{ user: UserProfile; session: AuthSession }>> {
  const fullName = input.fullName.trim();
  const email = normalizeEmail(input.email);

  if (fullName.length < 2) {
    return { ok: false, error: 'Please enter your full name (at least 2 characters).' };
  }
  if (!validateEmail(email)) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }

  const strength = evaluatePasswordStrength(input.password);
  if (!strength.valid) {
    return {
      ok: false,
      error: `Password needs: ${strength.issues.join(', ')}.`,
    };
  }

  const accounts = readStoredAccounts(ctx.local);
  if (accounts.some((a) => normalizeEmail(a.profile.email) === email)) {
    return {
      ok: false,
      error: 'An account with this email already exists. Try logging in instead.',
    };
  }

  const now = new Date().toISOString();
  const salt = generateSalt();
  const passwordHash = await hashPassword(input.password, salt);
  const avatarColor = AVATAR_COLORS[accounts.length % AVATAR_COLORS.length];

  const profile: UserProfile = {
    id: `usr-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    fullName,
    email,
    bio: '',
    preferredLevel: input.preferredLevel ?? 'Intermediate',
    avatarColor,
    createdAt: now,
    updatedAt: now,
  };

  const account: StoredUserAccount = {
    profile,
    passwordSalt: salt,
    passwordHash,
  };

  writeStoredAccounts(ctx.local, [...accounts, account]);

  const session: AuthSession = {
    userId: profile.id,
    token: generateToken(),
    rememberMe: input.rememberMe ?? true,
    signedInAt: now,
  };
  writeActiveSession(ctx, session);

  return { ok: true, user: profile, session };
}

export async function loginUser(
  ctx: AuthStorageContext,
  input: {
    email: string;
    password: string;
    rememberMe?: boolean;
  }
): Promise<AuthActionResult<{ user: UserProfile; session: AuthSession }>> {
  const email = normalizeEmail(input.email);
  if (!validateEmail(email)) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }
  if (!input.password) {
    return { ok: false, error: 'Please enter your password.' };
  }

  const accounts = readStoredAccounts(ctx.local);
  const account = accounts.find((a) => normalizeEmail(a.profile.email) === email);
  if (!account) {
    return { ok: false, error: 'No account found for that email address.' };
  }

  const matches = await verifyPassword(
    input.password,
    account.passwordSalt,
    account.passwordHash
  );
  if (!matches) {
    return { ok: false, error: 'Incorrect password. Please try again or reset it.' };
  }

  const session: AuthSession = {
    userId: account.profile.id,
    token: generateToken(),
    rememberMe: input.rememberMe ?? true,
    signedInAt: new Date().toISOString(),
  };
  writeActiveSession(ctx, session);

  return { ok: true, user: account.profile, session };
}

export function createPasswordResetChallenge(
  ctx: AuthStorageContext,
  rawEmail: string,
  nowMs: number = Date.now()
): AuthActionResult<{ challenge: PasswordResetChallenge }> {
  const email = normalizeEmail(rawEmail);
  if (!validateEmail(email)) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }

  const accounts = readStoredAccounts(ctx.local);
  const exists = accounts.some((a) => normalizeEmail(a.profile.email) === email);
  if (!exists) {
    return {
      ok: false,
      error: 'No registered Readora account matches that email address.',
    };
  }

  const challenge: PasswordResetChallenge = {
    email,
    code: generateResetCode(),
    expiresAt: nowMs + RESET_CODE_TTL_MS,
  };
  ctx.session.setItem(RESET_STORAGE_KEY, JSON.stringify(challenge));

  return { ok: true, challenge };
}

export async function confirmPasswordReset(
  ctx: AuthStorageContext,
  input: {
    email: string;
    code: string;
    newPassword: string;
  },
  nowMs: number = Date.now()
): Promise<AuthActionResult> {
  const email = normalizeEmail(input.email);
  const code = input.code.trim();

  const rawChallenge = ctx.session.getItem(RESET_STORAGE_KEY);
  if (!rawChallenge) {
    return { ok: false, error: 'No active reset code found. Request a new code first.' };
  }

  let challenge: PasswordResetChallenge;
  try {
    challenge = JSON.parse(rawChallenge) as PasswordResetChallenge;
  } catch {
    return { ok: false, error: 'Reset verification data expired. Request a new code.' };
  }

  if (normalizeEmail(challenge.email) !== email) {
    return { ok: false, error: 'Reset code does not match this email address.' };
  }
  if (nowMs > challenge.expiresAt) {
    ctx.session.removeItem(RESET_STORAGE_KEY);
    return { ok: false, error: 'This verification code has expired. Request a new one.' };
  }
  if (challenge.code !== code) {
    return { ok: false, error: 'Invalid 6-digit verification code.' };
  }

  const strength = evaluatePasswordStrength(input.newPassword);
  if (!strength.valid) {
    return {
      ok: false,
      error: `New password needs: ${strength.issues.join(', ')}.`,
    };
  }

  const accounts = readStoredAccounts(ctx.local);
  const targetIdx = accounts.findIndex((a) => normalizeEmail(a.profile.email) === email);
  if (targetIdx === -1) {
    return { ok: false, error: 'Account could not be found.' };
  }

  const nextSalt = generateSalt();
  const nextHash = await hashPassword(input.newPassword, nextSalt);
  const updated = [...accounts];
  updated[targetIdx] = {
    ...updated[targetIdx],
    passwordSalt: nextSalt,
    passwordHash: nextHash,
    profile: {
      ...updated[targetIdx].profile,
      updatedAt: new Date(nowMs).toISOString(),
    },
  };

  writeStoredAccounts(ctx.local, updated);
  ctx.session.removeItem(RESET_STORAGE_KEY);
  return { ok: true };
}

export function updateUserProfile(
  ctx: AuthStorageContext,
  userId: string,
  patch: Partial<
    Pick<UserProfile, 'fullName' | 'bio' | 'preferredLevel' | 'avatarColor'>
  >
): AuthActionResult<{ user: UserProfile }> {
  const accounts = readStoredAccounts(ctx.local);
  const idx = accounts.findIndex((a) => a.profile.id === userId);
  if (idx === -1) {
    return { ok: false, error: 'Signed-in account not found.' };
  }

  const nextFullName =
    patch.fullName !== undefined ? patch.fullName.trim() : accounts[idx].profile.fullName;
  if (nextFullName.length < 2) {
    return { ok: false, error: 'Full name must be at least 2 characters.' };
  }

  const updatedProfile: UserProfile = {
    ...accounts[idx].profile,
    ...patch,
    fullName: nextFullName,
    bio: patch.bio !== undefined ? patch.bio.trim() : accounts[idx].profile.bio,
    updatedAt: new Date().toISOString(),
  };

  const nextAccounts = [...accounts];
  nextAccounts[idx] = {
    ...accounts[idx],
    profile: updatedProfile,
  };
  writeStoredAccounts(ctx.local, nextAccounts);

  return { ok: true, user: updatedProfile };
}

export async function changeUserPassword(
  ctx: AuthStorageContext,
  userId: string,
  input: { currentPassword: string; newPassword: string }
): Promise<AuthActionResult> {
  const accounts = readStoredAccounts(ctx.local);
  const idx = accounts.findIndex((a) => a.profile.id === userId);
  if (idx === -1) {
    return { ok: false, error: 'Signed-in account not found.' };
  }

  const validCurrent = await verifyPassword(
    input.currentPassword,
    accounts[idx].passwordSalt,
    accounts[idx].passwordHash
  );
  if (!validCurrent) {
    return { ok: false, error: 'Current password is incorrect.' };
  }

  const strength = evaluatePasswordStrength(input.newPassword);
  if (!strength.valid) {
    return {
      ok: false,
      error: `New password needs: ${strength.issues.join(', ')}.`,
    };
  }

  const nextSalt = generateSalt();
  const nextHash = await hashPassword(input.newPassword, nextSalt);
  const nextAccounts = [...accounts];
  nextAccounts[idx] = {
    ...accounts[idx],
    passwordSalt: nextSalt,
    passwordHash: nextHash,
    profile: {
      ...accounts[idx].profile,
      updatedAt: new Date().toISOString(),
    },
  };
  writeStoredAccounts(ctx.local, nextAccounts);

  return { ok: true };
}

export async function deleteUserAccount(
  ctx: AuthStorageContext,
  userId: string,
  password: string
): Promise<AuthActionResult> {
  const accounts = readStoredAccounts(ctx.local);
  const account = accounts.find((a) => a.profile.id === userId);
  if (!account) {
    return { ok: false, error: 'Signed-in account not found.' };
  }

  const validPassword = await verifyPassword(
    password,
    account.passwordSalt,
    account.passwordHash
  );
  if (!validPassword) {
    return { ok: false, error: 'Password is incorrect. Account was not deleted.' };
  }

  writeStoredAccounts(
    ctx.local,
    accounts.filter((a) => a.profile.id !== userId)
  );
  ctx.local.removeItem(`readora.studio.v1.${userId}`);
  clearActiveSession(ctx);

  return { ok: true };
}
