/**
 * Zimflix Visual Research Pack catalogue.
 *
 * Source: `Zimflix_Visual_Research_Pack/preview.html` and
 * `image_source_manifest.csv`. The pack supplies names, categories, image URLs
 * and reference pages only. It does not supply release years, genres or
 * descriptions, so those fields stay `null`/empty rather than being invented.
 *
 * Image binaries were fetched from the exact URLs listed in the pack and
 * validated as real JPEG/WebP files before being copied into `public/images`.
 * Three Music In Africa URLs returned HTTP 404 and are retained below with
 * `artworkStatus: 'source-unavailable'` and no image path.
 *
 * Rights status: portraits and posters are third-party works. The pack README
 * states that permission must be obtained from rights holders/photographers
 * before public or commercial use. These entries are a discovery preview only;
 * they are not licensed Zimflix catalogue records and have no playable media.
 */

export type ResearchEntryKind = 'film' | 'talent';

export type ResearchEntry = {
  /** Stable ID for a future Supabase row. */
  id: string;
  slug: string;
  name: string;
  kind: ResearchEntryKind;
  category: string;
  imagePath: string | null;
  imageAlt: string;
  imageWidth: number | null;
  imageHeight: number | null;
  releaseYear: number | null;
  genres: string[];
  description: string | null;
  artworkStatus: 'available' | 'source-unavailable';
  rightsStatus: 'pending-clearance';
  source: {
    pack: 'Zimflix Visual Research Pack';
    previewRef: string;
    provider: string;
    imageUrl: string;
    referencePage: string;
  };
};

export type AvailableResearchEntry = ResearchEntry & {
  imagePath: string;
  artworkStatus: 'available';
};

export const RESEARCH_PACK = {
  name: 'Zimflix Visual Research Pack',
  preview: 'preview.html',
  manifest: 'image_source_manifest.csv',
  note: 'Poster and portrait rights are not cleared. No release years, genres or descriptions were supplied.',
} as const;

export const researchEntries: ResearchEntry[] = [
  {
    id: 'film-neria',
    slug: 'neria',
    name: 'Neria',
    kind: 'film',
    category: 'Film',
    imagePath: '/images/movies/neria.jpg',
    imageAlt: 'Poster for the film Neria',
    imageWidth: 477,
    imageHeight: 728,
    releaseYear: null,
    genres: [],
    description: null,
    artworkStatus: 'available',
    rightsStatus: 'pending-clearance',
    source: {
      pack: 'Zimflix Visual Research Pack',
      previewRef: 'Neria (Poster · Film)',
      provider: 'Pindula',
      imageUrl: 'https://www.pindula.co.zw/images/9/94/Neria-film-poster.jpg',
      referencePage: 'https://www.pindula.co.zw/Neria',
    },
  },
  {
    id: 'film-cook-off',
    slug: 'cook-off',
    name: 'Cook Off',
    kind: 'film',
    category: 'Film',
    imagePath: '/images/movies/cook-off.jpg',
    imageAlt: 'Poster for the film Cook Off',
    imageWidth: 3508,
    imageHeight: 4960,
    releaseYear: null,
    genres: [],
    description: null,
    artworkStatus: 'available',
    rightsStatus: 'pending-clearance',
    source: {
      pack: 'Zimflix Visual Research Pack',
      previewRef: 'Cook Off (Poster · Film)',
      provider: 'IMDb / Amazon Images',
      imageUrl: 'https://m.media-amazon.com/images/M/MV5BMWY1NTcyZGQtOTc0Ni00ZGJkLWJmNWEtMjRhMGM0NTRlNjE4XkEyXkFqcGc%40._V1_.jpg',
      referencePage: 'https://www.imdb.com/title/tt7981318/',
    },
  },
  {
    id: 'film-everyones-child',
    slug: 'everyones-child',
    name: 'Everyone’s Child',
    kind: 'film',
    category: 'Film',
    imagePath: '/images/movies/everyones-child.jpg',
    imageAlt: 'Poster for the film Everyone’s Child',
    imageWidth: 2451,
    imageHeight: 3445,
    releaseYear: null,
    genres: [],
    description: null,
    artworkStatus: 'available',
    rightsStatus: 'pending-clearance',
    source: {
      pack: 'Zimflix Visual Research Pack',
      previewRef: 'Everyone’s Child (Poster · Film)',
      provider: 'IMDb / Amazon Images',
      imageUrl: 'https://m.media-amazon.com/images/M/MV5BMTA1MjY5MDA3NDVeQTJeQWpwZ15BbWU3MDY1NDAyNDQ%40._V1_.jpg',
      referencePage: 'https://www.imdb.com/title/tt0116243/',
    },
  },
  {
    id: 'film-yellow-card',
    slug: 'yellow-card',
    name: 'Yellow Card',
    kind: 'film',
    category: 'Film',
    imagePath: '/images/movies/yellow-card.jpg',
    imageAlt: 'Poster for the film Yellow Card',
    imageWidth: 1000,
    imageHeight: 1292,
    releaseYear: null,
    genres: [],
    description: null,
    artworkStatus: 'available',
    rightsStatus: 'pending-clearance',
    source: {
      pack: 'Zimflix Visual Research Pack',
      previewRef: 'Yellow Card (Poster · Film)',
      provider: 'IMDb / Amazon Images',
      imageUrl: 'https://m.media-amazon.com/images/M/MV5BMTkwODE1NDExMV5BMl5BanBnXkFtZTgwNzM1OTk1MDE%40._V1_FMjpg_UX1000_.jpg',
      referencePage: 'https://www.imdb.com/title/tt0275802/',
    },
  },
  {
    id: 'talent-madam-boss',
    slug: 'madam-boss',
    name: 'Madam Boss',
    kind: 'talent',
    category: 'Comedian / actor',
    imagePath: '/images/celebrities/madam-boss.jpg',
    imageAlt: 'Madam Boss, comedian and actor',
    imageWidth: 400,
    imageHeight: 400,
    releaseYear: null,
    genres: [],
    description: null,
    artworkStatus: 'available',
    rightsStatus: 'pending-clearance',
    source: {
      pack: 'Zimflix Visual Research Pack',
      previewRef: 'Madam Boss (Talent · Comedian / actor)',
      provider: 'X profile image',
      imageUrl: 'https://pbs.twimg.com/profile_images/1286999816866865153/UeLOeTaB.jpg',
      referencePage: 'https://x.com/Madambosszim1',
    },
  },
  {
    id: 'talent-dj-towers',
    slug: 'dj-towers',
    name: 'DJ Towers',
    kind: 'talent',
    category: 'DJ / creator',
    imagePath: '/images/celebrities/dj-towers.jpg',
    imageAlt: 'DJ Towers, DJ and creator',
    imageWidth: 800,
    imageHeight: 790,
    releaseYear: null,
    genres: [],
    description: null,
    artworkStatus: 'available',
    rightsStatus: 'pending-clearance',
    source: {
      pack: 'Zimflix Visual Research Pack',
      previewRef: 'DJ Towers (Talent · DJ / creator)',
      provider: 'Pindula',
      imageUrl: 'https://www.pindula.co.zw/images/thumb/3/32/DJ_Towers.jpg/800px-DJ_Towers.jpg',
      referencePage: 'https://www.pindula.co.zw/DJ_Towers',
    },
  },
  {
    id: 'talent-tongayi-chirisa',
    slug: 'tongayi-chirisa',
    name: 'Tongayi Chirisa',
    kind: 'talent',
    category: 'Actor',
    imagePath: '/images/celebrities/tongayi-chirisa.webp',
    imageAlt: 'Tongayi Chirisa, actor',
    imageWidth: 600,
    imageHeight: 600,
    releaseYear: null,
    genres: [],
    description: null,
    artworkStatus: 'available',
    rightsStatus: 'pending-clearance',
    source: {
      pack: 'Zimflix Visual Research Pack',
      previewRef: 'Tongayi Chirisa (Talent · Actor)',
      provider: 'OSN+',
      imageUrl: 'https://osn-artwork.anghcdn.co/crew_profile_2893/crew_artwork_iNUnPz0fcz2kGYZ5lhkXo042iAl.jpg?width=1280',
      referencePage: 'https://osnplus.com/cast/tongayi-chirisa-2893',
    },
  },
  {
    id: 'talent-mbuya-vapiyasoni',
    slug: 'mbuya-vapiyasoni',
    name: 'Mbuya VaPiyasoni',
    kind: 'talent',
    category: 'Comedian / creator',
    imagePath: '/images/celebrities/mbuya-vapiyasoni.jpg',
    imageAlt: 'Mbuya VaPiyasoni, comedian and creator',
    imageWidth: 1181,
    imageHeight: 1181,
    releaseYear: null,
    genres: [],
    description: null,
    artworkStatus: 'available',
    rightsStatus: 'pending-clearance',
    source: {
      pack: 'Zimflix Visual Research Pack',
      previewRef: 'Mbuya VaPiyasoni (Talent · Comedian / creator)',
      provider: 'NewsDay',
      imageUrl: 'https://cdn.thestandard.co.zw/newsday/uploads/2022/07/Mbuya-Va-Piyason.jpg',
      referencePage: 'https://www.newsday.co.zw/life-amp-style/article/16878/mbuya-vapiyasoni-shares-comedy-nuggets',
    },
  },
  {
    id: 'talent-tendaiishe-chitima',
    slug: 'tendaiishe-chitima',
    name: 'Tendaiishe Chitima',
    kind: 'talent',
    category: 'Actor',
    imagePath: '/images/celebrities/tendaiishe-chitima.jpg',
    imageAlt: 'Tendaiishe Chitima, actor',
    imageWidth: 667,
    imageHeight: 1000,
    releaseYear: null,
    genres: [],
    description: null,
    artworkStatus: 'available',
    rightsStatus: 'pending-clearance',
    source: {
      pack: 'Zimflix Visual Research Pack',
      previewRef: 'Tendaiishe Chitima (Talent · Actor)',
      provider: 'U-Nombulelo',
      imageUrl: 'https://u-nombulelo.co.za/wp-content/uploads/2021/07/Tendaiishe-Chitima-1.jpg',
      referencePage: 'https://u-nombulelo.co.za/getting-to-know-tendaiishe-chitima/',
    },
  },
  {
    id: 'talent-lorraine-guyo',
    slug: 'lorraine-guyo',
    name: 'Lorraine Guyo',
    kind: 'talent',
    category: 'Comedian / influencer',
    imagePath: '/images/celebrities/lorraine-guyo.jpg',
    imageAlt: 'Lorraine Guyo, comedian and influencer',
    imageWidth: 1226,
    imageHeight: 636,
    releaseYear: null,
    genres: [],
    description: null,
    artworkStatus: 'available',
    rightsStatus: 'pending-clearance',
    source: {
      pack: 'Zimflix Visual Research Pack',
      previewRef: 'Lorraine Guyo (Talent · Comedian / influencer)',
      provider: 'ZimProfiles',
      imageUrl: 'https://zimprofiles.com/wp-content/uploads/2023/03/Lorraine-Guyo-Image-SourceInstagram.jpg',
      referencePage: 'https://zimprofiles.com/lorraine-guyo-biography-zimbabwean-comedian-influencer-and-entrepreneur/',
    },
  },
  {
    id: 'talent-oliver-mtukudzi-winky-d',
    slug: 'oliver-mtukudzi-winky-d',
    name: 'Oliver Mtukudzi and Winky D',
    kind: 'talent',
    category: 'Musicians',
    imagePath: null,
    imageAlt: '',
    imageWidth: null,
    imageHeight: null,
    releaseYear: null,
    genres: [],
    description: null,
    artworkStatus: 'source-unavailable',
    rightsStatus: 'pending-clearance',
    source: {
      pack: 'Zimflix Visual Research Pack',
      previewRef: 'Oliver Mtukudzi and Winky D (Talent · Musicians)',
      provider: 'Music In Africa',
      imageUrl: 'https://www.musicinafrica.net/sites/default/files/images/article/201609/winky-d-and-tuku.jpg',
      referencePage: 'https://www.musicinafrica.net/magazine/oliver-mtukudzi-and-winky-d%E2%80%99s-new-single-hit',
    },
  },
  {
    id: 'talent-zimdancehall-collage',
    slug: 'zimdancehall-artists-collage',
    name: 'Zimdancehall artists collage',
    kind: 'talent',
    category: 'Musicians',
    imagePath: null,
    imageAlt: '',
    imageWidth: null,
    imageHeight: null,
    releaseYear: null,
    genres: [],
    description: null,
    artworkStatus: 'source-unavailable',
    rightsStatus: 'pending-clearance',
    source: {
      pack: 'Zimflix Visual Research Pack',
      previewRef: 'Zimdancehall artists collage (Talent · Musicians)',
      provider: 'Music In Africa',
      imageUrl: 'https://www.musicinafrica.net/sites/default/files/styles/article_slider_large/public/images/article/202007/topzimdancehallsongsof2020.jpg?itok=7ApRpYWR',
      referencePage: 'https://www.musicinafrica.net/magazine/top-zimdancehall-songs-2020',
    },
  },
  {
    id: 'talent-jah-prayzah-artists',
    slug: 'jah-prayzah-artists',
    name: 'Jah Prayzah and artists',
    kind: 'talent',
    category: 'Musicians',
    imagePath: null,
    imageAlt: '',
    imageWidth: null,
    imageHeight: null,
    releaseYear: null,
    genres: [],
    description: null,
    artworkStatus: 'source-unavailable',
    rightsStatus: 'pending-clearance',
    source: {
      pack: 'Zimflix Visual Research Pack',
      previewRef: 'Jah Prayzah and artists (Talent · Musicians)',
      provider: 'Music In Africa',
      imageUrl: 'https://www.musicinafrica.net/sites/default/files/styles/article_slider_large/public/images/article/201603/sama-2.jpeg?itok=N1nl0VaW',
      referencePage: 'https://www.musicinafrica.net/magazine/zimbabwean-stars-jet-uk-two-day-festival',
    },
  },
];

export function isAvailableResearchEntry(
  entry: ResearchEntry,
): entry is AvailableResearchEntry {
  return entry.artworkStatus === 'available' && entry.imagePath !== null;
}

export const availableResearchEntries = researchEntries.filter(isAvailableResearchEntry);
export const researchFilms = availableResearchEntries.filter((entry) => entry.kind === 'film');
export const researchTalent = availableResearchEntries.filter((entry) => entry.kind === 'talent');
export const unavailableResearchEntries = researchEntries.filter(
  (entry) => entry.artworkStatus === 'source-unavailable',
);
