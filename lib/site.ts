export const SITE = {
  name: 'Zimflix',
  tagline: 'Our stories. Our sound. Our next.',
  description:
    'Zimbabwe’s home for film, series, short video, learning, music, podcasts, sport and local discovery.',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://zimflix-zimflix.vercel.app',
  locale: 'en_ZW',
  contactNote: 'Contact Zimflix for partnership, creator, press, education, market and support enquiries.',
} as const;

export type Destination = {
  id: 'play' | 'shorts' | 'study' | 'music' | 'voices' | 'sports' | 'market';
  label: string;
  eyebrow: string;
  href: string;
  publicHref: string;
  description: string;
  accent: string;
  status: string;
};

export const destinations: Destination[] = [
  {
    id: 'play',
    label: 'Zimflix Play',
    eyebrow: 'WATCH',
    href: '/browse',
    publicHref: '/platform#play',
    description:
      'Films, series, documentaries, comedy and short films from Zimbabwean storytellers.',
    accent: 'red',
    status: 'Film, series, documentary & comedy',
  },
  {
    id: 'shorts',
    label: 'Zimflix Shorts',
    eyebrow: 'SCROLL',
    href: '/shorts',
    publicHref: '/platform#shorts',
    description:
      'Vertical stories, music clips, sport moments and creator updates built for a quick watch.',
    accent: 'lime',
    status: 'Vertical stories & creator moments',
  },
  {
    id: 'study',
    label: 'Zimflix Study',
    eyebrow: 'LEARN',
    href: '/study',
    publicHref: '/study',
    description:
      'Structured learning for ZIMSEC O-Level and A-Level, plus Cambridge IGCSE, AS and A-Level.',
    accent: 'yellow',
    status: 'ZIMSEC & Cambridge pathways',
  },
  {
    id: 'music',
    label: 'Zimflix Music',
    eyebrow: 'LISTEN',
    href: '/music',
    publicHref: '/platform#music',
    description:
      'Artists, tracks, albums, playlists and music videos, published subject to rights clearance.',
    accent: 'green',
    status: 'Artists, tracks, albums & playlists',
  },
  {
    id: 'voices',
    label: 'Zimflix Voices',
    eyebrow: 'TUNE IN',
    href: '/podcasts',
    publicHref: '/platform#voices',
    description:
      'Podcasts, long-form conversations and audio storytelling from Zimbabwe and the diaspora.',
    accent: 'gold',
    status: 'Podcasts & long-form audio',
  },
  {
    id: 'sports',
    label: 'Zimflix Sports',
    eyebrow: 'REPLAY',
    href: '/sports',
    publicHref: '/platform#sports',
    description:
      'Highlights, match replays, interviews, analysis and sport documentaries. No live streaming at launch.',
    accent: 'flag-green',
    status: 'Recorded highlights, replays & analysis',
  },
  {
    id: 'market',
    label: 'Zimflix Market',
    eyebrow: 'DISCOVER',
    href: '/market',
    publicHref: '/platform#market',
    description:
      'Local makers, verified sellers, products and creator work.',
    accent: 'emerald',
    status: 'Local makers & sellers',
  },
];

export const contentKinds = [
  { value: 'all', label: 'All' },
  { value: 'film', label: 'Films' },
  { value: 'series', label: 'Series' },
  { value: 'documentary', label: 'Documentaries' },
  { value: 'comedy', label: 'Comedy' },
  { value: 'short', label: 'Shorts' },
  { value: 'music_video', label: 'Music videos' },
  { value: 'sports', label: 'Sport' },
] as const;

export const curricula = [
  {
    id: 'zimsec-o',
    body: 'ZIMSEC',
    qualification: 'O-Level',
    level: 'Ordinary Level',
    note: 'Local secondary-school pathway',
  },
  {
    id: 'zimsec-a',
    body: 'ZIMSEC',
    qualification: 'A-Level',
    level: 'Advanced Level',
    note: 'Local sixth-form pathway',
  },
  {
    id: 'cambridge-igcse',
    body: 'Cambridge',
    qualification: 'IGCSE',
    level: 'International GCSE',
    note: 'International secondary pathway',
  },
  {
    id: 'cambridge-as',
    body: 'Cambridge',
    qualification: 'AS Level',
    level: 'Advanced Subsidiary',
    note: 'First year of A-Level study',
  },
  {
    id: 'cambridge-a',
    body: 'Cambridge',
    qualification: 'A Level',
    level: 'Advanced Level',
    note: 'Full advanced qualification',
  },
] as const;

export const languages = [
  {
    id: 'en',
    label: 'English',
    local: 'English',
    greeting: 'Welcome',
    expression: 'Good to see you.',
    note: 'Default interface language',
  },
  {
    id: 'sn',
    label: 'Shona',
    local: 'chiShona',
    greeting: 'Wadii',
    expression: 'Zvirikufamba sei?',
    note: 'Contextual interface expressions',
  },
  {
    id: 'nd',
    label: 'isiNdebele',
    local: 'isiNdebele',
    greeting: 'Unjani',
    expression: 'Kunjani?',
    note: 'Contextual interface expressions',
  },
] as const;

export type LanguageId = (typeof languages)[number]['id'];

export const primaryNav = [
  { href: '/home', label: 'Home' },
  { href: '/browse', label: 'Browse' },
  { href: '/search', label: 'Search' },
  { href: '/shorts', label: 'Shorts' },
] as const;

export const exploreNav = [
  { href: '/study', label: 'Study' },
  { href: '/music', label: 'Music' },
  { href: '/podcasts', label: 'Voices' },
  { href: '/sports', label: 'Sports' },
  { href: '/market', label: 'Market' },
] as const;

export const spaceNav = [
  { href: '/library', label: 'Library' },
  { href: '/watchlist', label: 'Watchlist' },
  { href: '/history', label: 'History' },
  { href: '/notifications', label: 'Notifications' },
] as const;

export const marketingNav = [
  { href: '/discover', label: 'Discover' },
  { href: '/platform', label: 'Platform' },
  { href: '/study', label: 'Study' },
  { href: '/creators', label: 'Creators' },
  { href: '/about', label: 'About' },
] as const;

export const footerGroups = [
  {
    title: 'Explore',
    links: [
      { href: '/discover', label: 'Discover' },
      { href: '/platform', label: 'The platform' },
      { href: '/study', label: 'Zimflix Study' },
      { href: '/pricing', label: 'Pricing status' },
      { href: '/updates', label: 'Updates' },
      { href: '/download', label: 'Get the app' },
    ],
  },
  {
    title: 'Company',
    links: [
      { href: '/about', label: 'Our story' },
      { href: '/creators', label: 'For creators' },
      { href: '/help', label: 'Help centre' },
      { href: '/faq', label: 'FAQ' },
      { href: '/contact', label: 'Contact' },
    ],
  },
  {
    title: 'Trust',
    links: [
      { href: '/terms', label: 'Terms' },
      { href: '/privacy', label: 'Privacy' },
      { href: '/cookies', label: 'Cookies' },
      { href: '/content-guidelines', label: 'Content guidelines' },
      { href: '/copyright', label: 'Copyright & takedown' },
    ],
  },
] as const;

export const searchCategories = [
  { value: 'all', label: 'Everything' },
  { value: 'film', label: 'Films' },
  { value: 'series', label: 'Series' },
  { value: 'shorts', label: 'Shorts' },
  { value: 'creators', label: 'Creators' },
  { value: 'education', label: 'Study' },
  { value: 'music', label: 'Music' },
  { value: 'podcasts', label: 'Voices' },
  { value: 'sports', label: 'Sports' },
  { value: 'products', label: 'Market' },
] as const;

export const statusLabels = {
  live: 'Live',
  preparing: 'In preparation',
  development: 'In development',
  planned: 'Planned',
  blocked: 'Requires configuration',
} as const;

export function curriculumLabel(id: string) {
  return curricula.find((item) => item.id === id)?.body ?? 'Curriculum';
}

export function destinationByHref(href: string) {
  return destinations.find((item) => href.startsWith(item.href));
}
