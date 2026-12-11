# Repro Health & Wellness Foundation

Next.js 15 (App Router) site for a Nigerian IVF-support NGO. **Vercel** serves both the pages and the backend (everything in `app/api/*` runs as Vercel Functions), **Supabase** holds the data and admin accounts, **Paystack** takes donations and **Resend** sends the newsletter.

## Pages

| Route | What it is |
| --- | --- |
| `/` | Home: hero, the 1,000-dot "gap" graphic, how we help, founder, FAQ, contact details |
| `/our-people` | Founder (featured) + Board of Trustees, Team, Advisors. Managed from `/admin` → People |
| `/donate` | Amount → designation → details, live "ticket" summary, Paystack checkout |
| `/donate/thank-you` | Verifies the payment with Paystack and shows a receipt |
| `/newsletter` | Signup + public archive of past letters; `/newsletter/[id]` shows one letter |
| `/newsletter/unsubscribe?token=…` | Confirm-to-unsubscribe (safe from email link scanners) |
| `/admin` | Overview, Newsletter (compose, preview, test send, history/logs), People, Subscribers (CSV export), Donations |

Organisation details (name, contact email/phone/address, socials, donation designations, preset amounts, hero photo) live in [`lib/site.ts`](lib/site.ts). Blank values are hidden.

## Images

The site needs only two photos:

- **Hero**: put it in `public/images/` (e.g. `public/images/hero.jpg`, ~1600px wide, portrait-ish crop works best) and set `heroImage` in `lib/site.ts`. Until then a brand illustration is shown.
- **Founder**: upload it in `/admin` → People → edit the founder. Board/team without photos show initials.

The logo is `public/logo.png`; the favicon (`app/icon.png`, `app/apple-icon.png`) is cut from it.

## Setup

1. **Supabase.** Create a project, then in the SQL editor run, in order:
   - `supabase/migrations/202609080001_initial_schema.sql` (skip if already applied)
   - `supabase/migrations/202611170001_people_and_newsletter.sql`
   - `supabase/migrations/202612050001_security.sql` (rate limiting; **required** for admin sign-in)
   - `supabase/migrations/202612060001_service_role_grants.sql` (table access for the server; **required** on newer Supabase projects)
2. **Supabase Auth settings** (Authentication → Sign In / Providers → Email):
   - Turn **off** "Allow new users to sign up". Admins are added by hand.
   - Keep "Confirm email" on.
   - Optional: Authentication → Policies → set a minimum password length of 12+.
3. **Admin accounts.** See below.
4. **Env.** Copy `.env.example` → `.env.local` and fill it in.
5. `npm install && npm run dev`

### Admin accounts

Admins sign in at `/admin` with their email and password through Supabase Auth. To add one:

1. Supabase → Authentication → Users → **Add user** → enter email + a strong password, tick **Auto Confirm User**.
2. SQL editor:
   ```sql
   update auth.users
   set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'
   where email = 'admin@example.org';
   ```

Only accounts with that role can use `/admin` or any `/api/admin/*` route. To remove someone, set `{"role":null}` the same way (or delete the user). To reset a password: Authentication → Users → the user → Send password recovery, or set a new one there.

## Deploy to Vercel

1. Import the repo; root directory = this folder. Framework preset: Next.js (detected automatically).
2. Add every variable from `.env.example` in Project Settings → Environment Variables. Set `NEXT_PUBLIC_SITE_URL` to the live `https://` URL.
3. In Paystack → Settings → API Keys & Webhooks, set the webhook URL to `https://YOUR_DOMAIN/api/paystack/webhook`.
4. In Resend, verify the sending domain used in `RESEND_FROM_EMAIL`.
5. Do one real test gift with the **test** key (Paystack test card `4084 0840 8408 4081`, any future expiry, CVV `408`, PIN `0000`, OTP `123456`), check it shows as *success* in `/admin` → Donations, then swap in the **live** key and redeploy.

`vercel.json` registers a daily cron that hits `/api/health`, which queries Supabase so the free project is not paused for inactivity, and clears old rate-limit rows.

## Security

**Donations**
- The Paystack secret key is only used on the server. Card/bank details go straight to Paystack and never reach this app.
- The amount is fixed server-side when the payment starts. A gift is only marked *success* after the server re-checks it with Paystack (verify API or HMAC-SHA512-signed webhook) **and** the amount and currency match.
- Payment references are 96-bit random, so receipts can't be guessed. Only the donor's first name is returned on the thank-you page.
- Only a minimal audit trail of the Paystack transaction is stored (status, amount, channel, time), not card metadata.

**Admin sign-in**
- Supabase Auth: passwords are hashed by Supabase, sessions are short-lived JWTs that refresh automatically, and signing out revokes the session on the server.
- Session cookies are `httpOnly`, `Secure`, `SameSite=Lax`. No script on the page can read them.
- Every admin request re-validates the session with Supabase and checks the `admin` role (stored in `app_metadata`, which users cannot edit).
- Brute force: 8 attempts / 15 min per IP and 20 / 15 min per account, enforced in Postgres so it holds across all Vercel instances. Wrong password and "not an admin" return the same message.

**Everywhere**
- RLS is on for every table; the browser never talks to Supabase directly.
- Writes (POST/PUT/PATCH/DELETE) from other sites are rejected (Origin check), on top of SameSite cookies.
- Public forms (donate, subscribe, unsubscribe) are rate-limited per IP; signup has a honeypot and the same reply whether or not an email is already subscribed.
- Newsletter HTML is sanitized (no scripts, event handlers or `javascript:` links) before sending and before showing in the public archive.
- Photo uploads are checked by file signature (JPG/PNG/WebP only), max 2 MB.
- Headers: Content-Security-Policy, HSTS, `X-Frame-Options: DENY`, `nosniff`, strict Referrer-Policy, Permissions-Policy.

**Recommended in the dashboards**
- Supabase: enable MFA on the Supabase account itself, and keep the service-role key out of any chat/email.
- Paystack: enable 2FA, and restrict who on the team can see the live secret key.
- Vercel: enable 2FA; optionally turn on the Firewall / Attack Challenge Mode if a form is ever abused.

## Free-tier limits to know

- **Resend free:** 100 emails/day, 3,000/month. The admin warns when the subscriber count exceeds today's remaining quota.
- **Supabase free:** 500 MB database, 1 GB storage (photos capped at 2 MB each); paused after 7 idle days (handled by the cron).
- **Vercel Hobby** is licensed for non-commercial use. If the NGO is formally registered and taking donations at scale, check whether Vercel's terms require Pro.
