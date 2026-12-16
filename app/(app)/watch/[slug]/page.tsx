import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  CalendarDays,
  Captions as CaptionsIcon,
  Clock3,
  Flag,
  Globe2,
  Layers,
  ShieldCheck,
} from 'lucide-react';
import { Badge, EmptyState, MediaUnavailable, UnavailableNotice } from '@/components/ui';
import { PosterCard, Rail, formatMeta } from '@/components/media';
import { CopyLinkButton, SaveButton, ShareButton } from '@/components/interactions';
import { WatchExperience } from '@/components/watch-experience';
import { getViewer } from '@/lib/auth/viewer';
import { getContent, isInWatchlist, listRelatedContent } from '@/lib/data/catalogue';
import { formatDuration, formatMinutes } from '@/lib/utils';

export const metadata: Metadata = { title: 'Watch' };

export default async function WatchPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ episode?: string }>;
}) {
  const { slug } = await params;
  const { episode: episodeId } = await searchParams;
  const viewer = await getViewer();
  const result = await getContent(slug);

  if (result.unavailable) {
    return (
      <div className="app-page">
        <UnavailableNotice title="Catalogue unavailable">
          {result.error ?? 'The title cannot be loaded because the catalogue service is not connected.'}
        </UnavailableNotice>
        <EmptyState
          eyebrow="No playback"
          title="This title cannot be checked yet."
          description="The watch route only renders a record read from the catalogue. It will not guess a title from the URL or play an unlicensed file."
          action={
            <Link className="btn btn-secondary" href="/browse">
              Back to browse
            </Link>
          }
        />
      </div>
    );
  }

  if (!result.data) notFound();

  const { content, assets, episodes } = result.data;
  const related = await listRelatedContent(content);
  const watchlist = viewer.user
    ? await isInWatchlist(viewer.user.id, content.id)
    : { data: false, unavailable: false };

  const requestedEpisode = episodeId ? episodes.find((item) => item.id === episodeId) : null;
  const mainAsset = assets.find((asset) => asset.kind === 'hls' || asset.kind === 'video');
  const captions = assets
    .filter((asset) => asset.kind === 'caption')
    .map((asset) => ({
      src: asset.url,
      srcLang: asset.language ?? 'en',
      label: asset.label ?? asset.language ?? 'Captions',
    }));

  const playbackUrl = requestedEpisode?.asset_url ?? mainAsset?.hls_url ?? mainAsset?.url ?? null;
  const durationSeconds = requestedEpisode?.duration_seconds ?? content.duration_seconds;

  return (
    <div className="app-page watch-page">
      <div className="watch-breadcrumb">
        <Link href="/browse">
          <ArrowLeft size={14} /> Browse
        </Link>
        <span>/</span>
        <span>{content.title}</span>
      </div>

      <div className="watch-layout">
        <div className="watch-main">
          <div className="watch-stage">
            {playbackUrl ? (
              <WatchExperience
                contentId={content.id}
                src={playbackUrl}
                poster={content.backdrop_url ?? content.poster_url}
                title={requestedEpisode?.title ?? content.title}
                captions={captions}
                canRecord={Boolean(viewer.user)}
              />
            ) : (
              <MediaUnavailable
                title={`${content.title} is not playable yet`}
                description={
                  mainAsset
                    ? 'A media record exists but it is not in a ready, playable state. The player will not attempt to stream an unprocessed asset.'
                    : 'No licensed video or HLS asset is attached to this published record. Playback is disabled rather than simulated.'
                }
                badge="No ready media asset"
              />
            )}
          </div>

          <header className="watch-header">
            <div className="watch-title-row">
              <div>
                <div className="watch-labels">
                  <Badge tone="red">{content.kind.replace('_', ' ')}</Badge>
                  {content.status !== 'published' && <Badge tone="neutral">{content.status}</Badge>}
                  {content.is_featured && <Badge tone="gold">Featured</Badge>}
                </div>
                <h1>{content.title}</h1>
                <p className="watch-meta">
                  {formatMeta(
                    content.release_year,
                    content.maturity_rating,
                    content.primary_language,
                    formatMinutes(durationSeconds),
                  )}
                </p>
              </div>
              <div className="watch-actions">
                <SaveButton
                  contentId={content.id}
                  initialActive={Boolean(watchlist.data)}
                  signedIn={Boolean(viewer.user)}
                />
                <ShareButton title={content.title} path={`/watch/${content.slug}`} />
              </div>
            </div>
            {content.synopsis && <p className="watch-synopsis">{content.synopsis}</p>}

            <div className="watch-detail-grid">
              <div>
                {content.genres.length > 0 && (
                  <div className="watch-genres">
                    {content.genres.map((genre) => (
                      <Link key={genre} className="chip" href={`/browse?genre=${encodeURIComponent(genre)}`}>
                        {genre}
                      </Link>
                    ))}
                  </div>
                )}
                <dl className="watch-facts">
                  {content.country && (
                    <div>
                      <dt>
                        <Globe2 size={13} /> Country
                      </dt>
                      <dd>{content.country}</dd>
                    </div>
                  )}
                  {content.release_year && (
                    <div>
                      <dt>
                        <CalendarDays size={13} /> Year
                      </dt>
                      <dd>{content.release_year}</dd>
                    </div>
                  )}
                  {durationSeconds && (
                    <div>
                      <dt>
                        <Clock3 size={13} /> Runtime
                      </dt>
                      <dd>{formatDuration(durationSeconds)}</dd>
                    </div>
                  )}
                  <div>
                    <dt>
                      <CaptionsIcon size={13} /> Captions
                    </dt>
                    <dd>{captions.length ? `${captions.length} track(s) attached` : 'Not supplied'}</dd>
                  </div>
                  <div>
                    <dt>
                      <Layers size={13} /> Rights record
                    </dt>
                    <dd>{mainAsset?.status === 'ready' ? 'Ready asset attached' : 'No ready asset'}</dd>
                  </div>
                </dl>
              </div>
              <aside className="watch-side">
                <div className="watch-side-card">
                  <ShieldCheck size={17} />
                  <h2>Rights and availability</h2>
                  <p>
                    This record is marked <strong>{content.status}</strong>. A published record is not a guarantee of
                    availability in every territory. Playback requires a ready asset and an operational delivery
                    service.
                  </p>
                  <Link className="text-link" href="/copyright">
                    <Flag size={13} /> Report a rights issue
                  </Link>
                </div>
                <div className="watch-side-card">
                  <h2>Share</h2>
                  <p>Copy a link or share this title with your audience.</p>
                </div>
              </aside>
            </div>
          </header>

          {episodes.length > 0 && (
            <section className="episode-list">
              <div className="episode-list-head">
                <h2>Episodes</h2>
                <span>{episodes.length} published</span>
              </div>
              {episodes.map((episode) => {
                const isActive = episode.id === requestedEpisode?.id;
                return (
                  <Link
                    key={episode.id}
                    href={`/watch/${content.slug}?episode=${episode.id}`}
                    className={`episode-row ${isActive ? 'is-active' : ''}`}
                    aria-current={isActive ? 'true' : undefined}
                  >
                    <span className="episode-number">
                      S{episode.season_number} · E{episode.episode_number}
                    </span>
                    <span className="episode-copy">
                      <strong>{episode.title}</strong>
                      {episode.synopsis && <span>{episode.synopsis}</span>}
                    </span>
                    <span className="episode-status">
                      {episode.asset_url ? (
                        <Badge tone="green">Asset attached</Badge>
                      ) : (
                        <Badge tone="outline">No media</Badge>
                      )}
                    </span>
                  </Link>
                );
              })}
            </section>
          )}
        </div>
      </div>

      {related.data.length > 0 && (
        <Rail eyebrow="Related" title="More from the catalogue" href="/browse">
          {related.data.map((item) => (
            <PosterCard
              key={item.id}
              href={`/watch/${item.slug}`}
              title={item.title}
              image={item.poster_url}
              kind="wide"
              durationSeconds={item.duration_seconds}
              meta={item.release_year ? <span>{item.release_year}</span> : null}
            />
          ))}
        </Rail>
      )}

      <div className="watch-foot">
        <CopyLinkButton path={`/watch/${content.slug}`} />
        <Link className="text-link" href="/contact">
          Report a problem
        </Link>
      </div>
    </div>
  );
}
