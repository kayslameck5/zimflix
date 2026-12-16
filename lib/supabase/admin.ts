import 'server-only';
import { createClient } from '@supabase/supabase-js';
import type { SupabaseDatabase } from '@/lib/types/database';
import { supabaseConfig } from './config';

/**
 * Privileged client. Import only from a server-only module that has already
 * authorised the caller. Never render data from this client before the admin
 * role check has completed.
 */
export function createAdminSupabaseClient() {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!supabaseConfig || !serviceRoleKey) return null;

  return createClient<SupabaseDatabase>(supabaseConfig.url, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
