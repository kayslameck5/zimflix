import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, BookOpen, GitCommitHorizontal, Sparkles } from 'lucide-react';
import { Badge, Eyebrow } from '@/components/ui';

export const metadata: Metadata = {
  title: 'Updates',
  description: 'What’s new across Zimflix web, app, Study, creator tools, Market, accounts and design.',
};

const updates = [
  {
    id: 'zimflix-web-client',
    date: '10 December 2026',
    type: 'Release',
    title: 'Zimflix web client',
    body: 'A complete Zimflix web experience with public pages, app destinations, account flows, responsive design, player interfaces and truthful empty states.',
    items: [
      'Play, Shorts, Study, Music, Voices, Sports and Market.',
      'System/Light/Dark theme, English, chiShona and isiNdebele contextual language, reduced motion and responsive layout.',
      'Watchlist, Library, History, Notifications, Profile, Settings, Creator Studio and protected Admin.',
    ],
  },
  {
    id: 'auth-and-data',
    date: '10 December 2026',
    type: 'Accounts',
    title: 'Accounts + secure access',
    body: 'Registration, verification, login, reset, profile, preferences, library, notifications and server-side permissions.',
    items: ['Secure session handling.', 'Creator + administrator roles.', 'Privacy-protected per-user data.'],
  },
  {
    id: 'database-proposal',
    date: '10 December 2026',
    type: 'Platform',
    title: 'Platform data model',
    body: 'Catalogue, content, episodes, Study, Music, Voices, Sports, Market, creator, community, reports and audience records.',
    items: ['Additive platform schema.', 'Row-level security.', 'Content, publishing, media and commerce integration points.'],
  },
  {
    id: 'study-and-creators',
    date: '10 December 2026',
    type: 'Creator',
    title: 'Study + creator workflows',
    body: 'Qualification-first Study, objectives, practice, revision, resources, creator profiles, content status, publishing, community, audience and revenue.',
    items: ['ZIMSEC + Cambridge frameworks.', 'Rights + content guidelines.', 'Creator + educator + partner enquiries.'],
  },
];

export default function UpdatesPage() {
  return (
    <>
      <section className="marketing-hero">
        <div className="container">
          <Eyebrow>Updates</Eyebrow>
          <h1>What’s new<br />at Zimflix.</h1>
          <p>Product updates across web, app, Study, creator, Market, accounts, security and content.</p>
          <div className="marketing-hero-meta">
            <Badge tone="gold">What’s new</Badge>
            <Badge tone="neutral">Zimflix web</Badge>
            <Badge tone="outline">Creator + Market</Badge>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="updates-list">
            {updates.map((update) => (
              <article className="update-card" id={update.id} key={update.id}>
                <div className="update-meta">
                  <span className="update-date">{update.date}</span>
                  <Badge tone={update.type === 'Release' ? 'green' : update.type === 'Platform' ? 'gold' : 'neutral'}>{update.type}</Badge>
                </div>
                <div className="update-copy">
                  <h2>{update.title}</h2>
                  <p className="update-lede">{update.body}</p>
                  <ul className="check-list">{update.items.map((item) => <li key={item}>{item}</li>)}</ul>
                </div>
              </article>
            ))}
          </div>

          <div className="update-next">
            <Sparkles size={22} />
            <div>
              <h2>Follow Zimflix</h2>
              <p>Product news, features and announcements. <Link href="/faq">Read FAQ</Link> · <Link href="/contact">Contact</Link>.</p>
            </div>
            <Link className="btn btn-primary btn-sm" href="/faq">Read FAQ <ArrowRight size={13} /></Link>
          </div>
          <p className="updates-note"><BookOpen size={15} /> More updates are added as new features, content, tools and experiences ship.</p>
          <p className="updates-note"><GitCommitHorizontal size={15} /> Latest release notes are also in the repository.</p>
        </div>
      </section>
    </>
  );
}
