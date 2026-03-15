// Anime Search API - GET /api/anime/search?q=query&provider=gogoanime&page=1
import { NextRequest, NextResponse } from 'next/server';
import { getProvider, searchAll, searchWithFallback } from '@/lib/scraper/providers';
import { searchAniList, formatAniListData } from '@/lib/scraper/utils/anilist';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.get('q') || searchParams.get('query');
    const provider = searchParams.get('provider') || 'gogoanime';
    const page = parseInt(searchParams.get('page') || '1', 10);
    const all = searchParams.get('all') === 'true';
    const useAnilist = searchParams.get('anilist') === 'true';

    if (!query) {
      return NextResponse.json(
        { error: 'Query parameter "q" or "query" is required' },
        { status: 400 }
      );
    }

    // Use AniList as primary source (more reliable on cloud platforms)
    if (useAnilist) {
      const anilistResults = await searchAniList(query, page);
      return NextResponse.json({
        provider: 'anilist',
        query,
        currentPage: page,
        results: anilistResults.map(formatAniListData),
      });
    }

    // Search across all providers
    if (all) {
      try {
        const results = await searchAll(query, page);
        return NextResponse.json({
          query,
          providers: results,
        });
      } catch (scrapeError) {
        // Fallback to AniList if scraping fails
        console.error('Scraping failed, falling back to AniList:', scrapeError);
        const anilistResults = await searchAniList(query, page);
        return NextResponse.json({
          query,
          fallback: 'anilist',
          reason: 'Scraping providers unavailable from this environment',
          providers: {
            anilist: {
              provider: 'anilist',
              results: anilistResults.map(formatAniListData),
            }
          }
        });
      }
    }

    // Search with specific provider
    const providerInstance = getProvider(provider);
    
    if (!providerInstance) {
      return NextResponse.json(
        { error: `Provider "${provider}" not found. Available providers: gogoanime, zoro, animepahe` },
        { status: 400 }
      );
    }

    // Use fallback if requested
    if (searchParams.get('fallback') === 'true') {
      try {
        const result = await searchWithFallback(query, provider, page);
        return NextResponse.json(result);
      } catch (fallbackError) {
        // Fallback to AniList
        console.error('Fallback scraping failed, using AniList:', fallbackError);
        const anilistResults = await searchAniList(query, page);
        return NextResponse.json({
          provider: 'anilist',
          fallback: true,
          reason: 'Scraping providers unavailable',
          query,
          currentPage: page,
          results: anilistResults.map(formatAniListData),
        });
      }
    }

    // Try the specific provider
    try {
      const result = await providerInstance.search(query, page);
      
      // If no results, fallback to AniList
      if (!result.results || result.results.length === 0) {
        console.log(`No results from ${provider}, falling back to AniList`);
        const anilistResults = await searchAniList(query, page);
        return NextResponse.json({
          provider: 'anilist',
          fallback: true,
          reason: `No results from ${provider}`,
          query,
          currentPage: page,
          results: anilistResults.map(formatAniListData),
        });
      }
      
      return NextResponse.json(result);
    } catch (scrapeError) {
      // Fallback to AniList if the provider fails
      console.error(`Provider ${provider} failed, falling back to AniList:`, scrapeError);
      const anilistResults = await searchAniList(query, page);
      return NextResponse.json({
        provider: 'anilist',
        fallback: true,
        reason: `Provider ${provider} unavailable: ${scrapeError instanceof Error ? scrapeError.message : 'Unknown error'}`,
        query,
        currentPage: page,
        results: anilistResults.map(formatAniListData),
      });
    }
  } catch (error) {
    console.error('Search API error:', error);
    return NextResponse.json(
      { error: 'Internal server error', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
