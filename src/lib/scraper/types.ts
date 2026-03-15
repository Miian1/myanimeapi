// Types for the anime scraper API

export interface AnimeResult {
  id: string;
  title: string;
  image: string;
  url?: string;
  subOrDub?: string;
  releaseDate?: string;
}

export interface AnimeInfo {
  id: string;
  title: string;
  image: string;
  description: string;
  status: string;
  releaseDate: string;
  genres: string[];
  subOrDub: string;
  type: string;
  episodes: Episode[];
  totalEpisodes: number;
  url?: string;
}

export interface Episode {
  id: string;
  number: number;
  url?: string;
  title?: string;
}

export interface StreamResult {
  sources: VideoSource[];
  subtitles?: Subtitle[];
  download?: string;
}

export interface VideoSource {
  url: string;
  quality: string;
  isM3U8: boolean;
}

export interface Subtitle {
  url: string;
  lang: string;
}

export interface SearchResponse {
  provider: string;
  results: AnimeResult[];
  hasNextPage?: boolean;
  currentPage?: number;
}

export interface ProviderInfo {
  name: string;
  baseUrl: string;
  supportedTypes: string[];
}

// Cache types
interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number;
}

export type CacheStore = Map<string, CacheEntry<unknown>>;
