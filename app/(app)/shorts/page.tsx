import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Clapperboard, Smartphone } from 'lucide-react';
import { Artwork } from '@/components/media';
import { LikeButton, ShareButton } from '@/components/interactions';
import { EmptyState, PageHeader, UnavailableNotice } from '@/components/ui';
import { getViewer } from '@/lib/auth/viewer';
import { listContent } from '@/lib/data/catalogue';

export const metadata: Metadata = { title: 'Shorts' };

export default async function ShortsPage() {
  const viewer = await getViewer();
  const result = await listContent({ kind: 'short', limit: 30 });

  return (
    <div className="app-page shorts-page">
      <PageHeader
        eyebrow="Shorts"
        title="Quick watches, clearly credited."
        description="Short stories, music, comedy, sport moments and creator updates. Discover, save, share and follow creators."
        actions={
          <Link className="btn btn-secondary" href="/creator">
            <Clapperboard size={15} /> Creator studio
          </Link>
        }
      />

      {result.unavailable && (
        <UnavailableNotice title="Shorts service unavailable">
          {result.error ?? 'The catalogue cannot be reached, so no short records are being shown.'}
        </UnavailableNotice>
      )}

      {result.data.length > 0 ? (
        <div className="shorts-feed">
          {result.data.map((short) => (
            <article className="short-card" key={short.id}>
              <Link href={`/watch/${short.slug}`} className="short-card-media" aria-label={`Open ${short.title}`}>
                <Artwork image={short.poster_url} title={short.title} kind="portrait" />
                {short.duration_seconds ? (
                  <span className="short-duration">{Math.max(1, Math.round(short.duration_seconds))}s</span>
                ) : null}
              </Link>
              <div className="short-card-copy">
                <Link href={`/watch/${short.slug}`}>
                  <h2>{short.title}</h2>
                </Link>
                {short.synopsis && <p>{short.synopsis}</p>}
                <span className="short-meta-line">
                  {short.primary_language ?? 'Language not set'} · {short.release_year ?? 'Year not set'}
                </span>
                <div className="short-actions">
                  <LikeButton targetId={short.id} signedIn={Boolean(viewer.user)} />
                  <ShareButton title={short.title} path={`/watch/${short.slug}`} />
                  <Link className="short-action" href={`/watch/${short.slug}`}>
                    <Smartphone size={17} /> <span>Open</span>
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<Smartphone size={28} />}
          eyebrow={result.unavailable ? 'Service unavailable' : 'No published shorts'}
          title={result.unavailable ? 'Shorts unavailable.' : 'New shorts coming in.'}
          description="Discover short stories, music, comedy, sport moments and creator updates."
          action={
            <Link className="btn btn-primary" href="/browse">
              Browse long-form shell <ArrowRight size={14} />
            </Link>
          }
          secondaryAction={
            <Link className="btn btn-secondary" href="/creators">
              Creator proposition
            </Link>
          }
        />
      )}

      <div className="app-footnote-block">
        <strong>Shorts</strong>
        <p>Discover creator videos, share links, save titles and follow creators.</p>
      </div>
    </div>
  );
}
