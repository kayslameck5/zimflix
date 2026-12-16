import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, History, Play } from 'lucide-react';
import { Artwork } from '@/components/media';
import { AccessNotice, Badge, EmptyState, PageHeader, UnavailableNotice } from '@/components/ui';
import { getViewer } from '@/lib/auth/viewer';
import { getHistory } from '@/lib/data/catalogue';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { formatDate, formatDuration } from '@/lib/utils';

export const metadata: Metadata = { title: 'Watch history' };

export default async function HistoryPage() {
  const viewer = await getViewer();

  if (!viewer.user) {
    return (
      <div className="app-page">
        <PageHeader
          eyebrow="Your space"
          title="Watch history"
          description="Playback history is recorded only for a signed-in account and only from real playback."
        />
        <AccessNotice
          title={isSupabaseConfigured ? 'Sign in to view your history' : 'Accounts are not connected'}
          description={
            isSupabaseConfigured
              ? 'Your history is private to your account. Sign in to continue.'
              : 'The history service is unavailable because the Supabase project is not connected. No sample viewing history is shown.'
          }
          href={isSupabaseConfigured ? '/login?next=/history' : '/help'}
          label={isSupabaseConfigured ? 'Sign in' : 'Read setup status'}
        />
      </div>
    );
  }

  const result = await getHistory(viewer.user.id);
  const completed = result.data.filter((entry) => entry.completed).length;

  return (
    <div className="app-page">
      <PageHeader
        eyebrow="Your space"
        title="Watch history"
        description="Only playback that actually occurred with a ready media asset is recorded. Nothing on this page is estimated or pre-filled."
        actions={
          <Link className="btn btn-secondary" href="/library">
            Open library
          </Link>
        }
      />

      {result.unavailable && (
        <UnavailableNotice title="History unavailable">
          {result.error ?? 'Your playback records could not be read from the account service.'}
        </UnavailableNotice>
      )}

      {result.error && !result.unavailable && (
        <UnavailableNotice title="History query failed">
          {result.error} — this is a live read failure, not an empty history.
        </UnavailableNotice>
      )}

      {result.data.length > 0 ? (
        <>
          <div className="collection-summary">
            <span>
              <History size={14} /> {result.data.length} record{result.data.length === 1 ? '' : 's'}
            </span>
            <span>
              {completed} completed · {result.data.length - completed} in progress
            </span>
          </div>
          <div className="history-list">
            {result.data.map((entry) => {
              const content = entry.content;
              const duration = content?.duration_seconds ?? null;
              const progress =
                duration && entry.progress_seconds
                  ? Math.min(100, Math.round((entry.progress_seconds / duration) * 100))
                  : null;
              const body = (
                <>
                  <Artwork
                    image={content?.poster_url ?? null}
                    title={content?.title ?? 'Unavailable'}
                    kind="wide"
                  />
                  <span className="history-copy">
                    <span className="history-topline">
                      <strong>{content?.title ?? 'Title unavailable'}</strong>
                      {entry.completed ? <Badge tone="green">Completed</Badge> : <Badge tone="gold">In progress</Badge>}
                    </span>
                    <span className="history-meta">
                      Last updated {formatDate(entry.updated_at, true) ?? 'date unavailable'}
                      {duration ? ` · ${formatDuration(duration)} runtime` : ''}
                    </span>
                    {progress !== null ? (
                      <span className="history-progress" aria-label={`${progress}% watched`}>
                        <span style={{ width: `${progress}%` }} />
                      </span>
                    ) : (
                      <span className="history-meta">Progress metadata not available.</span>
                    )}
                  </span>
                  <span className="history-open">
                    <Play size={15} fill="currentColor" />
                  </span>
                </>
              );

              return content ? (
                <Link className="history-row" href={`/watch/${content.slug}`} key={entry.id}>
                  {body}
                </Link>
              ) : (
                <div className="history-row is-unavailable" key={entry.id}>
                  {body}
                </div>
              );
            })}
          </div>
        </>
      ) : (
        !result.unavailable && (
          <EmptyState
            icon={<History size={28} />}
            eyebrow="No playback records"
            title="There is no watch history yet."
            description="A history row is created only after real playback with a ready, licensed media asset. This build has no playable catalogue, so an empty history is the correct state."
            action={
              <Link className="btn btn-primary" href="/browse">
                Browse catalogue <ArrowRight size={14} />
              </Link>
            }
            secondaryAction={
              <Link className="btn btn-secondary" href="/watchlist">
                Open watchlist
              </Link>
            }
          />
        )
      )}
    </div>
  );
}
