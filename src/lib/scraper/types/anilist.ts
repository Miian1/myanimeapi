// Comprehensive AniList Types - Following Consumet Pattern

// Media Status Enum
export enum MediaStatus {
  ONGOING = 'Ongoing',
  COMPLETED = 'Completed',
  NOT_YET_AIRED = 'Not Yet Aired',
  CANCELLED = 'Cancelled',
  HIATUS = 'Hiatus',
  UNKNOWN = 'Unknown',
}

// Media Format Enum
export enum MediaFormat {
  TV = 'TV',
  TV_SHORT = 'TV Short',
  MOVIE = 'Movie',
  SPECIAL = 'Special',
  OVA = 'OVA',
  ONA = 'ONA',
  MUSIC = 'Music',
  MANGA = 'Manga',
  NOVEL = 'Novel',
  ONE_SHOT = 'One Shot',
}

// Genres Enum
export enum Genres {
  ACTION = 'Action',
  ADVENTURE = 'Adventure',
  CARS = 'Cars',
  COMEDY = 'Comedy',
  DRAMA = 'Drama',
  FANTASY = 'Fantasy',
  HORROR = 'Horror',
  MAHOU_SHOUJO = 'Mahou Shoujo',
  MECHA = 'Mecha',
  MUSIC = 'Music',
  MYSTERY = 'Mystery',
  PSYCHOLOGICAL = 'Psychological',
  ROMANCE = 'Romance',
  SCI_FI = 'Sci-Fi',
  SLICE_OF_LIFE = 'Slice of Life',
  SPORTS = 'Sports',
  SUPERNATURAL = 'Supernatural',
  THRILLER = 'Thriller',
}

// Title Interface
export interface ITitle {
  romaji?: string;
  english?: string;
  native?: string;
  userPreferred?: string;
}

// Date Interface
export interface IDate {
  year?: number;
  month?: number;
  day?: number;
}

// Trailer Interface
export interface ITrailer {
  id: string;
  site?: string;
  thumbnail?: string;
}

// Next Airing Episode
export interface INextAiringEpisode {
  airingTime: number;
  timeUntilAiring: number;
  episode: number;
}

// Voice Actor Interface
export interface IVoiceActor {
  id: number;
  language: string;
  name: ITitle;
  image?: string;
}

// Character Interface
export interface ICharacter {
  id: number;
  role: string;
  name: ITitle;
  image?: string;
  voiceActors?: IVoiceActor[];
}

// Recommendation Interface
export interface IRecommendation {
  id: number;
  malId?: number;
  title: ITitle;
  status: MediaStatus;
  episodes?: number;
  chapters?: number;
  image?: string;
  cover?: string;
  rating?: number;
  type?: MediaFormat;
}

// Relation Interface
export interface IRelation {
  id: number;
  malId?: number;
  relationType: string;
  title: ITitle;
  status: MediaStatus;
  episodes?: number;
  chapters?: number;
  image?: string;
  cover?: string;
  rating?: number;
  type?: MediaFormat;
  color?: string;
}

// Anime Result (Search)
export interface IAnimeResult {
  id: string;
  malId?: number;
  title: ITitle;
  status?: MediaStatus;
  image?: string;
  cover?: string;
  popularity?: number;
  description?: string;
  rating?: number;
  genres?: string[];
  color?: string;
  totalEpisodes?: number;
  currentEpisode?: number;
  type?: MediaFormat;
  releaseDate?: number;
  season?: string;
  duration?: number;
  countryOfOrigin?: string;
  trailer?: ITrailer;
}

// Anime Info (Detailed)
export interface IAnimeInfo extends IAnimeResult {
  synonyms?: string[];
  isLicensed?: boolean;
  isAdult?: boolean;
  startDate?: IDate;
  endDate?: IDate;
  nextAiringEpisode?: INextAiringEpisode;
  studios?: string[];
  subOrDub?: 'sub' | 'dub' | 'both';
  recommendations?: IRecommendation[];
  characters?: ICharacter[];
  relations?: IRelation[];
  episodes?: IAnimeEpisode[];
  totalChapters?: number;
  totalVolumes?: number;
}

// Episode Interface
export interface IAnimeEpisode {
  id: string;
  title?: string | null;
  description?: string | null;
  number: number;
  image?: string | null;
  airDate?: string | null;
  duration?: number | null;
  isFiller?: boolean;
  url?: string | null;
}

// Search Response
export interface ISearch<T> {
  currentPage?: number;
  hasNextPage?: boolean;
  totalPages?: number;
  totalResults?: number;
  results: T[];
}

// Sort Options
export type SortOption = 
  | 'POPULARITY_DESC' | 'POPULARITY'
  | 'TRENDING_DESC' | 'TRENDING'
  | 'UPDATED_AT_DESC' | 'UPDATED_AT'
  | 'START_DATE_DESC' | 'START_DATE'
  | 'END_DATE_DESC' | 'END_DATE'
  | 'FAVOURITES_DESC' | 'FAVOURITES'
  | 'SCORE_DESC' | 'SCORE'
  | 'TITLE_ROMAJI_DESC' | 'TITLE_ROMAJI'
  | 'TITLE_ENGLISH_DESC' | 'TITLE_ENGLISH'
  | 'TITLE_NATIVE_DESC' | 'TITLE_NATIVE'
  | 'EPISODES_DESC' | 'EPISODES'
  | 'ID' | 'ID_DESC';

// Season Enum
export type Season = 'WINTER' | 'SPRING' | 'SUMMER' | 'FALL';

// Airing Schedule Result
export interface IAiringScheduleResult {
  id: string;
  malId?: number;
  episode: number;
  airingAt: number;
  title: ITitle;
  country?: string;
  image?: string;
  description?: string;
  cover?: string;
  genres?: string[];
  color?: string;
  rating?: number;
  releaseDate?: number;
  type?: MediaFormat;
}

// Character Info (Detailed)
export interface ICharacterInfo {
  id: number;
  name: ITitle & {
    alternative?: string[];
    alternativeSpoiler?: string[];
  };
  image?: string;
  description?: string;
  gender?: string;
  dateOfBirth?: IDate;
  bloodType?: string;
  age?: string | string[];
  relations?: {
    id: number;
    malId?: number;
    role?: string;
    title: ITitle;
    status: MediaStatus;
    episodes?: number;
    image?: string;
    rating?: number;
    releaseDate?: number;
    type?: MediaFormat;
    color?: string;
  }[];
}

// Staff Interface
export interface IStaff {
  id: string;
  name: ITitle;
  image?: string;
  description?: string;
  siteUrl?: string;
  roles?: {
    id: number;
    title?: ITitle;
    type?: string;
    image?: string;
    color?: string;
  }[];
}
