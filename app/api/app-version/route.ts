import { NextResponse, type NextRequest } from 'next/server';
import { getLatestAndroidRelease, RELEASE_CACHE_SECONDS } from '@/lib/releases/android-release';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const result = await getLatestAndroidRelease();
  const downloadUrl = new URL('/download/android', request.nextUrl.origin).toString();

  if (result.available) {
    const { release } = result;
    return NextResponse.json(
      {
        available: true,
        platform: 'android',
        version: release.version,
        versionCode: release.versionCode,
        releaseDate: release.releaseDate ?? release.publishedAt,
        downloadUrl,
        releaseNotesUrl: release.releaseNotesUrl,
        sha256: release.sha256,
        minimumSupportedVersion: release.minimumSupportedVersion,
        apkSize: release.apkSize,
      },
      {
        headers: {
          'cache-control': `public, s-maxage=${RELEASE_CACHE_SECONDS}, stale-while-revalidate=600`,
        },
      },
    );
  }

  return NextResponse.json(
    {
      available: false,
      platform: 'android',
      status: result.reason,
      message:
        result.reason === 'feed-unavailable'
          ? 'The Android release feed is temporarily unavailable.'
          : result.reason === 'invalid-release'
            ? 'The latest Android release is missing valid version metadata.'
            : 'No Android release has been published yet.',
    },
    { headers: { 'cache-control': 'no-store' } },
  );
}
