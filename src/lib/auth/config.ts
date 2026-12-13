export const SESSION_IDLE_TIMEOUT_MS = 2 * 60 * 60 * 1000; // 2 hours of inactivity
export const SESSION_ABSOLUTE_TIMEOUT_MS = 12 * 60 * 60 * 1000; // 12 hours max lifetime
export const SESSION_TOUCH_INTERVAL_MS = 5 * 60 * 1000; // update lastSeenAt at most every 5 min
export const RESET_TOKEN_TTL_MS = 30 * 60 * 1000; // 30 minutes

export const LOGIN_MAX_PER_IP = 10; // per 15 minutes
export const LOGIN_MAX_PER_ACCOUNT = 5; // failures before lockout
export const LOGIN_LOCKOUT_MS = 15 * 60 * 1000;

/** `__Host-` prefix forces Secure, Path=/ and no Domain — only usable over HTTPS (production). */
export function sessionCookieName(): string {
  return process.env.NODE_ENV === 'production' ? '__Host-fos_session' : 'fos_session';
}
