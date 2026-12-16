import 'server-only';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { withTimeout } from '@/lib/utils';
import type {
  Artist,
  Content,
  ContentKind,
  EducationalLesson,
  Podcast,
  PodcastEpisode,
  Product,
  Profile,
  SportsEvent,
  TableResult,
  Track,
} from '@/lib/types/database';

export type SearchResultType =
  | 'film'
  | 'series'
  | 'shorts'
  | 'creators'
  | 'education'
  | 'music'
  | 'podcasts'
  | 'sports'
  | 'products';

export type SearchResult = {
  id: string;
  type: SearchResultType;
  title: string;
  subtitle: string | null;
  image: string | null;
  href: string;
  meta: string | null;
};

export type SearchResponse = TableResult<SearchResult[]> & {
  counts: Partial<Record<SearchResultType, number>>;
};

function sanitise(query: string) {
  return query
    .replace(/[%_,()*]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80);
}

const contentKindToType = (kind: string): SearchResultType => {
  if (kind === 'film' || kind === 'documentary' || kind === 'comedy') return 'film';
  if (kind === 'series') return 'series';
  if (kind === 'short') return 'shorts';
  return 'film';
};

export async function searchCatalogue(
  rawQuery: string,
  category = 'all',
  limitPerType = 8,
): Promise<SearchResponse> {
  const query = sanitise(rawQuery);
  if (!query) return { data: [], counts: {}, unavailable: false, error: null };

  const client = await createServerSupabaseClient();
  if (!client) {
    return {
      data: [],
      counts: {},
      unavailable: true,
      error: 'Search will return real catalogue records once the Zimflix data service is connected.',
    };
  }

  const pattern = `%${query}%`;
  const wants = (value: SearchResultType) => category === 'all' || category === value;

  const contentTypes =
    category === 'all'
      ? ['film', 'series', 'short']
      : category === 'film'
        ? ['film']
        : category === 'series'
          ? ['series']
          : category === 'shorts'
            ? ['short']
            : [];

  const contentKinds: ContentKind[] =
    category === 'film'
      ? ['film', 'documentary', 'comedy']
      : category === 'series'
        ? ['series']
        : category === 'shorts'
          ? ['short']
          : [];

  try {
    const contentRequest =
      contentTypes.length && wants(contentTypes[0] as SearchResultType)
        ? client
            .from('content')
            .select('id,slug,title,synopsis,kind,poster_url,release_year,primary_language')
            .eq('status', 'published')
            .in(
              'kind',
              contentKinds.length
                ? contentKinds
                : (['film', 'series', 'documentary', 'comedy', 'short'] satisfies ContentKind[]),
            )
            .ilike('title', pattern)
            .limit(limitPerType)
        : null;

    const [contentResult, creatorsResult, lessonsResult, artistsResult, tracksResult, podcastsResult, episodesResult, sportsResult, productsResult] =
      await Promise.all([
        contentRequest
          ? withTimeout(contentRequest, 6500, 'Content search')
          : Promise.resolve({ data: [] as Partial<Content>[], error: null }),
        category === 'all' || category === 'creators'
          ? withTimeout(
              client
                .from('profiles')
                .select('id,username,full_name,avatar_url,role')
                .in('role', ['creator', 'admin'])
                .or(`username.ilike.${pattern},full_name.ilike.${pattern}`)
                .limit(limitPerType),
              6500,
              'Creator search',
            )
          : Promise.resolve({ data: [] as Partial<Profile>[], error: null }),
        category === 'all' || category === 'education'
          ? withTimeout(
              client
                .from('educational_lessons')
                .select('id,slug,title,subject,curriculum,qualification,description')
                .eq('status', 'published')
                .ilike('title', pattern)
                .limit(limitPerType),
              6500,
              'Lesson search',
            )
          : Promise.resolve({ data: [] as Partial<EducationalLesson>[], error: null }),
        category === 'all' || category === 'music'
          ? withTimeout(
              client
                .from('artists')
                .select('id,slug,name,bio,image_url')
                .ilike('name', pattern)
                .limit(limitPerType),
              6500,
              'Artist search',
            )
          : Promise.resolve({ data: [] as Partial<Artist>[], error: null }),
        category === 'all' || category === 'music'
          ? withTimeout(
              client
                .from('tracks')
                .select('id,slug,title,cover_url,genre,artist_id')
                .ilike('title', pattern)
                .limit(limitPerType),
              6500,
              'Track search',
            )
          : Promise.resolve({ data: [] as Partial<Track>[], error: null }),
        category === 'all' || category === 'podcasts'
          ? withTimeout(
              client
                .from('podcasts')
                .select('id,slug,title,host_name,cover_url')
                .eq('is_published', true)
                .ilike('title', pattern)
                .limit(limitPerType),
              6500,
              'Podcast search',
            )
          : Promise.resolve({ data: [] as Partial<Podcast>[], error: null }),
        category === 'all' || category === 'podcasts'
          ? withTimeout(
              client
                .from('podcast_episodes')
                .select('id,podcast_id,title,episode_number,duration_seconds')
                .ilike('title', pattern)
                .limit(limitPerType),
              6500,
              'Episode search',
            )
          : Promise.resolve({ data: [] as Partial<PodcastEpisode>[], error: null }),
        category === 'all' || category === 'sports'
          ? withTimeout(
              client
                .from('sports_events')
                .select('id,slug,title,discipline,event_kind,cover_url')
                .eq('status', 'published')
                .eq('rights_status', 'cleared')
                .ilike('title', pattern)
                .limit(limitPerType),
              6500,
              'Sport search',
            )
          : Promise.resolve({ data: [] as Partial<SportsEvent>[], error: null }),
        category === 'all' || category === 'products'
          ? withTimeout(
              client
                .from('marketplace_products')
                .select('id,slug,title,price_cents,currency,image_url')
                .eq('status', 'active')
                .ilike('title', pattern)
                .limit(limitPerType),
              6500,
              'Product search',
            )
          : Promise.resolve({ data: [] as Partial<Product>[], error: null }),
      ]);

  const results: SearchResult[] = [];

  for (const row of (contentResult.data ?? []) as Array<Partial<Content>>) {
    results.push({
      id: `content-${row.id}`,
      type: contentKindToType(row.kind ?? 'film'),
      title: row.title ?? 'Untitled',
      subtitle: row.synopsis ?? null,
      image: row.poster_url ?? null,
      href: `/watch/${row.slug}`,
      meta: row.release_year ? String(row.release_year) : null,
    });
  }

  for (const row of (creatorsResult.data ?? []) as Array<Partial<Profile>>) {
    results.push({
      id: `profile-${row.id}`,
      type: 'creators',
      title: row.full_name || row.username || 'Creator',
      subtitle: row.username ? `@${row.username}` : null,
      image: row.avatar_url ?? null,
      href: `/profile/${row.username}`,
      meta: 'Creator',
    });
  }

  for (const row of (lessonsResult.data ?? []) as Array<Partial<EducationalLesson>>) {
    results.push({
      id: `lesson-${row.id}`,
      type: 'education',
      title: row.title ?? 'Lesson',
      subtitle: row.description ?? null,
      image: null,
      href: `/study/lesson/${row.slug}`,
      meta: [row.curriculum, row.qualification, row.subject].filter(Boolean).join(' · ') || 'Study',
    });
  }

  for (const row of (artistsResult.data ?? []) as Array<Partial<Artist>>) {
    results.push({
      id: `artist-${row.id}`,
      type: 'music',
      title: row.name ?? 'Artist',
      subtitle: row.bio ?? null,
      image: row.image_url ?? null,
      href: '/music?type=artists',
      meta: 'Artist',
    });
  }

  for (const row of (tracksResult.data ?? []) as Array<Partial<Track>>) {
    results.push({
      id: `track-${row.id}`,
      type: 'music',
      title: row.title ?? 'Track',
      subtitle: row.genre ?? null,
      image: row.cover_url ?? null,
      href: '/music?type=tracks',
      meta: 'Track',
    });
  }

  for (const row of (podcastsResult.data ?? []) as Array<Partial<Podcast>>) {
    results.push({
      id: `podcast-${row.id}`,
      type: 'podcasts',
      title: row.title ?? 'Podcast',
      subtitle: row.host_name ?? null,
      image: row.cover_url ?? null,
      href: '/podcasts',
      meta: 'Podcast',
    });
  }

  for (const row of (episodesResult.data ?? []) as Array<Partial<PodcastEpisode>>) {
    results.push({
      id: `episode-${row.id}`,
      type: 'podcasts',
      title: row.title ?? 'Episode',
      subtitle: row.episode_number ? `Episode ${row.episode_number}` : null,
      image: null,
      href: '/podcasts',
      meta: 'Episode',
    });
  }

  for (const row of (sportsResult.data ?? []) as Array<Partial<SportsEvent>>) {
    results.push({
      id: `sport-${row.id}`,
      type: 'sports',
      title: row.title ?? 'Sport',
      subtitle: row.discipline ?? null,
      image: row.cover_url ?? null,
      href: '/sports',
      meta: row.event_kind ?? 'Sport',
    });
  }

  for (const row of (productsResult.data ?? []) as Array<Partial<Product>>) {
    results.push({
      id: `product-${row.id}`,
      type: 'products',
      title: row.title ?? 'Product',
      subtitle: row.currency && row.price_cents != null ? `${row.currency} ${(row.price_cents / 100).toFixed(2)}` : null,
      image: row.image_url ?? null,
      href: `/market/product/${row.slug}`,
      meta: 'Market',
    });
  }

  const counts = results.reduce<Partial<Record<SearchResultType, number>>>((acc, item) => {
    acc[item.type] = (acc[item.type] ?? 0) + 1;
    return acc;
  }, {});

  return { data: results, counts, unavailable: false, error: null };
  } catch (error) {
    return {
      data: [],
      counts: {},
      unavailable: true,
      error:
        error instanceof Error
          ? error.message
          : 'The search service could not be reached. No results are being invented.',
    };
  }
}
