// Trending Anime API - GET /api/anime/trending?page=1
import { NextRequest, NextResponse } from 'next/server';
import { getTrending, formatAniListData } from '@/lib/scraper/utils/anilist';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1', 10);

    const results = await getTrending(page);
    
    return NextResponse.json({
      source: 'anilist',
      page,
      results: results.map(formatAniListData),
    });
  } catch (error) {
    console.error('Trending API error:', error);
    return NextResponse.json(
      { error: 'Internal server error', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
