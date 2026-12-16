import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, GraduationCap, ShoppingBag, Users, Video } from 'lucide-react';
import { Eyebrow, SectionHeading } from '@/components/ui';

export const metadata: Metadata = {
  title: 'Pricing',
  description: 'Zimflix plans for film, series, Study, Music, Voices, Sports, creators, education and Market.',
};

const plans = [
  { icon: Users, title: 'Everything', body: 'Film, series, shorts, Music, Voices, Sports, saved titles and personalisation.' },
  { icon: GraduationCap, title: 'Study', body: 'ZIMSEC and Cambridge learning, lesson objectives, practice, revision and resources.' },
  { icon: Video, title: 'Creator', body: 'Creator profiles, publishing, community, audience insight and revenue tools.' },
  { icon: ShoppingBag, title: 'Market', body: 'Local makers, seller tools, product discovery, delivery and commerce.' },
];

export default function PricingPage() {
  return (
    <>
      <section className="marketing-hero">
        <div className="container">
          <Eyebrow>Pricing</Eyebrow>
          <h1>Pricing<br />for Zimflix.</h1>
          <p>Contact Zimflix for current plan options, pricing, eligibility and creator or Market terms.</p>
          <div className="marketing-hero-actions">
            <Link className="btn btn-primary" href="/contact">Contact sales <ArrowRight size={15} /></Link>
            <Link className="btn btn-secondary" href="/register">Create an account</Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHeading
            eyebrow="Plan options"
            title="A Zimflix plan for every audience."
            description="Individuals, families, students, educators, creators, sellers and institutions can find a suitable plan. Contact Zimflix for current options, pricing and eligibility."
          />
          <div className="feature-grid">
            {plans.map((plan) => {
              const Icon = plan.icon;
              return (
                <article className="feature-card" key={plan.title}>
                  <span className="feature-card-icon"><Icon size={18} /></span>
                  <h3>{plan.title}</h3>
                  <p>{plan.body}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <div className="cta-band">
            <div>
              <Eyebrow>Find your fit</Eyebrow>
              <h2>Start with a conversation.</h2>
              <p>Tell us who you are, what you want to watch or create, your audience and your preferred schedule.</p>
            </div>
            <div className="cta-band-actions">
              <Link className="btn btn-primary" href="/contact">Contact Zimflix</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
