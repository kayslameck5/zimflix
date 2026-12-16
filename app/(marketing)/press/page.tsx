import type { Metadata } from 'next';
import Link from 'next/link';
import { BookOpen, Building2, FileText, Landmark, Mail, Newspaper, ShieldQuestion } from 'lucide-react';
import { Badge, Eyebrow, SectionHeading } from '@/components/ui';

export const metadata: Metadata = {
  title: 'Press & investors',
  description: 'Zimflix press kit, product overview, brand assets, company information, research and contact.',
};

export default function PressPage() {
  return (
    <>
      <section className="marketing-hero">
        <div className="container">
          <Eyebrow>Press & investors</Eyebrow>
          <h1>News,<br />brand and <em>story.</em></h1>
          <p>
            Product overview, company information, approved brand assets, releases, research and press contacts for
            Zimflix.
          </p>
          <div className="marketing-hero-meta">
            <Badge tone="gold">Press kit</Badge>
            <Badge tone="neutral">Brand assets</Badge>
            <Badge tone="outline">Zimbabwe first</Badge>
          </div>
          <div className="marketing-hero-actions">
            <Link className="btn btn-primary" href="/contact">Contact press <Mail size={15} /></Link>
            <Link className="btn btn-secondary" href="/about">About Zimflix <ArrowRightIcon /></Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="press-grid">
            <div>
              <Eyebrow>At a glance</Eyebrow>
              <h2>A Zimbabwean entertainment and learning platform.</h2>
              <ul className="check-list">
                <li>Play: film, series, documentary, comedy, shorts and recorded sport.</li>
                <li>Study: ZIMSEC O-Level/A-Level and Cambridge IGCSE/AS/A-Level.</li>
                <li>Music and Voices: tracks, albums, playlists, podcasts, interviews and audio storytelling.</li>
                <li>Creator tools for creators, educators, publishers, artists, podcasters and partners.</li>
                <li>Market for local makers, sellers, products and creator work.</li>
                <li>Zimflix branding uses approved v1.3 assets including the protected gold Bird playmark.</li>
              </ul>
              <Link className="btn btn-primary btn-sm" href="/platform">Platform overview</Link>
            </div>
            <div className="press-facts">
              <article>
                <Building2 size={19} />
                <h3>Company</h3>
                <p>Leadership, registration, address, funding and partnership details are available on request.</p>
              </article>
              <article>
                <Landmark size={19} />
                <h3>Investors</h3>
                <p>Review Zimflix’s vision, market, product roadmap, governance and investor relations through contact.</p>
              </article>
              <article>
                <Newspaper size={19} />
                <h3>Media assets</h3>
                <p>Approved logo, wordmark, Bird, flag striped playmark, favicons, open graph artwork and product screens.</p>
              </article>
              <article>
                <ShieldQuestion size={19} />
                <h3>Fact checking</h3>
                <p>Contact press with your publication, deadline, claim and preferred response format.</p>
              </article>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <SectionHeading eyebrow="Press" title="What you can request" description="Contact Zimflix for verified information, interviews, product access and assets." />
          <div className="feature-grid">
            <article className="feature-card">
              <span className="feature-card-icon"><FileText size={18} /></span>
              <h3>Press kit</h3>
              <p>Logo, wordmark, product, leadership and company materials.</p>
            </article>
            <article className="feature-card">
              <span className="feature-card-icon"><BookOpen size={18} /></span>
              <h3>Research</h3>
              <p>Product notes, market research, audience insight, case studies and independent review opportunities.</p>
            </article>
            <article className="feature-card">
              <span className="feature-card-icon"><Mail size={18} /></span>
              <h3>Contact</h3>
              <p>Press, investor, partnership, creator and educator enquiries.</p>
            </article>
          </div>
        </div>
      </section>
    </>
  );
}

function ArrowRightIcon() {
  return <span aria-hidden="true">→</span>;
}
