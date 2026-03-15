// AniList GraphQL API Integration for rich metadata
import { cachedRequest } from '../utils/request';

const ANILIST_GRAPHQL = 'https://graphql.anilist.co';

export interface AniListAnime {
  id: number;
  title: {
    romaji: string;
    english: string;
    native: string;
  };
  description: string;
  status: string;
  episodes: number | null;
  season: string;
  seasonYear: number;
  format: string;
  genres: string[];
  averageScore: number;
  popularity: number;
  coverImage: {
    large: string;
    medium: string;
    extraLarge: string;
  };
  bannerImage: string;
  trailer: {
    id: string;
    site: string;
  } | null;
  studios: {
    nodes: { name: string }[];
  };
  characters: {
    edges: {
      role: string;
      node: {
        name: { full: string };
        image: { medium: string };
      };
      voiceActors: {
        name: { full: string };
        languageV2: string;
      }[];
    }[];
  };
  relations: {
    edges: {
      relationType: string;
      node: {
        id: number;
        title: { romaji: string };
        coverImage: { medium: string };
      };
    }[];
  };
  recommendations: {
    nodes: {
      mediaRecommendation: {
        id: number;
        title: { romaji: string };
        coverImage: { medium: string };
      } | null;
    }[];
  };
  startDate: {
    year: number;
    month: number;
    day: number;
  };
  endDate: {
    year: number;
    month: number;
    day: number;
  };
}

// GraphQL query for anime search
const SEARCH_QUERY = `
  query ($search: String, $page: Int) {
    Page(page: $page, perPage: 25) {
      media(search: $search, type: ANIME, sort: SEARCH_MATCH) {
        id
        title { romaji english native }
        description
        status
        episodes
        season
        seasonYear
        format
        genres
        averageScore
        popularity
        coverImage { large medium extraLarge }
        bannerImage
        trailer { id site }
        studios { nodes { name } }
      }
    }
  }
`;

// GraphQL query for anime by ID
const INFO_QUERY = `
  query ($id: Int) {
    Media(id: $id, type: ANIME) {
      id
      title { romaji english native }
      description
      status
      episodes
      season
      seasonYear
      format
      genres
      averageScore
      popularity
      coverImage { large medium extraLarge }
      bannerImage
      trailer { id site }
      studios { nodes { name } }
      characters(sort: ROLE, page: 1, perPage: 8) {
        edges {
          role
          node { name { full } image { medium } }
          voiceActors(language: JAPANESE) {
            name { full }
            languageV2
          }
        }
      }
      relations {
        edges {
          relationType
          node { id title { romaji } coverImage { medium } }
        }
      }
      recommendations(sort: RATING_DESC, page: 1, perPage: 5) {
        nodes {
          mediaRecommendation {
            id
            title { romaji }
            coverImage { medium }
          }
        }
      }
      startDate { year month day }
      endDate { year month day }
    }
  }
`;

// GraphQL query for trending
const TRENDING_QUERY = `
  query ($page: Int) {
    Page(page: $page, perPage: 20) {
      media(type: ANIME, sort: TRENDING_DESC) {
        id
        title { romaji english native }
        description
        status
        episodes
        season
        seasonYear
        format
        genres
        averageScore
        popularity
        coverImage { large medium }
        bannerImage
      }
    }
  }
`;

// Execute GraphQL query
async function executeQuery<T>(query: string, variables: Record<string, unknown>): Promise<T> {
  const response = await cachedRequest<{ data: T }>(
    ANILIST_GRAPHQL,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      data: { query, variables },
    },
    600000 // 10 minutes cache for AniList
  );
  
  return response.data;
}

// Search anime on AniList
export async function searchAniList(search: string, page: number = 1): Promise<AniListAnime[]> {
  try {
    const result = await executeQuery<{ Page: { media: AniListAnime[] } }>(
      SEARCH_QUERY,
      { search, page }
    );
    return result.Page.media;
  } catch (error) {
    console.error('AniList search error:', error);
    return [];
  }
}

// Get anime info from AniList
export async function getAniListInfo(id: number): Promise<AniListAnime | null> {
  try {
    const result = await executeQuery<{ Media: AniListAnime }>(
      INFO_QUERY,
      { id }
    );
    return result.Media;
  } catch (error) {
    console.error('AniList info error:', error);
    return null;
  }
}

// Get trending anime
export async function getTrending(page: number = 1): Promise<AniListAnime[]> {
  try {
    const result = await executeQuery<{ Page: { media: AniListAnime[] } }>(
      TRENDING_QUERY,
      { page }
    );
    return result.Page.media;
  } catch (error) {
    console.error('AniList trending error:', error);
    return [];
  }
}

// Format AniList data for API response
export function formatAniListData(anime: AniListAnime) {
  return {
    anilistId: anime.id,
    title: {
      romaji: anime.title.romaji,
      english: anime.title.english,
      native: anime.title.native,
    },
    description: anime.description?.replace(/<[^>]*>/g, ''), // Remove HTML tags
    status: anime.status,
    episodes: anime.episodes,
    season: anime.season,
    year: anime.seasonYear,
    format: anime.format,
    genres: anime.genres,
    score: anime.averageScore,
    popularity: anime.popularity,
    images: {
      cover: anime.coverImage.large,
      banner: anime.bannerImage,
    },
    trailer: anime.trailer ? {
      id: anime.trailer.id,
      site: anime.trailer.site,
      url: anime.trailer.site === 'youtube' 
        ? `https://www.youtube.com/watch?v=${anime.trailer.id}` 
        : null,
    } : null,
    studios: anime.studios.nodes.map(s => s.name),
    characters: anime.characters?.edges?.slice(0, 6).map(edge => ({
      name: edge.node.name.full,
      image: edge.node.image.medium,
      role: edge.role,
      voiceActor: edge.voiceActors?.[0]?.name?.full,
    })) || [],
    relations: anime.relations?.edges?.map(edge => ({
      type: edge.relationType,
      id: edge.node.id,
      title: edge.node.title.romaji,
      image: edge.node.coverImage.medium,
    })) || [],
    recommendations: anime.recommendations?.nodes
      ?.filter(n => n.mediaRecommendation)
      .map(n => ({
        id: n.mediaRecommendation!.id,
        title: n.mediaRecommendation!.title.romaji,
        image: n.mediaRecommendation!.coverImage.medium,
      })) || [],
    startDate: anime.startDate,
    endDate: anime.endDate,
  };
}

const anilistService = {
  searchAniList,
  getAniListInfo,
  getTrending,
  formatAniListData,
};

export default anilistService;
