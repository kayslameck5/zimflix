import Link from 'next/link';
import type { ReactNode } from 'react';
import { ArrowRight, Clock3, Play } from 'lucide-react';
import { formatMinutes } from '@/lib/utils';

export function Artwork({
  image,
  title,
  kind = 'title',
  className,
}: {
  image: string | null;
  title: string;
  kind?: 'title' | 'square' | 'wide' | 'portrait';
  className?: string;
}) {
  return (
    <span className={`artwork artwork-${kind} ${className ?? ''}`}>
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt="" loading="lazy" decoding="async" />
      ) : (
        <span className="artwork-fallback" aria-hidden="true">
          <span className="artwork-initial">{title.slice(0, 1).toUpperCase()}</span>
          <span className="artwork-lines" />
        </span>
      )}
      <span className="artwork-play" aria-hidden="true">
        <Play size={14} fill="currentColor" />
      </span>
    </span>
  );
}

export function PosterCard({
  href,
  title,
  subtitle,
  meta,
  image,
  badge,
  durationSeconds,
  progressSeconds,
  kind = 'title',
  priority = false,
}: {
  href: string;
  title: string;
  subtitle?: string | null;
  meta?: ReactNode;
  image: string | null;
  badge?: string;
  durationSeconds?: number | null;
  progressSeconds?: number | null;
  kind?: 'title' | 'square' | 'wide' | 'portrait';
  priority?: boolean;
}) {
  const duration = formatMinutes(durationSeconds);
  const progress =
    progressSeconds && durationSeconds && durationSeconds > 0
      ? Math.min(100, Math.round((progressSeconds / durationSeconds) * 100))
      : null;

  return (
    <Link href={href} className="poster-card">
      <span className="poster-card-media">
        <Artwork image={image} title={title} kind={kind} />
        {badge && <span className="poster-badge">{badge}</span>}
        {progress !== null && (
          <span className="poster-progress" aria-label={`${progress}% watched`}>
            <span style={{ width: `${progress}%` }} />
          </span>
        )}
      </span>
      <span className="poster-card-body">
        <strong>{title}</strong>
        {subtitle && <span className="poster-subtitle">{subtitle}</span>}
        <span className="poster-meta">
          {duration && (
            <span>
              <Clock3 size={11} /> {duration}
            </span>
          )}
          {meta}
        </span>
      </span>
      {priority && <span className="sr-only">Featured</span>}
    </Link>
  );
}

export function Rail({
  title,
  eyebrow,
  href,
  linkLabel = 'See all',
  children,
}: {
  title: string;
  eyebrow?: string;
  href?: string;
  linkLabel?: string;
  children: ReactNode;
}) {
  return (
    <section className="rail">
      <div className="rail-head">
        <div>
          {eyebrow && <span className="eyebrow">{eyebrow}</span>}
          <h2>{title}</h2>
        </div>
        {href && (
          <Link className="rail-link" href={href}>
            {linkLabel} <ArrowRight size={14} />
          </Link>
        )}
      </div>
      <div className="rail-scroll">{children}</div>
    </section>
  );
}

export function formatMeta(...values: Array<string | number | null | undefined>) {
  return values.filter(Boolean).join(' · ');
}
