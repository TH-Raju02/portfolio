# Deployment (free tiers only)

| Need | Free option |
|---|---|
| Hosting | **Vercel Hobby** (Next.js native; HTTPS included) |
| Database | **MongoDB Atlas M0** (512 MB, free forever) |
| Email | **Gmail SMTP** with an App Password (`smtp.gmail.com`, port 465, `SMTP_SECURE=true`) |
| Images | **imgbb** free API key, or nothing: images then go into MongoDB GridFS |
| CI | GitHub Actions (free for public and personal repositories) |

## Steps

1. **Atlas:** create a free M0 cluster and a database user with *readWrite* on `future_os_portfolio` only.
   Under Network Access, allow `0.0.0.0/0`, because Vercel has no fixed IPs on the free plan. Rely on the strong
   database password. Copy the `mongodb+srv://…` connection string.
2. **Vercel:** import the GitHub repository. Under Settings → Environment Variables (Production), set:
   `SITE_URL`, `MONGODB_URI`, `MONGODB_DB`, `ADMIN_EMAIL`, `ADMIN_RECOVERY_EMAIL`, `IP_HASH_SALT`
   (`openssl rand -hex 32`), `TRUST_PROXY=true`, the `SMTP_*` values, `CONTACT_NOTIFY_EMAIL` and, optionally, `IMGBB_API_KEY`.
   The install command is `npm ci` (the default when a lockfile exists).
3. **Owner account and content:** from your computer, point `.env.local` at the Atlas URI and run
   `npm run admin:init` and then `npm run seed`. Afterwards, switch `.env.local` back to your local database.
4. Deploy, open `https://<your-domain>/admin/login`, sign in, and upload your resume PDF.
5. **Custom domain** (optional): add it in Vercel and update `SITE_URL`.

## Health check

`GET /api/health` returns `{"status":"ok","database":"up"}`.
