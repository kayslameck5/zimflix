import type { Metadata } from 'next';
import Link from 'next/link';
import { MonitorSmartphone, ShieldAlert } from 'lucide-react';
import { AccountPreferencesForm, DevicePreferencesPanel } from '@/components/settings-forms';
import { SettingsNav } from '@/components/settings-nav';
import { AccessNotice, InfoNotice, PageHeader, UnavailableNotice } from '@/components/ui';
import { getViewer } from '@/lib/auth/viewer';
import { DEFAULT_ACCOUNT_PREFERENCES, getUserPreferences } from '@/lib/data/preferences';
import { isSupabaseConfigured } from '@/lib/supabase/config';

export const metadata: Metadata = { title: 'Preferences' };

export default async function PreferencesPage() {
  const viewer = await getViewer();
  const accountPreferences = viewer.user ? await getUserPreferences(viewer.user.id) : null;

  return (
    <div className="app-page">
      <PageHeader
        eyebrow="Settings"
        title="Appearance and playback"
        description="Device preferences apply immediately in this browser. Account defaults are saved through the authenticated database and only affect a signed-in session."
      />
      <SettingsNav />

      <DevicePreferencesPanel />

      <section className="settings-panel" id="account">
        <div className="settings-panel-head">
          <div>
            <span className="eyebrow">Account</span>
            <h2>Saved defaults</h2>
            <p>These values are stored with your profile so they can follow you to another device.</p>
          </div>
          <MonitorSmartphone size={20} />
        </div>

        {!viewer.user ? (
          <AccessNotice
            title={isSupabaseConfigured ? 'Sign in to save account defaults' : 'Account defaults are not connected'}
            description={
              isSupabaseConfigured
                ? 'Device preferences above work without an account. Sign in to store defaults in your profile.'
                : 'The Supabase project is not connected. Device preferences above are real and persist in this browser; nothing can be saved to an account.'
            }
            href={isSupabaseConfigured ? '/login?next=/settings/preferences' : '/help'}
            label={isSupabaseConfigured ? 'Sign in' : 'Read setup status'}
          />
        ) : accountPreferences?.unavailable ? (
          <UnavailableNotice title="Account preferences unavailable">
            {accountPreferences.error ??
              'Saved account defaults could not be read. The form is withheld so it cannot overwrite existing settings with defaults.'}
          </UnavailableNotice>
        ) : accountPreferences?.error ? (
          <UnavailableNotice title="Account preferences query failed">
            {accountPreferences.error} — the form is withheld to avoid overwriting existing settings.
          </UnavailableNotice>
        ) : (
          <>
            {!accountPreferences?.data && (
              <InfoNotice title="No saved defaults yet">
                This account has no preferences row. Saving the form will create one with the values below. Until then,
                the device preferences above are used.
              </InfoNotice>
            )}
            <AccountPreferencesForm initial={accountPreferences?.data ?? DEFAULT_ACCOUNT_PREFERENCES} />
          </>
        )}
      </section>

      <div className="notice notice-info">
        <ShieldAlert size={18} aria-hidden="true" />
        <div>
          <strong>Content + territory rules</strong>
          <p>
            Personal preferences work alongside content ratings, regional licensing, age restrictions and creator
            settings. See <Link href="/pricing">plans</Link>, <Link href="/copyright">copyright</Link> and{' '}
            <Link href="/content-guidelines">content guidelines</Link>.
          </p>
        </div>
      </div>
    </div>
  );
}
