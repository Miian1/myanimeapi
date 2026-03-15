// Anime Search API - GET /api/anime/search?q=query&provider=gogoanime&page=1
import { NextRequest, NextResponse } from 'next/server';
import { getProvider, searchAll, searchWithFallback } from '@/lib/scraper/providers';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.get('q') || searchParams.get('query');
    const provider = searchParams.get('provider') || 'gogoanime';
    const page = parseInt(searchParams.get('page') || '1', 10);
    const all = searchParams.get('all') === 'true';

    if (!query) {
      return NextResponse.json(
        { error: 'Query parameter "q" or "query" is required' },
        { status: 400 }
      );
    }

    // Search across all providers
    if (all) {
      const results = await searchAll(query, page);
      return NextResponse.json({
        query,
        providers: results,
      });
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
      const result = await searchWithFallback(query, provider, page);
      return NextResponse.json(result);
    }

    const result = await providerInstance.search(query, page);
    return NextResponse.json(result);
  } catch (error) {
    console.error('Search API error:', error);
    return NextResponse.json(
      { error: 'Internal server error', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
