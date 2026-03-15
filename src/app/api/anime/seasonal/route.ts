// Seasonal Anime API - GET /api/anime/seasonal
import { NextRequest, NextResponse } from 'next/server';
import { getSeasonal } from '@/lib/scraper/utils/anilist-meta';
import { Season, SortOption } from '@/lib/scraper/types/anilist';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    
    // Default to current season and year
    const now = new Date();
    const month = now.getMonth();
    const currentYear = now.getFullYear();
    
    let defaultSeason: Season;
    if (month >= 0 && month <= 2) defaultSeason = 'WINTER';
    else if (month >= 3 && month <= 5) defaultSeason = 'SPRING';
    else if (month >= 6 && month <= 8) defaultSeason = 'SUMMER';
    else defaultSeason = 'FALL';

    const season = (searchParams.get('season')?.toUpperCase() as Season) || defaultSeason;
    const year = parseInt(searchParams.get('year') || String(currentYear), 10);
    const page = parseInt(searchParams.get('page') || '1', 10);
    const perPage = parseInt(searchParams.get('perPage') || '20', 10);
    const sort = searchParams.get('sort')?.split(',').map(s => s.trim() as SortOption) || ['POPULARITY_DESC'];

    const result = await getSeasonal(season, year, page, perPage, sort);

    return NextResponse.json({
      source: 'anilist',
      season,
      year,
      ...result,
    });
  } catch (error) {
    console.error('Seasonal API error:', error);
    return NextResponse.json(
      { error: 'Internal server error', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
