import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import type { User } from '@supabase/supabase-js';
import type { SupabaseDatabase } from '@/lib/types/database';
import { supabaseConfig } from './config';

/**
 * Refreshes the Supabase auth cookie. Network failures are not allowed to take
 * the public site down; they are surfaced as an unauthenticated session.
 */
export async function updateSession(request: NextRequest): Promise<{
  response: NextResponse;
  user: User | null;
  configured: boolean;
}> {
  let response = NextResponse.next({ request });

  if (!supabaseConfig) {
    return { response, user: null, configured: false };
  }

  const client = createServerClient<SupabaseDatabase>(supabaseConfig.url, supabaseConfig.key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
      },
    },
  });

  try {
    const result = await Promise.race([
      client.auth.getUser(),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('Auth service timed out')), 5000),
      ),
    ]);
    return { response, user: result.data.user ?? null, configured: true };
  } catch {
    return { response, user: null, configured: true };
  }
}
