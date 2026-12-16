import 'server-only';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { withTimeout } from '@/lib/utils';
import type { TableResult, UserPreferencesRow } from '@/lib/types/database';

export type AccountPreferences = Omit<UserPreferencesRow, 'user_id' | 'updated_at'>;

export const DEFAULT_ACCOUNT_PREFERENCES: AccountPreferences = {
  theme: 'system',
  language: 'en',
  autoplay: true,
  autoplay_previews: false,
  captions_default: false,
  data_saver: false,
  reduce_motion: false,
  playback_rate: 1,
  email_product_updates: true,
  email_creator_activity: true,
  email_security: true,
};

/**
 * Reads the signed-in account's saved defaults. The device preference store in
 * the browser remains the source of truth for anonymous visitors; this only
 * reflects rows the user has actually saved to their account.
 */
export async function getUserPreferences(
  userId: string,
): Promise<TableResult<AccountPreferences | null>> {
  const client = await createServerSupabaseClient();
  if (!client) return { data: null, unavailable: true, error: null };

  try {
    const { data, error } = await withTimeout(
      client
        .from('user_preferences')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle(),
      6500,
      'Account preferences',
    );
    if (error) return { data: null, unavailable: false, error: error.message };
    if (!data) return { data: null, unavailable: false, error: null };
    const row = data as UserPreferencesRow;
    return {
      data: {
        theme: row.theme,
        language: row.language,
        autoplay: row.autoplay,
        autoplay_previews: row.autoplay_previews,
        captions_default: row.captions_default,
        data_saver: row.data_saver,
        reduce_motion: row.reduce_motion,
        playback_rate: row.playback_rate,
        email_product_updates: row.email_product_updates,
        email_creator_activity: row.email_creator_activity,
        email_security: row.email_security,
      },
      unavailable: false,
      error: null,
    };
  } catch (error) {
    return {
      data: null,
      unavailable: true,
      error: error instanceof Error ? error.message : 'Account preferences could not be loaded.',
    };
  }
}
