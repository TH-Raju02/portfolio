# Phase 2 report: build, tests and security audit

**Date:** 2026-12-13. Follows [PHASE-1-ANALYSIS.md](PHASE-1-ANALYSIS.md).

## Completed

**Public site** (all content loaded from MongoDB):
- Home with 3D hero. The photo is shown undistorted, with a static-image fallback on low-power devices and for reduced-motion visitors.
- About, Experience (timeline with multiple roles per company), Education, Skills, Projects (filters, plus a detail page per project), Services, Certifications and Achievements, Resume (view and download), Contact (validated form, honeypot, rate limit, email notification), WhatsApp click-to-chat and a floating button.
- Game Center: Tic Tac Toe (minimax AI), Memory, Snake, Reaction, Number Guess, with local high scores.
- SEO: per-page metadata, JSON-LD Person, sitemap, robots, generated OG image.
- Theme switch; boot screen; custom cursor; cookie-less analytics.

**Admin CMS** (`/admin`):
- Login, forgot and reset password.
- Dashboard: KPI tiles, 30-day views chart, top pages, sample-content warning, recent activity.
- Profile; 8 collection managers (create, edit, delete, reorder, publish/draft); resume versions; sections; settings; messages inbox; security (change password, active sessions, sign-in history); activity log; preview mode.

**Scripts:**
- `db:dev`: local MongoDB without installing it.
- `admin:init` and `admin:init -- --reset`.
- `seed`: idempotent; real data from the resume, the owner's confirmed answers and the previous site; projects and services flagged as sample.

**Quality:**
- 39 automated tests (unit, and integration against a real MongoDB).
- CI: typecheck, lint, test, build, audit, OSV, gitleaks, CodeQL, SBOM; actions pinned by SHA; Dependabot.
- Docs: README, SECURITY.md, DEPLOYMENT, DEPENDENCIES, SECURITY-AUDIT.

## Verification (actually run)

`tsc` 0 errors · `eslint` 0 problems · `vitest` 39/39 · `next build` ✅ · `npm audit` 0 vulnerabilities ·
live checks against the production build (see [SECURITY-AUDIT.md](SECURITY-AUDIT.md), sections 1–2) · `next dev` boots and serves pages.

**Not verified:** visual appearance in a real browser (the 3D hero, animations, responsive layouts and the light theme)
was not inspected on screen in this phase. The pages render on the server without errors, but a manual visual pass is still needed.

## Data provenance

| Content | Source |
|---|---|
| Name, summary, skills, roles, responsibilities, BSc and diploma | Resume PDF |
| Phone and WhatsApp +8801841553543; Sparktech dates and "SBU of Betopia Group"; "Team Leader" title (Jan–Aug 2025); Universe Soft Care Aug–Nov 2023; headline | Owner's answers |
| SSC, certificates (with images), achievement, social links | Previous portfolio site |
| Philosophy and objectives texts | **Drafts** written from the resume. Review them in Admin → Profile. |
| Projects (3) and services (6) | **Sample** (flagged; the dashboard warns until replaced) |

## Owner setup still required

1. Run `npm run admin:init -- --reset` to set **your own** password. The account currently has a throwaway test password that has since been deleted.
2. Rotate the leaked imgbb API key and the shared Gmail app password; put the new values in `.env.local`.
3. Replace the sample projects and services, add certification dates, and review the draft texts.
4. Upload a higher-resolution portrait (current photo: 480×600).
5. Push to GitHub to activate CI. Deploy using [DEPLOYMENT.md](DEPLOYMENT.md).
