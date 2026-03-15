// Anime Info API - GET /api/anime/info?id=naruto&provider=gogoanime
import { NextRequest, NextResponse } from 'next/server';
import { getProvider } from '@/lib/scraper/providers';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const id = searchParams.get('id');
    const provider = searchParams.get('provider') || 'gogoanime';
    const episodePage = parseInt(searchParams.get('episodePage') || '-1', 10);

    if (!id) {
      return NextResponse.json(
        { error: 'Query parameter "id" is required' },
        { status: 400 }
      );
    }

    const providerInstance = getProvider(provider);
    
    if (!providerInstance) {
      return NextResponse.json(
        { error: `Provider "${provider}" not found. Available providers: gogoanime, zoro, animepahe` },
        { status: 400 }
      );
    }

    // Get anime info - AnimePahe supports episodePage parameter
    let result;
    if (provider === 'animepahe') {
      result = await providerInstance.getInfo(id, episodePage);
    } else {
      result = await providerInstance.getInfo(id);
    }

    if (!result) {
      return NextResponse.json(
        { error: `Anime with id "${id}" not found` },
        { status: 404 }
      );
    }

    return NextResponse.json({
      provider: providerInstance.name,
      ...result,
    });
  } catch (error) {
    console.error('Info API error:', error);
    return NextResponse.json(
      { error: 'Internal server error', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
