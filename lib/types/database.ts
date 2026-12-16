/**
 * Application-level database row types.
 *
 * These mirror the proposed platform migration in
 * `supabase/migrations/202612100001_platform_core.sql`. The migration is
 * additive and has NOT been applied to the inactive Supabase project. Keep
 * this file in sync with any applied migration.
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type UserRole = 'viewer' | 'creator' | 'moderator' | 'admin';
export type ContentStatus = 'draft' | 'processing' | 'published' | 'unpublished' | 'archived';
export type ContentKind =
  | 'film'
  | 'series'
  | 'documentary'
  | 'comedy'
  | 'short'
  | 'music_video'
  | 'sports'
  | 'other';
export type AssetKind = 'hls' | 'video' | 'audio' | 'trailer' | 'caption' | 'poster' | 'backdrop';
export type SportsKind = 'highlight' | 'replay' | 'interview' | 'analysis' | 'documentary';
export type ProductStatus = 'draft' | 'active' | 'out_of_stock' | 'archived';
export type NotificationKind =
  | 'system'
  | 'content'
  | 'creator'
  | 'comment'
  | 'market'
  | 'security';

export interface Profile {
  id: string;
  username: string;
  full_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  role: UserRole;
  preferred_language: 'en' | 'sn' | 'nd';
  created_at: string;
  updated_at: string;
}

export interface UserPreferencesRow {
  user_id: string;
  theme: 'system' | 'light' | 'dark';
  language: 'en' | 'sn' | 'nd';
  autoplay: boolean;
  autoplay_previews: boolean;
  captions_default: boolean;
  data_saver: boolean;
  playback_rate: number;
  reduce_motion: boolean;
  email_product_updates: boolean;
  email_creator_activity: boolean;
  email_security: boolean;
  updated_at: string;
}

export interface Content {
  id: string;
  slug: string;
  title: string;
  synopsis: string | null;
  kind: ContentKind;
  status: ContentStatus;
  creator_id: string | null;
  poster_url: string | null;
  backdrop_url: string | null;
  trailer_url: string | null;
  release_year: number | null;
  maturity_rating: string | null;
  country: string | null;
  primary_language: string | null;
  duration_seconds: number | null;
  genres: string[];
  is_featured: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ContentAsset {
  id: string;
  content_id: string;
  kind: AssetKind;
  url: string;
  hls_url: string | null;
  mime_type: string | null;
  language: string | null;
  label: string | null;
  duration_seconds: number | null;
  status: 'ready' | 'processing' | 'failed' | 'unavailable';
  created_at: string;
}

export interface ContentEpisode {
  id: string;
  content_id: string;
  season_number: number;
  episode_number: number;
  title: string;
  synopsis: string | null;
  duration_seconds: number | null;
  asset_url: string | null;
  published_at: string | null;
  created_at: string;
}

export interface CreatorProfile {
  id: string;
  handle: string;
  display_name: string;
  bio: string | null;
  avatar_url: string | null;
  banner_url: string | null;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface WatchlistItem {
  id: string;
  user_id: string;
  content_id: string;
  created_at: string;
}

export interface WatchHistoryItem {
  id: string;
  user_id: string;
  content_id: string;
  episode_id: string | null;
  progress_seconds: number;
  completed: boolean;
  updated_at: string;
}

export interface EducationalLesson {
  id: string;
  slug: string;
  curriculum: 'zimsec' | 'cambridge';
  qualification: string;
  level: string;
  subject: string;
  topic: string;
  title: string;
  description: string | null;
  objectives: string[];
  video_url: string | null;
  resources: Json;
  duration_seconds: number | null;
  position: number;
  status: 'draft' | 'published' | 'archived';
  published_at: string | null;
  created_at: string;
}

export interface Artist {
  id: string;
  slug: string;
  name: string;
  bio: string | null;
  image_url: string | null;
  genres: string[];
  is_verified: boolean;
  created_at: string;
}

export interface Album {
  id: string;
  slug: string;
  artist_id: string;
  title: string;
  cover_url: string | null;
  release_year: number | null;
  track_count: number;
  published_at: string | null;
  created_at: string;
}

export interface Track {
  id: string;
  slug: string;
  artist_id: string;
  album_id: string | null;
  title: string;
  cover_url: string | null;
  audio_url: string | null;
  duration_seconds: number | null;
  genre: string | null;
  rights_status: 'cleared' | 'pending' | 'restricted';
  published_at: string | null;
  created_at: string;
}

export interface Playlist {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  cover_url: string | null;
  owner_id: string | null;
  is_public: boolean;
  created_at: string;
}

export interface Podcast {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  host_name: string;
  cover_url: string | null;
  category: string | null;
  is_published: boolean;
  created_at: string;
}

export interface PodcastEpisode {
  id: string;
  podcast_id: string;
  title: string;
  description: string | null;
  audio_url: string | null;
  duration_seconds: number | null;
  episode_number: number;
  published_at: string | null;
  created_at: string;
}

export interface SportsEvent {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  discipline: string;
  event_kind: SportsKind;
  home_team: string | null;
  away_team: string | null;
  event_date: string | null;
  cover_url: string | null;
  video_url: string | null;
  rights_status: 'cleared' | 'pending' | 'restricted';
  status: 'draft' | 'published' | 'archived';
  published_at: string | null;
  created_at: string;
}

export interface Seller {
  id: string;
  slug: string;
  display_name: string;
  bio: string | null;
  logo_url: string | null;
  city: string | null;
  is_verified: boolean;
  created_at: string;
}

export interface Product {
  id: string;
  slug: string;
  seller_id: string;
  title: string;
  description: string | null;
  category: string | null;
  price_cents: number;
  currency: string;
  image_url: string | null;
  stock_count: number;
  status: ProductStatus;
  created_at: string;
}

export interface NotificationRow {
  id: string;
  user_id: string;
  kind: NotificationKind;
  title: string;
  body: string | null;
  href: string | null;
  read_at: string | null;
  created_at: string;
}

export interface CommentRow {
  id: string;
  content_id: string;
  user_id: string;
  body: string;
  created_at: string;
  updated_at: string;
}

export interface LikeRow {
  id: string;
  user_id: string;
  target_type: 'content' | 'comment' | 'short';
  target_id: string;
  created_at: string;
}

export interface CreatorFollowRow {
  id: string;
  follower_id: string;
  creator_id: string;
  created_at: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  status: 'new' | 'reviewing' | 'resolved' | 'spam';
  created_at: string;
}

export interface ReportRow {
  id: string;
  reporter_id: string | null;
  target_type: 'content' | 'comment' | 'short' | 'profile' | 'product';
  target_id: string;
  reason: string;
  details: string | null;
  status: 'open' | 'reviewing' | 'resolved' | 'dismissed';
  created_at: string;
}

export interface WaitlistSignup {
  id: string;
  email: string;
  name: string | null;
  interest: string;
  created_at: string;
}

export type TableResult<T> = {
  data: T;
  unavailable: boolean;
  error: string | null;
};

/**
 * Supabase JS 2.95 checks table `Row` types against its `GenericTable`
 * interface. This type-preserving adapter supplies the implicit index signature
 * required by `extends Record<string, unknown>` without weakening any table's
 * published fields or loosening Insert/Update types.
 */
type SupabaseTable<T extends { Row: object; Insert: unknown; Update: unknown; Relationships: unknown[] }> =
  Omit<T, 'Row'> & { Row: T['Row'] & Record<string, unknown> };

export type SupabaseDatabase = Omit<Database, 'public'> & {
  public: Omit<Database['public'], 'Tables'> & {
    Tables: {
      [K in keyof Database['public']['Tables']]: SupabaseTable<Database['public']['Tables'][K]>;
    };
  };
};

/**
 * Minimal database typing surface used by the shared data-access layer. We keep
 * inserts/updates explicit for the tables written by the app.
 */
export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Partial<Profile> & Pick<Profile, 'id' | 'username'>;
        Update: Partial<Profile>;
        Relationships: [];
      };
      user_preferences: {
        Row: UserPreferencesRow;
        Insert: Partial<UserPreferencesRow> & Pick<UserPreferencesRow, 'user_id'>;
        Update: Partial<UserPreferencesRow>;
        Relationships: [];
      };
      content: {
        Row: Content;
        Insert: Partial<Content> & Pick<Content, 'title' | 'slug' | 'kind'>;
        Update: Partial<Content>;
        Relationships: [];
      };
      content_assets: {
        Row: ContentAsset;
        Insert: Partial<ContentAsset> & Pick<ContentAsset, 'content_id' | 'kind' | 'url'>;
        Update: Partial<ContentAsset>;
        Relationships: [];
      };
      content_episodes: {
        Row: ContentEpisode;
        Insert: Partial<ContentEpisode> &
          Pick<ContentEpisode, 'content_id' | 'season_number' | 'episode_number' | 'title'>;
        Update: Partial<ContentEpisode>;
        Relationships: [];
      };
      creator_profiles: {
        Row: CreatorProfile;
        Insert: Partial<CreatorProfile> & Pick<CreatorProfile, 'handle' | 'display_name'>;
        Update: Partial<CreatorProfile>;
        Relationships: [];
      };
      watchlists: {
        Row: WatchlistItem;
        Insert: Omit<WatchlistItem, 'id' | 'created_at'>;
        Update: Partial<WatchlistItem>;
        Relationships: [];
      };
      watch_history: {
        Row: WatchHistoryItem;
        Insert: Omit<WatchHistoryItem, 'id' | 'updated_at'> & { updated_at?: string };
        Update: Partial<WatchHistoryItem>;
        Relationships: [];
      };
      educational_lessons: {
        Row: EducationalLesson;
        Insert: Partial<EducationalLesson> &
          Pick<EducationalLesson, 'curriculum' | 'qualification' | 'subject' | 'title'>;
        Update: Partial<EducationalLesson>;
        Relationships: [];
      };
      artists: {
        Row: Artist;
        Insert: Partial<Artist> & Pick<Artist, 'name' | 'slug'>;
        Update: Partial<Artist>;
        Relationships: [];
      };
      tracks: {
        Row: Track;
        Insert: Partial<Track> & Pick<Track, 'artist_id' | 'title' | 'slug'>;
        Update: Partial<Track>;
        Relationships: [];
      };
      albums: {
        Row: Album;
        Insert: Partial<Album> & Pick<Album, 'artist_id' | 'title' | 'slug'>;
        Update: Partial<Album>;
        Relationships: [];
      };
      playlists: {
        Row: Playlist;
        Insert: Partial<Playlist> & Pick<Playlist, 'title' | 'slug'>;
        Update: Partial<Playlist>;
        Relationships: [];
      };
      podcasts: {
        Row: Podcast;
        Insert: Partial<Podcast> & Pick<Podcast, 'title' | 'slug' | 'host_name'>;
        Update: Partial<Podcast>;
        Relationships: [];
      };
      podcast_episodes: {
        Row: PodcastEpisode;
        Insert: Partial<PodcastEpisode> &
          Pick<PodcastEpisode, 'podcast_id' | 'title' | 'episode_number'>;
        Update: Partial<PodcastEpisode>;
        Relationships: [];
      };
      sports_events: {
        Row: SportsEvent;
        Insert: Partial<SportsEvent> & Pick<SportsEvent, 'title' | 'slug' | 'discipline'>;
        Update: Partial<SportsEvent>;
        Relationships: [];
      };
      marketplace_sellers: {
        Row: Seller;
        Insert: Partial<Seller> & Pick<Seller, 'display_name' | 'slug'>;
        Update: Partial<Seller>;
        Relationships: [];
      };
      marketplace_products: {
        Row: Product;
        Insert: Partial<Product> & Pick<Product, 'seller_id' | 'title' | 'slug' | 'price_cents'>;
        Update: Partial<Product>;
        Relationships: [];
      };
      notifications: {
        Row: NotificationRow;
        Insert: Partial<NotificationRow> & Pick<NotificationRow, 'user_id' | 'kind' | 'title'>;
        Update: Partial<NotificationRow>;
        Relationships: [];
      };
      comments: {
        Row: CommentRow;
        Insert: Partial<CommentRow> & Pick<CommentRow, 'content_id' | 'user_id' | 'body'>;
        Update: Partial<CommentRow>;
        Relationships: [];
      };
      likes: {
        Row: LikeRow;
        Insert: Omit<LikeRow, 'id' | 'created_at'>;
        Update: Partial<LikeRow>;
        Relationships: [];
      };
      creator_follows: {
        Row: CreatorFollowRow;
        Insert: Omit<CreatorFollowRow, 'id' | 'created_at'>;
        Update: Partial<CreatorFollowRow>;
        Relationships: [];
      };
      contact_messages: {
        Row: ContactMessage;
        Insert: Pick<ContactMessage, 'name' | 'email' | 'topic' | 'message'>;
        Update: Partial<ContactMessage>;
        Relationships: [];
      };
      reports: {
        Row: ReportRow;
        Insert: Partial<ReportRow> &
          Pick<ReportRow, 'target_type' | 'target_id' | 'reason'>;
        Update: Partial<ReportRow>;
        Relationships: [];
      };
      waitlist_signups: {
        Row: WaitlistSignup;
        Insert: Pick<WaitlistSignup, 'email'> &
          Partial<Pick<WaitlistSignup, 'name' | 'interest'>>;
        Update: Partial<WaitlistSignup>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
