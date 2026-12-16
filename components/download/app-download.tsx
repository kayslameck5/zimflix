'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  Check,
  Copy,
  Download,
  MonitorSmartphone,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { detectDevicePlatform, type DevicePlatform } from '@/lib/device-platform';
import type { AndroidRelease } from '@/lib/releases/android-release';

type ReleaseStatus = 'available' | 'not-published' | 'feed-unavailable' | 'invalid-release';

const platformLabels: Record<DevicePlatform, string> = {
  android: 'Android device detected',
  ios: 'iPhone or iPad detected',
  desktop: 'Desktop browser',
};

function formatBytes(bytes: number) {
  if (!Number.isFinite(bytes) || bytes <= 0) return 'Not reported';
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) return `${mb.toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function formatDate(value: string | null) {
  if (!value) return 'Not published';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Not published';
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

function statusMessage(status: ReleaseStatus) {
  switch (status) {
    case 'feed-unavailable':
      return 'The Android release feed is temporarily unavailable. Please try again shortly.';
    case 'invalid-release':
      return 'The latest Android release is missing valid version metadata, so it is not offered for download.';
    case 'not-published':
    default:
      return 'No Android release has been published yet.';
  }
}

export function AppDownload({
  release,
  status,
  pageUrl,
}: {
  release: AndroidRelease | null;
  status: ReleaseStatus;
  pageUrl: string;
}) {
  const [platform, setPlatform] = useState<DevicePlatform>('desktop');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setPlatform(detectDevicePlatform());
  }, []);

  const canDownload = Boolean(release) && status === 'available';

  const headline =
    platform === 'ios'
      ? 'Zimflix for iOS is coming soon.'
      : platform === 'android'
        ? canDownload
          ? 'Zimflix, in your pocket.'
          : 'Zimflix for Android is on the way.'
        : 'Get Zimflix on your phone.';

  const copy =
    platform === 'ios'
      ? 'There is no iOS app or App Store listing yet. An Android APK cannot be installed on an iPhone or iPad.'
      : platform === 'android'
        ? canDownload
          ? `Download the latest Android build, version ${release?.version} (versionCode ${release?.versionCode}).`
          : statusMessage(status)
        : 'Open this page on your Android phone to install the app, or download the APK here and transfer it to your device.';

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(pageUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="app-download">
      <section className="app-download-hero" aria-labelledby="app-download-title">
        <div className="app-download-copy">
          <span className="eyebrow">
            <Smartphone size={13} aria-hidden="true" /> {platformLabels[platform]}
          </span>
          <h2 id="app-download-title">{headline}</h2>
          <p>{copy}</p>

          <div className="app-download-actions">
            {platform === 'android' &&
              (canDownload ? (
                <a className="btn btn-primary btn-lg" href="/download/android">
                  <Download size={16} aria-hidden="true" /> Download for Android
                </a>
              ) : (
                <span className="btn btn-secondary btn-lg app-download-disabled" aria-disabled="true">
                  Android release not available
                </span>
              ))}

            {platform === 'ios' && (
              <Link className="btn btn-secondary btn-lg" href="/#waitlist">
                Get launch updates
              </Link>
            )}

            {platform === 'desktop' &&
              (canDownload ? (
                <a className="btn btn-primary btn-lg" href="/download/android">
                  <Download size={16} aria-hidden="true" /> Download Android APK
                </a>
              ) : (
                <span className="btn btn-secondary btn-lg app-download-disabled" aria-disabled="true">
                  Android release not available
                </span>
              ))}

            {platform === 'desktop' && (
              <button type="button" className="btn btn-secondary btn-lg" onClick={copyLink}>
                {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
                {copied ? 'Link copied' : 'Copy page link'}
              </button>
            )}

            <Link className="btn btn-ghost btn-lg" href="/platform">
              Explore the platform
            </Link>
          </div>

          <p className="app-download-fineprint">
            <ShieldCheck size={14} aria-hidden="true" /> Direct APK distribution. Android always asks you to approve
            installation; updates are never installed silently.
          </p>
        </div>

        <aside className="app-download-card" aria-label="Latest Android release">
          <span className="app-download-card-label">Latest Android release</span>
          {release ? (
            <>
              <strong className="app-download-version">{release.version}</strong>
              <span className="app-download-version-code">versionCode {release.versionCode}</span>
              <dl className="app-download-meta">
                <div>
                  <dt>APK size</dt>
                  <dd>{formatBytes(release.apkSize)}</dd>
                </div>
                <div>
                  <dt>Released</dt>
                  <dd>{formatDate(release.releaseDate ?? release.publishedAt)}</dd>
                </div>
                <div>
                  <dt>Platform</dt>
                  <dd>Android</dd>
                </div>
              </dl>
              <a
                className="text-link"
                href={release.releaseNotesUrl}
                target="_blank"
                rel="noreferrer noopener"
              >
                Release notes <ArrowUpRight size={13} aria-hidden="true" />
              </a>
              {release.sha256 ? (
                <details className="app-download-checksum">
                  <summary>SHA-256 checksum</summary>
                  <code>{release.sha256}</code>
                </details>
              ) : null}
            </>
          ) : (
            <>
              <strong className="app-download-version">Not published</strong>
              <p>{statusMessage(status)}</p>
            </>
          )}
        </aside>
      </section>

      <div className="app-download-panels">
        <article className="app-download-panel">
          <span className="app-download-panel-icon">
            <Smartphone size={18} aria-hidden="true" />
          </span>
          <h3>Android</h3>
          <p>Direct APK download. Works on Android phones and tablets that allow installation from your browser.</p>
          <span className="app-download-panel-status">
            {canDownload ? 'Available now' : 'Awaiting release'}
          </span>
        </article>

        <article className="app-download-panel app-download-panel-ios" id="ios">
          <span className="app-download-panel-icon">
            <Smartphone size={18} aria-hidden="true" />
          </span>
          <h3>iOS</h3>
          <p>No App Store or TestFlight build exists yet. iPhone and iPad users will get an iOS-specific download when it is ready.</p>
          <span className="app-download-panel-status">Coming soon</span>
        </article>

        <article className="app-download-panel">
          <span className="app-download-panel-icon">
            <MonitorSmartphone size={18} aria-hidden="true" />
          </span>
          <h3>Desktop</h3>
          <p>Open this page on your phone, or copy the link and send it to your Android device. There is no desktop app.</p>
          <code className="app-download-url">{pageUrl}</code>
        </article>
      </div>

      {canDownload ? (
        <section className="app-download-install" aria-labelledby="app-install-title">
          <span className="eyebrow">Installation</span>
          <h2 id="app-install-title">Install the Zimflix APK.</h2>
          <ol className="app-install-steps">
            <li>
              <b>Download the APK</b>
              <span>Use the Android download button on this page.</span>
            </li>
            <li>
              <b>Open the file</b>
              <span>Open the downloaded APK from your browser downloads or file manager.</span>
            </li>
            <li>
              <b>Allow the install</b>
              <span>If Android asks, allow installs from that browser or file manager for this one action.</span>
            </li>
            <li>
              <b>Install and open</b>
              <span>Future Zimflix updates install over the app when they use the same signing identity. Android still asks for your approval.</span>
            </li>
          </ol>
        </section>
      ) : null}
    </div>
  );
}
