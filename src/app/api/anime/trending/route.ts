// Trending Anime API - GET /api/anime/trending?page=1&perPage=20
import { NextRequest, NextResponse } from 'next/server';
import { getTrending } from '@/lib/scraper/utils/anilist-meta';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1', 10);
    const perPage = parseInt(searchParams.get('perPage') || '20', 10);

    const result = await getTrending(page, perPage);
    
    return NextResponse.json({
      source: 'anilist',
      ...result,
    });
  } catch (error) {
    console.error('Trending API error:', error);
    return NextResponse.json(
      { error: 'Internal server error', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
