# IGNITE 2027 – People's Choice Award

**Tagline:** *Your Vote. Your Voice. Your Favourite Innovation.*  
**Event:** IGNITE 2027 – CIE Innovation & Startup Summit  
**Organizer:** Centre for Innovation and Entrepreneurship (CIE), G. Pulla Reddy Engineering College, Kurnool  
**Event Date:** 16 January 2027

---

## 1. Tech Stack

- **Frontend & Backend:** Next.js 15 (App Router, TypeScript)
- **Styling:** Tailwind CSS + shadcn/ui-style components
- **Database, Auth & Storage:** Supabase (PostgreSQL, Row Level Security, Storage bucket `project-images`, Supabase Auth)
- **QR Code:** `qrcode` (PNG & SVG export)
- **Deployment:** Vercel

---

## 2. Setup Instructions

### A. Install Dependencies
```bash
npm install
```

### B. Configure Environment Variables
Copy `.env.example` to `.env.local` and fill in your Supabase & deployment values:
```bash
cp .env.example .env.local
```
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (server-only; never expose in client code)
- `NEXT_PUBLIC_APP_URL` (your deployed Vercel URL, e.g. `https://ignite2027.vercel.app`)
- `VOTER_COOKIE_SECRET` (32+ char random string for signing voter session cookies)

### C. Run Supabase Migrations
In your Supabase project **SQL Editor**, run in order:
1. `supabase/migrations/001_initial_schema.sql`
2. `supabase/migrations/002_rls_and_functions.sql`
3. *(Optional)* `supabase/seed.sql` for sample projects

### D. Create an Admin Account
1. In **Supabase Dashboard → Authentication → Users**, click **Add User** and create an email/password account for the CIE administrator.
2. Copy the new user's `id` (UUID).
3. Run in **SQL Editor**:
```sql
INSERT INTO public.admins (user_id, name, role)
VALUES ('<USER_UUID>', 'CIE Coordinator', 'super_admin');
```
4. Sign in at `/admin/login`.

---

## 3. Vercel Deployment

1. Push this repository to GitHub/GitLab.
2. Import the project in **Vercel**.
3. Add all environment variables from `.env.example` in **Vercel → Project Settings → Environment Variables** (set `NEXT_PUBLIC_APP_URL` to your production domain).
4. Deploy.

---

## 4. Database Backup Instructions

- **Automated:** Enable Supabase Daily Backups / Point-in-Time Recovery (PITR) on your Supabase project.
- **Manual Pre/Post-Event Snapshot:**
  ```bash
  pg_dump "$DATABASE_URL" --format=custom --file=ignite2027_backup.dump
  ```
- **CSV Exports:** Authorized admins can export Voters (`/api/admin/voters/export`) and Results (`/api/admin/results/export`) directly from `/admin`.

---

## 5. Voting Integrity & Verification Notes

- Because public registration is details-only (no OTP/email verification) to keep voting under 1 minute, identity cannot be conclusively verified online.
- Duplicate `(normalized_name, normalized_college)` registrations are automatically flagged (`is_duplicate_flagged = true`) for admin review without blocking legitimate voters who share a name.
- Optional manual verification (`manual_verified`) can be used by event volunteers at the venue.
- Vote submission is enforced server-side via `public.submit_vote(p_voter_id, p_project_id)` with:
  - `VOTING_OPEN` status check
  - Approved & active project check
  - `UNIQUE (voter_id)` database constraint
  - Signed HTTP-only `ignite2027_voter` cookie + rate limiting.

---

## 6. Acceptance Testing Checklist

1. New visitor registration (`/register`)
2. Missing registration fields validation
3. Project gallery loading (`/projects`)
4. Project search and category/college filtering
5. Voting before opening time (`NOT_STARTED`)
6. Voting while paused (`VOTING_PAUSED`)
7. Successful vote submission (`VOTING_OPEN`)
8. Attempted repeat vote (blocked by cookie + DB unique constraint)
9. Vote submission after voting closes (`VOTING_CLOSED`)
10. Unapproved project voting attempt (blocked by RPC)
11. Admin login & authorization (`/admin/login`, `/admin`)
12. Project approval, rejection, and activation
13. Results remaining hidden from public (`/results`) until published
14. Admin results CSV export
15. Results publication (`RESULTS_PUBLISHED`)
16. Mobile responsiveness across viewports
17. QR code PNG/SVG download and mobile scan (`/api/qr`)
