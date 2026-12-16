import type { Metadata } from 'next';
import Link from 'next/link';
import { LegalDoc } from '@/components/legal';

export const metadata: Metadata = {
  title: 'Copyright & takedown',
  description: 'How to report copyright infringement or request a takedown from Zimflix.',
};

export default function CopyrightPage() {
  return (
    <LegalDoc
      slug="copyright"
      title="Copyright & takedown"
      summary="How rights holders can notify Zimflix about infringing material, and what happens next."
      updated="10 December 2026"
    >
      <div className="notice notice-info">
        <div>
          <h2>Report infringing material</h2>
          <p>Send a takedown notice with enough detail to identify your work and the infringing Zimflix content.</p>
        </div>
      </div>

      <h2>1. Who can report</h2>
      <p>
        A copyright owner, an exclusive licensee authorised to act, or an agent authorised by the rights holder may send
        a takedown notice. If you are reporting content that is not yours, use the{' '}
        <Link href="/content-guidelines">content guidelines</Link> reporting route instead.
      </p>

      <h2>2. What to include</h2>
      <p>To help us identify the material and assess the claim, include:</p>
      <ul>
        <li>your full name, organisation (if any), email address and preferred contact route;</li>
        <li>a description of the copyrighted work, including registration or release information where available;</li>
        <li>the exact Zimflix URL, title or catalogue identifier of the claimed infringing material;</li>
        <li>an explanation of why the use is not authorised, including territory and licence context;</li>
        <li>a statement that you have a good-faith belief the use is not authorised by the rights holder, its agent or the law;</li>
        <li>a statement that the information in the notice is accurate and that you are the rights holder or authorised to act; and</li>
        <li>your physical or electronic signature.</li>
      </ul>
      <p>
        Do not send identity documents, passwords or payment details through the public contact form. If identity
        verification is required, ask for a secure route first.
      </p>

      <h2>3. How to submit</h2>
      <p>
        Use the <Link href="/contact">contact form</Link>, select the rights/licensing topic and begin your message
        with “TAKEDOWN”. If delivery fails, the interface will say so.
      </p>

      <h2>4. What happens next</h2>
      <ol>
        <li>We log the report and check that it contains enough information to act.</li>
        <li>Where a claim is complete and credible, we may restrict access to the material while we review.</li>
        <li>We may contact the uploader, creator or seller for a response, subject to privacy and safety.</li>
        <li>We make a decision based on the available rights information and applicable law.</li>
        <li>We record the outcome and notify the reporter where a contact route exists.</li>
      </ol>
      <p>
        Timelines depend on the completeness of the notice and the availability of the parties. Nothing here replaces
        any statutory process that applies in your jurisdiction.
      </p>

      <h2>5. Counter-notices and disputes</h2>
      <p>
        A person whose material was restricted may submit a response explaining why they hold the necessary rights or
        why the use is lawful. We may request evidence of the licence or permission. Disputes that cannot be resolved
        between the parties may need to be referred to the appropriate legal process. We may keep restricted material
        unavailable while a genuine dispute continues.
      </p>

      <h2>6. Repeat infringement</h2>
      <p>
        Where a creator or account repeatedly publishes infringing material, we may suspend publishing privileges or
        terminate access. We intend to document decisions so that enforcement is consistent.
      </p>

      <h2>7. Misuse of this process</h2>
      <p>
        Knowingly false or abusive notices can harm creators and may expose the sender to legal consequences. Do not use
        a takedown request to suppress criticism, competition or lawful reporting.
      </p>

      <h2>8. Governing framework</h2>
      <p>
        This process operates alongside the copyright and related-rights framework of Zimbabwe and
        any mandatory notice-and-takedown rules that apply in a user&apos;s jurisdiction. Where a statutory procedure
        applies, follow that procedure and tell us so we can respond correctly.
      </p>
    </LegalDoc>
  );
}
