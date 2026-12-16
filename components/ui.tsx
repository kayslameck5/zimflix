import Link from 'next/link';
import type { ReactNode } from 'react';
import { AlertCircle, ArrowRight, Info, Play, ShieldAlert } from 'lucide-react';
import { BrandMark } from '@/components/brand';

export function Eyebrow({ children }: { children: ReactNode }) {
  return <span className="eyebrow">{children}</span>;
}

export function Badge({
  children,
  tone = 'neutral',
}: {
  children: ReactNode;
  tone?: 'neutral' | 'lime' | 'gold' | 'red' | 'green' | 'outline';
}) {
  return <span className={`badge badge-${tone}`}>{children}</span>;
}

export function StatusDot({ tone = 'lime' }: { tone?: 'lime' | 'yellow' | 'red' | 'muted' }) {
  return <span className={`status-dot status-dot-${tone}`} aria-hidden="true" />;
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  compact = false,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  compact?: boolean;
}) {
  return (
    <header className={`page-header ${compact ? 'page-header-compact' : ''}`}>
      <div className="page-header-copy">
        {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
        <h1 className="page-title">{title}</h1>
        {description ? <p className="page-description">{description}</p> : null}
      </div>
      {actions ? <div className="page-actions">{actions}</div> : null}
    </header>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="section-heading">
      <div>
        {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
        <h2>{title}</h2>
        {description ? <p>{description}</p> : null}
      </div>
      {action ? <div className="section-action">{action}</div> : null}
    </div>
  );
}

export function EmptyState({
  icon,
  eyebrow = 'Nothing here yet',
  title,
  description,
  action,
  secondaryAction,
  tone = 'default',
  className,
}: {
  icon?: ReactNode;
  eyebrow?: string;
  title: ReactNode;
  description: ReactNode;
  action?: ReactNode;
  secondaryAction?: ReactNode;
  tone?: 'default' | 'forest' | 'accent';
  className?: string;
}) {
  return (
    <div className={`empty-state empty-state-${tone} ${className ?? ''}`}>
      <div className="empty-state-orbit" aria-hidden="true" />
      <div className="empty-state-icon">{icon ?? <BrandMark size={44} />}</div>
      <span className="eyebrow eyebrow-muted">{eyebrow}</span>
      <h2>{title}</h2>
      <p>{description}</p>
      {(action || secondaryAction) && (
        <div className="empty-state-actions">
          {action}
          {secondaryAction}
        </div>
      )}
    </div>
  );
}

export function UnavailableNotice({
  title = 'Unable to load',
  children,
  compact = false,
}: {
  title?: string;
  children?: ReactNode;
  compact?: boolean;
}) {
  return (
    <div className={`notice notice-warn ${compact ? 'notice-compact' : ''}`} role="status">
      <AlertCircle size={18} aria-hidden="true" />
      <div>
        <strong>{title}</strong>
        <p>{children ?? 'Check your connection and try again.'}</p>
      </div>
    </div>
  );
}

export function InfoNotice({
  title,
  children,
}: {
  title?: string;
  children: ReactNode;
}) {
  return (
    <div className="notice notice-info">
      <Info size={18} aria-hidden="true" />
      <div>
        {title ? <strong>{title}</strong> : null}
        <p>{children}</p>
      </div>
    </div>
  );
}

export function MediaUnavailable({
  title = 'No video',
  description,
  badge = 'No media',
  action,
}: {
  title?: string;
  description?: ReactNode;
  badge?: string;
  action?: ReactNode;
}) {
  return (
    <div className="media-unavailable">
      <div className="media-unavailable-visual">
        <span className="media-scanline" aria-hidden="true" />
        <BrandMark size={68} />
        <span className="media-play-placeholder" aria-hidden="true">
          <Play size={18} fill="currentColor" />
        </span>
      </div>
      <div className="media-unavailable-copy">
        <Badge tone="outline">{badge}</Badge>
        <h3>{title}</h3>
        <p>{description ?? 'No playable video is attached to this record.'}</p>
        {action}
      </div>
    </div>
  );
}

export function AccessNotice({
  title = 'Account access required',
  description,
  href = '/login',
  label = 'Sign in',
}: {
  title?: string;
  description: ReactNode;
  href?: string;
  label?: string;
}) {
  return (
    <div className="notice notice-lock">
      <ShieldAlert size={18} aria-hidden="true" />
      <div>
        <strong>{title}</strong>
        <p>{description}</p>
        <Link className="text-link" href={href}>
          {label} <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <span className={`skeleton ${className ?? ''}`} aria-hidden="true" />;
}

export function RailSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="rail-skeleton" aria-hidden="true">
      {Array.from({ length: count }).map((_, index) => (
        <div className="skeleton-card" key={index}>
          <Skeleton className="skeleton-media" />
          <Skeleton className="skeleton-line" />
          <Skeleton className="skeleton-line skeleton-line-short" />
        </div>
      ))}
    </div>
  );
}

export function Stat({
  label,
  value,
  note,
}: {
  label: string;
  value: ReactNode;
  note?: ReactNode;
}) {
  return (
    <div className="stat">
      <span className="stat-label">{label}</span>
      <strong className="stat-value">{value}</strong>
      {note ? <span className="stat-note">{note}</span> : null}
    </div>
  );
}
