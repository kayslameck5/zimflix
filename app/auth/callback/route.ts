import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import type { EmailOtpType } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import { supabaseConfig } from '@/lib/supabase/config';
import type { SupabaseDatabase } from '@/lib/types/database';
import { safeNextPath } from '@/lib/utils';

/**
 * Handles both PKCE code exchange (OAuth / magic link) and email OTP token
 * verification. Cookies are copied onto the redirect explicitly so the new
 * session survives the response.
 */
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const tokenHash = url.searchParams.get('token_hash');
  const type = url.searchParams.get('type') as EmailOtpType | null;
  const next = safeNextPath(url.searchParams.get('next'), '/home');
  const errorDescription = url.searchParams.get('error_description') || url.searchParams.get('error');

  const fail = (message: string) => {
    const target = new URL('/login', url.origin);
    target.searchParams.set('error', message);
    return NextResponse.redirect(target);
  };

  if (errorDescription) return fail(errorDescription);
  if (!supabaseConfig) {
    return fail('The authentication service is not configured. No sign-in was completed.');
  }

  const cookieStore = await cookies();
  const pendingCookies: Array<{ name: string; value: string; options?: Record<string, unknown> }> = [];

  const supabase = createServerClient<SupabaseDatabase>(supabaseConfig.url, supabaseConfig.key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) => {
          try {
            cookieStore.set(name, value, options);
          } catch {
            // The redirect response below also receives the cookie.
          }
          pendingCookies.push({ name, value, options: options as Record<string, unknown> });
        });
      },
    },
  });

  let authError: string | null = null;

  try {
    if (code) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (error) authError = error.message;
    } else if (tokenHash && type) {
      const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
      if (error) authError = error.message;
    } else {
      authError = 'The sign-in link is missing a code or token.';
    }
  } catch {
    authError = 'The authentication service could not be reached.';
  }

  if (authError) return fail(authError);

  const response = NextResponse.redirect(new URL(next, url.origin));
  pendingCookies.forEach(({ name, value, options }) => {
    response.cookies.set(name, value, options as Parameters<typeof response.cookies.set>[2]);
  });
  return response;
}
