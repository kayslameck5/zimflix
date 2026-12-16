import type { Metadata } from 'next';
import Link from 'next/link';
import { Mail, MapPin, MessageSquare, ShieldCheck } from 'lucide-react';
import { ContactForm } from '@/components/contact-form';
import { Badge, Eyebrow, InfoNotice } from '@/components/ui';

export const metadata: Metadata = {
  title: 'Contact',
  description:
    'Contact the Zimflix team about creator programmes, Study, rights, Market, press, privacy, support and partnerships.',
};

export default function ContactPage() {
  return (
    <>
      <section className="marketing-hero contact-hero">
        <div className="container">
          <Eyebrow>Contact</Eyebrow>
          <h1>
            Start a conversation
            <br />
            with the <em>team.</em>
          </h1>
          <p>
            Reach Zimflix about creators, educators, Study, Market, press, partnerships, rights, privacy and support.
            Share what you are planning and we’ll route your enquiry.
          </p>
          <div className="marketing-hero-meta">
            <Badge tone="neutral">Contact team</Badge>
            <Badge tone="outline">Creator & educator enquiries</Badge>
            <Badge tone="outline">Rights & press</Badge>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="contact-layout">
            <div className="contact-form-card">
              <div className="contact-form-head">
                <MessageSquare size={19} />
                <div>
                  <h2>Send a message</h2>
                  <p>Fields marked by the browser as required must be completed.</p>
                </div>
              </div>
              <ContactForm />
            </div>
            <aside className="contact-aside">
              <div className="contact-info-card">
                <Mail size={18} />
                <h3>Email</h3>
                <p>Send your enquiry through this form.</p>
              </div>
              <div className="contact-info-card">
                <MapPin size={18} />
                <h3>Location</h3>
                <p>Zimflix is building with a Zimbabwe-first focus, for audiences across Zimbabwe and the diaspora.</p>
              </div>
              <div className="contact-info-card">
                <ShieldCheck size={18} />
                <h3>Rights and takedown</h3>
                <p>
                  For content notices, read the <Link href="/copyright">copyright and takedown process</Link> first. It
                  explains what information to include.
                </p>
              </div>
              <InfoNotice title="Urgent security issue">
                If you believe you have found a security vulnerability, do not post details publicly or send secrets.
                Use the contact form with the privacy topic and request a secure follow-up route.
              </InfoNotice>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
