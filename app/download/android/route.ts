import { NextResponse } from 'next/server';
import { getLatestAndroidRelease, RELEASE_CACHE_SECONDS } from '@/lib/releases/android-release';

export const dynamic = 'force-dynamic';

function unavailablePage(message: string) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Zimflix Android app unavailable</title>
<style>
body{margin:0;min-height:100vh;display:grid;place-items:center;background:#031b0e;color:#f2f8f0;font:16px/1.6 system-ui,sans-serif;padding:24px}
main{max-width:520px;border:1px solid rgba(117,240,68,.25);border-radius:20px;padding:28px;background:linear-gradient(160deg,#063b20,#031b0e)}
h1{margin:0 0 10px;font-size:26px;letter-spacing:-.04em;color:#fff}
p{margin:0 0 18px;color:rgba(242,248,240,.75)}
span{display:inline-block;margin-bottom:12px;padding:5px 10px;border-radius:999px;border:1px solid rgba(117,240,68,.35);color:#75f044;font-size:11px;letter-spacing:.08em;text-transform:uppercase}
a{display:inline-block;padding:11px 18px;border-radius:999px;background:#75f044;color:#063b20;font-weight:700;text-decoration:none}
</style>
</head>
<body><main><span>Android</span><h1>Zimflix for Android is not ready to download.</h1><p>${message}</p><a href="/download">Open the app download page</a></main></body>
</html>`;
}

export async function GET() {
  const result = await getLatestAndroidRelease();

  if (result.available) {
    return NextResponse.redirect(result.release.apkUrl, {
      status: 302,
      headers: {
        'cache-control': `public, s-maxage=${RELEASE_CACHE_SECONDS}, stale-while-revalidate=600`,
      },
    });
  }

  const message =
    result.reason === 'feed-unavailable'
      ? 'The Android release feed is temporarily unavailable. Please try again shortly.'
      : result.reason === 'invalid-release'
        ? 'The latest Android release is missing valid version metadata, so it cannot be offered safely yet.'
        : 'No Android release has been published yet. Join the Zimflix updates list and you will hear when it is ready.';

  return new Response(unavailablePage(message), {
    status: 503,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'no-store',
      'retry-after': '600',
    },
  });
}
