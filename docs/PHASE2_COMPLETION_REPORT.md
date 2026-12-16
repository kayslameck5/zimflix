# Phase 2 completion report

**Date:** 12 December 2026

**Website commit:** `76e8422`

**Production deployment:** `dpl_5Wfnqmty75Q8MyYhSCxakiTmxbaT`

**Production URLs:** https://zimflix-self.vercel.app · https://zimflix-zimflix.vercel.app

## 1. Supabase dashboard access and project health

Accessed through the authenticated in-app browser.

- Project: **Zimflix**, organisation Whatsblade LLC, reference `vqsulwwcrirxbymdhdul`
- URL: `https://vqsulwwcrirxbymdhdul.supabase.co`
- Region: `eu-central-1` (Frankfurt), compute NANO
- Status: **Healthy**; Postgres, Auth, Storage, Edge Functions, Realtime and API Gateway all reporting
- Auth health endpoint returns HTTP 200 (`GoTrue v2.199.0`)
- **Backups: none** (`LAST BACKUP: No backups`)
- Migration history: only `20261119145654 create_waitlist` is tracked, even though the core platform tables were applied outside the tracked migration history

## 2. Existing database objects and RLS inspection

Before this work the public schema contained **25 tables**, all with RLS enabled: albums, artists, comments, contact_messages, content, content_assets, content_episodes, creator_follows, creator_profiles, educational_lessons, likes, marketplace_products, marketplace_sellers, notifications, playlists, podcast_episodes, podcasts, profiles, reports, sports_events, tracks, user_preferences, waitlist_signups, watch_history, watchlists.

This corresponds to `202612100001_platform_core.sql`, which had already been applied outside migration tracking. It was **not re-applied**.

Existing data counts during inspection: `auth.users=0`, `auth.identities=0`, `profiles=0`, `waitlist_signups=0`, `content=0`, `creator_profiles=0`, `user_preferences=0`. No user data was exposed.

### Security findings (fixed)

- `profiles.role` was client-updatable, and `private.is_admin()` trusts that column: a privilege-escalation path.
- `profiles` was readable by `anon`.
- `anon`/`authenticated` held broad grants including TRUNCATE/REFERENCES/TRIGGER on public tables.
- Trigger/helper functions were executable by client roles.
- `handle_new_user` and `set_updated_at` are SECURITY DEFINER/trigger functions and should not be client APIs.

Applied in `supabase/migrations/202612120002_security_hardening.sql` and verified live:

- Profile reads restricted to `authenticated`.
- Client INSERT/UPDATE of `profiles.role` removed; safe columns (`username`, `full_name`, `avatar_url`, `bio`, `preferred_language`, `updated_at`) remain editable.
- `anon` profile access removed.
- TRUNCATE/REFERENCES/TRIGGER revoked from client roles; UPDATE/DELETE revoked from `anon`.
- EXECUTE on `handle_new_user`, `set_updated_at` revoked from clients; `is_admin`/`is_creator` revoked from `anon`.
- A `protect_profile_role` trigger rejects role changes outside service-role/trusted server operations.
- Verified: `role_update_auth=false`, `role_insert_auth=false`, `bio_update_auth=true`, `profiles_select_anon=false`, `profiles_select_auth=true`, `protect_role_trigger=1`.
- Verified `anon` still has the intended waitlist/contact column insert privileges.

## 3. Schema review and migration application

Reviewed and applied `supabase/migrations/202612120001_phase2_platform_expansion.sql` in a transaction through the SQL Editor. It is additive only: no drops, deletes, truncates or rewrites of existing data.

**29 new tables** were added (54 public tables total):

- Identity/onboarding: `user_interests`, `user_onboarding`, `user_roles`
- Catalogue: `content_categories`, `genres`, `content_genres`, `seasons`, `people`, `content_people`, `content_availability`
- Music: `playlist_tracks`
- Creators: `creator_applications`, `creator_verifications`, `creator_content`, `creator_statistics`
- Engagement: `content_ratings`, `user_follows`
- Marketplace: `marketplace_categories`, `marketplace_orders`, `marketplace_order_items`
- Education: `course_categories`, `courses`, `course_modules`, `course_enrollments`, `lesson_progress`
- Notifications/admin: `notification_preferences`, `platform_settings`, `moderation_actions`, `audit_logs`

Also added: `content.category_id`, `content_episodes.season_id`, indexes, timestamp triggers, and a `viewing_progress` compatibility view over `watch_history` (single source of truth).

Verified after application:

- **54 tables, all with RLS enabled**, every one with at least one policy.
- Row counts unchanged after the migration (`waitlist_signups=0`, `profiles=0`, `content=0`).
- Migration history unchanged (`create_waitlist` only) because changes were applied manually. The SQL files are now version-controlled for review.

Storage buckets: **none** exist. Edge Functions: **none** are deployed (the handoff's `waitlist-confirmation` is not present). Auth: Email provider enabled, all third-party providers disabled, 0 users. No bucket, function or auth provider was changed.

## 4. Website production deployment and verification

- Preview verified first: `dpl_74MGxWY9bfdNDis5r7TuZikCb6zb`, https://zimflix-fkaiqh48g-zimflix.vercel.app
- Production deployed after explicit approval: `dpl_5Wfnqmty75Q8MyYhSCxakiTmxbaT`, https://zimflix-18mj3lcfj-zimflix.vercel.app, aliased to `zimflix-self.vercel.app`
- Vercel remote lint, TypeScript check and production build passed: **48 routes**.
- Both production aliases verified: `/` 200 with Zimflix and both carousels; `/download` 200; `/download/android` 503 (no release exists); `/api/app-version` 200 `available:false, status:not-published`.
- No version or APK was fabricated.
- Existing visual assets remain marked `pending-clearance`; the rollout does not present them as commercially cleared.
- Vercel has **no environment variables** configured, so the website still runs in setup-preview mode and is not yet connected to Supabase. Connecting it would change app-route/auth behaviour and needs a tested email/auth flow plus the server-only service-role key for admin features.

## 5. Mobile repository connection and release integration

`drizzlysean/zimflix-mobile` was confirmed as the mobile repository. It is public but **empty**: no branches, commits, files, Expo configuration or EAS project. The release resolver now targets it by default (`GITHUB_RELEASES_REPO` can override), and the website correctly reports no Android release.

## 6. EAS signing identity status

**Blocked.** No EAS project exists because the mobile repository is empty, and no Expo credentials are available in this environment. Signing creation is approved, but nothing was created: no keystore, password or certificate was generated or stored. Existing credentials could not be inspected. No signing material was committed.

## 7. APK workflow status

**Not implemented.** There is no mobile application to build. No `.github/workflows/android-release.yml`, versionCode increment, APK verification, GitHub Release or `zimflix-android.apk` asset exists. No successful APK is claimed.

## 8. Remaining blockers

1. Push the Expo/React Native source into `drizzlysean/zimflix-mobile`.
2. Provide secure EAS/Expo access (for example `EXPO_TOKEN` in GitHub Actions) or confirm existing credentials.
3. Configure Supabase public URL/key (and server-only service role for admin) in Vercel only after auth/email is tested.
4. A verified email sender/domain is still required for production authentication.
5. Local npm checks remain unavailable in this environment; Vercel remote checks pass.
6. Waitlist/contact/RLS behaviour should be tested with real users once auth is connected.

## Update — 14 December 2026

- **Website production deployment:** `dpl_DuXWDQyipk15M1Ad31T8TtBuBbSm`, https://zimflix-self.vercel.app (target production, Ready). Branch HEAD at deploy time `ab66e52`; application source `76e8422`. The existing alias https://zimflix-zimflix.vercel.app resolves to the same project.
- **Supabase environment configured:** `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` now exist in Vercel Production and Preview; `SUPABASE_SERVICE_ROLE_KEY` exists in Production only (stored as a Vercel Secret, never printed).
- **Production routing verified with the backend configured:** `/` HTTP 200 with Zimflix; `/login` HTTP 200; `/home` and `/admin` return 307 to `/login?next=...`; `/download` HTTP 200. After the Android releases were published, `/download/android` returns 302 to the latest APK and `/api/app-version` reports the latest release.
- **Mobile repository:** `drizzlysean/zimflix-mobile` is populated (Expo SDK 58 / React Native 0.88, EAS project `224dda87-a144-4c12-9060-daaa7f722cff`). `EXPO_TOKEN` is configured and `ANDROID_RELEASE_ENABLED=true`.
- **Android releases published:** `android-v0.1.0-1`, `android-v0.1.0-2` and `android-v0.1.0-3` each contain `zimflix-android.apk` plus `zimflix-android-release.json`. Run `49623174811` completed successfully in 26m25s, including APK package/version/signature verification and GitHub Release publication. Release 3 is versionCode 3 and uses the same signer certificate as release 2.
- **Website distribution verified:** `/download/android` returns 302 to the latest GitHub APK asset (`application/vnd.android.package-archive`, 107,696,692 bytes); device detection was tested in Edge for Android, iPhone and desktop; the iPhone view shows the iOS coming-soon message and no APK link.
- **QA data cleanup:** the temporary waitlist row and the temporary Supabase QA user `qa+zimflix@example.com` were deleted; verified `auth=0` and `profiles=0`.
- **Sign-in end-to-end verified:** the QA user signed in successfully on production and reached `/home`; `/admin` correctly denied the viewer. The user and session data were then removed.

### Still needed

1. Install the release APK over the previous signed build on a real Android device and confirm the OS accepts the update.
2. Optionally add a QR code for desktop downloads (no QR dependency is installed).
3. iOS distribution remains unavailable; the website shows the iOS coming-soon experience.
