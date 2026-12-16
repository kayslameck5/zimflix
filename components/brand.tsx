import Image from 'next/image';

const PLAY_MARK = '/brand/02-symbol/zimflix-approved-playmark-source-556x620.png';

export function BrandMark({
  size = 40,
  className,
  priority = false,
}: {
  size?: number;
  className?: string;
  priority?: boolean;
}) {
  return (
    <Image
      src={PLAY_MARK}
      alt=""
      aria-hidden="true"
      width={556}
      height={620}
      priority={priority}
      className={className}
      style={{ width: size, height: 'auto', display: 'block' }}
    />
  );
}

/**
 * The approved v1.3 wordmark is supplied in light- and dark-theme exports. Both
 * are rendered and switched with CSS to avoid a flash of the wrong treatment.
 * `onDark` forces the dark-surface export on forest panels and the sidebar.
 */
export function Wordmark({
  width = 112,
  onDark = false,
  className,
}: {
  width?: number;
  onDark?: boolean;
  className?: string;
}) {
  return (
    <span
      className={`brand-wordmark ${onDark ? 'brand-wordmark-fixed-dark' : ''} ${className ?? ''}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/brand/01-logo/svg/zimflix-wordmark-light-theme.svg"
        alt="Zimflix"
        width={1190}
        height={360}
        className="wordmark wordmark-light"
        style={{ width, height: 'auto' }}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/brand/01-logo/svg/zimflix-wordmark-dark-theme.svg"
        alt="Zimflix"
        width={1190}
        height={360}
        className="wordmark wordmark-dark"
        style={{ width, height: 'auto' }}
      />
    </span>
  );
}

export function BrandLockup({
  size = 40,
  width = 108,
  onDark = false,
  className,
}: {
  size?: number;
  width?: number;
  onDark?: boolean;
  className?: string;
}) {
  return (
    <span className={`brand-lockup ${className ?? ''}`}>
      <BrandMark size={size} />
      <Wordmark width={width} onDark={onDark} />
    </span>
  );
}

export function BrandLoader({ size = 38, label = 'Loading' }: { size?: number; label?: string }) {
  return (
    <span className="brand-loader" role="status" aria-label={label}>
      <span className="brand-loader-ring" aria-hidden="true" />
      <span className="brand-loader-ring brand-loader-ring-2" aria-hidden="true" />
      <BrandMark size={size} className="brand-loader-mark" />
    </span>
  );
}

export function FlagStripe({ className }: { className?: string }) {
  return <span className={`flag-stripe ${className ?? ''}`} aria-hidden="true" />;
}
