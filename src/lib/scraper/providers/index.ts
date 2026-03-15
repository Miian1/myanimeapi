// Provider Index - Central hub for all providers
import gogoanime from './gogoanime';
import zoro from './zoro';
import animepahe from './animepahe';
import { SearchResponse, AnimeInfo, AnimeResult } from '../types';

// Provider type
interface Provider {
  name: string;
  baseUrl: string;
  search: (query: string, page?: number) => Promise<SearchResponse>;
  getInfo: (id: string, episodePage?: number) => Promise<AnimeInfo | null>;
  getEpisodeSources: (episodeId: string) => Promise<{ sources: { url: string; quality: string }[] } | null>;
  getRecentEpisodes?: (page?: number) => Promise<AnimeResult[] | { provider: string; currentPage: number; totalPages: number; results: AnimeResult[] }>;
  getPopular?: (page?: number) => Promise<AnimeResult[]>;
  getTopAiring?: (page?: number) => Promise<AnimeResult[]>;
}

// All available providers
const providers: Record<string, Provider> = {
  gogoanime,
  zoro,
  animepahe,
};

// Get a specific provider
export function getProvider(providerName: string): Provider | null {
  return providers[providerName.toLowerCase()] || null;
}

// Get all provider names
export function getProviderNames(): string[] {
  return Object.keys(providers);
}

// Get provider info
export function getProviderInfo(providerName: string): { name: string; baseUrl: string } | null {
  const provider = providers[providerName.toLowerCase()];
  if (!provider) return null;
  
  return {
    name: provider.name,
    baseUrl: provider.baseUrl,
  };
}

// Get all providers info
export function getAllProvidersInfo(): { name: string; baseUrl: string }[] {
  return Object.values(providers).map(p => ({
    name: p.name,
    baseUrl: p.baseUrl,
  }));
}

// Search across all providers
export async function searchAll(query: string, page: number = 1): Promise<SearchResponse[]> {
  const promises = Object.values(providers).map(provider =>
    provider.search(query, page).catch(error => {
      console.error(`Error searching ${provider.name}:`, error);
      return {
        provider: provider.name,
        results: [],
      };
    })
  );
  
  return Promise.all(promises);
}

// Search with fallback
export async function searchWithFallback(
  query: string,
  preferredProvider: string = 'gogoanime',
  page: number = 1
): Promise<SearchResponse> {
  const providerOrder = [preferredProvider, ...Object.keys(providers).filter(p => p !== preferredProvider)];
  
  for (const providerName of providerOrder) {
    const provider = providers[providerName];
    if (!provider) continue;
    
    try {
      const result = await provider.search(query, page);
      if (result.results.length > 0) {
        return result;
      }
    } catch (error) {
      console.error(`Error with ${providerName}:`, error);
      continue;
    }
  }
  
  return {
    provider: 'none',
    results: [],
  };
}

// Export individual providers
export { gogoanime, zoro, animepahe };

// Default export
export default providers;
