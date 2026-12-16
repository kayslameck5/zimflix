import type { AvailableResearchEntry } from '@/lib/content/research-pack';
import { CarouselShell } from '@/components/discovery/carousel-shell';

export function CelebritySpotlight({
  entries,
  eyebrow = 'Faces of Zimbabwean entertainment',
  title = 'Talent spotlight',
  description,
}: {
  entries: AvailableResearchEntry[];
  eyebrow?: string;
  title?: string;
  description?: string;
}) {
  const talent = entries.filter((entry) => entry.kind === 'talent');
  if (talent.length === 0) return null;

  return (
    <section className="discovery-section" aria-labelledby="celebrity-spotlight">
      <div className="discovery-section-head">
        <div>
          <span className="eyebrow">{eyebrow}</span>
          <h2 id="celebrity-spotlight">{title}</h2>
          {description ? <p>{description}</p> : null}
        </div>
      </div>
      <CarouselShell label={title} className="celebrity-carousel">
        {talent.map((entry) => (
          <li key={entry.id} className="discovery-item">
            <article className="celebrity-card">
              <div className="celebrity-card-media">
                <span
                  className="celebrity-card-backdrop"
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
                <span className="movie-card-badge">{entry.category}</span>
              </div>
              <div className="movie-card-body">
                <strong>{entry.name}</strong>
                <span>Entertainment talent</span>
              </div>
            </article>
          </li>
        ))}
      </CarouselShell>
    </section>
  );
}
