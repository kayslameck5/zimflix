import 'server-only';
import { cookies } from 'next/headers';
import { createServerClient } from '@supabase/ssr';
import type { SupabaseDatabase } from '@/lib/types/database';
import { supabaseConfig } from './config';

/**
 * Cookie-aware Supabase client for Server Components, Server Actions and route
 * handlers. Returns null when the public project settings are absent, which is
 * the expected state while the Supabase project is inactive.
 */
export async function createServerSupabaseClient() {
  if (!supabaseConfig) return null;

  const cookieStore = await cookies();

  return createServerClient<SupabaseDatabase>(supabaseConfig.url, supabaseConfig.key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Server Components cannot write cookies. Middleware refreshes the
          // session and keeps the auth cookies up to date.
        }
      },
    },
  });
}
