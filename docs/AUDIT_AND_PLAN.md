# Zimflix web client — technical audit and implementation plan

**Audit date:** 10 December 2026  
**Audited source:** `Zimflix_Launch_Site_Source_v1/zimflix-site`  
**Target repository:** `https://github.com/kayslameck5/zimflix` (`main`, last push 25 November 2026)  
**Supabase project:** `vqsulwwcrirxbymdhdul`  
**Vercel project:** `zimflix`

## 1. What existed before this work

### Application
- A single Next.js 15.5 / React 19 marketing site with eight routes: `/`, `/platform`, `/study`, `/creators`, `/about`, `/preview`, `/admin`, plus `/api/waitlist`.
- One large hand-written CSS file (mostly minified single lines), no component or token system.
- A public navbar, footer, scripted chat widget, waitlist form and theme toggle.
- A conceptual `/preview` screen containing illustrative content cards. It was labelled as a preview, not the live service.

### Data and security
- One Supabase migration creating `public.waitlist_signups`, a unique email index, insert-only RLS and explicit column grants.
- A server route using the publishable key to insert waitlist records.
- An admin page that queried `waitlist_signups` with the service-role key **before any authentication check**. This is a critical exposure if `SUPABASE_SERVICE_ROLE_KEY` is present.
- No authentication, profiles, roles, catalogue, creator, commerce or media schema.
- `.env.example` contains the public publishable key placeholder. No `.env.local` is present in the source package.

### Infrastructure evidence
- Supabase host `vqsulwwcrirxbymdhdul.supabase.co` did not resolve during this audit (DNS failure), consistent with the project being inactive/removed. The Supabase CLI project listing also failed at the network layer. **No live database access was assumed.**
- Vercel CLI is installed but has no valid local credential; `vercel whoami` starts a device login. No deployment was attempted from this checkout.
- The local folder was **not a Git repository**. The remote repository contains only AGENTS/README/docs/prompts (a static pre-launch site), not this Next.js source. The authenticated GitHub account has **pull-only** permission (`push: false`) on `kayslameck5/zimflix`.
- No `AGENTS.md`, `docs/HYPERAGENT_HANDOFF.md` or handoff ZIP existed in the local source; they were retrieved and read from the remote repository.

### Brand assets
- Approved v1.3 gold Zimbabwe Bird playmark PNGs are present and used correctly.
- Wordmark SVGs, favicons and additional approved exports from the v1.3 asset pack were not in the project. They have been added to `public/brand`.
- The existing logo component did not offer theme-aware wordmarks.

### Operational status summary
| Area | State before |
|---|---|
| Public marketing site | Working scaffold |
| Waitlist API | Implemented; depends on inactive Supabase project |
| Email confirmation | Not configured |
| Authentication | Missing |
| Catalogue/streaming | Missing |
| Player | Missing |
| Creator studio | Missing |
| Marketplace | Missing |
| Admin protection | Missing — critical |
| Theme system | Light/dark toggle only, no system mode |
| Language support | None |
| Search | None |
| Tests / CI | None |
| Git linkage | Local source was not under version control |

## 2. Implementation plan

1. **Foundation** — design tokens from approved brand colours, theme/system preference, language preference, typography, motion and reduced-motion rules; reusable brand components using the approved assets.
2. **Application shell** — desktop sidebar, top bar, mobile header/bottom navigation, read-only setup-preview state when the backend is unavailable.
3. **Public site** — rebuilt Home, Discover, Platform, Study, About, Pricing, Help/FAQ, Contact, Terms, Privacy, Cookies, Content Guidelines and Copyright.
4. **Destinations** — Play browse/watch, Shorts, Study curriculum/lesson, Music, Voices, Sports and Market (catalogue, cart, wishlist, orders, product/seller states).
5. **Real data layer** — typed Supabase server/browser clients, catalogue/search/preferences query modules, explicit `unavailable` results when the project cannot be reached.
6. **Authentication** — Supabase Auth (register, login, logout, reset, verification callback), protected route middleware, server-side roles and truthful failure messages.
7. **Creator and admin** — server-checked creator studio; admin access by `app_metadata.role=admin` or a server-only email allowlist; paginated waitlist, filters and CSV export only after the check. Service-role key is never used before authorisation.
8. **Interactions** — global search, local recent searches, player interfaces with HLS-ready architecture, captions/quality/PiP, audio player, toasts, empty states, smart loading and error boundaries.
9. **Database plan** — version-controlled core platform migration (not applied) covering profiles, preferences, content/assets, learning, music, podcasts, sports, marketplace, interactions, notifications and reports with RLS.
10. **Quality** — lint, typecheck, production build and browser checks in light/dark + mobile/desktop. No fake users, metrics, media or successful transactions.

## 3. Constraints honoured

- Existing Supabase project is not recreated, dropped or seeded.
- Existing waitlist data/RLS is preserved; the new migration is additive and unapplied.
- Approved gold-bird playmark is preserved exactly; no generated substitute.
- No pricing, content, engagement figures, testimonials, partners or launch dates are invented.
- No production deployment or credential change is performed without available authorisation.
