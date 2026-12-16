import type { Metadata } from 'next';
import Link from 'next/link';
import { LegalDoc } from '@/components/legal';

export const metadata: Metadata = {
  title: 'Cookies',
  description: 'How Zimflix uses cookies and local storage.',
};

export default function CookiesPage() {
  return (
    <LegalDoc
      slug="cookies"
      title="Cookies and local storage"
      summary="Zimflix uses functional cookies and browser storage. Advertising trackers are not used."
    >
      <h2>1. What we use today</h2>
      <div className="status-table-wrap">
        <table className="status-table">
          <thead>
            <tr>
              <th scope="col">Name / key</th>
              <th scope="col">Type</th>
              <th scope="col">Purpose</th>
              <th scope="col">Duration</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>zimflix-preferences-v1</td>
              <td>Local storage</td>
              <td>Theme (system/light/dark), language, playback, captions and motion preferences. Functional only.</td>
              <td>Until cleared</td>
            </tr>
            <tr>
              <td>zimflix-language</td>
              <td>Cookie</td>
              <td>Remembers the selected interface language for server rendering.</td>
              <td>Up to 1 year</td>
            </tr>
            <tr>
              <td>zimflix-recent-searches</td>
              <td>Local storage</td>
              <td>Stores recent search terms on your device when you use the search interface.</td>
              <td>Until cleared</td>
            </tr>
            <tr>
              <td>sb-*</td>
              <td>Cookies (when accounts are connected)</td>
              <td>Supabase authentication session. Required only if you sign in.</td>
              <td>Provider-defined session lifetime</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>2. What we do not use</h2>
      <p>
        This build does not include advertising cookies, cross-site tracking pixels, behavioural retargeting or a
        third-party marketing analytics SDK. If that changes before launch, a consent mechanism and updated notice will
        be required for jurisdictions that need one.
      </p>

      <h2>3. Functional versus optional</h2>
      <p>
        Theme, language and recent searches are stored to make the interface usable. They are not used to build an
        advertising profile. Authentication cookies are necessary for a signed-in session and are only set when the
        authentication service is configured and you choose to sign in.
      </p>

      <h2>4. Managing storage</h2>
      <p>
        You can clear local storage and cookies through your browser settings. The settings area also has a “reset device
        preferences” control. Clearing authentication cookies signs you out. Blocking all storage may break theme,
        language and sign-in behaviour.
      </p>

      <h2>5. Third-party requests</h2>
      <p>
        The stylesheet loads font families from Google Fonts, which may receive your IP address and user agent. The
        preferred launch configuration is to self-host these fonts. Video and audio are not loaded on this site unless a
        licensed media URL exists in the catalogue.
      </p>

      <h2>6. More information</h2>
      <p>
        See the <Link href="/privacy">privacy notice</Link> for data rights and retention, or use the{' '}
        <Link href="/contact">contact form</Link> with the privacy topic.
      </p>
    </LegalDoc>
  );
}
