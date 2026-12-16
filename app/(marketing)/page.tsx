import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Clapperboard,
  GraduationCap,
  Headphones,
  Mic2,
  Play,
  Radio,
  ScrollText,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import { BrandMark, FlagStripe } from '@/components/brand';
import { Badge, Eyebrow, SectionHeading } from '@/components/ui';
import { AppDownloadCta } from '@/components/download/app-download-cta';
import { CelebritySpotlight } from '@/components/discovery/celebrity-spotlight';
import { MovieSection } from '@/components/discovery/movie-section';
import { researchFilms, researchTalent } from '@/lib/content/research-pack';
import { WaitlistForm } from '@/components/waitlist-form';
import { curricula, destinations } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Zimflix — Our stories. Our sound. Our next.',
  description:
    'Zimbabwe’s home for film, series, short video, learning, music, podcasts, sport and local discovery.',
};

const destinationIcons = {
  play: Clapperboard,
  shorts: Smartphone,
  study: GraduationCap,
  music: Headphones,
  voices: Mic2,
  sports: Trophy,
  market: ShoppingBag,
} as const;

const destinationTones: Record<string, string> = {
  red: 'dest-red',
  lime: 'dest-lime',
  yellow: 'dest-yellow',
  green: 'dest-green',
  gold: 'dest-gold',
  'flag-green': 'dest-green',
  emerald: 'dest-emerald',
};

const platformFeatures = [
  {
    title: 'One account, one home',
    body: 'A single Zimflix identity for watching, learning, listening, saving and following creators. No password sharing between disconnected apps.',
  },
  {
    title: 'Rights first, always',
    body: 'Every title, track, lesson replay and sports clip is published only after rights clearance. The catalogue will show what is genuinely available — nothing else.',
  },
  {
    title: 'Built for Zimbabwean networks',
    body: 'Data-saver controls, captions, audio-first options and offline planning help audiences choose what works for them.',
  },
  {
    title: 'Creators keep clarity',
    body: 'Creator profiles, content status, playlists, audience insights and community for verified creators.',
  },
];

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <div className="container-wide">
          <div className="hero-grid">
            <div className="hero-copy">
              <span className="hero-status">
                <span className="status-dot status-dot-lime" aria-hidden="true" />
                Zimbabwe first
              </span>
              <h1>
                Our stories.
                <br />
                Our sound.
                <br />
                <em>Our next.</em>
              </h1>
              <p className="hero-lede">
                A new home for Zimbabwean film, series, short video, learning, music, podcasts and sport — designed
                around the people who make it and the audiences who carry it.
              </p>
              <div className="hero-actions">
                <Link className="btn btn-primary btn-lg" href="/platform">
                  Explore the platform <ArrowRight size={16} aria-hidden="true" />
                </Link>
                <AppDownloadCta className="btn btn-secondary btn-lg" />
                <Link className="btn btn-secondary btn-lg" href="#waitlist">
                  Join the waitlist
                </Link>
              </div>
              <div className="hero-note">
                <FlagStripe />
                <span>Streaming, study, sound and market</span>
              </div>
            </div>

            <div className="hero-visual" aria-hidden="true">
              <div className="app-mock">
                <div className="app-mock-inner">
                  <div className="app-mock-bar">
                    <span className="mock-dot mock-dot-red" />
                    <span className="mock-dot mock-dot-yellow" />
                    <span className="mock-dot mock-dot-green" />
                    <span>ZIMFLIX · PLAY</span>
                  </div>
                  <div className="app-mock-body">
                    <div className="mock-sidebar">
                      <span className="mock-side-item mock-side-item-active">
                        <Play size={13} fill="currentColor" />
                      </span>
                      <span className="mock-side-item">
                        <BookOpen size={13} />
                      </span>
                      <span className="mock-side-item">
                        <Headphones size={13} />
                      </span>
                      <span className="mock-side-item">
                        <Radio size={13} />
                      </span>
                    </div>
                    <div className="mock-surface">
                      <div className="mock-greeting">
                        <div>
                          <small>Mhoro · Welcome</small>
                          <b>Your next watch starts here</b>
                        </div>
                        <span className="mock-avatar">Z</span>
                      </div>
                      <div className="mock-feature">
                        <span className="mock-feature-mark">
                          <BrandMark size={62} />
                        </span>
                        <small>ZIMFLIX PLAY</small>
                        <h3>
                          Zimbabwean stories,
                          <br />
                          <em>in one place.</em>
                        </h3>
                      </div>
                      <div className="mock-tiles">
                        <span className="mock-tile">
                          <Clapperboard size={14} />
                        </span>
                        <span className="mock-tile">
                          <GraduationCap size={14} />
                        </span>
                        <span className="mock-tile">
                          <Mic2 size={14} />
                        </span>
                        <span className="mock-tile">
                          <Trophy size={14} />
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="mock-status">
                <span className="status-dot status-dot-yellow" />
                <div>
                  <strong>Discover what’s on</strong>
                </div>
              </div>
              <div className="mock-flag-chip">
                <FlagStripe /> Made for Zimbabwe
              </div>
            </div>
          </div>

          <div className="hero-bottom">
            <span>
              <span className="status-dot status-dot-lime" /> Six destinations
            </span>
            <span>Film · Series · Study · Music · Voices</span>
            <span>Designed in Zimbabwe, for the world</span>
          </div>
        </div>
      </section>

      <div className="ticker-wrap" aria-hidden="true">
        <div className="ticker">
          {Array.from({ length: 2 }).map((_, repeat) => (
            <span key={repeat} className="ticker-group">
              <span>FILM</span> <b>◆</b> <span>SERIES</span> <b>◆</b> <span>SHORTS</span> <b>◆</b>{' '}
              <span>ZIMSEC & CAMBRIDGE STUDY</span> <b>◆</b> <span>MUSIC</span> <b>◆</b> <span>PODCASTS</span>{' '}
              <b>◆</b> <span>SPORT REPLAYS</span> <b>◆</b> <span>LOCAL MAKERS</span> <b>◆</b>
            </span>
          ))}
        </div>
      </div>

      <section className="section">
        <div className="container">
          <div className="discovery-panel">
            <MovieSection
              eyebrow="Zimbabwean screen"
              title="Stories that put Zimbabwe on screen"
              description="Film artwork from the Zimflix Visual Research Pack, presented as a first look at the screen catalogue."
              items={researchFilms}
              action={
                <Link className="btn btn-secondary btn-sm" href="/browse#research-catalogue">
                  Open discovery <ArrowRight size={14} aria-hidden="true" />
                </Link>
              }
              note="Poster and portrait rights are pending clearance. These are catalogue previews, not playable titles."
            />
            <CelebritySpotlight
              entries={researchTalent}
              description="Actors, comedians, DJs and personalities featured in the research pack."
            />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHeading
            eyebrow="The destination plan"
            title={
              <>
                Six ways in.
                <br />
                One Zimbabwean home.
              </>
            }
            description="Six destinations in one coherent product: Play, Shorts, Study, Music, Voices and Sports."
            action={
              <Link className="btn btn-secondary" href="/platform">
                See the full platform <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
            }
          />
          <div className="destination-grid">
            {destinations.map((destination, index) => {
              const Icon = destinationIcons[destination.id];
              return (
                <Link
                  key={destination.id}
                  href={destination.publicHref}
                  className={`destination-card ${destinationTones[destination.accent] ?? 'dest-emerald'}`}
                >
                  <div className="destination-visual">
                    <span className="destination-icon">
                      <Icon size={19} />
                    </span>
                    <span className="destination-number">{String(index + 1).padStart(2, '0')}</span>
                  </div>
                  <div className="destination-info">
                    <div>
                      <h3>{destination.label}</h3>
                      <p>{destination.description}</p>
                      <span className="destination-meta">
                        <span className="status-dot status-dot-yellow" />
                        {destination.status}
                      </span>
                    </div>
                    <span className="destination-arrow">
                      <ArrowUpRight size={15} />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
          <p className="section-footnote">
            Zimflix Market connects local makers and sellers across entertainment, learning, music, sport and local
            discovery.
          </p>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <div className="spotlight">
            <div className="spotlight-copy">
              <Eyebrow>The product brief</Eyebrow>
              <h2>Built like infrastructure for culture, not a content dump.</h2>
              <p>
                Zimflix creates a durable home for Zimbabwean creative work: respectful of rights, legible to creators,
                usable on the devices people actually own, and built for local context.
              </p>
              <ul className="feature-list">
                {platformFeatures.map((feature, index) => (
                  <li key={feature.title}>
                    <span className="num">{String(index + 1).padStart(2, '0')}</span>
                    <span>
                      <b>{feature.title}</b>
                      <span>{feature.body}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="player-frame" aria-label="Zimflix player">
              <div className="player-frame-screen">
                <BrandMark size={96} />
                <div className="frame-caption">
                  <small>Zimflix Play</small>
                  <span>Choose a title</span>
                </div>
              </div>
              <div className="player-frame-controls">
                <span className="play-control" aria-hidden="true">
                  <Play size={13} fill="currentColor" />
                </span>
                <span className="frame-track" aria-hidden="true">
                  <span />
                </span>
                <span className="frame-time">0:00 / 0:00</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="study-block">
            <div>
              <Eyebrow>Zimflix Study</Eyebrow>
              <h2>Learning that meets the exam you are actually sitting.</h2>
              <p>
                Study is being structured around ZIMSEC O-Level and A-Level alongside Cambridge IGCSE, AS and A-Level.
                Lessons, objectives and revision resources will be published lesson by lesson — not as an unverified
                library.
              </p>
              <div className="curriculum-chips">
                {curricula.map((curriculum) => (
                  <span className="chip" key={curriculum.id}>
                    <GraduationCap size={13} /> {curriculum.body} {curriculum.qualification}
                  </span>
                ))}
              </div>
              <div className="hero-actions">
                <Link className="btn btn-forest" href="/study">
                  Explore Study <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </div>
            </div>
            <div className="curriculum-visual" aria-hidden="true">
              {[
                ['O1', 'ZIMSEC O-Level', 'Local secondary pathway'],
                ['O2', 'Cambridge IGCSE', 'International secondary pathway'],
                ['A1', 'ZIMSEC A-Level', 'Local sixth-form pathway'],
                ['A2', 'Cambridge AS & A Level', 'International advanced pathway'],
              ].map(([index, title, note], position) => (
                <div className="path-step" key={title}>
                  <span className="step-index">{index}</span>
                  <span>
                    <b>{title}</b>
                    <small>{note}</small>
                  </span>
                  <span className="path-badge">{position < 2 ? 'Foundation' : 'Advanced'}</span>
                </div>
              ))}
              <p className="curriculum-note">
                Curriculum + topic sequencing across ZIMSEC + Cambridge.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <SectionHeading
            eyebrow="A wider cultural home"
            title={
              <>
                Not just what you watch.
                <br />
                What you <em className="serif-italic">keep.</em>
              </>
            }
            description="The platform plan brings together the formats Zimbabwean audiences already love, with the context and credit that local work deserves."
          />
          <div className="culture-grid">
            {[
              {
                icon: Clapperboard,
                tone: 'var(--red)',
                title: 'Stories with place',
                body: 'Film, series, documentary and comedy from Zimbabwean voices at home and in the diaspora.',
                href: '/discover',
                label: 'Discover the vision',
              },
              {
                icon: Headphones,
                tone: 'var(--flag-green)',
                title: 'Sound with rights',
                body: 'Music videos, tracks, albums and playlists published only where the rights position is clear.',
                href: '/platform#music',
                label: 'Music destination',
              },
              {
                icon: Radio,
                tone: 'var(--gold)',
                title: 'Conversations that last',
                body: 'Podcasts and long-form voices from Zimbabwe and the diaspora, organised for listening.',
                href: '/platform#voices',
                label: 'Voices destination',
              },
              {
                icon: ShoppingBag,
                tone: 'var(--yellow)',
                title: 'Makers, not middlemen',
                body: 'Local makers + seller profiles. Connect with creators, sellers and community.',
                href: '/platform#market',
                label: 'Market position',
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <article className="culture-card" key={card.title} style={{ ['--tile' as string]: card.tone }}>
                  <span className="culture-icon">
                    <Icon size={18} />
                  </span>
                  <div>
                    <h3>{card.title}</h3>
                    <p>{card.body}</p>
                    <Link className="culture-link" href={card.href}>
                      {card.label} <ArrowUpRight size={12} />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="creator-cta">
            <div>
              <Eyebrow>For creators, educators and partners</Eyebrow>
              <h2>Bring the work. Keep the clarity.</h2>
              <p>
                Zimflix gives Zimbabwean creators a credible home with transparent rights terms, content status,
                audience insights and support.
              </p>
              <div className="hero-actions">
                <Link className="btn btn-primary" href="/creators">
                  The creator proposition <ArrowRight size={15} aria-hidden="true" />
                </Link>
                <Link className="btn btn-secondary" href="/contact">
                  Register interest
                </Link>
              </div>
            </div>
            <div className="creator-perks">
              {[
                { icon: ShieldCheck, text: 'Rights terms stated before publishing — no implied ownership grab.' },
                { icon: Users, text: 'Audience insight from real, permissioned data.' },
                { icon: ScrollText, text: 'Clear content guidelines and a documented takedown route.' },
              ].map((perk) => {
                const Icon = perk.icon;
                return (
                  <div className="creator-perk" key={perk.text}>
                    <Icon size={16} />
                    <span>{perk.text}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="waitlist-section" id="waitlist">
        <div className="container">
          <div className="waitlist-grid section">
            <div className="waitlist-copy">
              <Eyebrow>Launch interest</Eyebrow>
              <h2>Be part of the first audience.</h2>
              <p>Get launch updates across film, series, Study, Music, Voices, Sports and local discovery.</p>
              <div className="waitlist-perks">
                <span>
                  <Sparkles size={14} /> Early access information
                </span>
                <span>
                  <BookOpen size={14} /> Study, creator and market updates by topic
                </span>
                <span>
                  <ShieldCheck size={14} /> No payment details, ever, on this form
                </span>
              </div>
            </div>
            <div className="waitlist-card">
              <div className="waitlist-card-head">
                <BrandMark size={38} />
                <div>
                  <strong>Zimflix updates</strong>
                  <small>Zimbabwe and diaspora</small>
                </div>
                <Badge tone="gold">Updates</Badge>
              </div>
              <WaitlistForm />
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="container closing">
          <div className="closing-mark">
            <BrandMark size={96} />
          </div>
          <div className="closing-copy">
            <Eyebrow>Zimbabwe first, world ready</Eyebrow>
            <h2>
              A platform should feel like <em className="serif-italic">home.</em>
            </h2>
            <p className="muted">
              Film, series, shorts, learning, music, voices, sport and local discovery for Zimbabwean audiences at home
              and across the diaspora.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
