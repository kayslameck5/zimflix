import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Compass, Filter, Search } from 'lucide-react';
import { EmptyState, PageHeader, UnavailableNotice } from '@/components/ui';
import { PosterCard } from '@/components/media';
import { ContentPosterGrid } from '@/components/discovery/content-poster-grid';
import { MovieSection } from '@/components/discovery/movie-section';
import { availableResearchEntries, researchFilms } from '@/lib/content/research-pack';
import { listContent } from '@/lib/data/catalogue';
import { contentKinds, statusLabels } from '@/lib/site';
import { cn } from '@/lib/utils';

export const metadata: Metadata = { title: 'Browse' };

export default async function BrowsePage({
  searchParams,
}: {
  searchParams: Promise<{ kind?: string; q?: string }>;
}) {
  const params = await searchParams;
  const kind = contentKinds.some((item) => item.value === params.kind) ? params.kind : 'all';
  const result = await listContent({ kind, query: params.q?.slice(0, 80) });

  return (
    <div className="app-page">
      <PageHeader
        eyebrow="Browse"
        title="The catalogue, with its real status attached."
        description="Every title shown here is a published, rights-cleared catalogue record. Filter by format or search for a title."
        actions={
          <Link className="btn btn-secondary" href="/search">
            <Search size={15} /> Search catalogue
          </Link>
        }
      />

      <div className="filter-bar">
        <span className="filter-label">
          <Filter size={14} /> Format
        </span>
        <div className="filter-chips">
          {contentKinds.map((item) => (
            <Link
              key={item.value}
              href={item.value === 'all' ? '/browse' : `/browse?kind=${item.value}`}
              className={cn('chip', kind === item.value && 'chip-active')}
              aria-current={kind === item.value ? 'page' : undefined}
            >
              {item.label}
            </Link>
          ))}
        </div>
        <span className="filter-result">{result.data.length} record{result.data.length === 1 ? '' : 's'}</span>
      </div>

      {result.unavailable && (
        <UnavailableNotice title="Catalogue service unavailable">
          {result.error ??
            'The catalogue database is not connected, so no published records can be read.'}
        </UnavailableNotice>
      )}

      {result.error && !result.unavailable && (
        <UnavailableNotice title="Catalogue query failed">
          {result.error} — this is a live query failure, not an empty catalogue.
        </UnavailableNotice>
      )}

      {result.data.length > 0 ? (
        <div className="poster-grid">
          {result.data.map((item) => (
            <PosterCard
              key={item.id}
              href={`/watch/${item.slug}`}
              title={item.title}
              subtitle={item.synopsis}
              image={item.poster_url}
              durationSeconds={item.duration_seconds}
              badge={item.is_featured ? 'Featured' : item.kind.replace('_', ' ')}
              meta={
                <>
                  {item.release_year && <span>{item.release_year}</span>}
                  {item.maturity_rating && <span>{item.maturity_rating}</span>}
                </>
              }
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<Compass size={28} />}
          eyebrow={result.unavailable ? statusLabels.blocked : 'Catalogue empty'}
          title={result.unavailable ? 'Browse is ready. The catalogue is not.' : 'No published titles match this view.'}
          description={
            result.unavailable
              ? 'The browse interface, filters and title routing are implemented. They require published catalogue rows and licensed poster artwork before anything can be shown.'
              : 'Once the catalogue team publishes a title in this format, it will appear here. Try a different format or clear the filter.'
          }
          action={
            <Link className="btn btn-primary" href="/search">
              Search instead <ArrowRight size={14} />
            </Link>
          }
          secondaryAction={
            <Link className="btn btn-secondary" href="/platform">
              Platform status
            </Link>
          }
        />
      )}

      <section
        className="discovery-section"
        id="research-catalogue"
        aria-labelledby="research-catalogue-title"
      >
        <div className="discovery-section-head">
          <div>
            <span className="eyebrow">Visual research pack</span>
            <h2 id="research-catalogue-title">Zimbabwean screen &amp; talent</h2>
            <p>
              Poster and portrait previews supplied in the research pack. Only pack-provided
              metadata is shown; rights clearance is pending and nothing here is playable.
            </p>
          </div>
        </div>

        <MovieSection eyebrow="Film spotlight" title="Featured films" items={researchFilms} />

        <ContentPosterGrid entries={availableResearchEntries} />
      </section>

    </div>
  );
}
