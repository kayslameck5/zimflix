import type { Metadata } from 'next';
import Link from 'next/link';
import { LegalDoc } from '@/components/legal';

export const metadata: Metadata = {
  title: 'Content guidelines',
  description: 'Zimflix content guidelines for creators, moderators and audiences.',
};

export default function ContentGuidelinesPage() {
  return (
    <LegalDoc
      slug="content-guidelines"
      title="Content guidelines"
      summary="The intended standard for what can be published on Zimflix, how reports are handled, and what creators must confirm."
    >
      <h2>1. Purpose</h2>
      <p>
        Zimflix aims to host Zimbabwean stories, sound and learning without becoming a vector for harm. These
        guidelines apply to titles, shorts, music, podcasts, sport recordings, lessons, comments, profiles and
        market listings.
      </p>

      <h2>2. Rights and credit</h2>
      <ul>
        <li>Only publish work you created, have licensed, or are otherwise legally permitted to distribute.</li>
        <li>Be able to identify the rights position for every audio, visual, musical and archival element used.</li>
        <li>Do not use another person&apos;s work, likeness, voice, music or footage without the permissions required by law.</li>
        <li>Credit collaborators accurately. Do not misrepresent who made a work.</li>
        <li>Respect exclusive agreements and territorial restrictions you have signed.</li>
      </ul>

      <h2>3. Prohibited content</h2>
      <p>Zimflix may refuse or remove content that:</p>
      <ul>
        <li>infringes copyright, trademarks, privacy, publicity or other rights;</li>
        <li>depicts or facilitates sexual exploitation, including any sexual content involving minors;</li>
        <li>incites violence, hatred or discrimination against a person or group;</li>
        <li>harasses, threatens, doxxes or encourages abuse against a person;</li>
        <li>shares intimate imagery without consent;</li>
        <li>promotes self-harm or provides dangerous instructions;</li>
        <li>is knowingly false in a way that risks harm, including medical or election disinformation;</li>
        <li>facilitates fraud, scams, illegal goods, weapons or criminal activity;</li>
        <li>contains malware or deceptive links; or</li>
        <li>breaches applicable law, a court order or a valid regulatory requirement.</li>
      </ul>

      <h2>4. Age suitability and warnings</h2>
      <p>
        Content records are designed to carry a maturity rating, synopsis and language metadata. Before launch, Zimflix
        will publish a rating framework and a process for correcting classifications. Creators must disclose material
        that may require an age restriction, including violence, sexual content, strong language and drug use. A rating
        is not a substitute for parental guidance.
      </p>

      <h2>5. Learning content</h2>
      <p>
        Study content must align with a stated curriculum, qualification and topic, and must be reviewed by an
        appropriate subject reviewer before publication. Educators must not make false claims about accreditation,
        guaranteed results or endorsements by ZIMSEC, Cambridge or any school. Corrections to factual errors must be
        possible.
      </p>

      <h2>6. News, documentary and sport</h2>
      <p>
        Documentary and sport content must respect third-party footage and commentary rights. Context should not be
        edited to defame or materially mislead. Recorded sport must not be presented as live. Match footage must be
        licensed for the territories and duration stated in the record.
      </p>

      <h2>7. Comments and community</h2>
      <p>
        Comments, reactions and sharing follow the same prohibitions as published content. Moderation and reporting
        tools help keep community spaces safe. Repeated serious breaches may
        lead to account suspension or removal.
      </p>

      <h2>8. Reporting and moderation</h2>
      <ol>
        <li>Report the item through the route provided, or use the contact form if no dedicated report control is available.</li>
        <li>Include the title or URL, the reason and enough context to locate the material. Do not send unnecessary personal data.</li>
        <li>We may restrict access while a report is reviewed, especially where serious harm is alleged.</li>
        <li>Rights complaints follow the <Link href="/copyright">copyright and takedown process</Link>.</li>
        <li>We will keep a record of the decision and the reason, subject to privacy and legal constraints.</li>
      </ol>

      <h2>9. Enforcement</h2>
      <p>
        Enforcement may include a warning, content removal, age restriction, feature restriction, suspension or account
        termination. Serious illegality may be referred to the relevant authority. No separate appeals mailbox is configured; use the contact form and request a review.
      </p>

      <h2>10. Creator declarations</h2>
      <p>
        Before publishing, creators must confirm that they hold the necessary rights, that
        metadata is accurate, that the work complies with these guidelines, and that they understand the takedown and
        moderation process.
      </p>
    </LegalDoc>
  );
}
