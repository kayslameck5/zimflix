import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, CalendarDays, ShieldAlert, Trophy } from 'lucide-react';
import { Artwork } from '@/components/media';
import { Badge, EmptyState, PageHeader, UnavailableNotice } from '@/components/ui';
import { listSports } from '@/lib/data/catalogue';
import { formatDate } from '@/lib/utils';

export const metadata: Metadata = { title: 'Sports' };

const filters = [
  { value: '', label: 'All recorded' },
  { value: 'highlight', label: 'Highlights' },
  { value: 'replay', label: 'Replays' },
  { value: 'interview', label: 'Interviews' },
  { value: 'analysis', label: 'Analysis' },
  { value: 'documentary', label: 'Documentaries' },
];

export default async function SportsPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const params = await searchParams;
  const type = filters.some((filter) => filter.value === params.type) ? params.type : '';
  const result = await listSports({ kind: type || undefined });

  return (
    <div className="app-page">
      <PageHeader
        eyebrow="Zimflix Sports"
        title="Recorded moments. Replay. Analysis."
        description="Recorded highlights, replays, interviews, analysis and sport documentaries with a cleared rights record."
        actions={
          <Link className="btn btn-secondary" href="/platform#sports">
            Rights position <ArrowRight size={14} />
          </Link>
        }
      />

      <div className="filter-bar">
        <span className="filter-label">
          <Trophy size={14} /> Format
        </span>
        <div className="filter-chips">
          {filters.map((filter) => (
            <Link
              key={filter.label}
              href={filter.value ? `/sports?type=${filter.value}` : '/sports'}
              className={`chip ${type === filter.value ? 'chip-active' : ''}`}
              aria-current={type === filter.value ? 'page' : undefined}
            >
              {filter.label}
            </Link>
          ))}
        </div>
        <span className="filter-result">{result.data.length} record{result.data.length === 1 ? '' : 's'}</span>
      </div>

      {result.unavailable && (
        <UnavailableNotice title="Sports catalogue unavailable">
          {result.error ?? 'The catalogue service is not connected, so no recorded sports events can be read.'}
        </UnavailableNotice>
      )}

      {result.data.length > 0 ? (
        <div className="sports-grid">
          {result.data.map((event) => (
            <Link href={`/sports/${event.slug}`} className="sport-card" key={event.id}>
              <Artwork image={event.cover_url} title={event.title} kind="wide" />
              <div className="sport-card-copy">
                <span className="sport-discipline">{event.discipline} · {event.event_kind}</span>
                <h2>{event.title}</h2>
                {(event.home_team || event.away_team) && (
                  <p>
                    {event.home_team ?? 'TBC'} vs {event.away_team ?? 'TBC'}
                  </p>
                )}
                <span className="sport-date">
                  <CalendarDays size={12} /> {formatDate(event.event_date) ?? 'Event date not published'}
                </span>
                <Badge tone="green">Rights cleared</Badge>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<Trophy size={28} />}
          eyebrow={result.unavailable ? 'Service unavailable' : 'No recorded events'}
          title={result.unavailable ? 'The sports shelf is offline.' : 'No cleared recordings published.'}
          description="Recorded highlights, replays, interviews, analysis and documentary with cleared recorded-rights status."
          action={
            <Link className="btn btn-secondary" href="/platform#sports">
              <ShieldAlert size={14} /> Read the recorded-rights plan
            </Link>
          }
        />
      )}

      <p className="app-footnote">
        Recorded highlights, replays, interviews, analysis and documentary. Event dates and team names appear when
        present on a published catalogue record.
      </p>
    </div>
  );
}
