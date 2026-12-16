import type { Metadata } from 'next';
import { Eyebrow } from '@/components/ui';
import { AppDownload } from '@/components/download/app-download';
import { getLatestAndroidRelease } from '@/lib/releases/android-release';
import { SITE } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Get the Zimflix app',
  description:
    'Download the Zimflix Android app, check iOS availability, or open the download page on your phone.',
};

export const revalidate = 300;

export default async function DownloadPage() {
  const result = await getLatestAndroidRelease();
  const release = result.available ? result.release : null;
  const status = result.available ? 'available' : result.reason;
  const pageUrl = new URL('/download', SITE.url).toString();

  return (
    <>
      <section className="marketing-hero">
        <div className="container">
          <Eyebrow>Try our app</Eyebrow>
          <h1>
            Zimflix, wherever
            <br />
            <em>you are.</em>
          </h1>
          <p>
            One Zimflix account across the website and the Android app. Download the latest
            published Android build, or see what is available for iOS and desktop.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <AppDownload release={release} status={status} pageUrl={pageUrl} />
        </div>
      </section>
    </>
  );
}
