import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Bookmark, Compass } from 'lucide-react';
import { Artwork, formatMeta } from '@/components/media';
import { SaveButton } from '@/components/interactions';
import { AccessNotice, Badge, EmptyState, PageHeader, UnavailableNotice } from '@/components/ui';
import { getViewer } from '@/lib/auth/viewer';
import { getWatchlist } from '@/lib/data/catalogue';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { formatDate } from '@/lib/utils';

export const metadata: Metadata = { title: 'Watchlist' };

export default async function WatchlistPage() {
  const viewer = await getViewer();

  if (!viewer.user) {
    return (
      <div className="app-page">
        <PageHeader
          eyebrow="Your space"
          title="Watchlist"
          description="A watchlist belongs to a signed-in account. No browser-local stand-in is used."
        />
        <AccessNotice
          title={isSupabaseConfigured ? 'Sign in to open your watchlist' : 'Accounts are not connected'}
          description={
            isSupabaseConfigured
              ? 'Saved titles are private to your account and protected by row-level security. Sign in to view or change them.'
              : 'The watchlist service is unavailable because the Supabase project is not connected. No sample saved titles are shown.'
          }
          href={isSupabaseConfigured ? '/login?next=/watchlist' : '/help'}
          label={isSupabaseConfigured ? 'Sign in' : 'Read setup status'}
        />
      </div>
    );
  }

  const result = await getWatchlist(viewer.user.id);

  return (
    <div className="app-page">
      <PageHeader
        eyebrow="Your space"
        title="Watchlist"
        description="Titles you have saved. Removing a title is immediate; the list is read from your account on every load."
        actions={
          <Link className="btn btn-secondary" href="/browse">
            <Compass size={15} /> Find something
          </Link>
        }
      />

      {result.unavailable && (
        <UnavailableNotice title="Watchlist unavailable">
          {result.error ?? 'Your saved titles could not be read from the account service. No cached or example list is shown.'}
        </UnavailableNotice>
      )}

      {result.error && !result.unavailable && (
        <UnavailableNotice title="Watchlist query failed">
          {result.error} — this is a live read failure, not an empty watchlist.
        </UnavailableNotice>
      )}

      {result.data.length > 0 ? (
        <>
          <div className="collection-summary">
            <span>
              <Bookmark size={14} /> {result.data.length} saved title{result.data.length === 1 ? '' : 's'}
            </span>
            <span>Newest first</span>
          </div>
          <div className="collection-grid">
            {result.data.map((entry) => {
              const content = entry.content;
              return (
                <article className="collection-card" key={entry.id}>
                  <Link
                    className="collection-media"
                    href={content ? `/watch/${content.slug}` : '/watchlist'}
                    aria-label={content ? `Open ${content.title}` : 'Saved record unavailable'}
                  >
                    <Artwork
                      image={content?.poster_url ?? null}
                      title={content?.title ?? 'Unavailable'}
                      kind="wide"
                    />
                  </Link>
                  <div className="collection-copy">
                    {content ? (
                      <>
                        <Badge tone={content.kind === 'short' ? 'lime' : 'neutral'}>
                          {content.kind.replace('_', ' ')}
                        </Badge>
                        <Link href={`/watch/${content.slug}`}>
                          <h2>{content.title}</h2>
                        </Link>
                        <p className="collection-meta">
                          {formatMeta(content.release_year, content.maturity_rating, content.primary_language)}
                        </p>
                        {content.synopsis && <p className="collection-synopsis">{content.synopsis}</p>}
                        <p className="collection-date">Saved {formatDate(entry.created_at)}</p>
                        <div className="collection-actions">
                          <SaveButton contentId={content.id} initialActive signedIn compact />
                          <Link className="btn btn-secondary btn-sm" href={`/watch/${content.slug}`}>
                            Open <ArrowRight size={13} />
                          </Link>
                        </div>
                      </>
                    ) : (
                      <>
                        <Badge tone="red">Unavailable record</Badge>
                        <h2>This saved title is not published.</h2>
                        <p className="collection-synopsis">
                          The saved row still exists, but its catalogue record could not be read. It is not substituted
                          with another title.
                        </p>
                        <p className="collection-date">Saved {formatDate(entry.created_at)}</p>
                        <SaveButton contentId={entry.content_id} initialActive signedIn compact />
                      </>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </>
      ) : (
        !result.unavailable && (
          <EmptyState
            icon={<Bookmark size={28} />}
            eyebrow="Nothing saved yet"
            title="Your watchlist is empty."
            description="When you save a title from its watch page, it appears here. This list is stored in your account, not invented from browsing history."
            action={
              <Link className="btn btn-primary" href="/browse">
                Browse catalogue <ArrowRight size={14} />
              </Link>
            }
            secondaryAction={
              <Link className="btn btn-secondary" href="/library">
                Open library
              </Link>
            }
          />
        )
      )}
    </div>
  );
}
