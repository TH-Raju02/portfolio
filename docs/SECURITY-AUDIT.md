# Security audit report

**Date:** 2026-12-13 · **Scope:** the whole application at the end of the build phase (public site, admin CMS, API routes, scripts, dependencies, CI)
**Method:** code review against the OWASP Top 10 and ASVS level 2 controls, automated tests, and live black-box checks
against a production build (`next build && next start`) backed by a real MongoDB instance.

Every result below was actually executed. Nothing is marked as passing without having been run.

## 1. Automated checks

| Check | Result |
|---|---|
| `tsc --noEmit` (strict) | ✅ 0 errors |
| `eslint .` (next core-web-vitals + typescript) | ✅ 0 problems |
| `vitest run`: 5 files, 39 tests (unit and real-MongoDB integration) | ✅ 39 / 39 passed |
| `next build` (production) | ✅ success, 44 routes |
| `npm audit` (all dependencies) | ✅ 0 vulnerabilities |
| Secret scan of the working tree (Gmail app password, known leaked imgbb key) | ✅ found only in `.env.local`, which is gitignored |
| OSV, gitleaks, CodeQL | ⏳ configured in CI (`.github/workflows/ci.yml`). Not run yet, because the project isn't pushed to GitHub. |

## 2. Live checks against the production build

| # | Attack / check | Expected | Observed |
|---|---|---|---|
| 1 | Login with wrong password / unknown email | Same generic error | ✅ identical message |
| 2 | Login Server Action from a foreign `Origin` | Rejected | ✅ rejected by Next.js (HTTP 500, no session) |
| 3 | Login Server Action without an `Origin` header | Rejected | ✅ "Request rejected" |
| 4 | Session cookie attributes | `__Host-`, Secure, HttpOnly, SameSite=Strict | ✅ all present |
| 5 | Admin pages without a session or with a forged cookie | Redirect to login | ✅ 307 → `/admin/login` |
| 6 | Admin responses | `no-store`, `noindex` | ✅ both headers present |
| 7 | Upload without a session / from a foreign origin | 401 | ✅ 401 |
| 8 | HTML disguised as `.jpg` / SVG with script | Rejected | ✅ 415 / 415 |
| 9 | Non-PDF as resume / PDF with `/OpenAction /JavaScript` | Rejected | ✅ 415 / 415 |
| 10 | Valid image and resume upload | Stored, served as `application/pdf` with `nosniff` | ✅ |
| 11 | Contact form: honeypot filled / submitted too fast | Silently dropped (fake success) | ✅ |
| 12 | Contact form: `{"$gt":""}` operator as a field value | Rejected by validation | ✅ "expected string" |
| 13 | Contact form flood | 4th message within 10 min is blocked | ✅ |
| 14 | 6 wrong passwords, then the correct one | Account locked; correct password refused | ✅ |
| 15 | Revoke other sessions | Other device signed out, this one kept | ✅ |
| 16 | Change password with wrong current / weak new password | Rejected with field errors | ✅ |
| 17 | Logout | Session invalid immediately | ✅ 307 afterwards |
| 18 | Draft content: public visitor / preview cookie without a session / admin in preview | Hidden / hidden / visible | ✅ false / false / true |
| 19 | Hidden resume: public URL / `?id=` without a session / with a session | 404 / 404 / 200 | ✅ |
| 20 | Security headers on pages | CSP with nonce and `strict-dynamic`, HSTS, nosniff, Referrer-Policy, Permissions-Policy, COOP, XFO | ✅ all present |

## 3. Findings fixed during this audit

| Severity | Finding | Fix |
|---|---|---|
| **High** (functional security) | MongoDB operator filters (`$gt`, `$ne`) used by session listing, "sign out other sessions" and **password-reset token redemption** were neutralised by the global `sanitizeFilter`. `mongoose.trusted()` had been applied to the outer filter object instead of the operator object. Session management crashed, and reset links could never be redeemed. | `trusted()` moved onto each operator object. Covered by new integration tests against a real MongoDB. |
| Medium | Preview (draft) mode was trusted from its cookie alone. Drafts stayed visible in the owner's browser after logout. | Drafts now also require a valid admin session (`isPreview()`), and logout disables preview mode. Verified live (check 18). |
| Low | Login and forgot-password rejected emails with leading or trailing spaces, because trimming ran after validation. | Trim and lowercase now happen before validation. Covered by a unit test. |
| Low | Saving the section order failed when no settings document existed yet. | It now creates the settings with defaults. |

## 4. OWASP Top 10 (2021) summary

| Category | Status |
|---|---|
| A01 Broken access control | ✅ The database-validated session is checked in every protected layout, Server Action and admin route. There is no client-side-only gating. |
| A02 Cryptographic failures | ✅ Argon2id; 256-bit tokens stored hashed; HSTS; `__Host-` cookies; salted IP hashes |
| A03 Injection | ✅ Zod on every input; `sanitizeFilter` and `strictQuery`; no raw HTML rendering; JSON-LD escaped |
| A04 Insecure design | ✅ No public sign-up; CLI-only account creation; lockout and rate limits; single-use reset tokens |
| A05 Security misconfiguration | ✅ Strict headers and CSP; `poweredByHeader` off; generic errors; env validated at startup |
| A06 Vulnerable components | ✅ 0 known vulnerabilities; pinned versions; Dependabot; OSV in CI |
| A07 Identification & authentication failures | ✅ Session expiry and rotation; revocation on password change; generic messages |
| A08 Software & data integrity | ✅ `npm ci` with lockfile; install scripts disabled; actions pinned by SHA; SBOM |
| A09 Logging & monitoring failures | ✅ Activity log for logins, lockouts, resets and content changes; logs redact secrets |
| A10 SSRF | ✅ The server makes no requests to user-supplied URLs. imgbb uploads go to a fixed endpoint, and its response URL is validated as `https://i.ibb.co` only. |

## 5. Accepted risks and recommendations

1. **`style-src 'unsafe-inline'`:** required by Motion and R3F inline styles. Scripts stay nonce-locked, so the impact is limited to CSS injection, and React escaping already prevents markup injection.
2. **Rate limiting in MongoDB (fixed window):** adequate for a single-owner site. Add a free Upstash Redis limiter if abuse appears.
3. **Cross-origin Server Action requests return HTTP 500** (from Next.js' own origin check). This is safe but noisy in logs.
4. **Action items for the owner** (outside the code):
   - **Rotate the imgbb API key** that is publicly exposed in the previous portfolio's JavaScript bundle, and put the new key only in `IMGBB_API_KEY`.
   - **Rotate the Gmail app password** named "portfolio". It was shared in a chat message.
   - Set a strong production `IP_HASH_SALT`, and `TRUST_PROXY=true` on Vercel.
   - Push to GitHub so the OSV, gitleaks and CodeQL jobs run, and review their first results.
