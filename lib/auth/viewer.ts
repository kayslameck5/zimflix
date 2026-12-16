import 'server-only';
import { cache } from 'react';
import { redirect } from 'next/navigation';
import type { User } from '@supabase/supabase-js';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { authConfig, isSupabaseConfigured } from '@/lib/supabase/config';
import { withTimeout } from '@/lib/utils';
import type { Profile } from '@/lib/types/database';

export type Viewer = {
  configured: boolean;
  unavailable: boolean;
  user: User | null;
  profile: Profile | null;
  isAdmin: boolean;
  isCreator: boolean;
  errors: string[];
};

const EMPTY_VIEWER: Viewer = {
  configured: isSupabaseConfigured,
  unavailable: false,
  user: null,
  profile: null,
  isAdmin: false,
  isCreator: false,
  errors: [],
};

function isAdminUser(user: User | null) {
  if (!user) return false;
  const role = (user.app_metadata as Record<string, unknown> | undefined)?.role;
  const email = user.email?.toLowerCase();
  return role === 'admin' || Boolean(email && authConfig.adminAllowlist.includes(email));
}

/**
 * Resolves the current viewer once per request. Protected pages must still
 * perform their own guard at the page/action layer; hiding navigation is never
 * considered protection.
 */
export const getViewer = cache(async (): Promise<Viewer> => {
  if (!isSupabaseConfigured) return EMPTY_VIEWER;

  const supabase = await createServerSupabaseClient();
  if (!supabase) return EMPTY_VIEWER;

  try {
    const { data, error } = await withTimeout(supabase.auth.getUser(), 5000, 'Session');
    if (error || !data.user) {
      return {
        ...EMPTY_VIEWER,
        configured: true,
        unavailable: error?.name === 'AuthRetryableFetchError',
        errors: error ? [error.message] : [],
      };
    }

    const user = data.user;
    let profile: Profile | null = null;
    try {
      const profileResult = await withTimeout(
        supabase
          .from('profiles')
          .select('id,username,full_name,avatar_url,bio,role,preferred_language,created_at,updated_at')
          .eq('id', user.id)
          .maybeSingle(),
        5000,
        'Profile',
      );
      profile = (profileResult.data as Profile | null) ?? null;
    } catch {
      // A missing profile should not break the app. The migration includes a
      // trigger to create one; the setup screen explains if it is not applied.
    }

    return {
      configured: true,
      unavailable: false,
      user,
      profile,
      isAdmin: isAdminUser(user) || profile?.role === 'admin',
      isCreator: profile?.role === 'creator' || profile?.role === 'admin',
      errors: [],
    };
  } catch {
    return {
      ...EMPTY_VIEWER,
      configured: true,
      unavailable: true,
      errors: ['The authentication service could not be reached.'],
    };
  }
});

export function viewerLabel(viewer: Viewer) {
  return viewer.profile?.full_name || viewer.user?.email?.split('@')[0] || 'Guest';
}

/**
 * Guard for creator routes.
 *
 * When Supabase is unconfigured we deliberately do not simulate a login. The
 * caller renders a transparent setup/preview state with no personal data or
 * write actions instead of pretending a user is signed in.
 */
export async function requireCreatorViewer(): Promise<Viewer | null> {
  const viewer = await getViewer();
  if (!viewer.configured) return null;
  if (!viewer.user) redirect('/login?next=/creator');
  return viewer;
}

export type AdminGuard =
  | { state: 'ok'; viewer: Viewer }
  | { state: 'unconfigured'; viewer: Viewer }
  | { state: 'forbidden'; viewer: Viewer };

export async function requireAdminViewer(): Promise<AdminGuard> {
  const viewer = await getViewer();
  if (!viewer.configured) return { state: 'unconfigured', viewer };
  if (!viewer.user) redirect('/login?next=/admin');
  if (!viewer.isAdmin) return { state: 'forbidden', viewer };
  return { state: 'ok', viewer };
}
