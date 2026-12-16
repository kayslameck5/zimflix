import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  Bird,
  Compass,
  Eye,
  Flag,
  HeartHandshake,
  Languages,
  MapPin,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { BrandMark, FlagStripe } from '@/components/brand';
import { Badge, Eyebrow, SectionHeading } from '@/components/ui';

export const metadata: Metadata = {
  title: 'About Zimflix',
  description:
    'Why Zimflix exists: a Zimbabwe-first entertainment and learning platform built around stories, sound, learning and local makers.',
};

const principles = [
  {
    icon: Eye,
    title: 'Clear, credible presentation',
    body: 'Zimflix presents what is available, what is coming and what needs review instead of dressing a mock-up up as a shipped service.',
  },
  {
    icon: ShieldCheck,
    title: 'Rights are not a footnote',
    body: 'Film, music, sport and lessons carry different rights. Every catalogue record is designed to hold a rights and publication state that operators can inspect.',
  },
  {
    icon: Languages,
    title: 'Zimbabwean languages deserve care',
    body: 'English is the initial interface language. Shona and isiNdebele greetings are a first step; full localisation will be reviewed by native speakers, not assumed.',
  },
  {
    icon: Users,
    title: 'Build for the audience that exists',
    body: 'Device diversity and data cost are central constraints, not edge cases. Data-saver controls and audio-first options are part of the product plan.',
  },
  {
    icon: HeartHandshake,
    title: 'Credit the maker',
    body: 'Creator profiles and clear attribution are part of the catalogue model. A platform that hides the people behind the work is not a cultural home.',
  },
  {
    icon: Compass,
    title: 'Published only when verified',
    body: 'Where the plan changes, status pages change with it. Launch timing, pricing, catalogue details and availability are published only when verified.',
  },
];

export default function AboutPage() {
  return (
    <>
      <section className="marketing-hero about-hero">
        <div className="container">
          <Eyebrow>About Zimflix</Eyebrow>
          <h1>
            A home for the work
            <br />
            we already <em>carry.</em>
          </h1>
          <p>
            Zimbabwe has no shortage of stories, sound, knowledge or makers. Zimflix exists to give that work a
            durable, well-built digital home — and to be honest with audiences while that home is still being built.
          </p>
          <div className="marketing-hero-meta">
            <Badge tone="gold">Zimbabwe first</Badge>
            <Badge tone="neutral">Diaspora aware</Badge>
            <Badge tone="outline">Local + global</Badge>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="about-intro">
            <div className="about-mark">
              <BrandMark size={190} priority />
              <FlagStripe />
              <p>
                The approved Zimflix v1.3 playmark places the gold Zimbabwe Bird inside a play symbol built from the
                national flag colours. The bird is never redrawn, distorted, cropped or covered.
              </p>
            </div>
            <div>
              <Eyebrow>Why this exists</Eyebrow>
              <h2>Distribution should not be the wall between a story and its audience.</h2>
              <p>
                Zimflix creates a durable, well-built digital home for Zimbabwean stories, sound, knowledge, learning
                and makers. One platform can carry different formats without flattening their distinct traditions.
              </p>
              <p>
                Catalogue, licensed media, commerce, learning and mobile experiences come together under one account,
                one standard of care and clearly presented rights.
              </p>
              <div className="about-facts">
                <div>
                  <MapPin size={16} />
                  <b>Zimbabwe first</b>
                  <span>Local stories, creators, curricula and context.</span>
                </div>
                <div>
                  <Flag size={16} />
                  <b>Flag colours, used with intent</b>
                  <span>Green-led brand with red, yellow, black and white accents.</span>
                </div>
                <div>
                  <Bird size={16} />
                  <b>The Bird, preserved</b>
                  <span>Approved artwork, treated as a protected brand asset.</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <SectionHeading
            eyebrow="Operating principles"
            title="What we are willing to be judged on."
            description="These principles apply to the website you are reading now, not only to a future product."
          />
          <div className="principle-grid principle-grid-wide">
            {principles.map((principle) => {
              const Icon = principle.icon;
              return (
                <article className="principle-card" key={principle.title}>
                  <Icon size={19} />
                  <h3>{principle.title}</h3>
                  <p>{principle.body}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="split-section">
            <div>
              <Eyebrow>Who is building it</Eyebrow>
              <h2>A small, deliberate build — not a fictional company page.</h2>
              <p>
                Zimflix is built with a Zimbabwe-first focus. We are not publishing invented team biographies, fictional
                offices, fabricated investor logos or partner claims. Company, leadership and investor details appear
                when verified.
              </p>
              <p>
                Audit, data model, route status and build notes live in repository documentation so contributors can
                continue without guessing.
              </p>
              <Link className="text-link" href="/press">
                Press and investor information <ArrowRight size={14} />
              </Link>
            </div>
            <div className="about-status-card">
              <Sparkles size={20} />
              <h3>Current status</h3>
              <dl>
                <div>
                  <dt>Website</dt>
                  <dd>Zimflix web</dd>
                </div>
                <div>
                  <dt>Accounts</dt>
                  <dd>Profiles + preferences + roles</dd>
                </div>
                <div>
                  <dt>Catalogue</dt>
                  <dd>Film, series, shorts, music + Study</dd>
                </div>
                <div>
                  <dt>Playback</dt>
                  <dd>Video + audio + Study + sport</dd>
                </div>
                <div>
                  <dt>Pricing</dt>
                  <dd>Market + subscriptions</dd>
                </div>
                <div>
                  <dt>Audience</dt>
                  <dd>Zimbabwe + diaspora</dd>
                </div>
              </dl>
              <Link className="btn btn-secondary btn-block" href="/help">
                Read the help centre
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section-tight section-dark">
        <div className="container">
          <div className="cta-band">
            <div>
              <Eyebrow>Our next</Eyebrow>
              <h2>The audience is part of the build.</h2>
              <p>Join the launch list for verified updates, or contact the team with a rights, study or partnership enquiry.</p>
            </div>
            <div className="cta-band-actions">
              <Link className="btn btn-primary" href="/#waitlist">
                Join the waitlist <ArrowRight size={15} />
              </Link>
              <Link className="btn btn-secondary" href="/contact">
                Contact Zimflix
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
