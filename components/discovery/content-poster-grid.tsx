'use client';

import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import type { AvailableResearchEntry } from '@/lib/content/research-pack';

type CatalogueFilter = 'all' | 'film' | 'talent';

const filterLabels: Record<CatalogueFilter, string> = {
  all: 'All',
  film: 'Films',
  talent: 'Talent',
};

export function ContentPosterGrid({
  entries,
  searchable = true,
  filterable = true,
  emptyMessage = 'No entries match that search.',
}: {
  entries: AvailableResearchEntry[];
  searchable?: boolean;
  filterable?: boolean;
  emptyMessage?: string;
}) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<CatalogueFilter>('all');

  const counts = useMemo(
    () => ({
      all: entries.length,
      film: entries.filter((entry) => entry.kind === 'film').length,
      talent: entries.filter((entry) => entry.kind === 'talent').length,
    }),
    [entries],
  );

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return entries.filter((entry) => {
      if (filter !== 'all' && entry.kind !== filter) return false;
      if (!needle) return true;
      return (
        entry.name.toLowerCase().includes(needle) ||
        entry.category.toLowerCase().includes(needle)
      );
    });
  }, [entries, filter, query]);

  return (
    <div className="content-poster-grid-wrap">
      {(searchable || filterable) && (
        <div className="content-poster-toolbar">
          {filterable ? (
            <div className="content-poster-filters" role="group" aria-label="Filter research catalogue">
              {(Object.keys(filterLabels) as CatalogueFilter[]).map((value) => (
                <button
                  key={value}
                  type="button"
                  className={`chip ${filter === value ? 'chip-active' : ''}`}
                  aria-pressed={filter === value}
                  onClick={() => setFilter(value)}
                >
                  {filterLabels[value]}
                  <span>{counts[value]}</span>
                </button>
              ))}
            </div>
          ) : null}

          {searchable ? (
            <label className="content-poster-search">
              <Search size={15} aria-hidden="true" />
              <span className="sr-only">Search research catalogue</span>
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search films or talent"
              />
            </label>
          ) : null}
        </div>
      )}

      <p className="content-poster-count" role="status">
        {visible.length} of {entries.length} entries
      </p>

      {visible.length > 0 ? (
        <ul className="content-poster-grid">
          {visible.map((entry) => (
            <li key={entry.id}>
              <article className="content-poster">
                <div className="content-poster-media">
                  <span
                    className="content-poster-backdrop"
                    style={{ backgroundImage: `url(${entry.imagePath})` }}
                    aria-hidden="true"
                  />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={entry.imagePath}
                    alt={entry.imageAlt}
                    width={entry.imageWidth ?? undefined}
                    height={entry.imageHeight ?? undefined}
                    loading="lazy"
                    decoding="async"
                  />
                  <span className="movie-card-badge">
                    {entry.kind === 'film' ? 'Film' : entry.category}
                  </span>
                </div>
                <div className="content-poster-body">
                  <strong>{entry.name}</strong>
                  <span>{entry.category}</span>
                </div>
              </article>
            </li>
          ))}
        </ul>
      ) : (
        <p className="content-poster-empty">{emptyMessage}</p>
      )}
    </div>
  );
}
