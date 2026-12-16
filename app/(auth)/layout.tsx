import Link from 'next/link';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { BrandLockup, BrandMark, FlagStripe } from '@/components/brand';
import { ThemeMenu } from '@/components/site-chrome';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="auth-shell">
      <header className="auth-header">
        <Link href="/" className="brand-link" aria-label="Zimflix home">
          <BrandLockup size={32} width={96} />
        </Link>
        <div className="auth-header-actions">
          <Link className="auth-back" href="/">
            <ArrowLeft size={14} /> Back to site
          </Link>
          <ThemeMenu compact />
        </div>
      </header>
      <main id="main" className="auth-main">
        <div className="auth-panel">
          <div className="auth-visual" aria-hidden="true">
            <div className="auth-visual-inner">
              <span className="auth-visual-top">
                <span className="status-dot status-dot-lime" /> Secure accounts
              </span>
              <div className="auth-visual-mark">
                <BrandMark size={118} priority />
                <span className="auth-visual-ring" />
              </div>
              <h2>
                Your stories.
                <br />
                Your sound.
                <br />
                <em>Your next.</em>
              </h2>
              <p>
                One Zimflix account for watching, study, music, playlists, creator tools, recorded sport and local
                discovery.
              </p>
              <div className="auth-visual-points">
                <span>
                  <ShieldCheck size={14} /> Server-side session checks
                </span>
                <span>
                  <ShieldCheck size={14} /> Your library, saved titles & preferences
                </span>
                <span>
                  <ShieldCheck size={14} /> Secure sessions & privacy controls
                </span>
              </div>
              <FlagStripe />
            </div>
          </div>
          <div className="auth-card-column">
            <div className="auth-card">{children}</div>
            <p className="auth-legal">
              By using this site you accept the <Link href="/terms">terms</Link> and{' '}
              <Link href="/privacy">privacy notice</Link>.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
