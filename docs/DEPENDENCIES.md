# Dependency review

All versions are pinned exactly (`save-exact`) and locked in `package-lock.json`. Install scripts are disabled
(`ignore-scripts=true`). `sharp` and `@node-rs/argon2` ship prebuilt binaries as optional platform packages, so they
work without install scripts. Only `fsevents` (macOS-only, optional) and `mongodb-memory-server` (dev) declare install scripts, and both are skipped.

| Package | Version | Why it's needed |
|---|---|---|
| next | 16.5.1 | Framework: App Router, Server Actions, image optimisation |
| react, react-dom | 19.3.1 | UI |
| three / @react-three/fiber / @react-three/drei | 0.187.0 / 9.8.2 / 10.7.9 | 3D hero (loaded only on capable devices; static image fallback otherwise) |
| motion | 15.0.2 | Page and section animations (replaces GSAP, so there is one animation library) |
| mongoose | 9.13.4 | MongoDB ODM with strict schemas and `sanitizeFilter` |
| zod | 4.6.7 | Server and client validation (one schema, used on both sides) |
| react-hook-form, @hookform/resolvers | 7.93.0 / 7.0.15 | Forms |
| @node-rs/argon2 | 2.2.2 | Argon2id password hashing (native, maintained) |
| nodemailer | 10.6.6 | SMTP email (password reset, contact notifications) |
| sharp | 0.35.6 | Image re-encoding and metadata stripping on upload |
| lucide-react | 1.91.0 | Icons (brand icons are local SVG components) |
| server-only | 0.0.1 | Build-time guard that keeps server modules out of client bundles |

Dev only: typescript 6.0.3 (eslint-config-next requires < 6.1), eslint 10.17.0, eslint-config-next 16.5.1,
tailwindcss and @tailwindcss/postcss 4.3.5, vitest 5.1.2, mongodb-memory-server 12.0.0, prettier 3.10.2, @types/*.

Deliberately not used: GSAP (Motion covers it), auth libraries (the small single-owner flow is implemented
and tested in `modules/auth`), and paid services of any kind.

`npm audit` (all dependencies) on 2026-12-13: **0 vulnerabilities**.
