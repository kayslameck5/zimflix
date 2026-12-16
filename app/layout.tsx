import type { Metadata, Viewport } from 'next';
import './globals.css';
import './app-styles.css';
import './discovery.css';
import './download.css';
import { Providers } from '@/components/providers';
import { SITE } from '@/lib/site';

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: 'Zimflix — Our stories. Our sound. Our next.',
    template: '%s · Zimflix',
  },
  description: SITE.description,
  applicationName: 'Zimflix',
  icons: {
    icon: [
      { url: '/brand/04-favicons/favicon.svg', type: 'image/svg+xml' },
      { url: '/brand/04-favicons/favicon-32.png', sizes: '32x32', type: 'image/png' },
    ],
    apple: '/brand/04-favicons/favicon-192.png',
  },
  openGraph: {
    title: 'Zimflix — Our stories. Our sound. Our next.',
    description: SITE.description,
    url: '/',
    siteName: 'Zimflix',
    locale: 'en_ZW',
    type: 'website',
    images: ['/brand/05-social/zimflix-open-graph-1200x630.png'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Zimflix — Our stories. Our sound. Our next.',
    description: SITE.description,
    images: ['/brand/05-social/zimflix-open-graph-1200x630.png'],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f3f6ef' },
    { media: '(prefers-color-scheme: dark)', color: '#07120c' },
  ],
  width: 'device-width',
  initialScale: 1,
};

/**
 * Applies the saved theme before first paint so there is no light/dark flash.
 * System mode follows prefers-color-scheme and updates when the OS changes.
 */
const themeScript = `(()=>{try{
var raw=localStorage.getItem('zimflix-preferences-v1');
var prefs={};
if(raw){try{prefs=JSON.parse(raw)||{}}catch(e){prefs={}}}
var mode=prefs.themeMode;
if(mode!=='system'&&mode!=='light'&&mode!=='dark'){
var legacy=localStorage.getItem('zimflix-theme');
mode=(legacy==='light'||legacy==='dark')?legacy:'system';
}
var resolved=mode==='system'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):mode;
var root=document.documentElement;
root.dataset.theme=resolved;
root.dataset.themeMode=mode;
root.dataset.reducedMotion=prefs.reduceMotion?'true':'false';
root.style.colorScheme=resolved;
if(prefs.language==='sn'||prefs.language==='nd'){root.lang=prefs.language==='nd'?'nd-ZW':prefs.language}
}catch(e){}})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
