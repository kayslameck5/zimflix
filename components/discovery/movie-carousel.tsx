import type { AvailableResearchEntry } from '@/lib/content/research-pack';
import { CarouselShell } from '@/components/discovery/carousel-shell';

export function MovieCard({ entry }: { entry: AvailableResearchEntry }) {
  return (
    <article className="movie-card">
      <div className="movie-card-media">
        <span
          className="movie-card-backdrop"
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
        <span className="movie-card-badge">{entry.kind === 'film' ? 'Film' : 'Talent'}</span>
      </div>
      <div className="movie-card-body">
        <strong>{entry.name}</strong>
        <span>{entry.category}</span>
      </div>
    </article>
  );
}

export function MovieCarousel({
  label,
  items,
}: {
  label: string;
  items: AvailableResearchEntry[];
}) {
  if (items.length === 0) return null;

  return (
    <CarouselShell label={label} className="movie-carousel">
      {items.map((entry) => (
        <li key={entry.id} className="discovery-item">
          <MovieCard entry={entry} />
        </li>
      ))}
    </CarouselShell>
  );
}
