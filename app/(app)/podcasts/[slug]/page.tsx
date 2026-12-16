import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Clock3, Mic2 } from 'lucide-react';
import { Artwork } from '@/components/media';
import { AudioPlayer } from '@/components/player';
import { Badge, EmptyState, UnavailableNotice } from '@/components/ui';
import { getPodcast, listPodcastEpisodes } from '@/lib/data/catalogue';
import { formatDuration } from '@/lib/utils';

export const metadata: Metadata = { title: 'Podcast' };

export default async function PodcastPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const podcastResult = await getPodcast(slug);

  if (podcastResult.unavailable) {
    return (
      <div className="app-page">
        <UnavailableNotice title="Podcast unavailable">
          {podcastResult.error ?? 'The podcast record could not be loaded.'}
        </UnavailableNotice>
        <Link className="text-link" href="/podcasts">
          <ArrowLeft size={14} /> Back to Voices
        </Link>
      </div>
    );
  }

  if (!podcastResult.data) notFound();
  const podcast = podcastResult.data;
  const episodes = await listPodcastEpisodes(podcast.id);

  return (
    <div className="app-page podcast-detail">
      <Link className="text-link" href="/podcasts">
        <ArrowLeft size={14} /> All podcasts
      </Link>

      <header className="podcast-detail-head">
        <div className="podcast-detail-art">
          <Artwork image={podcast.cover_url} title={podcast.title} kind="square" />
        </div>
        <div>
          <Badge tone="gold">{podcast.category ?? 'Zimflix Voices'}</Badge>
          <h1>{podcast.title}</h1>
          <p className="watch-meta">Hosted by {podcast.host_name}</p>
          {podcast.description && <p className="watch-synopsis">{podcast.description}</p>}
        </div>
      </header>

      <section className="episode-list">
        <div className="episode-list-head">
          <h2>Episodes</h2>
          <span>
            {episodes.data.length} published · {episodes.unavailable ? 'service unavailable' : 'real records'}
          </span>
        </div>

        {episodes.unavailable && (
          <UnavailableNotice compact title="Episode list unavailable">
            {episodes.error ?? 'The episode records could not be read.'}
          </UnavailableNotice>
        )}

        {episodes.data.length > 0 ? (
          episodes.data.map((episode) => (
            <article className="podcast-episode" key={episode.id}>
              <div className="podcast-episode-head">
                <span className="episode-number">Episode {episode.episode_number}</span>
                <h3>{episode.title}</h3>
                {episode.duration_seconds && (
                  <span className="podcast-episode-duration">
                    <Clock3 size={12} /> {formatDuration(episode.duration_seconds)}
                  </span>
                )}
              </div>
              {episode.description && <p>{episode.description}</p>}
              {episode.audio_url ? (
                <AudioPlayer
                  src={episode.audio_url}
                  title={episode.title}
                  subtitle={podcast.title}
                  artwork={podcast.cover_url}
                />
              ) : (
                <p className="episode-unavailable">
                  <Mic2 size={14} /> No audio file is attached to this episode. Playback is not simulated.
                </p>
              )}
            </article>
          ))
        ) : (
          !episodes.unavailable && (
            <EmptyState
              icon={<Mic2 size={26} />}
              eyebrow="No episodes"
              title="This series has no published episodes."
              description="The series record exists, but no episode has been published with a cleared audio asset."
            />
          )
        )}
      </section>
    </div>
  );
}
