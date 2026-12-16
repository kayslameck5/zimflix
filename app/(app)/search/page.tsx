import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, SearchX } from 'lucide-react';
import { Artwork } from '@/components/media';
import { SearchClient } from '@/components/search-client';
import { Badge, EmptyState, PageHeader, UnavailableNotice } from '@/components/ui';
import { searchCatalogue } from '@/lib/data/search';
import { searchCategories } from '@/lib/site';
import { cn } from '@/lib/utils';

export const metadata: Metadata = { title: 'Search' };

const typeLabels: Record<string, string> = {
  film: 'Film',
  series: 'Series',
  shorts: 'Short',
  creators: 'Creator',
  education: 'Study',
  music: 'Music',
  podcasts: 'Voices',
  sports: 'Sport',
  products: 'Market',
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const params = await searchParams;
  const query = (params.q ?? '').trim().slice(0, 80);
  const category = searchCategories.some((item) => item.value === params.category)
    ? (params.category as string)
    : 'all';
  const results = query ? await searchCatalogue(query, category) : null;

  return (
    <div className="app-page">
      <PageHeader
        eyebrow="Search"
        title="Find the work, not an approximation."
        description="Search reads published catalogue records, creator profiles, lessons, tracks, podcasts, sports events and market products. It never invents a result to fill the page."
      />

      <SearchClient initialQuery={query} />

      {query && (
        <div className="filter-bar">
          <span className="filter-label">Filter</span>
          <div className="filter-chips">
            {searchCategories.map((item) => (
              <Link
                key={item.value}
                href={`/search?q=${encodeURIComponent(query)}${item.value === 'all' ? '' : `&category=${item.value}`}`}
                className={cn('chip', category === item.value && 'chip-active')}
                aria-current={category === item.value ? 'page' : undefined}
              >
                {item.label}
                {results?.counts[item.value as keyof typeof results.counts]
                  ? ` · ${results.counts[item.value as keyof typeof results.counts]}`
                  : ''}
              </Link>
            ))}
          </div>
          <span className="filter-result">
            {results ? `${results.data.length} result${results.data.length === 1 ? '' : 's'}` : ''}
          </span>
        </div>
      )}

      {results?.unavailable && (
        <UnavailableNotice title="Search service unavailable">
          {results.error ??
            'The catalogue search endpoint cannot be reached. No results are being fabricated or cached from another source.'}
        </UnavailableNotice>
      )}

      {results?.error && !results.unavailable && (
        <UnavailableNotice title="Search could not complete">{results.error}</UnavailableNotice>
      )}

      {results && results.data.length > 0 && (
        <div className="search-results" role="list">
          {results.data.map((result) => (
            <Link href={result.href} className="search-result" key={result.id} role="listitem">
              <Artwork image={result.image} title={result.title} kind="square" />
              <span className="search-result-copy">
                <span className="search-result-type">{typeLabels[result.type] ?? result.type}</span>
                <strong>{result.title}</strong>
                {result.subtitle && <span className="search-result-subtitle">{result.subtitle}</span>}
                {result.meta && <span className="search-result-meta">{result.meta}</span>}
              </span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          ))}
        </div>
      )}

      {results && !results.unavailable && results.data.length === 0 && !results.error && (
        <EmptyState
          icon={<SearchX size={28} />}
          eyebrow="No records found"
          title={`Nothing published matches “${query}”.`}
          description="Try a shorter phrase, a creator or subject name, or remove the category filter. If the catalogue is empty, this result is accurate rather than an error."
          action={
            <Link className="btn btn-secondary" href="/browse">
              Browse all formats
            </Link>
          }
        />
      )}

      {!query && (
        <div className="search-start-grid">
          <article>
            <Badge tone="gold">Search scope</Badge>
            <h2>What can be searched</h2>
            <ul className="check-list">
              <li>Published film, series, documentary, comedy and short records.</li>
              <li>Creator profiles by name or username, where profiles are published.</li>
              <li>Study lessons by title, subject, curriculum and qualification.</li>
              <li>Artists and tracks, podcasts and episodes, recorded sport, and active market products.</li>
            </ul>
          </article>
          <article>
            <Badge tone="neutral">Unavailable until connected</Badge>
            <h2>Why the page may return nothing</h2>
            <p>
              The search service is implemented against the Supabase catalogue schema. The project is inactive, so no
              query can return records. The page reports that state explicitly instead of displaying demo results.
            </p>
            <Link className="text-link" href="/help">
              Read the help centre <ArrowRight size={13} />
            </Link>
          </article>
        </div>
      )}
    </div>
  );
}
