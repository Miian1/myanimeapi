// Popular Anime API - GET /api/anime/popular?provider=gogoanime&page=1
import { NextRequest, NextResponse } from 'next/server';
import { getProvider } from '@/lib/scraper/providers';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const provider = searchParams.get('provider') || 'gogoanime';
    const page = parseInt(searchParams.get('page') || '1', 10);

    const providerInstance = getProvider(provider);
    
    if (!providerInstance) {
      return NextResponse.json(
        { error: `Provider "${provider}" not found. Available providers: gogoanime, zoro, animepahe` },
        { status: 400 }
      );
    }

    // Try getPopular first, then getTopAiring
    const results = providerInstance.getPopular 
      ? await providerInstance.getPopular(page)
      : providerInstance.getTopAiring 
        ? await providerInstance.getTopAiring(page)
        : null;
    
    if (results === null) {
      return NextResponse.json(
        { error: `Provider "${provider}" does not support popular/top airing list` },
        { status: 400 }
      );
    }
    
    return NextResponse.json({
      provider: providerInstance.name,
      page,
      results,
    });
  } catch (error) {
    console.error('Popular API error:', error);
    return NextResponse.json(
      { error: 'Internal server error', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
