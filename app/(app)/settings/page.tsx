import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Bell, MonitorSmartphone, ShieldCheck, SlidersHorizontal, UserRound } from 'lucide-react';
import { SettingsNav } from '@/components/settings-nav';
import { Badge, PageHeader } from '@/components/ui';
import { getViewer, viewerLabel } from '@/lib/auth/viewer';

export const metadata: Metadata = { title: 'Settings' };

const cards = [
  {
    href: '/settings/account',
    icon: UserRound,
    title: 'Account and profile',
    body: 'Display name, username, bio, password and account security.',
    meta: 'Requires a connected account',
  },
  {
    href: '/settings/preferences',
    icon: SlidersHorizontal,
    title: 'Appearance and playback',
    body: 'Theme, language, captions, autoplay, motion and account email preferences.',
    meta: 'Device preferences work today',
  },
  {
    href: '/notifications',
    icon: Bell,
    title: 'Notifications',
    body: 'Security, catalogue and creator notices. No marketing activity is simulated.',
    meta: 'Account inbox',
  },
];

export default async function SettingsPage() {
  const viewer = await getViewer();

  return (
    <div className="app-page">
      <PageHeader
        eyebrow="Your space"
        title="Settings"
        description="Control how Zimflix looks and behaves on this device, and what is stored on your account when an account service is connected."
        actions={<Badge tone={viewer.configured ? 'green' : 'gold'}>{viewer.configured ? 'Account service configured' : 'Account'}</Badge>}
      />

      <SettingsNav />

      <div className="settings-overview">
        <div className="settings-identity">
          <span className="avatar avatar-lg">{viewer.user ? viewerLabel(viewer).slice(0, 1).toUpperCase() : 'G'}</span>
          <div>
            <strong>{viewer.user ? viewerLabel(viewer) : 'Preview visitor'}</strong>
            <span>{viewer.user?.email ?? 'No signed-in account in this session'}</span>
          </div>
          <span className="settings-identity-state">
            {viewer.user ? (
              <>
                <ShieldCheck size={14} /> Verified session
              </>
            ) : (
              <>
                <MonitorSmartphone size={14} /> Device only
              </>
            )}
          </span>
        </div>

        <div className="settings-card-grid">
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <Link className="settings-card" href={card.href} key={card.href}>
                <span className="settings-card-icon">
                  <Icon size={19} />
                </span>
                <span>
                  <strong>{card.title}</strong>
                  <p>{card.body}</p>
                  <small>{card.meta}</small>
                </span>
                <ArrowRight size={16} />
              </Link>
            );
          })}
        </div>
      </div>

      <div className="settings-note-grid">
        <article>
          <ShieldCheck size={18} />
          <h2>Security model</h2>
          <p>
            Admin routes are checked on the server against a role or a server-only email allowlist. Service-role keys
            never reach the browser. If that configuration is missing, admin data is unavailable rather than exposed.
          </p>
          <Link className="text-link" href="/privacy#security">
            Security details <ArrowRight size={13} />
          </Link>
        </article>
        <article>
          <MonitorSmartphone size={18} />
          <h2>Theme follows your device</h2>
          <p>
            The default is System, so Zimflix follows the light or dark preference set in your operating system. You
            can override it for this browser and reset at any time.
          </p>
          <Link className="text-link" href="/settings/preferences">
            Appearance settings <ArrowRight size={13} />
          </Link>
        </article>
      </div>
    </div>
  );
}
