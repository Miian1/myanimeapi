// Comprehensive AniList Meta Provider - Following Consumet Pattern
import axios from 'axios';
import {
  MediaStatus,
  MediaFormat,
  ITitle,
  IAnimeResult,
  IAnimeInfo,
  IAnimeEpisode,
  ICharacter,
  IRelation,
  IRecommendation,
  ICharacterInfo,
  IStaff,
  ISearch,
  SortOption,
  Season,
  IAiringScheduleResult,
  Genres,
} from '../types/anilist';
import {
  SEARCH_QUERY,
  ADVANCED_SEARCH_QUERY,
  MEDIA_DETAIL_QUERY,
  TRENDING_QUERY,
  POPULAR_QUERY,
  AIRING_SCHEDULE_QUERY,
  GENRE_QUERY,
  CHARACTER_QUERY,
  STAFF_QUERY,
  SEASONAL_QUERY,
  RECENT_EPISODES_QUERY,
} from './queries';

const ANILIST_GRAPHQL = 'https://graphql.anilist.co';

// Axios instance
const client = axios.create({
  timeout: 20000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Utility function to parse status
function parseStatus(status: string): MediaStatus {
  switch (status) {
    case 'RELEASING':
      return MediaStatus.ONGOING;
    case 'FINISHED':
      return MediaStatus.COMPLETED;
    case 'NOT_YET_RELEASED':
      return MediaStatus.NOT_YET_AIRED;
    case 'CANCELLED':
      return MediaStatus.CANCELLED;
    case 'HIATUS':
      return MediaStatus.HIATUS;
    default:
      return MediaStatus.UNKNOWN;
  }
}

// Utility function to get image
function getImage(images: { extraLarge?: string; large?: string; medium?: string } | null): string | undefined {
  return images?.extraLarge || images?.large || images?.medium;
}

// Execute GraphQL Query
async function executeQuery<T>(query: string, variables: Record<string, unknown> = {}): Promise<T> {
  const { data } = await client.post(ANILIST_GRAPHQL, { query, variables });
  return data.data;
}

// Parse anime result from AniList response
function parseAnimeResult(item: Record<string, unknown>): IAnimeResult {
  const coverImage = item.coverImage as { extraLarge?: string; large?: string; medium?: string; color?: string } | null;
  const title = item.title as ITitle | null;
  const trailer = item.trailer as { id: string; site?: string; thumbnail?: string } | null;
  const nextAiring = item.nextAiringEpisode as { episode: number; airingAt: number; timeUntilAiring: number } | null;

  return {
    id: String(item.id),
    malId: item.idMal as number | undefined,
    title: {
      romaji: title?.romaji || undefined,
      english: title?.english || undefined,
      native: title?.native || undefined,
      userPreferred: title?.userPreferred || undefined,
    },
    status: parseStatus(item.status as string),
    image: getImage(coverImage),
    cover: item.bannerImage as string | undefined,
    popularity: item.popularity as number | undefined,
    description: (item.description as string)?.replace(/<[^>]*>/g, ''),
    rating: item.averageScore as number | undefined,
    genres: item.genres as string[] | undefined,
    color: coverImage?.color,
    totalEpisodes: item.episodes as number | undefined,
    currentEpisode: nextAiring ? nextAiring.episode - 1 : (item.episodes as number | undefined),
    type: item.format as MediaFormat | undefined,
    releaseDate: item.seasonYear as number | undefined,
    season: item.season as string | undefined,
    duration: item.duration as number | undefined,
    countryOfOrigin: item.countryOfOrigin as string | undefined,
    trailer: trailer ? {
      id: trailer.id,
      site: trailer.site,
      thumbnail: trailer.thumbnail,
    } : undefined,
  };
}

/**
 * Search for anime
 */
export async function search(
  query: string,
  page: number = 1,
  perPage: number = 20,
  type: 'ANIME' | 'MANGA' = 'ANIME'
): Promise<ISearch<IAnimeResult>> {
  const data = await executeQuery<{
    Page: {
      pageInfo: { currentPage: number; hasNextPage: boolean; lastPage: number; total: number };
      media: Record<string, unknown>[];
    };
  }>(SEARCH_QUERY, { search: query, page, perPage, type });

  return {
    currentPage: data.Page.pageInfo.currentPage,
    hasNextPage: data.Page.pageInfo.hasNextPage,
    totalPages: data.Page.pageInfo.lastPage,
    totalResults: data.Page.pageInfo.total,
    results: data.Page.media.map(parseAnimeResult),
  };
}

/**
 * Advanced search with filters
 */
export async function advancedSearch(options: {
  search?: string;
  page?: number;
  perPage?: number;
  type?: 'ANIME' | 'MANGA';
  format?: string;
  sort?: SortOption[];
  genres?: string[];
  id?: number;
  year?: number;
  status?: string;
  season?: Season;
  countryOfOrigin?: string;
}): Promise<ISearch<IAnimeResult>> {
  const { data } = await executeQuery<{
    Page: {
      pageInfo: { currentPage: number; hasNextPage: boolean; lastPage: number; total: number };
      media: Record<string, unknown>[];
    };
  }>(ADVANCED_SEARCH_QUERY, {
    search: options.search,
    page: options.page || 1,
    perPage: options.perPage || 20,
    type: options.type || 'ANIME',
    format: options.format,
    sort: options.sort || ['POPULARITY_DESC', 'SCORE_DESC'],
    genres: options.genres,
    id: options.id,
    year: options.year ? `${options.year}%` : undefined,
    status: options.status,
    season: options.season,
    countryOfOrigin: options.countryOfOrigin,
  });

  return {
    currentPage: data.Page.pageInfo.currentPage,
    hasNextPage: data.Page.pageInfo.hasNextPage,
    totalPages: data.Page.pageInfo.lastPage,
    totalResults: data.Page.pageInfo.total,
    results: data.Page.media.map(parseAnimeResult),
  };
}

/**
 * Get detailed anime info
 */
export async function getAnimeInfo(id: number): Promise<IAnimeInfo | null> {
  try {
    const data = await executeQuery<{ Media: Record<string, unknown> }>(MEDIA_DETAIL_QUERY, { id });
    const media = data.Media;

    const coverImage = media.coverImage as { extraLarge?: string; large?: string; medium?: string; color?: string } | null;
    const title = media.title as ITitle | null;
    const trailer = media.trailer as { id: string; site?: string; thumbnail?: string } | null;
    const startDate = media.startDate as { year?: number; month?: number; day?: number } | null;
    const endDate = media.endDate as { year?: number; month?: number; day?: number } | null;
    const nextAiring = media.nextAiringEpisode as { episode: number; airingAt: number; timeUntilAiring: number } | null;
    const studios = media.studios as { edges: { node: { name: string; isAnimationStudio: boolean } }[] } | null;
    const recommendations = media.recommendations as { edges: { node: { mediaRecommendation: Record<string, unknown> | null } }[] } | null;
    const characters = media.characters as { edges: { role: string; node: Record<string, unknown>; voiceActors: Record<string, unknown>[] }[] } | null;
    const relations = media.relations as { edges: { relationType: string; node: Record<string, unknown> }[] } | null;
    const staff = media.staff as { edges: { role: string; node: Record<string, unknown> }[] } | null;

    // Parse recommendations
    const parsedRecommendations: IRecommendation[] = recommendations?.edges
      ?.map((edge) => edge.node?.mediaRecommendation)
      .filter(Boolean)
      .map((rec: Record<string, unknown>) => {
        const recCover = rec.coverImage as { extraLarge?: string; large?: string; medium?: string; color?: string } | null;
        const recTitle = rec.title as ITitle | null;
        return {
          id: rec.id as number,
          malId: rec.idMal as number | undefined,
          title: {
            romaji: recTitle?.romaji || undefined,
            english: recTitle?.english || undefined,
            native: recTitle?.native || undefined,
            userPreferred: recTitle?.userPreferred || undefined,
          },
          status: parseStatus(rec.status as string),
          episodes: rec.episodes as number | undefined,
          chapters: rec.chapters as number | undefined,
          image: getImage(recCover),
          cover: rec.bannerImage as string | undefined || getImage(recCover),
          rating: rec.meanScore as number | undefined,
          type: rec.format as MediaFormat | undefined,
        };
      }) || [];

    // Parse characters
    const parsedCharacters: ICharacter[] = characters?.edges?.map((edge) => {
      const char = edge.node;
      const charImage = char.image as { large?: string; medium?: string } | null;
      const charName = char.name as { first?: string; last?: string; full?: string; native?: string; userPreferred?: string };
      const vas = edge.voiceActors?.map((va) => {
        const vaName = va.name as { first?: string; last?: string; full?: string; native?: string; userPreferred?: string };
        const vaImage = va.image as { large?: string; medium?: string } | null;
        return {
          id: va.id as number,
          language: va.languageV2 as string,
          name: {
            first: vaName?.first,
            last: vaName?.last,
            full: vaName?.full,
            native: vaName?.native,
            userPreferred: vaName?.userPreferred,
          },
          image: vaImage?.large || vaImage?.medium,
        };
      }) || [];

      return {
        id: char.id as number,
        role: edge.role as string,
        name: {
          first: charName?.first,
          last: charName?.last,
          full: charName?.full,
          native: charName?.native,
          userPreferred: charName?.userPreferred,
        },
        image: charImage?.large || charImage?.medium,
        voiceActors: vas,
      };
    }) || [];

    // Parse relations
    const parsedRelations: IRelation[] = relations?.edges?.map((edge) => {
      const node = edge.node;
      const relCover = node.coverImage as { extraLarge?: string; large?: string; medium?: string; color?: string } | null;
      const relTitle = node.title as ITitle | null;
      return {
        id: node.id as number,
        malId: node.idMal as number | undefined,
        relationType: edge.relationType as string,
        title: {
          romaji: relTitle?.romaji || undefined,
          english: relTitle?.english || undefined,
          native: relTitle?.native || undefined,
          userPreferred: relTitle?.userPreferred || undefined,
        },
        status: parseStatus(node.status as string),
        episodes: node.episodes as number | undefined,
        chapters: node.chapters as number | undefined,
        image: getImage(relCover),
        cover: node.bannerImage as string | undefined || getImage(relCover),
        rating: node.meanScore as number | undefined,
        type: node.format as MediaFormat | undefined,
        color: relCover?.color,
      };
    }) || [];

    // Parse studios
    const parsedStudios = studios?.edges
      ?.filter((edge) => edge.node.isAnimationStudio)
      .map((edge) => edge.node.name) || [];

    return {
      id: String(media.id),
      malId: media.idMal as number | undefined,
      title: {
        romaji: title?.romaji || undefined,
        english: title?.english || undefined,
        native: title?.native || undefined,
        userPreferred: title?.userPreferred || undefined,
      },
      synonyms: media.synonyms as string[] | undefined,
      isLicensed: media.isLicensed as boolean | undefined,
      isAdult: media.isAdult as boolean | undefined,
      countryOfOrigin: media.countryOfOrigin as string | undefined,
      status: parseStatus(media.status as string),
      image: getImage(coverImage),
      cover: media.bannerImage as string | undefined,
      popularity: media.popularity as number | undefined,
      description: (media.description as string)?.replace(/<[^>]*>/g, ''),
      rating: media.averageScore as number | undefined,
      genres: media.genres as string[] | undefined,
      color: coverImage?.color,
      totalEpisodes: media.episodes as number | undefined,
      totalChapters: media.chapters as number | undefined,
      totalVolumes: media.volumes as number | undefined,
      currentEpisode: nextAiring ? nextAiring.episode - 1 : (media.episodes as number | undefined),
      type: media.format as MediaFormat | undefined,
      releaseDate: media.seasonYear as number | undefined,
      season: media.season as string | undefined,
      duration: media.duration as number | undefined,
      startDate: startDate ? { year: startDate.year, month: startDate.month, day: startDate.day } : undefined,
      endDate: endDate ? { year: endDate.year, month: endDate.month, day: endDate.day } : undefined,
      nextAiringEpisode: nextAiring ? {
        airingTime: nextAiring.airingAt,
        timeUntilAiring: nextAiring.timeUntilAiring,
        episode: nextAiring.episode,
      } : undefined,
      trailer: trailer ? {
        id: trailer.id,
        site: trailer.site,
        thumbnail: trailer.thumbnail,
      } : undefined,
      studios: parsedStudios,
      recommendations: parsedRecommendations,
      characters: parsedCharacters,
      relations: parsedRelations,
    };
  } catch (error) {
    console.error('AniList getAnimeInfo error:', error);
    return null;
  }
}

/**
 * Get trending anime
 */
export async function getTrending(page: number = 1, perPage: number = 20): Promise<ISearch<IAnimeResult>> {
  const data = await executeQuery<{
    Page: {
      pageInfo: { currentPage: number; hasNextPage: boolean; lastPage: number; total: number };
      media: Record<string, unknown>[];
    };
  }>(TRENDING_QUERY, { page, perPage });

  return {
    currentPage: data.Page.pageInfo.currentPage,
    hasNextPage: data.Page.pageInfo.hasNextPage,
    totalPages: data.Page.pageInfo.lastPage,
    totalResults: data.Page.pageInfo.total,
    results: data.Page.media.map(parseAnimeResult),
  };
}

/**
 * Get popular anime
 */
export async function getPopular(page: number = 1, perPage: number = 20): Promise<ISearch<IAnimeResult>> {
  const data = await executeQuery<{
    Page: {
      pageInfo: { currentPage: number; hasNextPage: boolean; lastPage: number; total: number };
      media: Record<string, unknown>[];
    };
  }>(POPULAR_QUERY, { page, perPage });

  return {
    currentPage: data.Page.pageInfo.currentPage,
    hasNextPage: data.Page.pageInfo.hasNextPage,
    totalPages: data.Page.pageInfo.lastPage,
    totalResults: data.Page.pageInfo.total,
    results: data.Page.media.map(parseAnimeResult),
  };
}

/**
 * Get airing schedule
 */
export async function getAiringSchedule(
  page: number = 1,
  perPage: number = 20,
  notYetAired: boolean = true
): Promise<ISearch<IAiringScheduleResult>> {
  const now = Math.floor(Date.now() / 1000);
  const weekLater = now + 7 * 24 * 60 * 60;

  const data = await executeQuery<{
    Page: {
      pageInfo: { currentPage: number; hasNextPage: boolean; lastPage: number; total: number };
      airingSchedules: {
        id: number;
        airingAt: number;
        timeUntilAiring: number;
        episode: number;
        media: Record<string, unknown>;
      }[];
    };
  }>(AIRING_SCHEDULE_QUERY, {
    page,
    perPage,
    airingAt_greater: now,
    airingAt_lesser: weekLater,
    notYetAired,
  });

  return {
    currentPage: data.Page.pageInfo.currentPage,
    hasNextPage: data.Page.pageInfo.hasNextPage,
    totalPages: data.Page.pageInfo.lastPage,
    totalResults: data.Page.pageInfo.total,
    results: data.Page.airingSchedules.map((schedule) => {
      const media = schedule.media;
      const coverImage = media.coverImage as { extraLarge?: string; large?: string; medium?: string; color?: string } | null;
      const title = media.title as ITitle | null;

      return {
        id: String(media.id),
        malId: media.idMal as number | undefined,
        episode: schedule.episode,
        airingAt: schedule.airingAt,
        title: {
          romaji: title?.romaji || undefined,
          english: title?.english || undefined,
          native: title?.native || undefined,
          userPreferred: title?.userPreferred || undefined,
        },
        country: media.countryOfOrigin as string | undefined,
        image: getImage(coverImage),
        description: (media.description as string)?.replace(/<[^>]*>/g, ''),
        cover: media.bannerImage as string | undefined,
        genres: media.genres as string[] | undefined,
        color: coverImage?.color,
        rating: media.averageScore as number | undefined,
        releaseDate: media.seasonYear as number | undefined,
        type: media.format as MediaFormat | undefined,
      };
    }),
  };
}

/**
 * Get anime by genres
 */
export async function getAnimeGenres(
  genres: string[],
  page: number = 1,
  perPage: number = 20
): Promise<ISearch<IAnimeResult>> {
  const data = await executeQuery<{
    Page: {
      pageInfo: { currentPage: number; hasNextPage: boolean; lastPage: number; total: number };
      media: Record<string, unknown>[];
    };
  }>(GENRE_QUERY, { genres, page, perPage });

  return {
    currentPage: data.Page.pageInfo.currentPage,
    hasNextPage: data.Page.pageInfo.hasNextPage,
    totalPages: data.Page.pageInfo.lastPage,
    totalResults: data.Page.pageInfo.total,
    results: data.Page.media.map(parseAnimeResult),
  };
}

/**
 * Get seasonal anime
 */
export async function getSeasonal(
  season: Season,
  year: number,
  page: number = 1,
  perPage: number = 20,
  sort: SortOption[] = ['POPULARITY_DESC']
): Promise<ISearch<IAnimeResult>> {
  const data = await executeQuery<{
    Page: {
      pageInfo: { currentPage: number; hasNextPage: boolean; lastPage: number; total: number };
      media: Record<string, unknown>[];
    };
  }>(SEASONAL_QUERY, { season, seasonYear: year, page, perPage, sort });

  return {
    currentPage: data.Page.pageInfo.currentPage,
    hasNextPage: data.Page.pageInfo.hasNextPage,
    totalPages: data.Page.pageInfo.lastPage,
    totalResults: data.Page.pageInfo.total,
    results: data.Page.media.map(parseAnimeResult),
  };
}

/**
 * Get character info
 */
export async function getCharacterInfo(id: number): Promise<ICharacterInfo | null> {
  try {
    const data = await executeQuery<{
      Character: {
        id: number;
        name: {
          first?: string;
          last?: string;
          full?: string;
          native?: string;
          userPreferred?: string;
          alternative?: string[];
          alternativeSpoiler?: string[];
        };
        image?: { large?: string; medium?: string };
        description?: string;
        gender?: string;
        dateOfBirth?: { year?: number; month?: number; day?: number };
        bloodType?: string;
        age?: string | string[];
        media?: {
          edges: {
            characterRole?: string;
            node: {
              id: number;
              idMal?: number;
              title: ITitle;
              status?: string;
              episodes?: number;
              coverImage?: { extraLarge?: string; large?: string; medium?: string; color?: string };
              averageScore?: number;
              startDate?: { year?: number };
              format?: string;
            };
          }[];
        };
      };
    }>(CHARACTER_QUERY, { id });

    const char = data.Character;
    const charImage = char.image;

    return {
      id: char.id,
      name: {
        first: char.name?.first,
        last: char.name?.last,
        full: char.name?.full,
        native: char.name?.native,
        userPreferred: char.name?.userPreferred,
        alternative: char.name?.alternative,
        alternativeSpoiler: char.name?.alternativeSpoiler,
      },
      image: charImage?.large || charImage?.medium,
      description: char.description?.replace(/<[^>]*>/g, ''),
      gender: char.gender,
      dateOfBirth: char.dateOfBirth,
      bloodType: char.bloodType,
      age: char.age,
      relations: char.media?.edges?.map((edge) => {
        const node = edge.node;
        const cover = node.coverImage;
        const title = node.title;
        return {
          id: node.id,
          malId: node.idMal,
          role: edge.characterRole,
          title: {
            romaji: title?.romaji,
            english: title?.english,
            native: title?.native,
            userPreferred: title?.userPreferred,
          },
          status: parseStatus(node.status || ''),
          episodes: node.episodes,
          image: getImage(cover || null),
          rating: node.averageScore,
          releaseDate: node.startDate?.year,
          type: node.format as MediaFormat,
          color: cover?.color,
        };
      }) || [],
    };
  } catch (error) {
    console.error('AniList getCharacterInfo error:', error);
    return null;
  }
}

/**
 * Get staff info
 */
export async function getStaffInfo(id: number): Promise<IStaff | null> {
  try {
    const data = await executeQuery<{
      Staff: {
        id: number;
        name: {
          first?: string;
          last?: string;
          full?: string;
          native?: string;
          userPreferred?: string;
        };
        image?: { large?: string; medium?: string };
        description?: string;
        siteUrl?: string;
        staffMedia?: {
          edges: {
            staffRole?: string;
            node: {
              id: number;
              title?: ITitle;
              type?: string;
              coverImage?: { extraLarge?: string; large?: string; medium?: string; color?: string };
            };
          }[];
        };
      };
    }>(STAFF_QUERY, { id });

    const staff = data.Staff;
    const staffImage = staff.image;

    return {
      id: String(staff.id),
      name: {
        first: staff.name?.first,
        last: staff.name?.last,
        full: staff.name?.full,
        native: staff.name?.native,
        userPreferred: staff.name?.userPreferred,
      },
      image: staffImage?.large || staffImage?.medium,
      description: staff.description?.replace(/<[^>]*>/g, ''),
      siteUrl: staff.siteUrl,
      roles: staff.staffMedia?.edges?.map((edge) => {
        const node = edge.node;
        const cover = node.coverImage;
        return {
          id: node.id,
          title: node.title,
          type: node.type,
          image: getImage(cover || null),
          color: cover?.color,
        };
      }) || [],
    };
  } catch (error) {
    console.error('AniList getStaffInfo error:', error);
    return null;
  }
}

/**
 * Get recent episodes (currently airing anime)
 */
export async function getRecentEpisodes(page: number = 1, perPage: number = 25): Promise<ISearch<IAnimeResult>> {
  const data = await executeQuery<{
    Page: {
      pageInfo: { currentPage: number; hasNextPage: boolean; lastPage: number; total: number };
      media: Record<string, unknown>[];
    };
  }>(RECENT_EPISODES_QUERY, { page, perPage });

  return {
    currentPage: data.Page.pageInfo.currentPage,
    hasNextPage: data.Page.pageInfo.hasNextPage,
    totalPages: data.Page.pageInfo.lastPage,
    totalResults: data.Page.pageInfo.total,
    results: data.Page.media.map(parseAnimeResult),
  };
}

// Export all functions
const anilistService = {
  search,
  advancedSearch,
  getAnimeInfo,
  getTrending,
  getPopular,
  getAiringSchedule,
  getAnimeGenres,
  getSeasonal,
  getCharacterInfo,
  getStaffInfo,
  getRecentEpisodes,
};

export default anilistService;
