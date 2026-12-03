# JobTrail

I built JobTrail, a multi-user web app for tracking job applications. Each person
signs up with their own account and only ever sees their own applications.

## What I did

**Features I built**
- I set up sign-up, log-in and password reset by email (Supabase Auth).
- I built a dashboard with a drag-and-drop board and a list view.
- I drew the pipeline as a trail: Saved, Applied, Screening, Interviewing and Offer are
  waypoints that show counts and filter the applications. Rejected and Withdrawn sit
  below it.
- I added an "Up next" panel and a follow-up flag for when a next step is due (today or
  earlier) on an open application.
- I added search by company, role or location, sorting, and CSV export.
- I made a slide-over form to add and edit applications, with these fields: company,
  role, location, work type, salary (as listed), source, listing link, date applied,
  contact, next step, next-step date, notes.
- I kept it empty at the start: no sample data and no copied-in applications.

**Design**
- I gave the app a trail theme: pine green and marigold, a trail logo, and the
  Bricolage Grotesque and Figtree fonts.
- I made the layout work on phones as well as desktops.

**Reliability and security**
- I used Row Level Security so each user can only read and change their own rows.
- I limited listing links to http(s) addresses, kept confirmation redirects on this
  site, and stopped CSV exports from running pasted text as formulas.
- I made failed saves show the reason and keep what was typed.
- I added three small database check-ins a day (`vercel.json` calls `/api/keep-alive`) so
  a free Supabase project is less likely to be paused for inactivity. Supabase does not
  guarantee this; only paid plans are never paused.
- I worked out due dates from the visitor's own date, not the server's.

**Stack I used**
- Next.js 16 (App Router, TypeScript) + Tailwind CSS 4
- Supabase: Auth (email/password) + Postgres, with Row Level Security
- Deploy target: Vercel (free tier) + Supabase (free tier)

## What I want to build next

These are ideas, not features yet. Adding and editing jobs by hand will always stay.

**Less typing**
- Paste in a job email and get the application filled in.
- Connect Gmail (read-only) so JobTrail finds applications and suggests updates, with
  sweeps in the morning, afternoon and evening.
- Give each user a private JobTrail address to forward job emails to, with no Gmail
  access needed.
- Add an approval step, so AI never changes the tracker unchecked.

**Better follow-up**
- Keep a status history and timeline for every application.
- Send follow-up reminders, a morning summary, and "no reply in 14 days" alerts.

**More insight and polish**
- Show applications per week and which sources get replies.
- Add resume and cover-letter uploads for each application.
- Add dark mode.

## Run locally

```bash
npm install
cp .env.example .env.local   # then fill in your Supabase values
npm run dev                  # http://localhost:3000
```

## Supabase setup

1. Create a free project at https://supabase.com (no credit card needed for the free tier).
2. In the Supabase dashboard, open **SQL Editor → New query**, paste the whole
   contents of `supabase/schema.sql`, and run it. This creates the `applications`
   table, the `updated_at` trigger, and the Row Level Security policies so each
   user can only SELECT / INSERT / UPDATE / DELETE their own rows
   (`user_id = auth.uid()`).
3. In **Project Settings → API**, copy the **Project URL** and the **anon / public**
   key into `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. In **Authentication → Providers → Email**, leave email sign-up enabled.
   Email confirmation is on by default: after signing up, a user clicks the link
   in the confirmation email, which returns to `/auth/callback` and then to the
   dashboard. If you turn confirmation off, sign-up logs the user straight in.
5. Restart `npm run dev` after changing `.env.local`.

Never commit `.env.local` or paste real keys into the code, README, or chat.

## Deploy to Vercel

1. Push this folder to a GitHub repository.
2. In https://vercel.com, **Add New → Project**, import that repository.
   Framework preset: Next.js. No build settings need changing.
3. In the Vercel project, go to **Settings → Environment Variables** and add the
   same two variables as above (`NEXT_PUBLIC_SUPABASE_URL`,
   `NEXT_PUBLIC_SUPABASE_ANON_KEY`) for Production (and Preview, if you want
   preview deploys to work).
4. Deploy. The landing page is at `/`, sign-up at `/signup`, log-in at `/login`,
   and the protected dashboard at `/dashboard`.
5. In Supabase, **Authentication → URL Configuration**, set the **Site URL** to
   your Vercel URL (e.g. `https://job-tracker-app.vercel.app`) and add
   `https://job-tracker-app.vercel.app/auth/callback` under Redirect URLs, so
   email-confirmation and password-reset links come back to the deployed app instead of localhost.

## Project layout

```
app/
  page.tsx               Landing page
  login/  signup/        Auth pages (client forms)
  forgot-password/       Asks for a reset link
  reset-password/        Sets the new password
  dashboard/             Protected dashboard + server actions
    page.tsx  actions.ts
  auth/callback/route.ts Email-confirmation and password-reset callback
  api/keep-alive/route.ts Scheduled Supabase check-in
components/
  AuthForm.tsx  ApplicationForm.tsx  DashboardClient.tsx  LogoutButton.tsx
  ApplicationViews.tsx   Board columns, cards and list
  AuthCard.tsx  ForgotPasswordForm.tsx  ResetPasswordForm.tsx
  Brand.tsx              Logo (same drawing as app/icon.svg)
lib/
  types.ts               Status list + Application type + follow-up rule
  csv.ts                 CSV export
  supabase/client.ts     Browser client
  supabase/server.ts     Server client (cookies)
  supabase/middleware.ts Session refresh, used by proxy.ts
vercel.json              Schedule for the check-ins (UTC)
proxy.ts                 Refreshes the Supabase session on each request
supabase/schema.sql      Table + RLS policies (run once in Supabase)
.env.example             Placeholder env vars only — no real values
```

## What I did not include

- No email reminders or notifications (follow-ups are flagged on the dashboard only)
- No resume or cover-letter uploads, no Gmail/LinkedIn import
- No admin panel, no sharing between users, no public profiles
- No payment, no analytics, no custom domain (add one in Vercel later if wanted)
- No data migration from any private tracker — users start empty and add their own
