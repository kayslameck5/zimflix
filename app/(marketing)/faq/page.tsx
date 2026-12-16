import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, BookOpen, HelpCircle, ShieldCheck } from 'lucide-react';
import { Eyebrow } from '@/components/ui';

export const metadata: Metadata = {
  title: 'FAQ',
  description:
    'Frequently asked questions about Zimflix Play, Shorts, Study, Music, Voices, Sports, Market, accounts, rights and privacy.',
};

const groups = [
  {
    id: 'getting-started',
    title: 'Getting started',
    items: [
      {
        q: 'What is Zimflix?',
        a: 'Zimflix is a Zimbabwean entertainment and learning platform. Discover film, series, shorts, documentary, comedy, recorded sport, music, podcasts and audio storytelling. Study brings ZIMSEC and Cambridge learning pathways into one home.',
      },
      {
        q: 'What can I watch and listen to?',
        a: 'Browse published titles, shorts, recorded sport, music videos, tracks, albums, podcasts and playlists. Search by title, creator, subject, genre, discipline or topic, then open a title to see its details, episodes and available media.',
      },
      {
        q: 'Can I create an account?',
        a: 'Register with your name, username, email address and password. Verify your email if prompted, then sign in. Choose your preferred language, theme, playback, captions and autoplay settings.',
      },
      {
        q: 'Can I use Zimflix on my phone, tablet or television?',
        a: 'Zimflix supports responsive web viewing on phones, tablets, laptops and desktops. Check Help for supported browsers and any available apps. Adjust quality, captions and data preferences where offered.',
      },
    ],
  },
  {
    id: 'your-account',
    title: 'Your account',
    items: [
      {
        q: 'Can I save titles and follow creators?',
        a: 'Add titles to your watchlist, review watch history, save playlists, follow creators, mark notifications read and keep your progress. Library entries are tied to your account.',
      },
      {
        q: 'Can I use captions, subtitles, transcripts and audio languages?',
        a: 'Choose captions when a title has caption tracks. Choose subtitles when supplied. Use transcripts and audio languages when available. Your account can make captions default when you prefer.',
      },
      {
        q: 'Can I reset my password or verify my email?',
        a: 'Use Forgot password to request a reset link, Verify email to resend verification, and Settings → Account for profile, password and security. Check your inbox and spam folder.',
      },
      {
        q: 'Which languages are supported?',
        a: 'English is the default. You can choose chiShona or isiNdebele for interface preferences and contextual greetings. Content language depends on the record; subtitles and audio tracks appear when supplied.',
      },
    ],
  },
  {
    id: 'study',
    title: 'Zimflix Study',
    items: [
      {
        q: 'Which qualifications are covered?',
        a: 'ZIMSEC O-Level and A-Level plus Cambridge IGCSE, AS Level and A Level. Lessons are organised by curriculum, qualification, subject, topic and objective. Check the current syllabus version with your school or exam board.',
      },
      {
        q: 'What is in a lesson?',
        a: 'Clear objectives, teaching video where useful, worked examples, practice, revision prompts, attached resources, transcripts and captions when supplied. Related lessons help you continue a topic sequence.',
      },
      {
        q: 'Can teachers use Zimflix Study?',
        a: 'Educators can use classroom-friendly lessons, objectives, resources and recorded teaching. Creator and educator enquiries can submit a subject, qualification and teaching experience.',
      },
      {
        q: 'Does Study guarantee results or accreditation?',
        a: 'Zimflix Study is a learning tool. Confirm syllabus details, assessment requirements and accreditation with your school, institution or exam board.',
      },
    ],
  },
  {
    id: 'music-voices-sports',
    title: 'Music, Voices & Sports',
    items: [
      {
        q: 'What music is available?',
        a: 'Discover artists, tracks, albums, playlists, music videos and releases across Zimbabwean music. Filter by artist, genre, language, mood and collection.',
      },
      {
        q: 'What are Voices?',
        a: 'Podcasts, interviews, audio storytelling, conversations, documentaries and long-form voices from Zimbabwe and the diaspora. Browse by category and episode.',
      },
      {
        q: 'What sport is included?',
        a: 'Recorded highlights, replays, interviews, analysis and sport documentaries across disciplines. Filter by sport, team, event type and date.',
      },
      {
        q: 'Can creators upload music, podcasts or sport recordings?',
        a: 'Creator studio gives verified creators content status, rights, processing, publishing, community and audience tools. Upload formats, limits, processing time and quality checks depend on account and content type.',
      },
    ],
  },
  {
    id: 'market',
    title: 'Zimflix Market',
    items: [
      {
        q: 'What can I find in Market?',
        a: 'Discover local makers, sellers, products and creator work. Browse product details and seller profiles, with pricing, availability, delivery and returns information when supplied.',
      },
      {
        q: 'Can creators and sellers share their work?',
        a: 'Creator and seller enquiries can introduce products, services, music, film, education and local work. Requirements depend on product type, rights, verification and market.',
      },
      {
        q: 'Can I contact a seller?',
        a: 'Use seller contact options when offered, or contact Zimflix for a creator, seller or partnership enquiry. Share what you make, what rights you hold and where you want to reach audiences.',
      },
      {
        q: 'What if a product is out of stock?',
        a: 'Check availability before choosing a product. Contact the seller when offered, choose another in-stock product, or check back for updates.',
      },
    ],
  },
  {
    id: 'rights-and-privacy',
    title: 'Rights, safety & privacy',
    items: [
      {
        q: 'What content can creators publish?',
        a: 'Only content with the required rights, permissions, clearance, accurate credit and correct metadata. Content must follow the content guidelines, be suitable for its audience and not infringe another person’s rights.',
      },
      {
        q: 'How do I report a problem?',
        a: 'Use Report on a title, episode, short, profile or product when offered. For copyright, trademark, rights or takedown claims, use Copyright & takedown. For other help, use Contact.',
      },
      {
        q: 'How is my data protected?',
        a: 'Zimflix uses secure authentication, per-account data, row-level access controls and server-side permission checks. Admin access requires an administrator role or authorised allowlist. Review Privacy and Cookies for storage, sharing, retention and choices.',
      },
      {
        q: 'Can I request a copy or deletion of my data?',
        a: 'Use Contact → Privacy to request access, correction, export or deletion. We verify your identity. Some records must be retained for security, legal, tax, dispute or operational reasons.',
      },
    ],
  },
  {
    id: 'troubleshooting',
    title: 'Troubleshooting',
    items: [
      {
        q: 'A title will not play. What can I do?',
        a: 'Check your connection, restart the app, choose a lower quality, update your browser or app, disable VPNs if permitted, verify territory and account eligibility, then reload. Use Report if the title remains unavailable.',
      },
      {
        q: 'Captions or audio are missing. What can I do?',
        a: 'Confirm that captions, subtitles, audio languages or transcripts are attached. Check your track selection and device settings. Report an inaccurate or missing track.',
      },
      {
        q: 'My library or history is not updating.',
        a: 'Confirm you are signed in to the same account, refresh, check your connection, and allow sync time. Clear stale app cache if supported. Contact Support if changes still do not appear.',
      },
      {
        q: 'What is an empty list or unavailable title?',
        a: 'An empty list means no matching published records in that view. An unavailable title may depend on region, account, schedule, rights or service status. Try another title or check back.',
      },
    ],
  },
];

export default function FaqPage() {
  return (
    <>
      <section className="marketing-hero">
        <div className="container">
          <Eyebrow>FAQ</Eyebrow>
          <h1>
            Everything you need
            <br />
            to get <em>started.</em>
          </h1>
          <p>
            Answers for audiences, creators, educators and sellers across Zimflix Play, Shorts, Study, Music, Voices,
            Sports and Market.
          </p>
          <div className="marketing-hero-actions">
            <Link className="btn btn-primary" href="/help">
              Open help centre <ArrowRight size={15} />
            </Link>
            <Link className="btn btn-secondary" href="/contact">Contact Zimflix</Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <nav className="filter-chips faq-index" aria-label="FAQ categories">
            {groups.map((group) => (
              <a key={group.id} className="chip" href={`#${group.id}`}>{group.title}</a>
            ))}
          </nav>

          <div className="faq-groups">
            {groups.map((group) => (
              <section className="faq-group" id={group.id} key={group.id}>
                <h2>{group.title}</h2>
                <div className="faq-list">
                  {group.items.map((item) => (
                    <details key={item.q}>
                      <summary>{item.q}</summary>
                      <div className="faq-answer"><p>{item.a}</p></div>
                    </details>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <div className="faq-footer-cta">
            <span className="faq-footer-icon"><HelpCircle size={22} /></span>
            <div>
              <h2>Need a straight answer?</h2>
              <p>Contact Zimflix with your question, account type, content type or market. We’ll point you to the right place.</p>
              <div className="inline-links">
                <Link className="btn btn-primary btn-sm" href="/contact">Contact <ArrowRight size={13} /></Link>
                <Link className="btn btn-secondary btn-sm" href="/updates"><BookOpen size={13} /> What’s new</Link>
                <Link className="btn btn-ghost btn-sm" href="/privacy"><ShieldCheck size={13} /> Privacy</Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
