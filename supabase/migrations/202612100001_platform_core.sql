-- Zimflix additive platform core — PROPOSAL ONLY; not applied.
--
-- Preservation contract:
--   * No table is dropped, renamed, truncated or recreated with different columns.
--   * Existing public.waitlist_signups schema/data/RLS from
--     202611190001_create_waitlist.sql is untouched.
--   * No seed/demo content or accounts are inserted.
--   * Every table created here is a NEW table guarded by `if not exists`; RLS
--     policies target those tables only. Review actual production schema before
--     applying, because `if not exists` does not reconcile pre-existing drift.
--   * Requires an inspected backup, reviewed roles, authentication settings,
--     service-key boundary and a staged test project. Not applied to production.

create extension if not exists pgcrypto;
create extension if not exists pg_trgm;

-- --------------------------------------------------------------------------
-- Identity + preferences
-- --------------------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique
    check (username = lower(username) and username ~ '^[a-z0-9_]{3,24}$'),
  full_name text check (full_name is null or char_length(full_name) between 1 and 120),
  avatar_url text,
  bio text check (bio is null or char_length(bio) <= 280),
  role text not null default 'viewer'
    check (role in ('viewer', 'creator', 'moderator', 'admin')),
  preferred_language text not null default 'en' check (preferred_language in ('en', 'sn', 'nd')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.user_preferences (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  theme text not null default 'system' check (theme in ('system', 'light', 'dark')),
  language text not null default 'en' check (language in ('en', 'sn', 'nd')),
  autoplay boolean not null default true,
  autoplay_previews boolean not null default false,
  captions_default boolean not null default false,
  data_saver boolean not null default false,
  reduce_motion boolean not null default false,
  playback_rate numeric not null default 1 check (playback_rate in (0.75, 1, 1.25, 1.5, 2)),
  email_product_updates boolean not null default true,
  email_creator_activity boolean not null default true,
  email_security boolean not null default true,
  updated_at timestamptz not null default now()
);

-- --------------------------------------------------------------------------
-- Catalogue + media
-- --------------------------------------------------------------------------

create table if not exists public.content (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug = lower(slug) and slug ~ '^[a-z0-9-]+$'),
  title text not null check (char_length(title) between 1 and 180),
  synopsis text check (synopsis is null or char_length(synopsis) <= 3000),
  kind text not null
    check (kind in ('film', 'series', 'documentary', 'comedy', 'short', 'music_video', 'sports', 'other')),
  status text not null default 'draft' check (status in ('draft', 'processing', 'published', 'unpublished', 'archived')),
  creator_id uuid references public.profiles(id) on delete set null,
  poster_url text,
  backdrop_url text,
  trailer_url text,
  release_year integer check (release_year is null or release_year between 1850 and 2100),
  maturity_rating text,
  country text,
  primary_language text,
  duration_seconds integer check (duration_seconds is null or duration_seconds >= 0),
  genres text[] not null default '{}',
  is_featured boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists content_published_kind_idx on public.content (kind, published_at desc) where status = 'published';
create index if not exists content_creator_idx on public.content (creator_id, updated_at desc);
create index if not exists content_genres_idx on public.content using gin (genres);
create index if not exists content_title_search_idx on public.content using gin (title gin_trgm_ops);
create table if not exists public.content_assets (
  id uuid primary key default gen_random_uuid(),
  content_id uuid not null references public.content(id) on delete cascade,
  kind text not null check (kind in ('hls', 'video', 'audio', 'trailer', 'caption', 'poster', 'backdrop')),
  url text not null check (char_length(url) > 0),
  hls_url text,
  mime_type text,
  language text,
  label text,
  duration_seconds integer check (duration_seconds is null or duration_seconds >= 0),
  status text not null default 'processing' check (status in ('ready', 'processing', 'failed', 'unavailable')),
  created_at timestamptz not null default now()
);

create index if not exists content_assets_content_ready_idx on public.content_assets (content_id, kind, status);

create table if not exists public.content_episodes (
  id uuid primary key default gen_random_uuid(),
  content_id uuid not null references public.content(id) on delete cascade,
  season_number integer not null default 1 check (season_number >= 0),
  episode_number integer not null check (episode_number >= 0),
  title text not null check (char_length(title) between 1 and 180),
  synopsis text check (synopsis is null or char_length(synopsis) <= 3000),
  duration_seconds integer check (duration_seconds is null or duration_seconds >= 0),
  asset_url text,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  unique (content_id, season_number, episode_number)
);

-- --------------------------------------------------------------------------
-- Study
-- --------------------------------------------------------------------------

create table if not exists public.educational_lessons (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug = lower(slug) and slug ~ '^[a-z0-9-]+$'),
  curriculum text not null check (curriculum in ('zimsec', 'cambridge')),
  qualification text not null check (char_length(qualification) between 1 and 120),
  level text not null check (char_length(level) between 1 and 120),
  subject text not null check (char_length(subject) between 1 and 120),
  topic text not null check (char_length(topic) between 1 and 160),
  title text not null check (char_length(title) between 1 and 200),
  description text check (description is null or char_length(description) <= 3000),
  objectives text[] not null default '{}',
  video_url text,
  resources jsonb not null default '[]'::jsonb check (jsonb_typeof(resources) in ('array', 'object')),
  duration_seconds integer check (duration_seconds is null or duration_seconds >= 0),
  position integer not null default 0 check (position >= 0),
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  published_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists lessons_path_idx
  on public.educational_lessons (curriculum, qualification, subject, position) where status = 'published';
create index if not exists lessons_title_search_idx on public.educational_lessons using gin (title gin_trgm_ops);

-- --------------------------------------------------------------------------
-- Music + voices + sport + market
-- --------------------------------------------------------------------------

create table if not exists public.artists (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug = lower(slug) and slug ~ '^[a-z0-9-]+$'),
  name text not null check (char_length(name) between 1 and 120),
  bio text check (bio is null or char_length(bio) <= 3000),
  image_url text,
  genres text[] not null default '{}',
  is_verified boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.tracks (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug = lower(slug) and slug ~ '^[a-z0-9-]+$'),
  artist_id uuid not null references public.artists(id) on delete cascade,
  album_id uuid,
  title text not null check (char_length(title) between 1 and 180),
  cover_url text,
  audio_url text,
  duration_seconds integer check (duration_seconds is null or duration_seconds >= 0),
  genre text,
  rights_status text not null default 'pending' check (rights_status in ('cleared', 'pending', 'restricted')),
  published_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.albums (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug = lower(slug) and slug ~ '^[a-z0-9-]+$'),
  artist_id uuid not null references public.artists(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 180),
  cover_url text,
  release_year integer check (release_year is null or release_year between 1850 and 2100),
  track_count integer not null default 0 check (track_count >= 0),
  published_at timestamptz,
  created_at timestamptz not null default now()
);

-- `tracks.album_id` is intentionally left without a generated constraint name;
-- add a reviewed FK `album_id references public.albums(id)` in staging if
-- confirmed there is no existing conflicting constraint.
create table if not exists public.playlists (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug = lower(slug) and slug ~ '^[a-z0-9-]+$'),
  title text not null check (char_length(title) between 1 and 180),
  description text check (description is null or char_length(description) <= 3000),
  cover_url text,
  owner_id uuid references public.profiles(id) on delete set null,
  is_public boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.podcasts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug = lower(slug) and slug ~ '^[a-z0-9-]+$'),
  title text not null check (char_length(title) between 1 and 180),
  description text check (description is null or char_length(description) <= 3000),
  host_name text not null check (char_length(host_name) between 1 and 120),
  cover_url text,
  category text,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.podcast_episodes (
  id uuid primary key default gen_random_uuid(),
  podcast_id uuid not null references public.podcasts(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 180),
  description text check (description is null or char_length(description) <= 3000),
  audio_url text,
  duration_seconds integer check (duration_seconds is null or duration_seconds >= 0),
  episode_number integer not null check (episode_number >= 0),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  unique (podcast_id, episode_number)
);

create table if not exists public.sports_events (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug = lower(slug) and slug ~ '^[a-z0-9-]+$'),
  title text not null check (char_length(title) between 1 and 180),
  description text check (description is null or char_length(description) <= 3000),
  discipline text not null check (char_length(discipline) between 1 and 120),
  event_kind text not null check (event_kind in ('highlight', 'replay', 'interview', 'analysis', 'documentary')),
  home_team text,
  away_team text,
  event_date timestamptz,
  cover_url text,
  video_url text,
  rights_status text not null default 'pending' check (rights_status in ('cleared', 'pending', 'restricted')),
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  published_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists sports_published_idx
  on public.sports_events (event_date desc) where status = 'published' and rights_status = 'cleared';

create table if not exists public.marketplace_sellers (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug = lower(slug) and slug ~ '^[a-z0-9-]+$'),
  display_name text not null check (char_length(display_name) between 1 and 120),
  bio text check (bio is null or char_length(bio) <= 3000),
  logo_url text,
  city text,
  is_verified boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.marketplace_products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug = lower(slug) and slug ~ '^[a-z0-9-]+$'),
  seller_id uuid not null references public.marketplace_sellers(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 180),
  description text check (description is null or char_length(description) <= 3000),
  category text,
  price_cents integer not null check (price_cents >= 0),
  currency text not null default 'USD' check (currency ~ '^[A-Z]{3}$'),
  image_url text,
  stock_count integer not null default 0 check (stock_count >= 0),
  status text not null default 'draft' check (status in ('draft', 'active', 'out_of_stock', 'archived')),
  created_at timestamptz not null default now()
);

create index if not exists marketplace_active_idx on public.marketplace_products (created_at desc) where status = 'active';

-- `creator_profiles` mirrors the app's public creator interface; `profiles`
-- remains the account identity. No creator data is seeded.
create table if not exists public.creator_profiles (
  id uuid primary key references public.profiles(id) on delete cascade,
  handle text not null unique check (handle = lower(handle) and handle ~ '^[a-z0-9_-]{3,40}$'),
  display_name text not null check (char_length(display_name) between 1 and 120),
  bio text check (bio is null or char_length(bio) <= 3000),
  avatar_url text,
  banner_url text,
  is_verified boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- --------------------------------------------------------------------------
-- Personal library + community + notifications
-- --------------------------------------------------------------------------

create table if not exists public.watchlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  content_id uuid not null references public.content(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, content_id)
);

create table if not exists public.watch_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  content_id uuid not null references public.content(id) on delete cascade,
  episode_id uuid references public.content_episodes(id) on delete set null,
  progress_seconds integer not null default 0 check (progress_seconds >= 0),
  completed boolean not null default false,
  updated_at timestamptz not null default now(),
  unique (user_id, content_id)
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('system', 'content', 'creator', 'comment', 'market', 'security')),
  title text not null check (char_length(title) between 1 and 180),
  body text check (body is null or char_length(body) <= 3000),
  href text check (href is null or (href like '/%' and href not like '//%')),
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists notifications_user_unread_idx on public.notifications (user_id, created_at desc) where read_at is null;

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  content_id uuid not null references public.content(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(trim(body)) between 1 and 1200),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.likes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  target_type text not null check (target_type in ('content', 'comment', 'short')),
  target_id uuid not null,
  created_at timestamptz not null default now(),
  unique (user_id, target_type, target_id)
);

create table if not exists public.creator_follows (
  id uuid primary key default gen_random_uuid(),
  follower_id uuid not null references public.profiles(id) on delete cascade,
  creator_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  check (follower_id <> creator_id),
  unique (follower_id, creator_id)
);

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  email text not null check (email = lower(trim(email)) and char_length(email) <= 320),
  topic text not null check (topic in ('general', 'rights', 'creator', 'market', 'press', 'privacy')),
  message text not null check (char_length(message) between 1 and 4000),
  status text not null default 'new' check (status in ('new', 'reviewing', 'resolved', 'spam')),
  created_at timestamptz not null default now()
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid references public.profiles(id) on delete set null,
  target_type text not null check (target_type in ('content', 'comment', 'short', 'profile', 'product')),
  target_id uuid not null,
  reason text not null check (char_length(reason) between 1 and 120),
  details text check (details is null or char_length(details) <= 3000),
  status text not null default 'open' check (status in ('open', 'reviewing', 'resolved', 'dismissed')),
  created_at timestamptz not null default now()
);

-- --------------------------------------------------------------------------
-- Helpers + triggers
-- --------------------------------------------------------------------------

create schema if not exists private;

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'admin'
    )
    or coalesce(((select auth.jwt()) -> 'app_metadata' ->> 'role'), '') = 'admin';
$$;

create or replace function private.is_creator()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role in ('creator', 'admin')
    )
    or coalesce(((select auth.jwt()) -> 'app_metadata' ->> 'role'), '') = 'admin';
$$;

revoke all on function private.is_admin() from public;
revoke all on function private.is_creator() from public;
grant execute on function private.is_admin() to anon, authenticated;
grant execute on function private.is_creator() to anon, authenticated;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create trigger user_preferences_set_updated_at
  before update on public.user_preferences
  for each row execute function public.set_updated_at();

create trigger content_set_updated_at
  before update on public.content
  for each row execute function public.set_updated_at();

create trigger comments_set_updated_at
  before update on public.comments
  for each row execute function public.set_updated_at();

create trigger creator_profiles_set_updated_at
  before update on public.creator_profiles
  for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  requested_language text;
  safe_username text;
begin
  requested_language := coalesce(new.raw_user_meta_data ->> 'language', 'en');
  if requested_language not in ('en', 'sn', 'nd') then requested_language := 'en'; end if;
  safe_username := 'user_' || substr(replace(new.id::text, '-', ''), 1, 18);

  insert into public.profiles (id, username, full_name, preferred_language)
  values (
    new.id,
    safe_username,
    nullif(trim(coalesce(new.raw_user_meta_data ->> 'full_name', '')), ''),
    requested_language
  )
  on conflict (id) do nothing;

  insert into public.user_preferences (user_id, language)
  values (new.id, requested_language)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- --------------------------------------------------------------------------
-- Row-level security
-- --------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.user_preferences enable row level security;
alter table public.content enable row level security;
alter table public.content_assets enable row level security;
alter table public.content_episodes enable row level security;
alter table public.educational_lessons enable row level security;
alter table public.artists enable row level security;
alter table public.tracks enable row level security;
alter table public.albums enable row level security;
alter table public.playlists enable row level security;
alter table public.podcasts enable row level security;
alter table public.podcast_episodes enable row level security;
alter table public.sports_events enable row level security;
alter table public.marketplace_sellers enable row level security;
alter table public.marketplace_products enable row level security;
alter table public.creator_profiles enable row level security;
alter table public.watchlists enable row level security;
alter table public.watch_history enable row level security;
alter table public.notifications enable row level security;
alter table public.comments enable row level security;
alter table public.likes enable row level security;
alter table public.creator_follows enable row level security;
alter table public.contact_messages enable row level security;
alter table public.reports enable row level security;

-- Identity: public reads expose only the application profile fields listed in
-- the grants below; passwords/auth identities remain in Supabase Auth. Users can
-- create/update their own non-privileged fields. `role` is column-restricted and
-- can only be changed by an administrator/service process.
create policy profiles_select on public.profiles for select to anon, authenticated using (true);
create policy profiles_insert_own on public.profiles
  for insert to authenticated with check ((select auth.uid()) = id and coalesce(role, 'viewer') = 'viewer');
create policy profiles_update_own on public.profiles
  for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
create policy profiles_admin on public.profiles for all to authenticated
  using (private.is_admin()) with check (private.is_admin());

revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to anon, authenticated;
grant insert (id, username, full_name, avatar_url, bio, preferred_language) on public.profiles to authenticated;
grant update (username, full_name, avatar_url, bio, preferred_language, updated_at) on public.profiles to authenticated;

create policy preferences_select_own on public.user_preferences
  for select to authenticated using ((select auth.uid()) = user_id);
create policy preferences_insert_own on public.user_preferences
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy preferences_update_own on public.user_preferences
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy preferences_admin on public.user_preferences for all to authenticated
  using (private.is_admin()) with check (private.is_admin());

revoke all on public.user_preferences from anon, authenticated;
grant select, insert, update on public.user_preferences to authenticated;

-- Catalogue reads.
create policy content_public_read on public.content
  for select to anon, authenticated using (status = 'published');
create policy content_owner_read on public.content
  for select to authenticated using ((select auth.uid()) = creator_id);
create policy content_admin on public.content for all to authenticated
  using (private.is_admin()) with check (private.is_admin());

create policy content_assets_public_read on public.content_assets
  for select to anon, authenticated using (
    status = 'ready'
    and exists (select 1 from public.content c where c.id = content_id and c.status = 'published')
  );
create policy content_assets_admin on public.content_assets for all to authenticated
  using (private.is_admin()) with check (private.is_admin());

create policy episodes_public_read on public.content_episodes
  for select to anon, authenticated using (
    (published_at is null or published_at <= now())
    and exists (select 1 from public.content c where c.id = content_id and c.status = 'published')
  );
create policy episodes_admin on public.content_episodes for all to authenticated
  using (private.is_admin()) with check (private.is_admin());

create policy lessons_public_read on public.educational_lessons
  for select to anon, authenticated using (status = 'published' and (published_at is null or published_at <= now()));
create policy lessons_admin on public.educational_lessons for all to authenticated
  using (private.is_admin()) with check (private.is_admin());

create policy artists_public_read on public.artists for select to anon, authenticated using (true);
create policy artists_admin on public.artists for all to authenticated using (private.is_admin()) with check (private.is_admin());
create policy tracks_public_read on public.tracks for select to anon, authenticated using (
  rights_status = 'cleared'
  and (published_at is null or published_at <= now())
);
create policy tracks_admin on public.tracks for all to authenticated using (private.is_admin()) with check (private.is_admin());

create policy albums_public_read on public.albums for select to anon, authenticated using (true);
create policy albums_admin on public.albums for all to authenticated using (private.is_admin()) with check (private.is_admin());
create policy playlists_public_read on public.playlists
  for select to anon, authenticated using (is_public or (select auth.uid()) = owner_id);
create policy playlists_own on public.playlists
  for all to authenticated using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy playlists_admin on public.playlists for all to authenticated using (private.is_admin()) with check (private.is_admin());

create policy podcasts_public_read on public.podcasts for select to anon, authenticated using (is_published);
create policy podcasts_admin on public.podcasts for all to authenticated using (private.is_admin()) with check (private.is_admin());
create policy podcast_episodes_public_read on public.podcast_episodes
  for select to anon, authenticated using (
    (published_at is null or published_at <= now())
    and exists (select 1 from public.podcasts p where p.id = podcast_id and p.is_published)
  );
create policy podcast_episodes_admin on public.podcast_episodes for all to authenticated
  using (private.is_admin()) with check (private.is_admin());

create policy sports_public_read on public.sports_events
  for select to anon, authenticated using (status = 'published' and rights_status = 'cleared');
create policy sports_admin on public.sports_events for all to authenticated
  using (private.is_admin()) with check (private.is_admin());

create policy sellers_public_read on public.marketplace_sellers for select to anon, authenticated using (true);
create policy sellers_admin on public.marketplace_sellers for all to authenticated
  using (private.is_admin()) with check (private.is_admin());
create policy products_public_read on public.marketplace_products
  for select to anon, authenticated using (status in ('active', 'out_of_stock'));
create policy products_admin on public.marketplace_products for all to authenticated
  using (private.is_admin()) with check (private.is_admin());

create policy creator_profiles_public_read on public.creator_profiles for select to anon, authenticated using (true);
create policy creator_profiles_own on public.creator_profiles
  for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
create policy creator_profiles_admin on public.creator_profiles for all to authenticated
  using (private.is_admin()) with check (private.is_admin());
-- `is_verified`, `handle`, `id`, timestamps are not granted for owner update in
-- a reviewed production migration; keep verification server-controlled.

-- Private per-user data.
create policy watchlists_own on public.watchlists
  for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy watch_history_own on public.watch_history
  for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy notifications_own_read on public.notifications
  for select to authenticated using ((select auth.uid()) = user_id);
create policy notifications_own_update on public.notifications
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy notifications_admin on public.notifications for all to authenticated
  using (private.is_admin()) with check (private.is_admin());

-- Community — schema/RLS proposal only; the current web app does not expose
-- publishing or moderation. Public reads still exclude unpublished content.
create policy comments_public_read on public.comments
  for select to anon, authenticated using (
    exists (select 1 from public.content c where c.id = content_id and c.status = 'published')
  );
create policy comments_insert_own on public.comments
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy comments_update_own on public.comments
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy comments_delete_own on public.comments
  for delete to authenticated using ((select auth.uid()) = user_id);
create policy comments_admin on public.comments for all to authenticated
  using (private.is_admin()) with check (private.is_admin());

create policy likes_read_own on public.likes for select to authenticated using ((select auth.uid()) = user_id);
create policy likes_insert_own on public.likes
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy likes_delete_own on public.likes for delete to authenticated using ((select auth.uid()) = user_id);
create policy likes_admin on public.likes for all to authenticated using (private.is_admin()) with check (private.is_admin());
create policy follows_read_own on public.creator_follows for select to authenticated using ((select auth.uid()) = follower_id);
create policy follows_insert_own on public.creator_follows
  for insert to authenticated with check ((select auth.uid()) = follower_id and creator_id <> (select auth.uid()));
create policy follows_delete_own on public.creator_follows for delete to authenticated using ((select auth.uid()) = follower_id);
create policy follows_admin on public.creator_follows for all to authenticated
  using (private.is_admin()) with check (private.is_admin());

-- Contact + reporting.
create policy contact_insert_public on public.contact_messages
  for insert to anon, authenticated with check (
    char_length(trim(name)) between 2 and 120
    and email = lower(trim(email))
    and char_length(email) <= 320
    and topic in ('general', 'rights', 'creator', 'market', 'press', 'privacy')
    and char_length(message) between 1 and 4000
  );
create policy contact_admin on public.contact_messages for all to authenticated
  using (private.is_admin()) with check (private.is_admin());

create policy reports_insert_public on public.reports
  for insert to anon, authenticated with check (
    (reporter_id is null or (select auth.uid()) = reporter_id)
    and char_length(reason) between 1 and 120
  );
create policy reports_read_own on public.reports
  for select to authenticated using ((select auth.uid()) = reporter_id);
create policy reports_admin on public.reports for all to authenticated
  using (private.is_admin()) with check (private.is_admin());

-- Column-level protection for notification updates: users can mark read but not
-- rewrite content or transfer ownership. Apply matching restrictions in staging.
revoke all on public.notifications from anon, authenticated;
grant select on public.notifications to authenticated;
grant update (read_at) on public.notifications to authenticated;

revoke all on public.comments from anon, authenticated;
grant select on public.comments to anon, authenticated;
grant insert (content_id, user_id, body) on public.comments to authenticated;
grant update (body) on public.comments to authenticated;
grant delete on public.comments to authenticated;

revoke all on public.likes from anon, authenticated;
grant select, insert, delete on public.likes to authenticated;
revoke all on public.creator_follows from anon, authenticated;
grant select, insert, delete on public.creator_follows to authenticated;
revoke all on public.contact_messages from anon, authenticated;
grant insert (name, email, topic, message) on public.contact_messages to anon, authenticated;
grant select, update, delete on public.contact_messages to authenticated;
revoke all on public.reports from anon, authenticated;
grant insert (reporter_id, target_type, target_id, reason, details) on public.reports to anon, authenticated;
grant select, update, delete on public.reports to authenticated;

-- `pg_trgm` extension placement may need `create extension pg_trgm` in the
-- `extensions` schema in Supabase. Review extension schema and permissions.
comment on table public.content is 'Zimflix published and draft catalogue. No content seeded.';
comment on table public.content_assets is 'Only assets explicitly marked ready may be rendered. Rights verification remains external.';
comment on table public.profiles is 'Application profile. Role changes require administrator/service process.';
comment on column public.profiles.role is 'Privileged column; never allow self-service elevation.';
