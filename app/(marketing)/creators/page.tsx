import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, BadgeCheck, FileSignature, Mic2, ShoppingBag, Video } from 'lucide-react';
import { Badge, Eyebrow, SectionHeading } from '@/components/ui';

export const metadata: Metadata = {
  title: 'For creators',
  description: 'Zimflix for creators, educators, musicians, podcasters, athletes, publishers, sellers and partners.',
};

const audiences = [
  { icon: Video, title: 'Film & series', body: 'Filmmakers, documentary, comedy, shorts, creators and publishers.' },
  { icon: Mic2, title: 'Music + voices', body: 'Artists, producers, singers, podcasters, interviewers and audio storytellers.' },
  { icon: FileSignature, title: 'Study + education', body: 'Teachers, lecturers, curriculum authors, exam reviewers and educational creators.' },
  { icon: BadgeCheck, title: 'Sport + community', body: 'Athletes, teams, coaches, clubs, event makers and sport documentary creators.' },
  { icon: ShoppingBag, title: 'Local makers', body: 'Sellers, artists, entrepreneurs, designers, food makers, crafters and cultural producers.' },
];

const checklist = [
  'Confirm ownership, licences, consent, clearance, territory, duration, exclusivity, attribution and restrictions.',
  'Prepare accurate title, description, category, language, credit, captions, transcripts, artwork and metadata.',
  'Confirm age suitability, content guidelines, takedown, copyright, safety and consumer requirements.',
  'Confirm video, audio, image, document or product formats and technical requirements.',
  'Identify your audience, community, region, goal, collaborators and contact route.',
];

export default function CreatorsPage() {
  return (
    <>
      <section className="marketing-hero creator-hero">
        <div className="container">
          <Eyebrow>Zimflix for creators</Eyebrow>
          <h1>Your work.<br />Your terms. <em>On record.</em></h1>
          <p>
            Creators, educators, musicians, podcasters, athletes, publishers, sellers and partners can share work,
            reach Zimbabwean and diaspora audiences, and connect with Zimflix.
          </p>
          <div className="marketing-hero-meta">
            <Badge tone="gold">Creator studio</Badge>
            <Badge tone="neutral">Content + rights</Badge>
            <Badge tone="outline">Community + audience</Badge>
          </div>
          <div className="marketing-hero-actions">
            <Link className="btn btn-primary" href="/contact">Contact creators <ArrowRight size={15} /></Link>
            <Link className="btn btn-secondary" href="/content-guidelines">Content guidelines</Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHeading eyebrow="Who we welcome" title="Zimbabwean voices. Many formats." description="Contact Zimflix with your work, rights, community and goals." />
          <div className="principle-grid">
            {audiences.map((item) => {
              const Icon = item.icon;
              return (
                <article className="principle-card" key={item.title}>
                  <Icon size={19} />
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <div className="split-section">
            <div>
              <Eyebrow>Creator checklist</Eyebrow>
              <h2>Start with clear work. Keep clear records.</h2>
              <p>A simple checklist helps creators prepare accurate, rights-cleared content and a smoother conversation.</p>
              <ul className="check-list">{checklist.map((item) => <li key={item}>{item}</li>)}</ul>
            </div>
            <div className="feature-grid creator-feature-grid">
              <article className="feature-card"><h3>Content + rights</h3><p>Original, licensed, accurately credited and appropriately classified work.</p></article>
              <article className="feature-card"><h3>Audience + community</h3><p>Zimbabwean and diaspora audiences, followers, conversation and discovery.</p></article>
              <article className="feature-card"><h3>Support + disputes</h3><p>Content guidelines, copyright, takedown, moderation, creator support and appeals.</p></article>
              <article className="feature-card"><h3>Rights + credit</h3><p>Clearance, licensing, attribution, exclusivity, territory and rights information.</p></article>
            </div>
          </div>
        </div>
      </section>

      <section className="section-tight section-dark">
        <div className="container">
          <div className="cta-band">
            <div>
              <Eyebrow>Partner with Zimflix</Eyebrow>
              <h2>Bring your work to Zimflix.</h2>
              <p>Share what you make, what rights you hold, who you want to reach and what you hope to build.</p>
            </div>
            <div className="cta-band-actions">
              <Link className="btn btn-primary" href="/contact">Contact Zimflix</Link>
              <Link className="btn btn-secondary" href="/copyright">Rights + takedown</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
