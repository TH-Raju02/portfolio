# Phase 1 — Resume & Asset Analysis, Architecture, Roadmap

Sources: `asset/TH-Raju.resume.pdf` (1 page), `asset/raju.jpg`, `requirements.md`, and the owner's WhatsApp number supplied in chat.
Date: 2026-12-13

---

## 1. Extracted facts (verbatim from the resume, nothing invented)

### Personal
| Field | Value | Source |
|---|---|---|
| Name | Tofajjol Hosen Raju | Resume |
| Headline | Full Stack Developer (MERN) | Resume |
| Location | Dhaka, Bangladesh | Resume |
| Phone | 01859-053543 | Resume |
| WhatsApp | +8801841553543 | Owner (chat) |
| Email | rajukhan894200@gmail.com | Resume |
| GitHub | github.com/TH-Raju | Resume |
| LinkedIn | linkedin.com/in/th-raju/ | Resume |
| Existing site | tofajjol-hosen-raju.web.app | Resume |

### Summary
"Full-Stack Software Developer with 3 years of experience building high-performance web applications using MERN, Next.js, and TypeScript. Skilled in transforming complex concepts into intuitive, production-ready user interfaces with a focus on performance, scalability, and clean architecture."

### Experience
**Sparktech Agency, Dhaka, Bangladesh**
| Role | Dates | Points |
|---|---|---|
| Operations Manager & Technical Team Lead | Jan 2026 – Present | Bridges technical execution and business operations; leads cross-functional teams; streamlines agency workflows; manages core delivery pipelines |
| Senior Software Engineer Team Lead | Jul 2025 – Present | Managed and oversaw the performance of **eight teams** as Senior Software Engineer and Co-Head of the Department |
| Extended Leader Forum | Jan 2025 – Aug 2025 | Managed department delivery operations and milestones; ran code reviews for quality, security and best practices; oversaw team performance, resource allocation, developer productivity |
| Software Engineer | Feb 2024 – Aug 2025 | Built and maintained MERN full-stack apps; worked directly with clients on requirements; testing, debugging, optimization |

**Universe Soft Care**
| Role | Dates | Points |
|---|---|---|
| Junior Software Engineer | Aug 2023 – Nov 2024 | Frontend features with React, Next.js, TypeScript, ShadCN UI; production interfaces in HTML, CSS, JavaScript; usability testing and bug fixing |

### Education
| Degree | Institution | Result | Year |
|---|---|---|---|
| BSc, Computer Science & Engineering | Northern University Bangladesh | CGPA 3.20/4.00 (in progress) | Expected Jan 2027 |
| Diploma, Computer Science & Technology | Feni Govt. Computer Institute | CGPA 3.80/4.00 | 2023 |

### Skills
Listed under Core Skills:
- **Frontend:** React.js, Next.js, TypeScript, JavaScript, Frontend Development
- **Backend:** Node.js, Express.js
- **Soft skills:** Problem Solving, Decision Making

Stated in the experience text but not under Core Skills:
- MongoDB, HTML, CSS, ShadCN UI
- Code review, team leadership (eight teams), delivery and milestone management, resource allocation, client requirements analysis, testing and debugging, workflow and operations management

### Languages
English: reading High, writing Medium, speaking Medium.

### Projects, certifications, achievements
**None appear on the resume.**

---

## 2. Profile image
- 480 × 600 px JPEG. Head-and-shoulders portrait, centred, plain white background. Navy blazer over a white shirt with dots. Even, frontal lighting.
- The navy blazer suits the midnight/electric-blue palette.
- **Hero treatment:** the photo goes into the 3D scene as a flat textured plane. The pixels are never altered, so the face stays exactly as it is. The holographic frame, rim light, scan line and particles all sit *around* the plane, not on the face.
- **Issue: white background.** It will look like a white box against the dark theme. Options: (a) a transparent PNG cut-out supplied by the owner, (b) a rounded/circular mask with a gradient ring, so no cut-out is needed. Plan: (b) by default, switching to (a) if a cut-out is uploaded through the dashboard.
- **Issue: resolution.** 480 px wide looks soft on high-DPI screens at hero size (~420 CSS px → ~840 device px). A higher-resolution original is recommended.

---

## 3. Gaps and inconsistencies (owner must confirm, I will not guess)

| # | Item | Why it matters |
|---|---|---|
| 1 | **Phone vs WhatsApp differ** (01859-053543 vs +8801841553543) | Which should appear publicly as "Phone"? Is the resume number still current? |
| 2 | **Overlapping roles:** Sparktech Software Engineer (Feb 2024–) and Universe Soft Care Junior SE (–Nov 2024) overlap for about 9 months | Recruiters notice this. Was one part-time or contract? Employment type is needed anyway. |
| 3 | "Extended Leader Forum" is listed as a role, but reads like a programme. Its bullets say "as Senior Software Engineer and Co-Head" during Jan–Aug 2025, before the Jul 2025 SSE Team Lead start date | What is the actual title for that period? |
| 4 | Headline: resume says "Full Stack Developer (MERN)", but the current role is Operations Manager & Technical Team Lead | Suggested hero headline: *"Full-Stack Engineer · Technical Team Lead"*. Owner to choose. |
| 5 | **No projects** | The Projects section would be empty. Real projects are needed (name, description, role, stack, links, screenshots). Your existing site may already list some. |
| 6 | No certifications, awards or achievements | These sections stay hidden until content is added. |
| 7 | Employment types, company logos, coursework, academic achievements | Optional; added via the dashboard. |
| 8 | Facebook, Instagram, other socials | Only GitHub and LinkedIn are known. |
| 9 | Other languages (e.g. Bangla) | Only English is listed. Not added unless confirmed. |
| 10 | Skill categories in the requirements with little or no resume support: **Software Architecture, Database Management, Project Management, Business Operations, Communication** | Partly supported by the role text (delivery pipelines, client communication, operations). They will be shown only with wording traceable to the resume, or after the owner confirms them. |
| 11 | Services list (Consulting, Architecture, etc.) | These are offerings, not claims, but the owner should approve them. |
| 12 | Cover image, availability status ("Open to opportunities"?) | Needed for the profile and contact sections. |

**Data rule:** the seed script loads only the facts in section 1. Everything else is entered through the admin dashboard, so no fabricated content ever ships.

---

## 4. Verified toolchain (2026-12-13, `npm view`)
Node v26.15.0 (LTS line) · npm 11.21.3 · next 16.5.1 · react 19.3.1 · three 0.187.0 · @react-three/fiber 9.8.2 · @react-three/drei 10.7.9 · mongoose 9.13.4 · tailwindcss 4.3.5 · motion 15.0.2 · zod 4.6.7.
Versions are re-verified, and peer compatibility, maintainers and install scripts checked, before anything is installed (Phase 2 deliverable: `docs/DEPENDENCIES.md`).

---

## 5. System architecture

### 5.1 High level
```
Browser ──► Next.js 16 (App Router, RSC) on Vercel
             ├─ (public) routes   → Server Components read via services (cached, tag-revalidated)
             ├─ admin routes      → server-checked session in every layout/action/route
             ├─ Route Handlers    → /api/* (contact, uploads, resume download, health)
             └─ Server Actions    → admin CRUD (each re-verifies session + CSRF origin)
                   │
                   ├─ services/ (business rules)
                   ├─ repositories/ (Mongoose, allow-listed fields only)
                   ▼
          MongoDB Atlas (TLS, least-privilege user, IP allow-list)
          Cloudinary (signed uploads; resume PDF as authenticated asset)
          Resend/SMTP (contact notifications, password reset)
          Upstash Redis (rate limiting + cache) — optional, falls back to Mongo TTL buckets
```

### 5.2 Folder structure
```
src/
  app/
    (public)/ page.tsx about/ experience/ projects/[slug]/ skills/ education/
              certifications/ services/ resume/ games/ contact/
    admin/    login/ forgot-password/ reset-password/
              (protected)/ dashboard/ profile/ experience/ education/ projects/ skills/
              certifications/ achievements/ services/ resume/ social/ messages/
              sections/ settings/ security/
    api/      contact/ upload/ resume/ health/
    sitemap.ts robots.ts opengraph-image.tsx
  components/ ui/ layout/ navigation/ hero/ three/ animations/ sections/ projects/ games/ forms/ admin/
  modules/<name>/        # auth profile experience education projects skills certifications
                         # achievements services resume social contact settings sections analytics activity
      <name>.types.ts  <name>.schema.ts (zod)  <name>.model.ts
      <name>.repository.ts  <name>.service.ts  <name>.actions.ts  components/
  lib/ database/ auth/ cloudinary/ validation/ email/ whatsapp/ seo/ security/ cache/ utils/
  config/ (section registry, site config)  constants/  hooks/  types/  styles/
  middleware.ts (CSP nonce, headers, admin route gate: first line only)
tests/ unit/ integration/ e2e/
```
Dependency direction: UI → actions → service → repository → model. Services depend on repository *interfaces*, so tests can inject in-memory fakes.

### 5.3 Data model (Mongoose, all with timestamps)
| Collection | Key fields | Indexes / notes |
|---|---|---|
| Admin | email, passwordHash (argon2id), passwordChangedAt, recoveryEmail, failedLogins, lockedUntil | unique email; single document enforced |
| Session | tokenHash, adminId, ip, userAgent, createdAt, lastSeenAt, expiresAt, revokedAt | TTL on expiresAt; idx adminId |
| PasswordResetToken | tokenHash, adminId, expiresAt, usedAt | TTL; single-use |
| LoginAttempt / ActivityLog | actor, action, entity, entityId, ip, meta (redacted) | TTL 180 days for attempts; idx createdAt |
| Profile | name, headline, intro, bio, philosophy, interests[], objectives, strengths[], location, email, phone, whatsapp{number,message}, availability{status,label}, avatar{publicId,url,w,h}, cover, languages[] | singleton |
| Experience | company, companyLogo, location, roles[{title, employmentType, start, end, current, responsibilities[], achievements[], technologies[]}], order, status(draft/published), deletedAt | idx {status, order} |
| Education | institution, degree, department, start, end, expected, result, achievements[], coursework[], order, status, deletedAt | |
| Project | slug, name, summary, description, thumbnail, screenshots[], category, technologies[], role, challenges, solutions, results, liveUrl, githubUrl, featured, order, status, deletedAt | unique slug; idx {status, featured, order}; idx category |
| Skill | name, category (enum + custom), proficiency label, order, status | idx {category, order} |
| Certification | name, issuer, issueDate, credentialId, image, verifyUrl, order, status | |
| Achievement | title, issuer, date, description, image, order, status | |
| Service | title, description, icon (allow-listed key), order, status | |
| Resume | file{publicId, bytes, pages}, version, visibility(public/hidden), isActive, uploadedAt | only one active |
| SocialLink | platform (enum + other), url, label, order, visible | |
| ContactMessage | name, email, subject, message, ip hash, read, deletedAt | idx {read, createdAt} |
| WebsiteSettings | title, seoDescription, keywords, ogImage, favicon, theme, accent, footer, sections[{key, enabled, order, title}] | singleton; `key` must exist in the section registry |
| Analytics | day, path, views, uniqueVisitorsHash | idx {day, path}; privacy-preserving, no cookies |

Common rules: `strict` schemas, field allow-lists per action (no mass assignment), `sanitizeFilter` plus Zod at every boundary, cursor/offset pagination helpers, soft delete via `deletedAt` where useful.

### 5.4 Section registry (dynamic content without code execution)
`config/sections.ts` maps keys (`hero`, `about`, `experience`, `education`, `skills`, `projects`, `certifications`, `achievements`, `services`, `resume`, `contact`, `games`) to React components and data loaders. The database stores only `{key, enabled, order, title}`. Unknown keys are ignored, so nothing from the database is ever executed. Adding a new section type means one component plus one registry entry.

### 5.5 Authentication and security
- Single admin seeded with `npm run admin:init`, which reads `ADMIN_EMAIL` and a one-time password from the environment (or an interactive prompt) and refuses to run if an admin already exists. No registration route.
- Argon2id (`@node-rs/argon2`, prebuilt binaries, no install scripts to compile).
- Opaque random session token in an `__Host-` cookie (HttpOnly, Secure, SameSite=Strict, Path=/). Only a SHA-256 hash is stored in the database. Sessions rotate on login, have idle and absolute expiry, and all are revoked on password change. Admins can list and revoke other sessions.
- Authorization: `requireAdmin()` is called inside **every** protected server action, route handler and admin layout. Middleware is only a first filter.
- CSRF: Server Actions are origin-checked, `allowedOrigins` is pinned, and custom route handlers check Origin plus a double-submit token.
- Brute force: per-IP and per-account sliding-window limits, progressive lockout, generic error messages.
- Password reset: hashed single-use token (≤30 min) emailed only to the configured recovery address. All sessions are revoked after a reset.
- Headers: nonce-based CSP, HSTS (production only), X-Content-Type-Options, Referrer-Policy, Permissions-Policy, frame-ancestors 'none'. CORS is same-origin only.
- Uploads: magic-byte sniffing (JPEG/PNG/WebP/AVIF/PDF only), size caps, server-generated names, signed Cloudinary uploads with image re-encoding. Resume PDFs are streamed through `/api/resume` when visible, otherwise a 404.
- Logs: a redaction helper strips passwords, tokens, cookies and emails.

### 5.6 Frontend and design system
- Tailwind v4 `@theme` tokens: midnight/void backgrounds; electric-blue, cyan, violet and magenta accents used sparingly; glass surfaces; 4-pt spacing; a type scale with a display font (e.g. Space Grotesk) and body font (Inter) via `next/font`; radii, shadows and glows as tokens; dark theme plus an optional light theme.
- Motion presets (`fadeUp`, `stagger`, `reveal`, `float`), all respecting `prefers-reduced-motion`.
- Hero: R3F canvas loaded with `dynamic(..., { ssr:false })` after first paint. Textured portrait plane, holographic frame shader, particle orbit (instanced, ~1–2k points, fewer on mobile), mouse-following point light, depth parallax, GSAP intro timeline. A static fallback (CSS-layered portrait) is used when WebGL is unavailable, the device is low-power, or the user prefers reduced motion. The HTML text is server-rendered for SEO and LCP.
- Game Center: `/games` route-split. Each game is its own client chunk with local high scores in `localStorage`, keyboard and touch controls, and restart buttons.
- WhatsApp: `lib/whatsapp` builds `https://wa.me/<digits>?text=<encoded>` from settings. Used for the floating button and the contact button.

### 5.7 SEO
`generateMetadata` per route from the database, OG/Twitter, `sitemap.ts`, `robots.ts` (disallows `/admin`), canonical URLs, JSON-LD `Person` (name, jobTitle, worksFor Sparktech Agency, alumniOf, sameAs links), dynamic OG image.

### 5.8 Quality and CI
Vitest (unit, services with fakes), Vitest + mongodb-memory-server (integration, repositories and actions), Playwright (e2e: public pages, admin login, CRUD, security headers). GitHub Actions jobs, with actions pinned by SHA: typecheck, lint, test, build, `npm audit`, OSV-Scanner, gitleaks, CodeQL, CycloneDX SBOM. Dependabot is enabled. No secrets are available to `pull_request` from forks.

---

## 6. Roadmap and checklist

| Phase | Deliverables | Done |
|---|---|---|
| 1 Analysis | This document | ✅ |
| 2 Architecture/scaffold | Dependency vetting doc; Next.js scaffold; strict TS, ESLint, Prettier; folder skeleton; design tokens; env schema (`zod`); DB connection; `.env.example` | ☐ |
| 3 Frontend | Layout and nav, design-system UI kit, hero (3D + fallback), all public sections, project detail, resume page, loading screen, cursor, page transitions | ☐ |
| 4 Backend | All models, repositories, services, validation, contact API, seed script (resume facts only) | ☐ |
| 5 Admin | Dashboard overview and every CRUD module, reorder, draft/publish, section manager, preview | ☐ |
| 6 Auth/security | Login, sessions, rate limits, reset/change password, activity log, uploads, headers/CSP | ☐ |
| 7 Integrations | WhatsApp, email (Resend or SMTP), Cloudinary, Game Center (5 games) | ☐ |
| 8 SEO/perf | Metadata, sitemap, JSON-LD, OG image, image optimisation, Lighthouse pass | ☐ |
| 9 Test/audit | Unit, integration and e2e suites; audit and OSV; gitleaks; header check; `SECURITY.md`; `README.md`; final audit report with real results | ☐ |

### Setup needed from the owner (can come later; dev works with local fallbacks)
- MongoDB Atlas cluster and connection string (or local MongoDB for development).
- Cloudinary account (cloud name, API key/secret).
- Email provider (Resend API key or SMTP) and the recovery email address.
- Optional: Upstash Redis.
- GitHub repository and Vercel project.
