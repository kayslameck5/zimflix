'use client';

import { useEffect, useId, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ChevronDown,
  Globe2,
  Menu,
  Monitor,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { BrandLockup, FlagStripe } from '@/components/brand';
import { AppDownloadCta } from '@/components/download/app-download-cta';
import { usePreferences, type ThemeMode } from '@/components/providers';
import {
  footerGroups,
  languages,
  marketingNav,
  type LanguageId,
} from '@/lib/site';

const themeOptions: Array<{ value: ThemeMode; label: string; icon: typeof Sun }> = [
  { value: 'system', label: 'System', icon: Monitor },
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
];

export function ThemeMenu({ compact = false }: { compact?: boolean }) {
  const { preferences, setThemeMode } = usePreferences();
  const current = themeOptions.find((option) => option.value === preferences.themeMode) ?? themeOptions[0];
  const Icon = current.icon;

  return (
    <details className="menu-popover">
      <summary
        className={compact ? 'icon-btn' : 'menu-trigger'}
        aria-label={`Theme: ${current.label}. Change theme`}
        title={`Theme: ${current.label}`}
      >
        <Icon size={compact ? 17 : 15} aria-hidden="true" />
        {!compact && <span>{current.label}</span>}
        {!compact && <ChevronDown size={13} aria-hidden="true" />}
      </summary>
      <div className="menu-panel" role="group" aria-label="Colour theme">
        <span className="menu-panel-label">Appearance</span>
        {themeOptions.map((option) => {
          const OptionIcon = option.icon;
          return (
            <button
              key={option.value}
              type="button"
              className={`menu-option ${preferences.themeMode === option.value ? 'is-active' : ''}`}
              aria-pressed={preferences.themeMode === option.value}
              onClick={(event) => {
                setThemeMode(option.value);
                const details = event.currentTarget.closest('details');
                if (details) details.open = false;
              }}
            >
              <OptionIcon size={15} aria-hidden="true" />
              {option.label}
              {option.value === 'system' && <small>Default</small>}
            </button>
          );
        })}
        <p className="menu-panel-note">System follows your device setting.</p>
      </div>
    </details>
  );
}

export function LanguageMenu({ compact = false }: { compact?: boolean }) {
  const { preferences, setLanguage } = usePreferences();
  const current = languages.find((language) => language.id === preferences.language) ?? languages[0];

  return (
    <details className="menu-popover">
      <summary
        className={compact ? 'icon-btn' : 'menu-trigger'}
        aria-label={`Language: ${current.label}. Change language`}
        title={`Language: ${current.label}`}
      >
        <Globe2 size={compact ? 17 : 15} aria-hidden="true" />
        {!compact && <span>{current.label}</span>}
        {!compact && <ChevronDown size={13} aria-hidden="true" />}
      </summary>
      <div className="menu-panel" role="group" aria-label="Interface language">
        <span className="menu-panel-label">Language</span>
        {languages.map((language) => (
          <button
            key={language.id}
            type="button"
            className={`menu-option ${preferences.language === language.id ? 'is-active' : ''}`}
            aria-pressed={preferences.language === language.id}
            onClick={(event) => {
              setLanguage(language.id as LanguageId);
              const details = event.currentTarget.closest('details');
              if (details) details.open = false;
            }}
          >
            <span className="lang-code">{language.id.toUpperCase()}</span>
            <span>
              {language.label}
              <small>{language.local}</small>
            </span>
          </button>
        ))}
        <p className="menu-panel-note">
          English is the default. Shona and isiNdebele currently provide contextual greetings, pending native-speaker
          validation of the full interface.
        </p>
      </div>
    </details>
  );
}

export function MarketingHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menuId = useId();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="site-header">
      <div className="container-wide site-header-inner">
        <Link href="/" aria-label="Zimflix home" className="brand-link">
          <BrandLockup size={34} width={100} />
        </Link>
        <nav className="desktop-nav" aria-label="Primary">
          {marketingNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`nav-link ${isActive(item.href) ? 'active' : ''}`}
              aria-current={isActive(item.href) ? 'page' : undefined}
            >
              {item.label}
            </Link>
          ))}
          <AppDownloadCta className="nav-link header-app-link" label="Try our app" />
        </nav>
        <div className="header-actions">
          <Link className="icon-btn header-search" href="/search" aria-label="Search Zimflix">
            <Search size={17} />
          </Link>
          <div className="header-prefs">
            <LanguageMenu compact />
            <ThemeMenu compact />
          </div>
          <Link className="header-signin" href="/login">
            Sign in
          </Link>
          <Link className="btn btn-primary btn-sm header-cta" href="/register">
            Create account
          </Link>
          <button
            type="button"
            className="mobile-menu-button"
            aria-expanded={open}
            aria-controls={menuId}
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="mobile-sheet" id={menuId}>
          <div className="mobile-sheet-inner">
            <nav className="mobile-nav-list" aria-label="Mobile primary">
              {[{ href: '/', label: 'Home' }, ...marketingNav].map((item, index) => (
                <Link key={item.href} href={item.href} aria-current={isActive(item.href) ? 'page' : undefined}>
                  {item.label}
                  <span>{String(index + 1).padStart(2, '0')}</span>
                </Link>
              ))}
              <Link href="/help">
                Help centre <span>{String(marketingNav.length + 2).padStart(2, '0')}</span>
              </Link>
            </nav>
            <div className="mobile-sheet-actions">
              <AppDownloadCta className="btn btn-secondary btn-lg btn-block" />
              <Link href="/register" className="btn btn-primary btn-lg btn-block">
                Create an account
              </Link>
              <Link href="/login" className="btn btn-secondary btn-lg btn-block">
                Sign in
              </Link>
            </div>
            <div className="mobile-sheet-prefs">
              <ThemeMenu />
              <LanguageMenu />
            </div>
            <p className="mobile-sheet-note">
              Explore film, series, short video, Study, Music, Voices, Sports and local discovery across Zimbabwe and
              the diaspora.
            </p>
          </div>
        </div>
      )}
    </header>
  );
}

export function MarketingFooter() {
  return (
    <footer className="site-footer">
      <div className="container-wide">
        <div className="footer-grid">
          <div className="footer-brand">
            <BrandLockup size={44} width={124} onDark />
            <h3>
              Our stories. Our sound.
              <br />
              <em>Our next.</em>
            </h3>
            <p>
              A Zimbabwean entertainment and learning platform: film, series, short video, Study, Music, Voices, Sport
              and local discovery in one home.
            </p>
            <FlagStripe className="footer-flag" />
            <AppDownloadCta className="footer-app-cta" />
          </div>
          <div className="footer-links">
            {footerGroups.map((group) => (
              <nav key={group.title} className="footer-group" aria-label={group.title}>
                <b>{group.title}</b>
                {group.links.map((link) => (
                  <Link key={link.href} href={link.href}>
                    {link.label}
                  </Link>
                ))}
              </nav>
            ))}
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Zimflix. All rights reserved.</span>
          <span className="footer-status">
            <span className="status-dot status-dot-lime" aria-hidden="true" />
            Zimbabwe-first entertainment & learning
          </span>
          <span className="footer-language">
            <Globe2 size={12} aria-hidden="true" /> English · chiShona · isiNdebele
          </span>
        </div>
        <p className="footer-legal-note">
          Zimflix brings film, series, short video, Study, Music, Voices, Sports and local discovery into one home.{' '}
          <Link href="/contact">Contact Zimflix</Link> · <Link href="/help">Help centre</Link> ·{' '}
          <Link href="/pricing">Pricing</Link> · <Link href="/privacy">Privacy</Link>
        </p>
      </div>
    </footer>
  );
}
