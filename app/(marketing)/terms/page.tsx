import type { Metadata } from 'next';
import Link from 'next/link';
import { LegalDoc } from '@/components/legal';

export const metadata: Metadata = {
  title: 'Terms of use',
  description: 'Zimflix terms for website, app, accounts, content, creator, Study, Market, payments and community.',
};

export default function TermsPage() {
  return (
    <LegalDoc
      slug="terms"
      title="Terms of use"
      summary="The rules for using Zimflix, creating an account, publishing content, learning, shopping and connecting with creators."
    >
      <h2>1. Accepting these terms</h2>
      <p>
        By using Zimflix you accept these terms and the <Link href="/privacy">privacy notice</Link>,{' '}
        <Link href="/content-guidelines">content guidelines</Link>, <Link href="/copyright">copyright process</Link>,
        service-specific terms and any seller or creator terms shown at time of use.
      </p>

      <h2>2. Who we are</h2>
      <p>
        “Zimflix” refers to the Zimflix website, apps, services, content and brand. Contact Zimflix with questions,
        rights, creator, Market, privacy or support enquiries through the <Link href="/contact">contact form</Link>.
      </p>

      <h2>3. Using Zimflix</h2>
      <p>Use Zimflix for lawful purposes. You must not:</p>
      <ul>
        <li>gain unauthorised access to any account, server, database, media, payment or administrative area;</li>
        <li>probe, scan or test security except through a coordinated disclosure route;</li>
        <li>interfere with availability, including automated load, scraping at scale, spam or denial-of-service activity;</li>
        <li>submit unlawful, misleading, malicious, infringing, harmful or disallowed content;</li>
        <li>impersonate Zimflix, a creator, educator, artist, seller or another person;</li>
        <li>distribute malware, stolen data, fraudulent offers or unauthorised payment requests; or</li>
        <li>use Zimflix in a way that harms people, communities, creators, sellers or rights holders.</li>
      </ul>
      <p>
        We may restrict, suspend or remove access where we reasonably believe these rules have been broken or where
        needed to protect users, rights holders, the service or applicable law.
      </p>

      <h2>4. Accounts + security</h2>
      <ul>
        <li>Provide accurate information and keep your credentials secure.</li>
        <li>You are responsible for activity under your account, subject to applicable law.</li>
        <li>Email verification, multi-factor authentication and identity checks may be required.</li>
        <li>Viewer, creator, educator, moderator, admin and seller permissions are checked server-side.</li>
        <li>Suspicious access, scraping, fraud or policy breaches may result in restriction or account termination.</li>
      </ul>
      <p>
        Zimflix will not ask for your password by email or direct message. Security reports should not include secrets.
      </p>

      <h2>5. Content + intellectual property</h2>
      <p>
        Film, series, shorts, music, podcasts, sports recordings, lessons, images, captions, artwork, community content
        and other material are protected by intellectual-property and related rights.
      </p>
      <p>
        Nothing grants permission to download, re-upload, rebroadcast, publicly perform, commercially exploit or train
        systems on Zimflix or third-party work except where expressly permitted. Keep credit, attribution and rights
        information accurate.
      </p>
      <p>
        Content listings and descriptions are informational. Playback, downloads, territories, devices, schedules,
        subtitles, audio tracks, recommendations and availability vary. Content is delivered only where rights permit.
      </p>

      <h2>6. Creators + contributed content</h2>
      <p>
        Before publishing, creators must confirm they hold all necessary rights, licences, consents and permissions;
        accurately identify credit and restrictions; supply truthful metadata; set appropriate maturity and audience
        information; and comply with these terms and content guidelines.
      </p>
      <p>
        Registering interest does not create a content licence. If a creator licence or separate contributor agreement
        is shown, you must accept it before submitting. You retain your rights except for permissions you grant.
      </p>
      <p>
        You are responsible for responding to corrections, reports, disputes and takedowns. Zimflix may restrict,
        correct, remove, age-limit or archive content to enforce rights, safety, legal or policy requirements.
      </p>

      <h2>7. Zimflix Study</h2>
      <p>
        Study is an independent learning service. Check current official syllabi, exam rules, school requirements,
        qualification status, accreditation, teacher guidance and examination regulations. Lessons do not replace
        official materials or guarantee any grade, pass, admission or educational outcome.
      </p>

      <h2>8. Zimflix Market</h2>
      <p>
        Marketplace listings are provided by sellers. Review product details, condition, pricing, currency, taxes,
        availability, shipping, pickup, returns, refunds, warranties, restrictions and seller terms before buying or
        selling. Products must be legal, accurately described, safe and properly licensed.
      </p>
      <p>
        Seller verification, product responsibility, payment processing, order fulfilment, cancellations, refunds,
        disputes, remedies and consumer protection are governed by marketplace terms and applicable law. A seller
        responds for its products and commitments.
      </p>

      <h2>9. Pricing + payments</h2>
      <p>
        Prices, plan inclusions, taxes, fees, billing periods, renewals, discounts, promotions, cancellation, refunds,
        payouts and payment methods are shown before purchase. Current pricing appears on Pricing, checkout or a
        separate seller agreement. Additional charges or changes are communicated as required by applicable law.
      </p>
      <p>
        Payments are processed securely. You must provide accurate billing and payment information. You are responsible
        for applicable taxes and for purchases made with your account. Refund and cancellation rules appear at checkout
        and in applicable plan, marketplace or seller terms.
      </p>

      <h2>10. Availability + changes</h2>
      <p>
        Zimflix, content, creator tools, Market, subscriptions and features may change, be added, removed or restricted.
        We may suspend service for maintenance, security, safety, legal, rights, operational or commercial reasons.
        We do not promise uninterrupted availability, error-free operation or that any particular feature remains
        available.
      </p>

      <h2>11. Disclaimers + liability</h2>
      <p>
        Content, recommendations, educational material, product listings, third-party services, websites, communications
        and tools are provided on an “as available” basis. To the maximum extent permitted by applicable law, we make no
        warranties, express or implied, including fitness for a particular purpose, accuracy, title, quality,
        non-infringement or uninterrupted availability. Applicable consumer, statutory and other rights are not excluded.
      </p>
      <p>
        To the maximum extent permitted by applicable law, Zimflix is not liable for indirect or consequential loss,
        lost profit, lost data or loss arising from third-party action or content. Nothing in these terms excludes
        liability that cannot lawfully be excluded. Specific marketplace, creator, seller or plan terms may add rights.
      </p>
      <p>
        Third-party links, products, services, artwork, recordings, licensed content and seller content are not
        controlled by Zimflix. We are not responsible for third-party content, offers or practices except as required
        by law or a specific agreement.
      </p>

      <h2>12. Reporting + takedown</h2>
      <p>
        Report infringing, harmful, unsafe or unlawful material through <Link href="/copyright">copyright & takedown</Link>,{' '}
        <Link href="/content-guidelines">content guidelines</Link> or Contact. We may restrict access while a report is
        reviewed.
      </p>

      <h2>13. Governing law + contact</h2>
      <p>
        These terms are governed by the laws of Zimbabwe, with disputes subject to competent Zimbabwean courts,
        without excluding mandatory rights or dispute routes in your jurisdiction. Questions use the contact form.
      </p>
    </LegalDoc>
  );
}
