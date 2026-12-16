'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Bell,
  Bookmark,
  BookOpen,
  ChevronDown,
  Clapperboard,
  Compass,
  GraduationCap,
  Headphones,
  History,
  Home,
  Library,
  LogOut,
  Mic2,
  Search,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Trophy,
  UserRound,
  Video,
} from 'lucide-react';
import { BrandLockup, BrandMark } from '@/components/brand';
import { LanguageMenu, ThemeMenu } from '@/components/site-chrome';
import { signOutAction } from '@/lib/actions/auth';

const primaryNav = [
  { href: '/home', label: 'Home', icon: Home },
  { href: '/browse', label: 'Browse', icon: Compass },
  { href: '/search', label: 'Search', icon: Search },
  { href: '/shorts', label: 'Shorts', icon: Smartphone },
];

const exploreNav = [
  { href: '/study', label: 'Study', icon: GraduationCap },
  { href: '/music', label: 'Music', icon: Headphones },
  { href: '/podcasts', label: 'Voices', icon: Mic2 },
  { href: '/sports', label: 'Sports', icon: Trophy },
  { href: '/market', label: 'Market', icon: ShoppingBag },
];

const spaceNav = [
  { href: '/library', label: 'Library', icon: Library },
  { href: '/watchlist', label: 'Watchlist', icon: Bookmark },
  { href: '/history', label: 'History', icon: History },
  { href: '/notifications', label: 'Notifications', icon: Bell },
];

export type ShellViewer = {
  configured: boolean;
  unavailable: boolean;
  displayName: string;
  username: string | null;
  email: string | null;
  isAdmin: boolean;
  isCreator: boolean;
  isSignedIn: boolean;
};

function navClass(active: boolean) {
  return `app-nav-link ${active ? 'is-active' : ''}`;
}

export function AppSidebar({ viewer, unreadCount }: { viewer: ShellViewer; unreadCount: number | null }) {
  const pathname = usePathname();
  const active = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <aside className="app-sidebar">
      <div className="app-sidebar-brand">
        <Link href="/home" aria-label="Zimflix home">
          <BrandLockup size={34} width={102} onDark />
        </Link>
        <span className="app-sidebar-edition">Zimbabwean platform</span>
      </div>

      <nav className="app-sidebar-nav" aria-label="Application">
        <div className="app-nav-group">
          {primaryNav.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href} className={navClass(active(item.href))}>
                <Icon size={17} aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>

        <div className="app-nav-group">
          <span className="app-nav-label">Explore</span>
          {exploreNav.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href} className={navClass(active(item.href))}>
                <Icon size={17} aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>

        <div className="app-nav-group">
          <span className="app-nav-label">Your space</span>
          {spaceNav.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href} className={navClass(active(item.href))}>
                <Icon size={17} aria-hidden="true" />
                <span>{item.label}</span>
                {item.href === '/notifications' && unreadCount ? (
                  <span className="app-nav-count">{unreadCount > 9 ? '9+' : unreadCount}</span>
                ) : null}
              </Link>
            );
          })}
        </div>

        <div className="app-nav-group">
          <span className="app-nav-label">Create</span>
          <Link href="/creator" className={navClass(active('/creator'))}>
            <Video size={17} aria-hidden="true" />
            <span>Creator studio</span>
          </Link>
          {viewer.isAdmin && (
            <Link href="/admin" className={navClass(active('/admin'))}>
              <ShieldCheck size={17} aria-hidden="true" />
              <span>Admin</span>
            </Link>
          )}
        </div>
      </nav>

      <div className="app-sidebar-foot">
        <Link className="app-sidebar-profile" href={viewer.username ? `/profile/${viewer.username}` : '/settings/account'}>
          <span className="avatar">{viewer.displayName.slice(0, 1).toUpperCase()}</span>
          <span>
            <strong>{viewer.displayName}</strong>
            <small>{viewer.isSignedIn ? viewer.email : 'Account'}</small>
          </span>
          <Settings size={15} aria-hidden="true" />
        </Link>
      </div>
    </aside>
  );
}

export function AppTopbar({ viewer }: { viewer: ShellViewer }) {
  const router = useRouter();
  const pathname = usePathname();
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    setSearchOpen(false);
  }, [pathname]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = query.trim();
    router.push(value ? `/search?q=${encodeURIComponent(value)}` : '/search');
  }

  return (
    <header className="app-topbar">
      <div className="app-topbar-mobile-brand">
        <Link href="/home" aria-label="Zimflix home">
          <BrandMark size={28} />
        </Link>
        <Link href="/home" className="app-topbar-mobile-word">
          Zimflix
        </Link>
      </div>

      <form className={`app-search ${searchOpen ? 'is-open' : ''}`} role="search" onSubmit={submit}>
        <Search size={16} aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search titles, creators, lessons, music…"
          aria-label="Search Zimflix"
          maxLength={80}
        />
        <kbd aria-hidden="true">Enter</kbd>
      </form>

      <div className="app-topbar-actions">
        <button
          type="button"
          className="icon-btn app-search-toggle"
          aria-label="Toggle search"
          aria-expanded={searchOpen}
          onClick={() => setSearchOpen((value) => !value)}
        >
          <Search size={17} />
        </button>
        {viewer.configured && (
          <Link className="icon-btn app-bell" href="/notifications" aria-label="Notifications">
            <Bell size={17} />
          </Link>
        )}
        <div className="app-topbar-prefs">
          <LanguageMenu compact />
          <ThemeMenu compact />
        </div>
        <details className="menu-popover app-user-menu">
          <summary aria-label={`Account menu for ${viewer.displayName}`}>
            <span className="avatar avatar-sm">{viewer.displayName.slice(0, 1).toUpperCase()}</span>
            <span className="app-user-name">{viewer.displayName}</span>
            <ChevronDown size={13} aria-hidden="true" />
          </summary>
          <div className="menu-panel" role="menu">
            <span className="menu-panel-label">
              {viewer.isSignedIn ? viewer.email : 'Account'}
            </span>
            <Link role="menuitem" className="menu-option" href="/settings/account">
              <UserRound size={15} /> Account settings
            </Link>
            <Link role="menuitem" className="menu-option" href="/settings/preferences">
              <Settings size={15} /> Preferences
            </Link>
            <Link role="menuitem" className="menu-option" href="/creator">
              <Clapperboard size={15} /> Creator studio
            </Link>
            {viewer.isAdmin && (
              <Link role="menuitem" className="menu-option" href="/admin">
                <ShieldCheck size={15} /> Admin dashboard
              </Link>
            )}
            <Link role="menuitem" className="menu-option" href="/help">
              <BookOpen size={15} /> Help centre
            </Link>
            {viewer.isSignedIn ? (
              <form action={signOutAction}>
                <button type="submit" className="menu-option menu-option-danger">
                  <LogOut size={15} /> Sign out
                </button>
              </form>
            ) : (
              <Link role="menuitem" className="menu-option menu-option-accent" href="/login?next=/home">
                Sign in <LogOut size={15} />
              </Link>
            )}
          </div>
        </details>
      </div>
    </header>
  );
}

export function MobileTabBar() {
  const pathname = usePathname();
  const active = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const items = [
    { href: '/home', label: 'Home', icon: Home },
    { href: '/browse', label: 'Browse', icon: Compass },
    { href: '/shorts', label: 'Shorts', icon: Smartphone },
    { href: '/library', label: 'Library', icon: Library },
    { href: '/settings', label: 'You', icon: UserRound },
  ];
  return (
    <nav className="app-mobile-tabs" aria-label="Mobile application">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <Link key={item.href} href={item.href} className={active(item.href) ? 'is-active' : ''}>
            <Icon size={19} aria-hidden="true" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
