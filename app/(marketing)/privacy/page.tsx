import type { Metadata } from 'next';
import Link from 'next/link';
import { LegalDoc } from '@/components/legal';

export const metadata: Metadata = {
  title: 'Privacy notice',
  description: 'Zimflix privacy notice covering website, accounts, catalogue, waitlist, local preferences, creator tools and security.',
};

export default function PrivacyPage() {
  return (
    <LegalDoc
      slug="privacy"
      title="Privacy notice"
      summary="What Zimflix collects, why, where it goes, and what you can ask us to do with it."
    >
      <h2>1. Scope</h2>
      <p>
        This notice covers the Zimflix website, accounts, catalogue, learning, playback, creator tools, Market,
        waitlist and support.
      </p>

      <h2>2. What we collect</h2>
      <ul>
        <li>
          <strong>Waitlist details:</strong> email address, optional name and optional interest category. These are
          submitted to the waitlist endpoint and stored in the existing Supabase waitlist table when the service is
          reachable.
        </li>
        <li>
          <strong>Contact message details:</strong> name, email, topic and message. These are used to respond to your enquiry.
        </li>
        <li>
          <strong>Account details:</strong> email address, password hash handled by Supabase Auth,
          display name, username and optional profile information. Passwords are not stored by our application code.
        </li>
        <li>
          <strong>On-device preferences:</strong> theme, language, playback and motion preferences are stored in your
          browser&apos;s local storage. They are not sent to the server unless account preferences are enabled and saved.
        </li>
        <li>
          <strong>Technical logs:</strong> hosting and database providers may process IP address, user agent, request path
          and timestamps to deliver and protect the service. We do not currently operate a marketing analytics or
          advertising tracker on this site.
        </li>
      </ul>

      <h2>3. Why we use it</h2>
      <ul>
        <li>to record launch interest and contact requests;</li>
        <li>to create and secure accounts where account services are available;</li>
        <li>to remember your interface choices on your device;</li>
        <li>to operate, debug and protect the website;</li>
        <li>to comply with legal obligations and respond to valid rights or authority requests; and</li>
        <li>to send launch or service email only where delivery is configured and permitted.</li>
      </ul>
      <p>
        We do not sell personal data. We do not use waitlist emails for unrelated advertising. Payment details are
        handled securely by payment providers and are not stored by application code.
      </p>

      <h2>4. Legal basis and consent</h2>
      <p>
        Depending on your jurisdiction, processing may rely on your consent (waitlist and contact requests), performance
        of a contract or steps before a contract (account access), legitimate interests in operating and securing the
        service, or legal obligations. You can withdraw consent for waitlist communications by asking us to remove your
        entry, subject to legal retention needs.
      </p>

      <h2>5. Service providers and transfers</h2>
      <p>
        The intended infrastructure includes Supabase for authentication and database services, and Vercel for hosting.
        These providers may process data outside Zimbabwe. Where required, transfer safeguards and provider terms will be
        reviewed before launch. Google Fonts is requested by this website&apos;s stylesheet, which may disclose your IP address
        to that provider; a self-hosted font build is the preferred launch configuration.
      </p>
      <p>
        We may disclose information where required by law, to protect rights or safety, or in connection with a genuine
        reorganisation of the project, subject to appropriate confidentiality.
      </p>

      <h2>6. Cookies and local storage</h2>
      <p>
        The site uses browser local storage for theme, language and playback preferences, and a language cookie so the
        server can render the correct language context. Authentication, when connected, uses Supabase session cookies.
        No advertising cookie is used. See the <Link href="/cookies">cookies page</Link> for detail.
      </p>

      <h2 id="security">7. Security</h2>
      <p>
        The data model uses row-level security so anonymous visitors cannot read, update or delete waitlist records.
        Admin access requires server-side authentication plus an admin role or a server-only email allowlist. Service
        role, email and webhook secrets are kept server-side and are never sent to the browser. No system is completely
        secure; report suspected vulnerabilities through the contact form without including secrets.
      </p>

      <h2>8. Retention</h2>
      <p>
        Waitlist entries are retained until launch communications close or you ask for removal, unless a shorter period
        is required. Contact messages are retained only as long as needed to handle the enquiry and any related dispute.
        Local preferences remain on your device until you clear browser storage or reset them in settings. Server and
        provider logs follow provider-defined retention.
      </p>

      <h2>9. Your choices and rights</h2>
      <p>
        Subject to applicable law, you may request access, correction, deletion, restriction or a copy of personal data,
        and may object to certain processing. Use the <Link href="/contact">contact form</Link> and select privacy. We may
        need to verify your identity before acting. You can also complain to your local data-protection authority.
      </p>

      <h2>10. Children</h2>
      <p>
        Zimflix is not directed at children under 13. Child and family access is subject to reviewed safeguards,
        appropriate verification and applicable law. If you believe a child has submitted personal
        data, contact us and we will remove it where appropriate.
      </p>

      <h2>11. Changes and contact</h2>
      <p>
        This notice is dated 10 December 2026. Material changes will be reflected on this page with a new date. Contact
        Zimflix with the privacy topic. Request a secure follow-up route for sensitive matters.
      </p>
    </LegalDoc>
  );
}
