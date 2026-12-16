'use server';

import { revalidatePath } from 'next/cache';
import { getViewer } from '@/lib/auth/viewer';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { normaliseUsername, validUsername, withTimeout } from '@/lib/utils';

export type SettingsState = {
  status: 'idle' | 'error' | 'success';
  message?: string;
  fieldErrors?: Record<string, string>;
};

const NOT_CONNECTED =
  'Account settings cannot be saved because the authentication service is not connected. No changes were made.';

export async function updateProfileAction(
  _previous: SettingsState,
  formData: FormData,
): Promise<SettingsState> {
  const viewer = await getViewer();
  if (!viewer.user || !isSupabaseConfigured) return { status: 'error', message: NOT_CONNECTED };

  const fullName = String(formData.get('full_name') ?? '').trim();
  const username = normaliseUsername(String(formData.get('username') ?? ''));
  const bio = String(formData.get('bio') ?? '').trim();
  const fieldErrors: Record<string, string> = {};

  if (fullName.length < 2) fieldErrors.full_name = 'Enter at least 2 characters.';
  if (!validUsername(username))
    fieldErrors.username = 'Use 3–24 lowercase letters, numbers or underscores.';
  if (bio.length > 280) fieldErrors.bio = 'Keep your bio under 280 characters.';
  if (Object.keys(fieldErrors).length) return { status: 'error', fieldErrors };

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { status: 'error', message: NOT_CONNECTED };

  try {
    const { error } = await withTimeout(
      supabase
        .from('profiles')
        .upsert(
          {
            id: viewer.user.id,
            username,
            full_name: fullName,
            bio: bio || null,
          },
          { onConflict: 'id' },
        ),
      8000,
      'Profile update',
    );
    if (error) {
      if (error.code === '23505') {
        return {
          status: 'error',
          fieldErrors: { username: 'That username is already taken. Choose another.' },
        };
      }
      return { status: 'error', message: error.message };
    }
    revalidatePath('/settings/account');
    revalidatePath(`/profile/${username}`);
    return { status: 'success', message: 'Your profile has been updated.' };
  } catch {
    return { status: 'error', message: NOT_CONNECTED };
  }
}

export async function saveAccountPreferencesAction(
  _previous: SettingsState,
  formData: FormData,
): Promise<SettingsState> {
  const viewer = await getViewer();
  if (!viewer.user || !isSupabaseConfigured) return { status: 'error', message: NOT_CONNECTED };

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { status: 'error', message: NOT_CONNECTED };

  const language = String(formData.get('language') ?? 'en');
  const theme = String(formData.get('theme') ?? 'system');
  const playbackRate = Number(formData.get('playback_rate') ?? '1');

  const row = {
    user_id: viewer.user.id,
    theme: ['system', 'light', 'dark'].includes(theme) ? (theme as 'system' | 'light' | 'dark') : 'system',
    language: ['en', 'sn', 'nd'].includes(language) ? (language as 'en' | 'sn' | 'nd') : 'en',
    autoplay: formData.get('autoplay') === 'on',
    autoplay_previews: formData.get('autoplay_previews') === 'on',
    captions_default: formData.get('captions_default') === 'on',
    data_saver: formData.get('data_saver') === 'on',
    reduce_motion: formData.get('reduce_motion') === 'on',
    playback_rate: [0.75, 1, 1.25, 1.5, 2].includes(playbackRate) ? playbackRate : 1,
    email_product_updates: formData.get('email_product_updates') === 'on',
    email_creator_activity: formData.get('email_creator_activity') === 'on',
    email_security: true,
    updated_at: new Date().toISOString(),
  };

  try {
    const { error } = await withTimeout(
      supabase.from('user_preferences').upsert(row, { onConflict: 'user_id' }),
      8000,
      'Preferences update',
    );
    if (error) return { status: 'error', message: error.message };
    revalidatePath('/settings/preferences');
    revalidatePath('/settings/notifications');
    return { status: 'success', message: 'Preferences saved to your account.' };
  } catch {
    return { status: 'error', message: NOT_CONNECTED };
  }
}

export async function changePasswordAction(
  _previous: SettingsState,
  formData: FormData,
): Promise<SettingsState> {
  const viewer = await getViewer();
  if (!viewer.user?.email || !isSupabaseConfigured) return { status: 'error', message: NOT_CONNECTED };

  const current = String(formData.get('current_password') ?? '');
  const password = String(formData.get('password') ?? '');
  const confirm = String(formData.get('confirm_password') ?? '');
  if (!current) return { status: 'error', fieldErrors: { current_password: 'Enter your current password.' } };
  if (password.length < 8) return { status: 'error', fieldErrors: { password: 'Use at least 8 characters.' } };
  if (password !== confirm) return { status: 'error', fieldErrors: { confirm_password: 'Passwords do not match.' } };

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { status: 'error', message: NOT_CONNECTED };

  try {
    const verify = await withTimeout(
      supabase.auth.signInWithPassword({ email: viewer.user.email, password: current }),
      8000,
      'Password verification',
    );
    if (verify.error) {
      return { status: 'error', fieldErrors: { current_password: 'Your current password is incorrect.' } };
    }
    const { error } = await withTimeout(supabase.auth.updateUser({ password }), 8000, 'Password change');
    if (error) return { status: 'error', message: error.message };
    return { status: 'success', message: 'Your password has been changed.' };
  } catch {
    return { status: 'error', message: NOT_CONNECTED };
  }
}
