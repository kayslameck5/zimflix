import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Bookmark, History, Library, Sparkles } from 'lucide-react';
import { PosterCard, Rail } from '@/components/media';
import { AccessNotice, Badge, PageHeader, UnavailableNotice } from '@/components/ui';
import { getViewer } from '@/lib/auth/viewer';
import { getContinueWatching, getHistory, getWatchlist, getUserLibraryCounts } from '@/lib/data/catalogue';

export const metadata: Metadata = { title: 'Library' };

export default async function LibraryPage() {
  const viewer = await getViewer();

  if (!viewer.user) {
    return (
      <div className="app-page">
        <PageHeader
          eyebrow="Your space"
          title="Your library"
          description="Watchlist, history and saved learning live here. A library belongs to a real account, not a browser profile."
        />
        <AccessNotice
          title="Sign in to open your library"
          description="Your watchlist, history, saved titles and preferences are private to your account. Sign in to continue."
          href="/login?next=/library"
          label="Sign in"
        />
      </div>
    );
  }

  const [counts, watchlist, history, continueWatching] = await Promise.all([
    getUserLibraryCounts(viewer.user.id),
    getWatchlist(viewer.user.id),
    getHistory(viewer.user.id),
    getContinueWatching(viewer.user.id),
  ]);

  return (
    <div className="app-page">
      <PageHeader
        eyebrow="Your space"
        title={`Library for ${viewer.profile?.full_name ?? viewer.user.email?.split('@')[0] ?? 'you'}.`}
        description="Everything here is tied to your signed-in account. If the data service is unavailable, the page reports it rather than reconstructing a list from cache."
        actions={
          <Link className="btn btn-secondary" href="/settings/preferences">
            Manage preferences
          </Link>
        }
      />

      <div className="library-stat-grid">
        <Link href="/watchlist" className="library-stat">
          <span className="library-stat-icon"><Bookmark size={18} /></span>
          <span><small>Watchlist</small><strong>{counts.watchlist ?? '—'}</strong><span>Saved titles</span></span>
          <ArrowRight size={15} />
        </Link>
        <Link href="/history" className="library-stat">
          <span className="library-stat-icon"><History size={18} /></span>
          <span><small>History</small><strong>{counts.history ?? '—'}</strong><span>Playback records</span></span>
          <ArrowRight size={15} />
        </Link>
        <Link href="/notifications" className="library-stat">
          <span className="library-stat-icon"><Sparkles size={18} /></span>
          <span><small>Unread</small><strong>{counts.notifications ?? '—'}</strong><span>Notifications</span></span>
          <ArrowRight size={15} />
        </Link>
      </div>

      {counts.unavailable && (
        <UnavailableNotice compact title="Library counts unavailable">
          Saved-item counts could not be read. No numbers have been estimated.
        </UnavailableNotice>
      )}

      {continueWatching.data.length > 0 ? (
        <Rail eyebrow="Continue" title="Pick up where you stopped" href="/history">
          {continueWatching.data.map((entry) => (
            <PosterCard
              key={entry.id}
              href={entry.content ? `/watch/${entry.content.slug}` : '/history'}
              title={entry.content?.title ?? 'Title unavailable'}
              image={entry.content?.poster_url ?? null}
              progressSeconds={entry.progress_seconds}
              durationSeconds={entry.content?.duration_seconds ?? null}
            />
          ))}
        </Rail>
      ) : (
        <div className="library-empty-note">
          <Badge tone="neutral">No continue-watching entries</Badge>
          <p>
            Playback progress is stored only from real, signed-in viewing. This build has no licensed media, so the
            section is empty by design.
          </p>
        </div>
      )}

      {watchlist.data.length > 0 && (
        <Rail eyebrow="Saved" title="Your watchlist" href="/watchlist">
          {watchlist.data.map((entry) => (
            <PosterCard
              key={entry.id}
              href={entry.content ? `/watch/${entry.content.slug}` : '/watchlist'}
              title={entry.content?.title ?? 'Title unavailable'}
              image={entry.content?.poster_url ?? null}
            />
          ))}
        </Rail>
      )}

      {history.data.length > 0 && (
        <Rail eyebrow="Recent" title="Watch history" href="/history">
          {history.data.map((entry) => (
            <PosterCard
              key={entry.id}
              href={entry.content ? `/watch/${entry.content.slug}` : '/history'}
              title={entry.content?.title ?? 'Title unavailable'}
              image={entry.content?.poster_url ?? null}
              progressSeconds={entry.progress_seconds}
              durationSeconds={entry.content?.duration_seconds ?? null}
              badge={entry.completed ? 'Completed' : undefined}
            />
          ))}
        </Rail>
      )}

      <Link className="library-home-link" href="/home">
        <Library size={16} /> Back to Home
      </Link>
    </div>
  );
}
