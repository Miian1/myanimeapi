// HTTP Request utility with caching and rate limiting
import axios, { AxiosRequestConfig } from 'axios';

// Simple in-memory cache
const cache = new Map<string, { data: unknown; timestamp: number; ttl: number }>();

// Rate limiting queue
let lastRequestTime = 0;
const MIN_REQUEST_INTERVAL = 500; // 500ms between requests

// User agents rotation to avoid blocking
const USER_AGENTS = [
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:121.0) Gecko/20100101 Firefox/121.0',
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Safari/605.1.15',
];

function getRandomUserAgent(): string {
  return USER_AGENTS[Math.floor(Math.random() * USER_AGENTS.length)];
}

// Rate limiting delay
async function waitForRateLimit(): Promise<void> {
  const now = Date.now();
  const timeSinceLastRequest = now - lastRequestTime;
  
  if (timeSinceLastRequest < MIN_REQUEST_INTERVAL) {
    await new Promise(resolve => 
      setTimeout(resolve, MIN_REQUEST_INTERVAL - timeSinceLastRequest)
    );
  }
  
  lastRequestTime = Date.now();
}

// Cached request function with better error handling
export async function cachedRequest<T>(
  url: string, 
  options: AxiosRequestConfig = {},
  ttl: number = 300000 // 5 minutes default cache
): Promise<T> {
  const cacheKey = `${url}-${JSON.stringify(options)}`;
  
  // Check cache first
  const cached = cache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < cached.ttl) {
    return cached.data as T;
  }
  
  // Rate limiting
  await waitForRateLimit();
  
  try {
    // Make request
    const response = await axios({
      url,
      method: 'GET',
      headers: {
        'User-Agent': getRandomUserAgent(),
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5',
        'Accept-Encoding': 'gzip, deflate',
        'Connection': 'keep-alive',
        'Upgrade-Insecure-Requests': '1',
        ...options.headers,
      },
      timeout: 20000,
      validateStatus: (status) => status < 500, // Don't throw on 4xx errors
      ...options,
    });
    
    if (response.status >= 400) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    // Cache the result
    cache.set(cacheKey, {
      data: response.data,
      timestamp: Date.now(),
      ttl,
    });
    
    return response.data;
  } catch (error) {
    console.error(`Request failed for ${url}:`, error instanceof Error ? error.message : error);
    throw error;
  }
}

// Clear cache (useful for testing)
export function clearCache(): void {
  cache.clear();
}

// Get cache stats
export function getCacheStats(): { size: number; keys: string[] } {
  return {
    size: cache.size,
    keys: Array.from(cache.keys()),
  };
}

// Format episode ID
export function formatEpisodeId(episodeId: string): string {
  return episodeId.replace(/^\/|\/$/g, '');
}

// Extract episode number from ID
export function extractEpisodeNumber(id: string): number {
  const match = id.match(/episode-(\d+)/i);
  return match ? parseInt(match[1], 10) : 0;
}

// Clean title
export function cleanTitle(title: string): string {
  return title
    .replace(/\s*\((Dub|Sub)\)\s*/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
}

// Generate episode ID
export function generateEpisodeId(animeId: string, episode: number): string {
  return `${animeId}-episode-${episode}`;
}

// Proxy image URL through our API to avoid CORS
export function proxyImageUrl(originalUrl: string): string {
  if (!originalUrl) return '';
  if (originalUrl.startsWith('data:')) return originalUrl;
  
  // Return the original URL (in production, you might want to proxy this)
  return originalUrl;
}
