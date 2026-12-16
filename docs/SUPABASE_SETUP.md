# Supabase setup and current status

**Date:** 12 December 2026

**Project reference:** `vqsulwwcrirxbymdhdul`

**Project URL:** `https://vqsulwwcrirxbymdhdul.supabase.co`

**Region:** `eu-central-1` (as supplied; not independently re-checked)

## What was verified

- The project is reachable now. `GET /auth/v1/health` with the publishable key returns HTTP 200 (`GoTrue v2.199.0`).
- An anonymous `GET /rest/v1/waitlist_signups?select=id&limit=1` returns **HTTP 401 / PostgreSQL 42501 permission denied**. No waitlist rows were read. This is consistent with the preserved insert-only RLS and restricted grants.
- The publishable key is public and already in `.env.example`. No service-role key is present in this checkout.

## What was inspected and changed

Through the authenticated dashboard on 12 December 2026:

- Project health, region and compute were checked; status is Healthy.
- 25 pre-existing public tables had RLS enabled. They correspond to `202612100001_platform_core.sql`, which had been applied outside the tracked migration history.
- Security hardening was applied and verified: client role escalation on `profiles.role` is closed, `anon` profile access is removed, broad TRUNCATE/REFERENCES/TRIGGER grants and trigger/helper EXECUTE grants were revoked.
- The additive Phase 2 expansion was applied in a transaction: 29 new tables, bringing the public schema to **54 tables**, all with RLS enabled and policies.
- Storage buckets: none exist.
- Edge Functions: none are deployed.
- Auth: Email provider enabled, third-party providers disabled, 0 users/identities.
- Existing row counts were unchanged. No waitlist row was read or exposed.
- Migration history still records only `create_waitlist`, because changes were applied manually through the SQL Editor. The SQL is version-controlled in this repository.

Details are in `docs/PHASE2_COMPLETION_REPORT.md`.

## Vercel environment (14 December 2026)

- **Production:** `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (Config) and `SUPABASE_SERVICE_ROLE_KEY` (Secret).
- **Preview:** `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
- No secret values are recorded here. The service-role key was stored by the project owner and never printed.
- Auth routing was verified in production (`/home` and `/admin` redirect to `/login`); a successful credential exchange was not tested because no confirmed test user exists.

Do not paste service-role keys, database passwords or signing credentials into chat.

## Existing migrations

| File | Status |
|---|---|
| `supabase/migrations/202611190001_create_waitlist.sql` | Preserved original waitlist schema + insert-only RLS |
| `supabase/migrations/202612100001_platform_core.sql` | **Applied in the live project** (outside tracked migration history) |
| `supabase/migrations/202612120002_security_hardening.sql` | **Applied and verified live** |
| `supabase/migrations/202612120001_phase2_platform_expansion.sql` | **Applied and verified live** (29 additive tables) |

The tracked migration history still shows only `create_waitlist`. Any future `supabase db push` must be reconciled with the live schema before running; do not replay applied files blindly.

## Future migration policy

The Phase 2 changes were reviewed, applied in a transaction and verified directly against the production project because no staging project or dashboard backup was available. That is a documented risk: the project currently has **no backups**.

For future changes:

1. Inspect existing tables, columns, grants, policies, triggers and data in `public` and `auth`.
2. Compare them with the migration files and record drift.
3. Create a backup or verified export first.
4. Prefer a disposable staging project and run policy tests for `anon`, a normal user, another user, creator and admin.
5. Apply additively to production only with approval, inside a transaction.
6. Verify `waitlist_signups` inserts still succeed and anonymous reads/updates/deletes still fail.
7. Configure server-only secrets in Vercel/Supabase, never in the repository.

## Storage

SQL inspection shows **no storage buckets exist**. The planned buckets (`profile-avatars`, `content-posters`, `content-backdrops`, `creator-assets`, `content-media`, `music-artwork`, `course-assets`) are not implemented. Basic object storage is not a complete video-delivery system; playback still needs licensed, processed media and a delivery design.
