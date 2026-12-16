import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, BookOpen, Compass, Heart, Languages, ListFilter, Search, Sparkles, UserRound } from 'lucide-react';
import { Badge, Eyebrow, SectionHeading } from '@/components/ui';
import { ContentPosterGrid } from '@/components/discovery/content-poster-grid';
import { availableResearchEntries } from '@/lib/content/research-pack';
import { FlagStripe } from '@/components/brand';

export const metadata: Metadata = {
  title: 'Discover',
  description: 'Discover Zimflix film, series, shorts, Study, Music, Voices, Sports, creators and local culture.',
};

const discoveryPillars = [
  { icon: Compass, title: 'Curated collections', body: 'Editorial shelves and creator-led collections with context, credit and a clear reason for inclusion.' },
  { icon: Search, title: 'Search every format', body: 'Find titles, creators, subjects, genres, disciplines, artists, podcasts, lessons, events and local makers.' },
  { icon: ListFilter, title: 'Filters for real intents', body: 'Filter by format, creator, language, region, subject, qualification, mood, genre, discipline and event.' },
  { icon: Heart, title: 'Your taste stays yours', body: 'Watchlist, history, saved playlists, followed creators and preferences are tied to your account.' },
  { icon: UserRound, title: 'Creators are first-class results', body: 'Creator profiles, artist pages, educator content, seller pages and published work are discoverable.' },
  { icon: Sparkles, title: 'Editorial + community', body: 'Fresh recommendations, creator updates, recorded events, local picks and community favourites.' },
];

const shelves = [
  { eyebrow: 'Film & series', title: 'Stories with place', note: 'Film, series, documentary, comedy and shorts from Zimbabwean voices at home and in the diaspora.' },
  { eyebrow: 'Music', title: 'Sound with rights', note: 'Artists, tracks, albums, playlists and music videos.' },
  { eyebrow: 'Voices', title: 'Conversations that last', note: 'Podcasts, interviews, documentary, faith, culture, business and society.' },
  { eyebrow: 'Sports', title: 'Recorded moments', note: 'Highlights, replays, interviews, analysis and documentary.' },
  { eyebrow: 'Study', title: 'Study by exam', note: 'Lessons grouped by curriculum, qualification, subject and objective.' },
  { eyebrow: 'Market', title: 'Makers, not middlemen', note: 'Local products, creator work, seller profiles and community.' },
];

export default function DiscoverPage() {
  return (
    <>
      <section className="marketing-hero">
        <div className="container">
          <Eyebrow>Discover</Eyebrow>
          <h1>Discover Zimflix.<br /><em>Stories, sound, learning.</em></h1>
          <p>
            Explore film, series, shorts, recorded sport, Music, Voices, Study, local makers and creator work across
            Zimbabwe and the diaspora.
          </p>
          <div className="marketing-hero-meta">
            <Badge tone="gold">Catalogue</Badge>
            <Badge tone="neutral">Creators</Badge>
            <Badge tone="outline">Local + global</Badge>
          </div>
          <div className="marketing-hero-actions">
            <Link className="btn btn-primary" href="/browse">Browse <ArrowRight size={15} /></Link>
            <Link className="btn btn-secondary" href="/search">Search Zimflix</Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHeading eyebrow="The discovery model" title="Find what you’re looking for." description="Search, filter, follow, save and return." />
          <div className="discovery-grid">
            {discoveryPillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <article className="discovery-card" key={pillar.title}>
                  <span className="discovery-icon"><Icon size={19} /></span>
                  <h3>{pillar.title}</h3>
                  <p>{pillar.body}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHeading
            eyebrow="Visual research"
            title="Zimbabwean screen & talent."
            description="Poster and portrait previews from the supplied research pack. Only pack-provided metadata is shown; rights clearance is pending and nothing here is playable."
          />
          <ContentPosterGrid entries={availableResearchEntries} />
        </div>
      </section>

      <section className="section section-dark">
        <div className="container">
          <div className="split-section">
            <div>
              <Eyebrow>Language and identity</Eyebrow>
              <h2>English, Shona, isiNdebele and more.</h2>
              <p>Choose your interface language. Content, captions, subtitles and audio tracks appear in additional languages when supplied.</p>
              <div className="language-cards">
                <div><Languages size={17} /><b>English</b><span>Default interface</span></div>
                <div><Languages size={17} /><b>chiShona</b><span>Contextual expressions</span></div>
                <div><Languages size={17} /><b>isiNdebele</b><span>Contextual expressions</span></div>
              </div>
              <FlagStripe />
            </div>
            <div className="shelf-concepts">
              {shelves.slice(0, 3).map((shelf) => (
                <div className="shelf-concept" key={shelf.title}>
                  <span>{shelf.eyebrow}</span>
                  <h3>{shelf.title}</h3>
                  <p>{shelf.note}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHeading eyebrow="Shelves" title="Something for every moment." />
          <div className="feature-grid">
            {shelves.map((shelf) => (
              <article className="feature-card" key={shelf.title}>
                <h3>{shelf.title}</h3>
                <p>{shelf.note}</p>
              </article>
            ))}
          </div>
          <div className="cta-band" style={{ marginTop: 24 }}>
            <div><h2>Get launch updates.</h2><p>Film, series, Study, Music, Voices, Sports and local discovery.</p></div>
            <div className="cta-band-actions">
              <Link className="btn btn-primary" href="/#waitlist">Join waitlist</Link>
              <Link className="btn btn-secondary" href="/help"><BookOpen size={15} /> Help</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
