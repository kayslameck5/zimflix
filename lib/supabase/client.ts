'use client';

import { createBrowserClient } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { SupabaseDatabase } from '@/lib/types/database';
import { supabaseConfig } from './config';

let browserClient: SupabaseClient<SupabaseDatabase> | null | undefined;

/**
 * Client components use this for optional realtime/upload flows. Never use the
 * service-role key here. Returns null when auth is not configured.
 */
export function getSupabaseBrowserClient() {
  if (browserClient !== undefined) return browserClient;
  browserClient = supabaseConfig
    ? createBrowserClient<SupabaseDatabase>(supabaseConfig.url, supabaseConfig.key)
    : null;
  return browserClient;
}
