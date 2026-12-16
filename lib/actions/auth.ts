'use server';

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { safeNextPath, validEmail, validUsername, withTimeout } from '@/lib/utils';

export type AuthFormState = {
  status: 'idle' | 'error' | 'success';
  message?: string;
  fieldErrors?: Record<string, string>;
  email?: string;
};

const OFFLINE_MESSAGE =
  'Accounts are not connected yet. The Zimflix Supabase project is currently unavailable, so sign-in, registration and password reset cannot complete. No account was created.';

async function siteOrigin() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, '');
  const headerStore = await headers();
  const origin = headerStore.get('origin');
  if (origin) return origin;
  const host = headerStore.get('host');
  const protocol = host?.startsWith('localhost') ? 'http' : 'https';
  return host ? `${protocol}://${host}` : 'http://localhost:3000';
}

function authErrorMessage(message: string | undefined) {
  const value = (message ?? '').toLowerCase();
  if (value.includes('invalid login credentials')) return 'Email or password is incorrect.';
  if (value.includes('email not confirmed'))
    return 'Verify your email address before signing in. Check your inbox for the verification link.';
  if (value.includes('user already registered'))
    return 'An account with this email may already exist. Try signing in or resetting your password.';
  if (value.includes('password should be at least'))
    return 'Choose a password with at least 8 characters.';
  if (value.includes('rate limit') || value.includes('too many'))
    return 'Too many attempts. Please wait a moment and try again.';
  if (value.includes('fetch') || value.includes('network') || value.includes('timeout'))
    return OFFLINE_MESSAGE;
  return message || 'The authentication request could not be completed.';
}

export async function loginAction(
  _previous: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  const password = String(formData.get('password') ?? '');
  const next = safeNextPath(String(formData.get('next') ?? '/home'));
  const fieldErrors: Record<string, string> = {};

  if (!validEmail(email)) fieldErrors.email = 'Enter a valid email address.';
  if (!password) fieldErrors.password = 'Enter your password.';
  if (Object.keys(fieldErrors).length) return { status: 'error', fieldErrors, email };

  if (!isSupabaseConfigured) return { status: 'error', message: OFFLINE_MESSAGE, email };
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { status: 'error', message: OFFLINE_MESSAGE, email };

  let errorMessage: string | null = null;
  try {
    const { error } = await withTimeout(
      supabase.auth.signInWithPassword({ email, password }),
      8000,
      'Sign in',
    );
    if (error) errorMessage = authErrorMessage(error.message);
  } catch {
    errorMessage = OFFLINE_MESSAGE;
  }

  if (errorMessage) return { status: 'error', message: errorMessage, email };
  redirect(next);
}

export async function registerAction(
  _previous: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const fullName = String(formData.get('full_name') ?? '').trim();
  const username = String(formData.get('username') ?? '').trim().toLowerCase();
  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  const password = String(formData.get('password') ?? '');
  const confirmPassword = String(formData.get('confirm_password') ?? '');
  const language = String(formData.get('language') ?? 'en');
  const accepted = formData.get('terms') === 'on';
  const fieldErrors: Record<string, string> = {};

  if (fullName.length < 2) fieldErrors.full_name = 'Enter your name (at least 2 characters).';
  if (!validUsername(username))
    fieldErrors.username = 'Use 3–24 lowercase letters, numbers or underscores.';
  if (!validEmail(email)) fieldErrors.email = 'Enter a valid email address.';
  if (password.length < 8) fieldErrors.password = 'Use at least 8 characters.';
  if (password !== confirmPassword) fieldErrors.confirm_password = 'Passwords do not match.';
  if (!['en', 'sn', 'nd'].includes(language)) fieldErrors.language = 'Choose a language.';
  if (!accepted) fieldErrors.terms = 'Accept the terms and privacy notice to continue.';
  if (Object.keys(fieldErrors).length) return { status: 'error', fieldErrors, email };

  if (!isSupabaseConfigured) return { status: 'error', message: OFFLINE_MESSAGE, email };
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { status: 'error', message: OFFLINE_MESSAGE, email };

  try {
    const origin = await siteOrigin();
    const { data, error } = await withTimeout(
      supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${origin}/auth/callback?next=/home`,
          data: { full_name: fullName, username, language },
        },
      }),
      9000,
      'Registration',
    );
    if (error) return { status: 'error', message: authErrorMessage(error.message), email };
    if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      return {
        status: 'error',
        message:
          'An account with this email may already exist. Try signing in or resetting your password.',
        email,
      };
    }
    return {
      status: 'success',
      message:
        'Your account request was accepted. If email delivery is configured, a verification link is on its way. You can sign in once your address is verified.',
      email,
    };
  } catch {
    return { status: 'error', message: OFFLINE_MESSAGE, email };
  }
}

export async function requestPasswordResetAction(
  _previous: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  if (!validEmail(email)) return { status: 'error', fieldErrors: { email: 'Enter a valid email address.' }, email };
  if (!isSupabaseConfigured) return { status: 'error', message: OFFLINE_MESSAGE, email };

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { status: 'error', message: OFFLINE_MESSAGE, email };

  try {
    const origin = await siteOrigin();
    const { error } = await withTimeout(
      supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${origin}/auth/callback?next=/reset-password`,
      }),
      8000,
      'Password reset',
    );
    if (error) return { status: 'error', message: authErrorMessage(error.message), email };
    return {
      status: 'success',
      message:
        'If an account exists for this address, a reset request has been accepted. Check your inbox once email delivery is configured.',
      email,
    };
  } catch {
    return { status: 'error', message: OFFLINE_MESSAGE, email };
  }
}

export async function updatePasswordAction(
  _previous: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const password = String(formData.get('password') ?? '');
  const confirm = String(formData.get('confirm_password') ?? '');
  if (password.length < 8) {
    return { status: 'error', fieldErrors: { password: 'Use at least 8 characters.' } };
  }
  if (password !== confirm) {
    return { status: 'error', fieldErrors: { confirm_password: 'Passwords do not match.' } };
  }
  if (!isSupabaseConfigured) return { status: 'error', message: OFFLINE_MESSAGE };

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { status: 'error', message: OFFLINE_MESSAGE };
  try {
    const { error } = await withTimeout(
      supabase.auth.updateUser({ password }),
      8000,
      'Password update',
    );
    if (error) return { status: 'error', message: authErrorMessage(error.message) };
    return { status: 'success', message: 'Your password has been updated.' };
  } catch {
    return { status: 'error', message: OFFLINE_MESSAGE };
  }
}

export async function resendVerificationAction(
  _previous: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  if (!validEmail(email)) return { status: 'error', fieldErrors: { email: 'Enter a valid email address.' }, email };
  if (!isSupabaseConfigured) return { status: 'error', message: OFFLINE_MESSAGE, email };

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { status: 'error', message: OFFLINE_MESSAGE, email };
  try {
    const origin = await siteOrigin();
    const { error } = await withTimeout(
      supabase.auth.resend({
        type: 'signup',
        email,
        options: { emailRedirectTo: `${origin}/auth/callback?next=/home` },
      }),
      8000,
      'Verification email',
    );
    if (error) return { status: 'error', message: authErrorMessage(error.message), email };
    return {
      status: 'success',
      message:
        'The verification request was accepted. Email delivery depends on the Supabase project email configuration.',
      email,
    };
  } catch {
    return { status: 'error', message: OFFLINE_MESSAGE, email };
  }
}

export async function signOutAction() {
  const supabase = await createServerSupabaseClient();
  if (supabase) {
    try {
      await supabase.auth.signOut();
    } catch {
      // The cookie is still cleared by redirecting to the public site. Do not
      // claim a successful server-side sign-out if the network failed.
    }
  }
  redirect('/');
}
