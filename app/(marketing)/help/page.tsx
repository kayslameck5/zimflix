import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  GraduationCap,
  Headphones,
  LifeBuoy,
  LockKeyhole,
  Mic2,
  PlayCircle,
  ShieldCheck,
  ShoppingBag,
  Trophy,
  UserRound,
} from 'lucide-react';
import { Eyebrow } from '@/components/ui';

export const metadata: Metadata = {
  title: 'Help centre',
  description: 'Help with Zimflix playback, accounts, Study, Music, Voices, Sports, Market, creator access and privacy.',
};

const sections = [
  {
    id: 'getting-started',
    title: 'Getting started',
    items: [
      { q: 'How do I create an account?', a: 'Choose Create account, enter your details, verify your email if prompted, then sign in. Complete your profile and preferences.' },
      { q: 'How do I find something to watch or listen to?', a: 'Use Home, Browse, Search or a destination. Filter by format, creator, subject, genre, discipline, language or topic. Open a title for details, episodes and available media.' },
      { q: 'Can I save titles and pick up where I left off?', a: 'Add titles to Watchlist. Review Library, History and Continue watching. Keep your account signed in and check your connection if progress does not sync.' },
      { q: 'What if a title will not play?', a: 'Check your connection, choose a lower quality, reload, update your browser or app, verify your account and territory, or choose another title. Contact Support if playback still fails.' },
    ],
  },
  {
    id: 'playback',
    title: 'Catalogue and playback',
    items: [
      { q: 'What is included in Zimflix Play?', a: 'Film, series, documentary, comedy, short films and related collections, with captions, subtitles, transcripts, episodes and recommendations when supplied.' },
      { q: 'What are Zimflix Shorts?', a: 'Short stories, music, comedy, sport moments, creator updates and recorded highlights. Save, share, follow and discover creators.' },
      { q: 'Can I choose captions, subtitles and audio tracks?', a: 'Choose a caption or subtitle track when one is attached. Use audio-language and transcript options when supplied. Check your device settings and track selection.' },
      { q: 'Can I control quality, speed and data use?', a: 'Use quality, playback speed, captions and data-saver preferences when available. Choose a lower quality on limited connections.' },
    ],
  },
  {
    id: 'study',
    title: 'Zimflix Study',
    items: [
      { q: 'Which Study pathways are covered?', a: 'ZIMSEC O-Level and A-Level plus Cambridge IGCSE, AS Level and A Level. Browse by curriculum, qualification, subject, topic and objective.' },
      { q: 'What is in a lesson?', a: 'Objectives, teaching video, worked examples, practice, revision, resources, captions and transcripts when supplied. Related lessons continue a topic sequence.' },
      { q: 'Can educators use Zimflix Study?', a: 'Use classroom lessons, objectives, recordings and resources. Educator enquiries can share subject, qualification, teaching experience and curriculum expertise.' },
      { q: 'Where can I check syllabus details?', a: 'Confirm syllabus version, exam rules, accreditation and requirements with your school, institution or official exam board.' },
    ],
  },
  {
    id: 'music-voices-sports',
    title: 'Music, Voices & Sports',
    items: [
      { q: 'What music is available?', a: 'Artists, tracks, albums, playlists, music videos and releases. Discover by artist, genre, language, mood, collection and region.' },
      { q: 'What are Zimflix Voices?', a: 'Podcasts, interviews, audio storytelling, documentary, culture, business, society, faith, sport and conversations from Zimbabwe and the diaspora.' },
      { q: 'What Sports content is included?', a: 'Recorded highlights, replays, interviews, analysis and documentaries. Filter by discipline, team, event type and date.' },
      { q: 'Can creators share music, podcasts or sport?', a: 'Creator studio supports creator content, rights, processing, publishing, community and audience tools. Content must meet rights, quality and content-guideline requirements.' },
    ],
  },
  {
    id: 'market',
    title: 'Zimflix Market',
    items: [
      { q: 'What can I find in Market?', a: 'Discover local makers, sellers, products and creator work. Browse product details, seller profiles, pricing, availability, delivery and returns when supplied.' },
      { q: 'Can I contact a seller?', a: 'Use seller contact options when offered, or contact Zimflix for a creator, seller or partnership enquiry.' },
      { q: 'Can I sell or share my work?', a: 'Contact Zimflix about products, services, creator work or local making. Share what you make, what rights you hold and who you want to reach.' },
      { q: 'What if something is unavailable?', a: 'Check region, schedule, inventory, account and rights. Contact the seller when offered or choose another item.' },
    ],
  },
  {
    id: 'accounts',
    title: 'Accounts',
    items: [
      { q: 'How do I reset my password or verify my email?', a: 'Use Forgot password, Verify email, Settings → Account, or a verification link in your inbox. Check spam and request a fresh link if needed.' },
      { q: 'What can I change in Settings?', a: 'Profile, username, bio, avatar, email, password, security, language, theme, playback, captions, autoplay, data, notifications, creator and privacy preferences where available.' },
      { q: 'Can I request my data, correct it or delete it?', a: 'Contact Privacy. You may request access, correction, export or deletion. Verify identity. Some records may need retention for legal, security, dispute, tax or operational reasons.' },
      { q: 'How do I report content or a security issue?', a: 'Use Report when offered, Content guidelines, Copyright & takedown, or Contact. Do not send secrets publicly. Security reports should request a secure follow-up.' },
    ],
  },
  {
    id: 'creator',
    title: 'Creator studio',
    items: [
      { q: 'What can creators manage?', a: 'Creator content, drafts, published work, processing, rights, credit, captions, thumbnails, audience insight, community, support and disputes where available.' },
      { q: 'What content can I share?', a: 'Original or properly licensed work with required clearance, accurate attribution, correct maturity ratings, suitable captions and content-guideline compliance.' },
      { q: 'Can I see performance?', a: 'Review playback, completion, audience, engagement, follower and revenue insight where available, with clear definitions and privacy protections.' },
      { q: 'Can educators, musicians, podcasters and sellers join?', a: 'Contact Zimflix with your work, rights, subject or product, intended audience and what you want to achieve.' },
    ],
  },
];

const helpCards = [
  { icon: PlayCircle, title: 'Catalogue and playback', body: 'Find titles, choose captions, adjust quality and resolve playback.', href: '#playback' },
  { icon: GraduationCap, title: 'Zimflix Study', body: 'Qualifications, lessons, objectives, practice and educator support.', href: '#study' },
  { icon: Headphones, title: 'Music', body: 'Artists, tracks, albums, playlists and music videos.', href: '#music-voices-sports' },
  { icon: Mic2, title: 'Voices', body: 'Podcasts, interviews, audio stories and episodes.', href: '#music-voices-sports' },
  { icon: Trophy, title: 'Sports', body: 'Recorded highlights, replays, interviews and analysis.', href: '#music-voices-sports' },
  { icon: ShoppingBag, title: 'Zimflix Market', body: 'Products, sellers, delivery, returns and local discovery.', href: '#market' },
  { icon: UserRound, title: 'Accounts', body: 'Registration, verification, profile, preferences and security.', href: '#accounts' },
  { icon: BookOpen, title: 'Creator studio', body: 'Content, community, audience insight and creator resources.', href: '#creator' },
  { icon: ShieldCheck, title: 'Privacy and safety', body: 'Data, cookies, reporting and takedown.', href: '/privacy' },
  { icon: LockKeyhole, title: 'Security', body: 'Secure access and server-side permissions.', href: '/privacy#security' },
  { icon: LifeBuoy, title: 'Contact support', body: 'Get help with a specific problem or question.', href: '/contact' },
];

export default function HelpPage() {
  return (
    <>
      <section className="marketing-hero">
        <div className="container">
          <Eyebrow>Help centre</Eyebrow>
          <h1>Straight answers,<br />quick solutions.</h1>
          <p>Help with Zimflix playback, accounts, Study, Music, Voices, Sports, Market, creator tools and privacy.</p>
          <div className="marketing-hero-actions">
            <Link className="btn btn-primary" href="/contact">Contact support <ArrowRight size={15} /></Link>
            <Link className="btn btn-secondary" href="/faq">Read FAQ</Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="help-grid">
            {helpCards.map((card) => {
              const Icon = card.icon;
              return (
                <Link href={card.href} className="help-card" key={card.title}>
                  <Icon size={22} />
                  <h3>{card.title}</h3>
                  <p>{card.body}</p>
                </Link>
              );
            })}
          </div>

          <div className="faq-groups help-faq-groups">
            {sections.map((section) => (
              <section className="faq-group" id={section.id} key={section.id}>
                <h2>{section.title}</h2>
                <div className="faq-list">
                  {section.items.map((item) => (
                    <details key={item.q}>
                      <summary>{item.q}</summary>
                      <div className="faq-answer"><p>{item.a}</p></div>
                    </details>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
