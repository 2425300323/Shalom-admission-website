# Shalom School Admissions

This repository contains the static Next.js site and an API route to accept admission form submissions and send confirmation emails via SendGrid.

## What this repo includes

- Frontend: static pages and `script.js` which posts admission form data to `/api/admissions`.
- Backend: Next.js API route at `app/api/admissions/route.ts` that validates form data and sends emails (parent confirmation + admin notification) using SendGrid.
- Example env vars: `.env.example` (DO NOT commit real secrets).

## Quick setup (local)

1. Install prerequisites:

- Git: https://git-scm.com/download/win
- Node.js (LTS): https://nodejs.org/

2. Clone or initialize locally and install deps:

```powershell
cd "C:\Users\dell\Documents\Shalom website"
npm install
```

3. Create a local env file from the example:

```powershell
copy .env.example .env.local
# then edit .env.local and set SENDGRID_API_KEY
```

4. Run in development:

```powershell
npm run dev
```

## Deployment (recommended: Vercel)

1. Push this repo to GitHub (example remote commands below).
2. Sign in to https://vercel.com and import the GitHub repo.
3. In Vercel Project Settings → Environment Variables add:

- `SENDGRID_API_KEY` = (your SendGrid API key)
- `SENDGRID_FROM_EMAIL` = admissions@shalomschool.com (verify in SendGrid)
- `ADMIN_EMAIL` = andykay531@gmail.com

4. Deploy. Vercel will run `npm install` and `npm run build`.

## Git commands (use these after creating a GitHub repo)

Replace `REPO-NAME` with the repo name you created on GitHub if different.

```powershell
cd "C:\Users\dell\Documents\Shalom website"
git init
git add .
git commit -m "Initial commit: add Next.js site and admissions API"
git branch -M main
git remote add origin https://github.com/2425300323/shalom-school-admissions.git
git push -u origin main
```

## Notes

- Do NOT commit `.env.local` or your API keys.
- GitHub Pages cannot run API routes; use Vercel (or Netlify functions) for serverless functions.

---

If you want, tell me the exact repo name to use (I used `shalom-school-admissions`) and I can create a GitHub Actions workflow or prepare a one-click Vercel import guide next.