# Future OS 2040 — Portfolio of Tofajjol Hosen Raju

A futuristic personal portfolio with a 3D hero, a Game Center and a secure single-owner CMS.
All content (profile, experience, projects, sections and settings) lives in MongoDB and is edited
from `/admin`. Nothing on the public site is hard-coded.

**Stack:** Next.js 16 (App Router, Server Actions) · React 19 · TypeScript · Tailwind CSS 4 · Motion ·
Three.js / React Three Fiber / Drei · MongoDB / Mongoose · Zod · React Hook Form · Argon2id · Nodemailer · Vitest.

Everything runs on free tiers. No paid service is required (see [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)).

---

## Quick start (local)

Requirements: **Node.js ≥ 24** and npm. MongoDB is optional; see step 3.

```bash
# 1. Install exactly what the lockfile pins (install scripts are disabled by .npmrc)
npm ci

# 2. Configure the environment
cp .env.example .env.local        # then edit .env.local (see "Environment" below)

# 3. Start a database: either your own MongoDB on mongodb://localhost:27017 or the bundled dev server:
npm run db:dev                     # keeps running; data in ./.data/mongo (first run downloads MongoDB)

# 4. In a second terminal: create the owner account and load the initial content
npm run admin:init                 # prints a generated password ONCE; store it in a password manager
npm run seed                       # real profile/experience/education, plus sample projects & services

# 5. Run the site
npm run dev                        # http://localhost:3000   ·   admin: http://localhost:3000/admin
```

`npm run seed` never overwrites anything. It only fills collections that are still empty.

## Scripts

| Script | What it does |
|---|---|
| `npm run dev` / `build` / `start` | Next.js development server / production build / production server |
| `npm run typecheck` · `lint` · `format` | TypeScript, ESLint, Prettier |
| `npm test` (`test:unit`, `test:integration`) | Vitest. Integration tests start a throw-away MongoDB automatically. |
| `npm run db:dev` | Local MongoDB on port 27017 without installing MongoDB (development only) |
| `npm run admin:init` | Creates the single owner account (refuses if one exists) |
| `npm run admin:init -- --reset` | Break-glass: sets a new owner password, clears lockout, signs out every session |
| `npm run seed` | Loads initial content into empty collections |
| `npm run audit:deps` | `npm audit` for production dependencies |

## Environment

All variables are documented in [.env.example](.env.example). Only `.env.example` is committed.

| Variable | Required | Notes |
|---|---|---|
| `SITE_URL` | yes | Public origin, e.g. `https://your-domain`. Used for SEO, reset links and the Server Action origin allow-list. |
| `MONGODB_URI`, `MONGODB_DB` | yes | Local: `mongodb://localhost:27017`. Production: MongoDB Atlas free M0. |
| `ADMIN_EMAIL` | yes | Owner login email (used by `admin:init`). |
| `ADMIN_INITIAL_PASSWORD` | no | Leave empty to have one generated. Remove it after first use. |
| `ADMIN_RECOVERY_EMAIL` | no | Where password-reset links are sent (defaults to the login email). |
| `IP_HASH_SALT` | prod | Random ≥16 chars. IPs are only stored as salted hashes. `openssl rand -hex 32` |
| `SMTP_*`, `CONTACT_NOTIFY_EMAIL` | no | Gmail with an **App Password** works (free). Without SMTP, dev logs mail to the console. |
| `IMGBB_API_KEY` | no | Free imgbb key. Without it, images are stored in MongoDB GridFS. |
| `TRUST_PROXY` | prod | `true` on Vercel or behind a reverse proxy, so the real client IP is used for rate limiting. |

## Using the admin dashboard

Sign in at `/admin/login`. From the dashboard you can:

- **Profile:** name, title, bio, contact details, WhatsApp number and message, floating WhatsApp button, availability, photo.
- **Experience / Education / Projects / Skills / Certifications / Achievements / Services / Social links:** create, edit, delete, reorder, publish or hide (draft).
- **Resume:** upload PDF versions, choose the active one, and set it public or hidden.
- **Sections:** turn sections on or off, rename them and reorder them. This controls the navigation and the home page.
- **Settings:** site title, SEO, colours, theme, and effects (boot screen, cursor, 3D hero).
- **Messages:** contact-form inbox. **Security:** change password, active sessions, sign-in history. **Activity log**.
- **Preview mode** (sidebar toggle): see drafts on the live site. Only you can see them.

Items marked **Sample** are placeholder content. The dashboard warns until they are replaced or deleted.

## Project structure

```
src/
  app/(public)/…           public pages (home, about, experience, projects, games, …)
  app/admin/…              login / reset pages and the protected dashboard ((protected)/layout.tsx enforces auth)
  app/api/…                upload, media, resume, analytics, health
  components/…             ui, layout, sections (+ registry), three (3D hero), games, admin
  config/sections.ts       section registry: allowed keys and defaults
  lib/                     auth, crud, database, security, storage, email, validation, seo, utils
  modules/<name>/          schema (Zod) · model (Mongoose) · repository · actions (Server Actions)
  proxy.ts                 per-request CSP nonce and admin route gate
scripts/                   dev-db, admin-init, seed (run by plain Node, which strips TypeScript types natively)
tests/unit, tests/integration
```

Adding a content type means adding one module folder (schema, model, repository, actions), one entry in
`components/admin/resources.ts`, and a section component in `components/sections/registry.tsx`.

## Security

See [SECURITY.md](SECURITY.md) and the audit report in [docs/SECURITY-AUDIT.md](docs/SECURITY-AUDIT.md).

## Known limitations

- The hero photo (`asset/raju.jpg`) is only 480×600. Upload a larger portrait (≥ 1000px tall) in Admin → Profile for a sharp 3D hero.
- Projects and services are **sample** content until you replace them. Certification dates are blank because the previous site didn't list them.
- Rate limiting uses MongoDB fixed windows. That is fine for a personal site. Under heavy abuse, a Redis limiter would be stronger.
