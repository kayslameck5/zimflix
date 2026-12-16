import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  Bell,
  BellRing,
  CheckCheck,
  Megaphone,
  MessageSquare,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  UserRound,
} from 'lucide-react';
import { MarkAllReadButton } from '@/components/notifications';
import { AccessNotice, Badge, EmptyState, PageHeader, UnavailableNotice } from '@/components/ui';
import { getViewer } from '@/lib/auth/viewer';
import { getNotifications } from '@/lib/data/catalogue';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { formatDate, safeNextPath } from '@/lib/utils';

export const metadata: Metadata = { title: 'Notifications' };

const kindMeta = {
  system: { icon: Megaphone, label: 'System' },
  content: { icon: BellRing, label: 'Catalogue' },
  creator: { icon: Sparkles, label: 'Creator' },
  comment: { icon: MessageSquare, label: 'Community' },
  market: { icon: ShoppingBag, label: 'Market' },
  security: { icon: ShieldCheck, label: 'Security' },
} as const;

export default async function NotificationsPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string }>;
}) {
  const viewer = await getViewer();
  const params = await searchParams;
  const filter = params.filter === 'unread' ? 'unread' : 'all';

  if (!viewer.user) {
    return (
      <div className="app-page">
        <PageHeader
          eyebrow="Your space"
          title="Notifications"
          description="Account notifications are private to a signed-in viewer."
        />
        <AccessNotice
          title={isSupabaseConfigured ? 'Sign in to view notifications' : 'Accounts are not connected'}
          description={
            isSupabaseConfigured
              ? 'Security, catalogue and creator notices are delivered to your account. Sign in to continue.'
              : 'The notification service is unavailable because the Supabase project is not connected. No sample activity is shown.'
          }
          href={isSupabaseConfigured ? '/login?next=/notifications' : '/help'}
          label={isSupabaseConfigured ? 'Sign in' : 'Read setup status'}
        />
      </div>
    );
  }

  const result = await getNotifications(viewer.user.id);
  const unread = result.data.filter((item) => !item.read_at);
  const visible = filter === 'unread' ? unread : result.data;

  return (
    <div className="app-page">
      <PageHeader
        eyebrow="Your space"
        title="Notifications"
        description="Only notices written to your account appear here. No engagement bait or invented activity is generated."
        actions={<MarkAllReadButton disabled={unread.length === 0} />}
      />

      <div className="filter-bar">
        <span className="filter-label">
          <Bell size={14} /> Show
        </span>
        <div className="filter-chips">
          <Link
            href="/notifications"
            className={`chip ${filter === 'all' ? 'chip-active' : ''}`}
            aria-current={filter === 'all' ? 'page' : undefined}
          >
            All {result.data.length > 0 ? `· ${result.data.length}` : ''}
          </Link>
          <Link
            href="/notifications?filter=unread"
            className={`chip ${filter === 'unread' ? 'chip-active' : ''}`}
            aria-current={filter === 'unread' ? 'page' : undefined}
          >
            Unread {unread.length > 0 ? `· ${unread.length}` : ''}
          </Link>
        </div>
        <span className="filter-result">
          {unread.length > 0 ? `${unread.length} unread` : 'Nothing unread'}
        </span>
      </div>

      {result.unavailable && (
        <UnavailableNotice title="Notifications unavailable">
          {result.error ?? 'Your notifications could not be read from the account service.'}
        </UnavailableNotice>
      )}

      {result.error && !result.unavailable && (
        <UnavailableNotice title="Notification query failed">
          {result.error} — this is a live read failure, not an empty inbox.
        </UnavailableNotice>
      )}

      {visible.length > 0 ? (
        <div className="notification-list">
          {visible.map((item) => {
            const meta = kindMeta[item.kind] ?? kindMeta.system;
            const Icon = meta.icon;
            const href = item.href ? safeNextPath(item.href, '') : '';
            const inner = (
              <>
                <span className="notification-icon">
                  <Icon size={18} />
                </span>
                <span className="notification-copy">
                  <span className="notification-topline">
                    <Badge tone={item.kind === 'security' ? 'gold' : 'neutral'}>{meta.label}</Badge>
                    {!item.read_at && <span className="notification-unread-dot" aria-label="Unread" />}
                    <span className="notification-date">{formatDate(item.created_at, true)}</span>
                  </span>
                  <strong>{item.title}</strong>
                  {item.body && <span>{item.body}</span>}
                </span>
                {href ? <ArrowRight className="notification-arrow" size={16} /> : null}
              </>
            );

            return href ? (
              <Link className={`notification-row ${item.read_at ? '' : 'is-unread'}`} href={href} key={item.id}>
                {inner}
              </Link>
            ) : (
              <div className={`notification-row ${item.read_at ? '' : 'is-unread'}`} key={item.id}>
                {inner}
              </div>
            );
          })}
        </div>
      ) : (
        !result.unavailable && (
          <EmptyState
            icon={filter === 'unread' ? <CheckCheck size={28} /> : <Bell size={28} />}
            eyebrow={filter === 'unread' ? 'All caught up' : 'No notifications'}
            title={filter === 'unread' ? 'Nothing unread.' : 'Your inbox is empty.'}
            description="Notifications are created by real account, catalogue or security events. This build does not seed promotional notices."
            action={
              <Link className="btn btn-secondary" href={filter === 'unread' ? '/notifications' : '/settings/account'}>
                <UserRound size={14} /> {filter === 'unread' ? 'View all notifications' : 'Account settings'}
              </Link>
            }
          />
        )
      )}
    </div>
  );
}
