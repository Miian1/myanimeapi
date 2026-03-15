'use client';

import { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Search, 
  Play, 
  Info, 
  Server, 
  TrendingUp, 
  BookOpen, 
  ExternalLink,
  ChevronRight,
  Code,
  Copy,
  Check
} from 'lucide-react';

interface SearchResult {
  id: string;
  title: string;
  image: string;
  releaseDate?: string;
  subOrDub?: string;
}

interface SearchResponse {
  provider: string;
  results: SearchResult[];
}

interface AnimeInfo {
  id: string;
  title: string;
  image: string;
  description?: string;
  status?: string;
  releaseDate?: string;
  genres?: string[];
  subOrDub?: string;
  type?: string;
  episodes?: { id: string; number: number }[];
  totalEpisodes?: number;
  provider?: string;
}

interface AniListAnime {
  id: string;
  malId?: number;
  title: { romaji?: string; english?: string; native?: string; userPreferred?: string };
  description?: string;
  image?: string;
  cover?: string;
  genres?: string[];
  rating?: number;
  status?: string;
  totalEpisodes?: number;
  type?: string;
  season?: string;
  releaseDate?: number;
  duration?: number;
  format?: string;
}

export default function Home() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProvider, setSelectedProvider] = useState('gogoanime');
  const [searchResults, setSearchResults] = useState<SearchResponse | null>(null);
  const [animeInfo, setAnimeInfo] = useState<AnimeInfo | null>(null);
  const [trending, setTrending] = useState<AniListAnime[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('search');
  const [copiedEndpoint, setCopiedEndpoint] = useState<string | null>(null);

  // Search anime
  const handleSearch = useCallback(async () => {
    if (!searchQuery.trim()) return;
    
    setLoading(true);
    try {
      const response = await fetch(
        `/api/anime/search?q=${encodeURIComponent(searchQuery)}&provider=${selectedProvider}`
      );
      const data = await response.json();
      setSearchResults(data);
      setAnimeInfo(null);
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, selectedProvider]);

  // Get anime info
  const handleGetInfo = useCallback(async (id: string, provider: string) => {
    setLoading(true);
    try {
      const response = await fetch(
        `/api/anime/info?id=${encodeURIComponent(id)}&provider=${provider}`
      );
      const data = await response.json();
      setAnimeInfo(data);
    } catch (error) {
      console.error('Info error:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Get trending
  const handleGetTrending = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/anime/trending');
      const data = await response.json();
      setTrending(data.results || []);
    } catch (error) {
      console.error('Trending error:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Copy endpoint to clipboard
  const copyToClipboard = useCallback((text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedEndpoint(text);
    setTimeout(() => setCopiedEndpoint(null), 2000);
  }, []);

  // API Endpoints list
  const apiEndpoints = [
    { method: 'GET', endpoint: '/api/anime/search?q=naruto&provider=gogoanime', description: 'Search anime' },
    { method: 'GET', endpoint: '/api/anime/info?id=naruto&provider=gogoanime', description: 'Get anime info' },
    { method: 'GET', endpoint: '/api/anime/episodes?id=naruto-episode-1', description: 'Get episode sources' },
    { method: 'GET', endpoint: '/api/anime/providers', description: 'List all providers' },
    { method: 'GET', endpoint: '/api/anime/recent?provider=animepahe', description: 'Recent episodes' },
    { method: 'GET', endpoint: '/api/anime/popular?provider=gogoanime', description: 'Popular anime' },
    { method: 'GET', endpoint: '/api/anime/trending', description: 'Trending (AniList)' },
    { method: 'GET', endpoint: '/api/anime/metadata?search=naruto', description: 'AniList metadata' },
    { method: 'GET', endpoint: '/api/anime/advanced-search?q=naruto&year=2024', description: 'Advanced search' },
    { method: 'GET', endpoint: '/api/anime/seasonal?season=SPRING&year=2024', description: 'Seasonal anime' },
    { method: 'GET', endpoint: '/api/anime/airing-schedule', description: 'Airing schedule' },
    { method: 'GET', endpoint: '/api/anime/genres?genres=Action,Adventure', description: 'Anime by genres' },
    { method: 'GET', endpoint: '/api/anime/character?id=1', description: 'Character info' },
    { method: 'GET', endpoint: '/api/anime/staff?id=1', description: 'Staff info' },
    { method: 'GET', endpoint: '/api/anime/info?id=anime-session&episodePage=-1&provider=animepahe', description: 'AnimePahe with episodes' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <header className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Anime Scraper API
          </h1>
          <p className="text-purple-200 text-lg max-w-2xl mx-auto">
            A Consumet-style multi-provider anime scraper with AniList metadata integration.
            Fetch anime data from multiple sources through one unified API.
          </p>
          <div className="flex justify-center gap-2 mt-4 flex-wrap">
            <Badge variant="secondary" className="text-sm">GogoAnime</Badge>
            <Badge variant="secondary" className="text-sm">Zoro</Badge>
            <Badge variant="secondary" className="text-sm">AnimePahe</Badge>
            <Badge variant="secondary" className="text-sm">AniList</Badge>
          </div>
        </header>

        {/* Main Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full max-w-lg mx-auto grid-cols-4 mb-8">
            <TabsTrigger value="search">Search</TabsTrigger>
            <TabsTrigger value="trending">Trending</TabsTrigger>
            <TabsTrigger value="endpoints">API</TabsTrigger>
            <TabsTrigger value="docs">Docs</TabsTrigger>
          </TabsList>

          {/* Search Tab */}
          <TabsContent value="search" className="space-y-6">
            {/* Search Bar */}
            <Card className="bg-slate-800/50 border-purple-500/20">
              <CardContent className="pt-6">
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="flex-1">
                    <Input
                      placeholder="Search anime (e.g., naruto, one piece, demon slayer)"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                      className="bg-slate-700 border-purple-500/30 text-white placeholder:text-slate-400"
                    />
                  </div>
                  <div className="flex gap-2">
                    <select
                      value={selectedProvider}
                      onChange={(e) => setSelectedProvider(e.target.value)}
                      className="px-4 py-2 rounded-md bg-slate-700 border border-purple-500/30 text-white"
                    >
                      <option value="gogoanime">GogoAnime</option>
                      <option value="zoro">Zoro</option>
                      <option value="animepahe">AnimePahe</option>
                    </select>
                    <Button 
                      onClick={handleSearch}
                      disabled={loading}
                      className="bg-purple-600 hover:bg-purple-700"
                    >
                      <Search className="mr-2 h-4 w-4" />
                      Search
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Results Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Search Results */}
              <div className="lg:col-span-2">
                {loading ? (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[...Array(8)].map((_, i) => (
                      <Card key={i} className="bg-slate-800/50 border-purple-500/20">
                        <Skeleton className="h-48 w-full" />
                        <CardContent className="p-3">
                          <Skeleton className="h-4 w-full mb-2" />
                          <Skeleton className="h-3 w-1/2" />
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : searchResults?.results.length ? (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {searchResults.results.map((anime, i) => (
                      <Card
                        key={anime.id || i}
                        className="bg-slate-800/50 border-purple-500/20 hover:border-purple-500 cursor-pointer transition-all hover:scale-105"
                        onClick={() => handleGetInfo(anime.id, searchResults.provider)}
                      >
                        <div className="relative">
                          <img
                            src={anime.image || '/placeholder.png'}
                            alt={anime.title}
                            className="w-full h-48 object-cover rounded-t-lg"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = 'https://via.placeholder.com/300x400?text=No+Image';
                            }}
                          />
                          {anime.subOrDub && (
                            <Badge className="absolute top-2 right-2 bg-purple-600">
                              {anime.subOrDub.toUpperCase()}
                            </Badge>
                          )}
                        </div>
                        <CardContent className="p-3">
                          <h3 className="text-white font-medium text-sm line-clamp-2">
                            {anime.title}
                          </h3>
                          {anime.releaseDate && (
                            <p className="text-slate-400 text-xs mt-1">{anime.releaseDate}</p>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <Card className="bg-slate-800/50 border-purple-500/20 h-64 flex items-center justify-center">
                    <div className="text-center text-slate-400">
                      <Search className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>Search for anime to see results</p>
                    </div>
                  </Card>
                )}
              </div>

              {/* Anime Info Panel */}
              <div>
                {animeInfo ? (
                  <Card className="bg-slate-800/50 border-purple-500/20 sticky top-4">
                    <img
                      src={animeInfo.image}
                      alt={animeInfo.title}
                      className="w-full h-64 object-cover rounded-t-lg"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://via.placeholder.com/300x400?text=No+Image';
                      }}
                    />
                    <CardHeader>
                      <CardTitle className="text-white">{animeInfo.title}</CardTitle>
                      <CardDescription className="text-slate-400">
                        {animeInfo.type} • {animeInfo.status}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <p className="text-slate-300 text-sm line-clamp-4">
                        {animeInfo.description}
                      </p>
                      {(animeInfo.genres?.length ?? 0) > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {animeInfo.genres?.map((genre) => (
                            <Badge key={genre} variant="outline" className="text-xs">
                              {genre}
                            </Badge>
                          ))}
                        </div>
                      )}
                      <div>
                        <h4 className="text-white font-medium mb-2 flex items-center gap-2">
                          <Play className="h-4 w-4" />
                          Episodes ({animeInfo.totalEpisodes})
                        </h4>
                        <ScrollArea className="h-40">
                          <div className="grid grid-cols-5 gap-1">
                            {(animeInfo.episodes || []).slice(0, 50).map((ep) => (
                              <Button
                                key={ep.id}
                                size="sm"
                                variant="outline"
                                className="h-8 w-8 p-0 text-xs border-purple-500/30 hover:bg-purple-600"
                              >
                                {ep.number}
                              </Button>
                            ))}
                          </div>
                        </ScrollArea>
                      </div>
                    </CardContent>
                  </Card>
                ) : (
                  <Card className="bg-slate-800/50 border-purple-500/20 h-64 flex items-center justify-center sticky top-4">
                    <div className="text-center text-slate-400">
                      <Info className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>Select an anime to see details</p>
                    </div>
                  </Card>
                )}
              </div>
            </div>
          </TabsContent>

          {/* Trending Tab */}
          <TabsContent value="trending" className="space-y-6">
            <Button onClick={handleGetTrending} disabled={loading} className="bg-purple-600 hover:bg-purple-700">
              <TrendingUp className="mr-2 h-4 w-4" />
              Load Trending
            </Button>
            
            {loading ? (
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {[...Array(10)].map((_, i) => (
                  <Card key={i} className="bg-slate-800/50 border-purple-500/20">
                    <Skeleton className="h-64 w-full" />
                  </Card>
                ))}
              </div>
            ) : trending.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {trending.map((anime) => (
                  <Card key={anime.id} className="bg-slate-800/50 border-purple-500/20 hover:border-purple-500 transition-all">
                    <img
                      src={anime.image || anime.cover || ''}
                      alt={anime.title?.romaji || anime.title?.english || 'Anime'}
                      className="w-full h-64 object-cover rounded-t-lg"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://via.placeholder.com/300x400?text=No+Image';
                      }}
                    />
                    <CardContent className="p-3">
                      <h3 className="text-white font-medium text-sm line-clamp-2">
                        {anime.title?.english || anime.title?.romaji || 'Unknown Title'}
                      </h3>
                      <div className="flex items-center justify-between mt-2">
                        <Badge variant="outline" className="text-xs">
                          {anime.rating ? `${anime.rating}%` : 'N/A'}
                        </Badge>
                        <span className="text-slate-400 text-xs">{anime.type || anime.format || 'TV'}</span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="bg-slate-800/50 border-purple-500/20 h-64 flex items-center justify-center">
                <div className="text-center text-slate-400">
                  <TrendingUp className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Click &quot;Load Trending&quot; to see trending anime</p>
                </div>
              </Card>
            )}
          </TabsContent>

          {/* API Endpoints Tab */}
          <TabsContent value="endpoints" className="space-y-6">
            <Card className="bg-slate-800/50 border-purple-500/20">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Server className="h-5 w-5" />
                  Available API Endpoints
                </CardTitle>
                <CardDescription>
                  Click to copy endpoint URL
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {apiEndpoints.map((api, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-4 p-3 rounded-lg bg-slate-700/50 hover:bg-slate-700 cursor-pointer transition-colors"
                      onClick={() => copyToClipboard(api.endpoint)}
                    >
                      <Badge 
                        className={api.method === 'GET' ? 'bg-green-600' : 'bg-blue-600'}
                      >
                        {api.method}
                      </Badge>
                      <code className="text-purple-300 flex-1 font-mono text-sm">
                        {api.endpoint}
                      </code>
                      <span className="text-slate-400 text-sm">{api.description}</span>
                      {copiedEndpoint === api.endpoint ? (
                        <Check className="h-4 w-4 text-green-400" />
                      ) : (
                        <Copy className="h-4 w-4 text-slate-400" />
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Documentation Tab */}
          <TabsContent value="docs" className="space-y-6">
            <Card className="bg-slate-800/50 border-purple-500/20">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <BookOpen className="h-5 w-5" />
                  API Documentation
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <section>
                  <h3 className="text-white font-semibold mb-2">Quick Start</h3>
                  <p className="text-slate-300 mb-4">
                    This API provides a unified interface to fetch anime data from multiple providers.
                    Similar to Consumet, you can search, get info, and retrieve streaming sources.
                  </p>
                  <div className="bg-slate-900 rounded-lg p-4 overflow-x-auto">
                    <pre className="text-sm text-purple-200">
{`// Search for anime
fetch('/api/anime/search?q=naruto&provider=gogoanime')

// Response:
{
  "provider": "gogoanime",
  "results": [
    {
      "id": "naruto",
      "title": "Naruto",
      "image": "https://...",
      "subOrDub": "sub"
    }
  ]
}`}
                    </pre>
                  </div>
                </section>

                <section>
                  <h3 className="text-white font-semibold mb-2">Search Anime</h3>
                  <div className="bg-slate-900 rounded-lg p-4 overflow-x-auto">
                    <pre className="text-sm text-purple-200">
{`GET /api/anime/search?q=<query>&provider=<provider>&page=<page>

Parameters:
- q (required): Search query
- provider: gogoanime | zoro | animepahe (default: gogoanime)
- page: Page number (default: 1)
- all: Set to "true" to search all providers
- fallback: Set to "true" to use provider fallback`}
                    </pre>
                  </div>
                </section>

                <section>
                  <h3 className="text-white font-semibold mb-2">Get Anime Info</h3>
                  <div className="bg-slate-900 rounded-lg p-4 overflow-x-auto">
                    <pre className="text-sm text-purple-200">
{`GET /api/anime/info?id=<anime-id>&provider=<provider>

Response includes:
- title, image, description
- status, releaseDate, genres
- type, subOrDub, totalEpisodes
- episodes array with id and number`}
                    </pre>
                  </div>
                </section>

                <section>
                  <h3 className="text-white font-semibold mb-2">Get Episode Sources</h3>
                  <div className="bg-slate-900 rounded-lg p-4 overflow-x-auto">
                    <pre className="text-sm text-purple-200">
{`GET /api/anime/episodes?id=<episode-id>&provider=<provider>

Parameters:
- id: Episode ID (e.g., "naruto-episode-1")
- provider: gogoanime | zoro | animepahe
- extract: Set to "true" to extract video URLs`}
                    </pre>
                  </div>
                </section>

                <section>
                  <h3 className="text-white font-semibold mb-2">AniList Integration</h3>
                  <div className="bg-slate-900 rounded-lg p-4 overflow-x-auto">
                    <pre className="text-sm text-purple-200">
{`// Search AniList for rich metadata
GET /api/anime/metadata?search=naruto

// Get by AniList ID
GET /api/anime/metadata?id=21

// Get trending anime
GET /api/anime/trending

// Advanced search with filters
GET /api/anime/advanced-search?q=naruto&year=2024&season=SPRING

// Seasonal anime
GET /api/anime/seasonal?season=SPRING&year=2024

// Airing schedule
GET /api/anime/airing-schedule

// Anime by genres
GET /api/anime/genres?genres=Action,Adventure

// Character info
GET /api/anime/character?id=1

// Staff info
GET /api/anime/staff?id=1

Returns:
- High-quality cover images
- Scores and popularity
- Characters and voice actors
- Recommendations and relations
- Studios and staff`}
                    </pre>
                  </div>
                </section>

                <section>
                  <h3 className="text-white font-semibold mb-2">Architecture</h3>
                  <div className="bg-slate-900 rounded-lg p-4 overflow-x-auto">
                    <pre className="text-sm text-purple-200">
{`anime-scraper/
├── src/
│   ├── app/api/anime/      # API routes
│   │   ├── search/         # Search endpoint
│   │   ├── info/           # Anime info endpoint
│   │   ├── episodes/       # Episode sources endpoint
│   │   ├── trending/       # AniList trending
│   │   └── metadata/       # AniList metadata
│   └── lib/scraper/
│       ├── providers/      # Site scrapers
│       │   ├── gogoanime.ts
│       │   ├── zoro.ts
│       │   └── animepahe.ts
│       ├── extractors/     # Video extraction
│       │   ├── vidstream.ts
│       │   └── kwik.ts
│       └── utils/          # Helper functions`}
                    </pre>
                  </div>
                </section>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Footer */}
        <footer className="mt-16 text-center text-slate-500 text-sm">
          <p>Built with Next.js • Multi-Provider Anime Scraper API</p>
          <p className="mt-2">
            Supports GogoAnime, Zoro, AnimePahe, and AniList integration
          </p>
        </footer>
      </div>
    </div>
  );
}
