import Link from 'next/link';
import { Badge } from '@/components/ui';

const legalLinks = [
  { href: '/terms', label: 'Terms of use', slug: 'terms' },
  { href: '/privacy', label: 'Privacy notice', slug: 'privacy' },
  { href: '/cookies', label: 'Cookies', slug: 'cookies' },
  { href: '/content-guidelines', label: 'Content guidelines', slug: 'content-guidelines' },
  { href: '/copyright', label: 'Copyright & takedown', slug: 'copyright' },
];

export function LegalDoc({
  slug,
  title,
  summary,
  updated = '10 December 2026',
  children,
}: {
  slug: string;
  title: string;
  summary: string;
  updated?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="container legal-layout">
      <aside>
        <nav className="legal-nav" aria-label="Legal documents">
          {legalLinks.map((link) => (
            <Link key={link.href} href={link.href} className={link.slug === slug ? 'active' : ''}>
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="legal-help">
          <strong>Questions?</strong>
          <p>Use the contact form for privacy, rights or terms questions.</p>
          <Link className="text-link" href="/contact">
            Contact Zimflix
          </Link>
        </div>
      </aside>
      <article className="prose">
        <header className="legal-header">
          <div className="legal-status">
            <Badge tone="gold">Legal</Badge>
            <span>Updated {updated}</span>
          </div>
          <h1 className="page-title">{title}</h1>
          <p className="page-description">{summary}</p>
        </header>
        {children}
      </article>
    </div>
  );
}
