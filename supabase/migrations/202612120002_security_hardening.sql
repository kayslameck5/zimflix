-- Security hardening applied to the live Supabase project on 2026-12-12.
-- Tightening only: no data is deleted and no policy is loosened.

-- Profiles are account data, not anonymous public data.
alter policy profiles_select on public.profiles to authenticated;

-- Client roles may edit safe profile fields, but never their own role.
revoke insert (role), update (role) on public.profiles from anon, authenticated;
revoke insert, update, delete, select on public.profiles from anon;
revoke insert, update on public.profiles from authenticated;
grant insert (id, username, full_name, avatar_url, bio, preferred_language) on public.profiles to authenticated;
grant update (username, full_name, avatar_url, bio, preferred_language, updated_at) on public.profiles to authenticated;

-- Remove privileges that bypass or weaken row-level security.
revoke truncate, references, trigger on all tables in schema public from anon, authenticated;
revoke update, delete on all tables in schema public from anon;

-- Trigger and helper functions are not client APIs.
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.set_updated_at() from public, anon, authenticated;
revoke execute on function private.is_admin() from anon;
revoke execute on function private.is_creator() from anon;

-- A role change can only come from a trusted server-side operation.
create or replace function private.protect_profile_role()
returns trigger
language plpgsql
set search_path = ''
as $function$
begin
  if new.role is distinct from old.role
     and coalesce(current_setting('request.jwt.claim.role', true), '') <> 'service_role'
     and session_user not in ('postgres', 'supabase_admin') then
    raise exception 'Profile role changes require a trusted server-side operation';
  end if;
  return new;
end;
$function$;

drop trigger if exists protect_profile_role on public.profiles;
create trigger protect_profile_role before update on public.profiles
  for each row execute function private.protect_profile_role();
revoke execute on function private.protect_profile_role() from public, anon, authenticated;
