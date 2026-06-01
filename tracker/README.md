# ⚙️ Machinist Mastery Tracker

A Next.js tracker app for the CNC mastery roadmap with cloud sync, passkey-only authentication, and a hidden recovery flow.

## What changed

- Cloud-backed persistence (Supabase) for roadmap, rubric, shop log, portfolio, and weekly notes
- Passkey-only sign-in flow (WebAuthn)
- Server-side route protection for tracker data routes
- Hidden recovery portal for regaining access and re-enrolling passkeys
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
- `AUTH_RP_ID` (e.g. `localhost` in dev)
- `AUTH_ORIGIN` (e.g. `http://localhost:3000`)
- `AUTH_RP_NAME`
- `TRACKER_OWNER_ID` (single account ID string)
- `TRACKER_SESSION_SECRET` (long random string)
- `TRACKER_RECOVERY_CODE_HASH` (sha256 hash of your private recovery code)
- Optional Google Calendar vars (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`)

Run schema in Supabase SQL editor:

- `tracker/supabase/schema.sql`

Start app:

```bash
npm run dev
```

## Passkey enrollment and sign-in

1. Open hidden recovery portal directly: `/auth/recovery-portal`
2. Enter recovery code to get temporary recovery grant
3. You are redirected to `/auth/passkey/enroll` to register a passkey
4. After enrollment, normal app access at `/` requires passkey authentication via `/auth/passkey`

Only passkey sign-in is shown in normal authentication UI.

## Hidden recovery guidance

- Recovery route is not linked in navigation or menus
- Protect the route and recovery code offline (password manager or printed secure copy)
- Recovery endpoint includes rate limiting safeguards
- Recovery is intended only to restore account control and re-register passkeys

## Vercel deployment (free tier)

1. Import repository in Vercel
2. Set **Root Directory** = `tracker`
3. Add all environment variables from `.env.example`
4. Deploy
5. Set `AUTH_RP_ID` to your deployed domain (e.g. `your-app.vercel.app`)
6. Set `AUTH_ORIGIN` to `https://your-app.vercel.app`

### Important passkey note

WebAuthn/passkeys require HTTPS in production. Vercel provides HTTPS automatically.
For local development, use `localhost` values for RP ID/origin.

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
