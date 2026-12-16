import type { Metadata } from 'next';
import Link from 'next/link';
import { KeyRound, LogOut, MailCheck, ShieldCheck, UserRound } from 'lucide-react';
import { PasswordForm, ProfileForm } from '@/components/settings-forms';
import { SettingsNav } from '@/components/settings-nav';
import { AccessNotice, Badge, PageHeader, UnavailableNotice } from '@/components/ui';
import { getViewer } from '@/lib/auth/viewer';
import { signOutAction } from '@/lib/actions/auth';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { formatDate } from '@/lib/utils';

export const metadata: Metadata = { title: 'Account settings' };

export default async function AccountSettingsPage() {
  const viewer = await getViewer();

  return (
    <div className="app-page">
      <PageHeader
        eyebrow="Settings"
        title="Account and profile"
        description="Profile data is written to the authenticated account. A save is reported as successful only when the database confirms it."
      />
      <SettingsNav />

      {!viewer.user ? (
        <AccessNotice
          title={isSupabaseConfigured ? 'Sign in to manage your account' : 'Accounts are not connected'}
          description={
            isSupabaseConfigured
              ? 'Profile, password and session settings require a verified signed-in account.'
              : 'The account service is unavailable, so no profile can be edited here. Device appearance and playback preferences remain available.'
          }
          href={isSupabaseConfigured ? '/login?next=/settings/account' : '/settings/preferences'}
          label={isSupabaseConfigured ? 'Sign in' : 'Open device preferences'}
        />
      ) : (
        <>
          <div className="account-summary">
            <span className="account-summary-icon">
              <UserRound size={20} />
            </span>
            <div>
              <span className="account-summary-label">Signed in as</span>
              <strong>{viewer.profile?.full_name ?? viewer.user.email ?? 'Account'}</strong>
              <span>{viewer.user.email}</span>
            </div>
            <div className="account-summary-badges">
              <Badge tone={viewer.user.email_confirmed_at ? 'green' : 'gold'}>
                <MailCheck size={12} /> {viewer.user.email_confirmed_at ? 'Email verified' : 'Verification pending'}
              </Badge>
              <Badge tone={viewer.isAdmin ? 'gold' : viewer.isCreator ? 'green' : 'neutral'}>
                {viewer.isAdmin ? 'Administrator' : viewer.isCreator ? 'Creator' : 'Viewer'}
              </Badge>
            </div>
            <span className="account-summary-date">
              Account created {formatDate(viewer.user.created_at) ?? 'date unavailable'}
            </span>
          </div>

          {!viewer.profile && (
            <UnavailableNotice title="Profile row not found">
              The account exists but no profile row could be read. Saving the form below will attempt to create one. If
              row-level security blocks that write, the form will report the failure instead of claiming success.
            </UnavailableNotice>
          )}

          <div className="settings-stack">
            <ProfileForm profile={viewer.profile} email={viewer.user.email ?? null} />

            <section className="settings-panel">
              <div className="settings-panel-head">
                <div>
                  <span className="eyebrow">Security</span>
                  <h2>Password</h2>
                  <p>Passwords are verified and changed by the authentication service. Zimflix does not store them in the application database.</p>
                </div>
                <KeyRound size={20} />
              </div>
              <PasswordForm />
            </section>

            <section className="settings-panel">
              <div className="settings-panel-head">
                <div>
                  <span className="eyebrow">Session</span>
                  <h2>Sign out</h2>
                  <p>Ending the session removes the authentication cookies from this browser. It does not delete your account.</p>
                </div>
                <ShieldCheck size={20} />
              </div>
              <form action={signOutAction}>
                <button className="btn btn-danger" type="submit">
                  <LogOut size={15} /> Sign out on this device
                </button>
              </form>
              <p className="settings-footnote">
                To delete your account or export your data, use the <Link href="/contact">contact form</Link> with the
                privacy topic. A self-service deletion flow is not enabled yet.
              </p>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
