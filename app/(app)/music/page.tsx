import type { Metadata } from 'next';
import Link from 'next/link';
import { BadgeCheck, Disc3, Headphones, Mic2, Music2, Play } from 'lucide-react';
import { Artwork } from '@/components/media';
import { AudioPlayer } from '@/components/player';
import { Badge, EmptyState, PageHeader, UnavailableNotice } from '@/components/ui';
import { getViewer } from '@/lib/auth/viewer';
import { listMusic } from '@/lib/data/catalogue';
import type { Album, Artist, Playlist, Track } from '@/lib/types/database';
import { formatDuration } from '@/lib/utils';

export const metadata: Metadata = { title: 'Music' };

const tabs = [
  { value: 'artists', label: 'Artists' },
  { value: 'tracks', label: 'Tracks' },
  { value: 'albums', label: 'Albums' },
  { value: 'playlists', label: 'Playlists' },
];

export default async function MusicPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const params = await searchParams;
  const type = tabs.some((tab) => tab.value === params.type) ? (params.type as string) : 'tracks';
  const viewer = await getViewer();
  const result = await listMusic(type as 'artists' | 'tracks' | 'albums' | 'playlists');
  const artists = type === 'artists' ? (result.data as Artist[]) : [];
  const tracks = type === 'tracks' ? (result.data as Track[]) : [];
  const albums = type === 'albums' ? (result.data as Album[]) : [];
  const playlists = type === 'playlists' ? (result.data as Playlist[]) : [];

  return (
    <div className="app-page">
      <PageHeader
        eyebrow="Zimflix Music"
        title="Zimbabwean sound, with the rights visible."
        description="Tracks only become playable when a cleared audio or video asset is attached. No artist, track or play count is invented to make the catalogue look complete."
        actions={
          <div className="page-action-note">
            <Headphones size={15} />
            {viewer.user ? 'Account connected' : 'Sign in for playlists'}
          </div>
        }
      />

      <div className="filter-bar">
        <span className="filter-label">
          <Music2 size={14} /> Catalogue
        </span>
        <div className="filter-chips">
          {tabs.map((tab) => (
            <Link
              key={tab.value}
              href={`/music?type=${tab.value}`}
              className={`chip ${type === tab.value ? 'chip-active' : ''}`}
              aria-current={type === tab.value ? 'page' : undefined}
            >
              {tab.label}
            </Link>
          ))}
        </div>
        <span className="filter-result">
          {result.data.length} record{result.data.length === 1 ? '' : 's'}
        </span>
      </div>

      {result.unavailable && (
        <UnavailableNotice title="Music catalogue unavailable">
          {result.error ?? 'The catalogue service is not connected, so no music records can be read.'}
        </UnavailableNotice>
      )}

      {type === 'artists' && artists.length > 0 && (
        <div className="artist-grid">
          {artists.map((artist) => (
            <article className="artist-card" key={artist.id}>
              <Artwork image={artist.image_url} title={artist.name} kind="square" />
              <div>
                <h2>
                  {artist.name} {artist.is_verified && <BadgeCheck size={15} aria-label="Verified artist" />}
                </h2>
                <p>{artist.genres.join(' · ') || 'Genre not set'}</p>
                {artist.bio && <span>{artist.bio}</span>}
              </div>
            </article>
          ))}
        </div>
      )}

      {type === 'tracks' && tracks.length > 0 && (
        <div className="track-list">
          {tracks.map((track, index) => (
            <article className="track-row" key={track.id}>
              <span className="track-index">{String(index + 1).padStart(2, '0')}</span>
              <Artwork image={track.cover_url} title={track.title} kind="square" />
              <div className="track-copy">
                <strong>{track.title}</strong>
                <span>
                  {track.genre ?? 'Genre not set'} · {formatDuration(track.duration_seconds) ?? 'Duration not set'}
                </span>
              </div>
              <Badge tone={track.rights_status === 'cleared' ? 'green' : track.rights_status === 'pending' ? 'gold' : 'red'}>
                Rights {track.rights_status}
              </Badge>
              {track.audio_url && track.rights_status === 'cleared' ? (
                <AudioPlayer
                  src={track.audio_url}
                  title={track.title}
                  subtitle={track.genre}
                  artwork={track.cover_url}
                />
              ) : (
                <span className="track-unavailable">
                  <Play size={13} /> No playable asset
                </span>
              )}
            </article>
          ))}
        </div>
      )}

      {type === 'albums' && albums.length > 0 && (
        <div className="album-grid">
          {albums.map((album) => (
            <article className="album-card" key={album.id}>
              <Artwork image={album.cover_url} title={album.title} kind="square" />
              <strong>{album.title}</strong>
              <span>
                {album.release_year ?? 'Year not set'} · {album.track_count} track{album.track_count === 1 ? '' : 's'}
              </span>
            </article>
          ))}
        </div>
      )}

      {type === 'playlists' && playlists.length > 0 && (
        <div className="album-grid">
          {playlists.map((playlist) => (
            <article className="album-card" key={playlist.id}>
              <Artwork image={playlist.cover_url} title={playlist.title} kind="square" />
              <strong>{playlist.title}</strong>
              <span>{playlist.is_public ? 'Public playlist' : 'Private playlist'}</span>
            </article>
          ))}
        </div>
      )}

      {result.data.length === 0 && (
        <EmptyState
          icon={type === 'tracks' ? <Disc3 size={28} /> : <Mic2 size={28} />}
          eyebrow={result.unavailable ? 'Service unavailable' : 'Catalogue empty'}
          title={
            result.unavailable
              ? 'Music will appear when the catalogue connects.'
              : `No ${type} have been published yet.`
          }
          description="Rights clearance and audio delivery are prerequisites for publication. This surface will not stream unlicensed tracks or invent artist entries."
          action={
            <Link className="btn btn-secondary" href="/platform#music">
              Music platform position <Play size={13} />
            </Link>
          }
        />
      )}

      <div className="app-footnote-block">
        <strong>Audio rights</strong>
        <p>
          The player only loads a source when a track record has an audio URL and a cleared rights status. Territorial
          restrictions and takedowns must be applied server-side before the catalogue is made public.
        </p>
      </div>
    </div>
  );
}
