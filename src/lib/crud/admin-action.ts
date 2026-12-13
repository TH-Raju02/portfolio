import 'server-only';
import { requireAdmin, requestContext, UnauthorizedError } from '@/lib/auth/session';
import type { AuthenticatedSession } from '@/modules/auth/auth.service';
import { fail, PublicError, type ActionResult } from '@/lib/utils/action-result';
import { logError } from '@/lib/security/redact';
import { recordActivity, type ActivityEntry } from '@/modules/activity/activity.service';

/**
 * Wraps a privileged Server Action: authenticates + origin-checks first, converts unexpected
 * errors into a generic message (details only go to the server log).
 */
export async function adminAction<T>(
  name: string,
  fn: (session: AuthenticatedSession) => Promise<ActionResult<T>>,
): Promise<ActionResult<T>> {
  try {
    const session = await requireAdmin();
    return await fn(session);
  } catch (err) {
    if (err instanceof UnauthorizedError) return fail('Your session has expired. Please sign in again.');
    if (err instanceof PublicError) return fail(err.message);
    logError(name, err);
    return fail('Something went wrong. Please try again.');
  }
}

export async function audit(entry: Omit<ActivityEntry, 'ipHash' | 'userAgent'>) {
  await recordActivity({ ...entry, ...(await requestContext()) });
}
