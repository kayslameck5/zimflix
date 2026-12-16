import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Mic2, Radio } from 'lucide-react';
import { Artwork } from '@/components/media';
import { EmptyState, PageHeader, UnavailableNotice } from '@/components/ui';
import { listPodcasts } from '@/lib/data/catalogue';

export const metadata: Metadata = { title: 'Voices' };

export default async function PodcastsPage() {
  const result = await listPodcasts();

  return (
    <div className="app-page">
      <PageHeader
        eyebrow="Zimflix Voices"
        title="Conversations worth staying with."
        description="Podcasts and long-form audio from Zimbabwe and the diaspora. A series is listed only when it has been published and its episodes are attached."
        actions={
          <Link className="btn btn-secondary" href="/platform#voices">
            Platform position <ArrowRight size={14} />
          </Link>
        }
      />

      {result.unavailable && (
        <UnavailableNotice title="Podcast catalogue unavailable">
          {result.error ?? 'The catalogue service is not connected, so no podcast records can be read.'}
        </UnavailableNotice>
      )}

      {result.data.length > 0 ? (
        <div className="podcast-grid">
          {result.data.map((podcast) => (
            <Link href={`/podcasts/${podcast.slug}`} className="podcast-card" key={podcast.id}>
              <Artwork image={podcast.cover_url} title={podcast.title} kind="square" />
              <span className="podcast-card-copy">
                <span className="eyebrow">{podcast.category ?? 'Voices'}</span>
                <strong>{podcast.title}</strong>
                <span>Hosted by {podcast.host_name}</span>
                {podcast.description && <p>{podcast.description}</p>}
              </span>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<Mic2 size={28} />}
          eyebrow={result.unavailable ? 'Service unavailable' : 'Catalogue empty'}
          title={result.unavailable ? 'Voices is ready for a catalogue.' : 'No podcast series published.'}
          description="Podcast pages and an audio player are implemented. They require published series, cleared episode audio and storage delivery before anything can be played."
          action={
            <Link className="btn btn-secondary" href="/platform#voices">
              <Radio size={14} /> Read the plan
            </Link>
          }
        />
      )}
    </div>
  );
}
