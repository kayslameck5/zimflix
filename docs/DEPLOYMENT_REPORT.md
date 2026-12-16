# Zimflix Vercel preview deployment report

**Date:** 12 December 2026

**Branch:** `feat/streaming-web-client`

**Remote:** `fork` (`drizzlysean/zimflix`); original `origin` (`kayslameck5/zimflix`) was not changed

**Vercel project:** existing `zimflix` in scope `zimflix`; no project created or replaced

**Deployment type:** preview and production; production promoted after explicit user approval

**No secrets, production migration, Supabase policy, or licensed content changes were made.**

## Result

The site is **active and rendering** on preview and production: all nine required pages return HTTP 200 with Zimflix output and no `MIDDLEWARE_INVOCATION_FAILED`, `Internal Server Error`, or ES-module errors.

| Field | Verified value |
|---|---|
| Application commit | `24368ce` (final documentation commit follows) |
| Production deployment ID | `dpl_23fcvs7QAhJuTDcE9Z4B7KPALkYE` |
| Production URL | https://zimflix-self.vercel.app |
| Existing handoff alias | https://zimflix-zimflix.vercel.app (verified rendering) |
| Deployment URL | https://zimflix-i2m1aaeh2-zimflix.vercel.app |
| Inspector URL | https://vercel.com/zimflix/zimflix/23fcvs7QAhJuTDcE9Z4B7KPALkYE |
| Target | `production` |
| Build status | `READY` |
| Framework | Next.js `15.5.29` |
| Last verified preview | `dpl_CYbf2e7wcbT9m3W3FEywoE3eSFk8`, https://zimflix-33nrjcixy-zimflix.vercel.app |

`vercel inspect` reported Ready for the preview, and the production deployment completed as `READY` with `target: production`. Deployment Protection was not changed; preview checks used the project's existing automation protection bypass, read in memory and never printed.

## Root cause

The Vercel project `zimflix` had **no framework configured** (`framework: null`). With the generic preset, the deployment served only public static assets and did not route the Next.js app output correctly. That produced the confusing combination of:

- `/brand/brand-tokens.json` served successfully;
- every app page and API path returning a platform `NOT_FOUND` when middleware did not match;
- middleware packaging/runtime failures (`MIDDLEWARE_INVOCATION_FAILED`) when middleware did match.

The project framework was set to **Next.js** (`nextjs`) through the Vercel API. After the next deployment, Vercel ran the real Next.js pipeline (“Traced Next.js server files”, “Created all serverless functions”, “Collected static files”) and the pages rendered.

## Middleware

`middleware.ts` now:

- keeps the Supabase auth-cookie refresh inline so the middleware function has no project-alias (`@/…`) imports that the edge bundler cannot resolve;
- keeps the route-protection logic (app/auth/creator/admin/protected Study prefixes), redirects, and security headers;
- explicitly uses `runtime: 'experimental-edge'`, the only middleware runtime that packaged successfully for this Next.js/Vercel combination (Next 15.5 warns that the Edge runtime is deprecated in favour of Node.js middleware, but the Node path repeatedly failed to load the generated middleware module);
- uses the full matcher excluding `_next/static`, `_next/image`, `favicon.ico`, `brand/`, and static asset extensions.

Verified middleware execution on `/` through response headers: `X-Zimflix-Backend: setup-preview`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy`.

`lib/supabase/middleware.ts` remains unchanged for other consumers.

## Checks performed

### Passed

- `git diff --check`.
- Vercel remote `npm run build` with Next.js `15.5.29`.
- Vercel remote linting and type checking during `next build`.
- **47 generated routes** plus middleware.
- `vercel inspect`: deployment Ready.
- Runtime checks through the protection bypass for `/`, `/platform`, `/study`, `/creators`, `/about`, `/faq`, `/updates`, `/login`, `/admin`: HTTP 200, `Zimflix` present, no forbidden error strings.
- Production deployment `dpl_23fcvs7QAhJuTDcE9Z4B7KPALkYE` ready and aliased; plain public HTTPS checks on `zimflix-self.vercel.app`, `zimflix-zimflix.vercel.app`, and the deployment URL returned HTTP 200 with Zimflix output, no protection login and no forbidden errors. The same nine pages passed on `zimflix-self.vercel.app`.
- Middleware headers present on `/` (see above).
- Approved brand asset served unchanged (`/brand/brand-tokens.json`).
- Temporary diagnostic files, test middleware, and inspection scripts removed; no `.next`, `.vercel`, screenshots, scratch files, or secrets committed.

### Not completed

- **Local `npm run lint`, `npm run typecheck`, `npm run build`, and tests** could not run in this environment: `node_modules` is incomplete and repeated `npm ci` attempts (including offline/alternate cache modes) timed out. Vercel's remote checks passed, but they do not replace local verification. There is no test script in `package.json`.
- Full browser QA (console, horizontal overflow, light/dark, mobile, reduced motion, accessibility, keyboard/screen reader) was not re-run against this preview. Earlier local browser smoke checks were positive but predate the current changes.
- Connected Supabase auth, waitlist, RLS, admin/creator roles, duplicate handling, CSV export, and contact delivery are untested because the Supabase project is unreachable/inactive in this environment.
- Full browser QA against production (console, light/dark, mobile, reduced motion, accessibility, keyboard/screen reader) was not re-run.

## Remaining blockers

1. **Supabase:** restore/inspect the project, real schema/data/RLS/grants/triggers, auth settings, admin and creator roles; stage and verify the additive migration; keep `waitlist_signups` intact.
2. **Environment/secrets:** Supabase URL/key, service role, `ADMIN_EMAILS`, verified sender domain, Resend/webhook, contact inbox, `SITE_URL`.
3. **Content/rights:** licensed catalogue/media/CDN/captions, cleared creator/artist/educator/seller rights, Study syllabus versions and exam-board permissions, native-language review.
4. **Commerce/creator operations:** checkout, payouts, seller verification, uploads, moderation, analytics are not live and are out of this deployment's verified scope.
5. **Repository access:** `kayslameck5/zimflix` remains pull-only; work is pushed to the personal fork. No PR/merge to `origin/main`.
6. **Production follow-up:** production is live and verified for this commit, but requires Supabase/email/content readiness, legal/accessibility review, and monitoring before it can be called launch-ready.
7. **Follow-ups:** migrate middleware off the deprecated Edge runtime when the Node middleware packaging issue is resolved; restore local dependencies and run the full local/browser/accessibility suite; consider pinning the project Node.js version (currently `26.x`) if compatibility issues appear.

## Security notes

- Admin authorization remains server-side (`requireAdminViewer`), creator access server-side (`requireCreatorViewer`), and the app layout enforces a session when Supabase is configured.
- No service-role, Supabase secret, Resend, webhook, admin token, or bypass secret was printed or committed.
- Deployment Protection was left unchanged.
- No destructive database action, force-push, production promotion, or credential change was made.
