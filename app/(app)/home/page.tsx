import type { Metadata } from 'next';
import Link from 'next/link';
import { cookies } from 'next/headers';
import {
  ArrowRight,
  Bookmark,
  Compass,
  GraduationCap,
  Headphones,
  History,
  Library,
  Mic2,
  Play,
  Search,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { Eyebrow, SectionHeading, UnavailableNotice } from '@/components/ui';
import { PosterCard, Rail } from '@/components/media';
import { CelebritySpotlight } from '@/components/discovery/celebrity-spotlight';
import { MovieSection } from '@/components/discovery/movie-section';
import { researchFilms, researchTalent } from '@/lib/content/research-pack';
import { getViewer, viewerLabel } from '@/lib/auth/viewer';
import { getHomeFeed, getUserLibraryCounts } from '@/lib/data/catalogue';

export const metadata: Metadata = { title: 'Home' };

const localGreetings: Record<string, string> = {
  en: 'Welcome back',
  sn: 'Mhoro',
  nd: 'Sawubona',
};

const quickLinks = [
  { href: '/browse', label: 'Browse', icon: Compass, tone: 'red' },
  { href: '/shorts', label: 'Shorts', icon: Smartphone, tone: 'lime' },
  { href: '/study', label: 'Study', icon: GraduationCap, tone: 'yellow' },
  { href: '/music', label: 'Music', icon: Headphones, tone: 'green' },
  { href: '/podcasts', label: 'Voices', icon: Mic2, tone: 'gold' },
  { href: '/sports', label: 'Sports', icon: Trophy, tone: 'green' },
  { href: '/market', label: 'Market', icon: ShoppingBag, tone: 'emerald' },
];

export default async function AppHomePage() {
  const viewer = await getViewer();
  const feed = await getHomeFeed(viewer.user?.id ?? null);
  const counts = viewer.user ? await getUserLibraryCounts(viewer.user.id) : null;
  const cookieStore = await cookies();
  const language = ['en', 'sn', 'nd'].includes(cookieStore.get('zimflix-language')?.value ?? '')
    ? (cookieStore.get('zimflix-language')?.value as string)
    : viewer.profile?.preferred_language ?? 'en';
  const greeting = localGreetings[language] ?? localGreetings.en;
  const name = viewer.user ? viewerLabel(viewer) : 'Zimbabwe';

  const hasContent =
    feed.featured.length > 0 ||
    feed.continueWatching.length > 0 ||
    feed.lessons.length > 0 ||
    feed.tracks.length > 0 ||
    feed.podcasts.length > 0 ||
    feed.sports.length > 0 ||
    feed.products.length > 0;

  return (
    <div className="app-page">
      <header className="app-greeting">
        <div>
          <Eyebrow>{greeting} · {language === 'sn' ? 'chiShona' : language === 'nd' ? 'isiNdebele' : 'English'}</Eyebrow>
          <h1>
            {greeting}, <span>{name}.</span>
          </h1>
          <p>Your home for Zimbabwean stories, sound, learning and discovery.</p>
        </div>
        <div className="app-greeting-actions">
          <Link className="btn btn-primary" href="/browse">
            <Play size={15} fill="currentColor" /> Browse catalogue
          </Link>
          <Link className="btn btn-secondary" href="/search">
            <Search size={15} /> Search
          </Link>
        </div>
      </header>

      {viewer.unavailable && (
        <UnavailableNotice title="Authentication service unreachable">
          Your session could not be verified on this request. Protected actions will fail rather than pretend to succeed.
        </UnavailableNotice>
      )}

      <section className="quick-links" aria-label="Destinations">
        {quickLinks.map((link) => {
          const Icon = link.icon;
          return (
            <Link key={link.href} href={link.href} className={`quick-link quick-link-${link.tone}`}>
              <Icon size={18} />
              <span>{link.label}</span>
              <ArrowRight size={13} />
            </Link>
          );
        })}
      </section>

      {hasContent ? (
        <>
          {feed.featured.length > 0 && (
            <Rail eyebrow="Featured" title="On Zimflix now" href="/browse">
              {feed.featured.map((item) => (
                <PosterCard
                  key={item.id}
                  href={`/watch/${item.slug}`}
                  title={item.title}
                  subtitle={item.synopsis}
                  image={item.poster_url}
                  durationSeconds={item.duration_seconds}
                  badge={item.kind.replace('_', ' ')}
                  meta={item.release_year ? <span>{item.release_year}</span> : null}
                />
              ))}
            </Rail>
          )}

          {feed.continueWatching.length > 0 && (
            <Rail eyebrow="Your place" title="Continue watching" href="/history">
              {feed.continueWatching.map((entry) => (
                <PosterCard
                  key={entry.id}
                  href={entry.content ? `/watch/${entry.content.slug}` : '/history'}
                  title={entry.content?.title ?? 'Title unavailable'}
                  image={entry.content?.poster_url ?? null}
                  durationSeconds={entry.content?.duration_seconds ?? null}
                  progressSeconds={entry.progress_seconds}
                  badge="Continue"
                />
              ))}
            </Rail>
          )}

          {feed.lessons.length > 0 && (
            <Rail eyebrow="Study" title="Lessons" href="/study">
              {feed.lessons.map((lesson) => (
                <PosterCard
                  key={lesson.id}
                  href={`/study/lesson/${lesson.slug}`}
                  title={lesson.title}
                  subtitle={`${lesson.curriculum} ${lesson.qualification} · ${lesson.subject}`}
                  image={null}
                  kind="wide"
                  meta={<span>{lesson.topic}</span>}
                />
              ))}
            </Rail>
          )}

          {feed.tracks.length > 0 && (
            <Rail eyebrow="Music" title="Tracks" href="/music">
              {feed.tracks.map((track) => (
                <PosterCard
                  key={track.id}
                  href={`/music?type=tracks`}
                  title={track.title}
                  image={track.cover_url}
                  kind="square"
                  durationSeconds={track.duration_seconds}
                  badge="Music"
                />
              ))}
            </Rail>
          )}

          {feed.podcasts.length > 0 && (
            <Rail eyebrow="Voices" title="Podcasts" href="/podcasts">
              {feed.podcasts.map((podcast) => (
                <PosterCard
                  key={podcast.id}
                  href={`/podcasts/${podcast.slug}`}
                  title={podcast.title}
                  subtitle={podcast.host_name}
                  image={podcast.cover_url}
                  kind="square"
                />
              ))}
            </Rail>
          )}
        </>
      ) : (
        <section className="app-welcome-card app-discover-card">
          <BrandWelcome />
          <div>
            <span className="eyebrow">Discover</span>
            <h2>Your next story starts here.</h2>
            <p>
              Explore film, series, shorts, recorded sport, music, podcasts, lessons and local discovery. What you save
              and watch will appear here.
            </p>
            <div className="inline-links">
              <Link className="btn btn-primary btn-sm" href="/browse">
                Browse <ArrowRight size={14} />
              </Link>
              <Link className="btn btn-secondary btn-sm" href="/search">
                Search Zimflix
              </Link>
              <Link className="btn btn-ghost btn-sm" href="/study">
                Explore Study
              </Link>
            </div>
          </div>
        </section>
      )}

      {feed.errors.length > 0 && (
        <details className="diagnostic-details">
          <summary>Service diagnostics ({feed.errors.length})</summary>
          <ul>
            {Array.from(new Set(feed.errors)).map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        </details>
      )}

      <MovieSection
        eyebrow="Screen spotlight"
        title="Zimbabwean film"
        description="A visual first look from the Zimflix research pack."
        items={researchFilms}
        action={
          <Link className="btn btn-secondary btn-sm" href="/browse#research-catalogue">
            See all <ArrowRight size={14} aria-hidden="true" />
          </Link>
        }
        note="Catalogue preview only. Rights clearance is pending and no playback is attached."
      />

      <CelebritySpotlight entries={researchTalent} />

      <SectionHeading
        eyebrow="Your space"
        title="Built around what you keep."
        action={
          <Link className="btn btn-secondary btn-sm" href="/library">
            <Library size={14} /> Open library
          </Link>
        }
      />
      <div className="library-stat-grid">
        {[
          { href: '/watchlist', label: 'Watchlist', icon: Bookmark, value: counts?.watchlist, note: 'Saved titles appear here.' },
          { href: '/history', label: 'History', icon: History, value: counts?.history, note: 'Only real playback is recorded.' },
          { href: '/notifications', label: 'Unread', icon: Sparkles, value: counts?.notifications, note: 'Community + updates.' },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Link href={item.href} key={item.href} className="library-stat">
              <span className="library-stat-icon">
                <Icon size={18} />
              </span>
              <span>
                <small>{item.label}</small>
                <strong>{item.value === null || item.value === undefined ? '—' : item.value}</strong>
                <span>{item.note}</span>
              </span>
              <ArrowRight size={15} />
            </Link>
          );
        })}
      </div>
    </div>
  );
}

function BrandWelcome() {
  return (
    <div className="brand-welcome-visual" aria-hidden="true">
      <span className="brand-welcome-orbit" />
      <span className="brand-welcome-word">Z</span>
      <span className="brand-welcome-lines" />
      <span className="brand-welcome-label">ZIMFLIX · WEB</span>
    </div>
  );
}
