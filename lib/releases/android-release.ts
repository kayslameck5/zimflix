/**
 * Resolves the latest stable Android release from GitHub Releases.
 *
 * Server-only. Never import this module into a client component: when
 * GITHUB_RELEASES_TOKEN is configured it must stay on the server.
 *
 * A release is usable only when it is published (not draft/prerelease), has a
 * `zimflix-android.apk` asset, and has a parseable `zimflix-android-release.json`
 * asset with a version and integer versionCode. No values are guessed.
 */

export type AndroidRelease = {
  version: string;
  versionCode: number;
  platform: 'android';
  releaseDate: string | null;
  apkUrl: string;
  apkSize: number;
  sha256: string | null;
  releaseNotesUrl: string;
  minimumSupportedVersion: string | null;
  tagName: string;
  publishedAt: string | null;
};

export type AndroidReleaseResult =
  | { available: true; release: AndroidRelease }
  | {
      available: false;
      reason: 'not-published' | 'feed-unavailable' | 'invalid-release';
      detail?: string;
    };

type GithubAsset = {
  name: string;
  browser_download_url: string;
  size: number;
};

type GithubRelease = {
  tag_name: string;
  draft: boolean;
  prerelease: boolean;
  published_at: string | null;
  html_url: string;
  assets: GithubAsset[];
};

const APK_ASSET = 'zimflix-android.apk';
const MANIFEST_ASSET = 'zimflix-android-release.json';
export const RELEASE_CACHE_SECONDS = 300;

function releasesRepo() {
  return process.env.GITHUB_RELEASES_REPO?.trim() || 'drizzlysean/zimflix-mobile';
}

function githubHeaders(): HeadersInit {
  const headers: Record<string, string> = {
    accept: 'application/vnd.github+json',
    'x-github-api-version': '2022-11-28',
    'user-agent': 'Zimflix-Website',
  };
  const token = process.env.GITHUB_RELEASES_TOKEN?.trim();
  if (token) headers.authorization = `Bearer ${token}`;
  return headers;
}

function parseManifest(value: unknown) {
  if (!value || typeof value !== 'object') return null;
  const manifest = value as Record<string, unknown>;
  const version = manifest.version;
  const versionCode = manifest.versionCode;
  if (typeof version !== 'string' || !/^\d+\.\d+\.\d+(?:[-+].*)?$/.test(version)) return null;
  if (typeof versionCode !== 'number' || !Number.isInteger(versionCode) || versionCode < 1) {
    return null;
  }
  return {
    version,
    versionCode,
    releaseDate: typeof manifest.releaseDate === 'string' ? manifest.releaseDate : null,
    sha256: typeof manifest.sha256 === 'string' ? manifest.sha256 : null,
    minimumSupportedVersion:
      typeof manifest.minimumSupportedVersion === 'string'
        ? manifest.minimumSupportedVersion
        : null,
  };
}

export async function getLatestAndroidRelease(): Promise<AndroidReleaseResult> {
  const repo = releasesRepo();
  let response: Response;
  try {
    response = await fetch(`https://api.github.com/repos/${repo}/releases?per_page=30`, {
      headers: githubHeaders(),
      next: { revalidate: RELEASE_CACHE_SECONDS },
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    return { available: false, reason: 'feed-unavailable', detail: 'GitHub Releases could not be reached.' };
  }

  if (!response.ok) {
    return {
      available: false,
      reason: 'feed-unavailable',
      detail: `GitHub Releases returned HTTP ${response.status}.`,
    };
  }

  let releases: GithubRelease[];
  try {
    releases = (await response.json()) as GithubRelease[];
  } catch {
    return { available: false, reason: 'feed-unavailable', detail: 'GitHub Releases returned invalid JSON.' };
  }

  let sawApkWithoutValidManifest = false;

  for (const release of releases) {
    if (release.draft || release.prerelease) continue;
    const apk = release.assets.find((asset) => asset.name === APK_ASSET);
    if (!apk) continue;
    const manifestAsset = release.assets.find((asset) => asset.name === MANIFEST_ASSET);
    if (!manifestAsset) {
      sawApkWithoutValidManifest = true;
      continue;
    }

    let manifestValue: unknown = null;
    try {
      const manifestResponse = await fetch(manifestAsset.browser_download_url, {
        headers: githubHeaders(),
        next: { revalidate: RELEASE_CACHE_SECONDS },
        signal: AbortSignal.timeout(15000),
      });
      if (manifestResponse.ok) manifestValue = await manifestResponse.json();
    } catch {
      manifestValue = null;
    }

    const manifest = parseManifest(manifestValue);
    if (!manifest) {
      sawApkWithoutValidManifest = true;
      continue;
    }

    return {
      available: true,
      release: {
        version: manifest.version,
        versionCode: manifest.versionCode,
        platform: 'android',
        releaseDate: manifest.releaseDate,
        apkUrl: apk.browser_download_url,
        apkSize: apk.size,
        sha256: manifest.sha256,
        releaseNotesUrl: release.html_url,
        minimumSupportedVersion: manifest.minimumSupportedVersion,
        tagName: release.tag_name,
        publishedAt: release.published_at,
      },
    };
  }

  return {
    available: false,
    reason: sawApkWithoutValidManifest ? 'invalid-release' : 'not-published',
    detail: sawApkWithoutValidManifest
      ? `A release contains ${APK_ASSET} but no valid ${MANIFEST_ASSET} metadata.`
      : 'No stable Android release has been published yet.',
  };
}
