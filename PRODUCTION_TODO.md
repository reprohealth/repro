# Production TODO

Work top to bottom; later steps need values from earlier ones. Tick boxes as you go.
Keep every key/password in a password manager, never in chat, email or the repo.

---

## 0. Decide who owns the accounts

- [ ] Agree with the client that **they** own the Supabase, Paystack, Resend, Vercel and domain accounts (created with an organisation email, e.g. `admin@theirdomain.org`), and you are invited as a team member. If you leave the project, they keep everything.
- [ ] Turn on 2FA for every one of those accounts as you create them.

## 1. Get content from the client

- [ ] Confirm the official name: **Repro Health & Wellness Foundation** (logo says Foundation; site now matches).
- [ ] Real contact details: email, phone, office address → `lib/site.ts` → `contact`. (Currently placeholder `hello@reprohealth.org`.)
- [ ] Social links (Instagram/Facebook/X/LinkedIn) → `lib/site.ts` → `social`. Leave blank any they don't have.
- [ ] **Hero photo**: ~1600px wide, portrait-ish crop, real people/setting they have rights to. Save as `public/images/hero.jpg`, then set `heroImage: { src: '/images/hero.jpg', alt: 'describe the photo' }` in `lib/site.ts`.
- [ ] **Founder**: real name, role, 1–3 paragraph bio, photo (JPG/PNG/WebP under 2 MB). Entered later in `/admin` → People (step 7).
- [ ] Board / team / advisors (optional): name, role, short bio, photo optional.
- [x] Site claims confirmed accurate (IVF costs, success rates, 1 in 5). "Annual impact report" removed.
- [ ] Donation designations and preset amounts (`lib/site.ts` → `designations`, `presetAmounts`).

## 2. Legal pages (needed before taking money)

Drafted at **`/privacy`** and **`/donation-policy`**, linked from the footer, the donate form and the newsletter forms.

- [ ] Client reviews both pages and approves (or sends changes).
- [ ] Fill in `lib/site.ts` → `legal`: exact name on the CAC certificate, CAC registration number, registered address, and optionally a dedicated privacy email (otherwise the contact email is used).
- [ ] Client confirms they can keep the promises in the policies:
  - [ ] Reply to refund requests within **5 business days**; accept refund requests within **30 days**.
  - [ ] Reply to privacy requests (access/deletion) within **30 days**.
  - [ ] Keep donation records **6 years**; delete newsletter delivery logs and old emails/messages after **2 years** (yearly cleanup: Supabase → `newsletter_logs`, and the team inbox).
  - [ ] Never publish a donor's or beneficiary's name/story/photo without written permission.
  - [ ] Notify the Nigeria Data Protection Commission (and affected people) if there's a data breach.
- [ ] Optional: ask a Nigerian lawyer to glance over both. They were written to fit the NDPA 2023 and how this site actually works, but they aren't legal advice.
- [ ] After any wording change, update `legal.policiesUpdated` in `lib/site.ts`.
- [ ] Once the Supabase region is chosen (step 4), check the privacy policy's "Transfers outside Nigeria" section still matches (it says UK, EU and US).

## 3. Domain

- [ ] Buy/confirm the domain (e.g. `reprohealthfoundation.org`). Must be in the client's name.
- [ ] Decide the canonical address: `https://www.domain.org` or `https://domain.org`.
- [ ] Have DNS access ready (needed for Vercel in step 7 and Resend in step 5).

## 4. Supabase (database + admin accounts)

- [ ] Create a project. Region: nearest to Nigeria that's offered (e.g. **eu-west-2 London**). Save the database password.
- [ ] SQL editor → run, **in this order**, each file's full contents:
  - [ ] `supabase/migrations/202609080001_initial_schema.sql`
  - [ ] `supabase/migrations/202611170001_people_and_newsletter.sql`
  - [ ] `supabase/migrations/202612050001_security.sql` (required for admin sign-in)
- [ ] Table Editor: confirm tables `contacts`, `newsletter_subscribers`, `donations`, `newsletter_campaigns`, `newsletter_logs`, `people`, `rate_limits` exist. Storage: bucket `people` exists and is public.
- [ ] Authentication → Sign In / Providers → Email:
  - [ ] **Allow new users to sign up: OFF**
  - [ ] Confirm email: ON
- [ ] Authentication → set minimum password length to 12+ (and require letters + digits if offered).
- [ ] Authentication → URL Configuration → Site URL = your live `https://` address.
- [ ] **Create the admin account(s)**: Authentication → Users → Add user → email + strong password (16+ chars, from a password manager) → tick **Auto Confirm User**.
- [ ] Give each admin the role (SQL editor, change the email):
  ```sql
  update auth.users
  set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'
  where email = 'admin@example.org';
  ```
- [ ] Verify: `select email, raw_app_meta_data from auth.users;` shows `"role": "admin"` for each admin.
- [ ] Project Settings → API: copy **Project URL**, **anon/publishable key**, **service_role/secret key** into your password manager (for step 7).
- [ ] Backups: the free plan has no point-in-time recovery. Put a monthly reminder to export `donations` and `newsletter_subscribers` as CSV (Table Editor → Export), or upgrade to Pro later.

## 5. Resend (newsletter email)

- [ ] Create an account (client-owned).
- [ ] Domains → Add domain (use a subdomain like `mail.domain.org` or the main domain) → add the DNS records it shows (SPF/DKIM) → wait for **Verified**.
- [ ] Add a DMARC record at your DNS host: `_dmarc` TXT `v=DMARC1; p=none; rua=mailto:admin@domain.org` (tighten to `p=quarantine` after a few weeks of clean sends).
- [ ] API Keys → create a key with **Sending access** only → save it.
- [ ] Decide the sender, e.g. `Repro Health <updates@domain.org>` (must be on the verified domain).

## 6. Paystack (donations)

- [ ] Create a business account in the NGO's name.
- [ ] Start compliance/activation now; it can take days: CAC registration documents (NGO/incorporated trustees), director/trustee ID + BVN, settlement bank account in the organisation's name, website URL.
- [ ] Settings → Team: only people who need it; 2FA on.
- [ ] Settings → API Keys & Webhooks (in **Test mode**):
  - [ ] Copy the **test secret key** (`sk_test_…`).
  - [ ] Test Webhook URL: `https://YOUR_DOMAIN/api/paystack/webhook` (can use the `*.vercel.app` URL until the domain is connected).
- [ ] Once activated, switch to **Live mode** and set the **Live** Webhook URL too (test and live are separate settings). Don't put the live key anywhere yet.

## 7. Put the code on GitHub + Vercel

> ⚠️ Right now the only git repository on this machine is your whole user folder (`C:\Users\Joshua Onoja`). Don't push that. Give the project its own repo.

- [ ] In the project folder: `git init`, commit, create a **private** GitHub repo (ideally under the client's org) and push. Check `.env.local` is **not** committed (it's in `.gitignore`).
- [ ] Vercel → Add New Project → import the repo. Framework: Next.js (auto). Root: repo root.
- [ ] Project Settings → Environment Variables. Set for **Production** (and **Preview** with *test* keys):

  | Variable | Value |
  | --- | --- |
  | `NEXT_PUBLIC_SUPABASE_URL` | Supabase Project URL |
  | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon/publishable key |
  | `SUPABASE_SERVICE_ROLE_KEY` | Supabase service_role/secret key |
  | `PAYSTACK_SECRET_KEY` | `sk_test_…` for now |
  | `RESEND_API_KEY` | Resend key |
  | `RESEND_FROM_EMAIL` | `Repro Health <updates@domain.org>` |
  | `NEXT_PUBLIC_SITE_URL` | `https://domain.org` (no trailing slash) |
  | `CRON_SECRET` | random: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |

- [ ] Delete any old variables if present: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET` (no longer used).
- [ ] Deploy. (After changing any `NEXT_PUBLIC_*` variable you must **redeploy**; they're baked in at build.)
- [ ] Settings → Domains → add your domain, add the DNS records Vercel shows, wait for the certificate. Add the `www`↔apex redirect.
- [ ] Settings → Cron Jobs: confirm `/api/health` daily job is listed.
- [ ] Vercel account: 2FA on.
- [ ] Note: Vercel **Hobby** is for non-commercial use. A registered NGO taking donations should check Vercel's terms and move to Pro if required.

## 8. Fill in the admin

- [ ] Go to `https://YOUR_DOMAIN/admin` → sign in with the account from step 4.
- [ ] People → edit "Founder Name": real name, role, bio, upload photo, Save.
- [ ] Add board / team / advisors if you have them.
- [ ] Check `/` and `/our-people` show the changes.

## 9. Test everything (still on Paystack TEST key)

**Donations**
- [ ] `/donate` → ₦5,000 → your email → Give → Paystack test checkout → test card from Paystack docs (Developers → Test cards; e.g. `4084 0840 8408 4081`, any future expiry, CVV `408`) → lands on `/donate/thank-you` showing the gift.
- [ ] `/admin` → Donations: that gift shows **success**.
- [ ] Paystack dashboard → the transaction → Webhook logs: delivered with **200**.
- [ ] Close the tab mid-payment on a second test gift, complete payment, confirm it still becomes **success** (webhook path).
- [ ] Use a Paystack "declined" test card: thank-you page says it didn't go through; admin shows **failed**.
- [ ] "Other" amount: try ₦50 (rejected), ₦150 (works).
- [ ] With "Send me the letter" ticked, the donor appears in Subscribers.

**Newsletter**
- [ ] Subscribe from the footer and from `/newsletter`. Both appear in `/admin` → Subscribers.
- [ ] Admin → Newsletter → write a short letter → **Send test** to yourself → check it arrives (not in spam), logo shows, links work.
- [ ] Send for real (only to your own test subscribers at this point) → appears at `/newsletter`.
- [ ] Click **Unsubscribe** in the email → confirm → shows Unsubscribed in admin.
- [ ] In Gmail, the "Unsubscribe" link next to the sender name also works.

**Admin security**
- [ ] Wrong password 9 times → "Too many attempts" (wait 15 min or clear the `rate_limits` table to reset).
- [ ] A Supabase user *without* the admin role can't sign in.
- [ ] Sign out → visiting `/admin` shows the login screen; back button doesn't reveal data.
- [ ] `https://YOUR_DOMAIN/api/admin/donations` in a private window → `401`.

**General**
- [ ] Every page on a real phone (Android + iPhone if possible): menu, donate form, footer.
- [ ] Chrome DevTools → Lighthouse (mobile) on `/` and `/donate`: fix anything red.
- [ ] Check https://securityheaders.com for your domain (expect an A).
- [ ] 404 page: visit `/nope`.

## 10. Go live

- [ ] Paystack activation approved.
- [ ] Vercel → replace `PAYSTACK_SECRET_KEY` (Production) with the **live** `sk_live_…` → Redeploy.
- [ ] Paystack Live webhook URL is set (step 6).
- [ ] Make one **real** small gift (e.g. ₦100) → confirm success in admin + Paystack → refund it from the Paystack dashboard if you like.
- [ ] Delete test donations/subscribers from Supabase if you want clean numbers (Table Editor).
- [ ] Confirm the first settlement reaches the NGO's bank account.

## 11. After launch

- [ ] Google Search Console: add the domain, submit `https://YOUR_DOMAIN/sitemap.xml`.
- [ ] Share the link; check the preview card on WhatsApp.
- [ ] First week: check Vercel → Logs daily for errors (search `[donate`, `[paystack`, `[admin`).
- [ ] Monthly: export donations + subscribers (backup), glance at Supabase/Resend usage.
- [ ] Resend free = 100 emails/day. When subscribers approach 100, upgrade Resend before the next send (the admin warns you).
- [ ] If any key is ever exposed (pasted in chat, committed, emailed): rotate it in the provider dashboard, update Vercel, redeploy.
- [ ] When someone leaves the team: remove their Supabase admin role / user, and their access in Paystack, Vercel, Resend, GitHub.
