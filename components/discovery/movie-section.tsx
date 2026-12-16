import type { ReactNode } from 'react';
import type { AvailableResearchEntry } from '@/lib/content/research-pack';
import { MovieCarousel } from '@/components/discovery/movie-carousel';

function headingId(title: string) {
  return `discovery-${title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')}`;
}

export function MovieSection({
  eyebrow,
  title,
  description,
  items,
  action,
  note,
  className,
}: {
  eyebrow?: string;
  title: string;
  description?: ReactNode;
  items: AvailableResearchEntry[];
  action?: ReactNode;
  note?: ReactNode;
  className?: string;
}) {
  if (items.length === 0) return null;
  const id = headingId(title);

  return (
    <section className={`discovery-section ${className ?? ''}`} aria-labelledby={id}>
      <div className="discovery-section-head">
        <div>
          {eyebrow ? <span className="eyebrow">{eyebrow}</span> : null}
          <h2 id={id}>{title}</h2>
          {description ? <p>{description}</p> : null}
        </div>
        {action ? <div className="discovery-section-action">{action}</div> : null}
      </div>
      <MovieCarousel label={title} items={items} />
      {note ? <p className="discovery-note">{note}</p> : null}
    </section>
  );
}
