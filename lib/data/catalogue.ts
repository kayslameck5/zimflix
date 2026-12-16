import 'server-only';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { withTimeout } from '@/lib/utils';
import type {
  Album,
  Artist,
  Content,
  ContentAsset,
  ContentEpisode,
  ContentKind,
  EducationalLesson,
  NotificationRow,
  Playlist,
  Podcast,
  PodcastEpisode,
  Product,
  Profile,
  Seller,
  SportsEvent,
  SportsKind,
  TableResult,
  Track,
  WatchHistoryItem,
  WatchlistItem,
} from '@/lib/types/database';

const UNAVAILABLE_MESSAGE =
  'The Zimflix catalogue service is not connected. No catalogue records are being shown.';
const QUERY_TIMEOUT = 6500;

function unavailable<T>(data: T, error: string | null = null): TableResult<T> {
  return { data, unavailable: true, error };
}

function failed<T>(data: T, error: string): TableResult<T> {
  return { data, unavailable: false, error };
}

function ok<T>(data: T): TableResult<T> {
  return { data, unavailable: false, error: null };
}

type Client = NonNullable<Awaited<ReturnType<typeof createServerSupabaseClient>>>;

async function catalogue<T>(query: (client: Client) => PromiseLike<{ data: unknown; error: { message: string } | null }>, empty: T): Promise<TableResult<T>> {
  const client = await createServerSupabaseClient();
  if (!client) return unavailable(empty);

  try {
    const result = await withTimeout(query(client), QUERY_TIMEOUT, 'Catalogue');
    if (result.error) return failed(empty, result.error.message);
    return ok((result.data as T) ?? empty);
  } catch (error) {
    return failed(
      empty,
      error instanceof Error ? error.message : 'The catalogue service could not be reached.',
    );
  }
}

export function libraryUnavailable(): TableResult<never[]> {
  return unavailable([] as never[], UNAVAILABLE_MESSAGE);
}

export async function listFeaturedContent(limit = 6) {
  return catalogue<Content[]>(
    (client) =>
      client
        .from('content')
        .select('*')
        .eq('status', 'published')
        .eq('is_featured', true)
        .order('published_at', { ascending: false, nullsFirst: false })
        .limit(limit),
    [],
  );
}

export async function listContent(options: {
  kind?: string;
  genre?: string;
  query?: string;
  limit?: number;
} = {}) {
  const { kind, genre, query, limit = 24 } = options;
  return catalogue<Content[]>(
    (client) => {
      let request = client
        .from('content')
        .select('*')
        .eq('status', 'published')
        .order('published_at', { ascending: false, nullsFirst: false })
        .limit(limit);

      if (kind && kind !== 'all') request = request.eq('kind', kind as ContentKind);
      if (genre) request = request.contains('genres', [genre]);
      if (query) request = request.ilike('title', `%${query}%`);
      return request;
    },
    [],
  );
}

export async function getContent(idOrSlug: string): Promise<
  TableResult<{ content: Content; assets: ContentAsset[]; episodes: ContentEpisode[] } | null>
> {
  if (!/^[a-zA-Z0-9_-]{1,120}$/.test(idOrSlug)) {
    return ok(null);
  }

  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(idOrSlug);
  const client = await createServerSupabaseClient();
  if (!client) return unavailable(null);

  try {
    const base = client.from('content').select('*').eq('status', 'published');
    const contentResult = await withTimeout(
      isUuid ? base.eq('id', idOrSlug).maybeSingle() : base.eq('slug', idOrSlug).maybeSingle(),
      QUERY_TIMEOUT,
      'Content',
    );
    if (contentResult.error) return failed(null, contentResult.error.message);
    if (!contentResult.data) return ok(null);

    const content = contentResult.data as Content;
    const [assetsResult, episodesResult] = await Promise.all([
      withTimeout(
        client.from('content_assets').select('*').eq('content_id', content.id).eq('status', 'ready'),
        QUERY_TIMEOUT,
        'Media assets',
      ),
      withTimeout(
        client
          .from('content_episodes')
          .select('*')
          .eq('content_id', content.id)
          .order('season_number')
          .order('episode_number'),
        QUERY_TIMEOUT,
        'Episodes',
      ),
    ]);

    return ok({
      content,
      assets: (assetsResult.data as ContentAsset[] | null) ?? [],
      episodes: (episodesResult.data as ContentEpisode[] | null) ?? [],
    });
  } catch (error) {
    return failed(
      null,
      error instanceof Error ? error.message : 'The content record could not be loaded.',
    );
  }
}

export async function listRelatedContent(content: Content, limit = 8) {
  return catalogue<Content[]>(
    (client) => {
      let request = client
        .from('content')
        .select('*')
        .eq('status', 'published')
        .neq('id', content.id)
        .limit(limit);
      if (content.genres?.length) request = request.overlaps('genres', content.genres);
      else request = request.eq('kind', content.kind);
      return request;
    },
    [],
  );
}

export async function listLessons(options: {
  curriculum?: string;
  qualification?: string;
  subject?: string;
  limit?: number;
} = {}) {
  const { curriculum, qualification, subject, limit = 40 } = options;
  return catalogue<EducationalLesson[]>(
    (client) => {
      let request = client
        .from('educational_lessons')
        .select('*')
        .eq('status', 'published')
        .order('curriculum')
        .order('qualification')
        .order('position')
        .limit(limit);
      if (curriculum === 'zimsec' || curriculum === 'cambridge') {
        request = request.eq('curriculum', curriculum);
      }
      if (qualification) request = request.eq('qualification', qualification);
      if (subject) request = request.eq('subject', subject);
      return request;
    },
    [],
  );
}

export async function getLesson(idOrSlug: string) {
  if (!/^[a-zA-Z0-9_-]{1,120}$/.test(idOrSlug)) return ok<EducationalLesson | null>(null);
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(idOrSlug);
  return catalogue<EducationalLesson | null>((client) => {
    const base = client.from('educational_lessons').select('*').eq('status', 'published');
    return isUuid ? base.eq('id', idOrSlug).maybeSingle() : base.eq('slug', idOrSlug).maybeSingle();
  }, null);
}

export async function listMusic(kind: 'artists' | 'tracks' | 'albums' | 'playlists', limit = 36) {
  const map = {
    artists: { table: 'artists' as const, order: 'name' },
    tracks: { table: 'tracks' as const, order: 'published_at' },
    albums: { table: 'albums' as const, order: 'published_at' },
    playlists: { table: 'playlists' as const, order: 'created_at' },
  } as const;
  const { table, order } = map[kind];
  const empty = [] as Artist[] | Track[] | Album[] | Playlist[];
  return catalogue<Artist[] | Track[] | Album[] | Playlist[]>((client) =>
    client.from(table).select('*').order(order, { ascending: false, nullsFirst: false }).limit(limit),
    empty,
  );
}

export async function listPodcasts(limit = 24) {
  return catalogue<Podcast[]>((client) =>
    client
      .from('podcasts')
      .select('*')
      .eq('is_published', true)
      .order('created_at', { ascending: false })
      .limit(limit),
    [],
  );
}

export async function getPodcast(idOrSlug: string) {
  if (!/^[a-zA-Z0-9_-]{1,120}$/.test(idOrSlug)) return ok<Podcast | null>(null);
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(idOrSlug);
  return catalogue<Podcast | null>((client) => {
    const base = client.from('podcasts').select('*').eq('is_published', true);
    return isUuid ? base.eq('id', idOrSlug).maybeSingle() : base.eq('slug', idOrSlug).maybeSingle();
  }, null);
}

export async function listPodcastEpisodes(podcastId: string) {
  return catalogue<PodcastEpisode[]>((client) =>
    client
      .from('podcast_episodes')
      .select('*')
      .eq('podcast_id', podcastId)
      .order('episode_number', { ascending: false })
      .limit(50),
    [],
  );
}

export async function listSports(options: { discipline?: string; kind?: string } = {}) {
  return catalogue<SportsEvent[]>((client) => {
    let request = client
      .from('sports_events')
      .select('*')
      .eq('status', 'published')
      .eq('rights_status', 'cleared')
      .order('event_date', { ascending: false, nullsFirst: false })
      .limit(36);
    if (options.discipline) request = request.eq('discipline', options.discipline);
    if (
      options.kind === 'highlight' ||
      options.kind === 'replay' ||
      options.kind === 'interview' ||
      options.kind === 'analysis' ||
      options.kind === 'documentary'
    ) {
      request = request.eq('event_kind', options.kind satisfies SportsKind);
    }
    return request;
  }, []);
}

export async function getSportsEvent(idOrSlug: string) {
  if (!/^[a-zA-Z0-9_-]{1,120}$/.test(idOrSlug)) return ok<SportsEvent | null>(null);
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(idOrSlug);
  return catalogue<SportsEvent | null>((client) => {
    const base = client
      .from('sports_events')
      .select('*')
      .eq('status', 'published')
      .eq('rights_status', 'cleared');
    return isUuid ? base.eq('id', idOrSlug).maybeSingle() : base.eq('slug', idOrSlug).maybeSingle();
  }, null);
}

export async function listProducts(options: { category?: string; query?: string } = {}) {
  return catalogue<Product[]>((client) => {
    let request = client
      .from('marketplace_products')
      .select('*')
      .eq('status', 'active')
      .order('created_at', { ascending: false })
      .limit(40);
    if (options.category) request = request.eq('category', options.category);
    if (options.query) request = request.ilike('title', `%${options.query}%`);
    return request;
  }, []);
}

export async function getProduct(idOrSlug: string) {
  if (!/^[a-zA-Z0-9_-]{1,120}$/.test(idOrSlug)) return ok<Product | null>(null);
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(idOrSlug);
  return catalogue<Product | null>((client) => {
    const base = client.from('marketplace_products').select('*').eq('status', 'active');
    return isUuid ? base.eq('id', idOrSlug).maybeSingle() : base.eq('slug', idOrSlug).maybeSingle();
  }, null);
}

export async function listSellerProducts(sellerId: string) {
  return catalogue<Product[]>((client) =>
    client
      .from('marketplace_products')
      .select('*')
      .eq('seller_id', sellerId)
      .eq('status', 'active')
      .order('created_at', { ascending: false })
      .limit(40),
  []);
}

export async function getSeller(idOrSlug: string) {
  if (!/^[a-zA-Z0-9_-]{1,120}$/.test(idOrSlug)) return ok<Seller | null>(null);
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(idOrSlug);
  return catalogue<Seller | null>((client) => {
    const base = client.from('marketplace_sellers').select('*');
    return isUuid ? base.eq('id', idOrSlug).maybeSingle() : base.eq('slug', idOrSlug).maybeSingle();
  }, null);
}

export async function listCreatorContent(creatorId: string, limit = 24) {
  if (!/^[0-9a-f-]{36}$/i.test(creatorId)) return ok<Content[]>([]);
  return catalogue<Content[]>(
    (client) =>
      client
        .from('content')
        .select('*')
        .eq('creator_id', creatorId)
        .eq('status', 'published')
        .order('published_at', { ascending: false, nullsFirst: false })
        .limit(limit),
    [],
  );
}

export async function isFollowing(followerId: string, creatorId: string) {
  const client = await createServerSupabaseClient();
  if (!client) return { data: false, unavailable: true, error: null };

  try {
    const { data, error } = await withTimeout(
      client
        .from('creator_follows')
        .select('id')
        .eq('follower_id', followerId)
        .eq('creator_id', creatorId)
        .maybeSingle(),
      QUERY_TIMEOUT,
      'Follow state',
    );
    if (error) return failed(false, error.message);
    return ok(Boolean(data));
  } catch (error) {
    return failed(
      false,
      error instanceof Error ? error.message : 'The follow state could not be checked.',
    );
  }
}

export async function getProfileByUsername(username: string) {
  if (!/^[a-zA-Z0-9_]{2,40}$/.test(username)) return ok<Profile | null>(null);
  return catalogue<Profile | null>((client) =>
    client.from('profiles').select('*').eq('username', username.toLowerCase()).maybeSingle(),
  null);
}

export async function isInWatchlist(userId: string, contentId: string) {
  const client = await createServerSupabaseClient();
  if (!client) return { data: false, unavailable: true, error: null };

  try {
    const { data, error } = await withTimeout(
      client
        .from('watchlists')
        .select('id')
        .eq('user_id', userId)
        .eq('content_id', contentId)
        .maybeSingle(),
      QUERY_TIMEOUT,
      'Watchlist entry',
    );
    if (error) return failed(false, error.message);
    return ok(Boolean(data));
  } catch (error) {
    return failed(
      false,
      error instanceof Error ? error.message : 'The watchlist entry could not be checked.',
    );
  }
}

export async function getWatchlist(userId: string) {
  return catalogue<Array<WatchlistItem & { content: Content | null }>>((client) =>
    client
      .from('watchlists')
      .select('*, content:content_id(*)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(60),
  []);
}

export async function getHistory(userId: string) {
  return catalogue<Array<WatchHistoryItem & { content: Content | null }>>((client) =>
    client
      .from('watch_history')
      .select('*, content:content_id(*)')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false })
      .limit(60),
  []);
}

export async function getContinueWatching(userId: string, limit = 6) {
  return catalogue<Array<WatchHistoryItem & { content: Content | null }>>((client) =>
    client
      .from('watch_history')
      .select('*, content:content_id(*)')
      .eq('user_id', userId)
      .eq('completed', false)
      .order('updated_at', { ascending: false })
      .limit(limit),
  []);
}

export async function getNotifications(userId: string) {
  return catalogue<NotificationRow[]>((client) =>
    client
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(50),
  []);
}

export async function getUserLibraryCounts(userId: string) {
  const client = await createServerSupabaseClient();
  if (!client) return { watchlist: null, history: null, notifications: null, unavailable: true };
  try {
    const [watchlist, history, notifications] = await Promise.all([
      withTimeout(
        client.from('watchlists').select('*', { count: 'exact', head: true }).eq('user_id', userId),
        QUERY_TIMEOUT,
        'Watchlist count',
      ),
      withTimeout(
        client.from('watch_history').select('*', { count: 'exact', head: true }).eq('user_id', userId),
        QUERY_TIMEOUT,
        'History count',
      ),
      withTimeout(
        client
          .from('notifications')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', userId)
          .is('read_at', null),
        QUERY_TIMEOUT,
        'Notification count',
      ),
    ]);
    return {
      watchlist: watchlist.count ?? 0,
      history: history.count ?? 0,
      notifications: notifications.count ?? 0,
      unavailable: false,
    };
  } catch {
    return { watchlist: null, history: null, notifications: null, unavailable: true };
  }
}

export type HomeFeed = {
  featured: Content[];
  continueWatching: Array<WatchHistoryItem & { content: Content | null }>;
  lessons: EducationalLesson[];
  tracks: Track[];
  podcasts: Podcast[];
  sports: SportsEvent[];
  products: Product[];
  unavailable: boolean;
  errors: string[];
};

export async function getHomeFeed(userId: string | null): Promise<HomeFeed> {
  const [featured, continueWatching, lessons, tracks, podcasts, sports, products] =
    await Promise.all([
      listFeaturedContent(8),
      userId ? getContinueWatching(userId) : Promise.resolve(ok([])),
      listLessons({ limit: 4 }),
      listMusic('tracks', 6),
      listPodcasts(4),
      listSports({}),
      listProducts({}),
    ]);

  return {
    featured: featured.data,
    continueWatching: continueWatching.data,
    lessons: lessons.data,
    tracks: tracks.data as Track[],
    podcasts: podcasts.data,
    sports: sports.data,
    products: products.data,
    unavailable: [featured, lessons, tracks, podcasts, sports, products].some((r) => r.unavailable),
    errors: [featured, continueWatching, lessons, tracks, podcasts, sports, products]
      .map((r) => r.error)
      .filter((message): message is string => Boolean(message)),
  };
}
