import { describe, expect, it } from 'vitest';
import {
  evaluatePasswordStrength,
  generateSalt,
  hashPassword,
  verifyPassword,
} from '../utils/authCrypto';
import {
  changeUserPassword,
  clearActiveSession,
  confirmPasswordReset,
  createPasswordResetChallenge,
  deleteUserAccount,
  loginUser,
  resolveCurrentUser,
  signUpUser,
  updateUserProfile,
  type AuthStorageContext,
  type StorageLike,
} from '../utils/authService';

function createMemoryStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value);
    },
    removeItem: (key) => {
      map.delete(key);
    },
  };
}

function createTestContext(): AuthStorageContext {
  return {
    local: createMemoryStorage(),
    session: createMemoryStorage(),
  };
}

describe('Auth cryptography and validation', () => {
  it('evaluates password strength accurately', () => {
    expect(evaluatePasswordStrength('abc').valid).toBe(false);
    expect(evaluatePasswordStrength('password123').valid).toBe(false);
    const strong = evaluatePasswordStrength('Readora2026!');
    expect(strong.valid).toBe(true);
    expect(strong.score).toBe(4);
  });

  it('hashes and verifies passwords with per-user salts', async () => {
    const salt = generateSalt();
    const hash = await hashPassword('ScholarPass9!', salt);
    expect(hash).not.toContain('ScholarPass9!');
    expect(await verifyPassword('ScholarPass9!', salt, hash)).toBe(true);
    expect(await verifyPassword('WrongPass9!', salt, hash)).toBe(false);
  });
});

describe('Auth service workflows', () => {
  it('handles sign up, duplicate rejection, logout, and login', async () => {
    const ctx = createTestContext();

    const weak = await signUpUser(ctx, {
      fullName: 'Ava Lin',
      email: 'ava@example.com',
      password: 'weak',
    });
    expect(weak.ok).toBe(false);

    const created = await signUpUser(ctx, {
      fullName: 'Ava Lin',
      email: 'Ava@Example.com',
      password: 'StrongPass1!',
      preferredLevel: 'Advanced',
      rememberMe: false,
    });
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    expect(created.user.email).toBe('ava@example.com');
    expect(resolveCurrentUser(ctx)?.id).toBe(created.user.id);

    const duplicate = await signUpUser(ctx, {
      fullName: 'Ava Two',
      email: 'ava@example.com',
      password: 'StrongPass1!',
    });
    expect(duplicate.ok).toBe(false);

    clearActiveSession(ctx);
    expect(resolveCurrentUser(ctx)).toBeNull();

    const badLogin = await loginUser(ctx, {
      email: 'ava@example.com',
      password: 'WrongPassword1!',
    });
    expect(badLogin.ok).toBe(false);

    const goodLogin = await loginUser(ctx, {
      email: 'ava@example.com',
      password: 'StrongPass1!',
      rememberMe: true,
    });
    expect(goodLogin.ok).toBe(true);
    expect(resolveCurrentUser(ctx)?.fullName).toBe('Ava Lin');
  });

  it('supports password reset with verification code expiry and validation', async () => {
    const ctx = createTestContext();
    await signUpUser(ctx, {
      fullName: 'Noah Patel',
      email: 'noah@example.com',
      password: 'InitialPass1!',
    });
    clearActiveSession(ctx);

    const now = 1_700_000_000_000;
    const req = createPasswordResetChallenge(ctx, 'noah@example.com', now);
    expect(req.ok).toBe(true);
    if (!req.ok) return;

    const wrongCode = await confirmPasswordReset(
      ctx,
      {
        email: 'noah@example.com',
        code: '000000',
        newPassword: 'UpdatedPass2!',
      },
      now + 1000
    );
    expect(wrongCode.ok).toBe(false);

    const expired = await confirmPasswordReset(
      ctx,
      {
        email: 'noah@example.com',
        code: req.challenge.code,
        newPassword: 'UpdatedPass2!',
      },
      now + 20 * 60 * 1000
    );
    expect(expired.ok).toBe(false);

    const req2 = createPasswordResetChallenge(ctx, 'noah@example.com', now);
    expect(req2.ok).toBe(true);
    if (!req2.ok) return;

    const confirmed = await confirmPasswordReset(
      ctx,
      {
        email: 'noah@example.com',
        code: req2.challenge.code,
        newPassword: 'UpdatedPass2!',
      },
      now + 5000
    );
    expect(confirmed.ok).toBe(true);

    const oldLogin = await loginUser(ctx, {
      email: 'noah@example.com',
      password: 'InitialPass1!',
    });
    expect(oldLogin.ok).toBe(false);

    const newLogin = await loginUser(ctx, {
      email: 'noah@example.com',
      password: 'UpdatedPass2!',
    });
    expect(newLogin.ok).toBe(true);
  });

  it('supports profile updates, password changes, and account deletion', async () => {
    const ctx = createTestContext();
    const created = await signUpUser(ctx, {
      fullName: 'Maya Chen',
      email: 'maya@example.com',
      password: 'MayaPass1!',
    });
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    ctx.local.setItem(`readora.studio.v1.${created.user.id}`, '{"sample":true}');

    const updated = updateUserProfile(ctx, created.user.id, {
      fullName: 'Maya K. Chen',
      bio: 'Daily philosophy reader',
      preferredLevel: 'Advanced',
      avatarColor: 'emerald',
    });
    expect(updated.ok).toBe(true);
    if (updated.ok) {
      expect(updated.user.fullName).toBe('Maya K. Chen');
      expect(updated.user.avatarColor).toBe('emerald');
    }

    const changed = await changeUserPassword(ctx, created.user.id, {
      currentPassword: 'MayaPass1!',
      newPassword: 'MayaNewPass2!',
    });
    expect(changed.ok).toBe(true);

    const badDelete = await deleteUserAccount(ctx, created.user.id, 'WrongPass1!');
    expect(badDelete.ok).toBe(false);

    const goodDelete = await deleteUserAccount(ctx, created.user.id, 'MayaNewPass2!');
    expect(goodDelete.ok).toBe(true);
    expect(resolveCurrentUser(ctx)).toBeNull();
    expect(ctx.local.getItem(`readora.studio.v1.${created.user.id}`)).toBeNull();
  });
});
