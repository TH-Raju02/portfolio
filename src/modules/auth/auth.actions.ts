'use server';

import { draftMode } from 'next/headers';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { LOGIN_MAX_PER_IP } from '@/lib/auth/config';
import {
  authService,
  clearSessionCookie,
  getCurrentSession,
  readSessionToken,
  requestContext,
  setSessionCookie,
} from '@/lib/auth/session';
import { adminAction, audit } from '@/lib/crud/admin-action';
import { env } from '@/lib/env';
import { isEmailConfigured, sendMail } from '@/lib/email/mailer';
import { rateLimit, resetRateLimit } from '@/lib/security/rate-limit';
import { assertSameOrigin } from '@/lib/security/request';
import { logError } from '@/lib/security/redact';
import { fail, ok, zodFieldErrors, type ActionResult } from '@/lib/utils/action-result';
import { objectId } from '@/lib/validation/common';
import { recordActivity } from '@/modules/activity/activity.service';
import { ChangePasswordSchema, ForgotPasswordSchema, LoginSchema, ResetPasswordSchema } from './auth.schema';

const GENERIC_LOGIN_ERROR = 'Invalid email or password, or too many attempts. Please wait and try again.';

export async function loginAction(input: unknown): Promise<ActionResult<null>> {
  try {
    await assertSameOrigin();
  } catch {
    return fail('Request rejected');
  }
  const parsed = LoginSchema.safeParse(input);
  if (!parsed.success) return fail('Please fix the highlighted fields.', zodFieldErrors(parsed.error));

  try {
    const ctx = await requestContext();
    const limit = await rateLimit('login:ip', ctx.ipHash, LOGIN_MAX_PER_IP, 15 * 60);
    if (!limit.allowed) {
      await recordActivity({ kind: 'auth', action: 'login.throttled', success: false, ...ctx });
      return fail(`Too many attempts. Try again in ${Math.ceil(limit.retryAfterSeconds / 60)} minutes.`);
    }

    const outcome = await authService.login(parsed.data.email, parsed.data.password, ctx);
    if (!outcome.ok) {
      await recordActivity({
        kind: 'auth',
        action: outcome.reason === 'locked' ? 'login.locked' : 'login.failed',
        success: false,
        ...ctx,
      });
      return fail(GENERIC_LOGIN_ERROR);
    }

    // Session rotation: any pre-existing session on this browser is revoked before the new one is set.
    await authService.logout(await readSessionToken());
    await setSessionCookie(outcome.token, outcome.expiresAt);
    await resetRateLimit('login:ip', ctx.ipHash);
    await recordActivity({ kind: 'auth', action: 'login.success', entityId: outcome.adminId, ...ctx });
    return ok(null);
  } catch (err) {
    logError('auth.login', err);
    return fail('Sign-in is temporarily unavailable.');
  }
}

export async function logoutAction(): Promise<void> {
  try {
    await assertSameOrigin();
    const session = await getCurrentSession();
    await authService.logout(await readSessionToken());
    if (session) await recordActivity({ kind: 'auth', action: 'logout', entityId: session.adminId, ...(await requestContext()) });
    (await draftMode()).disable();
  } catch (err) {
    logError('auth.logout', err);
  }
  await clearSessionCookie();
  redirect('/admin/login');
}

const RESET_SENT = 'If that email belongs to the owner account, a reset link has been sent to the recovery address.';

export async function forgotPasswordAction(input: unknown): Promise<ActionResult<null>> {
  try {
    await assertSameOrigin();
  } catch {
    return fail('Request rejected');
  }
  const parsed = ForgotPasswordSchema.safeParse(input);
  if (!parsed.success) return fail('Enter a valid email', zodFieldErrors(parsed.error));
  try {
    const ctx = await requestContext();
    const limit = await rateLimit('reset:ip', ctx.ipHash, 5, 60 * 60);
    if (!limit.allowed) return ok(null, RESET_SENT); // same response — reveal nothing

    const issued = await authService.requestPasswordReset(parsed.data.email);
    await recordActivity({ kind: 'security', action: 'password.reset_requested', success: Boolean(issued), ...ctx });
    if (issued) {
      const e = env();
      const to = e.ADMIN_RECOVERY_EMAIL ?? parsed.data.email;
      const link = `${e.SITE_URL}/admin/reset-password?token=${encodeURIComponent(issued.token)}`;
      if (e.NODE_ENV === 'production' && !isEmailConfigured()) {
        console.error('[auth] Password reset requested but SMTP is not configured — use `npm run admin:init -- --reset`.');
      } else {
        await sendMail({
          to,
          subject: 'Reset your portfolio admin password',
          text: `A password reset was requested for your portfolio admin account.\n\nOpen this link within 30 minutes to choose a new password:\n${link}\n\nIf you did not request this, ignore this email — your password stays unchanged.`,
        });
      }
    }
    return ok(null, RESET_SENT);
  } catch (err) {
    logError('auth.forgot', err);
    return ok(null, RESET_SENT);
  }
}

export async function resetPasswordAction(input: unknown): Promise<ActionResult<null>> {
  try {
    await assertSameOrigin();
  } catch {
    return fail('Request rejected');
  }
  const parsed = ResetPasswordSchema.safeParse(input);
  if (!parsed.success) return fail('Please fix the highlighted fields.', zodFieldErrors(parsed.error));
  try {
    const ctx = await requestContext();
    const limit = await rateLimit('reset-confirm:ip', ctx.ipHash, 10, 60 * 60);
    if (!limit.allowed) return fail('Too many attempts. Please try again later.');
    const result = await authService.resetPassword(parsed.data.token, parsed.data.newPassword);
    await recordActivity({ kind: 'security', action: 'password.reset', success: result.ok, entityId: result.adminId ?? '', ...ctx });
    if (!result.ok) return fail('This reset link is invalid or has expired. Request a new one.');
    await clearSessionCookie();
    return ok(null, 'Password updated. Please sign in with your new password.');
  } catch (err) {
    logError('auth.reset', err);
    return fail('Could not reset the password right now.');
  }
}

export async function changePasswordAction(input: unknown) {
  return adminAction<null>('auth.changePassword', async (session) => {
    const parsed = ChangePasswordSchema.safeParse(input);
    if (!parsed.success) return fail('Please fix the highlighted fields.', zodFieldErrors(parsed.error));
    const ctx = await requestContext();
    const limit = await rateLimit('change-password', session.adminId, 5, 15 * 60);
    if (!limit.allowed) return fail('Too many attempts. Please try again later.');
    const result = await authService.changePassword(session.adminId, parsed.data.currentPassword, parsed.data.newPassword, ctx);
    if (!result.ok) {
      await audit({ kind: 'security', action: 'password.change_failed', success: false });
      return fail('Current password is incorrect.', { currentPassword: 'Current password is incorrect' });
    }
    await setSessionCookie(result.token, result.expiresAt);
    await audit({ kind: 'security', action: 'password.changed' });
    return ok(null, 'Password changed. All other sessions were signed out.');
  });
}

export async function revokeSessionAction(id: unknown) {
  return adminAction<null>('auth.revokeSession', async (session) => {
    const p = objectId.safeParse(id);
    if (!p.success) return fail('Invalid session');
    if (p.data === session.sessionId) return fail('Use “Sign out” to end the current session.');
    if (!(await authService.revokeSession(session.adminId, p.data))) return fail('Session not found');
    await audit({ kind: 'security', action: 'session.revoked', entityId: p.data });
    return ok(null, 'Session signed out');
  });
}

export async function revokeOtherSessionsAction() {
  return adminAction<number>('auth.revokeOthers', async (session) => {
    const n = await authService.revokeOtherSessions(session.adminId, session.sessionId);
    await audit({ kind: 'security', action: 'session.revoked_others', summary: `${n} sessions` });
    return ok(n, n ? `Signed out ${n} other session${n > 1 ? 's' : ''}` : 'No other active sessions');
  });
}

export async function enablePreviewAction(enable: unknown) {
  return adminAction<null>('preview.toggle', async () => {
    const p = z.boolean().safeParse(enable);
    if (!p.success) return fail('Invalid request');
    const dm = await draftMode();
    if (p.data) dm.enable();
    else dm.disable();
    return ok(null, p.data ? 'Preview mode on — drafts are visible to you' : 'Preview mode off');
  });
}
