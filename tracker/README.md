# ⚙️ Machinist Mastery Tracker

A Next.js tracker app for the CNC mastery roadmap with cloud sync and simple password authentication.

## What changed

- Cloud-backed persistence (Supabase) for roadmap, rubric, shop log, portfolio, and weekly notes
- Simple password login — no passkeys, no user accounts, no database auth tables
- Server-side route protection for tracker data routes
- One-time localStorage → cloud import prompt when cloud data is empty
- Export/import JSON still works

## Prerequisites

- Node.js 18+
- npm
- Supabase free project
- Vercel account (Hobby/free tier works)

## Local setup

```bash
cd tracker
npm install
cp .env.example .env.local
```

Fill `.env.local`:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `TRACKER_OWNER_ID` (single account ID string)
- `TRACKER_SESSION_SECRET` (long random string)
- `TRACKER_PASSWORD_HASH` (SHA-256 hash of your chosen password — see below)
- Optional Google Calendar vars (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`)

### Generating TRACKER_PASSWORD_HASH

Pick a strong password and hash it with PBKDF2-SHA256 using Node.js:

```bash
node -e "const c=require('crypto'); console.log(c.pbkdf2Sync('YOUR_PASSWORD','machinist-mastery',100000,32,'sha256').toString('hex'))"
```

Replace `YOUR_PASSWORD` with your chosen password. Paste the resulting hex string as `TRACKER_PASSWORD_HASH`.

Run schema in Supabase SQL editor:

- `tracker/supabase/schema.sql`

Start app:

```bash
npm run dev
```

## Sign-in

Visit `/auth/login` and enter your password. The session cookie lasts 30 days.

## Vercel deployment (free tier)

1. Import repository in Vercel
2. Set **Root Directory** = `tracker`
3. Add all environment variables listed above
4. Deploy

## Data behavior

- Tracker writes are optimistic: UI updates instantly
- Writes are persisted to local fallback and cloud (`/api/state` upsert by user)
- If cloud sync fails temporarily, local data remains available
- On first authenticated cloud load, local data can be imported once if cloud state is empty

## Optional Google Calendar setup

1. Create Google OAuth credentials
2. Authorized redirect URI: `http://localhost:3000/api/calendar/callback` (or production domain equivalent)
3. Set the three Google env vars

## Scripts

- `npm run dev`
- `npm run lint`
- `npm run build`
- `npm run test`
