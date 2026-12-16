import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, CalendarDays, ShieldCheck, Trophy } from 'lucide-react';
import { MediaUnavailable, UnavailableNotice } from '@/components/ui';
import { VideoPlayer } from '@/components/player';
import { getSportsEvent } from '@/lib/data/catalogue';
import { formatDate } from '@/lib/utils';

export const metadata: Metadata = { title: 'Sports replay' };

export default async function SportsEventPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const result = await getSportsEvent(slug);

  if (result.unavailable) {
    return (
      <div className="app-page">
        <UnavailableNotice title="Sports record unavailable">
          {result.error ?? 'This event could not be loaded.'}
        </UnavailableNotice>
        <Link className="text-link" href="/sports">
          <ArrowLeft size={14} /> Back to Sports
        </Link>
      </div>
    );
  }

  if (!result.data) notFound();
  const event = result.data;

  return (
    <div className="app-page sports-detail">
      <Link className="text-link" href="/sports">
        <ArrowLeft size={14} /> All recorded sport
      </Link>

      <div className="watch-stage">
        {event.video_url ? (
          <VideoPlayer
            src={event.video_url}
            poster={event.cover_url}
            title={event.title}
          />
        ) : (
          <MediaUnavailable
            title="No replay asset is attached"
            description="This event has a published record but no playable recorded video. Zimflix does not present a scoreboard or still image as a replay."
            badge="Recorded rights · no file"
          />
        )}
      </div>

      <header className="watch-header">
        <div className="watch-labels">
          <Trophy size={14} />
          <span>{event.discipline}</span>
          <span>·</span>
          <span>{event.event_kind}</span>
          <span className="status-dot status-dot-lime" />
          <span>Rights cleared</span>
        </div>
        <h1>{event.title}</h1>
        {(event.home_team || event.away_team) && (
          <p className="watch-synopsis">
            {event.home_team ?? 'TBC'} vs {event.away_team ?? 'TBC'}
          </p>
        )}
        <p className="watch-meta">
          <CalendarDays size={14} /> {formatDate(event.event_date) ?? 'Event date not published'}
        </p>
        {event.description && <p className="watch-synopsis">{event.description}</p>}
        <div className="watch-side-card">
          <ShieldCheck size={17} />
          <h2>Recorded rights</h2>
          <p>
            This is a recorded event with a cleared rights status. Availability can still depend on territory and
            delivery configuration.
          </p>
          <Link className="text-link" href="/copyright">
            Report a rights issue
          </Link>
        </div>
      </header>
    </div>
  );
}
