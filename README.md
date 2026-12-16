# Zimflix launch site

Responsive multi-page pre-launch website for Zimflix using the approved v1.3 Zimbabwe Bird playmark and brand exports. Built with Next.js App Router, React, Framer Motion, Tailwind CSS 4 and Supabase.

## Pages

- `/` — brand story, ecosystem overview and waitlist registration
- `/platform` — entertainment and platform overview
- `/study` — learning product direction
- `/creators` — creator proposition
- `/about` — brand story
- `/preview` — clickable interactive concept preview (not the released product)
- `/admin` — server-side waitlist dashboard scaffold; **must be protected with admin authentication / Vercel SSO before public launch**

## Local setup

```bash
cp .env.example .env.local
npm install
npm run dev
```

## Environment variables

`NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` are safe public client settings. The signup route uses this publishable key and a narrow insert-only RLS policy. It does not need a privileged service-role key.

`SUPABASE_SERVICE_ROLE_KEY` is server-only and should only be configured once `/admin` has a real authentication gate. Never prefix it with `NEXT_PUBLIC_`.

The Supabase Edge Function `waitlist-confirmation` needs `RESEND_API_KEY`, `WAITLIST_FROM_EMAIL` (a verified sending domain), and `SITE_URL` configured as Supabase function secrets, plus a database webhook that invokes the function for new `waitlist_signups` records. The function is deployed in the connected Supabase project, but email sending is not active until those pieces are configured.

## Database

`supabase/migrations/202611190001_create_waitlist.sql` creates `public.waitlist_signups`, a unique email index and insert-only RLS policy. The table has been applied to Supabase project ref `vqsulwwcrirxbymdhdul`. Public visitors cannot read the waitlist; privileged read access is reserved for the admin dashboard.

## Branding and interaction

- Approved v1.3 Zimbabwe Bird playmark is used; no replacement chicken/duck illustration.
- Initial light/dark theme follows `prefers-color-scheme`; explicit user selection is stored locally.
- Framer Motion provides page/section entrance and interaction motion.
- The loader is the approved bird/playmark with a rotating animation.
- The floating assistant is a scripted product guide, not a connected generative AI agent.
- `/preview` is a visual/interaction prototype and must not be represented as the live service.

## Launch checklist

1. Configure Resend API credentials and a verified sender, then attach the Supabase INSERT webhook to `waitlist-confirmation`.
2. Implement an authenticated admin gate before setting `SUPABASE_SERVICE_ROLE_KEY`.
3. Create/push this source to an owned GitHub repository and connect it to the existing Vercel `zimflix` project.
4. Use a domain you control (or the generated Vercel `*.vercel.app` alias); `zimflix.vercel.com` is not a domain you control and is unverified.
5. Install dependencies and run `npm run build` in CI before production.
