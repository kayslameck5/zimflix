-- Zimflix Phase 2 platform expansion.
-- Additive only: no drops, truncates, deletes or rewrites of existing data.
-- Applied manually through the Supabase SQL Editor inside a transaction on
-- 2026-12-12; the live migration history is maintained separately.

-- --------------------------------------------------------------------------
-- Identity, roles and onboarding
-- --------------------------------------------------------------------------

create table if not exists public.user_interests (
  user_id uuid not null references public.profiles(id) on delete cascade,
  interest text not null check (char_length(interest) between 1 and 60),
  created_at timestamptz not null default now(),
  primary key (user_id, interest)
);

create table if not exists public.user_onboarding (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  current_step smallint not null default 1 check (current_step between 1 and 5),
  language text check (language in ('en', 'sn', 'nd')),
  region text,
  preferences jsonb not null default '{}'::jsonb check (jsonb_typeof(preferences) = 'object'),
  account_type text check (account_type in ('viewer', 'creator')),
  intended_usage text[] not null default '{}',
  completed_at timestamptz,
  updated_at timestamptz not null default now()
);

create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null check (role in ('viewer', 'creator', 'admin')),
  granted_by uuid references public.profiles(id) on delete set null,
  reason text,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);

create index if not exists user_roles_user_idx on public.user_roles (user_id);

alter table public.user_interests enable row level security;
alter table public.user_onboarding enable row level security;
alter table public.user_roles enable row level security;

create policy user_interests_select_own on public.user_interests
  for select to authenticated using ((select auth.uid()) = user_id);
create policy user_interests_insert_own on public.user_interests
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy user_interests_delete_own on public.user_interests
  for delete to authenticated using ((select auth.uid()) = user_id);
create policy user_interests_admin on public.user_interests
  for all to authenticated using (private.is_admin()) with check (private.is_admin());

create policy user_onboarding_select_own on public.user_onboarding
  for select to authenticated using ((select auth.uid()) = user_id);
create policy user_onboarding_insert_own on public.user_onboarding
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy user_onboarding_update_own on public.user_onboarding
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy user_onboarding_admin on public.user_onboarding
  for all to authenticated using (private.is_admin()) with check (private.is_admin());

create policy user_roles_select on public.user_roles
  for select to authenticated using ((select auth.uid()) = user_id or private.is_admin());

-- Role writes intentionally have no client policy: only service-role/server
-- operations may grant roles.
revoke insert, update, delete on public.user_roles from anon, authenticated;

-- --------------------------------------------------------------------------
-- Catalogue structure
-- --------------------------------------------------------------------------

create table if not exists public.content_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug = lower(slug) and slug ~ '^[a-z0-9-]+$'),
  name text not null check (char_length(name) between 1 and 120),
  description text,
  created_at timestamptz not null default now()
);

create table if not exists public.genres (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug = lower(slug) and slug ~ '^[a-z0-9-]+$'),
  name text not null check (char_length(name) between 1 and 80),
  description text,
  created_at timestamptz not null default now()
);

alter table public.content
  add column if not exists category_id uuid references public.content_categories(id) on delete set null;

create table if not exists public.content_genres (
  content_id uuid not null references public.content(id) on delete cascade,
  genre_id uuid not null references public.genres(id) on delete cascade,
  primary key (content_id, genre_id)
);

create table if not exists public.seasons (
  id uuid primary key default gen_random_uuid(),
  content_id uuid not null references public.content(id) on delete cascade,
  season_number integer not null check (season_number >= 0),
  title text,
  synopsis text,
  poster_url text,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  unique (content_id, season_number)
);

alter table public.content_episodes
  add column if not exists season_id uuid references public.seasons(id) on delete set null;

create table if not exists public.people (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug = lower(slug) and slug ~ '^[a-z0-9-]+$'),
  name text not null check (char_length(name) between 1 and 160),
  bio text,
  image_url text,
  country text,
  created_at timestamptz not null default now()
);

create table if not exists public.content_people (
  content_id uuid not null references public.content(id) on delete cascade,
  person_id uuid not null references public.people(id) on delete cascade,
  role text not null check (role in ('cast', 'director', 'writer', 'producer', 'composer', 'cinematographer', 'editor', 'other')),
  character_name text,
  credit_order integer not null default 0 check (credit_order >= 0),
  primary key (content_id, person_id, role)
);

create table if not exists public.content_availability (
  id uuid primary key default gen_random_uuid(),
  content_id uuid not null references public.content(id) on delete cascade,
  region text not null check (char_length(region) between 2 and 8),
  availability_type text not null check (availability_type in ('stream', 'rent', 'buy', 'download', 'free')),
  starts_at timestamptz,
  ends_at timestamptz,
  is_active boolean not null default true,
  price_cents integer check (price_cents is null or price_cents >= 0),
  currency text check (currency is null or char_length(currency) = 3),
  created_at timestamptz not null default now(),
  check (ends_at is null or starts_at is null or ends_at > starts_at)
);

create index if not exists seasons_content_idx on public.seasons (content_id, season_number);
create index if not exists content_genres_genre_idx on public.content_genres (genre_id);
create index if not exists content_people_person_idx on public.content_people (person_id);
create index if not exists content_availability_content_idx on public.content_availability (content_id, region, availability_type);

alter table public.content_categories enable row level security;
alter table public.genres enable row level security;
alter table public.content_genres enable row level security;
alter table public.seasons enable row level security;
alter table public.people enable row level security;
alter table public.content_people enable row level security;
alter table public.content_availability enable row level security;

create policy content_categories_public_read on public.content_categories
  for select to anon, authenticated using (true);
create policy content_categories_admin on public.content_categories
  for all to authenticated using (private.is_admin()) with check (private.is_admin());
create policy genres_public_read on public.genres
  for select to anon, authenticated using (true);
create policy genres_admin on public.genres
  for all to authenticated using (private.is_admin()) with check (private.is_admin());
create policy content_genres_public_read on public.content_genres
  for select to anon, authenticated using (
    exists (select 1 from public.content c where c.id = content_id and c.status = 'published')
  );
create policy content_genres_admin on public.content_genres
  for all to authenticated using (private.is_admin()) with check (private.is_admin());
create policy seasons_public_read on public.seasons
  for select to anon, authenticated using (
    exists (select 1 from public.content c where c.id = content_id and c.status = 'published')
  );
create policy seasons_admin on public.seasons
  for all to authenticated using (private.is_admin()) with check (private.is_admin());
create policy people_public_read on public.people
  for select to anon, authenticated using (true);
create policy people_admin on public.people
  for all to authenticated using (private.is_admin()) with check (private.is_admin());
create policy content_people_public_read on public.content_people
  for select to anon, authenticated using (
    exists (select 1 from public.content c where c.id = content_id and c.status = 'published')
  );
create policy content_people_admin on public.content_people
  for all to authenticated using (private.is_admin()) with check (private.is_admin());
create policy content_availability_public_read on public.content_availability
  for select to anon, authenticated using (
    is_active
    and (starts_at is null or starts_at <= now())
    and (ends_at is null or ends_at > now())
    and exists (select 1 from public.content c where c.id = content_id and c.status = 'published')
  );
create policy content_availability_admin on public.content_availability
  for all to authenticated using (private.is_admin()) with check (private.is_admin());

-- --------------------------------------------------------------------------
-- Music playlists
-- --------------------------------------------------------------------------

create table if not exists public.playlist_tracks (
  playlist_id uuid not null references public.playlists(id) on delete cascade,
  track_id uuid not null references public.tracks(id) on delete cascade,
  position integer not null default 0 check (position >= 0),
  added_at timestamptz not null default now(),
  primary key (playlist_id, track_id)
);

create index if not exists playlist_tracks_track_idx on public.playlist_tracks (track_id);

alter table public.playlist_tracks enable row level security;

create policy playlist_tracks_read on public.playlist_tracks
  for select to anon, authenticated using (
    exists (
      select 1 from public.playlists p
      where p.id = playlist_id and (p.is_public or p.owner_id = (select auth.uid()))
    )
  );
create policy playlist_tracks_owner_write on public.playlist_tracks
  for all to authenticated using (
    exists (select 1 from public.playlists p where p.id = playlist_id and p.owner_id = (select auth.uid()))
  ) with check (
    exists (select 1 from public.playlists p where p.id = playlist_id and p.owner_id = (select auth.uid()))
  );
create policy playlist_tracks_admin on public.playlist_tracks
  for all to authenticated using (private.is_admin()) with check (private.is_admin());

-- --------------------------------------------------------------------------
-- Creators
-- --------------------------------------------------------------------------

create table if not exists public.creator_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  stage_name text,
  portfolio_url text,
  motivation text,
  status text not null default 'pending' check (status in ('pending', 'in_review', 'approved', 'rejected', 'withdrawn')),
  reviewer_id uuid references public.profiles(id) on delete set null,
  review_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.creator_verifications (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references public.creator_profiles(id) on delete cascade,
  verification_type text not null check (char_length(verification_type) between 1 and 80),
  status text not null default 'pending' check (status in ('pending', 'verified', 'rejected')),
  evidence_url text,
  verified_by uuid references public.profiles(id) on delete set null,
  verified_at timestamptz,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.creator_content (
  creator_id uuid not null references public.creator_profiles(id) on delete cascade,
  content_id uuid not null references public.content(id) on delete cascade,
  relationship text not null default 'owner' check (relationship in ('owner', 'contributor')),
  created_at timestamptz not null default now(),
  primary key (creator_id, content_id)
);

create table if not exists public.creator_statistics (
  creator_id uuid primary key references public.creator_profiles(id) on delete cascade,
  content_count integer not null default 0 check (content_count >= 0),
  follower_count integer not null default 0 check (follower_count >= 0),
  total_watch_seconds bigint not null default 0 check (total_watch_seconds >= 0),
  updated_at timestamptz not null default now()
);

create index if not exists creator_applications_user_idx on public.creator_applications (user_id, created_at desc);
create index if not exists creator_applications_status_idx on public.creator_applications (status, created_at desc);
create index if not exists creator_verifications_creator_idx on public.creator_verifications (creator_id, status);
create index if not exists creator_content_content_idx on public.creator_content (content_id);

alter table public.creator_applications enable row level security;
alter table public.creator_verifications enable row level security;
alter table public.creator_content enable row level security;
alter table public.creator_statistics enable row level security;

create policy creator_applications_select_own on public.creator_applications
  for select to authenticated using ((select auth.uid()) = user_id or private.is_admin());
create policy creator_applications_insert_own on public.creator_applications
  for insert to authenticated with check ((select auth.uid()) = user_id and status = 'pending');
create policy creator_applications_admin on public.creator_applications
  for all to authenticated using (private.is_admin()) with check (private.is_admin());
create policy creator_verifications_select on public.creator_verifications
  for select to authenticated using (
    private.is_admin()
    or exists (select 1 from public.creator_profiles cp where cp.id = creator_id and cp.id = (select auth.uid()))
  );
create policy creator_verifications_admin on public.creator_verifications
  for all to authenticated using (private.is_admin()) with check (private.is_admin());
create policy creator_content_public_read on public.creator_content
  for select to anon using (
    exists (select 1 from public.content c where c.id = content_id and c.status = 'published')
  );
create policy creator_content_authenticated_read on public.creator_content
  for select to authenticated using (
    exists (select 1 from public.content c where c.id = content_id and c.status = 'published')
    or private.is_admin()
  );
create policy creator_content_admin on public.creator_content
  for all to authenticated using (private.is_admin()) with check (private.is_admin());
create policy creator_statistics_select on public.creator_statistics
  for select to authenticated using (
    private.is_admin()
    or exists (select 1 from public.creator_profiles cp where cp.id = creator_id and cp.id = (select auth.uid()))
  );
create policy creator_statistics_admin on public.creator_statistics
  for all to authenticated using (private.is_admin()) with check (private.is_admin());

-- Verification, statistics and reviewed application writes are server-side.
revoke insert, update, delete on public.creator_verifications from anon, authenticated;
revoke insert, update, delete on public.creator_content from anon, authenticated;
revoke insert, update, delete on public.creator_statistics from anon, authenticated;
revoke update, delete on public.creator_applications from authenticated;

-- --------------------------------------------------------------------------
-- Engagement
-- --------------------------------------------------------------------------

create table if not exists public.content_ratings (
  id uuid primary key default gen_random_uuid(),
  content_id uuid not null references public.content(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (content_id, user_id)
);

create table if not exists public.user_follows (
  follower_id uuid not null references public.profiles(id) on delete cascade,
  followed_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, followed_id),
  check (follower_id <> followed_id)
);

create index if not exists content_ratings_content_idx on public.content_ratings (content_id);
create index if not exists user_follows_followed_idx on public.user_follows (followed_id);

alter table public.content_ratings enable row level security;
alter table public.user_follows enable row level security;

create policy content_ratings_select_own on public.content_ratings
  for select to authenticated using ((select auth.uid()) = user_id or private.is_admin());
create policy content_ratings_insert_own on public.content_ratings
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy content_ratings_update_own on public.content_ratings
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy content_ratings_delete_own on public.content_ratings
  for delete to authenticated using ((select auth.uid()) = user_id);
create policy user_follows_select on public.user_follows
  for select to authenticated using ((select auth.uid()) in (follower_id, followed_id) or private.is_admin());
create policy user_follows_insert_own on public.user_follows
  for insert to authenticated with check ((select auth.uid()) = follower_id);
create policy user_follows_delete_own on public.user_follows
  for delete to authenticated using ((select auth.uid()) = follower_id);

-- --------------------------------------------------------------------------
-- Marketplace
-- --------------------------------------------------------------------------

create table if not exists public.marketplace_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug = lower(slug) and slug ~ '^[a-z0-9-]+$'),
  name text not null check (char_length(name) between 1 and 120),
  description text,
  parent_id uuid references public.marketplace_categories(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.marketplace_orders (
  id uuid primary key default gen_random_uuid(),
  buyer_id uuid not null references public.profiles(id) on delete restrict,
  status text not null default 'pending' check (status in ('pending', 'paid', 'processing', 'shipped', 'completed', 'cancelled', 'refunded')),
  subtotal_cents integer not null default 0 check (subtotal_cents >= 0),
  shipping_cents integer not null default 0 check (shipping_cents >= 0),
  total_cents integer not null default 0 check (total_cents >= 0),
  currency text not null check (char_length(currency) = 3),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.marketplace_order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.marketplace_orders(id) on delete cascade,
  product_id uuid not null references public.marketplace_products(id) on delete restrict,
  quantity integer not null check (quantity > 0),
  unit_price_cents integer not null check (unit_price_cents >= 0),
  created_at timestamptz not null default now()
);

create index if not exists marketplace_orders_buyer_idx on public.marketplace_orders (buyer_id, created_at desc);
create index if not exists marketplace_order_items_order_idx on public.marketplace_order_items (order_id);

alter table public.marketplace_categories enable row level security;
alter table public.marketplace_orders enable row level security;
alter table public.marketplace_order_items enable row level security;

create policy marketplace_categories_public_read on public.marketplace_categories
  for select to anon, authenticated using (true);
create policy marketplace_categories_admin on public.marketplace_categories
  for all to authenticated using (private.is_admin()) with check (private.is_admin());
create policy marketplace_orders_select_own on public.marketplace_orders
  for select to authenticated using (buyer_id = (select auth.uid()) or private.is_admin());
create policy marketplace_orders_admin on public.marketplace_orders
  for all to authenticated using (private.is_admin()) with check (private.is_admin());
create policy marketplace_order_items_select_own on public.marketplace_order_items
  for select to authenticated using (
    exists (
      select 1 from public.marketplace_orders o
      where o.id = order_id and (o.buyer_id = (select auth.uid()) or private.is_admin())
    )
  );
create policy marketplace_order_items_admin on public.marketplace_order_items
  for all to authenticated using (private.is_admin()) with check (private.is_admin());

-- Orders are created and priced by trusted server operations only.
revoke insert, update, delete on public.marketplace_orders from anon, authenticated;
revoke insert, update, delete on public.marketplace_order_items from anon, authenticated;

-- --------------------------------------------------------------------------
-- Education
-- --------------------------------------------------------------------------

create table if not exists public.course_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug = lower(slug) and slug ~ '^[a-z0-9-]+$'),
  name text not null check (char_length(name) between 1 and 120),
  description text,
  created_at timestamptz not null default now()
);

create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug = lower(slug) and slug ~ '^[a-z0-9-]+$'),
  title text not null check (char_length(title) between 1 and 200),
  description text,
  category_id uuid references public.course_categories(id) on delete set null,
  cover_url text,
  curriculum text not null default 'general' check (curriculum in ('zimsec', 'cambridge', 'general')),
  qualification text,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.course_modules (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  description text,
  position integer not null default 0 check (position >= 0),
  created_at timestamptz not null default now(),
  unique (course_id, position)
);

create table if not exists public.course_enrollments (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'active' check (status in ('active', 'completed', 'cancelled')),
  enrolled_at timestamptz not null default now(),
  completed_at timestamptz,
  unique (course_id, user_id)
);

create table if not exists public.lesson_progress (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.educational_lessons(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  progress_seconds integer not null default 0 check (progress_seconds >= 0),
  completed boolean not null default false,
  updated_at timestamptz not null default now(),
  unique (lesson_id, user_id)
);

create index if not exists courses_status_idx on public.courses (status, published_at desc);
create index if not exists course_modules_course_idx on public.course_modules (course_id, position);
create index if not exists course_enrollments_user_idx on public.course_enrollments (user_id, status);
create index if not exists lesson_progress_user_idx on public.lesson_progress (user_id, updated_at desc);

alter table public.course_categories enable row level security;
alter table public.courses enable row level security;
alter table public.course_modules enable row level security;
alter table public.course_enrollments enable row level security;
alter table public.lesson_progress enable row level security;

create policy course_categories_public_read on public.course_categories
  for select to anon, authenticated using (true);
create policy course_categories_admin on public.course_categories
  for all to authenticated using (private.is_admin()) with check (private.is_admin());
create policy courses_public_read on public.courses
  for select to anon, authenticated using (status = 'published');
create policy courses_admin on public.courses
  for all to authenticated using (private.is_admin()) with check (private.is_admin());
create policy course_modules_public_read on public.course_modules
  for select to anon, authenticated using (
    exists (select 1 from public.courses c where c.id = course_id and c.status = 'published')
  );
create policy course_modules_admin on public.course_modules
  for all to authenticated using (private.is_admin()) with check (private.is_admin());
create policy course_enrollments_select_own on public.course_enrollments
  for select to authenticated using ((select auth.uid()) = user_id or private.is_admin());
create policy course_enrollments_insert_own on public.course_enrollments
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy course_enrollments_update_own on public.course_enrollments
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy lesson_progress_select_own on public.lesson_progress
  for select to authenticated using ((select auth.uid()) = user_id or private.is_admin());
create policy lesson_progress_insert_own on public.lesson_progress
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy lesson_progress_update_own on public.lesson_progress
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- --------------------------------------------------------------------------
-- Notifications, settings, moderation and audit
-- --------------------------------------------------------------------------

create table if not exists public.notification_preferences (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  product_updates boolean not null default true,
  creator_activity boolean not null default true,
  security boolean not null default true,
  marketing boolean not null default false,
  push_enabled boolean not null default false,
  updated_at timestamptz not null default now()
);

create table if not exists public.platform_settings (
  key text primary key check (char_length(key) between 1 and 120),
  value jsonb not null,
  is_public boolean not null default false,
  updated_by uuid references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now()
);

create table if not exists public.moderation_actions (
  id uuid primary key default gen_random_uuid(),
  report_id uuid references public.reports(id) on delete set null,
  moderator_id uuid references public.profiles(id) on delete set null,
  action text not null check (char_length(action) between 1 and 80),
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null check (char_length(action) between 1 and 120),
  target_type text,
  target_id text,
  metadata jsonb not null default '{}'::jsonb check (jsonb_typeof(metadata) = 'object'),
  created_at timestamptz not null default now()
);

create index if not exists moderation_actions_report_idx on public.moderation_actions (report_id);
create index if not exists audit_logs_created_idx on public.audit_logs (created_at desc);

alter table public.notification_preferences enable row level security;
alter table public.platform_settings enable row level security;
alter table public.moderation_actions enable row level security;
alter table public.audit_logs enable row level security;

create policy notification_preferences_select_own on public.notification_preferences
  for select to authenticated using ((select auth.uid()) = user_id or private.is_admin());
create policy notification_preferences_insert_own on public.notification_preferences
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy notification_preferences_update_own on public.notification_preferences
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy platform_settings_public_read on public.platform_settings
  for select to anon, authenticated using (is_public);
create policy platform_settings_admin on public.platform_settings
  for all to authenticated using (private.is_admin()) with check (private.is_admin());
create policy moderation_actions_admin on public.moderation_actions
  for all to authenticated using (private.is_admin()) with check (private.is_admin());
create policy audit_logs_admin_read on public.audit_logs
  for select to authenticated using (private.is_admin());

-- Administrative writes happen through trusted server operations.
revoke insert, update, delete on public.platform_settings from anon, authenticated;
revoke insert, update, delete on public.moderation_actions from anon, authenticated;
revoke insert, update, delete on public.audit_logs from anon, authenticated;

-- --------------------------------------------------------------------------
-- Compatibility view for the requested "viewing_progress" interface.
-- watch_history remains the single source of truth.
-- --------------------------------------------------------------------------

create or replace view public.viewing_progress
with (security_invoker = true) as
select user_id, content_id, episode_id, progress_seconds, completed, updated_at
from public.watch_history;

grant select on public.viewing_progress to authenticated;

-- --------------------------------------------------------------------------
-- Timestamp triggers
-- --------------------------------------------------------------------------

drop trigger if exists user_onboarding_set_updated_at on public.user_onboarding;
create trigger user_onboarding_set_updated_at before update on public.user_onboarding
  for each row execute function public.set_updated_at();
drop trigger if exists creator_applications_set_updated_at on public.creator_applications;
create trigger creator_applications_set_updated_at before update on public.creator_applications
  for each row execute function public.set_updated_at();
drop trigger if exists creator_statistics_set_updated_at on public.creator_statistics;
create trigger creator_statistics_set_updated_at before update on public.creator_statistics
  for each row execute function public.set_updated_at();
drop trigger if exists content_ratings_set_updated_at on public.content_ratings;
create trigger content_ratings_set_updated_at before update on public.content_ratings
  for each row execute function public.set_updated_at();
drop trigger if exists courses_set_updated_at on public.courses;
create trigger courses_set_updated_at before update on public.courses
  for each row execute function public.set_updated_at();
drop trigger if exists marketplace_orders_set_updated_at on public.marketplace_orders;
create trigger marketplace_orders_set_updated_at before update on public.marketplace_orders
  for each row execute function public.set_updated_at();
drop trigger if exists notification_preferences_set_updated_at on public.notification_preferences;
create trigger notification_preferences_set_updated_at before update on public.notification_preferences
  for each row execute function public.set_updated_at();
drop trigger if exists platform_settings_set_updated_at on public.platform_settings;
create trigger platform_settings_set_updated_at before update on public.platform_settings
  for each row execute function public.set_updated_at();

-- --------------------------------------------------------------------------
-- Privilege cleanup for the new tables.
-- --------------------------------------------------------------------------

do $$
declare
  t text;
  new_tables text[] := array[
    'user_interests', 'user_onboarding', 'user_roles', 'content_categories', 'genres',
    'content_genres', 'seasons', 'people', 'content_people', 'content_availability',
    'playlist_tracks', 'creator_applications', 'creator_verifications', 'creator_content',
    'creator_statistics', 'content_ratings', 'user_follows', 'marketplace_categories',
    'marketplace_orders', 'marketplace_order_items', 'course_categories', 'courses',
    'course_modules', 'course_enrollments', 'lesson_progress', 'notification_preferences',
    'platform_settings', 'moderation_actions', 'audit_logs'
  ];
begin
  foreach t in array new_tables loop
    execute format('revoke insert, update, delete, truncate, references, trigger on public.%I from anon', t);
    execute format('revoke truncate, references, trigger on public.%I from authenticated', t);
  end loop;
end $$;
