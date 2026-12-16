import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Clapperboard,
  GraduationCap,
  Headphones,
  Mic2,
  Play,
  ShoppingBag,
  Smartphone,
  Trophy,
} from 'lucide-react';
import { BrandMark, FlagStripe } from '@/components/brand';
import { Badge, Eyebrow, SectionHeading, StatusDot } from '@/components/ui';
import { destinations } from '@/lib/site';

export const metadata: Metadata = {
  title: 'The platform',
  description:
    'Six destinations on Zimflix: Play, Shorts, Study, Music, Voices and Sports, plus local discovery through Market.',
};

const sections = [
  {
    id: 'play',
    icon: Clapperboard,
    eyebrow: 'Destination 01',
    title: 'Zimflix Play',
    tagline: 'Films, series and documentaries with a Zimbabwean centre of gravity.',
    planned: [
      'Feature films, series, documentary, comedy and short films.',
      'Curated collections by theme, region and creator.',
      'A player designed for captions, quality control and data saving.',
    ],
    status: 'Film, series & documentary',
  },
  {
    id: 'shorts',
    icon: Smartphone,
    eyebrow: 'Destination 02',
    title: 'Zimflix Shorts',
    tagline: 'Vertical stories built for a quick watch — and for creator discovery.',
    planned: [
      'Music clips, comedy bits, sport moments and creator updates in vertical format.',
      'Comment, like and save interactions designed for signed-in accounts.',
      'Safe previews and clear content guidelines before publishing.',
    ],
    status: 'Creator video',
  },
  {
    id: 'study',
    icon: GraduationCap,
    eyebrow: 'Destination 03',
    title: 'Zimflix Study',
    tagline: 'Structured lessons for ZIMSEC and Cambridge pathways.',
    planned: [
      'ZIMSEC O-Level and A-Level, Cambridge IGCSE, AS and A-Level frameworks.',
      'Lesson objectives, topic sequencing and revision resources.',
      'Educator profiles and quality review before publication.',
    ],
    status: 'ZIMSEC + Cambridge',
  },
  {
    id: 'music',
    icon: Headphones,
    eyebrow: 'Destination 04',
    title: 'Zimflix Music',
    tagline: 'Zimbabwean sound, organised with rights at the centre.',
    planned: [
      'Artist and album pages, tracks, playlists and music videos.',
      'Rights status visible on every track record before publication.',
      'Audio-first playback with data-saver preferences planned.',
    ],
    status: 'Music discovery',
  },
  {
    id: 'voices',
    icon: Mic2,
    eyebrow: 'Destination 05',
    title: 'Zimflix Voices',
    tagline: 'Podcasts and long-form conversations from home and the diaspora.',
    planned: [
      'Podcast series, episode pages and audio playback.',
      'Categories for culture, business, society, faith and sport.',
      'Creator tools for episode metadata and publishing status.',
    ],
    status: 'Audio & podcasts',
  },
  {
    id: 'sports',
    icon: Trophy,
    eyebrow: 'Destination 06',
    title: 'Zimflix Sports',
    tagline: 'Recorded moments, replay and analysis.',
    planned: [
      'Highlights, match replays, interviews, analysis and sport documentaries.',
      'Rights status checked before a recorded event is published.',
      'Filters by discipline and event type.',
    ],
    status: 'Recorded sport',
  },
];

export default function PlatformPage() {
  return (
    <>
      <section className="marketing-hero">
        <div className="container">
          <Eyebrow>The platform</Eyebrow>
          <h1>
            Six destinations.
            <br />
            One <em>standard.</em>
          </h1>
          <p>
            Zimflix is a connected Zimbabwean entertainment and learning service. Explore six destinations across Play,
            Shorts, Study, Music, Voices and Sports, plus local discovery through Market.
          </p>
          <div className="marketing-hero-meta">
            <Badge tone="gold">Zimbabwe first</Badge>
            <Badge tone="neutral">Six destinations</Badge>
            <Badge tone="outline">Market</Badge>
          </div>
          <div className="marketing-hero-actions">
            <Link className="btn btn-primary" href="/discover">
              See what discovery means here <ArrowRight size={15} />
            </Link>
            <Link className="btn btn-secondary" href="/register">
              Create an account
            </Link>
          </div>
        </div>
      </section>

      <section className="section-tight">
        <div className="container">
          <div className="platform-anchor-nav" aria-label="Platform destinations">
            {destinations.map((destination) => {
              const Icon =
                {
                  play: Clapperboard,
                  shorts: Smartphone,
                  study: GraduationCap,
                  music: Headphones,
                  voices: Mic2,
                  sports: Trophy,
                  market: ShoppingBag,
                }[destination.id] ?? Play;
              return (
                <a key={destination.id} href={`#${destination.id}`} className="chip">
                  <Icon size={13} /> {destination.label.replace('Zimflix ', '')}
                </a>
              );
            })}
          </div>
        </div>
      </section>

      {sections.map((section, index) => {
        const Icon = section.icon;
        return (
          <section
            key={section.id}
            id={section.id}
            className={`section ${index % 2 === 1 ? 'section-alt' : ''}`}
          >
            <div className="container">
              <div className={`platform-detail ${index % 2 === 1 ? 'platform-detail-reverse' : ''}`}>
                <div className="platform-detail-visual" aria-hidden="true">
                  <span className="platform-detail-icon">
                    <Icon size={30} />
                  </span>
                  <BrandMark size={120} />
                  <span className="platform-detail-index">0{index + 1}</span>
                  <FlagStripe className="platform-detail-flag" />
                </div>
                <div className="platform-detail-copy">
                  <Eyebrow>{section.eyebrow}</Eyebrow>
                  <h2>{section.title}</h2>
                  <p className="platform-tagline">{section.tagline}</p>
                  <ul className="check-list">
                    {section.planned.map((item) => (
                      <li key={item}>
                        <StatusDot tone="lime" /> {item}
                      </li>
                    ))}
                  </ul>
                  <div className="platform-detail-meta">
                    <Badge tone="neutral">{section.status}</Badge>
                    <Link href="/pricing" className="text-link">
                      Pricing status <ArrowRight size={13} />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </section>
        );
      })}

      <section id="market" className="section section-dark">
        <div className="container">
          <div className="platform-market">
            <div>
              <Eyebrow>Local discovery</Eyebrow>
              <h2>Zimflix Market</h2>
              <p>
                Discover local makers and sellers. Browse products and creator work across entertainment, learning,
                music, sport and everyday Zimbabwean interests.
              </p>
              <div className="platform-detail-meta">
                <Badge tone="gold">Local makers</Badge>
                <Badge tone="outline">Seller profiles</Badge>
              </div>
            </div>
            <div className="market-layer-card">
              <ShoppingBag size={26} />
              <h3>What Market offers</h3>
              <ol className="number-list">
                <li>Seller and product discovery.</li>
                <li>Product details and local relevance.</li>
                <li>Delivery, returns and dispute routes documented per seller.</li>
                <li>Consumer-law and marketplace review for each operating market.</li>
              </ol>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHeading
            eyebrow="Platform services"
            title="One account across every destination."
            description="Authentication, catalogue, rights-cleared delivery, learning, creator tools, community and operations work together across Zimflix."
          />
          <div className="status-table-wrap">
            <table className="status-table">
              <thead>
                <tr>
                  <th scope="col">Capability</th>
                  <th scope="col">Experience</th>
                  <th scope="col">Service support</th>
                  <th scope="col">Features</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['Accounts and roles', 'Sign-up, sign-in, reset, settings', 'Supabase Auth + profile roles', 'Profiles + preferences + creator + admin'],
                  ['Catalogue', 'Browse, search, title pages', 'Published catalogue records + RLS', 'Titles + episodes + related + search'],
                  ['Playback', 'HLS-ready video and audio players', 'Licensed media + CDN + signed delivery', 'Progressive + HLS + captions + quality'],
                  ['Study', 'Curriculum, lessons, objectives', 'Reviewed lesson content + media', 'Practice + revision + resources'],
                  ['Creator tools', 'Studio, content and status views', 'Uploads, transcoding, moderation', 'Publishing + audience + community'],
                  ['Market', 'Product, seller and local discovery', 'Sellers, payments, fulfilment', 'Products + sellers + local + commerce'],
                  ['Admin', 'Waitlist and operations', 'Admin role or allowlist + server keys', 'Filters + pagination + CSV export'],
                ].map((row) => (
                  <tr key={row[0]}>
                    <td>{row[0]}</td>
                    <td>{row[1]}</td>
                    <td>{row[2]}</td>
                    <td>{row[3]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="section-tight section-alt">
        <div className="container">
          <div className="cta-band">
            <div>
              <Eyebrow>Stay close to the build</Eyebrow>
              <h2>Updates without the theatre.</h2>
              <p>Join the waitlist for launch information, or read the help centre for the current status of each feature.</p>
            </div>
            <div className="cta-band-actions">
              <Link className="btn btn-primary" href="/#waitlist">
                Join the waitlist <ArrowRight size={15} />
              </Link>
              <Link className="btn btn-secondary" href="/help">
                <BookOpen size={15} /> Help centre
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
