# Security Policy

## Reporting a vulnerability

Please report security issues privately to **rajukhan894200@gmail.com** with the subject
"Security: portfolio". Include steps to reproduce. Do not open a public issue. You will get a reply
within a few days, and a fix will be released as soon as practical.

## How this site is protected

| Area | Controls |
|---|---|
| Authentication | Single owner account created only from the server CLI (no sign-up). Argon2id (19 MiB, t=2, p=1). Generic error messages. Hashing time is spent even for unknown emails. |
| Brute force | Account lockout after 5 failures for 15 min. IP limit of 10 attempts per 15 min. Limits on reset requests and password changes. |
| Sessions | 256-bit random opaque token; only its SHA-256 hash is stored. Cookie `__Host-fos_session`: HttpOnly, Secure, SameSite=Strict. 2 h idle and 12 h absolute expiry. Rotated on login. All sessions revoked on password change or reset. Per-device revocation. |
| Password reset | Single-use token (hash stored), 30 min expiry. Sent to the recovery email. Identical response whether or not the email exists. Old links are invalidated when a new one is requested. |
| Authorization | Every admin page validates the session against the database (the proxy check is only a fast pre-filter). Every Server Action and admin API route re-authenticates and checks the request origin. |
| CSRF | SameSite=Strict cookies, plus Next.js Server Action origin checks, plus our own `Origin` check, which also rejects requests without an `Origin` header. |
| Input | Strict Zod schemas on the server for every write (unknown fields stripped, so no mass-assignment). Only http(s) URLs. Global Mongoose `sanitizeFilter` and `strictQuery` against NoSQL injection. |
| Output / XSS | React escaping. No `dangerouslySetInnerHTML` except JSON-LD encoded with `safeJsonLd`. Nonce-based CSP with `strict-dynamic`, `object-src 'none'` and `frame-ancestors 'none'`. |
| Uploads | Admin only, rate-limited, size-capped. Type is detected from magic bytes. SVG, HTML and executables are rejected. Images are re-encoded to WebP with sharp, which strips EXIF and GPS. PDFs containing JavaScript, launch actions or embedded files are rejected. Served with `nosniff`. |
| Headers | CSP, HSTS (production), X-Content-Type-Options, Referrer-Policy, Permissions-Policy, COOP, X-Frame-Options. `noindex` and `no-store` on admin pages. |
| Privacy | IPs stored only as salted hashes. Analytics are cookie-less and count only paths. Activity log is kept for 180 days. Logs redact secrets and emails. |
| Supply chain | Lockfile with `npm ci`. Exact versions. `ignore-scripts=true`. npm audit, OSV, gitleaks and CodeQL in CI. CycloneDX SBOM. Actions pinned by SHA. Dependabot. |

## Accepted risks

- `style-src 'unsafe-inline'` is needed by the animation and 3D libraries, which set inline styles. Scripts remain nonce-restricted.
- The MongoDB-backed rate limiter is a fixed-window limiter. It is adequate for a single-owner site.

## Operational checklist

- Use a long, unique owner password and keep the generated one in a password manager.
- Set `IP_HASH_SALT`, `SITE_URL` and `TRUST_PROXY=true` (on Vercel) in production.
- Never commit `.env.local`. Rotate any credential that has been shared in chat, email or screenshots.
- Restrict the MongoDB Atlas network access list and use a dedicated database user with access to this database only.
